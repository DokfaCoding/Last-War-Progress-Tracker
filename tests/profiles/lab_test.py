"""Disposable browser lab. --mock never contacts Auth. Otherwise read local CLI status on stdin."""
import json, os, re, secrets, sys, threading, time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import build_opener, ProxyHandler
from playwright.sync_api import sync_playwright

def loopback_only(event,args):
    if event=='socket.connect' and isinstance(args[1],tuple) and args[1][0]!='127.0.0.1':
        raise PermissionError()
sys.addaudithook(loopback_only)

mock = sys.argv[1:]==['--mock']
stage = 'setup'
url='http://127.0.0.1:4173/index.html'
email=secrets.token_hex(10)+'@example.com'
second_email=secrets.token_hex(10)+'@example.com'
password=secrets.token_hex(18)+'Aa1!'
replacement=secrets.token_hex(18)+'Bb2!'
def mark(name):
    global stage
    stage=name
    print('CHECK',name,flush=True)

from browser_probe import Static, ready, trace
ThreadingHTTPServer.request_queue_size=64
trace("starting lab_test.py")

seen=set()
valid=set()
def mail(subject,recipient=email):
    trace("Mailpit "+subject)
    if mock:
        valid.add((recipient,subject))
        return '123456'
    client=build_opener(ProxyHandler({}))
    def read(path):
        with client.open('http://127.0.0.1:54324/api/v1/'+path,timeout=4) as f:
            return json.load(f)
    for _ in range(30):
        for item in read('messages')['messages']:
            if not any(t['Address']==recipient for t in item['To']):continue
            if item['ID'] in seen:continue
            msg=read('message/'+item['ID'])
            body=msg['HTML']
            if {'CONFIRM':'Confirmer votre adresse','RECOVER':'Réinitialiser votre mot de passe','INVITE':'Accepter votre invitation'}[subject] not in body:continue
            assert not re.search(r'href|https?:|token_hash',body,re.I)
            seen.add(item['ID'])
            return re.search(r'<strong>([0-9]{6})</strong>',body)[1]
        time.sleep(.5)
    raise RuntimeError()

# Only for exercising the browser harness before the single CI run.
def fake(route):
    global current,record,confirmed
    req=route.request
    path=req.url.split('54321/')[1]
    body=req.post_data_json if req.post_data else {}
    def reply(data,status=200):
        route.fulfill(status=status,json=data,headers={'Access-Control-Allow-Origin':'*'})
    if path.startswith('auth/v1/token') and body['email']==second_email:
        return reply({'access_token':'mock2','user':{'id':'different'}})
    if req.headers.get('authorization')=='Bearer mock2':
        if path=='auth/v1/user':return reply({'id':'different','email_confirmed_at':True})
        if path.startswith('rest/v1/'):
            if req.method!='GET':return reply({},403)
            return reply([])
    if path.startswith('auth/v1/token'):
        return reply({'access_token':'mock','user':{'id':'device-test'}} if confirmed and body['password']==current else {},
                     200 if confirmed and body['password']==current else 400)
    if path=='auth/v1/verify':
        pair=(body['email'],{'signup':'CONFIRM','recovery':'RECOVER','invite':'INVITE'}[body['type']])
        if body['token']!='123456' or pair not in valid:return reply({'error_code':'otp_expired'},403)
        valid.remove(pair)
        confirmed=True
        return reply({'access_token':'mock','user':{'email':body['email']}})
    if path=='auth/v1/user':
        if req.method=='PUT':current=body['password']
        return reply({'id':'device-test','email_confirmed_at':True})
    if path.startswith('rest/v1/'):
        if req.method=='GET':return reply([record] if record else [])
        if record and body.get('expected_revision')!=record['revision']:
            return reply({'code':'PT409'},409)
        record={'user_id':'device-test','revision':str(int(record['revision'])+1 if record else 1),'payload':body['payload']}
        return reply([record])
    return reply({})

import tempfile
def perform(browser,key,directory):
    calls=[]
    def page(persistent=False,offline=False):
        launch=lambda **opts: p.chromium.launch_persistent_context(directory,executable_path=os.environ['CHROMIUM_PATH'],
            args=['--proxy-server=http://127.0.0.1:1','--proxy-bypass-list=127.0.0.1','--disable-background-networking'],
            offline=offline,**opts)
        c=(launch if persistent else browser.new_context)(viewport={'width':375,'height':760},is_mobile=True,has_touch=True,locale='fr-FR')
        c.add_init_script("if(window===top&&location.origin==='http://127.0.0.1:4173')window.trackerTestConfig={mode:'loopback',anon:"+json.dumps(key)+"}")
        if mock:c.route('http://127.0.0.1:54321/**',fake)
        c.on('request',lambda r:calls.append(r.method) if '54321/' in r.url else None)
        t=c.new_page()
        t.set_default_timeout(12000)
        trace("opening Tracker")
        t.goto(url,wait_until="domcontentloaded")
        trace("Tracker DOM ready")
        if offline:
            t.wait_for_selector('#profile')
            return t
        t.click('#profileEntry')
        t.wait_for_selector('#guest')
        assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
        return t
    def click(t,id):
        t.click('#'+id)
        t.locator('body[data-ready=yes]').wait_for(state='attached')
    def status(t,expected):
        t.locator('#status').filter(has_text=expected).wait_for()
        t.locator('body[data-ready=yes]').wait_for(state='attached')
    def login(t,pw,recipient=email):
        t.fill('#email',recipient)
        t.fill('#password',pw)
        click(t,'login')
    def save(t,n):
        t.fill('#stock',str(n))
        click(t,'save')
    def export(t,id,n):
        with t.expect_download() as d:click(t,id)
        value=json.loads(d.value.path().read_bytes())
        if n is not None:assert value['stock']==n
        return value
    def tracker(t):
        click(t,'tracker')
        frame=t.frame_locator('#mount iframe')
        frame.locator('#view').wait_for()
        return frame
    def rules(f,server):
        f.locator('#nav [data-tab=rules]').first.evaluate('el=>el.click()')
        f.locator('#playerServer').fill(str(server))
        f.locator('#playerServer').press('Tab')
    def snapshot(t):
        return t.evaluate("document.querySelector('iframe').contentWindow.labSnapshot()")
    def setpack(t,f):
        pack=t.evaluate('''()=>{
          const c=document.createElement('canvas');c.width=c.height=8;
          c.getContext('2d').fillRect(0,0,8,8);
          const ids=document.querySelector('#mount iframe')?.contentWindow.labIds()??Object.keys(catalog);
          return {format:'last-war-portrait-pack',version:1,portraits:Object.fromEntries(ids.map(k=>[k,c.toDataURL('image/webp')]))}
        }''')
        f.locator('#portraitFile').set_input_files(dict(name='sample.json',mimeType='application/json',buffer=json.dumps(pack).encode()))
        t.locator('body').evaluate("async()=>{for(let n=0;n<40&&!(window.labStore||localStorage).getItem('rain.hero.portraits.v1');n++)await new Promise(r=>setTimeout(r,50))}")
        assert t.evaluate("!!(window.labStore||localStorage).getItem('rain.hero.portraits.v1')")
    mark('guest and Google without address')
    t=page(True)
    click(t,'google')
    status(t,'Connexion Google refusée')
    click(t,'guest')
    mark('Tracker guest setup, inventory, history and local preferences')
    ready(t)
    t.click('#tracker')
    t.wait_for_selector('#setupGuest')
    f=t
    t.click('#setupGuest')
    t.click('#setupSkip')
    if t.locator('#setupHome').count():t.click('#setupHome')
    rules(f,1033)
    f.locator('#view').evaluate("""()=> {
      state.stock=71;
      state.powerHistory=powerApplyPlan([],{date:'2025-01-02',values:[11111111,22222222]},'manual');
      invCommit({component5:{min:5,max:5,raw:'5',approx:false}},'2025-01-02T10:00:00.000Z');
      setLanguage('de');localStorage.setItem('lwpt-appearance-v1','premium');save();
    }""")
    setpack(t,f)
    guest_seed=seed=t.evaluate("JSON.parse(localStorage.getItem('rain.hero.progress.v1'))")
    assert seed['server']==1033 and seed['heroes'] and seed['squads'] and len(seed['powerHistory'])==2
    assert seed['resources']['shared']['component5']['stock']==5
    t.locator("#nav [data-tab=rules]").first.evaluate("el=>el.click()")
    t.locator('#profileEntry').evaluate('a=>a.click()')
    click(t,'guest')
    local=export(t,'extras',None)
    assert local['rain.hero.language.v1']=='de' and local['lwpt-appearance-v1']=='premium'
    assert 'rain.hero.portraits.v1' in local
    assert export(t,'export',71)==seed
    click(t,'logout')
    assert not calls
    mark('six draft locales, no send on resume')
    titles=set()
    exports=set()
    for lang in ['en','es','pt-BR','it','de','fr']:
        t.select_option('#locale',lang)
        exports.add(t.text_content('#remote'))
        assert t.locator('#draft').count()==1
        for button in ['resume','resumeRecovery','invite']:
            t.fill('#email',email)
            click(t,button)
            titles.add(t.inner_text('#purpose'))
            assert t.is_visible('#newPassword')==(button!='resume')
            assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
            click(t,'cancel')
    assert len(exports)==6 and len(titles)==18 and not calls
    def reject(code):
        t.fill('#code',code)
        if t.is_visible('#newPassword'):t.fill('#newPassword',secrets.token_hex(15)+'Aa1!')
        with t.expect_response(lambda r:r.url.endswith('/auth/v1/verify') and r.request.method=='POST') as req:
            click(t,'confirm')
        assert req.value.status in [400,403,422] and req.value.json().get('error_code')=='otp_expired'
        assert t.is_visible('#verify') and not t.is_visible('#profile') and not t.input_value('#code')
        status(t,'Code invalide')
    def wrong(code):
        reject(str((int(code[0])+1)%10)+code[1:])
    def replay(button,code):
        t.fill('#email',email)
        click(t,button)
        reject(code)
        click(t,'cancel')
    mark('signup and confirmation required')
    t.fill('#email',email)
    t.fill('#password',password)
    click(t,'signup')
    status(t,'Consulte')
    click(t,'cancel')
    login(t,password)
    assert not t.is_visible('#profile')
    mark('confirm code from test inbox')
    # Re-open the pending local verification screen without another send.
    click(t,'resume')
    code=mail('CONFIRM')
    wrong(code)
    t.fill('#code',code)
    click(t,'confirm')
    status(t,'Adresse confirmée')
    replay('resume',code)
    mark('wrong and replayed confirmation rejected')
    mark('sign in, backup, explicit guest copy')
    login(t,password)
    status(t,'Compte vide')
    assert t.is_disabled('#copy')
    assert export(t,'backup',71)==seed
    assert t.is_disabled('#copy')
    t.check('#consent')
    click(t,'copy')
    status(t,'Synchronisé')
    assert t.input_value('#stock')=='71'
    assert export(t,'extras',None)=={}
    mark('Tracker account editing and local-only custom portrait')
    f=tracker(t)
    assert export(t,'draft',None)['payload']['server']==1033
    rules(f,1034)
    setpack(t,f)
    seed=snapshot(t)
    assert seed['server']==1034 and seed['powerHistory']
    click(t,'accept')
    status(t,'Synchronisé')
    assert export(t,'export',71)==seed
    assert 'rain.hero.portraits.v1' in export(t,'extras',None)
    click(t,'logout')
    assert not t.is_visible('#profile') and not t.input_value('#stock')
    mark('recover and reject former password')
    time.sleep(1.2)
    t.fill('#email',email)
    click(t,'recover')
    status(t,'Consulte')
    expired=mail('RECOVER')
    if mock:valid.clear()
    else:
        trace("intentional expiry wait 65s")
        time.sleep(65)
    reject(expired)
    mark('expired recovery rejected')
    click(t,'cancel')
    t.fill('#email',email)
    click(t,'recover')
    status(t,'Consulte')
    code=mail('RECOVER')
    wrong(code)
    t.fill('#code',code)
    t.fill('#newPassword',replacement)
    click(t,'confirm')
    status(t,'Mot de passe remplacé')
    replay('resumeRecovery',code)
    mark('wrong and replayed recovery rejected')
    login(t,password)
    assert not t.is_visible('#profile')
    login(t,replacement)
    status(t,'Synchronisé')
    mark('oversize recovery remains local')
    f=tracker(t)
    f.locator('#view').evaluate("()=>state.labPadding='x'.repeat(2097153)")
    click(t,'accept')
    status(t,'Copie de secours locale')
    click(t,'discard')
    assert export(t,'export',71)==seed
    mark('default refusal, withdrawal and new explicit consent')
    assert not t.evaluate("localStorage.getItem('lab.trusted.v1')")
    click(t,'logout')
    t.check('#trust')
    login(t,replacement)
    click(t,'untrust')
    assert not t.evaluate("localStorage.getItem('lab.trusted.v1')")
    assert not t.is_visible('#profile')
    t.check('#trust')
    login(t,replacement)
    status(t,'Synchronisé')
    mark('simulated revoked identity blocks REST access')
    before=len(calls)
    t.route('http://127.0.0.1:54321/auth/v1/user',lambda r:r.fulfill(status=401,json={},headers={'Access-Control-Allow-Origin':'*'}),times=1)
    click(t,'sync')
    status(t,'Session expirée')
    assert calls[before:]==['GET'] and not t.is_visible('#profile')
    assert not t.evaluate("localStorage.getItem('lab.trusted.v1')")
    t.check('#trust')
    login(t,replacement)
    status(t,'Synchronisé')
    mark('offline reconnect and persisted pending edit')
    t.context.set_offline(True)
    assert not t.evaluate('navigator.onLine')
    save(t,82)
    status(t,'En attente')
    t.context.set_offline(False)
    status(t,'Synchronisé')
    t.context.set_offline(True)
    assert not t.evaluate('navigator.onLine')
    save(t,83)
    status(t,'En attente')
    mark('trusted cold restart, no cloud traffic')
    t.context.close()
    before=len(calls)
    t=page(True,True)
    assert len(calls)==before and not t.is_visible('#sync')
    assert t.input_value('#stock')=='83'
    f=tracker(t)
    assert snapshot(t)['server']==1034
    rules(f,1035)
    seed=snapshot(t)
    click(t,'accept')
    status(t,'En attente')
    assert export(t,'export',83)==seed
    mark('lock on reconnect, verified identity required')
    t.context.set_offline(False)
    t.wait_for_selector('#login')
    assert len(calls)==before and not t.is_visible('#profile')
    t.check('#trust')
    login(t,replacement)
    status(t,'Synchronisé')
    assert export(t,'export',83)==seed
    mark('corrupt marker cannot resume')
    t.context.set_offline(True)
    t.evaluate("localStorage.setItem('lab.trusted.v1','{')")
    t.reload()
    t.wait_for_selector('#login')
    assert not t.is_visible('#profile')
    t.context.set_offline(False)
    t.check('#trust')
    login(t,replacement)
    status(t,'Synchronisé')
    t.context.set_offline(True)
    click(t,'logout')
    assert not t.evaluate("localStorage.getItem('lab.trusted.v1')")
    assert not t.is_visible('#resumeLocal') and not t.is_visible('#profile')
    t.reload()
    assert not t.is_visible('#resumeLocal')
    click(t,'guest')
    assert t.input_value('#stock')=='71'
    assert export(t,'extras',None)==local
    click(t,'logout')
    mark('another identity after offline logout')
    count=len(calls)
    t.context.set_offline(False)
    t.wait_for_timeout(250)
    assert len(calls)==count
    t.fill('#email',second_email)
    t.fill('#password',password)
    click(t,'signup')
    status(t,'Consulte')
    t.fill('#code',mail('CONFIRM',second_email))
    click(t,'confirm')
    status(t,'Adresse confirmée')
    login(t,password,second_email)
    status(t,'Compte vide')
    assert not t.is_visible('#editor') and not t.input_value('#stock')
    click(t,'rescue')
    status(t,'Aucun brouillon')
    click(t,'logout')
    t.close()
    t=t.context.new_page()
    t.set_default_timeout(12000)
    t.context.set_offline(True)
    t.goto(url)
    t.locator("#nav [data-tab=rules]").first.evaluate("el=>el.click()")
    t.locator("#profileEntry").evaluate("a=>a.click()")
    t.wait_for_selector("#guest")
    assert not t.is_visible("#resumeLocal") and not t.is_visible("#profile")
    t.context.set_offline(False)
    login(t,replacement)
    status(t,'Synchronisé')
    assert t.input_value('#stock')=='83'
    drafts=export(t,'rescue',None)
    assert len(drafts)==1 and len(drafts[0]['payload']['labPadding'])==2097153
    assert 'rain.hero.portraits.v1' in export(t,'extras',None)
    mark('second browser and independent guest')
    other=page()
    click(other,'guest')
    assert other.input_value('#stock')=='0'
    click(other,'logout')
    login(other,replacement)
    status(other,'Synchronisé')
    assert other.input_value('#stock')=='83' and not other.is_visible('#copy')
    assert export(other,'export',83)==seed
    assert export(other,'extras',None)=={}
    mark('manual transfer of device settings into empty partition')
    other.set_input_files('#restore',dict(name='appareil.json',mimeType='application/json',buffer=json.dumps(local).encode()))
    other.locator('#restoreBox').wait_for(state='hidden')
    other.locator('body[data-ready=yes]').wait_for(state='attached')
    assert export(other,'extras',None)==local
    assert export(other,'export',83)==seed
    f=tracker(other)
    assert snapshot(other)['powerHistory']==seed['powerHistory']
    assert snapshot(other)['resources']['shared']['component5']['stock']==5
    click(other,'discard')
    mark('divergent edits, both exports, logout')
    t.context.set_offline(True)
    assert not t.evaluate('navigator.onLine')
    f=tracker(t)
    rules(f,1036)
    first=snapshot(t)
    click(t,'accept')
    status(t,'En attente')
    save(other,95)
    status(other,'Synchronisé')
    t.context.set_offline(False)
    status(t,'Conflit')
    assert t.is_disabled('#save')
    assert export(t,'export',83)==first and first['server']==1036
    assert export(t,'remote',95)==dict(seed,stock=95)
    assert export(other,'export',95)==dict(seed,stock=95)
    click(t,'logout')
    click(t,'guest')
    assert t.input_value('#stock')=='71'
    click(other,'logout')
    click(t,'logout')
    mark('isolated invitation')
    invited=secrets.token_hex(10)+'@example.com'
    if not mock:
        # Fixture setup only. No redirects, no privileged key in Chromium.
        from http.client import HTTPConnection
        conn=HTTPConnection('127.0.0.1',54321,timeout=10)
        try:
            conn.request('POST','/auth/v1/invite',json.dumps({'email':invited}),
                         {'Content-Type':'application/json','apikey':key,'Authorization':'Bearer '+admin})
            assert conn.getresponse().status in [200,201]
        finally:conn.close()
    t.fill('#email',invited)
    click(t,'invite')
    t.fill('#code',mail('INVITE',invited))
    t.fill('#newPassword',secrets.token_hex(18)+'Aa1!')
    click(t,'confirm')
    status(t,'Invitation acceptée')
    assert not t.is_visible('#profile')
    click(t,'guest')
    assert export(t,'export',71)==guest_seed
    t.context.close()
    print('PASS browser', 'mock' if mock else 'loopback Auth, Mailpit and REST')

current,confirmed,record=password,False,None
try:
    env='' if mock else sys.stdin.read()
    key='mock' if mock else re.search(r"""^(?:LOCAL_ANON|ANON_KEY)=["']?([^"'\s]+)""",env,re.M)[1]
    if not mock:
        import base64
        admin=re.search(r"""^(?:LOCAL_FIXTURE|SERVICE_ROLE_KEY)=["']?([^"'\s]+)""",env,re.M)[1]
        assert json.loads(base64.urlsafe_b64decode(admin.split('.')[1]+'==='))['role']=='service_role'
        del env
        assert json.loads(base64.urlsafe_b64decode(key.split('.')[1]+'==='))['role']=='anon'
    root=Path(__file__).resolve().parents[2]
    server=ThreadingHTTPServer(('127.0.0.1',4173),partial(Static,directory=str(root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        trace("launch Auth browser")
        b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/google-chrome'),
            args=['--proxy-server=http://127.0.0.1:1','--proxy-bypass-list=127.0.0.1','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--disable-background-networking'])
        with tempfile.TemporaryDirectory() as directory:perform(b,key,directory)
        b.close()
    server.shutdown()
except Exception as exc:
    import traceback
    if mock:print(str(exc)[:280])
    print('FAIL',stage,type(exc).__name__,[f.lineno for f in traceback.extract_tb(exc.__traceback__) if f.filename==__file__])
    sys.exit(1)
