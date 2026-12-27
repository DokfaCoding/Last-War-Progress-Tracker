"""Virtual Pages origin. No live traffic. Build flags changed in intercepted responses only."""
from pathlib import Path
from urllib.parse import urlsplit,parse_qs
from playwright.sync_api import sync_playwright
import os,mimetypes
root=Path(__file__).resolve().parents[2]
base='https://dokfacoding.github.io/Last-War-Progress-Tracker/'
api='https://rkxitpawkrvswktkcmgo.supabase.co/'
if os.getenv('DEDICATED_RUNTIME'):
    root=Path(os.environ['DEDICATED_RUNTIME']).resolve()
    base='https://dokfa-tracker.github.io/'
email='synthetic@example.invalid'
def test(browser,case):
    calls=[]
    denied=[]
    t=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block')
    t.set_default_timeout(7000)
    def handle(route):
        q=route.request
        if q.url.startswith(base):
            name=q.url[len(base):].split('?')[0] or 'index.html'
            f=root/name
            if name=='profiles/config.js' and case!='off':
                js=f.read_text().replace('enabled:false','enabled:true').replace('google:false','google:true').replace("publishableKey:''","publishableKey:'sb_publishable_"+'x'*24+"'")
                if case in ('new','signup'):js=js.replace('signup:false','signup:true')
                return route.fulfill(body=js,content_type='text/javascript')
            return route.fulfill(path=f,content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
        if not q.url.startswith(api):
            if q.resource_type!='image' or urlsplit(q.url).hostname not in ('cdn.lastwar-guide.org','lastwargame.online'):denied.append(urlsplit(q.url).hostname)
            return route.abort()
        path=urlsplit(q.url).path
        calls.append(path)
        user=dict(id='synthetic',email=email,email_confirmed_at=True,identities=[dict(provider='google',identity_data=dict(email=email,email_verified=True))])
        if path.endswith('/authorize'):
            assert parse_qs(urlsplit(q.url).query)['redirect_to']==[base+'profiles/index.html']
            return route.fulfill(body='mock',content_type='text/html')
        if path.endswith(('/token','/verify','/signup')):
            assert 'authorization' not in q.headers
            result={} if path.endswith('/signup') else dict(access_token='synthetic',user=user)
        elif path.endswith('/user'):result=user
        elif path.endswith('/lwpt_profile_access'):result=None if case=='blocked' else user['id']
        elif path.endswith('/logout'):result={}
        else:
            assert path=='/rest/v1/lwpt_player_progress' and q.method=='GET'
            result=[] if case in ('new','empty') else [dict(user_id=user['id'],revision='1',payload=dict(version=1,heroes=[],stock=2))]
        return route.fulfill(json=result,headers={'Access-Control-Allow-Origin':'*'})
    t.route('**/*',handle)
    if case=='off':t.add_init_script("window.trackerTestConfig={mode:'loopback',anon:'mock'}")
    t.goto(base)
    if case=='off':
        assert not t.locator('#profileEntry').count() and not calls
        assert t.evaluate("""async()=>{for(const [size,path] of [[192,'app-icon-192.png'],[512,'app-icon-512.png'],[512,'app-icon-maskable.png']]){
          const img=new Image();img.src=path;await img.decode();if(img.width!==size||img.height!==size)return false}return true}""")
        if os.getenv('DEDICATED_RUNTIME'):
            t.goto(base+'profiles/index.html?code=synthetic#ignored')
            assert t.url==base+'profiles/index.html' and not calls and not t.is_visible('#login')
            t.goto(base)
        f=t
    else:
        t.click('#profileEntry')
        if case=='password':
            headings=set()
            failures=set()
            for lang in ['en','es','pt-BR','it','de','fr']:
                t.select_option('#locale',lang)
                headings.add(t.inner_text('h1'))
                t.click('#login')
                assert len(t.inner_text('#status'))>15
                failures.add(t.inner_text('#status'))
                assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
                assert t.locator('#conflict p:not([id])').text_content().strip()
                assert t.locator('#empty p').text_content().strip()
            assert len(headings)==len(failures)==6 and not calls
        t.fill('#email',email)
        assert t.is_visible('#signup')==(case in ('new','signup'))
        if case=='password':
            t.fill('#password','synthetic-only')
            t.check('#trust')
            t.click('#login')
            t.wait_for_selector('#tracker')
            assert calls.index('/rest/v1/rpc/lwpt_profile_access') < calls.index('/rest/v1/lwpt_player_progress')
            if os.getenv('DEDICATED_RUNTIME'):
                count=len(calls)
                assert t.is_visible('#untrust')
                t.context.set_offline(True)
                t.goto(base+'profiles/index.html')
                t.wait_for_selector('#tracker')
                assert not t.is_visible('#sync') and len(calls)==count
                t.context.set_offline(False)
                t.wait_for_selector('#login')
                assert not t.is_visible('#tracker') and len(calls)==count
                print('PASS trusted local resume and revalidation lock')
        elif case=='signup':
            t.fill('#password','synthetic-only')
            t.click('#signup')
            t.fill('#code','0'*8)
            t.click('#confirm')
            t.wait_for_selector('#login')
            assert calls==['/auth/v1/signup','/auth/v1/verify','/auth/v1/logout']
        else:
            t.click('#google')
            t.wait_for_url(api+'auth/v1/authorize**')
            if case=='cancel':
                t.goto(base+'profiles/index.html?error=access_denied')
                t.wait_for_selector('#login')
                assert t.url==base+'profiles/index.html' and calls==['/auth/v1/authorize']
                t.close()
                print('PASS cancel')
                return
            t.goto(base+'profiles/index.html?code='+'a'*36)
            if case=='new':t.wait_for_selector('#blank')
            elif case in ('blocked','empty'):
                t.wait_for_selector('#login')
                if case=='blocked':assert '/rest/v1/lwpt_player_progress' not in calls
            else:
                t.click('#tracker')
                f=t.frame_locator('#mount iframe')
    if case in ('off','existing'):
        f.locator('#setupGuest').click()
        f.locator('#setupSkip').click()
        f.locator('#nav [data-tab=gear]').first.evaluate('e=>e.click()')
        metrics=f.locator('#view').evaluate("""async()=>{
          gearSection='overview';gearScope='all';
          for(const h of state.heroes){
            h.gear={};
            for(const slot of gearSlots)h.gear[slot]={rank:'UR',level:30};
          }
          render();
          const arts=[...document.querySelectorAll('.gear-art')].slice(0,4);
          for(const el of arts){
            const img=new Image();img.src=getComputedStyle(el).backgroundImage.slice(5,-2);
            await img.decode();if(!el.offsetWidth||!el.offsetHeight)throw Error('empty gear');
          }
          return [innerWidth,document.documentElement.scrollWidth,arts.length]
        }""")
        print(case,metrics)
        assert metrics==[390,390,4]
    assert not denied, set(denied)
    t.close()
    print('PASS',case,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ['CHROMIUM_PATH'],args=['--proxy-server=http://127.0.0.1:1','--host-resolver-rules=MAP * ~NOTFOUND','--disable-background-networking'])
    for case in ['off','password','blocked','empty','cancel','signup','new','existing']:test(b,case)
    b.close()
