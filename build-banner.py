"""Build only from the pristine dedicated V1.16.15 distribution and update banner source commit."""
import base64,hashlib,json,re,shutil,subprocess,sys
from pathlib import Path
root=Path(__file__).resolve().parent
def git(p,*args):return subprocess.check_output(['git','-C',p,*args]).decode()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def once(s,a,b):
 assert s.count(a)==1,a[:55]
 return s.replace(a,b)
base,out=map(Path,sys.argv[1:])
rollback='e2c041f298c7b4fe752133e509f6525db36243da'
assert not sys.flags.optimize and git(base,'rev-parse','HEAD').strip()==rollback and not git(base,'status','--porcelain')
assert sha(base/'runtime.sha256')=='d3dedf91adaa2e38cc4a24066214114a1f1964d6dc058083b3e4410189202ff9'
subprocess.run(['sha256sum','--quiet','-c','../runtime.sha256'],cwd=base/'runtime',check=True)
src=git(root,'rev-parse','HEAD').strip()
assert not git(root,'status','--porcelain')
shutil.copytree(base,out,ignore=shutil.ignore_patterns('.git'))
meta=out/'provenance.json'
d=json.loads(meta.read_text())
assert d['commit']==git(root,'rev-parse','HEAD^').strip() and not d['signup']

r=out/'runtime'
p=r/'offline.js'
js=once(p.read_text(),'  if(self!==top||box?.dataset.panel==="yes")return;', (root/'update-banner.js').read_text())
js=js[:js.index('      registration = await')]+'      observeUpdates(await navigator.serviceWorker.register("./sw.js"));\n'+js[js.index('      navigator.serviceWorker.ready.then(refresh);'):]
js=once(js,'registration?.waiting ?', 'pendingUpdate() ?')
js=once(js,'  window.addEventListener("online", () => { refresh(); registration?.update().catch(() => {}); });','  window.addEventListener("online", refresh);')
p.write_text(js)
def bump(s):return once(s,'offline.js?v=1.16.8','offline.js?v=1.16.16')
p=r/'index.html'
p.write_text(once(bump(p.read_text()),'V1.16.15','V1.16.16'))
p=r/'profiles/index.html'
p.write_text(bump(p.read_text()))
sw=r/'sw.js'
s=once(bump(sw.read_text()),'RELEASE = "1.16.15"','RELEASE = "1.16.16"')
def pin(p):
 return 'sha256-'+base64.b64encode(hashlib.sha256(p.read_bytes()).digest()).decode()
for name in ['index.html','offline.js','profiles/index.html']:
 prefix=json.dumps(name)+': "'
 s=once(s,prefix+pin(base/'runtime'/name),prefix+pin(r/name))
assert all(json.loads((r/'manifest.webmanifest').read_text())[k]=='./' for k in ['id','scope','start_url'])
stamp=hashlib.sha256(s.encode()).hexdigest()[:20]
sw.write_text(once(s,d['cache'],stamp))
m=out/'runtime.sha256'
m.write_text(''.join(f'{sha(r/name)}  {name}\n' for name in [line.split('  ')[1] for line in m.read_text().splitlines()]))
w=out/'.github/workflows/pages.yml'
assert sha(w)==d['workflow_sha256'] and w.read_text().count('vars.APPROVED_RELEASE_SHA == github.sha')==2
w.write_text(once(once(w.read_text(),d['commit'],src),d['manifest_sha256'],sha(m)))
d.update(commit=src,cache=stamp,manifest_sha256=sha(m),workflow_sha256=sha(w),rollback=rollback)
meta.write_text(json.dumps(d,indent=2)+'\n')
print(stamp,sha(m),sha(w))
