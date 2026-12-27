"""Produce a fresh, guest-only distribution from a clean canonical checkout."""
from pathlib import Path
import hashlib,base64,json,shutil,subprocess,sys,re
root=Path(__file__).resolve().parents[2]
origin='https://dokfa-tracker.github.io'
repo='Dokfa-Tracker/dokfa-tracker.github.io'
source='DokfaCoding/Last-War-Progress-Tracker'
def git(*args):
    return subprocess.check_output(['git',*args],cwd=root,text=True).strip()
def check(ok):
    if not ok: raise SystemExit('Review source or release drift')
def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
def splice(s,a,b,value):
    return s[:s.index(a)]+value+s[s.index(b,s.index(a)):]
out=Path(sys.argv[1]).resolve()
check(not out.exists() and not git('status','--porcelain') and (root/'ops/release').read_text().strip()=='current')
r=out/'runtime'
out.mkdir()
subprocess.run([sys.executable,'-I','ops/verify.py',str(r)],cwd=root,check=True)
shutil.rmtree(r/'profiles')
guard=f'if(location.origin!=="{origin}" || self!==top) throw Error("Unexpected origin");\n'
h=(r/'index.html').read_text()
h=splice(h,'<script src="profiles/config.js?', '/* Appearance is independent','<script>\nconst profileHost=false,profileEntry=false;\n')
# No hosted model, collection key or contribution controls in this guest snapshot.
h=splice(h,'const ocrCollectionURL=', 'const feedbackFields=', 'async function loadOCRModel(){return []}\n')
h=splice(h,'async function loadOCRModel(){const ctrl=', 'function buildOCRFeedback','')
h=splice(h,'function buildOCRFeedback','document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.id==="ocrRetry"', 'function feedbackPanel(){return ""}\nfunction drawOCRUploadNotice(){}\n')
h=re.sub(r'^document.addEventListener.*?if\(b.id==="ocrRetry".*$', '',h,flags=re.M)
h=h.replace('wallContribute?buildOCRFeedback(wallResult):null','null').replace('if(contribution)void submitOCRFeedback(contribution);','')
h=re.sub(r' https://[^ "]+\.supabase\.co/rest/v1/ocr_contributions','',h)
h=h.replace('<script>','<script>\n'+guard).replace("script-src 'self' ",f"script-src {origin} ")
scripts=re.findall('<script>(.*?)</script>',h,re.S)
check(len(scripts)==2)
hashes=' '.join("'sha256-"+base64.b64encode(hashlib.sha256(js.encode()).digest()).decode()+"'" for js in scripts)
h,n=re.subn(r"'sha256-[^']+' 'sha256-[^']+';",hashes+';',h,count=1)
check(n==1)
(r/'index.html').write_text(h)
p=r/'offline.js'
p.write_text(splice(p.read_text(),'  if (self === top','  let registration =',guard))
p=r/'sw.js'
s=splice(p.read_text(),'const profiles =','const absolute =',f'if(SCOPE!=="{origin}/") throw Error("Unexpected scope");\n')
s=splice(s,'if (profiles) REQUIRED','const requiredUrls','').replace('"profiles/config.js?v=1.16.5", ','')
stamp=hashlib.sha256((h+s+(r/'offline.js').read_text()).encode()).hexdigest()[:16]
p.write_text(s.replace('const absolute =',f'const CACHE=PREFIX+"guest-{stamp}:"+RELEASE;\nconst absolute ='))
check(all(json.loads((r/'manifest.webmanifest').read_text())[k]=='./' for k in ['id','scope','start_url']))
files=sorted(p for p in r.rglob('*') if p.is_file())
check(len(files)==29)
for p in files:
    for bad in [b'supabase.co',b'sb_publishable_',b'service_role',b'dokfacoding.github.io',b'profiles/',b'127.0.0.1:4173',b'/auth/v1/']:
        if bad in p.read_bytes(): raise ValueError((p.name,bad))
m=out/'runtime.sha256'
m.write_text(''.join(f'{sha(p)}  ./{p.relative_to(r)}\n' for p in files))
w=(root/'.github/workflows/filtered-pages.yml').read_text()
check(w==(root/'ops/filtered-pages.yml.example').read_text())
w=w[w.index('name: Filtered Pages'):].replace('  push:\n    branches: [main]','  workflow_dispatch:').replace(source,repo)
w=w.replace("github.event_name == 'push'", "github.event_name == 'workflow_dispatch'").replace("!github.event.repository.private &&\n      !github.event.deleted && vars.FILTERED_PAGES == 'approved'", "github.event.repository.private == false &&\n      vars.APPROVED_RELEASE_SHA == github.sha")
check(w.count('vars.APPROVED_RELEASE_SHA == github.sha')==2)
w=splice(w,'      - name: Select reviewed release','      - uses: actions/upload-pages-artifact',"""      - name: Verify reviewed inventory
        run: |
          set -euo pipefail
          test -d runtime && test ! -L runtime
          test -z "$(find runtime ! -type d ! -type f -print -quit)"
          test -z "$(find runtime -type f -links +1 -print -quit)"
          test "$(wc -l <runtime.sha256)" = 29
          test "$(sha256sum runtime.sha256 | cut -d' ' -f1)" = "$(jq -r .manifest_sha256 provenance.json)"
          cd runtime
          LC_ALL=C find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum | diff -u ../runtime.sha256 -
""").replace('${{ runner.temp }}/filtered-site','runtime')
wf=out/'.github/workflows/pages.yml'
wf.parent.mkdir(parents=True)
wf.write_text(w)
(out/'provenance.json').write_text(json.dumps(dict(source=source,commit=git('rev-parse','HEAD'),origin=origin,repository=repo,cache=stamp,manifest_sha256=sha(m),workflow_sha256=sha(wf)),indent=2)+'\n')
shutil.copyfile(root/'ops/isolated/transfer.md',out/'README.md')
