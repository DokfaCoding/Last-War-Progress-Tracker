/* Experimental local reader for defensive-wall screenshots, calibrated on the supplied game layout. */
const WallScan=(()=>{
const WIDTH=567,XS=[23,121,218,316,414],W=12,H=10,N=W*H;
function canvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
function load(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})}
function rgb(c){return c.getContext("2d",{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data}
function sample(c,x,y,w,h,ow,oh){const d=canvas(ow,oh);d.getContext("2d").drawImage(c,x,y,w,h,0,0,ow,oh);return d}
function gray(c){const a=rgb(c),v=new Float32Array(c.width*c.height);for(let n=0;n<v.length;n++)v[n]=.299*a[n*4]+.587*a[n*4+1]+.114*a[n*4+2];return v}
function detectRows(c){
 const p=rgb(c),w=c.width,h=c.height,rows=[],candidates=[];
 function edge(x,y){const a=(y*w+x)*4,b=((y-4)*w+x)*4;return p[a]+p[a+1]+p[a+2]<420&&p[b]>175&&p[b+1]>150&&p[b+2]>135&&p[b]-p[b+1]<45&&p[b+1]-p[b+2]<35&&p[b+1]-p[b]<10}
 for(let y=10;y<h-85;y++){let score=0;for(let x=0;x<w;x++)if(edge(x,y))score++;if(score>300)candidates.push({y,score})}
 const groups=[];for(const v of candidates){const last=groups[groups.length-1];if(last&&v.y-last[last.length-1].y<=8)last.push(v);else groups.push([v])}
 for(const g of groups){const y=g.reduce((a,b)=>a.score>=b.score?a:b).y;const bits=Array.from({length:w},(_,x)=>[-1,0,1].some(d=>edge(x,y+d)));for(let x=1;x<w-1;x++)if(!bits[x]&&bits[x-1]){let e=x;while(e<w&&!bits[e]&&e-x<=4)e++;if(e<w&&bits[e]&&e-x<=4)for(let k=x;k<e;k++)bits[k]=true}
 const boxes=[],runs=[];for(let x=0;x<w;){if(!bits[x]){x++;continue}let e=x+1;while(e<w&&bits[e])e++;if(e-x>=25)runs.push({x,y,w:e-x});if(e-x>=60&&e-x<=112)boxes.push({x,y,w:e-x});x=e}
 if((boxes.length===5||boxes.length===6)&&boxes.every((b,i)=>!i||Math.abs(b.w-boxes[0].w)<10&&Math.abs((b.x-boxes[i-1].x)-(boxes[1].x-boxes[0].x))<12)){const spacing=boxes[1].x-boxes[0].x,last=boxes[boxes.length-1];boxes.partialNext=runs.find(b=>b.w<60&&Math.abs(b.x-last.x-spacing)<12)||null;rows.push(boxes)}
 }return rows.slice(0,4)
}
function normalize(v){let mean=0;for(const x of v)mean+=x;mean/=v.length;let power=0;for(let j=0;j<v.length;j++){v[j]-=mean;power+=v[j]*v[j]}const n=Math.sqrt(power)||1;for(let j=0;j<v.length;j++)v[j]/=n;return v}
async function templates(pack){const items=[];for(const [kind,group] of [["base",pack.portraits],...Object.entries(pack.variants||{})])for(const [id,url] of Object.entries(group)){try{const img=await load(url);const scales=[];for(const size of [14,16,18,20,22,24,27,30,34,38]){const c=canvas(size,size);c.getContext("2d").drawImage(img,0,0,size,size);scales.push({size,v:gray(c)})}items.push({id,kind,scales})}catch(e){}}return items}
// Independently cropped wall reference for promoted Sarah; not an additional skin.
const sarahWallReference=normalize(Float32Array.from([178,191,207,208,195,192,164,166,183,200,211,213,182,172,163,180,186,163,176,189,208,214,212,211,124,61,98,163,126,105,124,131,146,183,204,207,45,97,208,238,207,166,172,172,140,112,129,159,77,175,229,230,230,200,170,163,138,137,164,148,115,188,194,184,208,213,222,167,98,163,149,176,127,146,115,158,145,170,219,120,75,174,163,186,131,104,89,104,120,204,171,76,74,179,202,187,123,147,151,145,177,171,116,76,72,142,184,115,83,132,169,139,116,121,133,75,68,73,73,83]));
const sarahWallReferenceCompact=normalize(Float32Array.from([181,191,204,185,182,203,152,145,158,185,212,213,181,197,214,221,200,186,203,198,211,210,208,206,151,42,49,107,91,115,85,130,187,219,213,217,22,76,240,241,160,172,197,188,117,74,166,194,70,210,237,240,239,162,163,128,113,110,144,99,131,208,232,180,209,227,235,171,115,226,122,175,140,193,75,180,172,178,228,108,71,222,137,186,117,71,87,76,99,234,207,64,64,217,172,204,154,118,104,131,187,207,67,57,75,198,216,131,91,163,174,176,144,120,87,60,54,44,119,93]));
function wallReferenceScore(q){let dot=0,compact=0;for(let n=0;n<N;n++){dot+=q[n]*sarahWallReference[n];compact+=q[n]*sarahWallReferenceCompact[n]}return Math.max(dot,compact)}
// Wall-specific Swift references, independent of the catalog portrait framing.
const swiftWall30=normalize(Float32Array.from([71,62,73,86,91,83,47,29,51,110,105,64,73,79,92,110,108,85,61,25,18,47,48,22,84,77,107,157,161,138,115,80,36,13,15,19,127,136,172,179,164,169,215,213,170,57,14,24,126,145,200,194,173,122,188,218,188,104,67,77,91,157,213,192,167,152,179,149,103,73,85,92,144,185,216,215,202,182,174,90,90,68,76,94,138,180,183,192,203,189,175,93,100,52,76,101,108,170,168,154,160,149,108,87,105,78,100,130,92,137,178,214,196,145,73,60,88,74,97,167]));
const swiftWallBase=normalize(Float32Array.from([148,106,106,120,110,79,44,48,108,144,150,153,150,105,87,105,124,146,128,87,88,120,142,152,138,118,99,157,205,221,216,186,112,63,38,51,130,126,156,168,157,177,208,201,158,58,24,63,109,132,187,189,162,113,187,205,170,86,58,71,77,150,206,184,151,141,174,146,95,62,78,83,127,177,212,212,196,177,166,75,78,55,71,83,126,173,183,191,199,184,167,78,85,41,63,90,103,164,162,147,159,147,112,79,94,64,83,115,89,140,174,198,167,115,53,61,79,62,95,165]));
function correlation(q,ref){let d=0;for(let n=0;n<N;n++)d+=q[n]*ref[n];return d}
function swiftWallVariant(q){const a=correlation(q,swiftWall30),b=correlation(q,swiftWallBase);return a>=.90&&a-b>=.12?"ew30":b>=.90&&b-a>=.12?"base":""}
function match(c,x,y,refs){const q=normalize(gray(sample(c,x+25,y+9,51,40,W,H))),scores=[];for(const ref of refs){let best=-1;for(const {size:s,v} of ref.scales){for(let yy=0;yy<=s-H;yy++){for(let xx=0;xx<=s-W;xx++){let sum=0,sq=0,dot=0,n=0;for(let j=0;j<H;j++){let off=(yy+j)*s+xx;for(let k=0;k<W;k++){const a=v[off+k];sum+=a;sq+=a*a;dot+=a*q[n++]}}const den=Math.sqrt(Math.max(0,sq-sum*sum/N));if(den>1)best=Math.max(best,dot/den)}}}scores.push({id:ref.id,kind:ref.kind,score:best})}scores.sort((a,b)=>b.score-a.score);const best=scores[0],other=scores.find(s=>s.id!==best?.id),variant=scores.find(s=>s.id===best?.id&&s.kind!==best?.kind);const clear=best&&best.score>=.72&&best.score-(other?.score??0)>=.065;
const sarahScore=wallReferenceScore(q),otherHero=scores.find(s=>s.id!=="sarah");
// Only help an uncertain identification or confirm Sarah's promoted variant.
// Never replace a confident identification of another hero.
if((!clear||best.id==="sarah")&&(sarahScore>=.94&&sarahScore-(otherHero?.score??0)>=.045||sarahScore>=.90&&sarahScore-(otherHero?.score??0)>=.10))return {id:"sarah",candidate:"sarah",kind:"promoted",score:Math.round(sarahScore*100),uncertain:false};
let kind=clear&&best.score>=.86&&best.score-(variant?.score??0)>=.10?best.kind:"";
if(clear&&best.id==="swift"){const v=swiftWallVariant(normalize(gray(sample(c,x+26,y+5,55,46,W,H))));if(v)kind=v}
return {id:clear?best.id:"",candidate:best?.id||"",kind,score:Math.round((best?.score||0)*100),uncertain:!clear}}
// Compare only the visible left region. Do not infer a skin or hidden values.
function partialScores(q,qw,qh,refs){const scores=new Map(),count=qw*qh;for(const ref of refs){let best=-1;for(const {size:s,v} of ref.scales){for(let yy=0;yy<=s-qh;yy++)for(let xx=0;xx<=Math.min(s-qw,Math.floor(s*.52));xx++){let sum=0,sq=0,dot=0,n=0;for(let j=0;j<qh;j++)for(let k=0;k<qw;k++){const a=v[(yy+j)*s+xx+k];sum+=a;sq+=a*a;dot+=a*q[n++]}const den=Math.sqrt(Math.max(0,sq-sum*sum/count));if(den>1)best=Math.max(best,dot/den)}}scores.set(ref.id,Math.max(scores.get(ref.id)??-1,best))}return [...scores].map(([id,score])=>({id,score})).sort((a,b)=>b.score-a.score)}
function partialDecision(scores,visible){const best=scores[0],margin=(best?.score??0)-(scores[1]?.score??0);const clear=visible>=45&&best?.score>=.90&&margin>=.10;return {id:clear?best.id:"",candidate:best?.score>=.76?best.id:"",kind:"",score:Math.round((best?.score??0)*100),uncertain:true,partialMargin:Math.round(margin*100)}}
function matchPartial(card,refs){const visible=card.width;if(visible<25)return partialDecision([],visible);const wide=visible>=45,x=wide?26:5,y=wide?9:30,width=Math.min(wide?51:45,visible-x-2),height=wide?40:23,qw=Math.max(5,Math.round(width*12/51)),qh=wide?10:6;const q=normalize(gray(sample(card,x,y,width,height,qw,qh)));return partialDecision(partialScores(q,qw,qh,refs),visible)}

// Read only regions that are actually inside the clipped card.
function partialEvidence(c){
 const pixels=rgb(c),w=c.width,h=c.height;
 function area(x,y,ww,hh){if(x<0||y<0||x+ww>w||y+hh>h)return null;let gold=0,red=0,white=0;for(let j=y;j<y+hh;j++)for(let k=x;k<x+ww;k++){const n=(j*w+k)*4,r=pixels[n],g=pixels[n+1],b=pixels[n+2];if(r>160&&g>145&&g>r*.64&&b<g*.85&&r>b*1.25)gold++;if(r>145&&g<135&&b<125&&r>1.55*g&&r>1.5*b&&r-g>65)red++;if(r>165&&g>165&&b>165&&Math.max(r,g,b)-Math.min(r,g,b)<45)white++}return {gold:gold/(ww*hh),red:red/(ww*hh),white:white/(ww*hh)}}
 const icon=area(5,55,14,11),stars=[];for(let n=0;n<5;n++){const core=area(12+16*n,75,7,7),tip=area(13+16*n,71,5,5);if(!core||!tip)break;stars.push({...core,tip:tip.red})}
 const redStar=stars.some(v=>v.red>=.18||v.tip>=.35&&v.red>=.06);
 const red=!!icon&&icon.red>=.18&&redStar;
 let redFull=0;while(redFull<stars.length&&stars[redFull].red>=.60&&stars[redFull].red>stars[redFull].gold)redFull++;
 const ew=red||icon&&icon.gold>.32?true:icon&&icon.white>.24&&icon.red<.10&&icon.gold<.12&&!redStar?false:null;
 // Hidden stars cannot establish an exact grade or awakening count.
 return {grade:ew===true?5:null,gradeInferred:ew===true,stars:red?redFull:null,ew,red,weapon:red?20:null,weaponMinimum:red,partialAwakeningMinimum:red,partialIcon:!!icon,visibleStars:stars.length}
}
function suggestPartialLevels(cards){for(const h of cards){if(!h.cropped||h.level!=null)continue;const others=cards.filter(x=>x!==h);if(others.length!==4||others.some(x=>x.cropped||x.levelEstimated||!Number.isInteger(x.level)||x.level<1||x.level>175)||!others.every(x=>x.level===others[0].level))continue;h.level=others[0].level;h.levelEstimated=true;h.levelReview=true}return cards}

function colors(c,x,y,w,h){const a=rgb(sample(c,x,y,w,h,w,h));let red=0,gold=0,white=0;for(let n=0;n<a.length;n+=4){const r=a[n],g=a[n+1],b=a[n+2];if(r>140&&r>1.6*g&&r>1.4*b)red++;if(r>150&&g>115&&r>1.25*b&&g>1.4*b)gold++;if(r>170&&g>170&&b>170&&Math.max(r,g,b)-Math.min(r,g,b)<35)white++}return {red:red/(w*h),gold:gold/(w*h),white:white/(w*h)}}
// Read awakening independently of the ordinary grade. The last red star
// may be partly filled and must not prevent recognizing the unlocked awakening.
function gradeEvidence(c,x=0,y=0){
 const a=rgb(c),w=c.width;function area(x,y,ww,hh){let gold=0,red=0,strictRed=0,white=0;for(let j=y;j<y+hh;j++)for(let k=x;k<x+ww;k++){const n=(j*w+k)*4,r=a[n],g=a[n+1],b=a[n+2];if(r>160&&g>145&&g>r*.64&&b<g*.85&&r>b*1.25)gold++;if(r>145&&g<135&&b<125&&r>1.55*g&&r>1.5*b&&r-g>65)red++;if(r>160&&g<105&&b<105&&r>1.7*g&&r>1.5*b)strictRed++;if(r>165&&g>165&&b>165&&Math.max(r,g,b)-Math.min(r,g,b)<45)white++}return {gold:gold/(ww*hh),red:red/(ww*hh),strictRed:strictRed/(ww*hh),white:white/(ww*hh)}}
 const stars=Array.from({length:5},(_,n)=>({...area(x+12+16*n,y+75,7,7),tip:area(x+13+16*n,y+71,5,5).red})),icon=area(x+5,y+55,14,11);
 const filled=stars.map(v=>v.gold>=.60||v.strictRed>=.60);let grade=0;while(grade<5&&filled[grade])grade++;if(filled.slice(grade).some(Boolean)||stars[grade]?.gold>=.48)grade=null;
 const fullRed=stars.map(v=>v.red>=.60&&v.red>v.gold);let redFull=0;while(redFull<5&&fullRed[redFull])redFull++;
 const strong=redFull>0&&!fullRed.slice(redFull).some(Boolean)&&(redFull>=2||stars.slice(redFull).every(v=>v.red+v.gold>=.50));
 const partial=redFull===0&&stars[0].tip>=.52&&stars[0].red>=.12&&stars[0].red+stars[0].gold>=.60&&stars.slice(1).every(v=>v.gold>=.55);
 const red=strong||partial;const ew=red||icon.gold>.32?true:icon.white>.24?false:null;
 // Awakening requires the ordinary five-star grade and EW level 20.
 return {grade:red?5:grade,stars:red?redFull:null,ew,red}
}
let ocrPromise=null;
async function ocrWorker(){if(!ocrPromise)ocrPromise=(async()=>{if(!window.Tesseract)await new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";s.onload=ok;s.onerror=no;document.head.appendChild(s)});const worker=await window.Tesseract.createWorker("eng",1,{logger:()=>{}});await worker.setParameters({tessedit_char_whitelist:"0123456789",tessedit_pageseg_mode:7});return worker})().catch(e=>{ocrPromise=null;throw e});return ocrPromise}
// Compare complete-label and digits-only OCR passes: confidence alone is
// unreliable for the outlined in-game font.
const levelPasses=[
 {box:[20,53,60,17],threshold:175,psm:7,kind:"label"},
 {box:[43,53,38,16],threshold:145,psm:8,kind:"digits"},
 {box:[20,53,60,17],threshold:145,psm:7,kind:"label"},
 {box:[43,53,38,16],threshold:175,psm:8,kind:"digits"},
 {box:[40,53,34,16],threshold:165,psm:7,kind:"digits"},
 {box:[19,54,53,15],threshold:160,psm:7,kind:"label"},
 {box:[40,54,34,15],threshold:155,psm:8,kind:"digits"},
 {box:[40,54,36,14],threshold:180,psm:8,kind:"digits"}
];
function parseLevel(text,kind){const clean=String(text||"").replace(/\s/g,"").replace(/^\.+|\.+$/g,"");const m=kind==="label"?clean.match(/^(?:[Ll][vV]?|[vV])\.?([1-9]\d{0,2})$/):clean.match(/^([1-9]\d{0,2})$/);const v=m?Number(m[1]):0;return Number.isInteger(v)&&v>=1&&v<=175?v:null}
function levelConsensus(readings,final=false){
 const groups=new Map();
 for(const r of readings){if(r.value===null)continue;const g=groups.get(r.value)||{value:r.value,count:0,kinds:new Set(),best:0};g.count++;g.kinds.add(r.kind);g.best=Math.max(g.best,r.confidence||0);groups.set(r.value,g)}
 const ranked=[...groups.values()].sort((a,b)=>b.count-a.count||b.kinds.size-a.kinds.size||b.best-a.best);
 if(!ranked.length)return null;
 // A missing leading digit can turn 175 into 75 or 5. Do not select
 // a short suffix if another pass reads a plausible longer value.
 const eligible=ranked.filter(g=>!ranked.some(o=>o.value!==g.value&&String(o.value).length>String(g.value).length&&String(o.value).endsWith(String(g.value))));
 const best=eligible[0];if(!best)return null;
 const other=eligible[1];
 if(other&&other.count>=best.count)return null;
 if(!final)return best.count>=3&&best.kinds.size===2&&(!other||best.count>=other.count+2)?best.value:null;
 if(best.count>=2&&(best.kinds.size===2||best.count>=3)&&(!other||best.count>=other.count+1))return best.value;
 return null
}
function levelCrop(c,pass){const [left,top,width,height]=pass.box,scale=c.width/92,crop=sample(c,left*scale,top*scale,width*scale,height*scale,width*5,height*5),ctx=crop.getContext("2d"),im=ctx.getImageData(0,0,crop.width,crop.height);for(let n=0;n<im.data.length;n+=4){const r=im.data[n],g=im.data[n+1],b=im.data[n+2],v=Math.min(r,g,b)>pass.threshold&&Math.max(r,g,b)-Math.min(r,g,b)<75?0:255;im.data[n]=im.data[n+1]=im.data[n+2]=v}ctx.putImageData(im,0,0);const out=canvas(crop.width+24,crop.height+24),o=out.getContext("2d");o.fillStyle="#fff";o.fillRect(0,0,out.width,out.height);o.drawImage(crop,12,12);return out}
async function ocrLevel(c,x,y,worker){
 const readings=[];
 for(let n=0;n<levelPasses.length;n++){const pass=levelPasses[n];try{await worker.setParameters({tessedit_char_whitelist:pass.kind==="label"?"Lv.0123456789":"0123456789",tessedit_pageseg_mode:pass.psm});const {data}=await worker.recognize(levelCrop(c,pass));readings.push({value:parseLevel(data.text,pass.kind),kind:pass.kind,confidence:data.confidence});}catch(e){}
 if(n>=2){const value=levelConsensus(readings,false);if(value!==null)return value}
 }return levelConsensus(readings,true)
}
// An outlier is not necessarily an error: use it only to request another
// independent read and flag the value for the player's review.
function levelOutlier(cards,index){const v=cards[index]?.level,others=cards.filter((_,j)=>j!==index).map(h=>h.level);return v!==null&&v!==undefined&&others.length===4&&others[0]!=null&&others.every(n=>n===others[0])&&v!==others[0]}
async function retryLevel(c,worker){
 const passes=[{box:[19,52,63,19],threshold:155,psm:7,kind:"label"},{box:[39,52,38,19],threshold:165,psm:8,kind:"digits"},{box:[20,53,62,18],threshold:185,psm:7,kind:"label"},{box:[40,52,37,18],threshold:135,psm:8,kind:"digits"}],readings=[];
 for(const pass of passes){try{await worker.setParameters({tessedit_char_whitelist:pass.kind==="label"?"Lv.0123456789":"0123456789",tessedit_pageseg_mode:pass.psm});const {data}=await worker.recognize(levelCrop(c,pass));readings.push({value:parseLevel(data.text,pass.kind),kind:pass.kind,confidence:data.confidence})}catch(e){}}
 return levelConsensus(readings,true)
}
// Supplement generic OCR with independently labelled game-font digit masks.
// A reference value is never inferred from the other heroes or HQ.
const digitWidth=36,digitHeight=13;
function decodeDigitMask(s){const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",out=new Float32Array(digitWidth*digitHeight);let bits=0,acc=0,n=0;for(const c of s){const v=alphabet.indexOf(c);if(v<0)throw Error("mask");acc=(acc<<6)|v;bits+=6;if(bits>=8){bits-=8;const b=(acc>>bits)&255;for(let j=0;j<4;j++)out[n++]=((b>>(2*j))&3)/3}}if(n!==out.length)throw Error("mask size");return out}
const levelMasks=[[175,"VSkAAAAEAAAAVQEAAAAAAAAAENAv///w/wcAAPgv///w/wcAAPwvVf/wWwEAEOQvAP/wWwAAAMAvQD/w/wcAAMAvwT/w/w8AAMAvwS8A4A8AAMAv8A8A0A8AucAv8A+g+g8A/cAv+APw/wcAVAAFVAFAagAA"],[175,"+KpBAQAAAFBR+AoAAAAAAIAV/YAv/f/S/wsKGPAv/f/S/wsBAPA/qP7Sr0YBAKA/AP7QWwAAAEA/AP/Q/wsAAEA/BH/Q/x8AAEA/wD8AwC8AAEA/wC8AwD8ApEA/8A+A5S8A+EE/8A/Q/w8ApAAaoAKAqgEA"],[175,"AQAQAAAAVAkAAAAAAAAAAAAAAOAP///0/wMAFf0P///0/wMAFP0PVf/0WwEAOOgPQD/0WwAAPsAPxj/0/wIA/sIPwy/0/wsAQMEP8g8A8AsAAMAP8U8A8AsAfcAP+IOg+gsAvsAP/JP0/wMAFEAFVOCQagAU"],[175,"FVAAAAAAAAEAVQAAAAAAAAAAFfDL/z/4/3IAFf3L/z/4//IBBP4LlT/4V/ADGfgLwD/4F/AALvALwS/4/9EAfvBL4Q/4/8cAQPAL8A8A9McAAPAL9EMA9IcAPvAL/FOk/gcAP/AL/GL4/1IAFUABVGCQGuAA"],[175,"AAAAAAAAAAAAAEAGqqqQqgEAAPQf///w/wcAAPwfqv/wrwIAAPgfAP/wWwAAANAfAH/wvwEAAMAfwD/w/wsAAMAfwC/g/wsAAMAf8A8A4A8AZMAf8A8Q9AsA/sAf+Af0/wsA/sAf/AP0/wMAAAAAAAAAAAAA"],[1,"awEAAAAAAAAABoA/AAAAAAAAAPB/AAAAAAAAJPB/AAAAAAAAEKA/AAAAAACkAAA/AAAAAICqAAA/AAAAAKSqAAA/AAAAQKWqAAA/AAAAZKmq9AE/AACAqqqq+AI/AACpqapqUAAVAKVaqZZWAAAApGpVVVVV"],[1,"rgYAAAAAWEESrwAFAQAAWAECeuAvAAAAWAEFAPwvAAAAWQEQAPgvAAAAWgUAOOAvAABAWgEEaMAvAACQWgAAQMEvAACQWgAQAMAvAACUVlAQVMAvAABUVlAE/cAvAACUVhUB/sAvAABVVUEBAAAAAABVVVAB"],[25,"UAAAAAAAAAAAQEAaAFUFAAAAQPD/g/8/AAAARLD+j/8vAAAACADwj78FAACAOQDwj78KAADkOYD/h/8/AAC4KfD/Qf5/AACtAPAfAAC/AADqFPBXAQB/AACrvvD/j/8/AICavvD/j/8vAIBWAAAAAFABAIBV"],[30,"agAAAAAAAAIAKvj/gf8/AAiALvj/w/8/ABAQEAT4w2+/AEAVgAH4wx++AAAAqML/wR++AAAAVMH/wh++AAAAAAD4wx++AAAAAAD0wy+/AAAAPqj+w/8/AAAAP/z/gv8/AAAAFIAaAKQCAAAAAAAAAAAAAAAA"],[50,"/28AAAAAAAAApAEAAAAAAAAAAJCqAaQaAAAAAPD/A///AAAAAPD/Av//AAAAQPBXQD/9AAAAKPCrQT/8AQAAHvD/iz/8AQAAAPD/Tz/8AQAAAADgTz/8AQAAVBD0T7/+AAAAvvD/D///AAAA/vD/A/7/AAAA"],[50,"6W8BAAAA/v//pQEAAAAA+P/vVYCqAaAa9P/rVfD/B/7/4K+7VPD/Bv//4au/UPBbAL/9kqpuAPCvAX/4kqpqAPD/Dz/4gqoWAOD/D3/4guoHAADQD3/4gq8CVBDgD7/9kqsB/fD/D///oGpA/vD/B/7/oCoA"],[150,"VWnQAAAAAAAAVQEAAAAAAAAAVeAP/v/A/w8AJfwP/v/g/z8AJPwP/mrw3z8AJPwPvgDwjz8AFdAP/r/wjz8AleEP/v/wTz8AQNIPFf3xTz8AANAPAPzxjz8A/9APv//x/z8A/9AP///Q/z8AvtAP/i9A/wsA"],[150,"vaqqqhYAUFVkrwsAAAAAABAUv4AKqipA/kIGP/wP/3/g/w8BAP8P/z/w/z8AAP8PPwDwyz8AFPAPvxvwyz8AAfAP///wyz8AQPEP///wxz8AAPAPAP7wyz8AAPAPAP7wyz8AP/AP///w/y8AP/AP/z/g/w8A"],[150,"AACVv2YAOAAAAAAAAAAAAAAAAEAKqKoA/gYAAPQf/v/A/z8AAPwf/v/g/z8AAPwfvgDgTz8AANAf/i7wDz8AAMAf/v/wDz8AAMAf/v/yDz8AAMAfAPzzDz8AAMAfAPzjjz8A/sAf/v/R/z8A/sAf/v/A/y8A"],[150,"AAYAAAAAAFABAIAL/z+A/0IBAPwP/z/w/w8AAP4P/z/w/x8AAP4PPwDwxy8AAPAP/y/wwy8AAPAP///wwy8AAPAP///wwz8AAPAPAP7wwy8AGfAPAf/w2y8Af/AP///w/w8Af/AP/z/Q/w8AAAAAAAAAEAAA"],[150,"VgEAAAAIAAAAVoAv/P+A/w8AVPwv/P/A/z8BKPwv/P/g/z8CaPwv/ADwTz8AuMAv/b/wTz8ArMEv/P/xTz8AqsMvrP/yTz8AAMAvAPzyTz8A+MAvqP7i7z8A/MAv/v/Q/z8A/MAv/X+A/w8CAAAAAAAIAEAD"],[68,"7QtAQAAAUGkV/gJVAEAVQKkFrtD/B/3/QVUBAPD/C/7/QmoAQPQCAH70BxUAYPSXAf79QgEAVPT/C/3/QQAAQPTrH/3+AQAAAPSDH770BwAAFPSXH77kBwAA/OD/D/7+AgAAvcD/Bvi/AAAAAAAAAAAAAAAA"],[71,"AAAAAAAABQAAAAAAAAAABQAAAKCqARRABQAAAPT/wX+ABgAAAKD+8H+QBgAAAAD84X+UBgAAAAD8AX6UBgAAAAD9AH6UBgAAAAC/AH6ABgAAAAA/AH5ABgAAVMA/AH8ABQAA/MAfAH4ABQAAvdAPAH4AAAAA"],[92,"AAABuRUALAAAAAAAAAAALAAAAECqAaQaKAAAAOD/C/6/IAAAAPT7D6n/IAAAQPTSHwD9MAAAAPTrL4C/IAAAAPT/H+g/dAAAAJD7H/0LuAAAAEDmD/4GtAEAVFD0C/9a4AIAvfD/B/7/4AYAvuD/Av//4AcA"],[106,"66+lapW6KgAA/wIAAAAYAAAAb0AFlBoApAUALvQP/f9B/y8AGP0P/v7CfxoAFP0Pv/jSHwAAKMAPv/Tj7w8AvsAPv/Tj/y8AmcEPv/Tjb38ABMAPv/jiH38AFMAP//nSL38A/sAP/v+Cvy8AvsAP/P8A/g8A"],[120,"qmoAAAAAAAAA+gEAAAAAAAAAJUAJpBpAqgIAAPQP/r/g/w8AAP0Pqb/w3w8AAPgPAL30xx8AAMAPQL/0xx8AAMAP5L/0xx8AAMAP/Qv0xx8AAMAP/gb0yx8AaMAP/1rw2w8AvcAP/v/g/w8AvcAP/v/Q/wcA"],[135,"WgFUAKkXAAAAQAAAAAAAAAAAAEAFpAZAVQEAAPQP/r/g/wMABPwPqP/grwIAKPkPAP7gBwAAKMAP4H/g/wIAaMEP8H/g/wcAVMEPoL+Q+Q8AQMAPAP4A4A8AUMAPAP4A4A8A/MAP/r/g/wsAvcAP/i/g/wIA"],[135,"5QcEAAAAAAAAAAAFVAFARQEAAPQP/n/g/wMAAP0P/r/g/wMAAP0PAL3gAgAAGNAPUH/grwEACMAP8H/g/wcAAMAPoH+Q+QsAAMAPAL8A4A8AFMAPAb4A4A8AvcAP/7/g/wsAvsAP/m/g/wIAAAAAAAAAAAAA"],[150,"6gtAFUUeAAAA6gYAAAAAAAAAakAFUBUAVQUAFOQP/b/Q/x8AAP0P/Wvg7y8AGPkPfQDgiz8AGNAP/W/giz8AFMAP/b/ghz8AAMAPqP/hhz8AAMAPAP3iiz8AAMAPAP3h3y8AvcAP/v/g/y8AvcAP/n/Q/w8A"],[150,"AABVAACoqioAAAAAAAAAAAAAAEAFVBUAVQEAAPQP/X/Q/w8AFP0P/Srg7y8AGP0PfQDgiy8ALNAP/Svgiz8AvcEP/b/gxz8AqcIPqP/hxz8ARMEPAP7hiy8AAMAPAP7h3y8AvcAP/r/g/y8A/sAP/n/Q/w8E"],[150,"VQUEAAAAAAAAVQAAAAAAAAAAJeAP/H+Q/w8AKPkP/L/g/y8AKP0PvADgiz8AKNAP/Brghz8AaMAP/L/gRz8AVMEPqP/hRz8AQMAPAP3iiy8AAMAPAPzi2y8AvMAP/P/Q/x8AvcAP/X+A/wcAAAAAAAAAAAAA"],[150,"6m+RWlUFAAAAAAAAAAAEAAAAAEAFVBUAqQUABPQP/X/Q/x8AAPgP/Wrg3y8AEP0PvQDgiz8AAMAP/S/ghz8AAMAP/b/ghz8AAMAPWP/hhz8AAMEPAP3hiz8AAMAPAP3h238AvsAP/r/g/x8VvsAP/W+A/w+l"],[150,"la+lBQAAaWkA6QYAAAAAAAAAelAFVBUAqQUAPvQP/X/Q/x8ALP0P/Srg2y8AKP0PfQDghz8AKMAP/X/ghz8AacEP/b/ghz8AlMEPVP7hiz8AQMAPAP3iiz8ARMAPAP3h2y8AvcAP/r/g/x8AvcAP/X+A/gsA"],[175,"UAUAAAAAAAAAUAAAAAAAAAAAAZAKrm/gvwIAAPhP/7/w/wIAEPwPlH/wWwAAFOQPQD/wWwAAFNAPgC/w/wIAVNAPgB/g/wcAANAP0A8A9AsAANAP4AsA9AcAadAP9AOg+gcAvdAP+ALw/wIAZEAGZACQWgAA"],[175,"AAAAAAAAAAAAAAAAAAAAAAAAAFABVRVQFQAAAfiC/y/4vwAACv5D6j/4awAACv4DwC/4AgAAGvgDwB/4GgAAKvQD0A/4/wEAqvQD8Auk/wIAAPQD9AMA+AIAAOAD+AIA+AIALvAD/QH4/wEAL+ACvQD4vwAA"],[175,"qapVVQAAAFUUqhYAAAAAABQEalEAVQVQFVABCumC/y/4v1AAAP6D/z/4v1AAAP4D0S/4VgAAAPgDwB/4FgAABPQD0A/4vwEAAPQD8Av4/wIAAPAD9AcA+AIAAPAD+AIA+AIALvQD/QH4/wIAL+AD/gD4/wEA"],[175,"ABBUBQAAAEABAAAAAAAAAEAAAEABVRVQVQAAAOQL/n/k/wEAAPwL+n/0vwEAAPgPgH/0WgAAAOQPQC/0awAAAOAPgB/0/wIAAOAPwA/k/wcAAOAP4AsA9AcAAOAP9AcA9AcAfuAP+AP0/wMAfuAL/AH0/wIA"],[175,"VQAAAAAAAAAAFQAAAAAAAAAAGeSD/y/4vxAACf6H/y/8vyAACf4H0C/8AXQAGfkHgB/8BSQAKvQH0Av8vyAAavAH4Av4/xEAQPAH9AcA/AIAAPAH+AIA/AIAKvAH/QGo/gEALvAHvRD5vxAAFVABVWRUGiAA"]].map(([v,s])=>{const mask=decodeDigitMask(s);let power=0;for(const n of mask)power+=n*n;return {v,mask,power}});
function readDigitMask(card){const p=rgb(card),w=card.width,out=new Float32Array(digitWidth*digitHeight);for(let y=0;y<digitHeight;y++)for(let x=0;x<digitWidth;x++){const n=((54+y)*w+40+x)*4,r=p[n],g=p[n+1],b=p[n+2],mn=Math.min(r,g,b),mx=Math.max(r,g,b),clamp=v=>Math.max(0,Math.min(1,v));out[y*digitWidth+x]=clamp((mn-120)/110)*clamp((100-(mx-mn))/65)}return out}
function shapeScores(q){const scores=new Map();for(const {v,mask,power} of levelMasks){let best=0;for(let dy=-2;dy<=2;dy++)for(let dx=-3;dx<=3;dx++){let dot=0,p=0;for(let y=0;y<digitHeight;y++)for(let x=0;x<digitWidth;x++){const yy=y+dy,xx=x+dx;if(yy<0||yy>=digitHeight||xx<0||xx>=digitWidth)continue;const a=q[yy*digitWidth+xx];dot+=a*mask[y*digitWidth+x];p+=a*a}if(p&&power)best=Math.max(best,dot/Math.sqrt(p*power))}scores.set(v,Math.max(scores.get(v)||0,best))}return [...scores].sort((a,b)=>b[1]-a[1])}
function readLevelShape(card){const scores=shapeScores(readDigitMask(card));const [v,score]=scores[0],margin=score-scores[1][1];return (v===150||v===175)&&score>=.925&&margin>=.04?{value:v,score,margin}:null}
function mergeLevelReading(h,shape){if(!shape)return h;const v=shape.value;if(h.level==null){h.level=v;h.levelShape=true;h.levelReview=true}else if(h.level!==v){h.levelAlternative=h.level;h.level=v;h.levelShape=true;h.levelReview=true}return h}

function locateCards(img){let best=null;for(const width of [567,850,425,1134]){const height=Math.round(img.height*width/img.width);if(height<200||height>4000)continue;const c=canvas(width,height);c.getContext("2d").drawImage(img,0,0,width,height);const rows=detectRows(c);if(!best||rows.length>best.rows.length)best={rows,scale:img.width/width};if(rows.length===4)break}return best}
function overlordBadge(c){const a=rgb(c),w=c.width;let gold=0,blue=0,total=0;for(let y=4;y<29;y++)for(let x=4;x<26;x++){const n=(y*w+x)*4,r=a[n],g=a[n+1],b=a[n+2];if(r>150&&g>95&&g>r*.5&&b<g*.75&&r>b*1.4)gold++;if(b>r*1.1&&b>g*.95&&b>100)blue++;total++}return gold/total>.42&&blue/total<.20}
function heroBoxes(boxes,hasOverlord){if(hasOverlord)return boxes.slice(1,6);if(boxes.length!==5)throw Error("layout");return boxes.slice()}
function weaponEvidence(m,e){const exact=m.kind==="ew30"&&!!m.id&&!(m.id==="tesla"&&e.red);return exact?{grade:5,ew:true,weapon:30,weaponMinimum:false}:{weapon:e.red?20:null,weaponMinimum:!!e.red}}
// Compact numeric features shared only when a player opts in.
function hexBytes(values,center=false){let a=Array.from(values);if(center){const mean=a.reduce((s,v)=>s+v,0)/a.length;a=a.map(v=>v-mean);const scale=Math.max(...a.map(Math.abs));if(scale<5)return "";a=a.map(v=>128+127*v/scale)}else{if(a.reduce((s,v)=>s+v*v,0)<4)return "";a=a.map(v=>255*v)}return a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("")}
function learningFeatures(card,cropped){const out={};if(!cropped&&card.width===92){out.portrait=hexBytes(gray(sample(card,25,9,51,40,12,10)),true);out.level=hexBytes(readDigitMask(card))}if(card.width>=33)out.left=hexBytes(gray(sample(card,5,30,26,23,10,6)),true);return out}
function hexValues(hex,task){const out=[];for(let j=0;j<hex.length;j+=2)out.push(parseInt(hex.slice(j,j+2),16)-(task==="level"?0:128));return out}
function learnedGuess(task,hex,model){if(!hex||!Array.isArray(model))return null;const dims={portrait:120,left:60,level:468}[task],q=hexValues(hex,task);if(q.length!==dims)return null;const norm=Math.hypot(...q);if(!norm)return null;const scores=[];for(const m of model){if(m.task!==task||!Array.isArray(m.centroid)||m.centroid.length!==dims||m.examples<5||m.validation_examples<3)continue;if(task==="level"?!/^(?:[1-9]\d?|1[0-6]\d|17[0-5])$/.test(m.label):!/^[a-z]{2,20}$/.test(m.label))continue;const r=m.centroid;if(r.some(v=>!Number.isFinite(v)||Math.abs(v)>255))continue;const power=Math.hypot(...r);if(!power)continue;const score=q.reduce((sum,v,j)=>sum+v*r[j],0)/(norm*power);scores.push({label:m.label,score})}scores.sort((a,b)=>b.score-a.score);if(scores.length<2)return null;const best=scores[0],margin=best.score-scores[1].score;if(best.score<(task==="level"?.98:.96)||margin<(task==="level"?.045:.07))return null;return best}
function applyLearnedIdentity(h,model){if(h.id)return h;const task=h.cropped?"left":"portrait",g=learnedGuess(task,h.features?.[task],model);if(g){h.baselineId=h.id;h.id=g.label;h.candidate=g.label;h.kind="";h.uncertain=true;h.learnedHero=true;h.score=Math.round(g.score*100)}return h}
function applyLearnedLevel(h,model){if(h.cropped||h.level!=null)return h;const g=learnedGuess("level",h.features?.level,model);if(g){h.baselineLevel=null;h.level=Number(g.label);h.levelReview=true;h.levelEstimated=true;h.learnedLevel=true}return h}

async function scan(file,pack,onProgress=()=>{},useOCR=false,model=[]){
 const url=URL.createObjectURL(file);let img;try{img=await load(url)}finally{URL.revokeObjectURL(url)}
 if(img.width<350||img.height<300)throw Error("layout");const layout=locateCards(img);if(!layout?.rows.length)throw Error("layout");
 const ys=layout.rows,scale=layout.scale,refs=await templates(pack);if(!refs.length)throw Error("templates");const teams=[],overlordRows=[];
 const cardFor=(b,multiple=1)=>sample(img,Math.round(b.x*scale),Math.round(b.y*scale),Math.round(b.w*scale),Math.round(b.w*scale*1.04),92*multiple,96*multiple);
 let worker=null;if(useOCR)try{worker=await ocrWorker()}catch(e){}
 for(let t=0;t<ys.length;t++){const row=ys[t],hasOverlord=overlordBadge(cardFor(row[0])),boxes=heroBoxes(row,hasOverlord),cards=[];if(hasOverlord)overlordRows.push(t+1);
 for(let j=0;j<5;j++){onProgress(t*5+j,ys.length*5);await new Promise(r=>setTimeout(r,0));const b=boxes[j];
 if(!b){let thumb="",features={},m=partialDecision([],0),e={grade:null,stars:null,ew:null,red:false,weapon:null,weaponMinimum:false};if(row.partialNext){const p=row.partialNext,hh=Math.round(row[0].w*scale*1.04),pc=sample(img,Math.round(p.x*scale),Math.round(p.y*scale),Math.round(p.w*scale),hh,Math.max(1,Math.round(p.w/row[0].w*92)),96);thumb=pc.toDataURL("image/webp",.82);m=matchPartial(pc,refs);e=partialEvidence(pc);features=learningFeatures(pc,true)}cards.push(applyLearnedIdentity({...m,...e,cropped:true,level:null,thumb,features},model));continue}
 const card=cardFor(b),m=match(card,0,0,refs),e=gradeEvidence(card);let level=null;if(worker)try{level=await ocrLevel(card,0,0,worker)}catch(err){}
 cards.push(applyLearnedIdentity({...m,...e,...weaponEvidence(m,e),level,shapeCandidate:useOCR?readLevelShape(card):null,thumb:card.toDataURL("image/webp",.82),features:learningFeatures(card,false)},model))}
 // Retry missing and atypical readings directly from the original capture,
 // without guessing a level from neighboring heroes.
 if(worker)for(let j=0;j<cards.length;j++){const h=cards[j],b=boxes[j];if(!b)continue;const atypical=levelOutlier(cards,j);if(h.level!==null&&!atypical)continue;let retry=null;try{retry=await retryLevel(cardFor(b,2),worker)}catch(e){}if(h.level===null){if(retry!==null)h.level=retry}else if(atypical){h.levelReview=true;if(retry!==null&&retry!==h.level)h.levelAlternative=retry}}
 for(const h of cards){mergeLevelReading(h,h.shapeCandidate);delete h.shapeCandidate;if(useOCR)applyLearnedLevel(h,model)}suggestPartialLevels(cards);teams.push(cards)}
 // Learned identity suggestions must not duplicate any other hero.
 const allCards=teams.flat(),counts=new Map();for(const h of allCards)if(h.id)counts.set(h.id,(counts.get(h.id)||0)+1);for(const h of allCards)if(h.learnedHero&&counts.get(h.id)>1){h.id="";h.learnedHero=false}
 // A partial guess may not duplicate an identified full portrait.
 const complete=new Set(teams.flat().filter(h=>!h.cropped&&h.id).map(h=>h.id)),partialIds=new Map();for(const h of teams.flat().filter(h=>h.cropped&&h.id)){if(complete.has(h.id)){h.id="";continue}const other=partialIds.get(h.id);if(other){other.id="";h.id=""}else partialIds.set(h.id,h)}
 onProgress(ys.length*5,ys.length*5);return {teams,overlordRows,partial:teams.length<3||teams.some(t=>t.some(h=>!h.id)),ocrAvailable:!!worker}
}
return {scan,detectRows,match,gradeEvidence,templates,parseLevel,levelConsensus,overlordBadge,heroBoxes,wallReferenceScore,levelOutlier,swiftWallVariant,weaponEvidence,decodeDigitMask,shapeScores,mergeLevelReading,partialScores,partialDecision,matchPartial,partialEvidence,suggestPartialLevels,hexBytes,learnedGuess,applyLearnedIdentity,applyLearnedLevel};
})();