"""Build the owner pilot or protected standard client. Guest and OFF snapshots remain independently reproducible."""
import base64, hashlib, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

here=Path(__file__).resolve().parent
root=here.parents[2]
origin='https://dokfa-tracker.github.io'
out=Path(sys.argv[1]).resolve()
test_widget=sys.argv[2:]==['--standard','--test-widget']
owner=sys.argv[2:]==["--standard","--turnstile-owner"]
standard=owner or test_widget or sys.argv[2:]==['--standard']
assert standard or len(sys.argv)==2
if out.exists() or sys.flags.optimize or Path.cwd()!=root:
    raise SystemExit('Use a clean source checkout and a fresh output directory')
def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
def once(s,a,b):
    assert s.count(a)==1,a[:35]
    return s.replace(a,b)
def splice(s,a,b,v):
    return s[:s.index(a)]+v+s[s.index(b,s.index(a)):]
def edit(p,fn):
    p.write_text(fn(p.read_text()))
with tempfile.TemporaryDirectory() as tmp:
    g=Path(tmp)/'guest'
    subprocess.run([sys.executable,'-IB','ops/isolated/build.py',str(g)],check=True)
    assert sha(g/'runtime.sha256')=='b819e4d0814480b60bcf898da8005618ce758569f0d52291f1b3e314c211ef87'
    subprocess.run([sys.executable,'-IB','ops/isolated/profiles_rc.py',str(out)],check=True)
    assert sha(out/'runtime.sha256')=='66cfa1758412b45297afe56e8a4cb1e527cf0046af86084326348a08ae2e22e5'
    shutil.copytree(g/'.github',out/'.github')
    shutil.copyfile(g/'README.md',out/'README.md')
    r=out/'runtime'
    shutil.copyfile(g/'runtime/offline.js',r/'offline.js')
proof=json.loads((out/'provenance.json').read_text())
# Only the public project identifier already present in the pinned canonical runtime.
key=re.search(r'ocrCollectionKey="(sb_publishable_[A-Za-z0-9_-]+)"',Path('index.html').read_text())[1]
assert hashlib.sha256(key.encode()).hexdigest()=='6a406bf8014712ac1b1030079771a6ca9aaa0dad5235d7e31b322a16176b79ea'
cfg=r/'profiles/config.js'
cfg.write_text("""'use strict';
if (self===top && location.origin==='https://dokfa-tracker.github.io' &&
    ['/profiles/index.html','/profiles/'].includes(location.pathname)) {
  Object.defineProperty(window,'trackerProfiles',{value:Object.freeze({
    pages:true, base:'/', signup:false, google:true, ownerPilot:true,
    api:'https://rkxitpawkrvswktkcmgo.supabase.co/',key:'PUBLIC_KEY'
  })});
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).catch(()=>{});
  import('./app.mjs?v=pilot1');
}
""".replace('PUBLIC_KEY',key))
edit(r/'offline.js',lambda s:'if(self===top){\n'+s+'\n}\n')
# Keep the editor bridge but never load account code or redirect guests from the root.
p=r/'index.html'
s=once(p.read_text(),'<script src="profiles/config.js?v=1.16.5"></script>','')
s=once(s,'const profileEntry=self===top && !!window.trackerProfiles;', 'const profileEntry=false;')
s=splice(s,'function profileLink(){','/* Appearance is independent','function profileLink(){return ""}\n')
if standard and not owner:
    s=once(s,'const profileEntry=false;', 'const profileEntry=self===top;')
    s=once(s,'function profileLink(){return ""}',"""function profileLink(){
  return '<a class="primary" id="profileEntry" href="./profiles/index.html">'+esc(tr("Créer un compte / Se connecter"))+'</a>';
}""")
    s=once(s,'</script><style>',"""</script><style>#profileEntry{display:block;white-space:normal;padding:12px 14px;border-radius:12px;text-align:center;background:#80dbc8;color:#092735;font-weight:700;text-decoration:none;overflow-wrap:anywhere}""")
    s=once(s,"'+(profileEntry?profileLink():'')+'<button id=\"setupRestart", "'+'<button id=\"setupRestart")
    s=once(s,"return appearanceSettingsPanel()+navShortcutSettings()", "return (profileEntry?profileLink():'')+appearanceSettingsPanel()+navShortcutSettings()")
scripts=re.findall('<script>(.*?)</script>',s,re.S)
assert len(scripts)==2
hashes=' '.join("'sha256-"+base64.b64encode(hashlib.sha256(js.encode()).digest()).decode()+"'" for js in scripts)
s,n=re.subn(r"'sha256-[^']+' 'sha256-[^']+';",hashes+';',s,count=1)
assert n==1
p.write_text(s)
panel=r/'profiles/index.html'
h=once(panel.read_text(),"worker-src 'none'",f"worker-src {origin}/sw.js")
h=once(h,'<title>', '<link rel="icon" href="/app-icon-32.png?v=pilot1"><title>')
h=once(h,"default-src 'none';",f"default-src 'none'; img-src {origin}/app-icon-32.png;")
panel.write_text(h)
app=r/'profiles/app.mjs'
s=once(app.read_text(),"from './engine.mjs'","from './engine.mjs?v=pilot1'")
s=once(s,"if(!window.trackerProfiles?.key)", """if(self!==top || location.origin!=='https://dokfa-tracker.github.io' ||
 !['/profiles/','/profiles/index.html'].includes(location.pathname) ||
 !window.trackerProfiles?.ownerPilot || window.trackerProfiles.signup!==false || !window.trackerProfiles.key)""")
# Email and Google share the same server gate before any read, including first access.
s=splice(s,'    const remote=adapter(access,u.id)','    googleReason=\'G15\';',"""    const state=await engine.connect(adapter(access,u.id));
    $('trust').checked=f.trusted===true;
""")
s=once(s,'{verifier,expected:',"{verifier,trusted:$('trust').checked,expected:")
s=once(s,"token=access;mode='account';render();","token=access;mode='account';render();\n    if(state==='pending')await sync();")
# No signup endpoint in the pilot, even if a hidden button is invoked.
s=splice(s,"  if(action==='signup'||action==='recover')","  pending={signup:", "  if(action==='recover')await auth('recover',{email:address});\n")
s=once(s,"  const recovery=pending!=='signup';","  if(!['invite','recovery'].includes(pending))throw Error();\n  const recovery=true;")
s=once(s,"  if(!signup&&['signup','resume'].includes(action))throw Error();","  if(!['login','recover','resumeRecovery','invite'].includes(action))throw Error();")
s=once(s,"  const response=await fetch(api+path,{method,", """  const response=await fetch(api+path,{method,credentials:'omit',referrerPolicy:'no-referrer',""")
# Existing invitation verification is the owner's one-time email confirmation.
# Keep the server's invite OTP type. No invitation management or signup flow.
s=once(s,'  words[19]=googleText()[0];',"""  const ownerText={
    fr:["Confirmer mon adresse par code","Pilote propriétaire. Saisis ton adresse, puis ton mot de passe ou choisis Google avec la même adresse."],
    en:["Confirm my email with a code","Owner pilot. Enter your email, then your password or choose Google with the same email."],
    es:["Confirmar mi correo con un código","Prueba del propietario. Introduce tu correo y luego tu contraseña o elige Google con la misma dirección."],
    'pt-BR':["Confirmar meu e-mail com um código","Teste do proprietário. Digite seu e-mail e depois a senha ou escolha o Google com o mesmo e-mail."],
    it:["Conferma la mia e-mail con un codice","Test del proprietario. Inserisci la tua e-mail, poi la password o scegli Google con lo stesso indirizzo."],
    de:["E-Mail-Adresse mit Code bestätigen","Test für den Inhaber. Gib deine E-Mail-Adresse ein. Nutze dann dein Passwort oder Google mit derselben Adresse."]
  }[$('locale').value];
  words[5]=ownerText[0];
  words[14]=words[12];
  words[0]=ownerText[1];
  words[19]=googleText()[0];""")
app.write_text(s)
if standard:
    from runpy import run_path
    run_path(str(here.parent/'standard/panel.py'))['prepare'](app,panel,cfg,once,splice)
subprocess.run(['bash',str(here/'icons.sh'),str(r)],check=True)
for name,digest in [('192','09434cefd8c39d595942d6436e8a351625874609d8822e470ed7b219abdc1624'),
                    ('32','816fbd035e7dbdb44954cb04541c16b494661e061c5771209ac647f121377db0'),
                    ('512','e9d6d4535501342b02b8ed5207cb589fa502d2fdbb7e6e29873b428bb28f0f5e')]:
    assert sha(r/('app-icon-'+name+'.png'))==digest
assert sha(r/'app-icon-512.png')==sha(r/'app-icon-maskable.png')
for file in [panel,r/'index.html',r/'manifest.webmanifest',r/'sw.js']:
    edit(file,lambda s:s.replace('?v=1.16.5','?v=pilot1'))
sw=r/'sw.js'
s=sw.read_text().replace('"profiles/app.mjs", "profiles/engine.mjs"','"profiles/app.mjs?v=pilot1", "profiles/engine.mjs?v=pilot1"')
s=once(s,'  // Never cache personal',"""  // Use only the cached static document. The browser keeps the callback URL
  // for one-time PKCE exchange. Never cache the code or the actual request.
  if(request.mode==='navigate' && [absolute('profiles/index.html'),absolute('profiles/')].includes(url.origin+url.pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      return (await cache.match(absolute('profiles/index.html'))) || fetch(absolute('profiles/index.html'),{cache:'no-store'});
    })());
    return;
  }
  // Never cache personal""")
if standard:
    if owner:
        edit(cfg,lambda v:once(v,'signup:true, google:true, standard:true','signup:false, google:true, ownerPilot:true'))
        source=once(app.read_text(),'!window.trackerProfiles?.standard || window.trackerProfiles.signup!==true','!window.trackerProfiles?.ownerPilot || window.trackerProfiles.signup!==false')
        source=once(source,"['login','signup','resume','recover','resumeRecovery']","['login','recover','resumeRecovery']")
        source=once(source,"if(!['signup','recovery'].includes(pending))","if(pending!=='recovery')")
        app.write_text(source)
        edit(panel,lambda v:v.replace('id="signup"','id="signup" hidden').replace('id="resume"','id="resume" hidden'))
    privacy=run_path(str(here.parent/'standard/privacy.py'))
    privacy['prepare'](r,panel,app,once,test_widget,owner)
    if not test_widget:
        assert app.read_text().count(privacy['SITE'])==1
        assert not any(b'1x00000000000000000000AA' in f.read_bytes() for f in r.rglob('*') if f.is_file())
        assert 'challenges.cloudflare.com' not in (r/'index.html').read_text()
    s=once(s,'...Object.keys(OCR),','...Object.keys(OCR), "privacy.html",')
    s=once(s,'  // Never cache personal', '''  if(request.mode==="navigate" && url.origin+url.pathname===absolute("privacy.html") && !url.search){
    event.respondWith(caches.open(CACHE).then(async cache=>
      (await cache.match(absolute("privacy.html"))) || fetch(absolute("privacy.html"))));
    return;
  }
  // Never cache personal''')
    for page in [panel,r/'index.html',r/'manifest.webmanifest',cfg,app]:
        edit(page,lambda v:v.replace('?v=pilot1','?v=accounts3'))
    s=s.replace('?v=pilot1','?v=accounts3')
    if not owner:
        edit(r/'index.html',lambda h:once(h,'V1.16.5','V1.16.9').replace('offline.js?v=accounts3','offline.js?v=1.16.9'))
        edit(panel,lambda h:h.replace('offline.js?v=accounts3','offline.js?v=1.16.9'))
        s=once(s,'RELEASE = "1.16.5"','RELEASE = "1.16.9"').replace('offline.js?v=accounts3','offline.js?v=1.16.9')
    edit(panel,lambda h:once(once(h, "manifest-src 'self'", f"manifest-src {origin}/manifest.webmanifest"),
        f"script-src {origin}/profiles/", f"script-src {origin}/offline.js {origin}/profiles/"))
    version='accounts4' if owner else 'accounts5'
    edit(panel,lambda html:once(html,'config.js?v=accounts3','config.js?v='+version))
    edit(cfg,lambda js:once(js,'app.mjs?v=accounts3','app.mjs?v='+version))
    s=once(s,'config.js?v=accounts3','config.js?v='+version)
    s=once(s,'app.mjs?v=accounts3','app.mjs?v='+version)
assets=sorted(p for p in r.rglob('*') if p.is_file() and p!=sw)
assert len(assets)==32+standard
# Fail closed on mixed releases, including during CDN propagation.
s=once(s,'const requiredUrls', 'const pins='+json.dumps({p.relative_to(r).as_posix():'sha256-'+base64.b64encode(hashlib.sha256(p.read_bytes()).digest()).decode() for p in assets},sort_keys=True)+';\nconst requiredUrls')
s=once(s,'integrity: OCR[path] || ""','integrity: OCR[path] || pins[path.split("?")[0]]')
stamp=hashlib.sha256(s.encode()).hexdigest()[:20]
sw.write_text(once(s,'profiles-off-'+proof['cache'],('standard-' if standard else 'owner-')+stamp))
files=sorted(assets+[sw])
for p in files:
    b=p.read_bytes()
    assert not any(x in b for x in (b'sb_secret_',b'service_role',b'PRIVATE KEY',b'dokfacoding.github.io',b'127.0.0.1:',b'ocr_contributions',b'ocr_learned_model',b'fodssummntnwnjiubteo')),p
    assert re.findall(rb'sb_publishable_[a-zA-Z0-9_-]{16,}',b)==([key.encode()] if p==cfg else []),p
m=out/'runtime.sha256'
m.write_text(''.join(f'{sha(p)}  ./{p.relative_to(r)}\n' for p in files))
wf=out/'.github/workflows/pages.yml'
assert sha(wf)=='0aaa485f831d6fb3a3985bc1e114c9f94de752e2ed54f9f964c996c2798f36c9'
w=once(wf.read_text(),' = 29',' = 34' if standard else ' = 33')
w=once(w,'          cd runtime',f"""          test "$(sha256sum runtime.sha256 | cut -d' ' -f1)" = "{sha(m)}"
          test "$(sha256sum .github/workflows/pages.yml | cut -d' ' -f1)" = "$(jq -r .workflow_sha256 provenance.json)"
          jq -e '.source == "{proof['source']}" and .commit == "{proof['commit']}" and .origin == "{origin}" and .signup == false' provenance.json >/dev/null
          cd runtime""")
if owner:
    w=once(w,'.signup == false',f'.signup == false and .google == true and .accounts == "owner-pilot" and .captcha == "turnstile" and .sitekey == "{privacy["SITE"]}"')
elif standard:
    w=once(w,'.signup == false',f'.signup == true and .google == true and .accounts == "standard" and .captcha == "turnstile" and .sitekey == "{privacy["SITE"]}"')
if test_widget:
    w="name: Local mock only\non: workflow_dispatch\njobs:\n  disabled:\n    if: false\n    runs-on: ubuntu-latest\n    steps:\n      - run: exit 1\n"
wf.write_text(w)
proof.update(cache=stamp,accounts='owner-pilot',signup=False,google=True,manifest_sha256=sha(m),workflow_sha256=sha(wf),rollback='5c4a46a947de37e265bfd0e6cd19a0c06f8a9d4d')
(out/'provenance.json').write_text(json.dumps(proof,indent=2)+'\n')
edit(out/'README.md',lambda s:s.replace('Aucun compte ni transfert automatique. Le passage ultérieur à un compte sera une étape distincte.',"La racine reste en mode invité. Inscriptions fermées. Le serveur réserve les sauvegardes en ligne au pilote propriétaire. Aucun transfert automatique."))

if standard:
    proof.update(captcha='test-only' if test_widget else 'turnstile',accounts='standard',signup=True,rollback='5499974a8fe2264d1aaa9b3fd71952ea6bde054e')
    if not test_widget:
        proof.update(sitekey=privacy['SITE'])
    if owner:
        proof.update(rollback='24ff55dcc5d98aae4c9e03d67ce575e79294d67b',accounts='owner-pilot',signup=False,captcha='turnstile',sitekey=privacy['SITE'])
    (out/'provenance.json').write_text(json.dumps(proof,indent=2)+'\n')
    if owner:
        edit(out/'README.md',lambda v:v+'\nClient propriétaire Turnstile. Notice disponible sur /privacy.html. Inscriptions fermées.\n')
        sys.exit(0)
    edit(out/'README.md',lambda v:v.split("La racine reste en mode invité.")[0].replace(' · invité',' · compte facultatif')+
         "Le mode invité reste local. Pour utiliser un compte, ouvrir les réglages et choisir Créer un compte / Se connecter. Exporter le JSON avant toute copie volontaire vers un compte vide. Les préférences et portraits restent propres à l’appareil. Ne jamais partager codes, mots de passe ou sauvegardes.\n")
