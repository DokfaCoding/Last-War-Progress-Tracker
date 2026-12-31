"""Exercise final bytes on a loopback alias, including SW upgrade + rollback.
Run from source root with two paths: guest and candidate distribution roots.
All Auth/REST responses intercepted. No direct access to any service.
"""
import sys,os,json,base64,ssl,hashlib,time,threading,tempfile,subprocess,functools
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
standard=os.getenv('STANDARD_TEST')=='1'
guest,candidate=[Path(v).resolve() for v in sys.argv[1:]]
meta=json.loads((candidate/'provenance.json').read_text())
owner=standard and meta.get('accounts')=='owner-pilot'
protected=standard and meta.get('captcha')=='turnstile'
public=standard and not owner
widget=protected or standard and json.loads((candidate/'provenance.json').read_text()).get('captcha')=='test-only'
tokens=set()
verified_purposes=set()
def fake_widget(route):
    assert widget
    route.fulfill(content_type='application/javascript',body="""window.turnstile={
      ready:()=>{throw Error("3857")},remove:()=>{},render:(target,o)=>{
        if(o.sitekey!=='1x00000000000000000000AA'||o.language!==document.documentElement.lang)throw Error();
        const mode=window.mockResult||'ok';
        if(mode==='missing'){setTimeout(()=>o.callback(''),10);return 'fake'}
        if(mode==='sdk')throw Error('synthetic');
        if(mode==='frame'){setTimeout(()=>o['error-callback']('200500'),50);return 'mock'}
        setTimeout(()=>{
          if(mode==='ok')o.callback(crypto.randomUUID());else if(mode==='repeat')o.callback('duplicate');
          else if(mode!=='wait')o[mode+'-callback']();
        },120);
        return 'fake';
      }}""".replace('1x00000000000000000000AA','0x4AAAAAAHFnRtB1lXZWWl5t' if protected else '1x00000000000000000000AA'))
base='https://dokfa-tracker.github.io/'
panel=base+'profiles/index.html'
api='https://rkxitpawkrvswktkcmgo.supabase.co/'
assert hashlib.sha256((guest/'runtime.sha256').read_bytes()).hexdigest()in (['fbf7e66f0be8800136f4fee4a69eacf8ecacf9706999bdf1a15ba8a4f60da569','d3dedf91adaa2e38cc4a24066214114a1f1964d6dc058083b3e4410189202ff9','53979823cd151bc08f56d16c643413b1694b7d2478b346143099c3040beee093','5dee71f5646895431f1c87d8d37ffebed852ef3c8dac89a4f1ec1c07d9b1babd','efb77d5aa90536e097d50abb2add6619524d54b56c1350be7f804852e83cf925','1c4405495366e3014c98e553dd221a4b4f7b97d6b2b1ca12bb78cf62916dfae4','10448cddff75bdf4b3256f4fcb99063cc61ca89cd9718c1bd643d740bae4ae1a','f43af1989774634c8f96fa442092556df0fe1e3ef27308076b09dd345313f269','081e27e41f952174a2148f4b4be23819fdcd11b50a90c7012fec5809db89c4be','fe3808cf74c3b785248ef01668e9b3b925b9ff1306c477f3bbdf925eb00bad29','9d2c2ce45a08c37a38eed854502abeff9e7854b2334edf77ca86727607c52070','cecfee957a8439faca88ecfc17195d5e1d9871e4b34ff244f7b0b41c1378cb8e'] if standard else ['f4b59dafd40bc5771236a5ea21010bb16620973269f58d6b113c3c1de2b8ed49'])
for folder in [guest,candidate]:
    subprocess.run(['sha256sum','--quiet','-c','../runtime.sha256'],cwd=folder/'runtime',check=True)
key="localStorage.getItem('rain.hero.progress.v1')"
expected=[12345678,23456789,34567890]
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
def load(data,yes,kind):
    dialogs=[]
    def answer(d):
        dialogs.append(d.type)
        d.accept() if yes else d.dismiss()
    t.on('dialog',answer)
    click('#nav [data-tab=rules]')
    with t.expect_file_chooser() as chooser:click('#import')
    chooser.value.set_files(dict(name='synthetic.json',mimeType='application/json',buffer=json.dumps(data).encode()))
    wait_until(t,"document.querySelector('#file').value===''")
    t.remove_listener('dialog',answer)
    assert dialogs==[kind]
def cache(folder,n):
    wait_until(t,'!!navigator.serviceWorker.controller')
    hashes=t.evaluate("""async()=>{const keys=await caches.keys();if(keys.length!==1)throw Error('stale');const c=await caches.open(keys[0]);return Promise.all((await c.keys()).map(async k=>[k.url,Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await (await c.match(k)).arrayBuffer()))).map(n=>n.toString(16).padStart(2,"0")).join("")]))}""")
    assert len(hashes)==n and sum('/ocr/' in u for u,h in hashes)==6
    for u,h in hashes:
        assert u.startswith(base) and hashlib.sha256((folder/'runtime'/urlsplit(u).path.lstrip('/')).read_bytes()).hexdigest()==h
    print('PASS cache',n)
def switch(folder):
    if public and folder==guest:
        help_tab=c.new_page()
        help_tab.goto(panel)
        help_tab.wait_for_selector('#panelVersion')
        assert not help_tab.is_visible('#trackerUpdate')
    link.unlink()
    link.symlink_to(folder/'runtime',target_is_directory=True)
    t.evaluate("async()=>{const r=await navigator.serviceWorker.ready;await r.update()}")
    wait_until(t,"async()=>!!(await navigator.serviceWorker.ready).waiting")
    if public and folder==guest:
        help_tab.wait_for_selector('#trackerUpdate')
        hints=set()
        for lang in langs:
            help_tab.select_option('#locale',lang)
            hints.add(help_tab.inner_text('#trackerUpdate'))
        assert len(hints)==6 and help_tab.evaluate('!!navigator.serviceWorker.controller')
        assert export()==data
        print('PASS waiting worker, six hints, live export before manual restart')
    c.close()
def boot(offline=False):
    global c,t
    c=pw.chromium.launch_persistent_context(str(d/'user'),executable_path=os.environ['CHROMIUM_PATH'],
        offline=offline,proxy={'server':'http://127.0.0.1:1','bypass':'dokfa-tracker.github.io'},
        args=['--disable-background-networking','--disable-quic','--host-resolver-rules=MAP dokfa-tracker.github.io 127.0.0.1:'+str(srv.server_port)+', MAP * ~NOTFOUND','--ignore-certificate-errors-spki-list='+pin],
        locale='fr-FR',is_mobile=True,has_touch=True,viewport=dict(width=375,height=760))
    c.set_default_timeout(16000)
    c.on('request',lambda req:origins.add(urlsplit(req.url).hostname))
    c.route(api+'**',handle)
    c.route('https://challenges.cloudflare.com/**',fake_widget)
    t=c.new_page()
    t.on('pageerror',lambda e:errors.append(str(e)[:80]))
    t.on('console',lambda m:errors.append(m.text[:70]) if 'Content Security Policy' in m.text and 'image' not in m.text else None)
    t.add_init_script("window.trackerTestConfig={mode:'loopback',anon:'mock'}")
def handle(route):
    global challenge,record
    q=route.request
    u=urlsplit(q.url)
    h={'Access-Control-Allow-Origin':base.rstrip('/'),'Access-Control-Allow-Headers':'authorization,apikey,content-type,prefer','Access-Control-Allow-Methods':'GET,POST,PATCH,PUT,OPTIONS'}
    if q.method=='OPTIONS':return route.fulfill(status=204,headers=h)
    p=u.path
    calls.append(p)
    user=dict(id='synthetic',email=email,email_confirmed_at=True,is_anonymous=False,identities=[dict(provider='google',identity_data=dict(email=provider_mail,email_verified=verified))])
    if p.endswith('/authorize'):
        args=parse_qs(u.query)
        assert args['redirect_to']==[panel] and args['code_challenge_method']==['s256'] and args['provider']==['google']
        challenge=args['code_challenge'][0]
        return route.fulfill(body='mock',content_type='text/html')
    body=q.post_data_json if q.post_data else None
    assert not owner or not p.endswith('/signup')
    if widget and (p.endswith(('/signup','/recover')) or 'grant_type=password' in u.query):
        answer=body['gotrue_meta_security']['captcha_token']
        assert answer and (answer=='duplicate' or answer not in tokens)
        if answer in tokens:return route.fulfill(status=400,headers=h,body=json.dumps({'error_code':'captcha_failed'}))
        tokens.add(answer)
    elif body:assert 'gotrue_meta_security' not in body
    if p.endswith('/signup') and calls.count(p)>1:
        return route.fulfill(status=200,headers=h,body=json.dumps({'identities':[]}))
    if p.endswith('/token') or p.endswith('/verify'):
        if 'pkce' in u.query:
            assert base64.urlsafe_b64encode(hashlib.sha256(body['code_verifier'].encode()).digest()).decode().rstrip('=')==challenge
        if p.endswith('/verify'):
            purpose=body['type']
            assert purpose in ('signup' if standard else 'invite','recovery')
            if body['token']=='00000000' or purpose in verified_purposes:
                return route.fulfill(status=403,headers=h,body=json.dumps({'error_code':'otp_expired'}))
            assert body['token']=='01234567'
            verified_purposes.add(purpose)
        result=dict(user=user,access_token='synthetic-session')
    elif p.endswith('/user'):result=user
    elif p.endswith('/signup') or p.endswith('/logout') or p.endswith('/recover'):result={}
    elif p.endswith('/lwpt_profile_access'):result=user['id'] if admit else None
    elif p.endswith('/lwpt_player_progress'):
        assert admit
        if q.method=='POST':
            assert record is None and body['payload']==data
            record=dict(user_id=user['id'],revision='1',payload=body['payload'])
        elif q.method=='PATCH':
            assert record and body['expected_revision']==record['revision']
            record=dict(user_id=user['id'],revision=str(int(record['revision'])+1),payload=body['payload'])
        else:assert q.method=='GET'
        result=[record] if record else []
    else:raise AssertionError(p)
    route.fulfill(body=json.dumps(result),content_type='application/json',headers=h)
def signin():
    t.fill('#email',email)
    t.fill('#password','synthetic-only')
    t.click('#login')
def google(fail=False):
    t.fill('#email','' if standard else email)
    t.click('#google')
    t.wait_for_url(api+'auth/v1/authorize**')
    t.goto(panel+('?error=access_denied' if fail else '?code='+'z'*36))
    wait_until(t,"location.search==='' && !sessionStorage.getItem('lwpt.pages.pkce.v1')")
def ready(selector):
    t.wait_for_selector(selector)
    wait_until(t,"document.body.dataset.ready==='yes'")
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
admit=False
email='synthetic@example.invalid'
provider_mail=email;verified=True
calls=[];errors=[];origins=set();record=None
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    d=Path(tmp)
    link=d/'site';link.symlink_to(guest/'runtime',target_is_directory=True)
    priv=d/'priv';cert=d/'cert'
    subprocess.run(['openssl','req','-x509','-newkey','ec','-pkeyopt','ec_paramgen_curve:prime256v1','-nodes','-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:dokfa-tracker.github.io','-keyout',priv,'-out',cert],check=True)
    pin=base64.b64encode(hashlib.sha256(subprocess.check_output(['openssl','pkey','-in',priv,'-pubout','-outform','DER'])).digest()).decode()
    tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);tls.load_cert_chain(cert,priv)
    srv=Server(('127.0.0.1',0),functools.partial(Handler,directory=str(link)))
    srv.socket=tls.wrap_socket(srv.socket,server_side=True)
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    boot();t.goto(base);cache(guest,32 if (guest/"runtime/privacy.html").exists() else 31 if standard else 27)
    click('#setupGuest');click('#setupSkip')
    if t.query_selector('#setupHome'):click('#setupHome')
    t.reload()
    t.evaluate("state.server=1033;state.stock=71;state.resources.shared.component5={...state.resources.shared.component5,stock:5};state.powerHistory=powerApplyPlan([],{date:'2025-01-02',values:[11111111,22222222]},'manual');save()")
    data=export();assert len(data['heroes'])==31 and len(data['squads'])==3 and len(data['powerHistory'])==2
    switch(candidate)
    boot();t.goto(base);cache(candidate,32 if standard else 31)
    assert export()==data and bool(t.query_selector('#profileEntry'))==public and not t.evaluate('!!window.trackerProfiles')
    assert t.evaluate("""async()=>{const m=await(await fetch('manifest.webmanifest')).json();for(const icon of m.icons){let img=new Image;img.src=icon.src;await img.decode();if(img.width!==parseInt(icon.sizes))return false}return ['id','scope','start_url'].every(k=>m[k]==='./') && (await navigator.serviceWorker.ready).scope===location.href}""")
    load({'version':999},True,'alert');assert export()==data
    load(dict(data,server=99),False,'confirm');assert export()==data
    load(data,True,'confirm');assert export()==data
    langs=['en','es','pt-BR','it','de','fr']
    for lang in langs:
        click('#languageToggle');click('[data-language="'+lang+'"]')
        assert t.evaluate('document.documentElement.lang')==lang
        if standard:assert t.is_visible('.notice-'+lang)
    assert not calls
    assert 'challenges.cloudflare.com' not in origins
    print('PASS guest upgrade, icons, JSON, cancellation, six languages')
    t.click('#profileEntry') if public else t.goto(panel);ready('#login')
    if owner:
        t.evaluate("window.siteKey='wrong';localStorage.siteKey='wrong';window.trackerTestConfig={siteKey:'wrong'}")
        assert t.evaluate('window.trackerProfiles.signup===false && window.trackerProfiles.ownerPilot')
        t.evaluate("document.getElementById('signup').click()");ready('#login');assert not calls
    if public:
        assert 'accounts15' in t.inner_text('#panelVersion')
        assert t.evaluate('trackerProfiles.google && trackerProfiles.signup && trackerProfiles.standard')
    headings=set()
    for lang in langs:
        t.select_option('#locale',lang);headings.add(t.inner_text('h1'))
        assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if standard:
            assert t.is_visible('.notice-'+lang)
            if widget:
                if lang==langs[0]:
                    t.fill('#email','bad');t.fill('#password','synthetic-only');t.click('#login');ready('#login');assert not calls
                    t.fill('#email',email);t.fill('#password','');t.click('#login');ready('#login');assert not calls
                    def block(r):r.abort()
                    pattern='https://challenges.cloudflare.com/**'
                    c.route(pattern,block)
                    signin();ready('#login');assert t.inner_text('#status').startswith('T02') and not calls
                    c.unroute(pattern,block)
                t.evaluate("window.mockResult='expired'")
                signin();ready('#login')
                assert t.inner_text('#status').startswith('T05') and not calls
    if widget:
        for result,code in [('missing','T08'),('sdk','T03'),('frame','T04'),('error','T08'),('timeout','T05'),('wait','T06')]:
            t.evaluate('(v)=>window.mockResult=v',result)
            signin()
            if result=='wait':
                t.wait_for_selector('#stopCheck')
                assert t.evaluate("document.activeElement.id==='stopCheck'")
                t.keyboard.press('Enter')
            ready('#login');assert not calls
            assert t.inner_text('#status').startswith(code),result
        c.set_offline(True);signin();ready('#login');assert not calls and t.inner_text('#status').startswith('T01')
        c.set_offline(False)
        t.evaluate("window.mockResult='repeat'")
        tokens.add('duplicate')
        signin();ready('#login')
        assert calls==['/auth/v1/token'] and t.inner_text('#status').startswith('T07')
        t.evaluate("window.mockResult='ok'")
        print('PASS simulated expiry, errors, timeout, keyboard cancellation in isolated widget flow')
    assert len(headings)==6 and t.is_visible('#signup')==public
    if not standard:click('#signup');ready('#login');assert not calls
    for flow in (['recover'] if owner else ['signup' if standard else 'invite','recover']):
        if standard:
            t.goto(panel);ready('#login')
            t.fill('#password','synthetic-only')
        t.fill('#email',email);t.click('#'+flow);ready('#confirm')
        if flow=='signup':
            t.fill('#code','012345678');t.click('#confirm');ready('#confirm')
            assert '/auth/v1/verify' not in calls
        if public:
            t.fill('#code','00000000')
            if flow=='recover':t.fill('#newPassword','synthetic-only')
            t.click('#confirm');ready('#confirm')
            assert not t.input_value('#code') and not t.is_visible('#tracker')
        if flow!='signup':t.fill('#newPassword','synthetic-only')
        t.fill('#code','01234567');t.click('#confirm')
        ready('#login')
        if public:
            t.fill('#email',email)
            t.click('#resume' if flow=='signup' else '#resumeRecovery');ready('#confirm')
            t.fill('#code','01234567')
            if flow=='recover':t.fill('#newPassword','synthetic-only')
            t.click('#confirm');ready('#confirm')
            assert not t.input_value('#code') and not t.is_visible('#tracker')
            t.click('#cancel');ready('#login')
    assert calls.count('/auth/v1/verify')==(6 if public else 1 if owner else 2)
    if public:assert verified_purposes=={'signup','recovery'} and record is None
    signin();ready('#login')
    assert '/rest/v1/rpc/lwpt_profile_access' in calls and '/rest/v1/lwpt_player_progress' not in calls
    google(True);ready('#login')
    google();ready('#login')
    assert '/rest/v1/lwpt_player_progress' not in calls
    print('PASS confirmation and recovery OTP, login + PKCE denied without admission, cancel')
    admit=True
    if standard:
        before_reads=calls.count('/rest/v1/rpc/lwpt_profile_access')
        for provider_mail,verified in [('other@example.invalid',True),(email,False)]:
            google();ready('#login')
            assert calls.count('/rest/v1/rpc/lwpt_profile_access')==before_reads
            assert record is None
        provider_mail=email;verified=True
        print('PASS Google mismatched or unverified email blocked before profile access')
    google();ready('#backup')
    assert record is None and t.is_disabled('#copy')
    assert download('#backup')==data
    t.check('#consent');t.click('#copy');ready('#tracker')
    assert record['payload']==data
    t.click('#logout');ready('#login')
    if public:
        first=json.dumps(record,sort_keys=True)
        reads=calls.count('/rest/v1/lwpt_player_progress')
        t.goto(panel);ready('#login')
        t.fill('#email',email);t.fill('#password','synthetic-only');t.click('#signup');ready('#confirm')
        t.click('#cancel');ready('#login')
        assert calls.count('/auth/v1/signup')==2 and calls.count('/rest/v1/lwpt_player_progress')==reads
        assert first==json.dumps(record,sort_keys=True)
        print('PASS masked duplicate signup does not read or change existing save')
    t.check('#trust');signin();ready('#tracker');assert t.is_visible('#untrust')
    assert 'synthetic-session' not in t.evaluate('JSON.stringify([localStorage,sessionStorage])')
    count=len(calls)
    c.close()
    boot(True);c.set_offline(True);t.goto(base)
    cold=export()
    print('Cold start',t.evaluate('navigator.onLine'),[k for k in data.keys()|cold.keys() if data.get(k)!=cold.get(k)])
    assert cold==data
    assert not t.evaluate('navigator.onLine')
    if standard:
        with t.expect_popup() as popup:t.locator('.privacyLink:visible').first.click()
        policy=popup.value
        print('Notice',policy.url,policy.title());policy.wait_for_selector('section:visible',timeout=3500)
        for lang in langs:
            policy.click('nav a[href="#'+lang+'"]')
            assert policy.is_visible('section[id="'+lang+'"]')
            shown=policy.inner_text('section:visible')
            assert all(word in shown for word in ['Christopher Javaux (Dokfa)','24','GitHub Pages','Google','Brevo','Supabase','Cloudflare','CNIL','TLS'])
            assert policy.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert policy.locator('section:visible a[href^="mailto:"]').get_attribute('href')=='mailto:lastwar.progress.tracker@gmail.com'
        policy.close()
        print('PASS offline notice and six language anchors')
    before=t.evaluate(key)
    assert scan()==expected
    t.goto(panel);ready('#tracker')
    assert not t.is_visible('#sync')
    t.click('#tracker')
    f=t.frame_locator('#mount iframe')
    f.locator('#nav [data-tab=gear]').first.evaluate('e=>e.click()')
    assert f.locator('#view').evaluate("e=>window.innerWidth===document.documentElement.scrollWidth")
    f.locator('#view').evaluate('e=>{state.stock=72;save()}')
    t.click('#accept');ready('#tracker')
    assert download('#export')['stock']==72 and record['payload']['stock']==71
    assert t.evaluate(key)==before and len(calls)==count
    print('PASS cold offline guest, 3 OCR powers, trusted editor, dirty local state')
    c.set_offline(False);ready('#login')
    assert len(calls)==count and not t.is_visible('#tracker')
    t.check('#trust');signin();ready('#tracker')
    assert record['payload']['stock']==72 and record['revision']=='2'
    # Stage a new local change while a second device advances the same row.
    t.click('#tracker')
    f=t.frame_locator('#mount iframe')
    f.locator('#nav [data-tab=gear]').first.wait_for(state='attached')
    f.locator('#view').evaluate('e=>{state.stock=73;save()}')
    record=dict(record,revision='3',payload=dict(record['payload'],stock=74))
    t.click('#accept');ready('#conflict')
    assert t.is_disabled('#tracker') and t.is_disabled('#sync')
    assert download('#export')['stock']==73 and download('#remote')['stock']==74
    assert record['revision']=='3'
    print('PASS independent changes, conflict locked and both JSON exports')
    t.click('#untrust');ready('#login')
    c.set_offline(True);t.goto(panel);ready('#login')
    assert not t.is_visible('#tracker')
    c.set_offline(False);t.goto(base);assert export()==data
    cache(candidate,32 if standard else 31)
    print('PASS revalidation, sync, trust withdrawal and independent guest')
    switch(guest);boot();t.goto(base);cache(guest,32 if (guest/"runtime/privacy.html").exists() else 31 if standard else 27);assert export()==data
    assert not t.query_selector('#profileEntry')
    assert t.evaluate("JSON.parse(localStorage['lwpt.pages.account.synthetic']).payload.stock")==73
    c.close();srv.shutdown()
    assert not errors,errors[:3]
    assert 'dokfacoding.github.io' not in origins
    if widget:assert len(tokens)>=4
    else:assert 'challenges.cloudflare.com' not in origins
    print('PASS rollback, account and guest preserved, no legacy requests')
