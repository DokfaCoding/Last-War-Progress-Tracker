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
def boot(offline=False):
    global c,t
    c=pw.chromium.launch_persistent_context(str(d/'user'),executable_path=os.environ['CHROMIUM_PATH'],
        offline=offline,proxy={'server':'http://127.0.0.1:1','bypass':'dokfa-tracker.github.io'},
        args=['--disable-background-networking','--disable-quic','--host-resolver-rules=MAP dokfa-tracker.github.io 127.0.0.1:'+str(srv.server_port)+', MAP * ~NOTFOUND','--ignore-certificate-errors-spki-list='+pin],
        locale='fr-FR',is_mobile=True,has_touch=True,viewport=dict(width=375,height=760))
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
    click('#setupGuest')
    t.select_option('#setupSeason','4')
    t.fill('#setupServer','1033')
    t.fill('#setupDay','12')
    assert ev("document.activeElement.id==='setupDay' && !localStorage.getItem(key)")
    other=c.new_page();other.goto('about:blank');other.close();t.reload()
    assert ev("setupStage==='season' && setupDraft.day==='12' && setupDraft.server==='1033'")
    click('#setupNext');t.select_option('#setupHQ','35');t.reload()
    assert ev("setupStage==='hq' && setupDraft.hq==='35'")
    click('#setupNext')
    labels=set()
    for language in ['en','es','it','pt-BR','de','fr']:
        click('#languageToggle');click('[data-language="'+language+'"]')
        labels.add(t.inner_text('#view .setup-choice:first-of-type p') if t.query_selector('#view .setup-choice:first-of-type p') else t.locator('#view .setup-choice p').first.inner_text())
        assert ev("document.querySelector('#brGuide').compareDocumentPosition(document.querySelector('#wallGuide'))===4")
    assert len(labels)==6
    click('#wallManual');t.select_option('#setupTeam0','Missile');t.reload()
    assert ev("setupDraft.teams[0]==='Missile'")
    t.select_option('#setupTeam0','Tank')
    click('#setupBack');click('#wallGuide');t.reload()
    assert ev("setupStage==='wall'&&wallFromGuide&&!wallResult")
    click('#wallBack');click('#brGuide')
    t.select_option('#brSide','left');t.select_option('#brTeam','1')
    ev("brFiles=[new File(['fake'],'synthetic-marker.png')];brFilePreviews=['blob:synthetic-marker'];render()")
    assert ev("!localStorage.getItem(guestSetup.slot).includes('synthetic-marker')")
    c.close()
    boot(True);c.set_offline(True);t.goto(base)
    assert ev("!navigator.onLine&&setupStage==='report'&&brGuide&&brSide==='left'&&brTeam===1&&!brRows.length&&!brFiles.length&&document.querySelector('#draftStatus').textContent.length>0")
    print('PASS no blur, language x6, manual, wall, report, cold offline')
    t.select_option('#brTeam','0')
    t.on('dialog',lambda d:d.accept())
    ev("""brRows=[{kind:'ew',id:'murphy',source:1,fields:{level:'115'},include:true,confirmedIdentity:true}];render()""")
    click('#brApply');t.wait_for_timeout(200)
    assert ev('brCommitted'),ev('[brApplyErrors,brMsg]')
    saved=ev('localStorage.getItem(key)')
    t.reload()
    assert ev("brCommitted&&setupStage==='report'&&!brRows.length&&findHero('murphy').level===115")
    assert saved==ev('localStorage.getItem(key)')
    click('#brFinish');t.reload()
    assert ev("setupStage==='teamQuick'")
    click('#quickFinish');click('#setupHome')
    assert ev('localStorage.getItem(guestSetup.slot)===null')
    before=export()
    click('#setupRestart');t.fill('#setupServer','99');t.reload()
    assert ev("setupStage==='season'&&setupExisting&&setupDraft.server==='99'")
    click('#setupBack');assert export()==before
    assert saved==ev('localStorage.getItem(key)')
    print('PASS partial report, no reapply, quick, existing save and JSON unchanged')
    ev("localStorage.setItem(guestSetup.slot,'{broken')");t.reload()
    assert ev('setupStage===null&&!localStorage.getItem(guestSetup.slot)')
    click('#nav [data-tab=rules]');click('#setupRestart')
    tab=c.new_page();tab.goto(base)
    t.fill('#setupServer','123')
    tab.fill('#setupServer','456')
    assert ev("JSON.parse(localStorage.getItem(guestSetup.slot)).d.server==='123'")
    tab.close()
    ev("Storage.prototype.setItem=function(){throw Error('quota')};void 0")
    t.fill('#setupServer','789')
    assert t.inner_text('#draftStatus')
    t.reload();click('#setupBack')
    assert export()==before
    print('PASS malformed, competing tabs and quota',errors)
    click('#setupRestart')
    t.fill('#setupServer','44')
    t.set_input_files('#file',dict(name='restore.json',mimeType='application/json',buffer=json.dumps(before).encode()))
    wait_until(t,"!setupStage&&!localStorage.getItem(guestSetup.slot)")
    assert export()==before
    click('#setupRestart')
    with t.expect_navigation(): ev("factoryReset()")
    t.wait_for_load_state()
    wait_until(t,"setupStage==='welcome'")
    assert ev("!localStorage.getItem(key)&&!localStorage.getItem(guestSetup.slot)")
    print('PASS JSON replace and reset')
    assert not errors
    c.close()
