from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
import base64,hashlib,mimetypes
import os
def test():
 origin='http://127.0.0.1:4173'
 api='http://127.0.0.1:54321'
 root=Path(__file__).resolve().parents[2]
 callback=origin+'/profiles/index.html'
 email='owner@example.com'
 for case in ['valid','normalized','lost','denied','expired','wrongmail','unverified','wrongid','absent','exchange']:
  print(case,flush=True)
  t=b.new_page(service_workers='block',viewport={'width':390,'height':850},is_mobile=True)
  t.add_init_script("window.trackerTestConfig={mode:'loopback',anon:'mock'}")
  t.set_default_timeout(4500)
  calls=[]
  def handle(r):
   q=r.request
   u=urlsplit(q.url)
   if q.url.startswith(origin+'/'):
    if u.path=='/profiles/':return r.fulfill(path=root/'profiles/index.html',content_type='text/html')
    f=root/(u.path.lstrip('/') or 'index.html')
    return r.fulfill(path=f,content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
   assert q.url.startswith(api+'/auth/v1/') or q.url.startswith(api+'/rest/v1/')
   calls.append(u.path)
   if u.path.endswith('/authorize'):
    args=parse_qs(u.query)
    assert args['redirect_to']==[callback] and args['provider']==['google'] and args['scopes']==['openid profile email']
    assert args['code_challenge_method']==['s256']
    handle.challenge=args['code_challenge'][0]
    return r.fulfill(content_type='text/html',body='mock')
   user=dict(id='owner',email=email,email_confirmed_at=True,identities=[dict(provider='google',identity_data=dict(email='other@example.com' if case=='wrongmail' else email,email_verified=case!='unverified'))])
   status=200
   if u.path.endswith('/token'):
    data=q.post_data_json
    assert u.query=='grant_type=pkce'
    assert base64.urlsafe_b64encode(hashlib.sha256(data['code_verifier'].encode()).digest()).decode().rstrip('=')==handle.challenge
    result=dict(user=user,access_token='fake-access',provider_token='fake-provider',refresh_token='fake-refresh')
    if case=='exchange':result={};status=400
   elif u.path.endswith('/user'):result=user
   elif u.path.endswith('/logout'):result={}
   else:
    assert q.method=='GET'
    result=[] if case=='absent' else [dict(user_id='other' if case=='wrongid' else 'owner',revision='1',payload=dict(version=1,heroes=[],stock=72))]
   r.fulfill(status=status,json=result,headers={'Access-Control-Allow-Origin':'*'})
  t.route('**/*',handle)
  t.goto(origin+'/')
  if case=='normalized':t.locator('#profileEntry').evaluate("a=>a.href='./profiles/'")
  t.click('#profileEntry')
  t.fill('#email',email)
  if case in ['valid','normalized']:
   labels=set()
   for l in ['en','pt-BR','it','es','de','fr']:
    t.select_option('#locale',l)
    labels.add(t.inner_text('#google'))
   assert len(labels)==6
  t.click('#google')
  t.wait_for_url(api+'/auth/v1/authorize**')
  if case=='lost':
   t.goto(origin+'/')
   t.evaluate("sessionStorage.clear()")
  if case=='expired':
   t.goto(origin+'/')
   t.evaluate("let k='tracker.pkce.v1';sessionStorage.setItem(k,JSON.stringify({...JSON.parse(sessionStorage.getItem(k)),at:0}))")
  ret=(origin+'/profiles/' if case=='normalized' else callback)+('?error=access_denied' if case=='denied' else '?code='+'a'*36)
  t.goto(ret)
  t.wait_for_function("!location.search&&!location.hash")
  if case in ['valid','normalized']:
   t.wait_for_selector('#tracker')
   assert t.input_value('#stock')=='72'
  else:
   t.wait_for_selector('#login')
   t.locator('body[data-ready=yes]').wait_for(state='attached')
   assert not t.is_visible('#profile')
   category={'lost':'G08','expired':'G10','denied':'G07','exchange':'G12','wrongmail':'G13','unverified':'G13','absent':'G14','wrongid':'G14'}[case]
   assert category in t.inner_text('#status'),category
   if case in ['denied','expired','lost']:assert len(calls)==1
  assert t.evaluate("!sessionStorage.getItem('tracker.pkce.v1')&&!JSON.stringify([localStorage,sessionStorage]).includes('fake-')")
  count=len(calls)
  t.goto(ret)
  t.wait_for_selector('#login')
  assert len(calls)==count
  t.close()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--proxy-server=http://127.0.0.1:1','--host-resolver-rules=MAP * ~NOTFOUND','--disable-background-networking'])
 test()
 b.close()
 print('PASS')
