"""Run in the candidate checkout with Playwright Chromium. No external service needed."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from browser_wait import wait_until
from playwright.sync_api import sync_playwright
import base64, json, threading, os, re, ssl, subprocess, hashlib, tempfile

root = Path.cwd()

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(root), **kwargs)
    def do_GET(self):
        hits.append(self.path)
        super().do_GET()
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
    def log_message(self,*args):
        pass

server = ThreadingHTTPServer(('127.0.0.1',0),Handler)
url = f'http://127.0.0.1:{server.server_port}/'
opts=dict(args=['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
if os.environ.get('PILOT_LOOPBACK')=='1':
    tmp=tempfile.TemporaryDirectory()
    cert=Path(tmp.name)/'cert';priv=Path(tmp.name)/'priv'
    subprocess.run(['openssl','req','-x509','-newkey','ec','-pkeyopt','ec_paramgen_curve:prime256v1','-nodes','-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:dokfa-tracker.github.io','-keyout',priv,'-out',cert],check=True)
    pin=base64.b64encode(hashlib.sha256(subprocess.check_output(['openssl','pkey','-in',priv,'-pubout','-outform','DER'])).digest()).decode()
    tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);tls.load_cert_chain(cert,priv)
    server.socket=tls.wrap_socket(server.socket,server_side=True)
    url='https://dokfa-tracker.github.io/'
    opts=dict(proxy={'server':'http://127.0.0.1:1','bypass':'dokfa-tracker.github.io'},
              args=['--disable-quic','--host-resolver-rules=MAP dokfa-tracker.github.io 127.0.0.1:'+str(server.server_port)+', MAP * ~NOTFOUND','--ignore-certificate-errors-spki-list='+pin])
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),**opts)
    hits=[]
    # Reconstruct synthetic points only from the built-in visual classifiers.
    icons,stars=[json.loads(line.split('=',1)[1].strip().rstrip(';'))
                 for line in Path('drone-ocr.js').read_text().splitlines()
                 if line.startswith(('const chipData=','const overviewStarData='))]
    regular5=re.search(r'regular5Alt=Array.from\("([0-9a-f]{192})"',Path('inventory.js').read_text())[1]
    def tile(name):
        return re.search('"'+name+'":"([0-9a-f]+)"',Path('inventory.js').read_text())[1]
    ctx=browser.new_context(locale='fr-FR',viewport={'width':375,'height':760},is_mobile=True,has_touch=True)
    ctx.set_default_timeout(8000)
    t=ctx.new_page()
    t.goto(url)
    wait_until(t,'!!navigator.serviceWorker.controller')
    t.click('#setupGuest')
    t.click('#setupSkip')
    if t.query_selector('#setupHome'):t.click('#setupHome')
    key="localStorage.getItem('rain.hero.progress.v1')"
    # Persist the app-normalized guest after first reload, with a nonempty history.
    t.reload()
    t.evaluate("state.powerHistory=powerApplyPlan([],{date:'2025-01-02',values:[11111111,22222222]},'manual');save()")
    before=t.evaluate(key)
    t.close()
    results={}
    for offline in [True,False]:
        ctx.set_offline(offline)
        for mode,tab,section,start in [
                ('inventory','resources','resource','invStart'),
                ('components','drone','drone',''),
                ('chips','drone','drone',''),
                ('wall','squads','squad','wallStart'),
                ('report','squads','squad','brStart'),
                ('heroes','heroes','hero','brSecondaryStart'),
                ('gear','gear','gear','brGearStart')]:
            print(mode,offline)
            t=ctx.new_page()
            t.on('dialog',lambda d:d.accept())
            t.on('pageerror',lambda e:print('error',e))
            responses=[]
            t.on('response',lambda r:responses.append(r.url.split('/')[-1]) if '/ocr/' in r.url and r.from_service_worker else None)
            hits.clear()
            t.goto(url)
            assert not t.evaluate('!!window.Tesseract')
            assert t.evaluate('navigator.onLine')!=offline
            t.locator('#nav [data-tab='+tab+']').first.evaluate('e=>e.click()')
            sub={'resources':'inventory','squads':'imports','drone':mode}.get(tab,'manage')
            t.locator('[data-'+section+'-section='+sub+']').first.evaluate('e=>e.click()')
            if start:t.click('#'+start)
            examples=Path('assets/import-examples')
            if mode in ('inventory','components','chips'):
                img=t.evaluate("""([mode,tiles,icons,stars])=>{
                  const c=document.createElement('canvas'),g=c.getContext('2d');
                  c.width=691;c.height=1536;g.fillStyle='#222';g.fillRect(0,0,691,1536);
                  if(mode==='inventory')tiles.forEach((s,k)=>{
                    const x=[38,198,359,519][k],y=k>=2?301:300;
                    for(let i=0;i<64;i++){
                      g.fillStyle='#'+s.slice(i*3,i*3+3);
                      g.fillRect(x+Math.round(8+(i%8+.5)*118/8)-4,y+Math.round(7+(Math.floor(i/8)+.5)*94/8)-4,9,9)
                    }
                    g.fillStyle='white';g.font='bold 25px Arial';g.fillText(['123','123','5','7'][k],x+70,y+126)
                  });
                  if(mode==='components')for(const [x,y] of [[118,293],[466,293],[17,490],[562,490]]){
                    g.strokeStyle='#92b2ef';g.lineWidth=3;g.strokeRect(x,y,110,112);
                    g.fillStyle='white';g.font='bold 21px Arial';g.fillText('Lv.6',x+45,y+103)
                  }
                  if(mode==='chips'){
                    function dot(x,y,rgb,n){
                      g.fillStyle='rgb('+rgb.join(',')+')';g.fillRect(Math.round(x)-n,Math.round(y)-n,2*n+1,2*n+1)
                    }
                    for(const [name,x,y,w,h,sx,sy] of [['attack',294,320,105,109,309,409],['defense',515,676,106,110,531,764]]){
                      icons.points.forEach(([u,v],i)=>dot(x+u*w,y+v*h,icons.templates['tank_epic_'+name][i],1));
                      for(let j=0;j<5;j++)stars.points.forEach(([u,v],i)=>dot(sx+j*18.3+u,sy+v,stars.templates.gold[0][i],0))
                    }
                  }
                  return c.toDataURL().split(',')[1]
                }""",[mode,[tile('medals'),tile('component1'),regular5,tile('componentChoice5')],icons,stars])
                field,busy,draft,cancel={
                  'inventory':('invFile','invBusy','Object.entries(invRows).map(([k,r])=>[k,r.raw])','invCancel'),
                  'components':('droneComponentOCR','droneOcrBusy','droneComponentDraft','droneReadingCancel'),
                  'chips':('droneChipOCR','droneChipOcrBusy','Object.values(droneChipDraft.rows).filter(r=>r.seen).map(r=>r.level)','droneChipImportCancel')}[mode]
                fixture=dict(name='synthetic.png',mimeType='image/png',buffer=base64.b64decode(img))
                if mode=='inventory':inventory_file=fixture
                t.set_input_files('#'+field,fixture)
            elif mode=='wall':
                t.set_input_files('#wallFile',examples/'wall.webp')
                busy,draft,cancel='wallBusy','[wallResult?.overlordRows,wallResult?.ocrAvailable,wallResult?.teams.map(a=>a.map(r=>[r.id,r.level]))]','wallBack'
            else:
                t.select_option('#brSide','left')
                files={'report':['gear','skills','ew'],'gear':['gear'],'heroes':['skills','ew']}[mode]
                t.set_input_files('#brFile',[examples/(f+'.webp') for f in files])
                t.click('#brScan')
                busy,draft,cancel='brBusy','brRows.map(r=>[r.kind,r.id,r.fields])','brFinish'
            wait_until(t,'!'+busy,timeout=120000)
            value=t.evaluate(draft)
            print(value if mode not in ('heroes','report','gear') else
                  [(kind,name,fields.get('aw'),fields.get('ew')) for kind,name,fields in value],responses)
            assert not any('/ocr/' in u for u in hits)
            if mode!='chips':
                assert {'tesseract.min.js','worker.min.js','eng.traineddata.gz'}<=set(responses)
                assert any(u.endswith('.wasm.js') for u in responses)
            if mode=='inventory':assert dict(value)=={'medals':'123','component1':'123','component5':'5','componentChoice5':'7'}
            if mode=='chips':assert value==[5,5] and not responses
            if mode=='components':assert sum(r['level']==6 for r in value['rows'].values())==4
            if mode=='wall':
                assert value[0]==[1] and value[1] and len(value[2])==4
                assert sum(bool(name) for row in value[2] for name,level in row)>=19
                assert all(level==175 for row in value[2] for name,level in row)
            if mode in ('heroes','report'):
                assert any(name=='dva' and fields.get('aw')=='5' for kind,name,fields in value)
                assert any(name=='dva' and fields.get('ew')=='30' for kind,name,fields in value)
            if mode in ('heroes','report','gear'):assert set(files)=={r[0] for r in value}
            assert before==t.evaluate(key)
            t.click('#'+cancel)
            assert before==t.evaluate(key)
            if offline:results[mode]=value
            else:assert results[mode]==value
            t.close()
    # Check the same mixed preview in each UI language after a cold page load.
    ctx.set_offline(True)
    for lang in ['fr','en','es','pt-BR','it','de']:
        t=ctx.new_page()
        t.goto(url)
        t.click('#languageToggle')
        t.click('[data-language="'+lang+'"]')
        assert t.evaluate('language')==lang
        t.locator('#nav [data-tab=resources]').first.evaluate('e=>e.click()')
        t.click('[data-resource-section=inventory]')
        t.click('#invStart')
        t.set_input_files('#invFile',inventory_file)
        wait_until(t,'!invBusy && !!invRows.medals')
        assert t.evaluate('[invRows.medals.raw,invRows.component1.raw]')==['123','123']
        t.click('#invCancel')
        assert t.evaluate(key)==before
        print('cancel',lang)
        t.close()
    # Select just medals in a mixed preview, then reload the profile.
    ctx.set_offline(True)
    t=ctx.new_page()
    t.goto(url)
    t.locator('#nav [data-tab=resources]').first.evaluate('e=>e.click()')
    t.click('[data-resource-section=inventory]')
    t.click('#invStart')
    t.set_input_files('#invFile',inventory_file)
    wait_until(t,'!invBusy && !!invRows.medals')
    for k in ['component1','component5','componentChoice5']:
        t.locator('[data-inv-use='+k+']').uncheck()
    t.fill('[data-inv-raw=medals]','123')
    t.locator('[data-inv-use=medals]').check()
    assert t.evaluate(key)==before
    t.on('dialog',lambda d:d.accept())
    t.click('#invConfirm')
    t.reload()
    after=json.loads(t.evaluate(key))
    original=json.loads(before)
    assert original["powerHistory"] and after["stock"]!=original["stock"]
    assert after['stock']==123
    for name in ('heroes','squads','powerHistory'):
        assert after.get(name)==original.get(name)
    assert after['resources']['shared']==original['resources']['shared']
    print('Partial inventory OK')
    browser.close()
server.shutdown()
