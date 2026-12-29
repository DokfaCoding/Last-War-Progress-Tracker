"""Compose approved closed baseline and reviewed PR14 assets without deploying."""
import base64, hashlib, json, re, shutil, subprocess, sys
from pathlib import Path
root=Path(__file__).resolve().parent
base,prior,out=map(Path,sys.argv[1:])
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def pin(b):return 'sha256-'+base64.b64encode(hashlib.sha256(b).digest()).decode()
def git(d,*args):return subprocess.check_output(['git','-C',d,*args]).decode().strip()
def once(s,a,b):
    assert s.count(a)==1,a[:44]
    return s.replace(a,b)
rollback='5fcb4f2972442971c973b451e4a6d4315517c063'
def verify(d,commit,digest):
    assert not sys.flags.optimize and not git(d,'status','--porcelain')
    assert git(d,'rev-parse','HEAD')==commit and sha(d/'runtime.sha256')==digest
    subprocess.run(['sha256sum','--quiet','-c','../runtime.sha256'],cwd=d/'runtime',check=True)
verify(base,rollback,'5dee71f5646895431f1c87d8d37ffebed852ef3c8dac89a4f1ec1c07d9b1babd')
verify(prior,'5310b328ae27fa5001eee79a9c1ea5f99fe79fdd','a409e89e9e9706564fd2c11a6f0c88badd13c053ab129ee53d2411cbbfad2884')
assert not git(root,'status','--porcelain')
src=git(root,'rev-parse','HEAD')
shutil.copytree(base,out,ignore=shutil.ignore_patterns('.git'))
r=out/'runtime'
meta=out/'provenance.json'
d=json.loads(meta.read_text())
assert d['commit']==git(root,'rev-parse','HEAD^') and not d['signup']
for name in ['profiles/config.js','profiles/index.html','profiles/app.mjs','privacy.html']:
    h=(prior/'runtime'/name).read_text().replace('accounts7','accounts8')
    if name=='profiles/index.html':
        h=once(h,'V1.16.13','V1.16.14')
    (r/name).write_text(h)
p=r/'index.html'
s=p.read_text()
scripts=lambda h:re.findall('<script>(.*?)</script>',h,re.S)
old=scripts(s)
s=once(s,'V1.16.13','V1.16.14')
s=once(s,'const profileEntry=false;', 'const profileEntry=self===top;')
s=once(s,'function profileLink(){return ""}',"""function profileLink(){
  return '<a class="primary" id="profileEntry" href="./profiles/index.html">'+esc(tr("Créer un compte / Se connecter"))+'</a>';
}""")
s=once(s,'</script><style>',"""</script><style>#profileEntry{display:block;white-space:normal;padding:12px 14px;border-radius:12px;text-align:center;background:#80dbc8;color:#092735;font-weight:700;text-decoration:none;overflow-wrap:anywhere}""")
s=once(s,"'+(profileEntry?profileLink():'')+'<button id=\"setupRestart", "'+'<button id=\"setupRestart")
s=once(s,"return appearanceSettingsPanel()+navShortcutSettings()", "return (profileEntry?profileLink():'')+appearanceSettingsPanel()+navShortcutSettings()")
assert len(old)==len(scripts(s))==2
for before,after in zip(old,scripts(s)):
    s=once(s,pin(before.encode()),pin(after.encode()))
p.write_text(s)
sw=r/'sw.js'
s=once(sw.read_text(),'RELEASE = "1.16.13"','RELEASE = "1.16.14"').replace('accounts4','accounts8')
assert sha(r/'inventory.js')==sha(root/'inventory.js')==sha(base/'runtime/inventory.js')
assert sha(r/'section-guides.js')==sha(root/'section-guides.js')==sha(base/'runtime/section-guides.js')
files=sorted(p for p in r.rglob('*') if p.is_file())
assert len(files)==34 and sum(p.is_symlink() for p in r.rglob('*'))==0
for f in files:
    other=base/f.relative_to(out)
    if sha(f)!=sha(other):
        s=once(s,pin(other.read_bytes()),pin(f.read_bytes()))
stamp=hashlib.sha256(s.encode()).hexdigest()[:20]
sw.write_text(once(s,d['cache'],stamp))
m=out/'runtime.sha256'
m.write_text(''.join(f'{sha(p)}  ./{p.relative_to(r)}\n' for p in files))
wf=out/'.github/workflows/pages.yml'
assert sha(wf)==d['workflow_sha256']
w=once(wf.read_text(),d['commit'],src)
w=once(w,d['manifest_sha256'],sha(m))
w=once(once(w,'.signup == false','.signup == true'),'"owner-pilot"','"standard"')
wf.write_text(w)
d.update(commit=src,cache=stamp,manifest_sha256=sha(m),workflow_sha256=sha(wf),rollback=rollback,accounts='standard',signup=True)
meta.write_text(json.dumps(d,indent=2)+'\n')
(out/'README.md').write_text((prior/'README.md').read_text().replace('V1.16.13','V1.16.14'))
print(src,stamp,sha(m),sha(wf))
