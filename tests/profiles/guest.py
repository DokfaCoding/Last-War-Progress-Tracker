import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]))
from browser_wait import wait_until
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading,json,subprocess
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
requests=[]
t.on('request',lambda r:requests.append(r.url))
t.goto(url)
assert t.get_by_role("button",name="Créer un compte / Se connecter").is_disabled()
wait_until(t,'!!navigator.serviceWorker.controller',timeout=15000)
t.context.set_offline(True)
t.reload()
t.click('#setupGuest')
t.click('#setupSkip')
if t.query_selector('#setupHome'):t.click('#setupHome')
key='rain.hero.progress.v1'
before=t.evaluate('key=>localStorage.getItem(key)',key)
assert before and json.loads(before)['version']==1
t.locator('#nav [data-tab="rules"]').evaluate('el=>el.click()')
t.fill('#playerServer','1033')
t.locator('#playerServer').press('Tab')
wait_until(t,'state.server===1033')
changed=t.evaluate('key=>localStorage.getItem(key)',key)
assert changed!=before and json.loads(changed)['server']==1033
t.reload()
assert t.evaluate('state.server')==1033
assert t.evaluate('key=>localStorage.getItem(key)',key)==changed
t.locator('#nav [data-tab="rules"]').evaluate('el=>el.click()')
with t.expect_download() as download:
    t.locator('#export').evaluate('el=>el.click()')
raw=download.value.path().read_bytes()
assert json.loads(raw)==t.evaluate('JSON.parse(JSON.stringify(state))')
# A separate process checks ONLY this synthetic fixture. The PWA never imports the experiment.
subprocess.run(['node','--input-type=module','-e',"""
import {checkPayload} from './profiles/engine.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const value=JSON.parse(readFileSync(0,'utf8'));
assert.deepEqual(checkPayload(value),value);
"""],input=raw,check=True)
t.on('dialog',lambda dialog:dialog.accept())
t.set_input_files('#file',dict(name='demo.json',mimeType='application/json',buffer=raw))
wait_until(t,'tab==="dashboard" && document.querySelector("#file").value===""')
assert t.evaluate('state.server')==1033
after=json.loads(t.evaluate('localStorage.getItem("rain.hero.progress.v1")'))
assert after==json.loads(raw), 'import differs from actual export'
previous=json.loads(changed)
print('Fields normalized between initial save and export:',
      sorted(k for k in set(previous)|set(after) if previous.get(k)!=after.get(k)))
assert not any('/experiments/' in u or '/auth/v1/' in u or 'lwpt_player_progress' in u for u in requests)
assert not t.evaluate('performance.getEntriesByType("resource").some(e=>e.name.includes("/experiments/"))')
assert not errors,errors
print('PASS disabled login, offline guest edit, reload, synthetic JSON roundtrip and no account requests')
b.close()
p.stop()
server.shutdown()
