"""Disposable browser lab. --mock never contacts Auth. Otherwise read local CLI status on stdin."""
import json, os, re, secrets, sys, threading, time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import build_opener, ProxyHandler
from playwright.sync_api import sync_playwright

mock = sys.argv[1:]==['--mock']
stage = 'setup'
url='http://127.0.0.1:4173/lab/'
email=secrets.token_hex(10)+'@example.com'
password=secrets.token_hex(18)+'Aa1!'
replacement=secrets.token_hex(18)+'Bb2!'
def mark(name):
    global stage
    stage=name
    print('CHECK',name,flush=True)

class Static(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def mail(subject):
    if mock:return '123456'
    client=build_opener(ProxyHandler({}))
    def read(path):
        with client.open('http://127.0.0.1:54324/api/v1/'+path,timeout=4) as f:
            return json.load(f)
    for _ in range(30):
        for item in read('messages')['messages']:
            if not any(t['Address']==email for t in item['To']):continue
            msg=read('message/'+item['ID'])
            body=msg.get('Text','')+' '+msg.get('HTML','')
            match=re.search(subject+r'\s*([0-9]{6})',body)
            if match:return match.group(1)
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
    if path.startswith('auth/v1/token'):
        return reply({'access_token':'mock'} if confirmed and body['password']==current else {},
                     200 if confirmed and body['password']==current else 400)
    if path=='auth/v1/verify':
        confirmed=True
        return reply({'access_token':'mock'})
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

def perform(browser,key):
    calls=[]
    def page():
        c=browser.new_context(viewport={'width':375,'height':760},is_mobile=True,has_touch=True,locale='fr-FR')
        c.add_init_script("if(location.origin==='http://127.0.0.1:4173')window.localLabKey="+json.dumps(key))
        if mock:c.route('http://127.0.0.1:54321/**',fake)
        c.on('request',lambda r:calls.append(r.method) if '54321/' in r.url else None)
        t=c.new_page()
        t.set_default_timeout(12000)
        t.goto(url)
        t.wait_for_selector('#guest')
        assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
        return t
    def click(t,id):
        t.click('#'+id)
        t.locator('body[data-ready=yes]').wait_for(state='attached')
    def status(t,expected):
        t.locator('#status').filter(has_text=expected).wait_for()
        t.locator('body[data-ready=yes]').wait_for(state='attached')
    def login(t,pw):
        t.fill('#email',email)
        t.fill('#password',pw)
        click(t,'login')
    def save(t,n):
        t.fill('#stock',str(n))
        click(t,'save')
    def export(t,id,n):
        with t.expect_download() as d:click(t,id)
        assert json.loads(d.value.path().read_bytes())['stock']==n
    mark('guest and simulated Google')
    t=page()
    click(t,'google')
    status(t,'Simulation Google')
    click(t,'guest')
    save(t,71)
    click(t,'logout')
    assert not calls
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
    t.fill('#code',mail('CONFIRM'))
    click(t,'confirm')
    status(t,'Adresse confirmée')
    mark('sign in, backup, explicit guest copy')
    login(t,password)
    status(t,'Compte vide')
    assert t.is_disabled('#copy')
    export(t,'backup',71)
    assert t.is_disabled('#copy')
    t.check('#consent')
    click(t,'copy')
    status(t,'Synchronisé')
    assert t.input_value('#stock')=='71'
    click(t,'logout')
    assert not t.is_visible('#profile') and not t.input_value('#stock')
    mark('recover and reject former password')
    time.sleep(1.2)
    t.fill('#email',email)
    click(t,'recover')
    status(t,'Consulte')
    t.fill('#code',mail('RECOVER'))
    t.fill('#newPassword',replacement)
    click(t,'confirm')
    status(t,'Mot de passe remplacé')
    login(t,password)
    assert not t.is_visible('#profile')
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
    t.close()
    t=t.context.new_page()
    t.context.set_offline(False)
    t.goto(url)
    login(t,replacement)
    status(t,'Synchronisé')
    assert t.input_value('#stock')=='83'
    mark('second browser and independent guest')
    other=page()
    click(other,'guest')
    assert other.input_value('#stock')=='0'
    click(other,'logout')
    login(other,replacement)
    status(other,'Synchronisé')
    assert other.input_value('#stock')=='83' and not other.is_visible('#copy')
    mark('divergent edits, both exports, logout')
    t.context.set_offline(True)
    assert not t.evaluate('navigator.onLine')
    save(t,90)
    save(other,95)
    status(other,'Synchronisé')
    t.context.set_offline(False)
    status(t,'Conflit')
    assert t.is_disabled('#save')
    export(t,'export',90)
    export(t,'remote',95)
    click(t,'logout')
    click(t,'guest')
    assert t.input_value('#stock')=='71'
    click(other,'logout')
    print('PASS browser', 'mock' if mock else 'loopback Auth, Mailpit and REST')

current,confirmed,record=password,False,None
try:
    key='mock' if mock else re.search(r"""^(?:LOCAL_ANON|ANON_KEY)=["']?([^"'\s]+)""",sys.stdin.read(),re.M)[1]
    if not mock:
        import base64
        assert json.loads(base64.urlsafe_b64decode(key.split('.')[1]+'==='))['role']=='anon'
    server=ThreadingHTTPServer(('127.0.0.1',4173),partial(Static,directory=str(Path(__file__).parent.resolve())))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/google-chrome'),
            args=['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--disable-background-networking'])
        perform(b,key)
        b.close()
    server.shutdown()
except Exception as exc:
    import traceback
    if mock:print(str(exc)[:280])
    print('FAIL',stage,type(exc).__name__,[f.lineno for f in traceback.extract_tb(exc.__traceback__) if f.filename==__file__])
    sys.exit(1)
