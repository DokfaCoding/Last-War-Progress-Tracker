// Display only. OCR recognition, stored numbers and identifiers never use this formatter.
const groupedFields=[
 "[data-power-value]","[data-power-ocr]","[data-wall-power-value]","[data-inv-raw]",
 "[data-resource-key]","[data-resource-gain]","[data-month-total]","[data-month-bonus]",
 "[data-vs-calc]","[data-vs-chest-open]","[data-vs-point]","#vsCalcAlready","#vsCalcGoal","#budget"
].map(s=>"input"+s).join(",");
const numberDisplay=new WeakMap(),pendingEdit=new WeakMap();
function numberParts(){
 const parts=new Intl.NumberFormat(language).formatToParts(12345.6);
 return {group:parts.find(x=>x.type==="group").value,decimal:parts.find(x=>x.type==="decimal").value};
}
function readQuantity(el){
 const last=numberDisplay.get(el);
 return last?.text===el.value?last.raw:el.value;
}
function showQuantity(el,raw=el.value,caret=null){
 if(el.type==="number")el.type="text";
 const {group,decimal}=numberParts(),fraction=el.dataset.resourceField==="monthlyEstimate";
 const match=raw.match(fraction?/^(\d+)(?:([.,])(\d*))?$/:/^(\d+)$/);
 if(!match){
  numberDisplay.delete(el);
  if(caret!==null&&raw!==el.value){
   el.value=raw;el.setSelectionRange(caret,caret);
  }
  return;
 }
 const text=match[1].replace(/\B(?=(\d{3})+(?!\d))/g,group)+(match[2]?decimal+match[3]:"");
 if(text!==el.value)el.value=text;
 numberDisplay.set(el,{text,raw,group});
 if(caret!==null){
  let pos=0;
  while(pos<text.length&&caret>0)if(text[pos++]!==group)caret--;
  el.setSelectionRange(pos,pos);
 }
}
function formatQuantities(root){
 root.querySelectorAll(groupedFields).forEach(el=>showQuantity(el,readQuantity(el)));
}
function pastedQuantity(el,s){
 const v=s.trim(),{group,decimal}=numberParts();
 if(el.dataset.resourceField==="monthlyEstimate"){
  const [whole,tail,...extra]=v.split(decimal);
  const chunks=whole.replace(/[ \u202f\u00a0]/g,group).split(group);
  if((group!=="."&&group!==","||v.includes(decimal)||chunks.length>2)&&!extra.length&&chunks.length>1&&/^\d{1,3}$/.test(chunks[0])&&chunks.slice(1).every(n=>/^\d{3}$/.test(n))&&(tail===undefined||/^\d+$/.test(tail)))
   return chunks.join("")+(tail===undefined?"":decimal+tail);
  return v;
 }
 return /^\d{1,3}([ ,.'\u00a0\u202f])\d{3}(?:\1\d{3})*$/.test(v)?v.replace(/\D/g,""):v;
}
// Apply edits in digit coordinates. A backspace immediately after a separator
// removes the preceding digit, so the cursor cannot get stuck on a group.
document.addEventListener("beforeinput",e=>{
 const el=e.target;
 if(!el.matches?.(groupedFields)||e.isComposing||!e.cancelable)return;
 pendingEdit.delete(el);
 const prev=numberDisplay.get(el),group=prev?.group;
 if(!prev||prev.text!==el.value||!el.value.includes(group))return;
 const a=el.selectionStart,b=el.selectionEnd;
 if(a===0&&b===el.value.length)pendingEdit.set(el,true);

 if(a!==b)return;
 if(e.inputType==="deleteContentBackward"&&el.value[a-1]===group)el.setSelectionRange(a-2,a);
 if(e.inputType==="deleteContentForward"&&el.value[a]===group)el.setSelectionRange(a,a+2);
},true);
document.addEventListener("input",e=>{
 const el=e.target;
 if(!el.matches?.(groupedFields)||e.isComposing)return;
 const prev=numberDisplay.get(el),v=el.value,pos=el.selectionStart;
 let raw=v,caret=pos;
 const replacing=pendingEdit.delete(el);
 if(!replacing&&prev&&prev.text.includes(prev.group)){
  // Strip only separators retained from the previous display, never punctuation
  // from a freshly pasted decimal or an abbreviated inventory reading.
  let i=0,j=0;
  while(i<pos&&v[i]===prev.text[i])i++;
  while(j<v.length-pos&&v.at(-1-j)===prev.text.at(-1-j))j++;
  const strip=s=>s.split(prev.group).join("");
  const inserted=pastedQuantity(el,v.slice(i,v.length-j));
  raw=strip(v.slice(0,i))+inserted+strip(v.slice(v.length-j));
  caret=strip(v.slice(0,i)).length+inserted.length;
 }else{
  raw=pastedQuantity(el,v);
  if(pos===v.length)caret=raw.length;
 }
 showQuantity(el,raw,caret);
},true);
function occupiedReading(){
 return ({
 fr:"Cette date contient déjà un relevé. Déplace-le d’abord ou choisis une autre date.",
 en:"There is already a reading on this date. Move it first or choose another date.",
 es:"Ya hay un registro en esta fecha. Muévelo primero o elige otra fecha.",
 "pt-BR":"Já há um registro nessa data. Mova-o primeiro ou escolha outra data.",
 it:"Esiste già una rilevazione per questa data. Spostala prima o scegli un’altra data.",
 de:"Für dieses Datum gibt es bereits einen Eintrag. Verschiebe ihn zuerst oder wähle ein anderes Datum."
 })[language];
}
function integerField(el){const s=readQuantity(el);return /^\d*$/.test(s)?Number(s):NaN}
