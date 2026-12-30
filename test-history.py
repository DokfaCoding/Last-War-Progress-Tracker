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
 for zone in ['Europe/Paris','America/Los_Angeles','Pacific/Kiritimati']:
  t=b.new_page(viewport={'width':320,'height':760},is_mobile=True,has_touch=True,timezone_id=zone,service_workers='block')
  t.route("**/*",route)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.set_default_timeout(4200)
  t.goto(origin);assert not errors,errors
  ev=t.evaluate
  def click(s):t.locator(s).first.evaluate('b=>b.click()')
  click('#setupGuest');click('#setupSkip')
  if t.query_selector('#setupHome'):click('#setupHome')
  ev("""()=>{state.powerHistory=powerApplyPlan(powerApplyPlan([],{date:'2025-12-29',values:[10000001,null,30000003]},'manual'),{date:'2025-12-30',values:[12345678,23456789,34567890,45678901]},'wall');save()}""")
  t.reload()
  click('#nav [data-tab=history]')
  def act(name):t.click('[data-power-action='+name+']')
  def edit(day):t.click('[data-power-edit="2025-12-'+day+'"]')
  def date(day):t.fill('#powerDate','2025-12-'+day)
  v='[data-power-value="0"]'
  before=ev('JSON.stringify(state)')
  alerts=set()
  for lang,sep in zip(['fr','en','es','pt-BR','it','de'],['\u202f',',','.','.','.','.']):
   ev('l=>{setLanguage(l);render()}',lang)
   edit('30')
   assert t.input_value(v)==sep.join(['12','345','678']),(lang,t.input_value(v))
   t.focus(v);t.locator(v).evaluate('e=>e.setSelectionRange(3,3)')
   t.press(v,'Backspace')
   assert ev('powerDraft.values[0]')=='1345678'
   t.press(v,'Control+a');t.keyboard.insert_text(sep.join(['12','345','678']))
   assert ev('powerDraft.values[0]')=='12345678'
   date('29');act('save')
   alerts.add(t.inner_text('#powerAlert'))
   assert ev("document.activeElement.id==='powerDate'") and ev("JSON.stringify(state)")==before
   assert ev("document.documentElement.scrollWidth<=innerWidth")
   t.focus(v);t.press(v,'End');t.press(v,'Backspace')
   assert ev('powerDraft.values[0]')=='1234567'
   t.locator(v).evaluate('e=>e.setSelectionRange(5,5)')
   t.keyboard.insert_text('9')
   assert ev('powerDraft.values[0]')=='12349567',ev('powerDraft.values[0]')
   t.fill(v,'9 876 543');assert ev("powerDraft.values[0]")=='9876543'
   act('cancel');assert ev('JSON.stringify(state)')==before
  assert len(alerts)==6
  edit('30');act('save');assert ev('JSON.stringify(state)')==before
  edit('29');date('28');act('save')
  edit('30');date('29');act('save')
  assert ev('state.powerHistory.map(r=>r.date.slice(-2)+r.team)')==['281','283','291','292','293','294']
  assert ev('powerLatest(4).source')=='wall'
  act('add');date('30');t.fill(v,'15,000,000');act('save')
  assert ev('powerLatest(1).power')==15000000
  assert ev('powerDelta(state.powerHistory,1).amount')==4999999
  edit('28');date('31');act('save')
  assert ev('powerLatest(1).power')==10000001
  edit('31');date('28');act('save')
  after=ev('JSON.stringify(state)')
  assert {k:v for k,v in json.loads(after).items() if k!='powerHistory'}=={k:v for k,v in json.loads(before).items() if k!='powerHistory'}
  click('#nav [data-tab=rules]')
  with t.expect_download() as dl:click('#export')
  saved=dl.value.path().read_bytes()
  assert json.loads(saved)==json.loads(after)
  t.on('dialog',lambda d:d.accept())
  with t.expect_file_chooser() as f:click('#import')
  f.value.set_files(dict(name='synthetic.json',mimeType='application/json',buffer=saved))
  t.wait_for_function("document.querySelector('#file').value===''")
  t.reload();assert ev('state.powerHistory')==json.loads(after)['powerHistory']
  click('#nav [data-tab=resources]')
  stock='[data-resource-key=medals][data-resource-field=stock]'
  t.locator(stock).first.evaluate("e=>{for(let p=e.parentNode;p;p=p.parentNode)if(p.tagName==='DETAILS')p.open=true}")
  t.locator(stock).first.fill("1 234 567")
  t.locator(stock).first.press("Tab")
  assert ev("state.stock")==1234567
  t.reload();assert ev("state.stock")==1234567
  assert not errors,errors
  print(zone,'PASS')
  t.close()
 b.close()
