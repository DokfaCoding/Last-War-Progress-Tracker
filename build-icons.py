"""Build only from the pristine dedicated V1.16.10 distribution and the icon source commit."""
import base64,hashlib,json,re,shutil,subprocess,sys
from pathlib import Path
root=Path(__file__).resolve().parent
def git(p,*args):return subprocess.check_output(['git','-C',p,*args]).decode()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def sri(s):return 'sha256-'+base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()
def once(s,a,b):
 assert s.count(a)==1,a[:55]
 return s.replace(a,b)
base,out=map(Path,sys.argv[1:])
rollback='bdebaa14580d7a18c9e71ce4598748d5c4c56a59'
assert not sys.flags.optimize and git(base,'rev-parse','HEAD').strip()==rollback and not git(base,'status','--porcelain')
assert sha(base/'runtime.sha256')=='6d9c4aaeccb785cb25c2b924e1c2b8d7b3362a8a430be5542afc87b76a70927c'
subprocess.run(['sha256sum','--quiet','-c','../runtime.sha256'],cwd=base/'runtime',check=True)
src=git(root,'rev-parse','HEAD').strip()
assert not git(root,'status','--porcelain')
shutil.copytree(base,out,ignore=shutil.ignore_patterns('.git'))
meta=out/'provenance.json'
d=json.loads(meta.read_text())
assert d['commit']==git(root,'rev-parse','HEAD^').strip() and not d['signup']
r=out/'runtime'
def update_urls(s,n):
 changed,count=re.subn(r'(app-icon-(?:maskable|32|192|512)\.png|manifest\.webmanifest)\?v=accounts3',r'\1?v=1.16.11',s)
 assert count==n
 return changed
def pin(p):
 return 'sha256-'+base64.b64encode(hashlib.sha256(p.read_bytes()).digest()).decode()
sw=r/'sw.js'
s=update_urls(once(sw.read_text(),'RELEASE = "1.16.10"','RELEASE = "1.16.11"'),5)
subprocess.run(['bash',root/'pack-icons.sh',r.resolve()],check=True)
subprocess.run(['node',root/'test-icons.cjs',r],check=True)
for name,n in [('index.html',4),('profiles/index.html',2),('manifest.webmanifest',3)]:
 p=r/name
 v=update_urls(p.read_text(),n)
 if name=='index.html':v=once(v,'V1.16.10','V1.16.11')
 p.write_text(v)
for name in ['index.html','profiles/index.html','manifest.webmanifest',*[p.name for p in sorted(r.glob('app-icon-*.png'))]]:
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
