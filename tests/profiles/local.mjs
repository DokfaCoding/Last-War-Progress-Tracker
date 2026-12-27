// Loopback only. Never print credentials, responses, identifiers or exception bodies.
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {ProfileSync,MAX_BYTES} from '../../profiles/engine.mjs';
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
    let value;
    try { value=raw?JSON.parse(raw):null; }
    catch { console.log('NON_JSON',phase,method,r.status); throw Error(); }
    // Only fixed test labels, HTTP status, row counts and SQL/PostgREST codes.
    const code=!r.ok && /^(?:[0-9A-Z]{5}|PGRST[0-9]{3})$/.test(value?.code) ? value.code : '-';
    const guard=!r.ok && /(?:UPDATE|DELETE) requires a WHERE clause/i.test(value?.message??'');
    console.log('REST',phase,method,r.status,code,Array.isArray(value)?value.length:'-',guard?'WHERE_REQUIRED':'-');
    return {status:r.status,ok:r.ok,value,guard};
  }
  phase='authentication';
  async function account(){
    const credentials={email:randomUUID()+'@example.com',password:randomUUID()+'Aa1!'};
    assert((await request('auth/v1/signup',key,'POST',credentials)).ok);
    return signIn(credentials);
  }
  async function signIn(credentials){
    const login=await request('auth/v1/token?grant_type=password',key,'POST',credentials);
    assert(login.ok && login.value.access_token);
    const token=login.value.access_token;
    const verify=async()=>{
      const me=await request('auth/v1/user',token);
      assert(me.ok && me.value.id && !me.value.is_anonymous);
      return me.value.id;
    };
    const id=await verify();
    return {token,id,verify,again:()=>signIn(credentials)};
  }
  const a=await account(), b=await account(), anon={token:key};
  assert.notEqual(a.id,b.id);
  const second=await a.again();
  assert.equal(second.id,a.id);
  assert.notEqual(second.token,a.token);
  pass(phase);
  const rest=(user,method='GET',suffix='',body)=>request('rest/v1/sample_progress?select=user_id,revision::text,payload,expected_revision,updated_at'+suffix,user.token,method,body);
  const owner=u=>'&user_id=eq.'+u.id;

  async function rows(...args){
    const r=await rest(...args);
    assert(r.ok && Array.isArray(r.value));
    return r.value;
  }
  const read=async u=>{
    const result=await rows(u);
    assert.equal(result.length,1);
    assert.equal(result[0].user_id,u.id);
    assert.equal(result[0].expected_revision,null);
    return result[0];
  };
  async function denied(label,...args){
    phase=label;
    const r=await rest(...args);
    assert([401,403].includes(r.status));
    pass(label);
  }
  async function unchanged(label){
    for(const [role,u] of [['first',a],['second',b]]){
      phase=label+' verify '+role;
      const record=await read(u);
      phase=label+' revision '+role;
      assert.equal(record.revision,'1');
      phase=label+' content '+role;
      assert.deepEqual(record.payload,data(1));
    }
    pass(label+' unchanged');
  }
  phase='initial rows';
  for(const u of [a,b]){
    const [r]=await rows(u,'POST','',{payload:data(1)});
    assert.equal(r.user_id,u.id);
    assert.equal(r.revision,'1');
    assert.equal((await rest(u,'POST','',{payload:data(2)})).status,409);
  }
  pass(phase);
  await denied('anon read',anon,'GET');
  await denied('anon insert',anon,'POST','',{payload:data(9)});
  for(const method of ['PATCH','DELETE']){
    const body=method==='PATCH'?{payload:data(9)}:undefined;
    phase='anon unfiltered '+method;
    const probe=await rest(anon,method,'',body);
    // A missing-WHERE rejection alone never proves authorization.
    assert([401,403].includes(probe.status) ||
      (probe.status===400 && probe.guard));
    await denied('anon targeted '+method,anon,method,owner(a),body);
    await unchanged('anon '+method);
  }
  for(const [direction,u,v] of [['forward',a,b],['reverse',b,a]]){
    for(const method of ['GET','PATCH']){
      phase=direction+' cross '+method;
      const response=await rest(u,method,owner(v),method==='PATCH'?{payload:data(8),expected_revision:'1'}:undefined);
      // SELECT and UPDATE grants exist. RLS must hide the other row.
      assert.equal(response.status,200);
      assert.deepEqual(response.value,[]);
      pass(phase);
    }
    await denied(direction+' insert other owner',u,'POST','',{user_id:v.id,payload:data(9)});
    await denied(direction+' change owner',u,'PATCH',owner(u),{user_id:v.id});
    await denied(direction+' change revision',u,'PATCH',owner(u),{revision:9});
    await denied(direction+' cross delete',u,'DELETE',owner(v));
    await unchanged(direction);
  }
  pass('anon and owner isolation');
  // No revision in the URL. A direct request must be checked in the database.
  const patch=(u,n,payload)=>rest(u,'PATCH',owner(u),{payload,expected_revision:n});
  async function rejectWrite(label,n,status){
    phase=label;
    const original=await read(a);
    const r=await patch(a,n,data(99));
    assert.equal(r.status,status);
    assert.equal(r.value.code,'PT'+status);
    assert.deepEqual(await read(a),original);
    pass(label);
  }
  await rejectWrite('direct missing',undefined,400);
  await rejectWrite('explicit null',null,400);
  await rejectWrite('invalid revision','not-a-number',409);
  await rejectWrite('false revision',false,409);
  await rejectWrite('future revision','2',409);
  await denied('owner cannot delete and recreate',a,'DELETE',owner(a));
  await unchanged('before race');
  phase='concurrent conditional writes';
  const update=async(u,n,payload)=>{
    const r=await patch(u,String(n),payload);
    if(r.status===409 && r.value.code==='PT409')return [];
    assert.equal(r.status,200);
    assert.equal(r.value.length,1);
    assert.equal(r.value[0].expected_revision,null);
    return r.value;
  };
  const race=await Promise.all([update(a,1,data(2)),update(second,1,data(3))]);
  assert.deepEqual(race.map(r=>r.length).sort(),[0,1]);
  const winner=race.flat()[0];
  assert.equal(winner.revision,'2');
  assert.deepEqual(winner.payload,data(race[0].length?2:3));
  assert.deepEqual(await read(second),winner);
  pass(phase);
  await rejectWrite('stale after race','1',409);
  await rejectWrite('missing after success',undefined,400);
  phase='two devices and conflict exports';
  const adapter=u=>({verify:u.verify,read:()=>read(u),compareAndSet:async(n,p)=>(await update(u,n,p))[0]??null});
  const x=new ProfileSync(new Device()), y=new ProfileSync(new Device());
  for(const [device,user] of [[x,a],[y,second]])assert.equal(await device.connect(adapter(user)),'downloaded');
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
  phase='exactly 2 MiB';
  assert.equal((await update(b,1,boundary))[0].revision,'2');
  let caseIndex=0;
  for(const bad of [{...boundary,pad:boundary.pad+'x'}, {...data(0),version:2},{version:1},{version:1,heroes:Array(501).fill({})}]){
    phase=['2 MiB plus one','wrong version','missing heroes','501 heroes'][caseIndex++];
    const r=await patch(b,'2',bad);
    assert.equal(r.value.code,'23514');
  }
  phase='boundary unchanged';
  assert.deepEqual((await read(b)).payload,boundary);
  phase='500 heroes';
  assert.equal((await update(b,2,{version:1,heroes:Array(500).fill({})}))[0].revision,'3');
  pass('payload and revision boundaries');
  phase='final isolation';
  assert.equal((await read(a)).revision,'3');
  assert.deepEqual((await read(a)).payload,data(4));
  assert.equal((await read(b)).payload.heroes.length,500);
  pass(phase);
} catch {
  console.error('FAIL',phase);
  process.exitCode=1;
}
