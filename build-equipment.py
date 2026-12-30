"""Build only from the pristine dedicated V1.16.20 distribution and inventory source commit."""
import base64,hashlib,json,re,shutil,subprocess,sys
from pathlib import Path
root=Path(__file__).resolve().parent
def git(p,*args):return subprocess.check_output(['git','-C',p,*args]).decode()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def once(s,a,b):
 assert s.count(a)==1,a[:55]
 return s.replace(a,b)
base,out=map(Path,sys.argv[1:])
rollback='4f9aab40f74dad05177d513d20ae970e0eaeb217'
assert not sys.flags.optimize and git(base,'rev-parse','HEAD').strip()==rollback and not git(base,'status','--porcelain')
assert sha(base/'runtime.sha256')=='a4c396da8602e7d5fb7f1165a4055c5e349a9ef6273fbd8a07c7a4d8f8d35d8a'
subprocess.run(['sha256sum','--quiet','-c','../runtime.sha256'],cwd=base/'runtime',check=True)
src=git(root,'rev-parse','HEAD').strip()
assert not git(root,'status','--porcelain')
shutil.copytree(base,out,ignore=shutil.ignore_patterns('.git'))
meta=out/'provenance.json'
d=json.loads(meta.read_text())
assert d['commit']==git(root,'rev-parse','HEAD^').strip() and not d['signup']

r=out/'runtime'
p=r/'index.html'
html=p.read_text()

scripts=lambda h:re.findall('<script>(.*?)</script>',h,re.S)
before=scripts(html)
def bump(text):
 for f,v in [('inventory','20'),('i18n','20')]:
    text=once(text,f+'.js?v=1.16.'+v,f+'.js?v=1.16.21')
 return text
files=['inventory.js','i18n.js']
for name in files:shutil.copyfile(root/name,r/name)
html=bump(once(html,'V1.16.20','V1.16.21'))
for old,new in [('Ajouter cette XP au calculateur VS','Remplacer l’XP du simulateur VS par ce montant'),('Add this EXP to VS calculator','Replace VS simulator EXP with this amount')]:
 assert html.count(old)==(2 if old.startswith('Ajouter') else 1)
 html=html.replace(old,new)
hashjs=lambda b:'sha256-'+base64.b64encode(hashlib.sha256(b.encode()).digest()).decode()
for a,b in zip(before,scripts(html),strict=True):
 if a!=b: html=once(html,hashjs(a),hashjs(b))
p.write_text(html)
sw=r/'sw.js'
s=bump(once(sw.read_text(),'RELEASE = "1.16.20"','RELEASE = "1.16.21"'))
def pin(p):
 return 'sha256-'+base64.b64encode(hashlib.sha256(p.read_bytes()).digest()).decode()
for name in ['index.html']+files:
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
