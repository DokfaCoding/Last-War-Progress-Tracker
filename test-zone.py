"""Run in the generated runtime directory with CHROMIUM_PATH. Synthetic fixtures only."""
import os,json
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
origin="https://dokfa-tracker.github.io/"
def route(r):
 f=Path(urlsplit(r.request.url).path.lstrip("/") or "index.html")
 if r.request.url.startswith(origin) and f.is_file():r.fulfill(path=f)
 else:r.abort()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'])
 for zone in ['Europe/Paris']:
  t=b.new_page(viewport={'width':320,'height':760},is_mobile=True,has_touch=True,timezone_id=zone,service_workers='block')
  t.route("**/*",route)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.set_default_timeout(9000)
  t.goto(origin);assert not errors,errors
  ev=t.evaluate
  def click(s):t.locator(s).first.evaluate('b=>b.click()')
  click('#setupGuest');click('#setupSkip')
  if t.query_selector('#setupHome'):click('#setupHome')
  ev("""()=>{const r=state.resources;r.armamentProgress={tier:2,piece:1,percent:20};r.troopPower=LWInventory.cleanTroopPowerSettings({march:2750});r.restrictedArea={zone:7,boss:7,power:null};r.shared.armCore={stock:10};save()}""")
  t.reload()
  before=ev('JSON.stringify(state)')
  click('#nav [data-tab=armament]')
  print(errors)
  ev('document.querySelector("#raCalcDetails").open=true')
  def sel(k,v):t.select_option('[data-zfield="'+k+'"]',str(v))
  sel('b',50)
  assert "16,145,901" in t.inner_text("#zoneSim")
  sel('z',8);sel('b',0)
  click('#zoneParams summary')
  sel('tier',3)
  assert ev('zoneTarget.s.tier')==3
  click('#zoneReset')
  assert ev('zoneTarget.s.tier')==2
  for l in ['fr','es','pt-BR','en','it','de']:
   ev('l=>{setLanguage(l);render()}',l)
   assert ev('document.documentElement.scrollWidth<=320')
   assert before==ev('JSON.stringify(state)')
  assert not errors,errors
  print('PASS')
  ev("""()=>{state.hq=30;state.hqEstimated=false;const r=state.resources;r.gorilla={...gorillaDefault(),team:1,bond:58,training:[100,100,100]};
  state.squads=[{...state.squads[0],slots:state.heroes.slice(0,5).map(h=>heroId(h.name))}];
  state.heroes.slice(0,5).forEach(h=>{h.level=150;h.levelEstimated=false});
  const c=r.troopPower.components;c.shirley=3;c.decoration=2;
  for(const k in c.centers){c.centers[k]=30;c.mastery[k]=[2,2]}
  r.troopPower.mode="auto";zoneTarget=null;raCalc.open=true;render()}""")
  before=ev('JSON.stringify(state)')
  sel('b',50)
  click('#zoneParams summary');click('#zoneAdvanced summary')
  m=ev('zoneMarch(zoneTarget.s)')
  assert m,m
  sel('cfg.components.shirley',5)
  assert ev('zoneMarch(zoneTarget.s)')==m+24
  sel('cfg.components.decoration',3)
  assert ev('zoneMarch(zoneTarget.s)')==m+36
  sel('cfg.mode','manual')
  assert ev('zoneMarch(zoneTarget.s)')==2750
  assert ev('JSON.stringify(state)')==before
  print('PASS Shirley +24 and decoration +12',m)
  assert ev("""()=>{const s=zoneTarget.s;s.cfg.mode="auto";
   const start=zoneMarch(s),type=troopMarchSquads(s.cfg).rows[0].members[0].type;
   s.levels[0][0]++;if(zoneMarch(s)!==start+2)return false;
   s.bond++;if(zoneMarch(s)!==start+3)return false;
   s.cfg.components.overlordRaw=450;s.cfg.components.overlordBond=s.bond;
   if(zoneMarch(s)!==start+2+450-418)return false;
   for(const k of ['tank','air','missile']){
    const n=troopMarchSquads(s.cfg).rows[0].members.filter(h=>h.type===k).length;
    const m=zoneMarch(s);s.cfg.components.centers[k]++;
    if(zoneMarch(s)!==m+3*n)return false;
    for(const j of [0,1]){const m=zoneMarch(s);s.cfg.components.mastery[k][j]++;if(zoneMarch(s)!==m+2*n)return false}
   }
   return true}""")
  click('#zoneReset')
  assert ev('zoneMarch(zoneTarget.s)')==m
  assert not errors,errors

  hero='[data-zfield="levels.0.0"]'
  assert t.get_attribute(hero,'max')=='150'
  sel('hq',31)
  assert ev('zoneMarch(zoneTarget.s)')==m and t.get_attribute(hero,'max')=='155'
  t.fill(hero,'151');t.press(hero,'Tab')
  assert ev('zoneMarch(zoneTarget.s)')==m+2 and ev('JSON.stringify(state)')==before
  print('HQ PASS')
