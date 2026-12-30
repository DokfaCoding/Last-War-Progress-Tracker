"""Build only from the pristine dedicated V1.16.19 distribution and guide source commit."""
import base64,hashlib,json,re,shutil,subprocess,sys
from pathlib import Path
root=Path(__file__).resolve().parent
def git(p,*args):return subprocess.check_output(['git','-C',p,*args]).decode()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def once(s,a,b):
 assert s.count(a)==1,a[:55]
 return s.replace(a,b)
base,out=map(Path,sys.argv[1:])
rollback='fb324f4462e5d3b3c1062408fe87d00090288d20'
assert not sys.flags.optimize and git(base,'rev-parse','HEAD').strip()==rollback and not git(base,'status','--porcelain')
assert sha(base/'runtime.sha256')=='81badf2f21ebfede78373e5894a110caa88cc91f3ef4b0da2a5a7e8a6b3669c8'
subprocess.run(['sha256sum','--quiet','-c','../runtime.sha256'],cwd=base/'runtime',check=True)
src=git(root,'rev-parse','HEAD').strip()
assert not git(root,'status','--porcelain')
shutil.copytree(base,out,ignore=shutil.ignore_patterns('.git'))
meta=out/'provenance.json'
d=json.loads(meta.read_text())
assert d['commit']=='3d10e096b31834fd0f12bb497ba4fd8d3441454d' and not d['signup']

r=out/'runtime'
p=r/'index.html'
html=p.read_text()
from whole_xp import whole
scripts=lambda h:re.findall('<script>(.*?)</script>',h,re.S)
before=scripts(html)
def bump(text):
 for f,v in [('section-guides','15'),('inventory','12'),('i18n','2')]:
    text=once(text,f+'.js?v=1.16.'+v,f+'.js?v=1.16.20')
 return text
files=['section-guides.js','inventory.js','i18n.js']
for name in files:shutil.copyfile(root/name,r/name)
html=bump(whole(html))
html=once(html,'V1.16.19','V1.16.20')
html=once(html,'function openImportExample(key,button){const x=importExampleFiles[key];if(!Object.hasOwn(importExampleFiles,key))return;','function openImportExample(key,button,caption){const x=Object.hasOwn(importExampleFiles,key)?importExampleFiles[key]:{label:caption,path:guideImage(key)};if(!x.path||!x.label)return;')
# Calendar has a shadow root. Keep its own focus handling, share the native zoom dialog.
for i,(key,label) in enumerate(zip(['season','reset','week'],['first','second','third']),1):
 old,=[line.strip() for line in html.splitlines() if '<li><div class="sample"' in line and f'<b>{i}</b>' in line]
 button=f"""<button type="button" class="sample" data-shot="{key}" aria-haspopup="dialog" aria-label="${{esc(tr('Appuie pour agrandir'))}} · {i}"><b>{i}</b><img style="display:block;width:100%;height:auto" alt="" src="${{guideImage('{key}')}}">＋</button>"""
 html=once(html,old,'<li>'+button+"${l('"+label+"')}</li>")
html=once(html,"q('#help').onclick=", """for(const btn of dialog.querySelectorAll('[data-shot]'))btn.onclick=()=>openImportExample(btn.dataset.shot,btn,l('title'));
      q('#help').onclick=""")
hashjs=lambda b:'sha256-'+base64.b64encode(hashlib.sha256(b.encode()).digest()).decode()
for a,b in zip(before,scripts(html),strict=True):
 if a!=b: html=once(html,hashjs(a),hashjs(b))
p.write_text(html)
sw=r/'sw.js'
s=bump(once(sw.read_text(),'RELEASE = "1.16.19"','RELEASE = "1.16.20"'))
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
