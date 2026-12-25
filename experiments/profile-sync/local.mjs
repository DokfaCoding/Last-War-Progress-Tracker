// Loopback only. Never print credentials, responses, identifiers or exception bodies.
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {ProfileSync,MAX_BYTES} from './engine.mjs';
import {Device} from './fakes.mjs';
let phase='local configuration';
const pass=label=>console.log('PASS',label);
const data=stock=>({version:1,heroes:[],stock});
try {
  const key=readFileSync(0,'utf8').match(/^(?:LOCAL_ANON|ANON_KEY)=["']?([^"'\s]+)/m)?.[1];
  assert(key && JSON.parse(Buffer.from(key.split('.')[1],'base64url')).role==='anon');
  async function request(path,token=key,method='GET',body) {
    const r=await fetch('http://127.0.0.1:54321/'+path,{
      method,redirect:'error',signal:AbortSignal.timeout(15000),
      headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json',Prefer:'return=representation'},
      body:JSON.stringify(body)
    });
    const raw=await r.text();
    return {status:r.status,ok:r.ok,value:raw?JSON.parse(raw):null};
  }
  phase='authentication';
  async function account(){
    const credentials={email:randomUUID()+'@example.com',password:randomUUID()+'Aa1!'};
    assert((await request('auth/v1/signup',key,'POST',credentials)).ok);
    const login=await request('auth/v1/token?grant_type=password',key,'POST',credentials);
    assert(login.ok && login.value.access_token);
    const token=login.value.access_token;
    const verify=async()=>{
      const me=await request('auth/v1/user',token);
      assert(me.ok && me.value.id && !me.value.is_anonymous);
      return me.value.id;
    };
    const id=await verify();
    return {token,id,verify};
  }
  const a=await account(), b=await account(), anon={token:key};
  assert.notEqual(a.id,b.id);
  pass(phase);
  const rest=(user,method='GET',suffix='',body)=>request('rest/v1/sample_progress?select=user_id,revision::text,payload'+suffix,user.token,method,body);
  const owner=u=>'&user_id=eq.'+u.id;
  const rev=n=>'&revision=eq.'+n;
  async function rows(...args){
    const r=await rest(...args);
    assert(r.ok && Array.isArray(r.value));
    return r.value;
  }
  const read=async u=>{
    const result=await rows(u);
    assert.equal(result.length,1);
    assert.equal(result[0].user_id,u.id);
    return result[0];
  };
  const denied=async(...args)=>assert([401,403].includes((await rest(...args)).status));
  phase='initial rows';
  for(const u of [a,b]){
    const [r]=await rows(u,'POST','',{payload:data(1)});
    assert.equal(r.user_id,u.id);
    assert.equal(r.revision,'1');
    assert.equal((await rest(u,'POST','',{payload:data(2)})).status,409);
  }
  pass(phase);
  phase='anon and owner isolation';
  for(const method of ['GET','POST','PATCH','DELETE'])
    await denied(anon,method,'',['GET','DELETE'].includes(method)?undefined:{payload:data(9)});
  for(const [u,v] of [[a,b],[b,a]]){
    assert.deepEqual(await rows(u,'GET',owner(v)),[]);
    assert.deepEqual(await rows(u,'PATCH',owner(v),{payload:data(8)}),[]);
    await denied(u,'POST','',{user_id:v.id,payload:data(9)});
    await denied(u,'PATCH',owner(u),{user_id:v.id});
    await denied(u,'PATCH',owner(u),{revision:9});
    await denied(u,'DELETE',owner(v));
    assert.deepEqual((await read(v)).payload,data(1));
  }
  pass(phase);
  phase='concurrent conditional writes';
  const update=(u,n,payload)=>rows(u,'PATCH',owner(u)+rev(n),{payload});
  const race=await Promise.all([update(a,1,data(2)),update(a,1,data(3))]);
  assert.deepEqual(race.map(r=>r.length).sort(),[0,1]);
  const winner=race.flat()[0];
  assert.equal(winner.revision,'2');
  assert.deepEqual(await update(a,1,data(0)),[]);
  assert.deepEqual(await read(a),winner);
  pass(phase);
  phase='two devices and conflict exports';
  const adapter={verify:a.verify,read:()=>read(a),compareAndSet:async(n,p)=>(await update(a,n,p))[0]??null};
  const x=new ProfileSync(new Device()), y=new ProfileSync(new Device());
  for(const device of [x,y])assert.equal(await device.connect(adapter),'downloaded');
  x.stage(data(4),x.editTicket());
  y.stage(data(5),y.editTicket());
  assert.equal(await x.onOnline(),'saved');
  assert.equal(await y.onOnline(),'conflict');
  assert.deepEqual(JSON.parse(y.exportJSON()),data(5));
  assert.deepEqual(JSON.parse(y.exportJSON('remote')),data(4));
  assert.deepEqual((await read(a)).payload,data(4));
  pass(phase);
  phase='payload and revision boundaries';
  const boundary={version:1,heroes:[],pad:''};
  boundary.pad='x'.repeat(MAX_BYTES-Buffer.byteLength('{"pad": "", "heroes": [], "version": 1}'));
  assert.equal((await update(b,1,boundary))[0].revision,'2');
  for(const bad of [{...boundary,pad:boundary.pad+'x'}, {...data(0),version:2},{version:1},{version:1,heroes:Array(501).fill({})}]){
    const r=await rest(b,'PATCH',owner(b)+rev(2),{payload:bad});
    assert.equal(r.value.code,'23514');
  }
  assert.deepEqual((await read(b)).payload,boundary);
  assert.equal((await update(b,2,{version:1,heroes:Array(500).fill({})}))[0].revision,'3');
  pass(phase);
  phase='unconditional update diagnostic';
  const [blind]=await rows(b,'PATCH',owner(b),{payload:data(6)});
  assert.equal(blind.revision,'4');
  console.log('LIMIT owner can omit revision predicate in this fixture');
} catch {
  console.error('FAIL',phase);
  process.exitCode=1;
}
