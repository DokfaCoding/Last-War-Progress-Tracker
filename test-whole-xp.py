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
  ev("""()=>{state.hq=30;state.hqEstimated=false;
   for(const h of state.heroes)h.levelGoal=null;
   const h=state.heroes.find(h=>heroId(h.name)===state.squads[0].slots.find(Boolean));
   Object.assign(h,{level:11,levelEstimated:false,levelGoal:15,xpProgress:333,xpProgressLevel:11});
   state.resources.shared.xp={stock:12345};save()}""")
  t.reload()
  check="""()=>{const x=dashXP(),a=LWInventory,h=findHero(x.id),total=5000;
    return [x.from,x.target,x.cost?.xp,resourceNeeds().demand.xp,resourceNeeds('all','now').demand.xp,a.heroXpGoal(11,15,30,333).cost,
      a.heroXpNext([{slots:['test']}],{test:{level:11,goal:15,progress:333}},30).cost.xp,spendSplit(x,false,0).actual.xp,h.xpProgress,h.xpProgressLevel,h.levelGoal,dashStock('xp')]}"""
  values=[11,15,5000,5000,5000,5000,5000,5000,333,11,15,12345]
  assert ev(check)==values,ev(check)
  for lang in ['fr','en','es','it','de','pt-BR']:
   ev('l=>{setLanguage(l);render()}',lang)
   click('#nav [data-tab=heroes]')
   ev("openHeroFocus(dashXP().id,'edit')")
   assert t.locator('[data-xp-field=goal]').count() and not t.locator('[data-xp-field=progress]').count()
   click('[data-hero-close]')
   click('[data-hero-section=xp]')
   ev('document.querySelector("#xpCalcDetails").open=true')
   for field,v in [('From','11'),('To','15')]:
    t.fill('#xpCalc'+field,v);t.press('#xpCalc'+field,'Tab')
   click('#xpToVS')
   assert ev('vsCalcCounts().xp')==5000
   for goal in [13,11]:
    click('#nav [data-tab=heroes]')
    click('[data-hero-section=xp]')
    ev('document.querySelector("#xpCalcDetails").open=true')
    t.fill('#xpCalcTo',str(goal));t.press('#xpCalcTo','Tab')
    assert t.inner_text('#xpToVS').startswith(dict(zip(['fr','en','es','it','de','pt-BR'],['Remplacer','Replace','Reemplazar','Sostituisci','XP im','Substituir']))[lang])
    click('#xpToVS')
    assert ev('vsCalcCounts().xp')==ev('n=>LWInventory.heroXpCost(11,n)',goal)
   assert ev('vsCalcCounts().xp')==0
   assert ev(check)==values
   click('#nav [data-tab=dashboard]')
   ev('spendDialog(dashXP())')
   assert not t.query_selector('[data-spend-xp]')
   click('[data-spend-cancel]')
   assert ev(check)==values
   print(lang,'XP PASS')
  assert not errors,errors
