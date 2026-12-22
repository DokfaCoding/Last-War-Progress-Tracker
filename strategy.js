/* V1.12.0 — pure strategic foundation. Dokfa reference 2026-12-06.
   No mutation, spending, or automatic changes. */
(function(root){"use strict";
const slots=["gun","armor","chip","radar"],phases=["l10","l20","l40","p10","p20","p25"];
const base={tank:{a:["kimberly","stetmann"],d:["williams","murphy"],s:["marshall"]},air:{a:["dva","schuyler","morrison"],d:["carlie","lucius"],s:[]},missile:{a:["tesla","swift","fiona"],d:["mcgregor","adam"],s:[]}};
const variants=[
["tank","classic"],["tank","scarlett","williams","scarlett"],["tank","scarlettAdam","williams stetmann","scarlett adam"],["tank","luciusWilliams","williams","lucius"],["tank","luciusStetmann","stetmann","lucius"],["tank","luciusMurphy","murphy","lucius"],
["air","classic"],["air","murphy","carlie","murphy"],["air","adam","carlie","adam"],
["missile","classic"],["missile","lucius","fiona","lucius"],["missile","murphy","fiona","murphy"]];
function composition(ids){
 if(!Array.isArray(ids)||ids.length!==5||ids.some(x=>!x)||new Set(ids).size!==5)return null;
 for(const [f,type,out="",ins=""] of variants){
  const b=base[f],replace=Object.fromEntries(out.split(" ").map((x,i)=>[x,ins.split(" ")[i]]));
  for(const sarah of f==="air"?[false,true]:[false]){
   const map=x=>sarah&&x==="morrison"?"sarah":replace[x]||x;
   if(![...b.a,...b.d,...b.s].map(map).every(x=>ids.includes(x)))continue;
   let a=b.a.map(map),d=b.d.map(map),s=[...b.s],provisional=false;
   if(f==="tank"&&type!=="classic"){
    if(type==="scarlettAdam"){a=["kimberly"];d=["murphy","scarlett"];s=["marshall","adam"]}
    if(type==="scarlett")d=["murphy","scarlett"];
    if(type==="luciusWilliams")d=["murphy","lucius"];
    if(type==="luciusStetmann"){a=["kimberly"];d=["murphy","lucius"];s=["williams","marshall"];provisional=true}
    if(type==="luciusMurphy"){d=["williams","lucius"];provisional=true}
   }
   if(f==="air"&&type!=="classic")d=["lucius",ins];
   if(f==="missile"&&type!=="classic"){a=["tesla","swift"];d=["mcgregor",ins];s=["adam"]}
   return {f,type,sarah,a,d,s,provisional,situation:type==="luciusMurphy"||type==="adam"&&f==="air"||type==="murphy"&&f==="missile"};
  }
 }
 return null;
}
function defense(f,id,phase,front=false){
 if(front||phase==="p25")return ["radar","armor"];
 if(phase==="l10")return ["armor","radar"];
 if(id==="lucius")return ["armor","radar"];
 if(id==="murphy")return ["radar","armor"];
 return f==="air"?["armor","radar"]:["radar","armor"];
}
function order(profile,phase,opts={}){
 if(!profile||!phases.includes(phase))return null;
 const {f}=profile,a=[...profile.a],d=[...profile.d],s=[...profile.s];
 if(phase==="p25"&&f==="missile"&&opts.primary==="swift"&&a.includes("swift")){a.splice(a.indexOf("swift"),1);a.unshift("swift")}
 const result=[],add=(id,slot)=>{if(id&&!result.some(x=>x.id===id&&x.slot===slot))result.push({id,slot})};
 const each=(ids,slot)=>ids.forEach(id=>add(id,slot)),pair=id=>defense(f,id,phase).forEach(slot=>add(id,slot)),waves=ids=>[0,1].forEach(i=>ids.forEach(id=>add(id,defense(f,id,phase)[i])));
 const tail=()=>{each(a,"chip");each([...d,...s],"chip");each([...d,...s],"gun")};
 const front=opts.front&&a.includes(opts.front)&&["p20","p25"].includes(phase)?opts.front:null;
 const protect=()=>{if(front)for(const id of [front,...d])for(const slot of defense(f,id,phase,true))add(id,slot)};
 if(phase==="l10"||phase==="l20"){
  each(a.slice(0,2),"gun");each(a.slice(0,2),"chip");d.forEach(pair);each(a.slice(2),"gun");each(a.slice(2),"chip");
  if(s.length&&profile.type!=="classic"&&a.length>1){a.slice(0,-1).forEach(pair);s.forEach(pair);pair(a[a.length-1])}else{a.forEach(pair);s.forEach(pair)}
  each([...d,...s],"chip");each([...d,...s],"gun");
 }else if(phase==="l40"){
  each(a,"gun");waves(d);
  if(s.length&&profile.type!=="classic"&&a.length>1){a.slice(0,-1).forEach(pair);s.forEach(pair);pair(a[a.length-1])}else{a.forEach(pair);s.forEach(pair)}
  tail();
 }else if(phase==="p10"||phase==="p20"){
  add(a[0],"gun");
  if(front){protect();add(a[1],"gun")}else{d.forEach(id=>add(id,defense(f,id,phase)[0]));add(a[1],"gun");d.forEach(id=>add(id,defense(f,id,phase)[1]))}
  pair(a[0]);add(a[2],"gun");
  if(s.length){a.slice(1,-1).forEach(pair);s.forEach(pair);if(a.length>1)pair(a[a.length-1])}else a.slice(1).forEach(pair);
  tail();
 }else{
  if(front)protect();else waves([...d,a[0]].filter(Boolean));
  add(a[0],"gun");
  // Include primary attacker's defenses if a different attacker is front.
  if(front&&front!==a[0])pair(a[0]);
  const others=[...s,...a.slice(1)].filter(id=>id!==front);
  waves(others);each(a.slice(1),"gun");tail();
 }
 return result.length===20?result:null;
}
function gearValue(v){
 if(v?.rank!=="UR"||!Number.isInteger(v.level)||v.level<0||v.level>40)return null;
 if(v.level<40)return v.level;
 if(!Number.isInteger(v.step)||v.step<0||v.step>25||v.stepEstimated)return null;
 return 40+v.step;
}
function milestone(profile,gear,opts={}){
 for(const phase of phases){
  const sequence=order(profile,phase,opts);if(!sequence)return {status:"unsupported"};
  const target=phase[0]==="l"?Number(phase.slice(1)):40+Number(phase.slice(1));
  for(const item of sequence){
   const v=gear?.[item.id]?.[item.slot],value=gearValue(v);
   if(target<=40&&v?.rank==="UR"&&Number.isInteger(v.level)&&v.level>=target)continue;
   if(value===null)return {status:"unknown",phase,...item};
   if(value<target)return {status:"next",phase,...item,target,value};
  }
 }
 return {status:"complete"};
}
function gate(gear,ids){
 if(!Array.isArray(ids)||ids.length!==5||ids.some(x=>!x)||new Set(ids).size!==5)return {known:false,level40:false,prepared:false,legendaryDone:false,mythicDone:false};
 const vals=ids.flatMap(id=>slots.map(slot=>gear?.[id]?.[slot])),p=vals.map(gearValue);
 return {known:p.every(x=>x!==null),level40:vals.every(v=>v?.rank==="UR"&&v.level===40),prepared:p.every(x=>x!==null&&(x===65||x>=44&&(x-40)%5===4)),legendaryDone:p.every(x=>x!==null&&x>=64),mythicDone:p.every(x=>x===65)};
}
function permissions(gates,index){
 if(index<0||index>2)return {levels:false,prepare:false,legendary:false,mythic:false};
 if(index===0)return {levels:true,prepare:true,legendary:true,mythic:true};
 const first=gates[0],second=gates[1],third=gates[2];
 return {levels:!!first?.prepared&&(index===1||!!second?.level40),prepare:!!first?.prepared&&!!second?.level40&&!!third?.level40&&(index===1||!!second?.prepared),legendary:gates.slice(0,index).length===index&&gates.slice(0,index).every(g=>g.legendaryDone),mythic:gates.slice(0,index).length===index&&gates.slice(0,index).every(g=>g.mythicDone)};
}
function frontline(profile,ids,gear,hero,attacker,desiredDefender){
 if(!profile||!profile.a.includes(attacker)||!["kimberly","dva","swift"].includes(attacker))return null;
 if(attacker==="swift"){
  const adam=ids.includes("adam")?hero?.adam:null;
  return {status:!adam||!Number.isInteger(adam.grade)?"unknown":adam.grade>=4?"ready":"prepare",exception:true,other:ids.includes("mcgregor")?"mcgregor":null,transfers:[]};
 }
 const candidates=[...profile.d,...profile.s].filter(id=>id!==attacker&&id!=="marshall");
 // Search both defensive slots independently, then pick the plan requiring fewest exchanges.
 const pool=Object.fromEntries(["radar","armor"].map(slot=>[slot,ids.map(id=>({id,value:gearValue(gear?.[id]?.[slot])}))]));
 const plans=candidates.filter(id=>!desiredDefender||id===desiredDefender).map(other=>{
  const transfers=[],missing=[];let uncertain=false;
  for(const slot of ["radar","armor"]){
   const values=pool[slot];uncertain||=values.some(x=>x.value===null);
   const options=[];for(const x of values)for(const y of values)if(x.id!==y.id&&x.value===65&&y.value>=60)options.push({x,y,n:Number(x.id!==attacker)+Number(y.id!==other)});
   options.sort((a,b)=>a.n-b.n);
   if(options.length){const {x,y}=options[0];if(x.id!==attacker)transfers.push({from:x.id,to:attacker,slot});if(y.id!==other)transfers.push({from:y.id,to:other,slot})}
   else{const ranked=values.map(x=>x.value??-1).sort((a,b)=>b-a);if(ranked[0]<65)missing.push({id:attacker,slot,target:65});if(ranked[1]<60)missing.push({id:other,slot,target:60})}
  }
  return {status:missing.length?(uncertain?"unknown":"prepare"):"ready",other,transfers,missing};
 });
 const foreign=id=>profile.f==="air"&&["murphy","adam"].includes(id)||profile.f==="tank"&&["lucius","adam"].includes(id)||profile.f==="missile"&&["lucius","murphy"].includes(id);
 plans.sort((a,b)=>a.missing.length-b.missing.length||Number(foreign(a.other))-Number(foreign(b.other))||a.transfers.length-b.transfers.length||Number(!ids.slice(0,2).includes(a.other))-Number(!ids.slice(0,2).includes(b.other)));
 return plans[0]||{status:"unknown",transfers:[]};
}
const sarahSkills=[[10,1,1],[10,10,1],[10,10,10],[20,10,10],[20,20,10],[20,20,15],[25,20,15],[25,25,15],[25,25,20],[30,25,20],[30,30,20],[30,30,30]],scarlettSkills=[10,15,20,25,30];

// Preferences are additive to old saves; roster keys survive order changes and OCR updates.
const frontIds=["kimberly","dva","swift"];
function rosterKey(ids){return Array.isArray(ids)&&ids.length===5&&ids.every(id=>typeof id==="string"&&/^[a-z0-9_-]{1,80}$/.test(id))&&new Set(ids).size===5?[...ids].sort().join("|"):null}
function normalizePreferences(raw,season){
 const out={mode:raw?.mode==="manual"?"manual":"guided",ewOrientation:["focus","balanced","multi"].includes(raw?.ewOrientation)?raw.ewOrientation:"focus",cards41:{},seasonPeriods:{},fronts:{},targets:{},priorityOrders:{},roleOrders:{},ewTank30:raw?.ewTank30==="offense"?"offense":"survival",ewTankDates:{},ewMissileLucius:{},ewHighIncome:raw?.ewHighIncome===true,ewHybridGoals:{},dashboard:{order:[],hidden:[],sink:raw?.dashboard?.sink!==false}};
 const blocks=["skill","ew","gear","grade","aw","xp","droneChip"];for(const id of Array.isArray(raw?.dashboard?.order)?raw.dashboard.order:[])if(blocks.includes(id)&&!out.dashboard.order.includes(id))out.dashboard.order.push(id);for(const id of blocks)if(!out.dashboard.order.includes(id))out.dashboard.order.push(id);out.dashboard.hidden=blocks.filter(id=>Array.isArray(raw?.dashboard?.hidden)&&raw.dashboard.hidden.includes(id));
 for(const [id,n] of Object.entries(raw?.ewHybridGoals||{}))if(Object.values(ewOrders).flat().includes(id)&&[10,20,30].includes(n))out.ewHybridGoals[id]=n;
 for(let n=0;n<3;n++)if(raw?.ewMissileLucius?.[n]===true)out.ewMissileLucius[n]=true;
 for(const id of ["kimberly","murphy","marshall","williams","stetmann","lucius","adam","tesla","swift","mcgregor","fiona"]){const date=raw?.ewTankDates?.[id];if(typeof date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date+"T00:00:00Z"))&&new Date(date+"T00:00:00Z").toISOString().slice(0,10)===date)out.ewTankDates[id]=date;}
 for(const key of ["ewSchuylerDate","ewLuciusDate","ewMorrisonDate"]){const date=raw?.[key];if(typeof date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date+"T00:00:00Z"))&&new Date(date+"T00:00:00Z").toISOString().slice(0,10)===date)out[key]=date;}
 for(const n of [4,5]){
  const v=raw?.cards41?.[n];
  if(v==="yes"||v==="no")out.cards41[n]=v;
  const period=raw?.seasonPeriods?.[n];
  if(period==="active"||period==="off")out.seasonPeriods[n]=period;
 }
 // Legacy single-card value is only associated with the saved season; never assume combat cards are active.
 if([4,5].includes(season)&&!raw?.cards41&&["yes","no"].includes(raw?.card41))out.cards41[season]=raw.card41;
 const entries=Object.entries(raw?.fronts&&typeof raw.fronts==="object"?raw.fronts:{}).slice(0,100);
 for(const [key,val] of entries){const ids=key.split("|");if(rosterKey(ids)!==key||!(val===""||frontIds.includes(val)&&ids.includes(val)))continue;out.fronts[key]=val}
 for(let n=0;n<3;n++){const v=normalizeTarget(raw?.targets?.[n]);if(v)out.targets[n]=v}
 for(const [key,entry] of Object.entries(raw?.priorityOrders||{}).slice(0,100)){
  const ids=key.split("|");if(rosterKey(ids)!==key||!entry||typeof entry!=="object")continue;
  const valid={};for(const phase of phases){const seq=validPriorityOrder(ids,entry[phase]);if(seq)valid[phase]=seq}if(Object.keys(valid).length)out.priorityOrders[key]=valid;
 }
 for(const [key,entry] of Object.entries(raw?.roleOrders||{}).slice(0,100)){
  const ids=key.split("|"),p=composition(ids);if(rosterKey(ids)!==key||!p||!entry||typeof entry!=="object")continue;
  const valid={};for(const group of ["a","d","s"]){const seq=validRoleOrder(p[group],entry[group]);if(seq)valid[group]=seq}if(Object.keys(valid).length)out.roleOrders[key]=valid;
 }
 return out;
}
function card41Context(season,prefs){
 const relevant=season===4||season===5;
 const period=relevant?(prefs?.seasonPeriods?.[season]??"unknown"):"unavailable";
 return {relevant,period,active:relevant&&period==="active",card:relevant&&period==="active"?(prefs?.cards41?.[season]??"unknown"):"unavailable"};
}
function selectedFront(prefs,ids){const key=rosterKey(ids);return key&&Object.hasOwn(prefs?.fronts??{},key)?prefs.fronts[key]:ids?.slice(0,2).find(id=>frontIds.includes(id))||""}
function automaticSquad(index,prefs){return Number.isInteger(index)&&index>=0&&index<3&&prefs?.mode!=="manual"}
function reserveBlueprints(cost,stock){
 if(!cost)return null;const need=Math.max(0,cost.gearBP??0),have=Math.max(0,stock?.gearBP??0),mythicNeed=Math.max(0,cost.gearMythicBP??0),mythicHave=Math.max(0,stock?.gearMythicBP??0);
 return {legendary:{required:need,held:Math.min(need,have),missing:Math.max(0,need-have)},mythic:{required:mythicNeed,held:Math.min(mythicNeed,mythicHave),missing:Math.max(0,mythicNeed-mythicHave)}};
}


// Target formations are tied to the strategic priority slot T1/T2/T3, not current roster.
function normalizeTarget(raw){
 if(!Array.isArray(raw)||raw.length!==5||raw.some(id=>id!==null&&(typeof id!=="string"||!/^[a-z0-9_-]{1,80}$/.test(id))))return null;
 const used=raw.filter(Boolean);if(new Set(used).size!==used.length)return null;
 return [...raw];
}
function editTarget(raw,index,id){
 const a=normalizeTarget(raw);if(!a||!Number.isInteger(index)||index<0||index>=5||id!==null&&(typeof id!=="string"||!/^[a-z0-9_-]{1,80}$/.test(id)))return null;
 const old=a[index],other=id===null?-1:a.indexOf(id);
 if(other!==-1&&other!==index)a[other]=old;
 a[index]=id;return normalizeTarget(a);
}
const targetPresets={
 tank:[
  ["tankClassic",["murphy","williams","kimberly","stetmann","marshall"]],
  ["tankScarlett",["murphy","scarlett","kimberly","stetmann","marshall"]],
  ["tankScarlettAdam",["kimberly","scarlett","marshall","adam","murphy"]],
  ["tankLuciusStet",["lucius","murphy","stetmann","kimberly","marshall"]],
  ["tankLuciusWilliams",["murphy","williams","kimberly","lucius","marshall"]],
  ["tankLuciusPvE",["williams","lucius","kimberly","stetmann","marshall"]]
 ],
 air:[
  ["airClassic",["carlie","lucius","dva","schuyler","morrison"]],
  ["airMurphy",["lucius","murphy","dva","schuyler","morrison"]],
  ["airAdam",["lucius","adam","dva","schuyler","morrison"]],
  ["airSarah",["carlie","lucius","dva","schuyler","sarah"]],
  ["airMurphySarah",["lucius","murphy","dva","schuyler","sarah"]],
  ["airAdamSarah",["lucius","adam","dva","schuyler","sarah"]]
 ],
 missile:[
  ["missileClassic",["mcgregor","adam","tesla","swift","fiona"]],
  ["missileLucius",["mcgregor","lucius","tesla","swift","adam"]],
  ["missileMurphy",["mcgregor","murphy","tesla","swift","adam"]]
 ]
};
function presets(f){
 const rows=f?targetPresets[f]??[]:Object.values(targetPresets).flat();
 return rows.map(([key,ids])=>({key,ids:[...ids]}));
}
function targetChanges(current,target){
 const a=normalizeTarget(current),b=normalizeTarget(target);
 if(!a||!b)return null;
 return {added:b.filter(id=>id&&!a.includes(id)),removed:a.filter(id=>id&&!b.includes(id)),moved:b.filter((id,i)=>id&&a.includes(id)&&a.indexOf(id)!==i),same:a.every((id,i)=>id===b[i]),complete:b.every(Boolean)};
}
function targetConflicts(squads,prefs,index){
 const own=normalizeTarget(prefs?.targets?.[index]);if(!own)return [];
 const conflicts=[];
 for(let n=0;n<Math.min(3,squads.length);n++){if(n===index)continue;
  const other=normalizeTarget(prefs?.targets?.[n])||squads[n]?.slots||[];
  for(const id of own)if(id&&other.includes(id))conflicts.push({id,team:n});
 }
 return conflicts;
}


// Contextual guidance, never a combat power prediction.
function factionOf(ids,name){
 const p=composition(ids);if(p)return p.f;
 const f={Tank:"tank",Aviation:"air",Missile:"missile"}[name];if(f)return f;
 const counts=Object.entries(base).map(([k,b])=>[k,(ids||[]).filter(id=>[...b.a,...b.d,...b.s,...(k==="tank"?["scarlett"]:k==="air"?["sarah"]:[])].includes(id)).length]).sort((a,b)=>b[1]-a[1]);
 return counts[0][1]>=3&&counts[0][1]>counts[1][1]?counts[0][0]:null;
}
function rankedPresets(ids,name,ctx={}){
 const f=factionOf(ids,name),season=ctx.season,hero=ctx.hero||{},index=ctx.index??0,key=rosterKey(ids);
 const promoted=id=>hero[id]?.rank==="UR";
 const ew=id=>Number(hero[id]?.weapon)||0;
 const tier=r=>{
  const k=r.key,p=composition(r.ids);
  if(p.situation)return 4;
  if(season!=null&&season<3&&k!=="tankClassic"&&k!=="airClassic"&&k!=="missileClassic")return 3;
  if(p.sarah){
   if(index!==0||season!=null&&season<4||ew("morrison")>=20)return 3;
   if(!promoted("sarah"))return 2;
   return season>=4?0:2;
  }
  if(k==="tankScarlett")return season===3&&promoted("scarlett")&&ew("williams")<20?0:season===3?2:3;
  if(k==="tankScarlettAdam")return season===3||season===4||season===5&&ew("stetmann")<20?promoted("scarlett")?1:2:3;
  if(k==="tankLuciusStet"||k==="tankLuciusWilliams")return season>=4&&ew("lucius")>0?1:2;
  if(k==="airMurphy")return season>=4?1:2;
  if(k==="missileLucius")return season===4&&ew("lucius")>=10?0:season>=4?1:2;
  if(k==="missileClassic")return season===4&&ew("lucius")>=10?1:0;
  return 0;
 };
 return presets().filter(r=>r.key!=="missileMurphy").map((r,i)=>({...r,f:composition(r.ids).f,tier:tier(r),current:rosterKey(r.ids)===key,i})).sort((a,b)=>Number(b.f===f)-Number(a.f===f)||Number(a.current)-Number(b.current)||a.tier-b.tier||a.i-b.i);
}
function recommendedPlacement(raw,gear,hero){
 const ids=normalizeTarget(raw),p=composition(ids);
 if(!p)return {ids,status:"unsupported"};
 const attacker={tank:"kimberly",air:"dva",missile:"swift"}[p.f];
 const hybrid=p.type!=="classic"&&p.type!=="scarlett";
 const rearrange=(first,second)=>[first,second,...ids.filter(id=>id!==first&&id!==second)];
 if(p.f==="missile"){
  const adam=hero?.adam;
  if(Number.isInteger(adam?.grade)&&adam.grade>=4)return {ids:rearrange("mcgregor","swift"),status:"ready",attacker:"swift",other:"mcgregor",transfers:[]};
  return {ids:rearrange("mcgregor","adam"),status:Number.isInteger(adam?.grade)?"prepare":"unknown",attacker:"swift",other:"mcgregor",transfers:[]};
 }
 if(!hybrid)return {ids,status:"standard"};
 // Prefer an on-faction defender next to the attacker; the imported defender stays behind.
 const native=p.f==="air"?"lucius":p.type==="scarlettAdam"?"scarlett":p.type==="luciusMurphy"?"williams":"murphy";
 const r=frontline(p,ids,gear,hero,attacker,native);
 if(r?.status==="ready")return {...r,ids:rearrange(native,attacker),attacker};
 const fallback=p.type==="scarlettAdam"?rearrange("murphy","scarlett"):p.type==="luciusStetmann"?rearrange("murphy","williams"):rearrange(p.d[0],p.d[1]);
 return {...r,ids:fallback,attacker,other:native,status:r?.status??"unknown"};
}
// Actual T1-T3 form a shared roster. Extra formations are independent alternatives.
function cloneSquads(squads){return squads.map(q=>({...q,slots:[...q.slots]}))}
function replaceSquadHero(squads,index,slot,id){
 if(!Array.isArray(squads)||!Number.isInteger(index)||!squads[index]||!Number.isInteger(slot)||slot<0||slot>=5||id!==null&&(typeof id!=="string"||!/^[a-z0-9_-]{1,80}$/.test(id)))return null;
 const next=cloneSquads(squads),q=next[index],old=q.slots[slot],moves=[];
 if(id===old)return {squads:next,moves,unchanged:true};
 const same=id===null?-1:q.slots.indexOf(id);
 if(same>=0){q.slots[same]=old;q.slots[slot]=id;moves.push({team:index,slot:same,incoming:old,outgoing:id});return {squads:next,moves}}
 if(id&&index<3){
  const found=[];for(let n=0;n<Math.min(3,next.length);n++){if(n===index)continue;next[n].slots.forEach((v,j)=>{if(v===id)found.push([n,j])})}
  if(found.length>1)return {error:"ambiguous",squads:null,moves:[]};
  if(found.length===1){const [n,j]=found[0],already=old&&next.slice(0,3).some((t,i)=>t.slots.some((v,k)=>v===old&&!(i===index&&k===slot)));
   const incoming=already?null:old;next[n].slots[j]=incoming;moves.push({team:n,slot:j,incoming,outgoing:id});
  }
 }
 q.slots[slot]=id;
 return {squads:next,moves};
}
function repairHybridRoster(squads,season){
 const p=ewPlanningSquads(squads,{},season);if(!p.virtualExchange)return null;
 const next=cloneSquads(squads),n=p.virtualExchange.team-1;
 if(n<1||n>=3||!next[n])return null;
 const slot=next[n].slots.indexOf(p.virtualExchange.outgoing);
 if(slot<0)return null;
 next[n].slots=[...p.squads[n]];
 return {squads:next,moves:[{team:n,slot,incoming:p.virtualExchange.incoming,outgoing:p.virtualExchange.outgoing}]};
}
function applyTargetPlan(squads,index,target){
 const ids=normalizeTarget(target);
 if(!Array.isArray(squads)||!Number.isInteger(index)||index<0||index>=3||!squads[index]||!ids?.every(Boolean))return null;
 const current=normalizeTarget(squads[index].slots);if(!current)return null;
 const next=cloneSquads(squads),moves=[],conflicts=[],donors=[];
 for(const id of ids){
  const found=[];for(let n=0;n<Math.min(3,next.length);n++){if(n===index)continue;next[n].slots.forEach((v,j)=>{if(v===id)found.push([n,j])})}
  if(found.length>1)return {error:"ambiguous",squads:null,moves,conflicts};
  if(found.length===1){const [team,slot]=found[0];donors.push({id,team,slot});conflicts.push({id,team})}
 }
 const removed=current.filter(id=>id&&!ids.includes(id)&&!next.slice(0,3).some((q,n)=>n!==index&&q.slots.includes(id)));
 const remaining=new Set(removed),pairs=new Map();
 // Respect named substitutions even when target placement is reordered.
 const known={scarlett:["williams"],adam:["stetmann","carlie"],sarah:["morrison"],morrison:["sarah"],lucius:["williams","stetmann","murphy","fiona"],murphy:["carlie","fiona","lucius"],williams:["scarlett","lucius"],stetmann:["adam","lucius"],carlie:["murphy","adam"],fiona:["lucius","murphy"]};
 const added=ids.filter(id=>!current.includes(id));
 const bind=(id,old)=>{pairs.set(id,old);remaining.delete(old)};
 // First pair unique documented substitutions across all incoming heroes.
 for(const id of added){const options=[...remaining].filter(x=>known[id]?.includes(x));if(options.length===1&&added.filter(k=>!pairs.has(k)&&known[k]?.includes(options[0])).length===1)bind(id,options[0])}
 // A single incoming/outgoing is unambiguous. For more, only use the
 // explicitly replaced slot; otherwise leave the donor slot free, not a random hero.
 for(const id of added.filter(id=>!pairs.has(id))){const old=current[ids.indexOf(id)];if(remaining.has(old))bind(id,old)}
 const unmatched=added.filter(id=>!pairs.has(id));if(unmatched.length===1&&remaining.size===1)bind(unmatched[0],[...remaining][0]);
 // Prior to V1.14.15 an actual hybrid could have left a duplicate in its donor.
 // Repair the recognized reciprocal case even when the target is already applied.
 const repair=index===0&&rosterKey(ids)===rosterKey(current)?repairHybridRoster(squads):null;
 if(repair){repair.squads[index].slots=[...ids];return {...repair,conflicts}}
 next[index].slots=[...ids];
 for(const d of donors){const incoming=pairs.get(d.id)??null;next[d.team].slots[d.slot]=incoming;moves.push({team:d.team,slot:d.slot,incoming,outgoing:d.id})}
 return {squads:next,conflicts,moves};
}


// Exchange physical gear state; objectives remain attached to hero/slot.
// Unrecorded equipment is not equivalent to an empty slot.
function transferable(v){
 return !!v&&(v.rank==="none"||v.rank==="UR"&&Number.isInteger(v.level)&&v.level>=0&&v.level<=40);
}
function gearExchange(gear,a,b,selected){
 if(!a||!b||a===b||!Object.hasOwn(gear||{},a)||!Object.hasOwn(gear||{},b)||!Array.isArray(selected)||!selected.length||selected.some(x=>!slots.includes(x))||new Set(selected).size!==selected.length)return {ok:false,reason:"selection"};
 const left=gear[a]||{},right=gear[b]||{},afterA={...left},afterB={...right},rows=[];
 for(const slot of selected){
  const x=left[slot],y=right[slot];
  if(!transferable(x)||!transferable(y))return {ok:false,reason:"unknown",slot};
  if(x.goal!=null&&y.rank!=="UR"||y.goal!=null&&x.rank!=="UR")return {ok:false,reason:"goal",slot};
  const move=(source,dest)=>({...source,goal:dest.goal??null,goalStep:dest.goalStep??null});
  afterA[slot]=move(y,x);afterB[slot]=move(x,y);
  rows.push({slot,beforeA:x,beforeB:y,afterA:afterA[slot],afterB:afterB[slot]});
 }
 return {ok:true,gear:{...gear,[a]:afterA,[b]:afterB},rows};
}
function transitionExchanges(current,target,gear,squads,index){
 const ch=targetChanges(current,target);if(!ch?.complete||!ch.added.length||ch.added.length!==ch.removed.length)return {pairs:[],gear};
 const pairs=[],used=new Set();
 // Preserve explicit role substitutions when there are two changes; do not guess arbitrary pairs.
 const known={scarlett:["williams"],adam:["stetmann","carlie"],sarah:["morrison"],morrison:["sarah"],lucius:["williams","stetmann","murphy","fiona"],murphy:["carlie","fiona","lucius"],williams:["scarlett","lucius"],stetmann:["adam","lucius"],carlie:["murphy","adam"],fiona:["lucius","murphy"]};
 for(const to of ch.added){
  const available=ch.removed.filter(id=>!used.has(id));
  const options=available.filter(id=>known[to]?.includes(id));
  const from=ch.added.length===1?available[0]:options.length===1?options[0]:null;
  if(!from)continue;used.add(from);
  const conflicts=(squads||[]).flatMap((q,i)=>i!==index&&i<3&&q.slots?.includes(from)?[i]:[]);
  if(conflicts.length){pairs.push({from,to,slots:[],reason:"otherSquad",conflicts});continue}
  const candidates=[],unknown=[];
  for(const slot of slots){
   const x=gear?.[from]?.[slot],y=gear?.[to]?.[slot];
   if(!transferable(x)||!transferable(y)){unknown.push(slot);continue}
   const value=v=>v.rank==="none"?-1:gearValue(v);
   const v1=value(x),v2=value(y);
   if(v1!==null&&v2!==null&&v1>v2&&gearExchange(gear,from,to,[slot]).ok)candidates.push(slot);
  }
  pairs.push({from,to,slots:candidates,unknown});
 }
 let projected=gear;for(const p of pairs)if(p.slots.length){const r=gearExchange(projected,p.from,p.to,p.slots);if(r.ok)projected=r.gear}
 return {pairs,gear:projected};
}


// Persist complete permutations, never partial lists or duplicate upgrades.
function validPriorityOrder(ids,seq){
 if(!rosterKey(ids)||!Array.isArray(seq)||seq.length!==20)return null;
 const allowed=new Set(ids.flatMap(id=>slots.map(slot=>id+":"+slot)));
 if(seq.some(k=>typeof k!=="string"||!allowed.has(k))||new Set(seq).size!==20)return null;
 return [...seq];
}
function validRoleOrder(ids,seq){
 return Array.isArray(seq)&&seq.length===ids.length&&new Set(seq).size===ids.length&&seq.every(id=>ids.includes(id))?[...seq]:null;
}
function priorityKey(item){return item.id+":"+item.slot}
function priorityItem(key){const i=key.lastIndexOf(":");return {id:key.slice(0,i),slot:key.slice(i+1)}}
function strategyOrder(ids,phase,prefs,opts={}){
 const key=rosterKey(ids);if(!key||!phases.includes(phase))return null;
 const custom=opts.ignoreCustom?null:validPriorityOrder(ids,prefs?.priorityOrders?.[key]?.[phase]);
 if(custom)return {source:"custom",items:custom.map(priorityItem)};
 const p=composition(ids);if(!p)return null;
 const roles=opts.ignoreRoles?{}:prefs?.roleOrders?.[key]||{},profile={...p};
 let changed=false;
 for(const group of ["a","d","s"]){const seq=validRoleOrder(p[group],roles[group]);if(seq){profile[group]=seq;changed||=seq.some((x,i)=>x!==p[group][i])}}
 const seq=order(profile,phase,opts);
 return seq?{source:changed?"roles":"default",items:seq}:null;
}
function prioritySeed(ids,phase,prefs,opts={}){
 const r=strategyOrder(ids,phase,prefs,opts);
 // For atypical rosters, use an explicitly neutral editable starting list.
 return r?r.items.map(priorityKey):rosterKey(ids)&&phases.includes(phase)?ids.flatMap(id=>slots.map(slot=>id+":"+slot)):null;
}
function movePriority(seq,from,to){
 if(!Array.isArray(seq)||!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=seq.length||to>=seq.length)return null;
 const next=[...seq];next.splice(to,0,next.splice(from,1)[0]);return next;
}
function strategyMilestone(ids,gear,prefs,opts={}){
 if(!rosterKey(ids))return {status:"unsupported"};
 for(const phase of phases){
  const seq=strategyOrder(ids,phase,prefs,opts);if(!seq)return {status:"unsupported",phase};
  const target=phase[0]==="l"?Number(phase.slice(1)):40+Number(phase.slice(1));
  for(const item of seq.items){
   const v=gear?.[item.id]?.[item.slot],value=gearValue(v);
   if(target<=40&&v?.rank==="UR"&&Number.isInteger(v.level)&&v.level>=target)continue;
   if(value===null)return {status:"unknown",phase,source:seq.source,...item};
   if(value<target)return {status:"next",phase,source:seq.source,...item,target,value};
  }
 }
 return {status:"complete"};
}


// Allocation engine: only current T1-T3; future formations remain a separate simulation.
// Gold is deliberately not a tracked or blocking equipment resource.
const budgetKeys=["gearOre","gearCeramic","gearBP","gearMythicBP"];
function progressValue(v){if(v?.rank==="UR"&&v.level<40&&Number.isInteger(v.level)&&v.level>=0)return v.level;return gearValue(v)}
function costBetween(costFn,v,target){
 const n=progressValue(v);if(n===null||target<=n)return null;
 const c=costFn("UR",v.level,Math.min(40,target),v.level===40?v.step:0,Math.max(0,target-40));
 return c&&budgetKeys.every(k=>Number.isFinite(c[k])&&c[k]>=0)?Object.fromEntries(budgetKeys.map(k=>[k,c[k]])):null;
}
function budgetCheck(cost,stock){
 const missing={},unknown=[];
 for(const k of budgetKeys){if(!cost[k])continue;const n=stock?.[k];if(!Number.isFinite(n)||n<0)unknown.push(k);else if(n<cost[k])missing[k]=cost[k]-n}
 return {ready:!unknown.length&&!Object.keys(missing).length,missing,unknown};
}
function gearAction(team,item,target,gear,stock,costFn,kind,goal=target){
 const v=gear?.[item.id]?.[item.slot],value=progressValue(v),cost=costBetween(costFn,v,target);
 if(!cost)return null;
 return {team,id:item.id,slot:item.slot,phase:item.phase,source:item.source,from:value,target,goal,kind,cost,...budgetCheck(cost,stock)};
}
function pendingFor(ids,gear,prefs,opts,filter){
 for(const phase of phases){
  if(!filter(phase))continue;
  const r=strategyOrder(ids,phase,prefs,opts);if(!r)return {status:"unsupported",phase};
  const target=phase[0]==="l"?Number(phase.slice(1)):40+Number(phase.slice(1));
  for(const item of r.items){
   const v=gear?.[item.id]?.[item.slot];
   if(target<=40&&v?.rank==="UR"&&Number.isInteger(v.level)&&v.level>=target)continue;
   const value=progressValue(v);
   if(value===null)return {status:"unknown",phase,...item};
   if(value<target)return {status:"next",phase,source:r.source,...item,target,value};
  }
 }
 return {status:"complete"};
}
function nextGearAction(squads,gear,prefs,stock,costFn){
 if(prefs?.mode==="manual")return {status:"manual"};
 if(typeof costFn!=="function")return {status:"unsupported"};
 const teams=(squads||[]).slice(0,3).map(q=>q?.slots||[]);
 if(!teams.length)return {status:"incomplete",team:0};
 const gates=teams.map(ids=>gate(gear,ids)),reservations=[],waiting=[];
 const result=(action,extra={})=>({status:action?.ready?"ready":action?"waiting":"complete",action:action||null,reservations,waiting,...extra});
 const issue=(team,m)=>({...m,status:m.status==="unknown"?"unknown":m.status==="unsupported"?"unsupported":"incomplete",team,reservations,waiting});
 const seen=new Set(),duplicates=[];
 for(let i=0;i<teams.length;i++)for(const id of teams[i])if(id){if(seen.has(id))duplicates.push(id);seen.add(id)}
 if(duplicates.length)return {status:"conflict",ids:[...new Set(duplicates)],reservations,waiting};
 const opts=ids=>({front:selectedFront(prefs,ids)});
 const checked=(i,filter)=>rosterKey(teams[i])?pendingFor(teams[i],gear,prefs,opts(teams[i]),filter):{status:"incomplete"};
 const act=(i,m,target,kind,goal=target)=>gearAction(i,m,target,gear,stock,costFn,kind,goal);
 // A mythic promotion may jump ahead of legendary work, but only on the earliest
 // eligible team and on the first already-4-star item in its mythic order.
 for(let i=0;i<teams.length;i++){
  if(!gates.slice(0,i).every(g=>g.mythicDone))break;
  if(gates[i].mythicDone)continue;
  if(i>0&&!gates.every(g=>g.level40))break;
  const ids=teams[i],seq=strategyOrder(ids,"p25",prefs,opts(ids));
  if(seq){
   const item=seq.items.find(x=>{const n=progressValue(gear?.[x.id]?.[x.slot]);return n!==null&&n>=60&&n<65});
   if(item){const a=act(i,{...item,phase:"p25",source:seq.source},65,"mythic");
    if(a?.ready)return result(a);
    if(a&&a.cost.gearMythicBP){reservations.push({team:i,id:a.id,slot:a.slot,key:"gearMythicBP",required:a.cost.gearMythicBP,held:Number.isFinite(stock?.gearMythicBP)?Math.min(stock.gearMythicBP,a.cost.gearMythicBP):null});waiting.push(a)}
   }
  }
  break;
 }
 function main(i,levelOnly=false){
  const m=checked(i,p=>!levelOnly||p[0]==="l");if(m.status!=="next")return m;
  const a=act(i,m,m.target,m.phase[0]==="l"?"level":m.phase==="p25"?"mythic":"promotion");
  if(!a)return {...m,status:"unknown"};
  if(a.ready)return {status:"ready",action:a};
  if(a.kind==="level")return {status:"waiting",action:a};
  const planKey=a.kind==="mythic"?"gearMythicBP":"gearBP",required=a.cost[planKey];
  if(required&&!reservations.some(r=>r.team===i&&r.key===planKey))reservations.push({team:i,id:a.id,slot:a.slot,key:planKey,required,held:Number.isFinite(stock?.[planKey])?Math.min(stock[planKey],required):null});
  // Do not spend a cheaper legendary star when the whole intended milestone is unfunded.
  if(a.unknown.includes(planKey)||!a.missing[planKey])return {status:"waiting",action:a};
  if(!waiting.some(w=>w.team===i&&w.id===a.id&&w.slot===a.slot&&w.target===a.target))waiting.push(a);
  return {status:"blockedPlans",action:a,phase:m.phase};
 }
 function prepare(i,phase){
  if(!rosterKey(teams[i]))return {status:"incomplete"};
  const seq=strategyOrder(teams[i],phase,prefs,opts(teams[i]));if(!seq)return {status:"unsupported",phase};
  for(const item of seq.items){
   const v=progressValue(gear?.[item.id]?.[item.slot]);
   if(v===null)return {status:"unknown",...item,phase};
   if(v<40)return {status:"incomplete",...item,phase};
   if(v===65||(v-40)%5===4)continue;
   const target=40+Math.floor((v-40)/5)*5+4,a=act(i,{...item,phase,source:seq.source},target,"prepare");
   if(!a||a.cost.gearBP||a.cost.gearMythicBP)return {status:"unknown",...item,phase};
   return {status:a.ready?"ready":"waiting",action:a};
  }
  return {status:"complete"};
 }
 function resolve(i,m){if(m.status==="ready"||m.status==="waiting")return result(m.action);if(m.status==="complete"||m.status==="blockedPlans")return null;return issue(i,m)}
 // T1 always returns to the front of the queue.
 const first=main(0);let r=resolve(0,first);if(r)return r;
 if(first.status==="blockedPlans"){
  r=resolve(0,prepare(0,first.phase));if(r)return r;
  if(!gates[0].prepared)return {status:"incomplete",team:0,reservations,waiting};
 }
 // T2 and T3 reach exactly level 40 before their promotion preparation.
 for(let i=1;i<teams.length;i++){r=resolve(i,main(i,true));if(r)return r}
 // A later team's legendary plans cannot be spent until previous teams have
 // all reached 4 stars + 4/5; mythic plans need all earlier teams mythic.
 for(let i=1;i<teams.length;i++){
  const m=checked(i,p=>p[0]==="p");
  if(m.status==="complete")continue;
  if(m.status!=="next")return issue(i,m);
  const allow=m.phase==="p25"?gates.slice(0,i).every(g=>g.mythicDone):gates.slice(0,i).every(g=>g.legendaryDone);
  if(allow){const next=main(i);r=resolve(i,next);if(r)return r;if(next.status==="complete")continue}
  r=resolve(i,prepare(i,m.phase));if(r)return r;
  if(!gates[i].prepared)return {status:"incomplete",team:i,reservations,waiting};
 }
 if(waiting.length)return result(waiting[0]);
 return {status:gates.every(g=>g.mythicDone)?"complete":"locked",reservations,waiting};
}
function simulateGearProgress(squads,gear,prefs,stock,costFn,limit=3){
 let projected=gear,budget={...stock};const actions=[];let next;
 const n=Math.max(1,Math.min(10,Number.isInteger(limit)?limit:3));
 for(let j=0;j<=n;j++){
  next=nextGearAction(squads,projected,prefs,budget,costFn);
  if(j===n||next.status!=="ready")break;
  const a=next.action,old=projected[a.id][a.slot],v={...old,level:Math.min(40,a.target),step:Math.max(0,a.target-40)};
  delete v.stepEstimated;
  projected={...projected,[a.id]:{...projected[a.id],[a.slot]:v}};
  for(const k of budgetKeys)if(a.cost[k])budget[k]-=a.cost[k];
  actions.push({...a,reservations:next.reservations,waiting:next.waiting});
 }
 return {actions,next,remaining:budget};
}


// Three independent forecasts from the real state. They are NOT an additive spending plan.
function gearForecasts(squads,gear,prefs,stock,costFn,always=false){
 if(prefs?.mode==="manual"||typeof costFn!=="function")return {status:"hidden"};
 const teams=(squads||[]).slice(0,3).map(q=>q?.slots||[]),gates=teams.map(ids=>gate(gear,ids));
 if(!always&&!teams.some(ids=>ids.some(id=>slots.some(slot=>(progressValue(gear?.[id]?.[slot])??-1)>=50))))return {status:"hidden"};
 const all=teams.flat().filter(Boolean);if(new Set(all).size!==all.length)return {status:"conflict",ids:[...new Set(all.filter((id,i)=>all.indexOf(id)!==i))]};
 const opts=ids=>({front:selectedFront(prefs,ids)});
 const sequence=(i,phase)=>strategyOrder(teams[i],phase,prefs,opts(teams[i]));
 const action=(i,item,phase,source,target,kind,goal=target)=>gearAction(i,{...item,phase,source},target,gear,stock,costFn,kind,goal);
 const itemIssue=(i,item,phase)=>({status:"unknown",team:i,id:item.id,slot:item.slot,phase});
 const locked=(a,reason)=>({status:"locked",action:a,reason});
 const row=a=>({status:a?.ready?"ready":a?"waiting":"unknown",action:a});
 const checkTeam=i=>!rosterKey(teams[i])?{status:"incomplete",team:i}:null;
 function mythic(){
  const i=gates.findIndex(g=>!g.mythicDone);if(i<0)return {status:"complete"};
  const bad=checkTeam(i);if(bad)return bad;
  const r=sequence(i,"p25");if(!r)return {status:"unsupported",team:i,phase:"p25"};
  let future=null,unknown=null;
  for(const item of r.items){
   const n=progressValue(gear?.[item.id]?.[item.slot]);
   if(n===null){unknown??=item;continue}
   if(n>=65)continue;
   if(n>=60){
    const a=action(i,item,"p25",r.source,65,"mythic");
    return i>0&&!gates.every(g=>g.level40)?locked(a,"levels"):row(a);
   }
   future??=item;
  }
  if(unknown)return itemIssue(i,unknown,"p25");
  if(future){const a=action(i,future,"p25",r.source,65,"mythic");return locked(a,"fourStars")}
  return {status:"complete"};
 }
 function legendary(){
  for(let i=0;i<teams.length;i++){
   const bad=checkTeam(i);if(bad)return bad;
   const m=pendingFor(teams[i],gear,prefs,opts(teams[i]),p=>p==="p10"||p==="p20");
   if(m.status==="complete")continue;
   if(m.status!=="next")return {...m,team:i};
   const v=progressValue(gear?.[m.id]?.[m.slot]);
   if(v<40)return {status:"locked",team:i,id:m.id,slot:m.slot,reason:"levels"};
   const star=40+(Math.floor((v-40)/5)+1)*5;
   const a=action(i,m,m.phase,m.source,star,"promotion",m.target);
   if(!a)return itemIssue(i,m,m.phase);
   const full=costBetween(costFn,gear[m.id][m.slot],m.target);
   a.milestoneCost=full;
   a.milestoneBudget=budgetCheck(full,stock);
   if(i>0&&(!gates.slice(0,i).every(g=>g.legendaryDone)||!gates.every(g=>g.level40)))return locked(a,"earlierTeams");
   // A funded individual star is not permission to consume reserved plans for a two-star milestone.
   if(!a.milestoneBudget.ready)return {status:"waiting",action:a,reason:"milestone"};
   return row(a);
  }
  return {status:"complete"};
 }
 function preparation(){
  for(let i=0;i<teams.length;i++){
   if(gates[i].prepared)continue;
   const bad=checkTeam(i);if(bad)return bad;
   if(!gates[i].level40){const m=pendingFor(teams[i],gear,prefs,opts(teams[i]),p=>p[0]==="l");if(m.status!=="next")return {...m,team:i};const a=action(i,m,m.phase,m.source,m.target,"level");return i>0&&!gates[0].prepared?locked(a,"earlierTeams"):row(a)}
   if(i>0&&!gates.every(g=>g.level40)){
    const n=gates.findIndex((g,k)=>k>i&&!g.level40);
    if(n>=0&&gates[0].prepared&&gates.slice(1,n).every(g=>g.level40)){const issue=checkTeam(n);if(issue)return issue;const x=pendingFor(teams[n],gear,prefs,opts(teams[n]),p=>p[0]==="l");if(x.status!=="next")return {...x,team:n};return row(action(n,x,x.phase,x.source,x.target,"level"))}
    return {status:"locked",team:i,reason:"levels"};
   }
   const m=pendingFor(teams[i],gear,prefs,opts(teams[i]),p=>p[0]==="p");
   if(m.status!=="next")return {...m,team:i};
   const r=sequence(i,m.phase);if(!r)return {status:"unsupported",team:i,phase:m.phase};
   for(const item of r.items){
    const v=progressValue(gear?.[item.id]?.[item.slot]);
    if(v===null)return itemIssue(i,item,m.phase);
    if(v===65||(v-40)%5===4)continue;
    const target=40+Math.floor((v-40)/5)*5+4,a=action(i,item,m.phase,r.source,target,"prepare");
    if(!a||a.cost.gearBP||a.cost.gearMythicBP)return itemIssue(i,item,m.phase);
    return row(a);
   }
  }
  return {status:"complete"};
 }
 return {status:"active",mythic:mythic(),legendary:legendary(),preparation:preparation()};
}


// EW reference from Dokfa, 2026-12-08. Full classic teams, all weapons released.
// Allocation across squads, early-season savings and hybrid priorities deliberately not decided.
const ewOrders=Object.freeze({
 tank:Object.freeze(["kimberly","murphy","marshall","williams","stetmann"]),
 air:Object.freeze(["dva","lucius","schuyler","morrison","carlie"]),
 missile:Object.freeze(["tesla","swift","adam","mcgregor","fiona"])
});
const ewMissile30=Object.freeze(["swift","tesla","adam","mcgregor","fiona"]);
const ewMissileTimeline=Object.freeze(["tesla","swift","mcgregor","adam","fiona"]);
const ewMilestones=Object.freeze([10,20,30]);
const ewOrientations=Object.freeze(["focus","balanced","multi"]);
function ewReference(ids){
 const p=composition(ids);if(!p)return null;
 if(p.f==="tank"&&["luciusWilliams","scarlettAdam"].includes(p.type))return {f:"tank",order:p.type==="luciusWilliams"?["kimberly","murphy","marshall","lucius","stetmann"]:["kimberly","murphy","marshall","adam"],tankType:p.type,provisional30:false};
 if(p.f==="air"&&(p.type==="classic"||p.type==="murphy"))return {f:"air",order:ewOrders.air.map(id=>id==="carlie"&&p.type==="murphy"?"murphy":id),provisional30:false,sarah:p.sarah,hybrid:p.type==="murphy"};
 if(p.f==="missile"&&["lucius","murphy"].includes(p.type))return {f:"missile",order:[...ewOrders.missile],order30:[...ewMissile30],missileType:p.type,provisional30:false};
 if(p.type!=="classic"||p.sarah)return null;
 return {f:p.f,order:[...ewOrders[p.f]],...(p.f==="missile"?{order30:[...ewMissile30]}:{}),provisional30:false};
}

function ewTankPlan(ids,entries={},context={}){
 const current=composition(ids),target=composition(context.target),supported=["classic","luciusWilliams","scarlettAdam"];
 if(current?.f!=="tank"||!supported.includes(current.type))return null;
 const season=context.season;
 // Only a supported target changes investment advice, not the actual squad.
 const chosen=target?.f==="tank"&&supported.includes(target.type)&&((target.type==="luciusWilliams"&&season>=3)||(target.type==="scarlettAdam"&&season>=3)||target.type==="classic"&&current.type==="classic")?target:current;
 const type=chosen.type,hybrid=type!=="classic";
 const order=type==="luciusWilliams"?["kimberly","murphy","marshall","lucius","stetmann"]:type==="scarlettAdam"?["kimberly","murphy","marshall","adam"]:["kimberly","murphy","marshall","williams","stetmann"];
 const first=Object.fromEntries(order.map(id=>[id,["lucius","adam"].includes(id)?10:20]));
 const late=(context.tank30==="offense"?["kimberly","marshall","murphy"]:["kimberly","murphy","marshall"]).concat(type==="classic"?["williams","stetmann"]:type==="luciusWilliams"?["stetmann"]:[]);
 const unavailable=order.filter(id=>entries[id]?.released!==true);
 const future=unavailable.length?{id:unavailable[0],target:first[unavailable[0]]}:null;
 function step(id,target){
  const e=entries[id],level=e?.level;
  if(e?.released!==true)return null;
  if(!Number.isInteger(level)||level<0||level>30)return {status:"unknown",id,target};
  if(level>=target)return null;
  if(e.minimum===true||e.grade==null)return {status:"unknown",id,target};
  if(e.grade!==5)return {status:"grade",id,target,from:level};
  return {status:"next",id,target,from:level};
 }
 const extra={tankType:type,tankOrder:order,tankHybrid:hybrid,tankFuture:future,tankTransition:chosen.type!==current.type,tankAging:type==="scarlettAdam"&&season>=5};
 // Catch-up in waves when every weapon in the intended composition is available.
 // During releases, finish the currently released weapons to their first team milestone.
 const early=unavailable.length>0&&season>=1&&season<=5;
 const firstPairs=early?order.flatMap(id=>[10,...(first[id]===20?[20]:[])].map(n=>[id,n])):[10,20].flatMap(n=>order.filter(id=>first[id]>=n).map(id=>[id,n]));
 for(const [id,n] of firstPairs){const m=step(id,n);if(m)return {...m,...extra,tankReserveOptional:false}}
 for(const id of late){const m=step(id,30);if(m)return {...m,...extra,tankReserveOptional:!!future}}
 for(const id of order.filter(id=>["lucius","adam"].includes(id))){const n=context.hybridGoals?.[id]||10,m=step(id,n);if(m)return {...m,...extra,tankReserveOptional:!!future}}
 if(future)return {status:"timeline",unavailable,...extra,tankReserveOptional:false};
 return {status:hybrid?"tankHybridReady":"complete",...extra,tankReserveOptional:false};
}


// Optional Lucius is independent of the classic five-hero completion target.
// Preserve the EW order of any unambiguous four-native/one-imported
// secondary squad. Keep explicitly supported formations and their orders first.
function ewSecondaryReference(ids){
 const ref=ewReference(ids);if(ref)return ref;
 if(!rosterKey(ids))return null;
 const matches=Object.entries(ewOrders).filter(([f,order])=>order.filter(id=>ids.includes(id)).length===4);
 if(matches.length!==1)return null;
 const [f,order]=matches[0],foreign=ids.find(id=>!order.includes(id));
 if(!Object.values(ewOrders).some(list=>list.includes(foreign)))return null;
 return {f,order:[...order.filter(id=>ids.includes(id)),foreign],...(f==="missile"?{order30:[...ewMissile30]}:{}),provisional30:false};
}
function ewSquadWave(ids,entries={},target=10,context={}){
 const ref=ewSecondaryReference(ids);
 if(!rosterKey(ids)||![10,20,30].includes(target))return {status:"unknown",target};
 const p=composition(ids);
 const f=p?.f??ref?.f;
 const base=target===30&&f==="tank"&&context.tank30==="offense"?["kimberly","marshall","murphy","williams","stetmann"]:target===30&&ref?.order30?ref.order30:ref?.order;
 const order=context.onlyIds?context.onlyIds.filter(id=>ids.includes(id)):base?[...base.filter(id=>ids.includes(id)),...ids.filter(id=>!base.includes(id))]:ids;
 // Imported defenders retain their earlier EW10 recommendation; native weapons follow the waves.
 const selected=target>10&&f?order.filter(id=>ewOrders[f].includes(id)):order;
 if(!selected.length)return {status:"complete",target};
 let available=0;
 for(const id of selected){
  const e=entries[id];
  if(e?.released===false)continue;
  if(e?.released!==true)return {status:"unknown",id,target};
  available++;
  if(!Number.isInteger(e.level)||e.level<0||e.level>30||e.minimum&&e.level<target||e.grade==null&&e.level<target)return {status:"unknown",id,target};
  if(e.level>=target)continue;if(e.grade!==5)return {status:"grade",id,target};
  return {status:"next",id,target,from:e.level};
 }
 return {status:available?"complete":"unknown",target};
}
function ewFirstWave(ids,entries={}){return ewSquadWave(ids,entries,10)}
function ewMissilePlan(ids,entries={},context={}){
 const ref=ewReference(ids);if(ref?.f!=="missile")return null;
 const season=context.season,target=composition(context.target),actual=ref.missileType||"classic";
 const wantLucius=(actual==="lucius"||target?.f==="missile"&&target.type==="lucius"||context.keepLucius===true)&&!context.luciusConflict;
 const unavailable=ewMissileTimeline.filter(id=>entries[id]?.released!==true);
 const futureList=unavailable.map(id=>({id,target:20}));
 if(wantLucius&&season>=3&&entries.lucius?.released!==true){
  const insert=futureList.findIndex(x=>["adam","fiona"].includes(x.id));
  futureList.splice(insert<0?futureList.length:insert,0,{id:"lucius",target:10});
 }
 const future=futureList[0]??null;
 // Before S4, a planned hybrid must cover both the new defender and Adam.
 const extraReserve=future?.id==="lucius"&&futureList.some(x=>x.id==="adam")?[{id:"adam",target:20}]:[];
 const extra={missileFuture:future,missileExtraReserve:extraReserve,missileReserveOptional:false,missileLucius:wantLucius,missileType:actual,missileLuciusConflict:!!context.luciusConflict};
 function step(id,target){
  const e=entries[id],level=e?.level;
  if(e?.released!==true)return null;
  if(!Number.isInteger(level)||level<0||level>30)return {status:"unknown",id,target};
  if(level>=target)return null;
  if(e.minimum===true||e.grade==null)return {status:"unknown",id,target};
  if(e.grade!==5)return {status:"grade",id,target,from:level};
  return {status:"next",id,target,from:level};
 }
 const first=unavailable.length?ewMissileTimeline.flatMap(id=>[[id,10],[id,20]]):[10,20].flatMap(n=>ref.order.map(id=>[id,n]));
 for(const [id,n] of first){const m=step(id,n);if(m)return {...m,...extra}}
 if(actual==="murphy"){const m=step("murphy",10);if(m)return {...m,...extra}}
 if(wantLucius&&season>=4){const m=step("lucius",10);if(m)return {...m,...extra,missileReserveOptional:!!future}}
 // Fiona gets EW20 first, even if Lucius is still in the active formation.
 if(wantLucius&&season>=5&&entries.fiona?.released===true){
  const m=step("lucius",20);if(m)return {...m,...extra};
 }
 if(!Number.isInteger(season)||season<3)return {status:"timeline",unavailable,...extra,missileWait30:true};
 for(const id of ewMissile30){
  if(entries[id]?.released!==true)break;
  const m=step(id,30);if(m)return {...m,...extra,missileReserveOptional:!!future};
 }
 if(future)return {status:"timeline",unavailable,...extra};
 if(actual==="murphy"){const m=step("murphy",context.hybridGoals?.murphy||10);if(m)return {...m,...extra}}
 if(wantLucius&&season>=5&&entries.lucius?.released===true){
  const m=step("lucius",30);
  if(m){
   if(context.t2Wave?.status!=="complete")return {status:"missileT2",...extra,t2Wave:context.t2Wave??{status:"unknown"}};
   return {...m,...extra,missileLuciusOptional:true};
  }
 }
 return {status:"complete",...extra};
}

function ewLocalMilestone(ids,entries={},context={}){
 const ref=ewReference(ids);if(!ref)return {status:"unsupported"};
 if(ref.f==="tank"&&context.season!=null)return ewTankPlan(ids,entries,context);
 if(ref.f==="missile")return ewMissilePlan(ids,entries,context);
 const season=context.season,air=ref.f==="air",target=composition(context.target),hybrid=air&&(ref.hybrid||target?.f==="air"&&target.type==="murphy"),defender=ref.hybrid?"murphy":"carlie";
 const unavailable=ref.order.filter(id=>entries[id]?.released!==true);
 function step(id,target){
  const e=entries[id],level=e?.level;
  if(e?.released!==true)return null;
  if(!Number.isInteger(level)||level<0||level>30)return {status:"unknown",id,target};
  if(level>=target)return null;
  if(e.minimum===true||e.grade==null)return {status:"unknown",id,target};
  if(e.grade!==5)return {status:"grade",id,target,from:level};
  return {status:"next",id,target,from:level,provisional:target===30&&ref.provisional30};
 }
 const seq=pairs=>{for(const [id,n] of pairs){const m=step(id,n);if(m)return m}return null};
 const ready=(id,n)=>entries[id]?.released===true&&entries[id]?.level>=n;
 if(air&&([1,2,3,4].includes(season)||season===5&&unavailable.length||ref.hybrid||ref.sarah)){
  const first=["dva",defender,"schuyler","lucius","morrison"].flatMap(id=>id==="murphy"?[[id,10]]:[[id,10],[id,20]]);
  const m=seq(first);if(m)return m;
  const reserveSchuyler=[2,3].includes(season)&&ready("dva",20)&&ready(defender,ref.hybrid?10:20)&&entries.schuyler?.released!==true&&entries[defender]?.released===true;
  const reserveLucius=[3,4].includes(season)&&ready("dva",20)&&ready(defender,ref.hybrid?10:20)&&ready("schuyler",20)&&entries.lucius?.released!==true;
  if(entries.lucius?.released===true){
   if(hybrid&&season>=4){const x=step("murphy",10);if(x)return x}
   const x=seq([["dva",30],["lucius",30],["schuyler",30]]);
   const reserveMorrison=!entries.morrison?.released&&[4,5].includes(season);
   if(x)return {...x,reserveMorrison};
   if(reserveMorrison)return {status:"timeline",unavailable,earlyAir:true,reserveMorrison};
   if(entries.morrison?.released){
    const y=seq([["morrison",30],...(ref.hybrid?[]:[["carlie",30]])]);if(y)return y;
    if(ref.hybrid){const z=step("murphy",context.hybridGoals?.murphy||10);if(z)return z}
    return {status:"complete",hybrid:ref.hybrid};
   }
  }
  return {status:"timeline",unavailable,earlyAir:true,reserveSchuyler,reserveLucius};
 }
 if(unavailable.length)return {status:"timeline",unavailable};
 if(air&&hybrid&&season>=4){const m=step("murphy",10);if(m)return m}
 for(const target of ewMilestones)for(const id of ref.order){const m=step(id,target);if(m)return m}
 return {status:"complete"};
}
// Common secondary-team gates use actual equipped heroes, not planned levels or faction.
function ewSquadCounts(ids,entries={}){
 if(!rosterKey(ids))return {valid:false,n20:0,n30:0,n10:0,unknown:5,unreleased:0};
 let n20=0,n30=0,n10=0,unknown=0,unreleased=0;
 for(const id of ids){const e=entries[id];if(!e||e.released!==true){if(e?.released===false)unreleased++;else unknown++;continue}
  if(!Number.isInteger(e.level)||e.level<0||e.level>30){unknown++;continue}
  if(e.level>=10)n10++;if(e.level>=20)n20++;if(e.level>=30)n30++;
 }
 return {valid:true,n20,n30,n10,unknown,unreleased};
}

// Confirmed essential pairs; third priority is stronger in Tank/Air than Missile.
const ewCore30=Object.freeze({tank:Object.freeze(["kimberly","murphy"]),air:Object.freeze(["dva","lucius"]),missile:Object.freeze(["swift","tesla"])});
const ewThird30=Object.freeze({tank:"marshall",air:"schuyler",missile:"adam"});
function ewCoreStatus(ids,entries={}){
 const p=composition(ids)||ewSecondaryReference(ids),core=p?ewCore30[p.f].filter(id=>ids.includes(id)):[],third=p&&ids.includes(ewThird30[p.f])?ewThird30[p.f]:null;
 const maxed=id=>entries[id]?.released===true&&Number.isInteger(entries[id]?.level)&&entries[id].level===30;
 return {ids:core,missing:core.filter(id=>!maxed(id)),third,thirdMissing:!!third&&!maxed(third),thirdStrong:!!third&&p.f!=="missile",faction:p?.f??null,provisional:false};
}
function ewAwakeningMilestone(ids,entries={},season,{all=false}={}){
 if(!(season>=6)||!rosterKey(ids))return null;
 const ref=ewSecondaryReference(ids),order=ref?[...ref.order.filter(id=>ids.includes(id)),...ids.filter(id=>!ref.order.includes(id))]:ids;
 const eligible=order.filter(id=>entries[id]?.awakeningSeason<=season&&entries[id]?.released===true);
 if(!eligible.length)return null;
 const ready=id=>Number.isInteger(entries[id].level)&&entries[id].level>=20;
 if(!all&&eligible.some(ready))return null;
 const id=eligible.find(id=>!ready(id));if(!id)return null;
 const e=entries[id],target=20;
 if(!Number.isInteger(e.level)||e.minimum||e.grade==null)return {status:"unknown",id,target,awakening:true};
 if(e.grade!==5)return {status:"grade",id,target,awakening:true};
 return {status:"next",id,target,from:e.level,awakening:true};
}
// Post-T1 plan: one shared-stock priority, recalculated from actual levels.
function ewAdvancedSecondary(t2,t3,entries={},context={}){
 const {orientation="focus",season,tank30}=context,balanced=orientation!=="focus";
 const w=(ids,n,onlyIds)=>ewSquadWave(ids,entries,n,{tank30,onlyIds});
 const a2=w(t2,10),a3=w(t3,10),b2=w(t2,20),b3=w(t3,20),c2=w(t2,30),c3=w(t3,30);
 const awaken2=ewAwakeningMilestone(t2,entries,season,{all:true}),awaken3=ewAwakeningMilestone(t3,entries,season,{all:true});
 const core=ewCoreStatus(t2,entries);
 const important=[...core.ids,...(core.thirdStrong&&core.third?[core.third]:[])];
 const key2=important.length?w(t2,30,important):c2;
 const done=x=>x.status==="complete";
 const pick=(team,wave,phase)=>({team,wave,phase});
 if(!done(a2))return pick(2,a2,"first2");
 if(balanced){
  if(!done(a3))return pick(3,a3,"first3");
  if(awaken2)return pick(2,awaken2,"awakening");
  if(awaken3)return pick(3,awaken3,"awakening");
  if(!done(b2)||!done(b3)){
   const n2=ewSquadCounts(t2,entries).n20,n3=ewSquadCounts(t3,entries).n20;
   return !done(b2)&&(done(b3)||n2<=n3)?pick(2,b2,"balanced20"):pick(3,b3,"balanced20");
  }
  if(!done(c2))return pick(2,c2,"finish2");
  if(!done(c3))return pick(3,c3,"finish3");
 }else{
  if(awaken2)return pick(2,awaken2,"awakening");
  if(!done(b2))return pick(2,b2,"second2");
  // A viable T3 EW10 takes precedence over every new secondary EW30, even in focus mode.
  if(!done(a3))return pick(3,a3,"first3");
  if(!done(key2))return pick(2,key2,"core2");
  if(awaken3)return pick(3,awaken3,"awakening");
  if(!done(b3))return pick(3,b3,"second3");
  if(!done(c2))return pick(2,c2,"finish2");
  if(!done(c3))return pick(3,c3,"finish3");
 }
 return {team:null,wave:{status:"complete",target:30},phase:"complete"};
}


function ewPlanningSquads(squads,prefs,season){
 const result=(squads||[]).slice(0,3).map(q=>[...(q?.slots||q||[])]);
 const actual=result[0]||[],target=prefs?.targets?.[0],a=composition(actual),b=composition(target);
 const use=season>=3&&a&&b&&a.f===b.f&&ewReference(target)&&rosterKey(target);
 let planned=false,virtualExchange=null;
 if(use){
  const outgoing=actual.filter(id=>!target.includes(id)),incoming=target.filter(id=>!actual.includes(id));
  result[0]=[...target];planned=rosterKey(actual)!==rosterKey(target);
  if(incoming.length===1&&outgoing.length===1){
   const found=[];for(let i=1;i<result.length;i++)for(let k=0;k<result[i].length;k++)if(result[i][k]===incoming[0])found.push([i,k]);
   if(found.length===1&&!result.slice(1).flat().includes(outgoing[0])){
    result[found[0][0]][found[0][1]]=outgoing[0];virtualExchange={team:found[0][0]+1,incoming:outgoing[0],outgoing:incoming[0]};
   }
  }
 }
 // Recognizable one-hero hybrid: infer a reciprocal swap only if the
 // imported hero is still in exactly one classic donor squad and the
 // vacated native hero is absent everywhere. Simulation only.
 const p=composition(result[0]),native=ewOrders[p?.f];
 if(p&&native&&ewReference(result[0])){
  const outgoing=native.filter(id=>!result[0].includes(id)),incoming=result[0].filter(id=>!native.includes(id));
  if(outgoing.length===1&&incoming.length===1&&!result.flat().includes(outgoing[0])&&Object.values(ewOrders).some(list=>list.includes(incoming[0]))){
   const duplicates=[];for(let n=1;n<result.length;n++)if(result[n].includes(incoming[0]))duplicates.push(n);
   if(duplicates.length===1&&composition(result[duplicates[0]])?.type==="classic"&&ewOrders[composition(result[duplicates[0]]).f].includes(incoming[0])){
    const n=duplicates[0];result[n][result[n].indexOf(incoming[0])]=outgoing[0];virtualExchange={team:n+1,incoming:outgoing[0],outgoing:incoming[0]};
   }
  }
 }
 return {squads:result,planned,virtualExchange};
}
function ewAllocation({squads=[],entries={},orientation="focus",highIncome=false,season,stock=null,reserve=null,advancedReserve=null,cost=null,tank30="survival",hybridGoals={}}={}){
 const ids=n=>Array.isArray(squads[n])?squads[n]:squads[n]?.slots||[];
 const t1=ids(0),t2=ids(1),t3=ids(2),counts=ewSquadCounts(t1,entries);
 const first2=ewFirstWave(t2,entries),first3=ewFirstWave(t3,entries);
 const profile=composition(t1),native=ewOrders[profile?.f]||[],imported=id=>!!profile&&!native.includes(id)&&Object.values(ewOrders).some(ids=>ids.includes(id)),goal=id=>imported(id)?(hybridGoals[id]||10):30;
 const reached=(id,n)=>entries[id]?.released===true&&Number.isInteger(entries[id]?.level)&&entries[id].level>=n;
 const complete=counts.valid&&t1.every(id=>reached(id,goal(id))),core=ewCoreStatus(t1,entries),baseReady=counts.valid&&t1.every(id=>reached(id,Math.min(20,goal(id))));
 const validNum=x=>typeof x==="number"&&Number.isFinite(x)&&x>=0;
 const early=baseReady&&counts.n30>=2,standard=baseReady&&counts.n30>=3;
 const fast=highIncome===true&&orientation!=="focus"&&Number.isInteger(season)&&season>=1&&counts.valid&&!counts.unknown&&counts.n10>0&&counts.n10+counts.unreleased===5;
 // Advanced parallel EW20 only while every released T1 weapon is maxed, or after full T1.
 const ahead=fast&&counts.n30>0&&t1.every(id=>entries[id]?.released===false||reached(id,goal(id)));
 // Two key EW30s unlock the early option. A third is strongly preferred for Tank/Air.
 // For Missile, Adam remains third in the reference order, not a hard requirement.
 const coreReady=core.missing.length===0;
 const thirdReady=!core.thirdStrong||!core.thirdMissing;
 let t2Gate=complete||standard&&coreReady&&thirdReady?"recommended":early&&orientation!=="focus"&&coreReady?"optional":fast?"accelerated":"locked";
 let t3Gate=highIncome===true&&orientation==="multi"&&t2Gate!=="locked"&&first2.status==="complete"?"accelerated":"locked";
 if(complete&&first2.status==="complete"&&(orientation!=="focus"||ewSquadWave(t2,entries,20).status==="complete"))t3Gate="recommended";
 const overlap=(x,y)=>x.some(id=>id&&y.includes(id));
 if(overlap(t1,t2))t2Gate="conflict";
 if(overlap(t1,t3)||overlap(t2,t3)||t2Gate==="conflict")t3Gate="conflict";
 let wave2=first2,wave3=first3;
 const hold2=first2.status==="complete"&&!complete&&!ahead;
 const hold3=first3.status==="complete"&&!ahead&&!complete;
 const prioritizeT3=first2.status==="complete"&&t3Gate!=="locked"&&t3Gate!=="conflict"&&first3.status!=="complete"&&orientation!=="focus";
 if(first2.status==="complete"&&(complete||ahead)&&!prioritizeT3)wave2=ewAwakeningMilestone(t2,entries,season)||ewSquadWave(t2,entries,20);
 if(first3.status==="complete"&&ahead&&wave2.status==="complete"&&wave2.target===20&&["accelerated","recommended"].includes(t3Gate))wave3=ewSquadWave(t3,entries,20);
 const budget=(wave,gate,hold)=>{
  if(gate==="locked"||gate==="conflict")return {status:gate};
  if(hold)return {status:"finishT1"};
  if(wave.status!=="next")return {status:wave.status};
  const need=typeof cost==="function"?cost(wave.id,wave.target):null;
  const protectedReserve=wave.target===20&&!complete?advancedReserve:reserve;
  if(!validNum(need)||!validNum(stock)||!validNum(protectedReserve))return {status:"unknownBudget",cost:need};
  return {status:stock<need?"notFunded":stock-need<protectedReserve?"reserve":"ready",cost:need,protectedReserve};
 };
 const r2={gate:t2Gate,wave:wave2,budget:budget(wave2,t2Gate,hold2)};
 if(prioritizeT3&&(complete||ahead))r2.budget={status:"afterT3"};
 const r3={gate:t3Gate,wave:wave3,budget:budget(wave3,t3Gate,hold3)};
 let advanced=null;
 if(complete&&t2Gate!=="conflict"&&t3Gate!=="conflict"){
  advanced=ewAdvancedSecondary(t2,t3,entries,{orientation,season,tank30});
  if(advanced.team===null){for(const r of [r2,r3]){r.gate="recommended";r.wave={status:"complete",target:30};r.budget={status:"complete"}}}
  else{
   const active=advanced.team===2?r2:r3,other=advanced.team===2?r3:r2;
   active.gate="recommended";active.wave=advanced.wave;active.budget=budget(active.wave,active.gate,false);
   other.wave=advanced.team===2?first3:first2;
   other.budget={status:advanced.team===2?"afterT2":"afterT3"};
   if(advanced.team===3)other.gate="recommended";
  }
 }
 // Shared stock: don't present two simultaneous ready-to-spend actions.
 if(r2.budget.status==="ready"&&r3.budget.status==="ready")r3.budget={...r3.budget,status:"afterT2"};
 return {counts,core,early,standard,complete,fast,ahead,advanced,t2:r2,t3:r3,reserve,advancedReserve,finishT1:!complete&&!ahead&&first2.status==="complete"};
}
function ewT2Opportunity({t1,entries={},t2,t2Entries={},orientation,season,highIncome=false}={}){
 const a=ewAllocation({squads:[t1,t2],entries:{...t2Entries,...entries},orientation,season,highIncome});
 return ["recommended","optional","accelerated"].includes(a.t2.gate)&&a.t2.wave.status!=="complete"&&a.t2.budget.status!=="finishT1"?a.t2.wave:null;
}
// Local S2 / pre-release S3 Air EW budget. No actual spend or global allocation.
function ewReserveForecast({stock=null,weekly=null,days=null,minCost,idealCost,optionalCost=null}={}){
 const valid=x=>typeof x==="number"&&Number.isFinite(x)&&x>=0;
 if(!valid(minCost)||!valid(idealCost)||idealCost<minCost)return null;
 const knownStock=valid(stock),knownProjection=knownStock&&(days===0||valid(days)&&valid(weekly));
 const projected=knownProjection?Math.floor(stock+(days===0?0:weekly*days/7)):null;
 // A known current stock is a conservative lower bound when projected gains are unknown.
 const budget=projected??(knownStock?stock:null);
 const result={minimum:minCost,ideal:idealCost,projected,budget,knownProjection,missingMin:budget===null?null:Math.max(0,minCost-budget),missingIdeal:budget===null?null:Math.max(0,idealCost-budget),optional:"unknown"};
 if(valid(optionalCost)&&budget!==null){
  // Optional spending can never eat the forecast ideal reserve. It must also be affordable now.
  if(stock<optionalCost)result.optional="notFunded";
  else if(budget-optionalCost>=idealCost)result.optional="compatible";
  else result.optional=knownProjection?"reserve":"unknown";
 }
 return result;
}

root.LWStrategy=Object.freeze({version:"1.14.29",replaceSquadHero,repairHybridRoster,ewPlanningSquads,ewAdvancedSecondary,ewThird30,ewCore30,ewCoreStatus,ewAwakeningMilestone,ewSquadWave,ewAllocation,ewSquadCounts,ewFirstWave,ewMissile30,ewMissilePlan,ewTankPlan,ewT2Opportunity,ewReserveForecast,ewOrders,ewMilestones,ewOrientations,ewReference,ewLocalMilestone,phases,composition,defense,order,gearValue,milestone,gate,permissions,frontline,sarahSkills,scarlettSkills,rosterKey,normalizePreferences,card41Context,selectedFront,automaticSquad,reserveBlueprints,normalizeTarget,editTarget,presets,targetChanges,targetConflicts,factionOf,rankedPresets,recommendedPlacement,applyTargetPlan,gearExchange,transitionExchanges,validPriorityOrder,validRoleOrder,strategyOrder,prioritySeed,movePriority,strategyMilestone,nextGearAction,simulateGearProgress,budgetCheck,gearForecasts});
})(globalThis);
