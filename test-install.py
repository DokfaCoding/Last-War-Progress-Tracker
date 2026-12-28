"""Local Chromium checks. No actual installation, sign-in or Discord request."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import threading,os
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
def exercise(b,base,opts):
 for width in [375,1280]:
  c=b.new_context(**opts,locale="fr-FR",viewport={"width":width,"height":800},has_touch=width==375,is_mobile=width==375,service_workers="block")
  c.route("**/*",lambda r:r.continue_() if r.request.url.startswith(base) and r.request.method=="GET" else r.abort())
  c.add_init_script("""window.calls=0;window.emitInstall=outcome=>{
   const e=new Event('beforeinstallprompt',{cancelable:true});
   e.prompt=()=>{calls++;if(outcome==='error')throw Error('test');return Promise.resolve()};
   e.userChoice=Promise.resolve({outcome});window.dispatchEvent(e);return e.defaultPrevented
  }""")
  t=c.new_page();t.set_default_timeout(3500)
  errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('console',lambda m:errors.append(m.text[:120]) if 'Content Security Policy' in m.text and 'image' not in m.text else None)
  ev=t.evaluate
  btn=t.locator('#offlineInstall')
  for path in ['', 'profiles/index.html']:
   t.goto(base+path)
   btn.wait_for()
   assert ev('!!document.querySelector("link[rel=manifest]")')
   for lang in ['fr','en','es','pt-BR','it','de']:
    if path:ev("l=>document.documentElement.lang=l",lang)
    else:ev("l=>{setLanguage(l);render()}",lang)
    btn.focus();btn.press('Enter')
    assert t.inner_text('#installHelp') and ev('calls===0')
    assert ev("document.querySelector('#installBox').scrollWidth<=innerWidth")
    btn.click()
    if not path:
     t.locator('[data-open-contact]').first.click()
     assert t.get_attribute('#discordLink','href')=='https://discord.com/users/549625634809446421'
     assert t.get_attribute('#discordLink','rel')=='noopener noreferrer'
     assert t.get_attribute('#discordCopy','data-copy-contact')=='dokfa_'
     assert all(x in t.inner_text('#contactDialog') for x in ['Rain','1033','dokfa_'])
     t.keyboard.press('Escape')
   for ua,hint in [('iPhone Safari','Safari'),('Macintosh Safari','Dock'),('Android Chrome','App'),('Android; wv) Chrome','Browser'),('Desktop Edg/','Edge')]:
    ev("ua=>Object.defineProperty(navigator,'userAgent',{value:ua,configurable:true})",ua)
    btn.click()
    assert hint in t.inner_text('#installHelp'),t.inner_text('#installHelp')
    btn.click()
   for n,outcome in enumerate(['dismissed','error','accepted']):
    assert ev("x=>emitInstall(x)",outcome)
    assert ev("calls")==n
    ev("document.querySelector('#offlineInstall').click()")
    assert ev("calls")==n
    btn.click()
    assert ev("calls")==n+1
    assert ['abgebrochen','nicht verfügbar','angenommen'][n] in t.inner_text('#installHelp')
    btn.click();assert ev("calls")==n+1
   ev("dispatchEvent(new Event('appinstalled'))")
   assert not btn.is_visible()
   print(width,path or 'guest','OK')
  t.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
  t.goto(base);assert not btn.is_visible()
  assert errors==(['Accounts disabled'] if base.startswith('http://127.') else []),errors
  c.close()
 c=b.new_context(**opts,service_workers='block')
 c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) and r.request.method=='GET' else r.abort())
 t=c.new_page();t.goto(base+'profiles/index.html')
 t.evaluate("url=>new Promise(resolve=>{const f=document.createElement('iframe');f.onload=()=>resolve(true);document.body.append(f);f.src=url})",base+'index.html')
 assert not t.frames[-1].locator('#offlineInstall').is_visible()
 t.add_init_script("const media=window.matchMedia.bind(window);window.matchMedia=q=>q.includes('display-mode: standalone')?{matches:true}:media(q)")
 t.goto(base+'profiles/index.html')
 assert not t.locator('#offlineInstall').is_visible()
 c.close()
 print('standalone, iframe OK')
if __name__=='__main__':
 server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
 threading.Thread(target=server.serve_forever,daemon=True).start()
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'])
  exercise(b,f'http://127.0.0.1:{server.server_port}/',{})
  b.close()
