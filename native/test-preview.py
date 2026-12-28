"""Run from native/ with a local checkout of the Pages release as argument."""
import json
import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

pages = Path(sys.argv[1]).resolve()
android = Path('android/app/src/main/assets/public').resolve()
ios = Path('ios/App/App/public').resolve()
key = 'rain.hero.progress.v1'
errors = []
roots = {'pages.example.test': pages, 'localhost': android}

def serve(route):
    url = urlparse(route.request.url)
    root = roots.get(url.hostname)
    if not root or route.request.method != 'GET':
        return route.abort()
    file = (root / url.path.lstrip('/')).resolve()
    if not file.is_relative_to(root) or not file.is_file():
        return route.abort()
    route.fulfill(path=file)

def launch():
    context = engine.chromium.launch_persistent_context(
        profile, executable_path=os.getenv('CHROMIUM_PATH'), locale='fr-FR',
        viewport={'width': 375, 'height': 780}, is_mobile=True, has_touch=True,
        service_workers='block', args=['--host-resolver-rules=MAP * ~NOTFOUND'])
    context.route('**/*', serve)
    context.set_offline(True)
    page = context.pages[0]
    # Headless Chromium may report online during Playwright route interception.
    # Simulate the DOM signal independently of the blocked network.
    page.add_init_script("Object.defineProperty(navigator,'onLine',{get:()=>false})")
    page.set_default_timeout(5000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    return context, page

def guest():
    t.click('#setupGuest')
    t.click('#setupSkip')
    if t.query_selector('#setupHome'):
        t.click('#setupHome')

def nav(tab):
    t.locator('#nav [data-tab="'+tab+'"]').first.evaluate('e=>e.click()')
    assert t.inner_text('#view').strip()

def saved():
    return t.evaluate('key=>localStorage.getItem(key)', key)

def snapshot():
    return t.evaluate('JSON.parse(JSON.stringify(state))')

def check():
    actual = snapshot()
    for field in ('squads','powerHistory','resources'):
        assert actual[field] == expected[field], field
    assert actual['server'] == 1033

with TemporaryDirectory() as profile, sync_playwright() as engine:
    ctx, t = launch()
    t.goto('https://pages.example.test/index.html')
    guest()
    # Seed synthetic inputs only on the source side, then use the normal JSON UI.
    t.evaluate("""() => {
        state.server = 1033;
        state.squads[0].slots.reverse();
        state.resources.shared.UR = {stock:437, weekly:12};
        state.powerHistory = powerApplyPlan([], {date:'2025-01-02',values:[11111111,22222222]}, 'manual');
        save();
    }""")
    t.reload()
    nav('rules')
    with t.expect_download() as download:
        t.locator('#export').evaluate('e=>e.click()')
    data = download.value.path().read_bytes()
    expected = json.loads(data)
    assert expected == snapshot()
    assert expected['squads'][0]['slots'][0]=='marshall'
    assert len(expected['powerHistory'])==2
    assert expected['resources']['shared']['UR']['stock']==437
    source = saved()
    print('Pages export OK')
    t.goto('https://localhost/index.html')
    assert saved() is None
    assert t.evaluate("typeof Tesseract === 'undefined'")
    assert not t.evaluate("navigator.onLine")
    assert t.evaluate("document.querySelector('meta[http-equiv=Content-Security-Policy]').content.includes(\"connect-src 'none'\")")
    assert t.evaluate("Object.keys(builtinPortraitPack.variants).length===0")
    guest()
    nav('rules')
    assert t.is_visible('#offlineStatus')
    assert t.is_hidden('#offlineInstallHint')
    dialogs = []
    def accept(dialog):
        dialogs.append(dialog.type)
        dialog.accept()
    t.on('dialog',accept)
    t.set_input_files('#file',dict(name='guest.json',mimeType='application/json',buffer=data))
    t.wait_for_function('state.server===1033 && document.querySelector("#file").value===""')
    assert dialogs == ['confirm']
    check()
    print('Android web assets import OK')
    for code in ['es','pt-BR','de','it','en','fr']:
        t.locator('#languageToggle').evaluate('e=>e.click()')
        t.locator('[data-language="'+code+'"]').evaluate('e=>e.click()')
        assert t.evaluate('document.documentElement.lang')==code
        tabs=t.evaluate('Object.keys(navLabels)')
        assert len(tabs)==12
        for tab in tabs:
            nav(tab)
        check()
    local = saved()
    ctx.close()
    # Simulated bundle replacement on the same web origin, no OS installation.
    with TemporaryDirectory() as stage:
        import shutil
        update = Path(stage)/'public'
        shutil.copytree(ios,update)
        with (update/'index.html').open('a') as f:
            f.write('<meta name="test-update" content="2">')
        roots['localhost']=update
        ctx,t=launch()
        t.goto('https://localhost/index.html')
        assert t.query_selector('meta[name=test-update]')
        assert not t.evaluate('navigator.onLine')
        assert saved()==local
        check()
        t.goto('https://pages.example.test/index.html')
        assert saved()==source
        assert not errors, errors
        ctx.close()
    print('PASS offline restart, same-origin bundle replacement, isolation, 6 languages × 12 tabs')
