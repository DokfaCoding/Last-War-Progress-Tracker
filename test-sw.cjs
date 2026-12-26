const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root='https://example.test/Last-War-Progress-Tracker/';
const html=fs.readFileSync('index.html','utf8');
const script=fs.readFileSync('sw.js','utf8');
assert(html.includes('<small>V1.16.5-rc1</small>'));
for(const file of ['i18n.js','section-guides.js','drone-ui.js','offline.js']){
 const asset=file+'?v='+(file==='offline.js'?'1.16.5-rc1':'1.16.2');
 assert(html.includes('src="'+asset+'"') && script.includes('"'+asset+'"'),asset);
}
const stored=new Map();
let network=true, failedPath='', fetchCalls=0, claims=0;
const canonical=req=>typeof req==='string'?new URL(req,root).href:req.url;
const caches={
 async open(name){if(!stored.has(name))stored.set(name,new Map());const entries=stored.get(name);return {
  async addAll(requests){const out=await Promise.all(requests.map(async req=>{const r=await fetchMock(req);if(!r.ok)throw Error('fetch');return [canonical(req),r]}));for(const [url,r] of out)entries.set(url,r.clone())},
  async match(req){return entries.get(canonical(req))?.clone()}
 }},
 async keys(){return [...stored.keys()]},async delete(name){return stored.delete(name)}
};
async function fetchMock(req){fetchCalls++;const path=new URL(canonical(req)).pathname.replace('/Last-War-Progress-Tracker/','');if(!network)throw Error('offline');if(path===failedPath&&failedPath)return new Response('missing',{status:404});return new Response(fs.readFileSync(path||'index.html'))}
function worker(js){const handlers={};const sandbox={URL,Request,Response,caches,fetch:fetchMock,self:{registration:{scope:root},clients:{claim:async()=>claims++},addEventListener:(name,fn)=>handlers[name]=fn}};vm.createContext(sandbox);vm.runInContext(js,sandbox);return handlers}
async function lifecycle(handlers,type){let promise;handlers[type]({waitUntil:p=>promise=p});return promise}
async function fetchEvent(handlers,url,mode='cors',method='GET'){let promise;handlers.fetch({request:{url,method,mode},respondWith:p=>promise=p});return promise}
(async()=>{
 const handlers=worker(script);await lifecycle(handlers,'install');await lifecycle(handlers,'activate');
 assert.equal(claims,1);
 const name=(await caches.keys())[0];assert(name.includes('1.16.5-rc1'));
 const required=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);assert.equal(required.length,12);
 for(const path of required)assert(stored.get(name).has(root+path),path);
 assert.equal(stored.get(name).size,28);
 network=false;const before=fetchCalls;
 assert.equal(await (await fetchEvent(handlers,root,'navigate')).text(),html);
 assert.equal(await (await fetchEvent(handlers,root+'index.html?from=home','navigate')).text(),html);
 for(const path of required)assert.equal((await fetchEvent(handlers,root+path)).ok,true,path);
 assert.equal(fetchCalls,before);
 assert.equal(await fetchEvent(handlers,'https://rkxitpawkrvswktkcmgo.supabase.co/rest/v1/ocr_contributions'),undefined);
 assert.equal(await fetchEvent(handlers,root+'index.html','cors','POST'),undefined);
 assert.equal(await fetchEvent(handlers,root+'unrelated.html','navigate'),undefined);
 // Failed successor install keeps current cache and does not activate.
 network=true;failedPath='assets/ocr/5.1.1/eng.traineddata.gz';const next=worker(script.replace('1.16.5-rc1";','1.16.6";'));
 await assert.rejects(lifecycle(next,'install'));assert.deepEqual(await caches.keys(),[name]);
 // An incomplete cache or mismatched release never becomes usable.
 failedPath='';await assert.rejects(lifecycle(next,'install'));assert.deepEqual(await caches.keys(),[name]);
 console.log('PASS 28 preloaded files, all scripts, offline navigation and scripts, API/POST excluded, failed update preserves previous shell.');
})().catch(err=>{console.error(err);process.exit(1)});
