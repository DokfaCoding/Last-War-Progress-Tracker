"""Loopback-only diagnostic. Never print URLs, request bodies or browser messages."""
import time
from http.server import SimpleHTTPRequestHandler
from pathlib import Path

start=time.monotonic()
def trace(label):
    print('PROBE',round(time.monotonic()-start,2),label,flush=True)

class Static(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def log_request(self,code='-',size='-'):
        name=Path(self.path.split('?')[0]).name
        if code!=200 or name in ('index.html','offline.js','sw.js','app.mjs','engine.mjs'):
            allowed={'index.html','offline.js','sw.js','app.mjs','engine.mjs','eng.traineddata.gz'}
            trace('static '+(name if name in allowed else 'asset')+' '+str(code))

def ready(t):
    trace('waiting for PWA activation')
    try:
        assert t.evaluate('''async()=>Promise.race([navigator.serviceWorker.ready.then(()=>true), new Promise(resolve=>setTimeout(()=>resolve(false),20000))])''')
    finally:
        trace(t.evaluate("""async()=>{
          const reg=await navigator.serviceWorker?.getRegistration();
          const keys=await caches.keys();
          return {secure:isSecureContext, online:navigator.onLine,
            active:reg?.active?.state,installing:reg?.installing?.state,
            controlled:!!navigator.serviceWorker?.controller,
            counts:await Promise.all(keys.map(async k=>(await (await caches.open(k)).keys()).length))};
        }"""))
