"""From repo root, run python -B ops/isolated/test.py with Playwright and Chromium."""
import time,os,json,ssl,tempfile,subprocess,threading,hashlib,base64,functools
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
old='https://dokfacoding.github.io/Last-War-Progress-Tracker/'
new='https://dokfa-tracker.github.io/'
key="localStorage.getItem('rain.hero.progress.v1')"
expected=[12345678,23456789,34567890]
def wait_until(t,js,timeout=12000):
    deadline=time.monotonic()+timeout/1000
    while not t.evaluate(js):
        assert time.monotonic()<deadline,js
        t.wait_for_timeout(100)
def run(*args):subprocess.run(args,check=True)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
def click(s):t.locator(s).first.evaluate('e=>e.click()')
def export():
    click('#nav [data-tab=rules]')
    with t.expect_download() as d:click('#export')
    return json.loads(d.value.path().read_text())
def load(data,accept=True,kind='confirm'):
    dialogs=[]
    def answer(d):
        dialogs.append(d.type)
        d.accept() if accept else d.dismiss()
    t.on('dialog',answer)
    click('#nav [data-tab=rules]')
    with t.expect_file_chooser() as chooser:click('#import')
    chooser.value.set_files(dict(name='mock.json',mimeType='application/json',buffer=data if isinstance(data,bytes) else json.dumps(data).encode()))
    wait_until(t,"document.querySelector('#file').value===''")
    t.remove_listener('dialog',answer)
    assert dialogs==[kind],dialogs
def start(url):
    t.goto(url)
    wait_until(t,'!!navigator.serviceWorker.controller')
    assert t.inner_text('header small')=='V1.16.5'
    click('#setupGuest');click('#setupSkip')
    if t.query_selector('#setupHome'):click('#setupHome')
    t.reload()
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    d=Path(tmp)
    r=d/'runtime'
    rc="--profiles-off" in __import__("sys").argv
    run('python3','-IB','ops/isolated/profiles_rc.py' if rc else 'ops/isolated/build.py',str(d/'package'))
    run('python3','-IB','ops/verify.py',str(d/'Last-War-Progress-Tracker'))
    r.symlink_to(d/'package/runtime',target_is_directory=True)
    cert=d/'cert';priv=d/'key'
    run('openssl','req','-x509','-newkey','ec','-pkeyopt','ec_paramgen_curve:prime256v1','-nodes','-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:dokfacoding.github.io,DNS:dokfa-tracker.github.io','-keyout',str(priv),'-out',str(cert))
    spki=base64.b64encode(hashlib.sha256(subprocess.check_output(['openssl','pkey','-in',priv,'-pubout','-outform','DER'])).digest()).decode()
    tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);tls.load_cert_chain(cert,priv)
    def serve(path):
        srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(path)))
        srv.socket=tls.wrap_socket(srv.socket,server_side=True)
        threading.Thread(target=srv.serve_forever,daemon=True).start()
        return srv
    (d/'old').mkdir()
    (d/'old/Last-War-Progress-Tracker').symlink_to(d/'Last-War-Progress-Tracker',target_is_directory=True)
    src,dst=serve(d/'old'),serve(r)
    rules=f'MAP dokfacoding.github.io 127.0.0.1:{src.server_port}, MAP dokfa-tracker.github.io 127.0.0.1:{dst.server_port}, MAP * ~NOTFOUND'
    errors=[];hits=[]
    def boot():
        c=pw.chromium.launch_persistent_context(str(d/'profile'),executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),proxy={'server':'http://127.0.0.1:1','bypass':'dokfacoding.github.io,dokfa-tracker.github.io'},args=['--disable-quic','--host-resolver-rules='+rules,'--ignore-certificate-errors-spki-list='+spki],locale='fr-FR',is_mobile=True,has_touch=True,viewport=dict(width=375,height=760))
        c.set_default_timeout(12000)
        c.on('request',lambda req:hits.append(req.url))
        page=c.new_page()
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text[:150]) if 'Content Security Policy' in m.text and 'image' not in m.text else None)
        return c,page
    c,t=boot()
    start(old)
    t.evaluate("state.server=1033;state.stock=71;state.resources.shared.component5={...state.resources.shared.component5,stock:5};state.powerHistory=powerApplyPlan([],{date:'2025-01-02',values:[11111111,22222222]},'manual');save()")
    data=export()
    assert data['stock']==71 and len(data['heroes'])==31 and len(data['squads'])==3 and len(data['powerHistory'])==2
    original=t.evaluate(key)
    hits.clear()
    start(new)
    assert not t.evaluate('!!window.trackerProfiles') and not t.query_selector('#profileEntry')
    t.evaluate('state.server=2047;save()')
    backup=export()
    for bad in [b'{',dict(version=999,heroes=[])]:
        load(bad,kind='alert');assert export()==backup
    load(data,False);assert export()==backup
    for item in [data,backup,data]:
        load(item);assert export()==item
    print('PASS transfer, reject, cancel, rollback')
    for lang in ['en','es','pt-BR','it','de','fr']:
        click('#languageToggle');click('[data-language="'+lang+'"]')
        assert t.evaluate('document.documentElement.lang')==lang
    assert t.evaluate("""async()=>{const m=await(await fetch('manifest.webmanifest')).json();for(const icon of m.icons){let img=new Image;img.src=icon.src;await img.decode()} return ['id','scope','start_url'].every(k=>new URL(m[k],location.href).href===location.origin+'/') && (await navigator.serviceWorker.ready).scope===location.href}""")
    hashes=t.evaluate("""async()=>{const c=await caches.open((await caches.keys())[0]);return Promise.all((await c.keys()).map(async k=>[k.url,Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await (await c.match(k)).arrayBuffer()))).map(n=>n.toString(16).padStart(2,"0")).join("")]))}""")
    assert len(hashes)==(31 if rc else 27) and sum('/ocr/' in u for u,h in hashes)==6
    for u,h in hashes:assert u.startswith(new) and hashlib.sha256((r/u[len(new):].split('?')[0]).read_bytes()).hexdigest()==h
    print('PASS six languages, icons, root, cache hashes',len(hashes))
    c.close();src.shutdown();dst.shutdown()
    c,t=boot();c.set_offline(True);t.goto(new)
    assert not t.evaluate('navigator.onLine') and export()==data
    before=t.evaluate(key)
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
    values=scan()
    assert values==expected,values
    assert not any('dokfacoding.github.io' in u or 'supabase.co' in u or (not rc and '/profiles/' in u) for u in hits)
    t.goto(old)
    assert t.evaluate(key)==original and export()==data
    c.close()
    assert not errors,errors[:3]
    print('PASS offline cold OCR',values,'original intact, no account or old origin requests from guest')
