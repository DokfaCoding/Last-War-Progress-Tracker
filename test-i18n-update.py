"""Run with the previous release checkout as argument and the candidate as cwd."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import threading, os, sys

root = Path(sys.argv[1]).resolve()
assert 'V1.16.1</small>' in (root/'index.html').read_text()

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(root), **kwargs)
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
    ctx = browser.new_context(locale='fr-FR')
    page = ctx.new_page()
    page.set_default_timeout(15000)
    page.goto(url)
    page.wait_for_function('!!navigator.serviceWorker.controller')
    page.click('#languageToggle')
    page.click('[data-language="en"]')
    page.click('#setupGuest')
    page.click('#setupSkip')
    if page.query_selector('#setupHome'):
        page.click('#setupHome')
    stored = page.evaluate('({...localStorage})')
    assert 'rain.hero.progress.v1' in stored
    assert page.evaluate('Object.keys(translations)') == ['fr','en']
    ctx.set_offline(True)
    page.reload()
    assert page.evaluate('language') == 'en'
    print('Baseline offline OK')
    root = Path.cwd()
    ctx.set_offline(False)
    page.evaluate('navigator.serviceWorker.ready.then(r=>r.update()).then(()=>true)')
    page.evaluate("""async()=> {
      const r=await navigator.serviceWorker.ready;
      if (!r.waiting) await new Promise((resolve,reject)=>{
        const worker=r.installing;
        if(!worker)return reject(Error('No pending update'));
        worker.onstatechange=()=>worker.state==='installed'?resolve():worker.state==='redundant'?reject(Error('Install failed')):null;
        setTimeout(()=>reject(Error('Install timeout')),10000);
      });
    }""")
    assert page.evaluate('Object.keys(translations)') == ['fr','en']
    assert page.evaluate('caches.keys().then(k=>k.length)') == 2
    print('Candidate waiting, old tab retained')
    worker = next(w for w in ctx.service_workers if w.evaluate('RELEASE') == '1.16.1-guides')
    print('workers',len(ctx.service_workers),worker.evaluate('RELEASE'))
    page.close()
    import time
    for attempt in range(100):
        if worker.evaluate('caches.keys().then(k=>k.length===1 && k[0].endsWith("1.16.1-guides"))'):
            break
        time.sleep(.05)
    else:
        raise AssertionError('Update did not activate after last client closed')
    page = ctx.new_page()
    ctx.set_offline(True)
    page.goto(url)
    assert page.evaluate('language') == 'en'
    updated = page.evaluate('({...localStorage})')
    assert {k:v for k,v in updated.items() if not k.startswith('lwpt.guide.v1.')} == stored
    assert updated['lwpt.guide.v1.dashboard'] == '1'
    print("After update",page.evaluate('[Object.keys(translations),document.querySelector("header small").textContent]'), page.evaluate("caches.keys()"))
    assert page.evaluate('Object.keys(translations)') == ['fr','en','es','pt-BR','it','de']
    assert page.evaluate('caches.keys().then(keys=>keys[0].endsWith("1.16.1-guides"))')
    for lang in ['fr','en','es','pt-BR','it','de']:
        page.click('#languageToggle')
        page.click('[data-language="'+lang+'"]')
        page.reload()
        assert page.evaluate('language') == lang
        assert page.evaluate('localStorage.getItem("rain.hero.progress.v1")') == stored['rain.hero.progress.v1']
    session=ctx.new_cdp_session(page)
    print("Installability errors", session.send("Page.getInstallabilityErrors"))
    print("PASS offline update, cache retirement, language preference and unchanged synthetic save")
    browser.close()
server.shutdown()
