from pathlib import Path
from playwright.sync_api import sync_playwright
import hashlib,json,base64,re,subprocess,sys
base='https://dokfa-tracker.github.io/'
root=Path(sys.argv[1]).resolve()
manifest=(root.parent/'runtime.sha256').read_bytes()
assert hashlib.sha256(manifest).hexdigest()=='f43af1989774634c8f96fa442092556df0fe1e3ef27308076b09dd345313f269'
for line in manifest.decode().splitlines():
 digest,name=line.split(maxsplit=1)
 assert hashlib.sha256((root/name).read_bytes()).hexdigest()==digest
h=(root/'index.html').read_text()
old=next(x for x in re.findall(r'<script>(.*?)</script>',h,re.S) if 'function rules()' in x)
def pin(s):return base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()
code=Path('opt-in.js').read_text()
new=old.replace('function rules(){',code+'\nfunction rules(){').replace('return appearanceSettingsPanel()+','return volumePanel()+appearanceSettingsPanel()+')
h=h.replace(old,new).replace(pin(old),pin(new)).replace("connect-src 'self' blob:", "connect-src 'self' blob: https://counter.invalid/open",1)
server=subprocess.Popen(['node','test.mjs','--bridge'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
verified=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(Path(sys.argv[2]).resolve()),args=['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND'])
 count=0
 for w in [375,1280]:
  calls=[];external=[];blocked=False
  def route(r):
   q=r.request
   if q.url.startswith(base) and q.method=='GET':
    name=q.url.split('?')[0][len(base):]
    if not name:return r.fulfill(content_type='text/html',body=h)
    path=(root/name).resolve()
    if path.is_relative_to(root) and path.is_file():return r.fulfill(path=path)
   if q.url=='https://counter.invalid/open':
    calls.append(q.method)
    headers=q.all_headers()
    assert q.method=='POST' and not q.post_data_buffer
    assert not set(headers)&{'authorization','cookie','referer','content-type'}
    assert all('marker' not in s for s in headers.values())
    if blocked:return r.abort()
    # Playwright pauses before fetch metadata headers are appended.
    safe={'sec-fetch-mode':'cors','sec-fetch-site':'cross-site','sec-fetch-dest':'empty'}
    safe.update({k:v for k,v in headers.items() if k in ('origin','content-length') or k.startswith('sec-fetch-')})
    print(json.dumps(safe),file=server.stdin,flush=True)
    status,origin,total=json.loads(server.stdout.readline())
    assert status==204 and origin==base[:-1] and total==count+1,(status,origin,total)
    verified.append(total)
    return r.fulfill(status=status,headers={'access-control-allow-origin':origin,'cache-control':'no-store'})
   if not q.url.startswith(base) and not (q.resource_type=='image' and q.url.startswith(('https://lastwargame.online/','https://cdn.lastwar-guide.org/'))):external.append(q.url.split('?')[0])
   r.abort()
  c=b.new_context(viewport=dict(width=w,height=780),is_mobile=w<500,service_workers='block')
  c.route('**/*',route)
  t=c.new_page();t.set_default_timeout(6000)
  t.goto(base)
  def click(s):t.locator(s).first.evaluate('b=>b.click()')
  click('#setupGuest');click('#setupSkip')
  t.reload()
  def backup():
   with t.expect_download() as f:t.evaluate('download()')
   return json.loads(f.value.path().read_text())
  before=backup();labels=set()
  yes='[data-volume=yes]';no='[data-volume=no]'
  for lang in ['fr','de','en','es','pt-BR','it']:
   click('#languageToggle');click('[data-language="'+lang+'"]');click('#nav [data-tab=rules]')
   labels.add(t.inner_text('#volumeTitle'));t.click(no)
  assert len(labels)==6 and not calls
  t.evaluate("localStorage.setItem('fixture','private-marker')")
  c.set_offline(True);t.click(yes);t.wait_for_timeout(100);assert not calls
  c.set_offline(False);t.click(no)
  with t.expect_response('https://counter.invalid/open',timeout=9000):t.click(yes)
  count+=1
  t.click(yes);t.reload()
  def tab(path=''):
   a=c.new_page();a.goto(base+path);a.wait_for_timeout(150);a.close()
  tab('?code=marker');tab('#marker')
  assert len(calls)==1
  tab();assert len(calls)==2
  count+=1
  blocked=True;tab();assert len(calls)==3
  click('#nav [data-tab=rules]');t.click(no);t.reload();tab()
  click('#nav [data-tab=rules]')
  alerts=[]
  t.on('dialog',lambda d:(alerts.append(d.message),d.dismiss()))
  t.evaluate("()=>{Storage.prototype.setItem=()=>{throw new Error('quota')}}")
  t.click(yes)
  assert len(alerts)==1
  t.reload()
  after=backup()
  assert len(calls)==3 and not external and after==before,(calls,external[:2],[k for k in after if after[k]!=before.get(k)])
  print(w,'PASS six languages, offline/refusal, consent, reload, callback, new tab, blocked, revoke, JSON')
  c.close()
 b.close()

assert verified==[1,2,3,4],verified
server.stdin.close()
assert server.wait(timeout=10)==0
