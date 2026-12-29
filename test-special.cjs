// Synthetic sparse descriptors, no screenshot, capture quantities or network.
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync('inventory.js','utf8');
require('./inventory.js');
const w=691,h=1536;
const api=globalThis.LWInventory;
function grid(offset){
 const p=new Uint8ClampedArray(w*h*4);
 function tile(name,col,row,other=false){
  const s=source.match(new RegExp('"'+name+'":\\s*"([0-9a-f]{192})"'))[1];
  const x=[38,198,359,519][col],y=row+offset;
  for(let j=0;j<64;j++){
   const a=x+Math.round(8+(j%8+.5)*118/8),b=y+Math.round(7+(Math.floor(j/8)+.5)*94/8);
   for(let v=-4;v<=4;v++)for(let u=-4;u<=4;u++)for(let k=0;k<3;k++){
    if(b+v<240||b+v>=1090)continue;
    const val=17*parseInt(s[j*3+k],16);
    p[((b+v)*w+a+u)*4+k]=other&&k===1?Math.floor(val*.3):val;
   }
  }
 }
 tile('chip',1,165);tile('armMaterial',0,1045);
 tile('chip',3,501,true); // incompatible palette
 tile('armMaterial',1,501);tile('chip',0,669);tile('armCore',2,837);
 return api.locate(p,w,h).map(x=>x.k).sort();
}
for(const delta of [-18,0,13,26])assert.deepEqual(grid(delta),['armCore','armMaterial','chip']);
for(const s of ['12,345','12.345','12 345','12\u202f345','12345'])assert.equal(api.parse(s).min,12345);
for(const s of ['1,23','123.','1.23.456','x'])assert.equal(api.parse(s),null);
console.log('PASS partial grid, four offsets, palette rejection, separators');
