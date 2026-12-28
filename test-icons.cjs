// Check opaque pixels, flat edges and all high-contrast details including flag and bars.
const {execFileSync}=require('node:child_process'), assert=require('node:assert/strict');
const dir=process.argv[2];
for (const variant of ['maskable','512','192','32']){
 const n=variant==='maskable'?512:Number(variant), file=dir+'/app-icon-'+variant+'.png';
 assert.equal(execFileSync('magick',['identify','-format','%wx%h:%[opaque]',file]).toString().toLowerCase(),n+'x'+n+':true');
 const rgb=execFileSync('magick',[file,'-depth','8','rgb:-']);
 let radius=0, edge=0, count=0;
 for(let i=0;i<n*n;i++){
  const x=i%n,y=Math.floor(i/n),r=rgb[i*3],g=rgb[i*3+1],b=rgb[i*3+2];
  if (Math.min(x,y,n-1-x,n-1-y)<Math.max(1,n/64))edge=Math.max(edge,r,Math.abs(g-20),Math.abs(b-66));
  if(r>65||g>108||b>153){
    radius=Math.max(radius,Math.hypot(x+.5-n/2,y+.5-n/2));
    count++;
  }
 }
 console.log(variant,'max radius',radius.toFixed(2),'edge delta',edge,'detail pixels',count);
 assert(count>n*n*.1);
 if(n===512)assert.equal(edge,0);
 assert(radius<=n*(variant==='maskable'?.4:.5)+Number(n<512));
}
