"""Build only from the pristine dedicated V1.16.11 distribution and inventory source commit."""
import base64,hashlib,json,re,shutil,subprocess,sys
from pathlib import Path
root=Path(__file__).resolve().parent
def git(p,*args):return subprocess.check_output(['git','-C',p,*args]).decode()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def once(s,a,b):
 assert s.count(a)==1,a[:55]
 return s.replace(a,b)
base,out=map(Path,sys.argv[1:])
rollback='a0af3daf3f3fd0479e62eede224715a9efb1a73d'
assert not sys.flags.optimize and git(base,'rev-parse','HEAD').strip()==rollback and not git(base,'status','--porcelain')
assert sha(base/'runtime.sha256')=='f43af1989774634c8f96fa442092556df0fe1e3ef27308076b09dd345313f269'
subprocess.run(['sha256sum','--quiet','-c','../runtime.sha256'],cwd=base/'runtime',check=True)
src=git(root,'rev-parse','HEAD').strip()
assert not git(root,'status','--porcelain')
shutil.copytree(base,out,ignore=shutil.ignore_patterns('.git'))
meta=out/'provenance.json'
d=json.loads(meta.read_text())
assert d['commit']==git(root,'rev-parse','HEAD^').strip() and not d['signup']
r=out/'runtime'
def version(s):
 return once(s,'inventory.js?v=1.16.4','inventory.js?v=1.16.12')
assert sha(base/'runtime/inventory.js')=="84d2845c99f6e0b9448ec13a733fd96fc527364b741b575ea99cf14d9ca27e5a"
shutil.copyfile(root/'inventory.js',r/'inventory.js')
p=r/'index.html'
p.write_text(version(once(p.read_text(),'V1.16.11','V1.16.12')))
sw=r/'sw.js'
s=version(once(sw.read_text(),'RELEASE = "1.16.11"','RELEASE = "1.16.12"'))
def pin(p):
 return 'sha256-'+base64.b64encode(hashlib.sha256(p.read_bytes()).digest()).decode()
for name in ['index.html','inventory.js']:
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
