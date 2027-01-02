import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createVisit, step, tick, isMoving, lengthOf, keepsake, PAPERS } from '../prototype/play/kite/src/visit.mjs';
import { COPY, LOCALES } from '../prototype/play/kite/src/copy.mjs';

const run = (v, seconds) => { for (let s = 0; s < seconds - 1e-8; s += .05) v = tick(v, .05); return v; };
const mend = options => step(createVisit(options), 'enter');
const patched = options => PAPERS.reduce(v => step(v, 'place'), mend(options));

test('the blossom, cloud and fish mend the kite before it lifts, flies and returns', () => {
  assert.deepEqual(PAPERS, ['blossom','cloud','fish']);
  let v = createVisit(); assert.equal(run(v, 30).phase, 'arrive'); v = step(v, 'enter');
  for (let i = 0; i < 3; i++) { assert.equal(v.phase, 'mend'); assert.equal(v.mended, i); assert.equal(run(v, 30).mended, i); v = step(v, 'place'); assert.equal(v.held, false); }
  assert.equal(v.phase, 'mend'); assert.equal(lengthOf(v), 1.6); assert.ok(isMoving(v));
  assert.equal(run(v, 1.55).phase, 'mend'); v = run(v, 1.6); assert.equal(v.phase, 'lift'); assert.equal(lengthOf(v), 7);
  v = run(v, 7); assert.equal(v.phase, 'fly'); assert.equal(run(v, 120).phase, 'fly'); assert.equal(isMoving(v), false);
  v = step(v, 'leave'); assert.equal(v.phase, 'settle'); assert.equal(lengthOf(v), 12);
  v = run(v, 12); assert.equal(v.phase, 'shore'); assert.equal(step(v, 'again').phase, 'arrive');
});
test('a paper may be carried, returned and tried again without losing any mend', () => {
  let v = step(mend(), 'take'); assert.equal(v.held, true); assert.equal(step(v, 'take'), v);
  v = step(v, ['move', .3, -.7]); assert.deepEqual(v.hand, {x:.3,y:-.7});
  v = step(v, 'drop'); assert.equal(v.held, false); assert.equal(v.mended, 0);
  v = step(step(v, 'take'), 'place'); assert.equal(v.mended, 1); assert.equal(v.held, false);
  v = step(step(v, 'place'), 'place'); assert.equal(step(v, 'take'), v); assert.equal(step(v, 'place'), v);
});
test('hands are finite clamped numbers, and arrows lean by a quarter', () => {
  let v = mend(); v = step(v, ['move', 5, -5]); assert.deepEqual(v.hand, {x:1,y:-1});
  for (const event of [['move',NaN,0],['move',0,Infinity],['move','0',0],['move',null,0],['lean',0,'1'],['move',0]]) assert.equal(step(v, event), v);
  v = step(v, ['lean', -1, 1]); assert.deepEqual(v.hand, {x:.75,y:-.75});
  const arrive = createVisit(); assert.equal(step(arrive, ['move', 1, 1]), arrive); assert.equal(step(arrive, ['lean', 1, 1]), arrive);
  const fly = run(patched(), 8.6); assert.deepEqual(step(fly, ['move', -.2, .8]).hand, {x:-.2,y:.8});
});
test('a turn is six seconds of flight, never an end to the visit', () => {
  let v = run(patched(), 8.6); v = step(v, 'turn'); assert.equal(v.turn, 6);
  v = run(v, 3); assert.ok(Math.abs(v.turn - 3) < 1e-8); v = run(v, 3); assert.equal(v.turn, 0); assert.equal(v.phase, 'fly');
  assert.equal(step(mend(), 'turn').turn, 0); assert.equal(step(v, 'skip'), v);
});
test('reduced motion mends at once and waits at both passages; turns stay still', () => {
  let v = mend({reduced:true}); assert.equal(run(v, 30).mended, 0);
  v = step(step(step(v, 'place'), 'place'), 'place'); assert.equal(v.phase, 'lift');
  assert.equal(run(v, 90).phase, 'lift'); v = step(v, 'next'); assert.equal(v.phase, 'fly'); assert.equal(step(v, 'turn').turn, 0);
  v = step(v, 'leave'); assert.equal(run(v, 90).phase, 'settle'); assert.equal(step(v, 'next').phase, 'shore');
});
test('pause releases the paper and freezes rules, while only passages can be skipped', () => {
  const v = step(step(mend(), 'take'), 'pause'); assert.equal(v.held, false); assert.equal(tick(v, .1), v); assert.equal(step(v, 'place'), v);
  assert.equal(step(v, 'resume').paused, false); assert.equal(step(mend(), 'next').phase, 'mend');
  let p = step(patched(), 'skip'); assert.equal(p.phase, 'lift'); p = step(p, 'skip'); assert.equal(p.phase, 'fly');
  assert.equal(step(step(p, 'leave'), 'skip').phase, 'shore');
});
test('invalid clocks and events do nothing; reset keeps only preferences and return knowledge', () => {
  const v = step(mend({been:true}), 'take'); for (const dt of [0,-1,NaN,Infinity,'1']) assert.equal(tick(v,dt),v);
  for (const event of [undefined,null,{},[],'unknown','leave']) assert.equal(step(v,event),v);
  for (const event of ['again','home']) assert.deepEqual(step(v,event),createVisit({been:true}));
  assert.deepEqual(Object.keys(v).sort(), ['phase','t','clock','been','paused','reduced','mended','held','hand','turn'].sort());
  assert.doesNotMatch(readFileSync(new URL('../prototype/play/kite/src/visit.mjs',import.meta.url),'utf8'), /document|window|localStorage|fetch\(|performance|Date\.now|score|streak|merit/);
});
test('the keepsake is exactly the hill, activity, version and local day', () => {
  assert.deepEqual(keepsake(new Date(2027,0,1)), {place:'hill',activity:'mended-kite',version:1,date:'2027-01-01'});
});
test('six languages have complete plain words and short titles', () => {
  assert.deepEqual(LOCALES, ['zh-Hans','en','fr','es','th','ja']); const keys = Object.keys(COPY.en);
  for (const language of LOCALES) {
    const c = COPY[language]; assert.deepEqual(Object.keys(c),keys);
    for (const [key,value] of Object.entries(c)) { assert.equal(typeof value,'string'); assert.ok(value.trim(),language+' '+key); assert.doesNotMatch(value,/\n\s*\n|[\p{N}]/u); }
    assert.equal(new Set([c.blossom,c.cloud,c.fish]).size,3);
    assert.doesNotMatch(Object.values(c).join(' '), /merit|karma|功德|福气|lucky|fortune|reward|points|幸運|โชคดี|mérite|suerte/i);
  }
  for (const l of ['en','fr','es']) assert.ok(COPY[l].title.replace(/[^\p{L}]/gu,'').length <= 16);
  assert.equal(COPY.en.title,'The mended kite'); assert.equal(COPY['zh-Hans'].title,'补好的风筝');
});
test('sound is opt-in, locally synthesized, limited, quiet and follows each paper only once', async () => {
  const { createSound, NOTES } = await import('../prototype/play/kite/src/sound.mjs'); let made=0, started=0, limited=0, loudest=0;
  const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(v){loudest=Math.max(loudest,v);},exponentialRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}});
  const node=()=>({gain:param(),pan:param(),frequency:param(),Q:param(),threshold:param(),ratio:param(),connect:n=>n,start(){started++;},stop(){}});
  const sound=createSound(()=>{made++;return new Proxy({currentTime:0,sampleRate:800,resume:async()=>{},suspend:async()=>{},close(){},createDynamicsCompressor(){limited++;return node();},createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)})},{get:(o,k)=>k in o?o[k]:k.startsWith?.('create')?node:undefined});});
  const state={clock:2,wind:.5,pull:.3,sink:0,phase:'mend',mended:0,events:[]}; sound.follow(state); assert.equal(made,0); assert.equal(sound.on,false);
  sound.toggle(); sound.follow(state); const before=started; sound.follow({...state,mended:1,events:[{kind:'paper'}]}); assert.ok(started>before);
  const once=started; sound.follow({...state,mended:1,events:[{kind:'paper'}]}); assert.equal(started,once);
  sound.follow({...state,phase:'fly',mended:3}); sound.follow({...state,phase:'shore',sink:1,mended:3});
  assert.equal(limited,1); assert.ok(loudest>0 && loudest<=.3); assert.ok(NOTES[0]<NOTES[1] && NOTES[1]<NOTES[2]);
  sound.toggle(); started=0; sound.follow(state); assert.equal(started,0); sound.close();
  assert.doesNotMatch(readFileSync(new URL('../prototype/play/kite/src/sound.mjs',import.meta.url),'utf8'), /fetch\(|\.mp3|\.ogg|\.wav|new Audio\(/);
});
