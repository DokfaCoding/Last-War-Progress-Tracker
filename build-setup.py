"""Build only from the pristine dedicated V1.16.8 distribution and the setup source commit."""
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
rollback='5499974a8fe2264d1aaa9b3fd71952ea6bde054e'
assert not sys.flags.optimize and git(base,'rev-parse','HEAD').strip()==rollback and not git(base,'status','--porcelain')
assert sha(base/'runtime.sha256')=='081e27e41f952174a2148f4b4be23819fdcd11b50a90c7012fec5809db89c4be'
subprocess.run(['sha256sum','--quiet','-c','../runtime.sha256'],cwd=base/'runtime',check=True)
src=git(root,'rev-parse','HEAD').strip()
assert not git(root,'status','--porcelain')
shutil.copytree(base,out,ignore=shutil.ignore_patterns('.git'))
meta=out/'provenance.json'
d=json.loads(meta.read_text())
assert d['commit']==git(root,'rev-parse','HEAD^').strip() and not d['signup']
r=out/'runtime'
p=r/'index.html'
old=p.read_text()
h=once(old,'V1.16.8','V1.16.10')
a,b=[git(root,'show',ref+':index.html') for ref in ['HEAD^','HEAD']]
for name in ['factoryReset','save','startSetup','applySetup','wallMethodView']:
 def function(s):return next(x for x in s.splitlines() if x.startswith('function '+name+'('))
 h=once(h,function(a),function(b))
for before,after in [('if(!setupExisting)save();','if(!setupExisting&&!save())return;'),('function render(){\n','function render(){\n guestSetup?.persist();\n'),('$("#view").innerHTML=setupView();','$("#view").innerHTML=(guestSetup?.active?\'<div id="draftStatus" role="status"></div>\':"")+setupView();guestSetup?.notice();')]:
 assert after in b
 h=once(h,before,after)
tail='\nrender();\n</script>'
h=once(h,tail,'\n'+b[b.index('// Guest setup only.'):b.index(tail)]+tail)
def main(s):return next(x for x in re.findall(r'<script>(.*?)</script>',s,re.S) if 'function wallMethodView()' in x)
h=once(h,sri(main(old)),sri(main(h)))
p.write_text(h)
sw=r/'sw.js'
s=once(once(sw.read_text(),sri(old),sri(h)),'RELEASE = "1.16.8"','RELEASE = "1.16.10"')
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
