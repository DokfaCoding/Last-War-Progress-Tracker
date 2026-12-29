// Run with node test-wall-power.cjs <generated runtime/index.html>.
// Only synthetic recognition responses. No screenshot or player data.
const assert = require('node:assert/strict');
const html = require('node:fs').readFileSync(process.argv[2], 'utf8');
const code = html.slice(html.indexOf('async function readWallPower('), html.indexOf('async function powerExtractWall('));
const parser = html.split('\n').find(s => s.startsWith('function powerNumber('));
const canvas = () => ({
  width: 1, height: 1, getContext: () => ({
    getImageData: () => ({data: new Uint8ClampedArray([238,238,238,255])}),
    putImageData() {}, drawImage() {}
  })
});
const read = Function('brCanvas','brCrop',parser+'\n'+code+'\nreturn readWallPower;')(canvas,canvas);
async function check(first, retry, expected, confidence=88, cancel=false) {
  let n=0;
  const worker={recognize:async()=>({data:{text:++n===1?first:retry,confidence}})};
  const result=await read(worker,null,{},()=>cancel);
  assert.equal(result,expected);
  assert.equal(n,retry===null?1:2);
}
(async()=>{
  await check('12,345,678',null,12345678);
  await check('12.345.678',null,12345678);
  await check('12345678',null,12345678);
  await check('12.345678','12,345,678',12345678);
  await check('3,210987','3.210.987',3210987);
  await check('12.345678','12,345,679','');
  await check('12.345678','12,345.678','');
  await check('12.345678','12345678','');
  await check('12.345678','12,345,678','',69);
  await check('12.345678','12,345,678','',NaN);
  await check('12.345678',null,'',88,true);
  for (const text of ['', '12.34567', '12.3O5678','0.345678','12..345678','-12.345678']) await check(text,null,'');
  console.log('PASS 17 synthetic cases');
})().catch(error=>{console.error(error);process.exitCode=1});
