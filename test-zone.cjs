// Run in runtime with node /path/to/test-zone.cjs
const assert=require('node:assert/strict'),fs=require('fs');
require(process.cwd()+'/inventory.js');
const api=global.LWInventory,html=fs.readFileSync('index.html','utf8');
const solve=Function(html.slice(html.indexOf('function zoneSolve('),html.indexOf('const zoneLabels='))+';return zoneSolve')();
const a={tier:2,piece:1,percent:20},tech=[60,60,60],actual={zone:7,boss:7};
const run=(n,b=50,start=a)=>solve(api,start,n,tech,7,b,actual);
for(const [z,b] of [[4,50],[5,1],[7,50],[7,100],[8,1]]){
 const v=api.restrictedAreaBossPower(z,b),k=api.restrictedAreaCleared(z,b);
 for(const d of [-1,0,1])assert.equal(api.restrictedAreaPower(v+d).cleared,k-Number(d<=0));
}
for(const n of [2750,2774]){
 let prev=0;
 for(let t=0;t<5;t++)for(let i=0;i<=401;i++){
  const p=api.armamentTroopPower(t,i,n,tech);
  if(!p){assert(t>=2&&i%2);continue}
  assert(p.power>=prev);prev=p.power;
 }
 for(const b of [50,100]){
  const x=run(n,b),y=run(n+24,b),end=x.route.at(-1);
  assert.equal(x.power,api.armamentTroopPower(end.tier,end.i,n,tech).power);
  assert(x.previous<x.required&&x.power>=x.required);
  for(const k in x.costs)assert(y.costs[k]<=x.costs[k]);
  console.log(n,b,x.power,x.route,x.costs);
 }
}
for(let j=0;j<3;j++){const v=tech.slice();v[j]--;assert(api.armamentTroopPower(2,120,2750,v).power<run(2750).current)}
assert.equal(run(2750,7).status,2);assert.equal(run(1).status,4);
assert.equal(run(null).status,3);assert.equal(run(2750,50,null).status,3);
assert.equal(run(2750,50,{...a,percent:21}).current,null);
assert.equal(api.armamentTierRange(2,120,121).armCore,45);
assert.equal(api.armamentTierRange(2,121,122).armCore,0);
assert.equal(run(4000).costs.armCore,0);
