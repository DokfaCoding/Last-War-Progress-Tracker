from browser_wait import wait_until
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading,json
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
# Run from the repository root with Python Playwright and Chromium installed.
import os
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/index.html'
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
t=b.new_page(locale='fr-FR')
t.set_default_timeout(4000)
errors=[]
t.on('pageerror',lambda e:errors.append(str(e)))
t.goto(url)
wait_until(t,'!!navigator.serviceWorker.controller',timeout=15000)
print('SW ready')
t.context.set_offline(True)
t.reload()
codes=['fr','en','es','pt-BR','it','de']
def pick(l):
 t.locator('#languageToggle').evaluate('e=>e.click()')
 t.locator('[data-language="'+l+'"]').evaluate('e=>e.click()')
 assert t.evaluate('document.documentElement.lang')==l
def nav(tab):
 t.locator('#nav [data-tab="'+tab+'"]').first.evaluate('e=>e.click()')
 assert t.inner_text('#view').strip()
def snapshot():
 return t.evaluate('Object.fromEntries(Object.entries(localStorage).filter(([k])=>k!=="rain.hero.language.v1"&&!k.startsWith("lwpt.guide.v1.")))')
# Observe keys without supplying any translations, including when the OCR panel opens.
def observe():
 t.evaluate("""() => {
   const original=tr;
   window.fallbacks=new Set();
   tr=key=>{
     if(typeof key==='string' && !Object.hasOwn(translations[language],key)) fallbacks.add(key);
     return original(key);
   };
   render();
 }""")
def report():
 if t.evaluate("language") not in ('fr','en'):
  missing=t.evaluate("Array.from(fallbacks)")
  assert not missing,missing
for l in codes:
 pick(l);t.reload();observe()
 assert t.evaluate('language')==l
 assert t.inner_text('#setupGuest')==t.evaluate('tr("Continuer en invité")')
 t.click('#setupGuest');t.fill('#setupServer','1033');assert t.input_value('#setupServer')=='1033';report();t.reload()
t.click('#setupGuest');t.click('#setupSkip')
if t.query_selector('#setupHome'):t.click('#setupHome')
old=snapshot()
def calc():
 return t.evaluate('[totals(all()),state.heroes.map(h=>suggestedPriorities(h)),dashCards().map(x=>[x.id,x.cost,x.target,x.level])]')
base=calc()
for l in codes:
 for m in codes:
  pick(l);pick(m)
  assert snapshot()==old
  assert calc()==base
 print(l,'transitions')
for l in codes:
 pick(l);observe()
 old=snapshot()
 for tab in t.evaluate('Object.keys(navLabels)'):
  nav(tab)
  for a,v in t.evaluate("""Array.from(document.querySelectorAll('#view .module-sections button'),e=>Object.entries(e.dataset)[0])"""):
   t.evaluate("([a,v])=>Array.from(document.querySelectorAll('#view .module-sections button')).find(e=>e.dataset[a]===v)?.click()",[a,v])
 assert snapshot()==old
 nav('squads')
 t.click('[data-squad-section="imports"]')
 assert t.evaluate('tr("Importer les données d’escouade")') in t.inner_text('#view')
 t.click('#wallStart')
 assert t.evaluate('tr("Préparer la capture")') in t.inner_text('#view')
 report();t.reload();nav('rules')
 with t.expect_download() as dl:t.locator('#export').evaluate('e=>e.click()')
 data=dl.value.path().read_bytes()
 assert json.loads(data)==t.evaluate('JSON.parse(JSON.stringify(state))')
 dialogs=[]
 def accept(d):
  dialogs.append(d.type);d.accept()
 t.on("dialog",accept)
 t.set_input_files('#file',dict(name='synthetic.json',mimeType='application/json',buffer=data))
 wait_until(t,'document.querySelector("#file").value===""')
 t.remove_listener("dialog",accept)
 assert dialogs==['confirm'],dialogs
 assert t.evaluate('JSON.parse(JSON.stringify(state))')==json.loads(data)
 assert calc()==base
 print(l,'navigation OCR JSON OK')
 if l=='fr':
  key='rain.hero.progress.v1'
  before=json.loads(old[key]);after=json.loads(snapshot()[key])
  print('import normalization', [k for k in set(before)|set(after) if before.get(k)!=after.get(k)])
assert not errors,errors
print('PASS')
b.close();p.stop()