"""CHROMIUM_PATH=/path/to/chromium python test-calendar.py /path/to/generated-bundle"""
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
    return d.value.path().read_bytes()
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
        locale="fr-FR",timezone_id="Europe/Paris",is_mobile=not desktop,has_touch=not desktop,viewport=dict(width=1280 if desktop else 375,height=760))
    c.set_default_timeout(16000)

    c.route("**/*",lambda r:r.continue_() if r.request.url.startswith(base) and r.request.method=="GET" else r.abort())
    t=c.new_page()
    t.on('pageerror',lambda e:errors.append(str(e)[:80]))
    t.on('console',lambda m:errors.append(m.text[:70]) if 'Content Security Policy' in m.text and 'image' not in m.text else None)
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

    boot();t.goto(base);cache(candidate,32)
    ev=lambda code:t.evaluate(code)
    t.set_default_timeout(4000)
    t.clock.set_fixed_time('2027-01-18T02:00:00Z')
    click('#setupGuest');click('#setupSkip')
    def settings():click('#nav [data-tab=rules]')
    settings()
    ui=t.locator('server-calendar')
    def el(s):return ui.locator(s)
    def server(v):
        t.fill('#playerServer',v);t.locator('#playerServer').blur()
    def fill(start,pre=''):
        el('#season').select_option('7')
        el('#start').fill(start);el('#pre').fill(pre)
        el('button[type=submit]').click()
    assert not el('#start').count()
    server('1033')
    # Existing Tracker normalizes a new guest on first load.
    first=export()
    t.reload();settings()
    original=export()
    print('first load normalized',first!=original)
    stored=ev('localStorage.getItem(key)')
    assert el('#start').input_value()==''
    fill('2027-01-11','2027-01-12')
    assert el('#alert').inner_text()
    fill('2027-01-11','2026-12-28')
    assert 'Semaine 2 · Jour 8' in el('#status').inner_text(),(errors,ui.inner_text())
    assert not el('dialog').is_visible()
    t.set_viewport_size({'width':320,'height':640})
    el('#help').click();assert el('dialog').is_visible()
    assert el('ol .sample').count()==3 and el('dialog header button').evaluate('e=>e.matches(":focus")')
    if os.getenv('PREVIEW'):el('dialog').screenshot(path=os.path.join(os.environ['PREVIEW'],'aide-calendrier.png'))
    t.keyboard.press('Escape')
    assert el('#help').evaluate('e=>e.matches(":focus")')
    el('summary').click();el('#start').fill('2027-01-12');el('#cancel').click()
    assert el('#start').input_value()=='2027-01-11'
    if os.getenv('PREVIEW'):
        t.set_viewport_size({'width':375,'height':1030})
        ui.evaluate('e=>e.scrollIntoView({block:"center"})')
        t.wait_for_timeout(450)
        ui.screenshot(path=os.path.join(os.environ['PREVIEW'],'calendar.png'))
    assert export()==original and stored==ev('localStorage.getItem(key)')
    server('9876');assert el('#start').input_value()==''
    fill('2027-03-27')
    el('#zone').select_option('Europe/Paris')
    assert '03:00' in el('ul li').nth(0).inner_text() and '04:00' in el('ul li').nth(1).inner_text()
    server('1033');assert export()==original
    # Changing the existing profile server explicitly saves the normalized profile.
    stored=ev('localStorage.getItem(key)')
    c.close();boot(True);t.clock.set_fixed_time('2027-01-11T02:00:00Z');t.goto(base);settings()
    ui=t.locator('server-calendar')
    assert not ev('navigator.onLine') and 'Semaine 1 · Jour 1' in el('#status').inner_text()
    t.set_viewport_size({'width':320,'height':640})
    titles=set()
    for lang in ['fr','es','it','de','pt-BR','en']:
        click('#languageToggle');click('[data-language="'+lang+'"]')
        assert 'JSON' in el('#storage').inner_text()
        el('#help').click()
        assert el('dialog').evaluate('e=>e.scrollWidth<=e.clientWidth && e.getBoundingClientRect().right<=innerWidth')
        el('dialog header button').click()
        wait_until(t,"document.querySelector('server-calendar').shadowRoot.activeElement?.id==='help'")
        titles.add(el('article').inner_text())
        assert el('ul li').count()==7 and el('article').evaluate('e=>e.scrollWidth<=e.clientWidth')
        assert el('#start').input_value()=='2027-01-11'
    assert len(titles)==6
    assert stored==ev('localStorage.getItem(key)')
    assert original==export()
    el('summary').click();t.once('dialog',lambda d:d.accept());el('#remove').click()
    assert not el('ul li').count() and original==export()
    server('9876');assert el('#start').input_value()=='2027-03-27'
    c.close();boot(True,True);t.goto(base);settings()
    ui=t.locator('server-calendar')
    assert el('ul li').count()==7 and not errors,errors
    print('PASS mobile desktop, local server separation, offline restart, timezone, help, six languages, JSON, remove')
    c.close();srv.shutdown()
