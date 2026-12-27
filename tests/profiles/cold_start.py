"""Two separate Chromium processes. No Auth endpoint or credentials."""
import os, tempfile, threading
from functools import partial
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

from browser_probe import Static, ready, trace
ThreadingHTTPServer.request_queue_size=64
trace("starting cold_start.py")

url='http://127.0.0.1:4173/index.html'
root=Path(__file__).resolve().parents[2]
with tempfile.TemporaryDirectory() as directory, sync_playwright() as p:
    def launch(offline):
        trace("launch offline" if offline else "launch online")
        c=p.chromium.launch_persistent_context(directory,executable_path=os.environ['CHROMIUM_PATH'],
            args=['--proxy-server=http://127.0.0.1:1','--proxy-bypass-list=127.0.0.1','--disable-background-networking'],
            offline=offline,viewport={'width':375,'height':760})
        c.add_init_script("if(self===top)window.trackerTestConfig={mode:'loopback',anon:'mock'}")
        t=c.new_page()
        t.set_default_timeout(15000)
        trace("opening Tracker")
        t.goto(url,wait_until="domcontentloaded")
        trace("Tracker DOM ready")
        return c,t
    with ThreadingHTTPServer(('127.0.0.1',4173),partial(Static,directory=str(root))) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        c,t=launch(False)
        ready(t)
        t.click('#setupGuest')
        t.click('#setupSkip')
        saved=t.evaluate("""()=>{
          const id='synthetic';
          localStorage.setItem('lab.account.'+id,JSON.stringify({owner:id,payload:{stock:23}}));
          localStorage.setItem('lab.epoch.'+id,'fixture');
          sessionStorage.setItem('lab.tab',JSON.stringify({id,epoch:'fixture'}));
          return localStorage.getItem('rain.hero.progress.v1')
        }""")
        assert saved
        trace("closing first process")
        c.close()
        server.shutdown()
    trace("server stopped")
    c,t=launch(True)
    assert t.evaluate("!navigator.onLine && localStorage.getItem('rain.hero.progress.v1')") == saved
    t.locator('#nav [data-tab=rules]').first.evaluate('el=>el.click()')
    t.locator('#profileEntry').evaluate('a=>a.click()')
    t.wait_for_selector('#guest')
    assert not t.is_visible('#resumeLocal') and not t.is_visible('#profile')
    assert t.evaluate("!!localStorage.getItem('lab.account.synthetic') && !sessionStorage.getItem('lab.tab')")
    c.close()
    print('PASS cold offline guest, synthetic account locked, local record retained')
