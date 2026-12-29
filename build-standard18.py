"""Compose approved closed baseline and reviewed PR21 assets without deploying."""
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
rollback='9f908d8281078ac04e4d7394b10b4c025c966f7e'
def verify(d,commit,digest):
    assert not sys.flags.optimize and not git(d,'status','--porcelain')
    assert git(d,'rev-parse','HEAD')==commit and sha(d/'runtime.sha256')==digest
    subprocess.run(['sha256sum','--quiet','-c','../runtime.sha256'],cwd=d/'runtime',check=True)
verify(base,rollback,'efb77d5aa90536e097d50abb2add6619524d54b56c1350be7f804852e83cf925')
verify(prior,'cc5e9a69d9276882c42aec656cc813619fba36e1','b17954b41f29d89c5587dbdbc82c330e039d0a3bb9c16fbb1c5b9420ec1a564d')
assert not git(root,'status','--porcelain')
src=git(root,'rev-parse','HEAD')
shutil.copytree(base,out,ignore=shutil.ignore_patterns('.git'))
r=out/'runtime'
meta=out/'provenance.json'
d=json.loads(meta.read_text())
assert d['commit']==git(root,'rev-parse','HEAD^') and not d['signup']
for name in ['profiles/config.js','profiles/index.html','profiles/app.mjs','privacy.html']:
    h=(prior/'runtime'/name).read_text().replace('accounts10','accounts11')
    if name=='profiles/index.html':
        h=once(h,'V1.16.17','V1.16.18')
    (r/name).write_text(h)
p=r/'index.html'
s=p.read_text()
scripts=lambda h:re.findall('<script>(.*?)</script>',h,re.S)
old=scripts(s)
s=once(s,'V1.16.17','V1.16.18')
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
s=once(sw.read_text(),'RELEASE = "1.16.17"','RELEASE = "1.16.18"').replace('accounts4','accounts11')
assert sha(r/'inventory.js')==sha(root/'inventory.js')==sha(base/'runtime/inventory.js')
assert sha(r/'section-guides.js')==sha(base/'runtime/section-guides.js')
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
(out/'README.md').write_text((prior/'README.md').read_text().replace('V1.16.17','V1.16.18'))
print(src,stamp,sha(m),sha(wf))
