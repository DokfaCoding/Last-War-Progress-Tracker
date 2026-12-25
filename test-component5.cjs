// Run with node test-component5.cjs. Reconstruct sparse synthetic tiles in memory.
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync('inventory.js','utf8');
require('./inventory.js');
const width=691,height=1536;
const pixels=new Uint8ClampedArray(width*height*4);
const samples=[...source.matchAll(/"(component(?:Choice)?[1-5])":\[?"([0-9a-f]{192})"/g)]
  .map(([,name,hex])=>[name,hex]);
samples.push(['component5',source.match(/regular5Alt=Array.from\("([0-9a-f]{192})"/)[1]]);
assert.deepEqual(samples.map(([name])=>name).sort(),
  ['component1','component2','component3','component4','component5','component5',
   'componentChoice3','componentChoice4','componentChoice5']);
for(const [i,[name,hex]] of samples.entries()){
  const x=[38,198,359,519][i%4],y=301+180*Math.floor(i/4);
  for(let j=0;j<64;j++){
    const a=x+Math.round(8+(j%8+.5)*118/8),b=y+Math.round(7+(Math.floor(j/8)+.5)*94/8);
    for(let v=-4;v<=4;v++)for(let u=-4;u<=4;u++)for(let k=0;k<3;k++)
      pixels[((b+v)*width+a+u)*4+k]=17*parseInt(hex[j*3+k],16);
  }
}
const hits=LWInventory.locate(pixels,width,height).sort((a,b)=>a.y-b.y||a.x-b.x);
assert.deepEqual(hits.map(h=>h.variant),samples.map(([name])=>name));
assert.deepEqual(hits.map(h=>h.k),samples.map(([name])=>name.replace(/^componentChoice([34])$/,'component$1')));
console.log('PASS classic 1–5, alternate 5 and choice 3–5. Only choices 3 and 4 share stock.');
