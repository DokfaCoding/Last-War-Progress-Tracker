"""Build the OFF candidate only, never a deployable workflow or credentials."""
import base64, hashlib, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[2]
origin = 'https://dokfa-tracker.github.io'
out = Path(sys.argv[1]).resolve()
if out.exists() or sys.flags.optimize:
    raise SystemExit('Use a fresh output directory and enable assertions')
with tempfile.TemporaryDirectory() as tmp:
    guest = Path(tmp)/'guest'
    subprocess.run([sys.executable,'-IB','ops/isolated/build.py',str(guest)],cwd=root,check=True)
    proof = json.loads((guest/'provenance.json').read_text())
    r = out/'runtime'
    shutil.copytree(guest/'runtime',r)
    full = Path(tmp)/'verified'
    subprocess.run([sys.executable,'-IB','ops/verify.py',str(full)],cwd=root,check=True)
    shutil.copytree(full/'profiles',r/'profiles')
    original = (full/'index.html').read_text()
    offline = (full/'offline.js').read_text()
    sw = (full/'sw.js').read_text()

cfg = r/'profiles/config.js'
s = cfg.read_text().split('  const input = window.trackerTestConfig;')[0]
s = s.replace('https://dokfacoding.github.io',origin).replace('/Last-War-Progress-Tracker/','/')
assert "enabled:false, signup:false, google:false, publishableKey:''" in s
cfg.write_text(s+'})();\n')

# Boot only when the immutable config authorizes the exact top-level document.
panel = r/'profiles/index.html'
h = panel.read_text().replace("frame-src 'self'; worker-src 'self'; script-src 'self';",
    f"frame-src {origin}/index.html; worker-src 'none'; script-src {origin}/profiles/;")
h = h.replace('connect-src http://127.0.0.1:54321 ', 'connect-src ')
panel.write_text(h.replace('<script type="module" src="./app.mjs"></script>', ''))
cfg.write_text(cfg.read_text()+"""
if (self === top && ['/profiles/','/profiles/index.html'].includes(location.pathname)) {
  if (window.trackerProfiles?.pages) import('./app.mjs');
  else if(location.search || location.hash) history.replaceState(null,'',location.pathname);
}
""")
# config.js in the shell runs before DOM construction, never boot a module there.
p = r/'index.html'
h = p.read_text()
start = original.index('<script src="profiles/config.js?')
bridge = original[original.index('const profileEntry='):original.index('/* Appearance is independent')]
guard = f"""if(location.origin!=="{origin}" || !['/','/index.html'].includes(location.pathname) ||
  (self!==top && !(location.pathname==='/index.html' && parent===top &&
    parent.trackerProfiles?.pages && parent.labStore &&
    parent.document.querySelector('#mount iframe')?.contentWindow===self)))
  throw Error("Unexpected context");
"""
guest_guard = f'if(location.origin!=="{origin}" || self!==top) throw Error("Unexpected origin");\n'
assert h.count(guest_guard)==2
h = h.replace(guest_guard,guard).replace('const profileHost=false,profileEntry=false;',
    'const profileHost=true;\n'+bridge)
h = h.replace('<script>',original[start:original.index('<script>',start)]+'<script>',1)
scripts = re.findall('<script>(.*?)</script>',h,re.S)
assert len(scripts)==2
hashes = ' '.join("'sha256-"+base64.b64encode(hashlib.sha256(js.encode()).digest()).decode()+"'" for js in scripts)
h,n = re.subn(r"'sha256-[^']+' 'sha256-[^']+';",hashes+';',h,count=1)
assert n==1
p.write_text(h)
(r/'offline.js').write_text('if(self===top){\n'+offline+'\n}\n')
# Cache only static assets. Never put OAuth queries or API responses in Cache Storage.
s = sw[:sw.index('const profiles =')]+f'if(SCOPE!=="{origin}/") throw Error("Unexpected scope");\n'+sw[sw.index('const absolute ='):]
s = s.replace('if (profiles) REQUIRED.push','REQUIRED.push')
assets = sorted(p for p in r.rglob('*') if p.is_file() and p!=r/'sw.js')
stamp = hashlib.sha256(s.encode()+b''.join(hashlib.sha256(p.read_bytes()).digest() for p in assets)).hexdigest()[:20]
(r/'sw.js').write_text(s.replace('const absolute =',f'const CACHE=PREFIX+"profiles-off-{stamp}:"+RELEASE;\nconst absolute ='))
files = sorted(assets+[r/'sw.js'])
assert len(files)==33
for p in files:
    b=p.read_bytes()
    assert not any(x in b for x in (b'dokfacoding.github.io',b'127.0.0.1:',b'ocr_contributions',b'ocr_learned_model',b'service_role',b'fodssummntnwnjiubteo')),p
    assert not re.search(rb'sb_publishable_[A-Za-z0-9_-]{16,}',b),p
m=out/'runtime.sha256'
m.write_text(''.join(f'{hashlib.sha256(p.read_bytes()).hexdigest()}  ./{p.relative_to(r)}\n' for p in files))
proof.pop('workflow_sha256')
proof.update(cache=stamp,accounts=False,manifest_sha256=hashlib.sha256(m.read_bytes()).hexdigest())
(out/'provenance.json').write_text(json.dumps(proof,indent=2)+'\n')
