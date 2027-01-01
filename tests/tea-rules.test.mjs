import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createVisit, step, tick, isMoving, lengthOf, keepsake, FULL } from '../prototype/play/tea/src/visit.mjs';
import { COPY, LOCALES } from '../prototype/play/tea/src/copy.mjs';

const run = (v, seconds) => { for (let s = 0; s < seconds - 1e-8; s += .05) v = tick(v, .05); return v; };
const seated = options => step(createVisit(options), 'enter');
test('three cups, three memories, then a quiet seat and a way home', () => {
  let v = createVisit(); assert.equal(run(v, 30).phase, 'arrive'); v = step(v, 'enter');
  for (let cup = 0; cup < 3; cup++) {
    assert.equal(v.phase, 'pour'); assert.equal(v.cup, cup); assert.equal(v.level, 0);
    assert.equal(run(v, 30).level, 0); assert.equal(step(v, 'skip'), v);
    v = run(step(v, 'pour'), 4.8); assert.equal(v.phase, 'tell'); assert.equal(v.level, FULL); assert.equal(v.pouring, false);
    assert.equal(lengthOf(v), 13); assert.ok(isMoving(v)); v = run(v, 13);
  }
  assert.equal(v.phase, 'rest'); assert.equal(run(v, 90).phase, 'rest');
  v = step(v, 'leave'); assert.equal(v.phase, 'settle'); assert.equal(lengthOf(v), 12);
  v = run(v, 12); assert.equal(v.phase, 'shore'); assert.equal(step(v, 'again').phase, 'arrive');
});
test('the pot tilts before tea runs, then seven tenths takes four point two seconds', () => {
  let v = step(seated(), 'hold'); v = run(v, .55); assert.equal(v.level, 0);
  v = run(v, 2.1); assert.ok(Math.abs(v.level - FULL / 2) < .001);
  v = run(v, 2.1); assert.equal(v.phase, 'tell'); assert.equal(v.level, .7);
});
test('letting go early stops without losing tea; hand and calm pouring can take turns', () => {
  let v = run(step(seated(), 'hold'), 1.5); const level = v.level;
  v = step(v, 'let'); assert.equal(v.pouring, false); assert.equal(run(v, 9).level, level);
  v = step(v, 'pour'); assert.equal(v.calm, true); assert.equal(run(v, .55).level, level);
  v = run(v, 1); v = step(v, 'hold'); assert.equal(v.calm, false);
  v = run(v, 5); assert.equal(v.phase, 'tell'); assert.equal(v.level, FULL);
});
test('repeated hold or pour does not restart the tilt, and let stops pouring', () => {
  let v = run(step(seated(), 'hold'), .5); v = step(v, 'hold'); v = run(v, .1); assert.ok(v.level > 0);
  v = step(v, 'pour'); const before = v.level; v = step(v, 'let'); assert.equal(v.pouring, false);
  v = run(v, .7); assert.equal(v.level, before);
});
test('pause stops the hand, freezes the rules, and calm pouring waits for resume', () => {
  const v = step(run(step(seated(), 'hold'), 1), 'pause'); assert.equal(v.pouring, false);
  assert.equal(tick(v, .1), v); assert.equal(step(v, 'hold'), v); assert.equal(step(v, 'resume').pouring, false);
  const calm = step(run(step(seated(), 'pour'), 1), 'pause'); assert.equal(tick(calm, .1), calm);
  assert.ok(run(step(calm, 'resume'), 1).level > calm.level);
});
test('only passages can be skipped; next is the same choice in reduced motion', () => {
  let v = seated({ reduced: true }); assert.equal(run(v, 90).phase, 'pour');
  for (const event of ['hold', 'pour', 'hold']) {
    v = step(v, event); assert.equal(v.phase, 'tell'); assert.equal(v.level, FULL);
    assert.equal(run(v, 90).phase, 'tell'); v = step(v, 'next');
  }
  assert.equal(v.phase, 'rest'); v = step(v, 'leave'); assert.equal(v.phase, 'settle');
  assert.equal(run(v, 90).phase, 'settle'); assert.equal(step(v, 'skip').phase, 'shore');
});
test('reset, invalid events and invalid clocks cannot leave tea running', () => {
  const v = step(seated(), 'hold');
  for (const dt of [0, -1, NaN, Infinity]) assert.equal(tick(v, dt), v);
  assert.equal(step(v, 'unknown'), v); assert.equal(step(v, 'leave'), v);
  for (const event of ['again', 'home']) assert.deepEqual(step(v, event), createVisit());
  assert.deepEqual(Object.keys(v).sort(), ['phase','t','clock','been','paused','reduced','cup','level','pouring','calm'].sort());
  assert.doesNotMatch(readFileSync(new URL('../prototype/play/tea/src/visit.mjs', import.meta.url), 'utf8'), /document|window|localStorage|fetch\(|performance|Date\.now|score|streak|merit/);
});
test('the keepsake is exactly the place, visit, version and local day', () => {
  assert.deepEqual(keepsake(new Date(2027, 0, 1)), { place:'street', activity:'pot-of-tea', version:1, date:'2027-01-01' });
});
test('six languages share complete, plain words without digits or promises', () => {
  assert.deepEqual(LOCALES, ['zh-Hans','en','fr','es','th','ja']); const keys = Object.keys(COPY.en);
  for (const language of LOCALES) {
    const c = COPY[language]; assert.deepEqual(Object.keys(c), keys);
    for (const [key, value] of Object.entries(c)) { assert.equal(typeof value, 'string'); assert.ok(value.trim(), language + ' ' + key); assert.doesNotMatch(value, /\n\s*\n|[\p{N}]/u); }
    assert.equal(new Set([c.boat,c.ride,c.branch]).size, 3);
    assert.doesNotMatch(Object.values(c).join(' '), /merit|karma|功德|福气|lucky|fortune|reward|points|幸運|โชคดี|mérite|suerte/i);
  }
  assert.equal(COPY.en.title, 'A pot of tea'); assert.equal(COPY['zh-Hans'].title, '一壶茶');
});
test('sound is made only on request, softly, with a limiter and no fetched recording', async () => {
  const { createSound } = await import('../prototype/play/tea/src/sound.mjs'); let made=0, started=0, limited=0, loudest=0;
  const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(v){loudest=Math.max(loudest,v);},exponentialRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}});
  const node=()=>({gain:param(),pan:param(),frequency:param(),Q:param(),threshold:param(),ratio:param(),connect:n=>n,start(){started++;},stop(){}});
  const sound=createSound(()=>{made++;return new Proxy({currentTime:0,sampleRate:800,resume:async()=>{},suspend:async()=>{},close(){},createDynamicsCompressor(){limited++;return node();},createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)})},{get:(o,k)=>k in o?o[k]:k.startsWith?.('create')?node:undefined});});
  const state={clock:2,rain:1,pouring:true,level:.3,sun:0,phase:'pour',cup:0,events:[]}; sound.follow(state); assert.equal(made,0); assert.equal(sound.on,false);
  sound.toggle(); sound.follow(state); sound.follow({...state,phase:'tell',pouring:false}); assert.ok(started>2); assert.equal(limited,1); assert.ok(loudest>0 && loudest<=.3);
  sound.toggle(); started=0; sound.follow(state); assert.equal(started,0); sound.close();
  assert.doesNotMatch(readFileSync(new URL('../prototype/play/tea/src/sound.mjs',import.meta.url),'utf8'), /fetch\(|\.mp3|\.ogg|\.wav|new Audio\(/);
});
