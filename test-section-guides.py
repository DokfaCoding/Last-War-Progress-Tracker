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
codes=['fr','en','es','pt-BR','it','de']
titles=['Guide','Quick guide','Guía rápida','Guia rápido','Guida rapida','Kurzanleitung']
errors=[]
for code,title in zip(codes,titles):
    ctx=b.new_context(viewport={'width':320 if code=='de' else 375,'height':720},
                      is_mobile=True,has_touch=True,locale=code)
    t=ctx.new_page()
    t.set_default_timeout(5000)
    t.on("pageerror",lambda error:errors.append(str(error)))
    t.goto(url)
    wait_until(t,'!!navigator.serviceWorker.controller',timeout=15000)
    ctx.set_offline(True)
    t.reload()
    panel=t.locator('#sectionGuide')
    summary=panel.locator('summary')
    def opened():
        return panel.is_visible() and panel.evaluate('e=>e.open')
    def nav(tab):
        link=t.locator('#nav [data-tab="'+tab+'"]')
        if not link.is_visible():
            t.tap('#navMore')
        link.tap()
        assert t.evaluate('tab')==tab
    def state():
        return t.evaluate('[localStorage.getItem("rain.hero.progress.v1"),JSON.stringify(state)]')
    assert t.evaluate("language")==code
    assert not panel.is_visible()
    t.tap('#setupGuest')
    assert not panel.is_visible()
    t.tap('#setupSkip')
    if t.query_selector('#setupHome'):t.tap('#setupHome')
    original=state()
    assert original[0]
    tabs=t.evaluate('Object.keys(navLabels)')
    assert len(tabs)==12
    for tab in tabs:
        if tab!='dashboard':nav(tab)
        if tab=='sources':
            assert not panel.is_visible()
            continue
        assert opened(),(code,tab,t.inner_text('body')[:150])
        assert summary.inner_text().startswith(title+' · ')
        assert t.evaluate('tr(navLabels[tab])') in summary.inner_text()
        assert len(panel.locator('li').all_inner_texts())==2
        assert all(s.strip() for s in panel.locator('li').all_inner_texts())
        assert panel.evaluate('e=>e.scrollWidth<=e.clientWidth+1 && e.getBoundingClientRect().right<=innerWidth+1'), (code,tab)
        assert not t.query_selector('dialog[open]')
        assert t.evaluate('localStorage.getItem("lwpt.guide.v1."+tab)')=='1'
        if tab=='heroes':
            t.fill('#search','Kim')
        panel.locator('button').tap()
        assert not opened()
        summary.tap()
        assert opened()
        if tab=='heroes':
            assert t.input_value('#search')=='Kim'
            t.fill('#search','')
        assert state()==original,(code,tab)
    for tab in tabs[:-1]:
        nav(tab)
        assert panel.is_visible() and not opened(),(code,tab)
    nav('dashboard')
    t.reload()
    assert not opened()
    assert state()[0]==original[0]
    summary.press('Enter')
    assert opened()
    t.tap('#languageToggle')
    t.tap('[data-language="'+('de' if code=='fr' else 'fr')+'"]')
    assert opened() and not summary.inner_text().startswith(title+' · ')
    assert state()[0]==original[0]
    ctx.close()
    print(code,'PASS first visit, manual toggle, return, refresh, keyboard, language, mobile, save')
assert not errors,errors
b.close()
p.stop()
server.shutdown()
