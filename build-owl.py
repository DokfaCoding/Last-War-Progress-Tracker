"""Build only from the pristine dedicated V1.16.14 distribution and guide mascot source commit."""
import base64,hashlib,json,re,shutil,subprocess,sys
from pathlib import Path
root=Path(__file__).resolve().parent
def git(p,*args):return subprocess.check_output(['git','-C',p,*args]).decode()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def once(s,a,b):
 assert s.count(a)==1,a[:55]
 return s.replace(a,b)
base,out=map(Path,sys.argv[1:])
rollback='e75d5661379b28a3c29f7caaf36f6cb821250b10'
assert not sys.flags.optimize and git(base,'rev-parse','HEAD').strip()==rollback and not git(base,'status','--porcelain')
assert sha(base/'runtime.sha256')=='53979823cd151bc08f56d16c643413b1694b7d2478b346143099c3040beee093'
subprocess.run(['sha256sum','--quiet','-c','../runtime.sha256'],cwd=base/'runtime',check=True)
src=git(root,'rev-parse','HEAD').strip()
assert not git(root,'status','--porcelain')
shutil.copytree(base,out,ignore=shutil.ignore_patterns('.git'))
meta=out/'provenance.json'
d=json.loads(meta.read_text())
assert d['commit']==git(root,'rev-parse','HEAD^').strip() and not d['signup']
r=out/'runtime'
p=r/'index.html'
html=once(p.read_text(),'V1.16.14','V1.16.15')
scripts=lambda h:re.findall('<script>(.*?)</script>',h,re.S)
before=scripts(html)
# Supplied transparent PNG SHA256 7a9936dd709663ba3cfe7fc2b3e519899f865d9042f192b3f7cea9e35a7bf21e.
# Cells cropped independently at 627px, resized to 144, padded to 150, WebP quality 91.
atlas=root/'dokfa-poses.webp'
assert sha(atlas)=='644fa75f4f1096bc137433821592741252936f132cc7a533526e9757a661e813'
sprite='url(data:image/webp;base64,'+base64.b64encode(atlas.read_bytes()).decode()+')'
def bump(s):return once(s,'section-guides.js?v=1.16.13','section-guides.js?v=1.16.15')
guide=r/'section-guides.js'
js=once(guide.read_text(),'#taskHelp .top img{width:44px;height:44px;border-radius:50%}',
        ':root{--guide-art:'+sprite+'} #taskHelp .owl{flex:none;width:64px;height:64px;background:var(--guide-art) no-repeat;background-size:200% 200%}')
js=once(js,'    modal.innerHTML=',"""    const pose=id==='spend'?'100% 100%':
      ['history','report','wall','inventory','gear','heroes','drone'].includes(id)?'0 100%':
      ['dashboard','squads','rules'].includes(id)?'0 0':'100% 0';
    modal.innerHTML=""")
js=once(js,'<img alt="" src="app-icon-192.png?v=1.16.11">',
        """<span class="owl" aria-hidden="true" style="background-position:'+pose+'"></span>""")
guide.write_text(js)
html=bump(html)
html=once(html,'dialog img{width:40px;height:40px;border-radius:50%}',
          'dialog .owl{flex:none;width:60px;height:60px;background:var(--guide-art) no-repeat 100% 0;background-size:200% 200%}')
html=once(html,'<img src="app-icon-192.png?v=1.16.11" alt=""><h2 id="how">',
          '<span aria-hidden="true" class="owl"></span><h2 id="how">')
links=html.split('</header>',1)[1].split('<main>',1)[0]
assert links.count('href="/privacy.html#')==6 and links.startswith('<a class="privacyLink')
html=once(html,'</header>'+links+'<main>','</header><main>')
html=once(html,'</button></div></footer></main>','</button>'+links+'</div></footer></main>')
marker="""+t("Gestion des données")+'</h2>"""
html=once(html,marker,marker+links)
html=once(html,'.privacyLink{display:none;',"""
.creator-credit .privacyLink,.creator-credit .contact-footer{font-size:13px;min-height:44px;padding:12px 6px;color:var(--ui-text);background:transparent;text-decoration:underline;text-underline-offset:3px}
.settings-compact .privacyLink{min-height:44px;text-align:left;border-radius:9px;margin:8px 0}
.privacyLink{display:none;""")
after=scripts(html)
assert len(before)==len(after)==2
def digest(s):return 'sha256-'+base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()
for x,y in zip(before,after):
 if x!=y:html=once(html,digest(x),digest(y))
p.write_text(html)
sw=r/'sw.js'
s=once(bump(sw.read_text()),'RELEASE = "1.16.14"','RELEASE = "1.16.15"')
def pin(p):
 return 'sha256-'+base64.b64encode(hashlib.sha256(p.read_bytes()).digest()).decode()
for name in ['index.html','section-guides.js']:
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
