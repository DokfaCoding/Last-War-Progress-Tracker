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

    # Optional second path exercises a real waiting worker with all clients closed.
    if len(sys.argv)>2:
        previous=Path(sys.argv[2]).resolve()
        link.unlink();link.symlink_to(previous/'runtime',target_is_directory=True)
        boot();t.goto(base);cache(previous,32)
        link.unlink();link.symlink_to(candidate/'runtime',target_is_directory=True)
        t.evaluate("async()=>{const r=await navigator.serviceWorker.ready;await r.update()}")
        wait_until(t,"async()=>!!(await navigator.serviceWorker.ready).waiting")
        c.close()
    boot(bool(len(sys.argv)>2));t.goto(base);cache(candidate,32)
    ev=lambda code:t.evaluate(code)
    t.set_default_timeout(4000)
    poses=set()
    def picture(selector):
        assert not ev('navigator.onLine')
        owl=t.locator(selector)
        pos=owl.evaluate('''async e=>{
            const style=getComputedStyle(e),img=new Image;
            img.src=style.backgroundImage.slice(5,-2);
            await img.decode();
            if(!img.src.startsWith('data:image/webp;')||img.naturalWidth!==300||img.naturalHeight!==300||e.clientWidth<60)throw Error('atlas');
            return style.backgroundPosition.replaceAll("0px","0%");
        }''')
        poses.add(pos)
        return pos
    def snap(name):
        if os.getenv('PREVIEW'):
            t.wait_for_timeout(320)
            t.screenshot(path=os.path.join(os.environ['PREVIEW'],name+'.png'))
    def legal(lang,settings=False):
        assert not t.locator('header .privacyLink,body>.privacyLink').count()
        for scope in ['main>footer']+(['#view'] if settings else []):
            link=t.locator(scope+' .privacyLink:visible')
            assert link.count()==1 and link.get_attribute('href')=='/privacy.html#'+lang
            assert link.bounding_box()['height']>=44
            link.scroll_into_view_if_needed()
            assert link.evaluate('e=>{const b=e.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth}')
    legal('fr')
    c.close();boot(True);t.goto(base)
    assert not ev('navigator.onLine')
    def guide(k,photos=0):
        b=t.locator('#view button[data-help="'+k+'"]')
        assert b.count()==1 and b.is_visible(),(k,errors,ev("Array.from(document.querySelectorAll('.lwHelp'),x=>x.dataset.help)"))
        before=ev('JSON.stringify(localStorage)')
        b.focus();t.keyboard.press('Enter')
        assert t.is_visible('#taskHelp') and ev("document.activeElement.matches('#taskHelp .exit')")
        assert ev("document.querySelector('#taskHelp ol').scrollWidth<=document.querySelector('#taskHelp ol').clientWidth")
        assert 3<=t.locator('#taskHelp li').count()<=4
        pos=picture('#taskHelp .owl')
        if k in ['report','wall','inventory']:assert pos=='0% 100%'
        if k=='dashboard':assert pos=='0% 0%'
        if k=='report':snap('owl-rapport')
        assert t.locator('#taskHelp li:not(:has(img))').count()==0
        assert ev("Array.from(document.querySelectorAll('#taskHelp img')).length>=3")
        t.evaluate("async()=>{for(const im of document.querySelectorAll('#taskHelp img'))await im.decode()}")
        if photos:
            assert t.locator('#taskHelp .photo').count()==photos
            for photo in t.locator('#taskHelp .photo').all():
                photo.click()
                wait_until(t,"document.querySelector('#importExampleDialog').open && document.querySelector('#importExampleImage').naturalWidth>0")
                t.keyboard.press('Escape')
                wait_until(t,"!document.querySelector('#importExampleDialog').open")
                assert photo.evaluate('e=>document.activeElement===e')
        if os.getenv('PREVIEW') and k in ('report','inventory','armament','drone','vs') and ev("language==='fr'"):
            t.screenshot(path=os.path.join(os.environ['PREVIEW'],k+'.png'))
        sentence=t.inner_text('#taskHelp .caption')
        if photos:t.locator('#taskHelp .exit').click()
        else:t.keyboard.press('Escape')
        wait_until(t,"!document.querySelector('#taskHelp').open")
        assert b.evaluate('e=>document.activeElement===e') and before==ev('JSON.stringify(localStorage)'),k
        return sentence
    click('#setupGuest');click('#setupNext');click('#setupNext')
    guide('report',5);guide('wall',3)
    click('#setupBack');click('#setupBack')
    if not t.query_selector('#setupSkip'):click('#setupBack')
    click('#setupSkip')
    c.close();boot(True);t.goto(base)
    assert not ev('navigator.onLine')
    seen={}
    t.evaluate('scrollTo(0,0)');snap('owl-dashboard')
    t.set_viewport_size({'width':320,'height':690})
    for lang in ['fr','es','it','pt-BR','de','en']:
        click('#languageToggle');click('[data-language="'+lang+'"]')
        for k in 'dashboard squads history heroes gear drone gorilla armament vs rules resources inventory'.split():
            click('#nav [data-tab='+k+']' if k!='inventory' else '[data-resource-section=inventory]')
            seen.setdefault(k,set()).add(guide(k))
        click('#nav [data-tab=rules]')
        legal(lang,True)
        t.locator('server-calendar #help').click()
        assert picture('server-calendar dialog .owl')=='100% 0%'
        if lang=='fr':snap('owl-calendar')
        for shot in t.locator('server-calendar dialog .sample').all():
            shot.locator('img').evaluate('im=>im.decode()')
            shot.focus();t.keyboard.press('Enter')
            t.locator('#importExampleImage').evaluate('im=>im.decode()')
            assert t.is_visible('#importExampleDialog')
            t.keyboard.press('Escape')
            wait_until(t,"!document.querySelector('#importExampleDialog').open")
            assert shot.evaluate("e=>e.matches(':focus')")
        t.keyboard.press('Escape')
        if lang=='fr':
            t.evaluate('scrollTo(0,document.body.scrollHeight)');snap('owl-footer')
        print('offline',lang)
    assert all(len(s)==6 for s in seen.values()),seen.keys()
    assert not errors,errors
    # Same native dialog nesting as the spending confirmation, with no transaction.
    ev('''()=>{const d=document.createElement("dialog");d.className="spend-dialog";d.innerHTML="<fieldset><legend></legend></fieldset>";document.body.append(d);d.showModal()}''')
    t.locator('.spend-dialog .lwHelp').click()
    assert t.is_visible('#taskHelp')
    assert picture('#taskHelp .owl')=='100% 100%' and len(poses)==4
    t.keyboard.press('Escape');wait_until(t,"!document.querySelector('#taskHelp').open")
    assert t.is_visible('.spend-dialog')
    c.close();boot(True,True);t.goto(base)
    click('#nav [data-tab=rules]');legal('en',True)
    click('#nav [data-tab=squads]');guide('squads',6)
    click('#nav [data-tab=vs]');guide('vs')
    assert not errors,errors
    print('PASS offline atlas and calendar, no CSP violations', sorted(poses))
    print('PASS desktop, nested dialogs, zoom, focus and storage')
    c.close();srv.shutdown()
