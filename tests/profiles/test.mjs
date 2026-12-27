import test from "node:test";
import assert from "node:assert/strict";
import {ProfileSync,MAX_BYTES,checkPayload} from "../../profiles/engine.mjs";
import {FakeDatabase,Device} from "./fakes.mjs";

const data = stock => ({version:1,heroes:[{name:"Demo",level:1}],stock});
const engine = device => new ProfileSync(device ?? new Device());
async function setup() {
  const db = new FakeDatabase(), a = db.session("A"), device = new Device(), x = engine(device);
  assert.equal(await x.connect(a),"empty");
  x.stage(data(1),x.editTicket());
  assert.equal(await x.onOnline(),"saved");
  return {db,a,x,device};
}

test("guest mode and anonymous sessions cannot use the protocol",async()=>{
  const x=engine(), db=new FakeDatabase();
  assert.throws(()=>x.stage(data(1),x.editTicket()),/locked/);
  await assert.rejects(x.connect(db.session(null)),/unauthorized/);
  assert.throws(()=>x.exportJSON(),/locked/);
  assert.equal(db.writes,0);
});

test("new device requires network and restores only its own profile",async()=>{
  const {db}=await setup(), y=engine(), a=db.session("A");
  a.online=false;
  await assert.rejects(y.connect(a),/offline/);
  assert.throws(()=>y.snapshot(),/locked/);
  a.online=true;
  assert.equal(await y.connect(a),"downloaded");
  assert.deepEqual(JSON.parse(y.exportJSON()),data(1));
  assert.equal(await y.connect(db.session("B")),"empty");
  assert.equal(y.snapshot(),null);
  assert.equal(db.writes,1);
});

test("offline edits, coalesced reconnect, clean refresh and copy isolation",async()=>{
  const {db,x,a}=await setup(), y=engine();
  await y.connect(db.session("A"));
  a.online=false;
  const change=data(2);
  x.stage(change,x.editTicket());
  change.stock=999;
  await assert.rejects(x.onOnline(),/offline/);
  assert.equal(x.snapshot().dirty,true);
  assert.equal(db.rows.get("A").payload.stock,1);
  a.online=true;
  await Promise.all([x.onOnline(),x.onOnline()]);
  assert.equal(db.writes,2);
  assert.equal(await y.onOnline(),"downloaded");
  assert.equal(y.snapshot().payload.stock,2);
});

test("simultaneous writes preserve both JSON versions and never auto-merge",async()=>{
  const {db,x}=await setup(), y=engine();
  await y.connect(db.session("A"));
  x.stage(data(2),x.editTicket());
  y.stage(data(3),y.editTicket());
  const result=await Promise.all([x.onOnline(),y.onOnline()]);
  assert.deepEqual(result.slice().sort(),["conflict","saved"]);
  const loser=[x,y][result.indexOf("conflict")];
  assert.notEqual(loser.exportJSON(),loser.exportJSON("remote"));
  assert.throws(()=>loser.stage(data(5),loser.editTicket()),/resolve-first/);
  assert.equal(await loser.onOnline(),"conflict");
  assert.equal(db.writes,2);
});

test("concurrent creation never replaces an existing row",async()=>{
  const db=new FakeDatabase(), x=engine(), y=engine();
  for (const s of [x,y]) await s.connect(db.session("A"));
  x.stage(data(4),x.editTicket()); y.stage(data(5),y.editTicket());
  assert.deepEqual((await Promise.all([x.onOnline(),y.onOnline()])).sort(),["conflict","saved"]);
  assert.equal(db.writes,1);
});

test("lost acknowledgement recovered after restart without a second write",async()=>{
  const {x,a,db,device}=await setup();
  a.loseAck=true;
  x.stage(data(5),x.editTicket());
  await assert.rejects(x.onOnline(),/timeout/);
  assert.equal(x.snapshot().dirty,true);
  x.logout();
  const restarted=engine(device);
  await restarted.connect(db.session("A"));
  assert.equal(restarted.snapshot().dirty,false);
  assert.equal(restarted.snapshot().revision,"2");
  assert.equal(db.writes,2);
});

test("logout locks access and keeps pending data separated by owner",async()=>{
  const {x,a,db}=await setup();
  a.online=false;
  x.stage(data(44),x.editTicket());
  x.logout();
  assert.throws(()=>x.snapshot(),/locked/);
  await x.connect(db.session("B"));
  x.stage(data(66),x.editTicket());
  await x.onOnline();
  assert.equal(await x.connect(db.session("A")),"pending");
  assert.equal(x.snapshot().payload.stock,44);
  assert.equal(db.rows.get("B").payload.stock,66);
  assert.equal(db.rows.get("A").payload.stock,1);
});

test("late response after account switch cannot update the next session",async()=>{
  const {x,a,db}=await setup();
  x.stage(data(8),x.editTicket());
  const gate=Promise.withResolvers(), arrived=Promise.withResolvers();
  a.compareAndSet=async()=>{arrived.resolve();return gate.promise};
  const flight=x.onOnline();
  await arrived.promise;
  await x.connect(db.session("B"));
  gate.resolve({user_id:"A",revision:"2",payload:data(8)});
  await assert.rejects(flight,/locked/);
  assert.equal(x.snapshot(),null);
  assert.equal(await x.connect(db.session("A")),"pending");
});

test("owner mismatch, invalid payload and malformed revisions fail closed",async()=>{
  const {x,db}=await setup();
  for(const [delta,reason] of [[{user_id:"B"},/wrong-owner/],[{revision:1},/invalid-revision/],
    [{revision:"0"},/invalid-revision/],[{payload:{version:2}},/invalid-profile/]]) {
    const bad=db.session("A");
    bad.read=async()=>({...db.rows.get("A"),...delta});
    await assert.rejects(x.connect(bad),reason);
    assert.throws(()=>x.snapshot(),/locked/);
  }
  assert.equal(await x.connect(db.session("A")),"clean");
});

test("zero updated rows without a newer version do not acknowledge a write",async()=>{
  const {x,a}=await setup();
  x.stage(data(3),x.editTicket());
  a.compareAndSet=async()=>null;
  await assert.rejects(x.onOnline(),/unconfirmed-write/);
  assert.equal(x.snapshot().dirty,true);
});

test("deleted remote and stale read are not automatically replaced",async()=>{
  const {x,db}=await setup();
  db.rows.delete("A");
  assert.equal(await x.onOnline(),"conflict");
  assert.equal(x.snapshot().conflict,null);
  assert.equal(JSON.parse(x.exportJSON()).stock,1);
  assert.equal(db.writes,1);
});

test("quota, malformed JSON and 500 hero limit preserve the original local value",async()=>{
  const {x,device}=await setup(), original=x.snapshot();
  const ticket=x.editTicket(), save=value=>x.stage(value,ticket);
  checkPayload({version:1,heroes:Array(500).fill({})});
  assert.throws(()=>save({version:1,heroes:Array(501).fill({})}),/invalid-profile/);
  assert.throws(()=>save(data(Infinity)),/not-json/);
  assert.throws(()=>save(data("é".repeat(MAX_BYTES/2))),/oversize/);
  device.full=true;
  assert.throws(()=>save(data(9)),/local-quota/);
  assert.deepEqual(x.snapshot(),original);
});

test("server-side size rejection keeps a local JSON backup",async()=>{
  const {x,db}=await setup();
  const payload=data("");
  payload.stock="x".repeat(MAX_BYTES-Buffer.byteLength(JSON.stringify(payload)));
  x.stage(payload,x.editTicket());
  await assert.rejects(x.onOnline(),/server-size/);
  assert.equal(JSON.parse(x.exportJSON()).stock.length,payload.stock.length);
  assert.equal(x.snapshot().dirty,true);
  assert.equal(db.writes,1);
});

test("stale tab and concurrent edit during upload cannot discard local work",async()=>{
  const {x,db,device,a}=await setup(), y=engine(device);
  await y.connect(db.session("A"));
  const generation=y.editTicket();
  x.stage(data(2),x.editTicket());
  assert.throws(()=>y.stage(data(3),generation),/stale-tab/);
  const write=a.compareAndSet.bind(a);
  a.compareAndSet=async(...args)=>{
    const reply=await write(...args);
    y.stage(data(4),y.editTicket());
    return reply;
  };
  await assert.rejects(x.onOnline(),/stale-tab/);
  assert.equal(x.snapshot().payload.stock,4);
  assert.equal(await y.onOnline(),"conflict");
  assert.equal(JSON.parse(y.exportJSON("remote")).stock,2);
});

test("large bigint revisions stay exact",async()=>{
  const db=new FakeDatabase(),x=engine();
  db.rows.set("A",{user_id:"A",revision:"9007199254740993",payload:data(1)});
  await x.connect(db.session("A"));
  x.stage(data(2),x.editTicket());
  await x.onOnline();
  assert.equal(x.snapshot().revision,"9007199254740994");
});

test("network event retries staged work, logout detaches the listener",async()=>{
  const {x,a,db}=await setup();
  const events=new EventTarget(), result=Promise.withResolvers();
  x.listenForReconnect(events,result.resolve);
  a.online=false;
  x.stage(data(8),x.editTicket());
  a.online=true;
  events.dispatchEvent(new Event("online"));
  assert.equal(await result.promise,"saved");
  x.logout();
  await x.connect(db.session("B"));
  x.stage(data(9),x.editTicket());
  events.dispatchEvent(new Event("online"));
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(db.rows.has("B"),false);
});

test("identity changes during revalidation lock the old view",async()=>{
  const {x,a,db}=await setup();
  x.stage(data(9),x.editTicket());
  a.verify=async()=>"B";
  await assert.rejects(x.onOnline(),/identity-changed/);
  assert.throws(()=>x.exportJSON(),/locked/);
  assert.equal(db.writes,1);
});

test("failure to save the acknowledgement keeps pending state recoverable",async()=>{
  const {x,a,device,db}=await setup();
  x.stage(data(8),x.editTicket());
  const write=a.compareAndSet.bind(a);
  a.compareAndSet=async(...args)=>{
    const reply=await write(...args);
    device.full=true;
    return reply;
  };
  await assert.rejects(x.onOnline(),/local-quota/);
  assert.equal(x.snapshot().dirty,true);
  device.full=false;
  assert.equal(await x.onOnline(),"downloaded");
  assert.equal(db.writes,2);
});

test("a delayed edit cannot cross account or login boundaries at the same generation",async()=>{
  const x=engine(),db=new FakeDatabase();
  await x.connect(db.session("A"));
  const ticket=x.editTicket();
  for (const owner of ["B","A"]) {
    await x.connect(db.session(owner));
    assert.throws(()=>x.stage(data(4),ticket),/stale-session/);
    assert.equal(x.snapshot(),null);
  }
});

test("explicit session rejection locks access, unlike a transport outage",async()=>{
  const {x,a,db}=await setup();
  const ticket=x.editTicket();
  a.subject=null;
  await assert.rejects(x.onOnline(),/unauthorized/);
  assert.throws(()=>x.stage(data(4),ticket),/locked/);
  assert.equal(db.writes,1);
});
