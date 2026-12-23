"""Compare original CDN wiring (intercepted) and cold local OCR, without network."""
import base64
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

root = Path('android/app/src/main/assets/public').resolve()
expected = [12345678, 23456789, 34567890]
cdn = {
    '/npm/tesseract.js@5.1.1/dist/tesseract.min.js',
    '/npm/tesseract.js@v5.1.1/dist/worker.min.js',
    '/npm/tesseract.js-core@v5.1.1/tesseract-core-simd-lstm.wasm.js',
    '/npm/tesseract.js-core@v5.1.1/tesseract-core-lstm.wasm.js',
    '/npm/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'
}

def run(browser, local):
    ctx = browser.new_context(service_workers='block',locale='fr-FR',
                              viewport={'width':375,'height':780})
    hits, external, errors = [], [], []

    def serve(route):
        u = urlparse(route.request.url)
        if route.request.method!='GET':
            external.append(u.hostname)
            return route.abort()
        if u.hostname=='cdn.jsdelivr.net' and not local and u.path in cdn:
            hits.append(u.path)
            return route.fulfill(path=root/Path(u.path).name,
                                 headers={'Access-Control-Allow-Origin':'*'})
        if u.hostname!='localhost':
            external.append(u.hostname)
            return route.abort()
        if not local and u.path in ('/index.html','/wall-scan.js','/offline.js'):
            return route.fulfill(path=Path('..')/u.path[1:])
        file = (root/u.path.lstrip('/')).resolve()
        if not file.is_relative_to(root) or not file.is_file():
            return route.abort()
        hits.append(u.path)
        route.fulfill(path=file)

    ctx.route('**/*',serve)
    ctx.set_offline(True)
    t = ctx.new_page()
    t.add_init_script("Object.defineProperty(navigator,'onLine',{get:()=>false})")
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.set_default_timeout(6000)
    t.goto('https://localhost/index.html')
    assert not t.evaluate('navigator.onLine')
    t.click('#setupGuest')
    t.click('#setupSkip')
    if t.query_selector('#setupHome'):
        t.click('#setupHome')
    t.locator('#nav [data-tab=history]').first.evaluate('e=>e.click()')
    t.locator('[data-power-action=wall]').first.click()
    before=t.evaluate("localStorage.getItem('rain.hero.progress.v1')")
    image=t.evaluate("""values=>{
        const c=document.createElement('canvas'), g=c.getContext('2d');
        c.width=691; c.height=1000;
        g.fillStyle='#222'; g.fillRect(0,0,691,1000);
        values.forEach((v,i)=>{
            const y=110+i*255;
            g.fillStyle='rgb(250,185,140)'; g.fillRect(0,y,691,45);
            g.fillStyle='#fcb120'; g.fillRect(29,y+58,25,22);
            g.fillStyle='white'; g.font='bold 32px Arial';
            g.fillText(String(v),80,y+85);
        });
        return c.toDataURL().split(',')[1];
    }""",expected)
    t.set_input_files('#powerWallFile',dict(name='synthetic.png',mimeType='image/png',
                                            buffer=base64.b64decode(image)))
    for _ in range(300):
        if t.evaluate('powerDraft.rows.length===3 && !powerDraft.busy'):
            break
        t.wait_for_timeout(100)
    else:
        raise AssertionError((hits,errors))
    values=t.evaluate('powerDraft.rows.map(r=>Number(r.value))')
    print('local' if local else 'baseline',values,[h for h in hits if 'tesseract' in h or 'worker.' in h or 'traineddata' in h],external,errors)
    assert values==expected
    # Test the shared reports/inventory worker separately. No UI result implied.
    digits=t.evaluate("""async local=>{
        const c=document.createElement('canvas'), g=c.getContext('2d');
        c.width=300; c.height=76;
        g.fillStyle='white'; g.fillRect(0,0,300,76);
        g.fillStyle='black'; g.font='bold 46px Arial';
        g.fillText('12345678',14,53);
        const read=await brOCR(c,'0123456789');
        const results=[read.text.trim()];
        if(local){
            const fallback=await Tesseract.createWorker('eng',1,{
                workerPath:'./worker.min.js',workerBlobURL:false,
                corePath:'./tesseract-core-lstm.wasm.js',
                langPath:'./',cacheMethod:'none'});
            await fallback.setParameters({tessedit_pageseg_mode:7,tessedit_char_whitelist:'0123456789'});
            results.push((await fallback.recognize(c)).data.text.trim());
            await fallback.terminate();
        }
        return results;
    }""",local)
    print('shared worker, plus explicit non-SIMD on local',digits)
    assert digits==(['12345678']*(2 if local else 1))
    if local:
        assert '/tesseract-core-lstm.wasm.js' in hits
    assert before==t.evaluate("localStorage.getItem('rain.hero.progress.v1')")
    assert not errors
    assert any(h.endswith('eng.traineddata.gz') for h in hits)
    assert any(h.endswith('lstm.wasm.js') for h in hits)
    if local:
        assert not external and not any(h.startswith('/npm/') for h in hits)
    else:
        assert any(h.startswith('/npm/') for h in hits)
    ctx.unroute_all(behavior='wait')
    ctx.close()
    return values

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),
                              args=['--host-resolver-rules=MAP * ~NOTFOUND'])
    baseline=run(browser,False)
    local=run(browser,True)
    assert baseline==local
    browser.close()
