"""Build only from the pristine dedicated V1.16.13 distribution and calendar source commit."""
import base64,hashlib,json,re,shutil,subprocess,sys
from pathlib import Path
root=Path(__file__).resolve().parent
def git(p,*args):return subprocess.check_output(['git','-C',p,*args]).decode()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def once(s,a,b):
 assert s.count(a)==1,a[:55]
 return s.replace(a,b)
base,out=map(Path,sys.argv[1:])
rollback='5fcb4f2972442971c973b451e4a6d4315517c063'
assert not sys.flags.optimize and git(base,'rev-parse','HEAD').strip()==rollback and not git(base,'status','--porcelain')
assert sha(base/'runtime.sha256')=='5dee71f5646895431f1c87d8d37ffebed852ef3c8dac89a4f1ec1c07d9b1babd'
subprocess.run(['sha256sum','--quiet','-c','../runtime.sha256'],cwd=base/'runtime',check=True)
src=git(root,'rev-parse','HEAD').strip()
assert not git(root,'status','--porcelain')
shutil.copytree(base,out,ignore=shutil.ignore_patterns('.git'))
meta=out/'provenance.json'
d=json.loads(meta.read_text())
assert d['commit']==git(root,'rev-parse','HEAD^^').strip() and not d['signup']
r=out/'runtime'
p=r/'index.html'
html=once(p.read_text(),'V1.16.13','V1.16.14')
scripts=lambda h:re.findall('<script>(.*?)</script>',h,re.S)
before=scripts(html)
calendar=(root/'calendar.js').read_text()
assert '</script' not in calendar.lower()
html=once(html,'function playerSettingsPanel()',calendar+'\nfunction playerSettingsPanel()')
html=once(html,"</label></section>'+seasonPanel()", "</label></section><server-calendar></server-calendar>'+seasonPanel()")
html=once(html,'function factoryReset(){const keys=[key,','function factoryReset(){const keys=[serverCalendar.slot,key,')
after=scripts(html)
assert len(before)==len(after)==2
def digest(s):return 'sha256-'+base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()
for x,y in zip(before,after):
 if x!=y:html=once(html,digest(x),digest(y))
p.write_text(html)
sw=r/'sw.js'
s=once(sw.read_text(),'RELEASE = "1.16.13"','RELEASE = "1.16.14"')
def pin(p):
 return 'sha256-'+base64.b64encode(hashlib.sha256(p.read_bytes()).digest()).decode()
for name in ['index.html']:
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
