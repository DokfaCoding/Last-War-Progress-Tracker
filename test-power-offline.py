"""Run with the previous release checkout as argument and the candidate as cwd."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from browser_wait import wait_until
from playwright.sync_api import sync_playwright
import base64,json,threading, os, sys

root = Path(sys.argv[1]).resolve()
assert 'V1.16.2</small>' in (root/'index.html').read_text()

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(root), **kwargs)
    def do_GET(self):
        hits.append(self.path)
        super().do_GET()
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
    def log_message(self,*args):
        pass

server = ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
        args=['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
    hits=[]
    expected=[12345678,23456789,34567890]
    key="localStorage.getItem('rain.hero.progress.v1')"
    for mode in ['upgrade','fresh','online']:
        ctx=browser.new_context(locale='fr-FR',viewport={'width':375,'height':760},
                                is_mobile=True,has_touch=True,device_scale_factor=2)
        ctx.set_default_timeout(15000)
        t=ctx.new_page()
        t.goto(url)
        wait_until(t,'!!navigator.serviceWorker.controller')
        t.click('#setupGuest')
        t.click('#setupSkip')
        if t.query_selector('#setupHome'):
            t.click('#setupHome')
        t.evaluate("state.powerHistory=powerApplyPlan([],{date:'2025-01-02',values:[11111111,22222222]},'manual');save()")
        before=t.evaluate(key)
        old=t.evaluate('state.powerHistory')
        assert len(old)==2
        requests=[]
        cached=[]
        ctx.on('request',lambda r: requests.append(r.url))
        ctx.on('response',lambda r: cached.append(r.url) if r.from_service_worker else None)

        def scan():
            assert not t.evaluate('!!window.Tesseract')
            t.locator('#nav [data-tab=history]').first.evaluate('e=>e.click()')
            t.locator('[data-power-action=wall]').first.click()
            image=t.evaluate("""values=>{
                const c=document.createElement('canvas'), g=c.getContext('2d');
                c.width=691; c.height=1000;
                g.fillStyle='#222'; g.fillRect(0,0,691,1000);
                values.forEach((v,i)=>{
                    const y=110+i*255;
                    g.fillStyle='rgb(250,185,140)'; g.fillRect(0,y,691,45);
                    g.fillStyle='#fcb120'; g.fillRect(29,y+58,25,22);
                    g.fillStyle='white'; g.font='bold 32px Arial';
                    g.fillText(String(v),80,y+85);
                });
                return c.toDataURL().split(',')[1];
            }""",expected)
            t.set_input_files('#powerWallFile',dict(name='synthetic.png',mimeType='image/png',
                                                    buffer=base64.b64decode(image)))
            wait_until(t,'powerDraft.rows.length===3 && !powerDraft.busy',timeout=30000)
            assert t.evaluate(key)==before
            return t.evaluate('powerDraft.rows.map(r=>Number(r.value))')

        if mode=='upgrade':
            ctx.set_offline(True)
            t.reload()
            assert scan()==[0,0,0] and any('cdn.jsdelivr.net/npm/tesseract' in u for u in requests)
            print('V1.16.2 offline: CDN request, three empty values')
            root=Path.cwd()
            ctx.set_offline(False)
            t.evaluate('navigator.serviceWorker.ready.then(r=>r.update()).then(()=>true)')
            wait_until(t,"navigator.serviceWorker.ready.then(r=>r.waiting?.state==='installed')")
        worker=next(w for w in ctx.service_workers if w.evaluate('RELEASE')=='1.16.5-rc1')
        t.close()
        import time
        for _ in range(150):
            if worker.evaluate('caches.keys().then(k=>k.length===1 && k[0].endsWith(":1.16.5-rc1"))'):
                break
            time.sleep(.05)
        else:
            raise AssertionError('activation')
        requests.clear()
        cached.clear()
        hits.clear()
        ctx.set_offline(mode!='online')
        t=ctx.new_page()
        t.goto(url)
        assert t.evaluate('navigator.onLine')==(mode=='online')
        values=scan()
        print(mode,values,[u.split('/')[-1] for u in cached if '/ocr/' in u],hits)
        assert values==expected
        assert not any('jsdelivr' in u or 'tessdata' in u for u in requests)
        assert not any('/ocr/' in path for path in hits)
        assert any('worker.min.js' in u for u in cached)
        t.click('[data-power-action=apply]')
        t.fill("#powerDate","2025-01-03")
        t.click('[data-power-action=save]')
        t.reload()
        history=t.evaluate('state.powerHistory')
        assert all(row in history for row in old) and len(history)==5
        assert sorted(row['power'] for row in history if row not in old)==expected
        t.locator('#nav [data-tab=rules]').first.evaluate('e=>e.click()')
        with t.expect_download() as dl:
            t.locator('#export').evaluate('e=>e.click()')
        assert json.loads(dl.value.path().read_bytes())==t.evaluate('JSON.parse(JSON.stringify(state))')
        ctx.close()
    browser.close()
server.shutdown()
