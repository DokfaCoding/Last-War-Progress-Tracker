const assert=require('node:assert/strict');
const {calculate,valid}=require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/calendar.js','utf8')+';serverCalendar');
const record={season:'7',time:'02:00',start:'2027-01-11',pre:'2026-12-28'};
const at=(time,r=record)=>calculate(r,Date.parse(time)).current;
assert.equal(at('2026-12-28T01:59:59Z'),null);
assert.equal(at('2026-12-28T02:00Z').day,1);
assert.equal(at('2027-01-11T01:59:59Z').day,14);
assert.equal(at('2027-01-11T01:59:59Z',{...record,pre:''}),null);
for(const [t,day,week] of [['2027-01-11T02:00Z',1,1],['2027-01-18T01:59:59Z',7,1],['2027-01-18T03:00+01:00',8,2],['2028-01-11T02:00Z',366,53]]){
 const r=at(t);assert.equal(r.phase,'season');assert.equal(r.day,day);assert.equal(r.week,week);
}
for(const start of ['2027-03-27','2027-10-30','2028-02-29']){
 const t=Date.parse(start+'T02:00Z');
 const rows=calculate({...record,start,pre:''},t).rows;
 assert.equal(rows.length,7);
 rows.forEach((r,i)=>{assert.equal(r.day,i+1);assert.equal(r.time,t+i*86400000)});
}
for(const patch of [{time:'24:00'},{pre:record.start},{pre:'2027-01-12'},{start:'2027-02-29'},{season:'0'},{start:''},{start:'invalid'}])assert(!valid({...record,...patch}));
console.log('PASS UTC, offsets, preseason, week, leap day, DST, invalid inputs');
