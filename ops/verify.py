"""Local build or GitHub runner, no credentials or deployment API needed."""
from pathlib import Path
import base64, hashlib, json, re, shutil, subprocess, sys

ops = Path(__file__).resolve().parent
root = ops.parent
target = Path(sys.argv[1]).resolve()
release = (ops / 'release').read_text().strip()
if release not in {'current', 'rollback'} or target.exists():
    raise SystemExit('Expected reviewed release and nonexistent output directory')
files = {}
for line in (ops / (release + '.sha256')).read_text().splitlines():
    digest, name = line.split('  ')
    if (not re.fullmatch('[0-9a-f]{64}', digest) or name in files or
            not re.fullmatch(r'[A-Za-z0-9_-][A-Za-z0-9_./-]*', name)
            or any(segment.startswith('.') for segment in name.split('/'))
            or Path(name).as_posix() != name):
        raise SystemExit('Invalid manifest entry')
    files[name] = digest

if release == 'current':
    subprocess.run([sys.executable, '-I', str(root/'package_pages.py'), str(target)], check=True)
else:
    previous = root/'previous-runtime'
    for name in files:
        src = previous/name
        if not src.is_file() or src.resolve() != src:
            raise SystemExit('Missing or indirect rollback file')
        (target/name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, target/name)

actual = {}
for path in target.rglob('*'):
    if path.is_symlink() or path.stat().st_dev != target.stat().st_dev:
        raise SystemExit('Unexpected link or mount')
    if path.is_dir():
        continue
    if not path.is_file() or path.stat().st_nlink != 1:
        raise SystemExit('Unexpected file type')
    actual[path.relative_to(target).as_posix()] = hashlib.sha256(path.read_bytes()).hexdigest()
if actual != files:
    raise SystemExit('Runtime differs from reviewed manifest')
manifest = json.loads((target/'manifest.webmanifest').read_text())
if any(manifest[k] != './' for k in ('scope','id','start_url')):
    raise SystemExit('Unexpected PWA identity')
for icon in manifest['icons']:
    if icon['src'].split('?')[0] not in files:
        raise SystemExit('Missing icon')
for name in files:
    if name.endswith('.html'):
        for src in re.findall(r'<script[^>]+src="([^"]+)"', (target/name).read_text()):
            if name=='profiles/index.html' and src=='../offline.js?v=1.16.5' and 'offline.js' in files:
                continue
            if (Path(name).parent/src.split('?')[0]).as_posix() not in files:
                raise SystemExit('Unexpected script route')
sw = (target/'sw.js').read_text()
if 'self.registration.scope' not in sw:
    raise SystemExit('Invalid service worker scope')
if 'heroes/index.html' in files:
    version = 'rain-vs-app-v2' if release == 'current' else 'rain-vs-app-v1'
    if version not in sw:
        raise SystemExit('Incorrect Rain cache')
    if release == 'current':
        legacy = (target/'heroes/index.html').read_text()
        if '/Last-War-Progress-Tracker/assets/ocr/5.1.1/' not in legacy:
            raise SystemExit('Legacy OCR path changed')
        for src in (legacy, (target/'heroes/wall-scan.js').read_text()):
            if 'sha256-qOKZGNCYsrBuEBK9rv+0rsBEXF1WVHCQI+C9H0QqgOg=' not in src:
                raise SystemExit('Legacy OCR integrity mismatch')
else:
    version = '1.16.5' if release == 'current' else '1.16.4'
    if f'RELEASE = "{version}"' not in sw or 'V'+version+'</small>' not in (target/'index.html').read_text():
        raise SystemExit('Tracker version mismatch')
    if release == 'current' and "enabled:false, signup:false, google:false, publishableKey:''" not in (target/'profiles/config.js').read_text():
        raise SystemExit('Accounts must remain disabled')
    sri = re.findall(r'"(assets/ocr/[^"]+)": "sha256-([^"]+)"',sw)
    if len(set(name for name,_ in sri)) != 6:
        raise SystemExit('Missing OCR assets')
    for name,digest in sri:
        if base64.b64decode(digest,validate=True).hex() != files[name]:
            raise SystemExit('Invalid OCR integrity')
    resources = sw.split('const REQUIRED = [',1)[1].split('const requiredUrls',1)[0]
    for name in re.findall(r'"([^"]+)"',resources):
        if name.split('?')[0] not in files:
            raise SystemExit('Incomplete worker cache')
print(version, release, len(files), 'verified files')
