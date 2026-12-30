"""Build only from the pristine dedicated V1.16.17 distribution and history source commit."""
import base64,hashlib,json,re,shutil,subprocess,sys
from pathlib import Path
root=Path(__file__).resolve().parent
def git(p,*args):return subprocess.check_output(['git','-C',p,*args]).decode()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def once(s,a,b):
 assert s.count(a)==1,a[:55]
 return s.replace(a,b)
base,out=map(Path,sys.argv[1:])
rollback='9f908d8281078ac04e4d7394b10b4c025c966f7e'
assert not sys.flags.optimize and git(base,'rev-parse','HEAD').strip()==rollback and not git(base,'status','--porcelain')
assert sha(base/'runtime.sha256')=='efb77d5aa90536e097d50abb2add6619524d54b56c1350be7f804852e83cf925'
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
# transforms
html=once(html,'function powerStart(',(root/'history-fields.js').read_text()+'function powerStart(')
html=once(html,"'+(d.initial.length?\"disabled\":\"\")+'",'')
html=once(html,'const next=powerApplyPlan(old,{date:d.date,values}', 'const next=powerApplyPlan(basis,{date:d.date,values}')
html=once(html,' if(old.some(r=>r.date===d.date&&values',"""
 const from=d.initial[0]?.date,moving=from&&from!==d.date;
 if(moving&&old.some(r=>r.date===d.date)){
   powerMessage="occupied";render();
   const field=document.getElementById("powerDate");
   field.setAttribute("aria-invalid","true");
   field.setAttribute("aria-describedby","powerAlert");
   field.focus();return false;
 }
 // Move all teams together before applying edits, keeping source and blank optional values.
 const basis=moving?old.map(r=>r.date===from?{...r,date:d.date}:r):old;
 if(old.some(r=>r.date===d.date&&values""")
html=once(html,'powerMessage?\'<p role="status">\'+t(powerMessage)', 'powerMessage?\'<p role="status" id="powerAlert">\'+(powerMessage==="occupied"?esc(occupiedReading()):t(powerMessage))')
html=once(html,'else if(el.id==="powerDate")powerDraft.date=el.value','else if(el.id==="powerDate"){powerDraft.date=el.value;powerMessage="";el.removeAttribute("aria-invalid");el.removeAttribute("aria-describedby");document.getElementById("powerAlert")?.remove()}')
html=once(html,'setupView();guestSetup?.notice()', 'setupView();formatQuantities($("#view"));guestSetup?.notice()')
html=once(html,'sourcesView():rules();if(tab', 'sourcesView():rules();formatQuantities($("#view"));if(tab')
html=once(html,'function vsCalcRefresh(){','function vsCalcRefresh(){formatQuantities(document.getElementById("vsCalcDetails")||$("#view"));')
html=once(html,'input.value=x.raw;invUpdateField(input)','input.value=x.raw;showQuantity(input);invUpdateField(input)')
html=once(html,'r.raw=el.value;r.conflict','r.raw=readQuantity(el);r.conflict')
html=once(html,'parseMonthlyEstimate(t.value):t.value===""?null:Number(t.value)','parseMonthlyEstimate(readQuantity(t)):t.value===""?null:integerField(t)')
html=once(html,'Number($("#budget").value)','integerField($("#budget"))')
html=once(html,'resourceDraft??={};const value=e.target.value','resourceDraft??={};const value=readQuantity(e.target)')
html=once(html,'const n=Number(value);resourceDraft','const n=integerField(e.target);resourceDraft')
html=once(html,'const total=form.querySelector(\'[data-month-total="\'+k+\'"]\').value,bonus=form.querySelector(\'[data-month-bonus="\'+k+\'"]\').value','const total=readQuantity(form.querySelector(\'[data-month-total="\'+k+\'"]\')),bonus=readQuantity(form.querySelector(\'[data-month-bonus="\'+k+\'"]\'))')
def edit(marker,a,b):
 global html
 line,=[l for l in html.splitlines() if marker in l and a in l]
 html=once(html,line,once(line,a,b))
for key in ['vsCalcAlready','id==="vsCalcGoal"','vsPointsForm']:
 edit(key,'Number(el.value)','integerField(el)')
edit('dataset?.vsChestOpen','Number(e.target.value)','integerField(e.target)')
for key in ['powerDraft.values[Number(el.dataset.powerValue)]','powerDraft.rows[Number(el.dataset.powerOcr)].value','d.values[Number(el.dataset.wallPowerValue)]']:
 assert html.count(key+'=el.value') in (1,2)
 html=html.replace(key+'=el.value',key+'=readQuantity(el)')
html=once(html,'.power-grid.power-four{','@media(max-width:420px){.power-form .power-ocr-row{grid-template-columns:minmax(0,1fr) 76px}.power-form .power-ocr-row img{grid-column:1/-1;max-height:42px;object-fit:contain}.power-form .power-grid.power-four,.wall-power-review .power-grid.power-four{grid-template-columns:1fr}}.power-grid.power-four{')
html=once(html,'V1.16.17','V1.16.18')
p.write_text(once(html,old,digest(html)))
sw=r/'sw.js'
s=once(sw.read_text(),'RELEASE = "1.16.17"','RELEASE = "1.16.18"')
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
