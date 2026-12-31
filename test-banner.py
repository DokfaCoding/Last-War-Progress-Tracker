"""Usage: CHROMIUM_PATH=... python test-banner.py candidate previous"""
import sys,os,json,base64,ssl,hashlib,time,threading,tempfile,subprocess,functools
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
base='https://dokfa-tracker.github.io/'

candidate=Path(sys.argv[1]).resolve()
errors=[]
class Server(ThreadingHTTPServer):
    request_queue_size=64
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()
def wait_until(t,js,timeout=18000):
    end=time.monotonic()+timeout/1000
    while not t.evaluate(js):
        assert time.monotonic()<end,js
        t.wait_for_timeout(80)
def click(s):t.locator(s).first.evaluate('e=>e.click()')
def download(s):
    with t.expect_download() as d:click(s)
    return json.loads(d.value.path().read_text())
def export():
    click('#nav [data-tab=rules]')
    return download('#export')
def cache(folder,n):
    wait_until(t,'!!navigator.serviceWorker.controller')
    hashes=t.evaluate("""async()=>{const keys=await caches.keys();if(keys.length!==1)throw Error('stale');const c=await caches.open(keys[0]);return Promise.all((await c.keys()).map(async k=>[k.url,Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await (await c.match(k)).arrayBuffer()))).map(n=>n.toString(16).padStart(2,"0")).join("")]))}""")
    assert len(hashes)==n and sum('/ocr/' in u for u,h in hashes)==6
    for u,h in hashes:
        assert u.startswith(base) and hashlib.sha256((folder/'runtime'/urlsplit(u).path.lstrip('/')).read_bytes()).hexdigest()==h
    print('PASS cache',n)
def boot(offline=False,desktop=False):
    global c,t
    c=pw.chromium.launch_persistent_context(str(d/'user'),executable_path=os.environ['CHROMIUM_PATH'],
        offline=offline,proxy={'server':'http://127.0.0.1:1','bypass':'dokfa-tracker.github.io'},
        args=['--disable-background-networking','--disable-quic','--host-resolver-rules=MAP dokfa-tracker.github.io 127.0.0.1:'+str(srv.server_port)+', MAP * ~NOTFOUND','--ignore-certificate-errors-spki-list='+pin],
        locale='fr-FR',is_mobile=not desktop,has_touch=not desktop,viewport=dict(width=1280 if desktop else 320,height=760))
    c.add_init_script("""const match=window.matchMedia.bind(window);window.matchMedia=s=>s.includes("display-mode: standalone")?match("all"):match(s)""")
    c.set_default_timeout(16000)

    c.route("**/*",lambda r:r.continue_() if r.request.url.startswith(base) and r.request.method=="GET" else r.abort())
    c.add_init_script("addEventListener('securitypolicyviolation',e=>console.error('Content Security Policy '+e.violatedDirective))")
    t=c.new_page()
    t.on('pageerror',lambda e:errors.append(str(e)[:80]))
    t.on('console',lambda m:errors.append(m.text[:70]) if 'Content Security Policy' in m.text else None)
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    d=Path(tmp)
    link=d/'site';link.symlink_to(candidate/'runtime',target_is_directory=True)
    priv=d/'priv';cert=d/'cert'
    subprocess.run(['openssl','req','-x509','-newkey','ec','-pkeyopt','ec_paramgen_curve:prime256v1','-nodes','-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:dokfa-tracker.github.io','-keyout',priv,'-out',cert],check=True)
    pin=base64.b64encode(hashlib.sha256(subprocess.check_output(['openssl','pkey','-in',priv,'-pubout','-outform','DER'])).digest()).decode()
    tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);tls.load_cert_chain(cert,priv)
    srv=Server(('127.0.0.1',0),functools.partial(Handler,directory=str(link)))
    srv.socket=tls.wrap_socket(srv.socket,server_side=True)
    threading.Thread(target=srv.serve_forever,daemon=True).start()

    import shutil
    prev=Path(sys.argv[2]).resolve()
    def serve(folder):
        link.unlink()
        link.symlink_to(folder/'runtime',target_is_directory=True)
    def update():
        t.evaluate("async()=>{const r=await navigator.serviceWorker.ready;await r.update()}")
    def raw():
        click('#nav [data-tab=rules]')
        with t.expect_download() as dl:click('#export')
        return dl.value.path().read_bytes()
    visible="!!document.querySelector('#trackerUpdate strong')"
    waiting="async()=>!!(await navigator.serviceWorker.ready).waiting"
    serve(prev)
    boot();t.goto(base);cache(prev,32)
    click('#setupGuest');click('#setupSkip')
    if t.query_selector('#setupHome'):click('#setupHome')
    t.evaluate("state.server=1033;save()")
    # The previous app normalizes a newly created guest on its first reload.
    t.reload()
    data=raw()
    stored=t.evaluate("localStorage.getItem(key)")
    assert stored
    old=c.new_page();old.goto(base)
    serve(candidate);update();wait_until(t,waiting)
    if "trackerUpdate" in (prev/"runtime/offline.js").read_text():
        wait_until(t,visible)
    else:
        assert not t.evaluate(visible)
    old.close();assert t.evaluate(waiting)
    c.close()
    boot(True);t.goto(base);cache(candidate,32)
    after=raw()
    if after!=data: print("changed fields",[k for k,v in json.loads(data).items() if json.loads(after).get(k)!=v])
    assert after==data and not t.evaluate(visible)
    assert t.evaluate("localStorage.getItem(key)")==stored
    assert t.evaluate("matchMedia('(display-mode: standalone)').matches")
    print('PASS migration offline, JSON bytes')
    c.set_offline(False)
    panel=c.new_page()
    panel.goto(base+'profiles/index.html')
    panel.wait_for_selector('#login')
    assert not panel.evaluate(visible)
    panel.evaluate("""()=>{const f=document.createElement('iframe');f.src='../index.html';document.querySelector('#mount').append(f)}""")
    panel.frame_locator('#mount iframe').locator('header').first.wait_for(state='attached')
    click('#setupRestart');t.fill('#setupServer','876')
    t.evaluate("window.marker=42")
    draft="localStorage.getItem(guestSetup.slot)"
    saved=t.evaluate(draft)
    assert saved and '876' in saved
    # Synthetic next cache with the same compatible shell. Break one required download.
    future=d/'next'
    shutil.copytree(candidate/'runtime',future/'runtime')
    sw=future/'runtime/sw.js'
    content=sw.read_text().replace('standard-', 'next-')
    assert content!=sw.read_text()
    sw.write_text(content)
    icon=future/'runtime/app-icon-192.png'
    png=icon.read_bytes();icon.unlink()
    serve(future)
    update()
    wait_until(t,"async()=>!(await navigator.serviceWorker.ready).installing")
    assert not t.evaluate(waiting) and not t.evaluate(visible) and not panel.evaluate(visible)
    print('PASS incomplete required file, no false banner')
    icon.write_bytes(png);sw.write_text(content+'\n// complete\n')
    update();wait_until(t,waiting);wait_until(t,visible);wait_until(panel,visible)
    assert t.evaluate("marker===42 && document.activeElement.id==='setupServer'") and t.evaluate(draft)==saved
    assert panel.frame_locator('#mount iframe').locator('#trackerUpdate').count()==0
    assert panel.locator('#trackerUpdate').is_visible()
    assert t.locator('body > header + #trackerUpdate').is_visible()
    assert t.locator('#trackerUpdate').get_attribute('role')=='status'
    assert not t.locator('#offlineInstall').is_visible()
    labels=set()
    for lang in ['fr','en','es','pt-BR','it','de']:
        t.locator('#languageToggle').focus();t.keyboard.press('Enter')
        t.locator('[data-language="'+lang+'"]').focus();t.keyboard.press('Enter')
        t.wait_for_selector('#trackerUpdate div[lang="'+lang+'"]')
        labels.add(t.inner_text('#trackerUpdate'))
        assert t.evaluate("document.querySelector('#trackerUpdate').getBoundingClientRect().right<=innerWidth")
    assert len(labels)==6
    c.set_offline(True)
    assert t.evaluate(visible) and t.evaluate(waiting)
    panel.close();assert t.evaluate(waiting) and t.evaluate(draft)==saved
    c.close()
    boot(True);t.goto(base);cache(candidate,32)
    assert t.evaluate("setupDraft.server==='876'") and t.evaluate(draft)==saved
    assert not t.evaluate(visible) and not errors,errors
    assert t.evaluate("async()=> (await caches.keys())[0].includes('next-')")
    print('PASS waiting, typing, keyboard x6, panel, iframe, closure, cold activation and draft')
    c.close();srv.shutdown()
