import {Miniflare} from 'miniflare';
import {readFileSync} from 'node:fs';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
const mf=new Miniflare({modules:true,script:readFileSync('worker.mjs','utf8'),
 compatibilityDate:'2025-06-01',host:'127.0.0.1',port:0,d1Databases:['DB'],bindings:{MODE:'local'}});
try {
 const db=await mf.getD1Database('DB');
 for(const stmt of readFileSync('schema.sql','utf8').trim().split('\n')) await db.prepare(stmt).run();
 const url='https://counter.invalid/open';
 const good={origin:'https://dokfa-tracker.github.io','sec-fetch-mode':'cors','sec-fetch-site':'cross-site','sec-fetch-dest':'empty'};
 const send=(headers={},method='POST',body=null,path=url)=>mf.dispatchFetch(path,{headers:{...good,...headers},method,body});
 const count=()=>db.prepare('SELECT coalesce(sum(opens),0) AS n FROM daily').first('n');
 if(process.argv.includes('--bridge')){
   for await(const line of createInterface({input:process.stdin})){
     const r=await mf.dispatchFetch(url,{headers:JSON.parse(line),method:'POST'});
     console.log(JSON.stringify([r.status,r.headers.get('access-control-allow-origin'),await count()]));
   }
 } else {
   for(const args of [[{origin:'null'}],[{origin:good.origin+'.invalid'}],[{},'GET'],[{},'POST','x'],[{},'POST',null,url+'?q=x'],[{cookie:'x'}],[{referer:'x'}],[{authorization:'x'}],[{'sec-fetch-site':'same-origin'}]]){
     const r=await send(...args);assert(r.status>=400,JSON.stringify(args));assert.equal(await r.text(),'');
   }
   assert.equal(await count(),0);
   await db.prepare("INSERT INTO daily VALUES(date('now','-90 days'),2)").run();
   const forged=await send();assert.equal(forged.status,204);assert.equal(await count(),1);
   assert.equal(forged.headers.get('cache-control'),'no-store');
   await Promise.all(Array.from({length:12},()=>send()));assert.equal(await count(),13);
   await db.prepare('UPDATE daily SET opens=9997').run();
   await Promise.all(Array.from({length:15},()=>send()));assert.equal(await count(),10000);
   const req=new Request(url,{headers:good,method:'POST'});
   assert.equal((await worker.fetch(req,{})).status,403);
   assert.equal((await worker.fetch(req,{MODE:'local'})).status,503);
   const env={MODE:'local',DB:db};
   for(let i=0;i<61;i++) await worker.fetch(req,env);
   assert.equal((await worker.fetch(req,env)).status,429);
   console.log('PASS Miniflare D1: rejects 9, forged accepted, expiry, 12 concurrent, 9997+15=10000, disabled, outage, throttle');
 }
} finally {await mf.dispose()}
