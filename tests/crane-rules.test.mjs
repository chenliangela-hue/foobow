import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createVisit, step, tick, isMoving, lengthOf, keepsake, FOLDS } from '../prototype/play/crane/src/visit.mjs';
import { COPY, LOCALES } from '../prototype/play/crane/src/copy.mjs';
const run = (v, seconds) => { for (let s=0;s<seconds-1e-8;s+=.05) v=tick(v,.05); return v; };
const fold = options => step(createVisit(options),'enter');
const folded = options => FOLDS.reduce(v=>run(step(v,'place'),.9),fold(options));

test('three folds wait for a hand, then wake, endless flight and morning', () => {
  assert.deepEqual(FOLDS,['first','second','last']); let v=createVisit(); assert.equal(run(v,30).phase,'arrive'); v=step(v,'enter');
  for (let i=0;i<3;i++) { assert.equal(v.folded,i); assert.equal(run(v,30).folded,i); v=step(v,'place'); assert.equal(v.folded,i); v=run(v,.9); assert.equal(v.folded,i+1); assert.equal(v.pull,0); }
  assert.equal(lengthOf(v),1.4); assert.equal(run(v,1.35).phase,'fold'); v=run(v,1.4); assert.equal(v.phase,'wake'); assert.equal(lengthOf(v),7);
  v=run(v,7); assert.equal(v.phase,'fly'); assert.equal(run(v,120).phase,'fly'); assert.equal(isMoving(v),false);
  v=step(v,'leave'); assert.equal(lengthOf(v),13); v=run(v,13); assert.equal(v.phase,'shore'); assert.equal(step(v,'again').phase,'arrive');
});
test('pull is finite and clamped, only held paper moves, and release uses a strict threshold', () => {
  let v=fold(); assert.equal(step(v,['pull',.8]),v); v=step(v,'take'); assert.equal(step(v,'take'),v);
  for (const value of [NaN,Infinity,'1',null,undefined]) assert.equal(step(v,['pull',value]),v);
  assert.equal(step(v,['pull',9]).pull,1); assert.equal(step(v,['pull',-9]).pull,0);
  for (const [pull,done] of [[.45,0],[.451,1],[0,0],[1,1]]) { let p=step(step(v,['pull',pull]),'drop'); assert.equal(p.held,false); p=run(p,1); assert.equal(p.folded,done); assert.equal(p.pull,0); }
  const p=step(step(v,['pull',.2]),'place'); assert.equal(p.held,false); assert.equal(run(p,.9).folded,1);
});
test('automatic folds and reopening have soft ends and do not depend on frame rate', () => {
  const v=step(fold(),'place'), early=tick(v,.05), middle=run(v,.4), later=tick(middle,.05);
  assert.ok(early.pull>0 && early.pull<.05/.9); assert.ok(later.pull-middle.pull>early.pull);
  assert.equal(step(v,'place'),v);
  for (const fps of [30,60,144]) { let p=v; for(let i=0;i<fps*.9;i++)p=tick(p,1/fps); assert.equal(p.folded,1); }
});
test('undo opens only an already folded corner, never after the wings', () => {
  const v=fold(); assert.equal(step(v,'undo'),v); let p=run(step(v,'place'),.9); const held=step(p,'take'); assert.equal(step(held,'undo'),held);
  p=step(p,'undo'); assert.equal(p.folded,0); assert.equal(p.pull,1); p=run(p,.9); assert.equal(p.pull,0); assert.equal(p.folded,0);
  assert.equal(step(folded(),'undo').folded,3);
});
test('flight hands clamp, arrows lean a quarter, turns last six seconds', () => {
  const v=fold(); assert.equal(step(v,['move',1,1]),v); let p=step(step(folded(),'skip'),'next'); assert.equal(p.phase,'fly');
  p=step(p,['move',9,-9]); assert.deepEqual(p.hand,{x:1,y:-1}); p=step(p,['lean',-1,1]); assert.deepEqual(p.hand,{x:.75,y:-.75});
  for (const event of [['move',NaN,0],['lean',0,Infinity],['move',0],['move','0',0]]) assert.equal(step(p,event),p);
  p=step(p,'turn'); assert.equal(p.turn,6); assert.equal(run(p,6).turn,0); assert.equal(run(p,30).phase,'fly');
});
test('reduced motion folds at once and waits for next through wake and settle', () => {
  let v=fold({reduced:true}); for(let i=0;i<3;i++)v=step(v,'place'); assert.equal(v.phase,'wake'); assert.equal(run(v,90).phase,'wake');
  v=step(v,'next'); assert.equal(v.phase,'fly'); assert.equal(step(v,'turn').turn,0); v=step(v,'leave'); assert.equal(run(v,90).phase,'settle'); assert.equal(step(v,'next').phase,'shore');
  let p=step(fold({reduced:true}),'place'); p=step(p,'undo'); assert.equal(p.folded,0); assert.equal(p.pull,0);
  p={...tick(step(fold(),'place'),.1),reduced:true}; const still=run(p,30); assert.equal(still.folded,p.folded); assert.equal(still.pull,p.pull);
});
test('pause releases and freezes the paper; invalid input and resets are harmless', () => {
  let v=step(step(fold({been:true}),'take'),['pull',.7]); v=step(v,'pause'); assert.equal(v.held,false); assert.equal(tick(v,.1),v); assert.equal(step(v,'place'),v); assert.equal(step(v,'resume').paused,false);
  for(const dt of [0,-1,NaN,Infinity,'1'])assert.equal(tick(v,dt),v);
  for(const event of [undefined,null,{},[],'unknown','leave'])assert.equal(step(v,event),v);
  for(const event of ['again','home'])assert.deepEqual(step(v,event),createVisit({been:true}));
  assert.deepEqual(Object.keys(v).sort(),['phase','t','clock','been','paused','reduced','folded','pull','held','hand','turn'].sort());
  assert.equal(step(fold(),'next').phase,'fold'); assert.equal(tick(createVisit(),100).clock,.1);
  assert.doesNotMatch(readFileSync(new URL('../prototype/play/crane/src/visit.mjs',import.meta.url),'utf8'),/document|window|localStorage|fetch\(|performance|Date\.now|score|streak|merit/);
});
test('the keepsake holds exactly the river, activity, version and local date', () => {
  assert.deepEqual(keepsake(new Date(2027,0,1)),{place:'river',activity:'paper-crane',version:1,date:'2027-01-01'});
});
test('six languages have complete plain words and short titles', () => {
  assert.deepEqual(LOCALES, ['zh-Hans','en','fr','es','th','ja']); const keys = Object.keys(COPY.en);
  for (const language of LOCALES) {
    const c = COPY[language]; assert.deepEqual(Object.keys(c),keys);
    for (const [key,value] of Object.entries(c)) { assert.equal(typeof value,'string'); assert.ok(value.trim(),language+' '+key); assert.doesNotMatch(value,/\n\s*\n|[\p{N}]/u); }
    assert.equal(new Set([c.first,c.second,c.last]).size,3);
    assert.doesNotMatch(Object.values(c).join(' '), /merit|karma|功德|福气|lucky|fortune|reward|points|幸運|โชคดี|mérite|suerte/i);
  }
  for (const l of ['en','fr','es']) assert.ok(COPY[l].title.replace(/[^\p{L}]/gu,'').length <= 16);
  assert.equal(COPY.en.title,'The paper crane'); assert.equal(COPY['zh-Hans'].title,'纸鹤');
});
test('sound is opt-in, locally synthesized, limited, quiet and follows each paper only once', async () => {
  const { createSound, NOTES } = await import('../prototype/play/crane/src/sound.mjs'); let made=0, started=0, limited=0, loudest=0;
  const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(v){loudest=Math.max(loudest,v);},exponentialRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}});
  const node=()=>({gain:param(),pan:param(),frequency:param(),Q:param(),threshold:param(),ratio:param(),connect:n=>n,start(){started++;},stop(){}});
  const sound=createSound(()=>{made++;return new Proxy({currentTime:0,sampleRate:800,resume:async()=>{},suspend:async()=>{},close(){},createDynamicsCompressor(){limited++;return node();},createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)})},{get:(o,k)=>k in o?o[k]:k.startsWith?.('create')?node:undefined});});
  const state={clock:2,wind:.5,pull:.3,sink:0,phase:'fold',folded:0,events:[]}; sound.follow(state); assert.equal(made,0); assert.equal(sound.on,false);
  sound.toggle(); sound.follow(state); const before=started; sound.follow({...state,folded:1,events:[{kind:'paper'}]}); assert.ok(started>before);
  const once=started; sound.follow({...state,folded:1,events:[{kind:'paper'}]}); assert.equal(started,once);
  sound.follow({...state,phase:'fly',folded:3}); sound.follow({...state,phase:'shore',sink:1,folded:3});
  assert.equal(limited,1); assert.ok(loudest>0 && loudest<=.3); assert.ok(NOTES[0]<NOTES[1] && NOTES[1]<NOTES[2]);
  sound.toggle(); started=0; sound.follow(state); assert.equal(started,0); sound.close();
  assert.doesNotMatch(readFileSync(new URL('../prototype/play/crane/src/sound.mjs',import.meta.url),'utf8'), /fetch\(|\.mp3|\.ogg|\.wav|new Audio\(/);
});

test('paper falls silent at rest, the flock thins to one voice, and the ending plays once', async () => {
  const {createSound}=await import('../prototype/play/crane/src/sound.mjs'); const targets=[]; let started=0;
  const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(value,at,ease){targets.push({value,at,ease});},cancelScheduledValues(){}});
  const node=()=>({gain:param(),pan:param(),frequency:param(),Q:param(),threshold:param(),ratio:param(),connect:n=>n,start(){started++;},stop(){}});
  const sound=createSound(()=>new Proxy({currentTime:1,sampleRate:800,resume:async()=>{},suspend:async()=>{},close(){},createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)})},{get:(o,k)=>k in o?o[k]:k.startsWith?.('create')?node:undefined}));
  sound.toggle(); const v={phase:'fold',clock:0,folded:0,pull:0,flock:0,sink:0}; sound.follow(v); targets.length=0;
  sound.follow({...v,pull:.3}); assert.ok(targets.some(p=>p.value===.026)); assert.ok(targets.some(p=>p.value===0 && p.at>1)); targets.length=0;
  sound.follow({...v,pull:.3}); assert.ok(!targets.some(p=>p.value===.026)); targets.length=0;
  sound.follow({...v,phase:'fly',flock:1,beat:.8}); assert.equal(targets.filter(p=>p.ease===2.5 && p.value>0).length,3); targets.length=0;
  sound.follow({...v,phase:'settle',flock:1,sink:.4}); assert.equal(targets.filter(p=>p.ease===1.8 && p.value>0).length,1);
  const before=started; sound.follow({...v,phase:'shore',sink:1}); assert.ok(started>before); const once=started; sound.follow({...v,phase:'shore',sink:1}); assert.equal(started,once);
  sound.hold(true); sound.hold(false); sound.close();
  const failed=createSound(()=>{throw new Error('audio unavailable');}); assert.equal(failed.toggle(),false); assert.equal(failed.on,false); failed.follow(v); failed.close();
});
