"""Construct only a temporary local test build. No production files are edited."""
from pathlib import Path
import json, re, shutil

def build(folder):
    here=Path(__file__).resolve().parent
    root=here.parents[1]
    shutil.copytree(here/'lab', folder/'lab')
    shutil.copyfile(here/'engine.mjs',folder/'engine.mjs')
    tracker=folder/'lab/tracker'
    tracker.mkdir()
    page=(root/'index.html').read_text()
    page=re.sub(r'<link [^>]*>|<script src="offline.js[^"]*"></script>', '',page)
    page=re.sub(r'const ocrCollectionURL="[^"]+",ocrCollectionKey="[^"]+";', 'const ocrCollectionURL="",ocrCollectionKey="";', page)
    # Profile and device preferences live in an isolated edit buffer in the parent.
    head="""<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'">
    <script>const labStore=parent.labStore;if(!labStore)throw Error("isolated frame only")</script>"""
    page=page.replace('<head>','<head>'+head).replace('localStorage','labStore')
    page=page.replace('</body>',"""<script>
    window.labLoaded=hadSavedState;
    window.labIds=()=>Object.keys(catalog);
    window.labSnapshot=()=>JSON.parse(JSON.stringify(state));
    window.labPack=value=>validatePack(value);
    </script></body>""")
    (tracker/'index.html').write_text(page)
    assets=['./','app.mjs','../engine.mjs','tracker/index.html']
    for src in re.findall(r'<script src="([a-z0-9-]+[.]js[?][^"]+)"></script>',page):
        name=src.split('?')[0]
        (tracker/name).write_text((root/name).read_text().replace('localStorage','labStore'))
        assets.append('tracker/'+src)
    assert len(assets)==14
    (folder/'lab/cache.js').write_text('const files='+json.dumps(assets)+';\n'+(here/'cache-worker.js').read_text())
