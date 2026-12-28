import os
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading,json
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'))
 t=b.new_page(viewport={'width':390,'height':844},service_workers='block')
 t.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(3000)
 t.goto(f'http://127.0.0.1:{server.server_port}/')
 ev=t.evaluate
 ev("""()=>{state.resources.gorilla={...gorillaDefault(),bond:58,training:[300,310,340]};
 state.resources.shared.overlordBond={stock:120};save()}""")
 t.reload()
 before=ev('JSON.stringify(state)')
 for lang in ['fr','en','es','pt-BR','it','de']:
  ev("l=>{setLanguage(l);tab='gorilla';gorillaSection='bond';render()}",lang)
  actual=ev('gorillaPlans().bond')
  assert actual==dict(to=60,cost=dict(overlordBond=40),left=80,potential=dict(to=63,cost=dict(overlordBond=115),left=5),unknown=False),actual
  assert t.locator('[data-gorilla-vs=bond]').count()==1
  assert ev('document.body.innerText.includes(bondCopy[language][0]) && document.body.innerText.includes("350")')
  ev("()=>{gorillaSection='calc';overlordCalc.open=true;render()}")
  for k,v in [('Kind','bond'),('From','58'),('To','63')]:
   t.locator('#overlord'+k).select_option(v)
  print(lang,t.locator('#overlordFrom option:checked').inner_text(),t.locator('#overlordTo option:checked').inner_text())
  assert not t.locator('#overlordToVS').count()
  t.locator('#overlordTo').select_option('60')
  assert t.locator('#overlordToVS').count()==1
 assert before==ev('JSON.stringify(state)')
 with t.expect_download() as dl: ev('download()')
 assert json.loads(dl.value.path().read_text())==json.loads(before)
 assert ev("""()=>{const plan=(n,c,b)=>bondBudget(n,c,b,LWInventory.overlordBondCost);
 return plan(58,60,0).to===58&&!plan(58,60,40).potential&&plan(60,60,120).cost.overlordBond===0&&plan(60,60,120).potential.to===64&&plan(119,120,500).to===120&&!plan(120,120,500).potential&&bondBudget(58,60,120,()=>null).unknown&&bondBudget(58,60,120,()=>null).to===58}""")
 ev("()=>{for(const s of Object.keys(gorillaSections)){gorillaSection=s;render()}gorillaSection='bond';render()}")
 t.locator('[data-gorilla-vs=bond]').evaluate('b=>b.click()')
 assert ev('vsCalcCounts().overlordBond===40 && dashStock("overlordBond")===120 && state.resources.gorilla.bond===58')
 assert not errors,errors
 print('OK JSON, reload, caps, missing cost, VS 40, no stock change')
 b.close()
