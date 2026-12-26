// Disposable disk-backed test double, not a proposed client storage format.
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {ProfileSync} from '../../profiles/engine.mjs';
import {FakeDatabase} from './fakes.mjs';

const dir=mkdtempSync(join(tmpdir(),'sync-fixture-'));
function openStore(){
  const db=new DatabaseSync(join(dir,'profiles.db'));
  db.exec('create table if not exists device(owner text primary key, generation integer, record text)');
  return {
    close:()=>db.close(),
    get:id=>JSON.parse(db.prepare('select record from device where owner=?').get(id)?.record??'null'),
    replace(id,generation,record){
      const row=JSON.stringify(record);
      const result=generation===0
        ?db.prepare('insert or ignore into device values (?,?,?)').run(id,1,row)
        :db.prepare('update device set generation=generation+1,record=? where owner=? and generation=?').run(row,id,generation);
      if(result.changes!==1)throw Error('stale-tab');
    }
  };
}
const remote=new FakeDatabase(),a=remote.session('A'),b=remote.session('B');
const payload={version:1,heroes:[],stock:47};
let store=openStore();
try {
  let engine=new ProfileSync(store);
  await engine.connect(a);
  engine.stage(payload,engine.editTicket());
  engine.logout();
  store.close();
  store=openStore();
  engine=new ProfileSync(store);
  assert.equal(await engine.connect(b),'empty');
  assert.equal(engine.snapshot(),null);
  assert.equal(await engine.connect(a),'pending');
  assert.deepEqual(JSON.parse(engine.exportJSON()),payload);
  assert.equal(await engine.onOnline(),'saved');
  assert.equal(remote.writes,1);
  console.log('PASS pending profile survives SQLite reopen and stays isolated across account switches');
} finally {
  store.close();
  rmSync(dir,{recursive:true,force:true});
}
