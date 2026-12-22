/* Drone tracker: observed progress, no automated in-game spending. */
(function(root){"use strict";
const D=root.LWDroneData,ids=D.components.map(x=>x.id),factions=["tank","aircraft","missile"],positions=["top","center","left","right"],skill={top:"attack",center:"initial",left:"interference",right:"defense"};
const chipIds=new Set(D.chips.map(x=>x.id)),int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,weight=l=>3**(l-1),need=l=>int(l,1,11)?2*weight(l):null;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k);
function validDay(s){if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<"2000-01-01")return false;const d=new Date(s+"T00:00:00Z");return !isNaN(+d)&&d.toISOString().slice(0,10)===s}
function bounds(level,percent,points){
 if(!int(level,1,12))return null;
 const n=need(level);
 if(level===12)return {low:0,high:0,estimate:0,needed:0,exact:true};
 if(level<8)return {low:0,high:0,estimate:0,needed:n,exact:true};
 if(int(points,0,n-1))return {low:points,high:points,estimate:points,needed:n,exact:true};
 if(!int(percent,0,99))return null;
 // Observed 44.36% displayed 44%; truncation vs nearest rounding is unresolved.
 const low=Math.max(0,Math.ceil((percent-.5)*n/100)),high=Math.min(n-1,Math.ceil((percent+1)*n/100)-1);
 return {low,high,estimate:Math.round(percent*n/100),needed:n,exact:false};
}
function cleanReading(r){
 if(!r||!validDay(r.date)||!int(r.level,1,12))return null;
 const l=r.level,n=need(l),p=l>=8&&l<12&&int(r.percent,0,99)?r.percent:null,pt=l>=8&&l<12&&int(r.points,0,n-1)?r.points:null;
 if(pt!==null&&p!==null){const b=bounds(l,p,null);if(pt<b.low||pt>b.high)return null}
 return {date:r.date,level:l,percent:p,points:pt};
}
function cleanChip(x){let level=x?.level===-1?-1:int(x?.level,0,10)?x.level:null,copies=int(x?.copies,0,1e9)?x.copies:null;return {level,copies}}
function clean(raw){
 const history={};for(const id of ids){const unique=new Map();for(const rawRow of Array.isArray(raw?.history?.[id])?raw.history[id]:[]){const r=cleanReading(rawRow);if(r)unique.set(r.date,r)}if(unique.size)history[id]=[...unique.values()].sort((a,b)=>a.date.localeCompare(b.date)).slice(-366)}
 const chips={};for(const id of chipIds){const v=cleanChip(raw?.chips?.[id]);if(v.level!==null||v.copies!==null)chips[id]=v}
 const overrides={};for(let k=1;k<=3;k++)if(factions.includes(raw?.overrides?.[k]))overrides[k]=raw.overrides[k];
 const mode=raw?.mode==="focus"?"focus":"balanced",availability=["available","locked"].includes(raw?.availability)?raw.availability:null;
 const lv=raw?.level,boost=raw?.boost;
 const level=lv&&int(lv.from,1,300)&&int(lv.to,1,300)&&int(lv.segment,0,4)&&int(lv.cap,1,300)?{from:lv.from,to:lv.to,segment:lv.from===300?0:lv.segment,cap:lv.cap}:null;
 const boostLevel=boost&&int(boost.from,1,900)&&int(boost.to,1,900)&&int(boost.invested,0,1e9)?{from:boost.from,to:boost.to,invested:boost.invested}:null;
 return {history,chips,overrides,mode,availability,level,boost:boostLevel};
}
function latest(d,id){return (d?.history?.[id]||[]).at(-1)||null}
function record(d,date,rows){
 if(!validDay(date))return null;const out=clean(d);let count=0;
 for(const id of ids){if(!own(rows,id))continue;const input=rows[id];if(!input||input.level==null)continue;if(!int(input.level,1,12))return null;if(input.level>=8&&input.level<12){if(input.percent!=null&&!int(input.percent,0,99)||input.points!=null&&!int(input.points,0,need(input.level)-1))return null}const r=cleanReading({...input,date});if(!r)return null;
  const prev=(out.history[id]||[]).find(x=>x.date===date);
  // A rounded OCR reading cannot replace a compatible exact reading for the same date.
  if(prev&&prev.level===r.level&&prev.points!==null&&r.points===null){const b=bounds(r.level,r.percent,null);if(!b||prev.points>=b.low&&prev.points<=b.high)r.points=prev.points}
  out.history[id]=[...(out.history[id]||[]).filter(x=>x.date!==date),r].sort((a,b)=>a.date.localeCompare(b.date)).slice(-366);count++;
 }
 return count?out:null;
}
function progress(r){if(!r)return null;const b=bounds(r.level,r.percent,r.points);if(!b)return null;const next= r.level>=8&&r.level<12 ? Math.min(100,(Math.floor((r.points!==null?100*r.points/b.needed:r.percent)/20)+1)*20):100;
 const goal=Math.ceil(next*b.needed/100);const remain=n=>({estimate:Math.max(0,n-b.estimate),min:Math.max(0,n-b.high),max:Math.max(0,n-b.low)});
 return {...b,absolute:{low:weight(r.level)+b.low,high:weight(r.level)+b.high,estimate:weight(r.level)+b.estimate},next,remaining:remain(b.needed),milestone:remain(goal)};
}
function eta(history,daysMin=14){
 const rows=Array.isArray(history)?history:[],last=rows.at(-1),q=progress(last);
 // Earlier whole levels do not expose partial progress; no ETA from them.
 if(!q||last.level<8||last.level===12)return null;
 const daysBetween=(a,b)=>(Date.parse(b.date+"T00:00:00Z")-Date.parse(a.date+"T00:00:00Z"))/86400000;
 const eligible=rows.filter(x=>x.level>=8&&daysBetween(x,last)>=daysMin&&progress(x));
 // Prefer the most recent window of at least four weeks, otherwise the available span.
 const recent=eligible.filter(x=>daysBetween(x,last)>=28&&daysBetween(x,last)<=180);
 const base=(recent.length?recent:eligible)[0];if(!base)return null;
 const p=progress(base),days=daysBetween(base,last),deltaLow=q.absolute.low-p.absolute.high,deltaHigh=q.absolute.high-p.absolute.low;
 if(deltaLow<=0||deltaHigh<=0)return null;
 // Rate represents progress applied in-game, not inventory gains; never predict a guaranteed date.
 const range=r=>({minDays:Math.ceil(r.min*days/deltaHigh),maxDays:Math.ceil(r.max*days/deltaLow)});
 return {days,from:base.date,to:last.date,milestone:range(q.milestone),level:range(q.remaining)};
}
const chipId=(f,rarity,pos)=>f+"_"+rarity+"_"+skill[pos];
function chipCost(from,to){if(from===-1&&to===0)return 1;if(!int(from,0,10)||!int(to,from+1,10))return null;return D.chipCosts.slice(from,to).reduce((a,b)=>a+b,0)}
function nextChip(d,order){
 if(d?.availability==="locked")return {status:"locked"};
 const have=Object.values(d?.chips||{}).some(x=>int(x.level,0,10)||x.level===-1);
 if(d?.availability!=="available"&&!have)return {status:"availability"};
 const plan=d?.mode==="focus"?[[1,8],[1,10],[2,8],[3,8],[2,10],[3,10]]:[[1,8],[2,8],[3,8],[1,10],[2,10],[3,10]];
 for(const [team,cap] of plan){
  const f=order?.[team-1];if(!factions.includes(f)||order.slice(0,team-1).includes(f))return {status:"faction",team};
  const cards=Object.fromEntries(positions.map(p=>[p,cleanChip(d.chips?.[chipId(f,"legendary",p)])]));
  const unknown=positions.filter(p=>cards[p].level===null);
  if(unknown.length)return {status:"unknown",team,faction:f,position:unknown[0]};
  if(positions.every(p=>cards[p].level>=cap))continue;
  const missing=positions.find(p=>cards[p].level===-1);
  let position,target,from;
  if(missing){position=missing;from=-1;target=0}
  else{
   const step=D.chipSteps.find(x=>x.target_level<=cap&&cards[x.position].level<x.target_level);
   if(!step)continue;position=step.position;from=cards[position].level;target=step.target_level;
  }
  const id=chipId(f,"legendary",position),copies=cards[position].copies,cost=chipCost(from,target),nextLevel=from+1;
  return {status:"next",team,faction:f,cap,position,id,from,target,nextLevel,cost,stepCost:chipCost(from,nextLevel),copies,missing:copies===null?null:Math.max(0,cost-copies),stepMissing:copies===null?null:Math.max(0,chipCost(from,nextLevel)-copies)};
 }
 return {status:"complete"};
}
function funding(rec,materials,choices){
 if(rec?.status!=="next"||rec.missing===null)return null;
 const knownMaterials=int(materials,0,1e12)?materials:null,knownChoices=int(choices,0,1e12)?choices:null;
 const usedChoices=knownChoices===null?null:Math.min(rec.missing,knownChoices);
 const afterChoices=usedChoices===null?null:rec.missing-usedChoices;
 return {craftOnly:rec.missing*800,choicesOnly:rec.missing,afterChoices,usedChoices,craftAfterChoices:afterChoices===null?null:afterChoices*800,knownMaterials,knownChoices,canFinish:afterChoices===0||knownMaterials!==null&&(afterChoices!==null?afterChoices:rec.missing)*800<=knownMaterials};
}
root.LWDrone={ids,positions,factions,skill,clean,cleanReading,cleanChip,latest,record,progress,eta,bounds,need,weight,chipId,chipCost,nextChip,funding,validDay};
})(globalThis);
