"""Build only from the pristine dedicated V1.16.16 distribution and wall power source commit."""
import base64,hashlib,json,re,shutil,subprocess,sys
from pathlib import Path
root=Path(__file__).resolve().parent
def git(p,*args):return subprocess.check_output(['git','-C',p,*args]).decode()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def once(s,a,b):
 assert s.count(a)==1,a[:55]
 return s.replace(a,b)
base,out=map(Path,sys.argv[1:])
rollback='6c3f5acc3e5549409117584edee3989cb2846b67'
assert not sys.flags.optimize and git(base,'rev-parse','HEAD').strip()==rollback and not git(base,'status','--porcelain')
assert sha(base/'runtime.sha256')=='1c4405495366e3014c98e553dd221a4b4f7b97d6b2b1ca12bb78cf62916dfae4'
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
def digest(h):
    block,=[s for s in re.findall('<script>(.*?)</script>',h,re.S) if 'async function powerExtractWall(' in s]
    return 'sha256-'+base64.b64encode(hashlib.sha256(block.encode()).digest()).decode()
old=digest(html)
start='async function powerExtractWall('
html=once(html,start,(root/'wall-power-read.js').read_text()+start)
loop,=[l for l in html.splitlines() if 'const q=regions[i],crop=brCrop(c,' in l and 'powerNumber(result.data.text.trim())' in l]
html=once(html,loop,"""  for(let i=0;i<regions.length;i++){
    if(cancelled())break;
    try{out.rows[i].value=await readWallPower(worker,c,regions[i],cancelled)}catch{}
  }""")
html=once(html,'V1.16.16','V1.16.17')
p.write_text(once(html,old,digest(html)))
sw=r/'sw.js'
s=once(sw.read_text(),'RELEASE = "1.16.16"','RELEASE = "1.16.17"')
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
