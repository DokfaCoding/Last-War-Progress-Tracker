"""CHROMIUM_PATH=/path/to/chromium python test-setup.py /path/to/generated-bundle"""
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
        locale='fr-FR',is_mobile=not desktop,has_touch=not desktop,viewport=dict(width=1280 if desktop else 375,height=760))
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
    def guide(k,photos=0):
        b=t.locator('#view button[data-help="'+k+'"]')
        assert b.count()==1 and b.is_visible(),(k,errors,ev("Array.from(document.querySelectorAll('.lwHelp'),x=>x.dataset.help)"))
        before=ev('JSON.stringify(localStorage)')
        b.focus();t.keyboard.press('Enter')
        assert t.is_visible('#taskHelp') and ev("document.activeElement.matches('#taskHelp .exit')")
        assert ev("document.querySelector('#taskHelp ol').scrollWidth<=document.querySelector('#taskHelp ol').clientWidth")
        assert 3<=t.locator('#taskHelp li').count()<=4
        if photos:
            assert t.locator('#taskHelp .photo').count()==photos
            for photo in t.locator('#taskHelp .photo').all():
                photo.click()
                wait_until(t,"document.querySelector('#importExampleDialog').open && document.querySelector('#importExampleImage').naturalWidth>0")
                t.keyboard.press('Escape')
                wait_until(t,"!document.querySelector('#importExampleDialog').open")
                assert photo.evaluate('e=>document.activeElement===e')
        if os.getenv('PREVIEW') and k in ('report','inventory') and ev("language==='fr'"):
            t.screenshot(path=os.path.join(os.environ['PREVIEW'],k+'.png'))
        sentence=t.inner_text('#taskHelp .caption')
        if photos:t.locator('#taskHelp .exit').click()
        else:t.keyboard.press('Escape')
        wait_until(t,"!document.querySelector('#taskHelp').open")
        assert b.evaluate('e=>document.activeElement===e') and before==ev('JSON.stringify(localStorage)'),k
        return sentence
    click('#setupGuest');click('#setupNext');click('#setupNext')
    guide('report',3);guide('wall',1)
    click('#setupBack');click('#setupBack')
    if not t.query_selector('#setupSkip'):click('#setupBack')
    click('#setupSkip')
    c.close();boot(True);t.goto(base)
    assert not ev('navigator.onLine')
    seen={}
    for lang in ['fr','es','it','pt-BR','de','en']:
        click('#languageToggle');click('[data-language="'+lang+'"]')
        for k in 'dashboard squads history heroes gear drone gorilla armament vs rules resources inventory'.split():
            click('#nav [data-tab='+k+']' if k!='inventory' else '[data-resource-section=inventory]')
            seen.setdefault(k,set()).add(guide(k))
        print('offline',lang)
    assert all(len(s)==6 for s in seen.values()),seen.keys()
    assert not errors,errors
    # Same native dialog nesting as the spending confirmation, with no transaction.
    ev('''()=>{const d=document.createElement("dialog");d.className="spend-dialog";d.innerHTML="<fieldset><legend></legend></fieldset>";document.body.append(d);d.showModal()}''')
    t.locator('.spend-dialog .lwHelp').click()
    assert t.is_visible('#taskHelp')
    t.keyboard.press('Escape');wait_until(t,"!document.querySelector('#taskHelp').open")
    assert t.is_visible('.spend-dialog')
    c.close();boot(True,True);t.goto(base)
    click('#nav [data-tab=squads]');guide('squads',2)
    click('#nav [data-tab=vs]');guide('vs')
    assert not errors,errors
    print('PASS desktop, nested dialogs, zoom, focus and storage')
    c.close();srv.shutdown()
