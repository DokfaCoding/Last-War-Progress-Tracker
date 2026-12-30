"""Synthetic, network-isolated VS tests. Run at repository root with Chromium."""
import os, json, threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'])
 t=b.new_page(viewport={'width':375,'height':760},is_mobile=True,has_touch=True,service_workers='block')
 t.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(3500)
 t.goto(f'http://127.0.0.1:{server.server_port}/')
 def click(s):t.locator(s).first.evaluate('b=>b.click()')
 click('#setupGuest');click('#setupSkip')
 if t.query_selector('#setupHome'):click('#setupHome')
 ev=t.evaluate
 ev("""()=>{const r=state.resources;r.vs={...LWInventory.cleanVS({}),goal:123456};
 r.gorilla={...gorillaDefault(),training:[350,349,350],bond:58};
 r.droneProgress={level:{from:193,to:250,cap:250,segment:0}};
 state.season=6;state.hq=30;
 r.armamentProgress={tier:0,piece:0,percent:0};
 for(const [k,stock] of Object.entries({droneParts:7000,droneData:15000000,chip:9999,chipChestGreen:4,chipChestGold:2,overlordBond:120,overlordGuide:6400,overlordCert:180,component5:5,componentChoice5:7,UR:15,SSR:0,armCore:5,armMaterial:6500,oil:0}))r.shared[k]={stock};
 save()}""")
 t.reload()
 before=ev('JSON.stringify(state)')
 click('#nav [data-tab=vs]')
 def day(n):t.locator('#vsCalcDay').select_option(str(n))
 def use(k='all'):click('[data-vs-max="'+k+'"]')
 for lang in ['fr','en','es','pt-BR','it','de']:
  ev('l=>{setLanguage(l);render()}',lang)
  assert ev("readQuantity(document.getElementById('vsCalcGoal'))")=='123456'
  click('#vsWithoutGoal')
  day(1)
  assert not t.query_selector('#vsCalcGoal')
  assert not t.query_selector('[data-vs-finish]:not([hidden]),[data-vs-pair]')
  assert ev('!document.querySelector("#vsCalcResult").innerText.includes(tr("Surplus"))')
  ev("""()=>{for(const [id,n] of [['#vsCalcAlready',321],['[data-vs-calc=radar]',3]]){const el=document.querySelector(id);el.value=n;el.dispatchEvent(new Event("input",{bubbles:true}))}}""")
  use('droneData')
  assert ev('vsCalcCounts().droneParts===6900 && vsCalcCounts().droneData===12420000')
  use()
  first=ev('vsCalcResult()')
  assert ev('vsCalcCounts().chip===204&&vsCalcCounts().radar===3&&vsCalcResult().combined===321+30000+6900*2500+12420000*3+204*1125+15*10000')
  use()
  assert ev('vsCalcResult()')==first
  assert ev('JSON.stringify(vsInventoryPlan(vsCalcRows()))===JSON.stringify(vsInventoryPlan(vsCalcRows().reverse()))')
  day(3);use();use('component5')
  assert ev('vsCalcCounts().component5===12')
  day(5);use('overlordBond')
  assert ev('vsCalcCounts().overlordGuide===6400&&vsCalcCounts().overlordCert===180&&vsCalcCounts().overlordBond===115')
  use()
  assert ev('vsCalcCounts().overlordBond===115')
  day(2);use()
  assert ev('vsCalcCounts().armMaterial===6000&&vsCalcCounts().armCore===0')
  day(4);use()
  assert ev('vsCalcCounts().SSR===0&&vsCalcCounts().UR===15')
  day(6);day(0);day(1)
  click('#vsWithoutGoal')
  assert ev("readQuantity(document.getElementById('vsCalcGoal'))")=='123456'
  assert ev('vsCalcCounts().radar===3&&vsCalcAlreadyByDay[1]===321')
  print(lang,'OK',first['combined'])
 stale=ev("state.resources.staleStocks")
 ev("()=>{state.resources.staleStocks={droneParts:true};render()}")
 use()
 assert ev("vsCalcCounts().droneParts===0&&vsCalcCounts().droneData===0&&vsCalcCounts().radar===3")
 ev("x=>{state.resources.staleStocks=x;render()}",stale)
 with t.expect_download() as dl: ev('download()')
 assert json.loads(dl.value.path().read_text())==json.loads(before)
 assert ev("""()=>{const r=state.resources,plan=()=>vsInventoryPlan(vsCalcRows());
 r.shared.droneData.stock=0;if(plan().droneParts.n!==0)return false;
 r.staleStocks={droneParts:true};if(plan().droneData.n!==null)return false;
 r.vs.profile="custom";if(!vsCalcResult().partial)return false;
 vsCalcDay=5;r.shared.overlordCert.stock=179;if(plan().overlordBond.n!==40)return false;
 r.shared.overlordGuide.stock=6399;r.shared.overlordCert.stock=180;if(plan().overlordBond.n!==40)return false;
 r.gorilla.training=[540,540,540];return plan().overlordGuide.n===0&&plan().overlordGuide.note===vsMaxWords[language][7]}""")
 t.reload()
 assert json.loads(ev('JSON.stringify(state)'))==json.loads(before)
 assert not errors,errors
 print('OK stale, missing rates, coupled costs, JSON and reload')
 b.close()
