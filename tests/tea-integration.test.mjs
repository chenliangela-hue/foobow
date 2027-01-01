import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import vm from 'node:vm';
import * as site from '../prototype/app/frame/site.mjs';
import * as words from '../prototype/app/frame/words.mjs';
import { contentsMarkup } from '../prototype/app/frame/frame.mjs';
import { PLACES } from '../prototype/app/places.mjs';
import { keepsake, createVisit, step, tick } from '../prototype/play/tea/src/visit.mjs';
import { COPY } from '../prototype/play/tea/src/copy.mjs';
const read = path => readFile(new URL('../prototype/' + path, import.meta.url), 'utf8');
const app = await read('app/app.js'), source = await read('app/keepsakes.js');
const declaration = name => app.match(new RegExp(`^function ${name}\\([^]*?^}`, 'm'))?.[0] || assert.fail(name);
const record = keepsake(new Date(2027,0,1));
function node(tagName = 'div') { return { tagName, children:[], dataset:{}, textContent:'', hidden:false, append(...nodes){this.children.push(...nodes);}, replaceChildren(){this.children=[];}, get childElementCount(){return this.children.length;}, querySelector(){return null;}, getClientRects(){return [1];}, closest(){return null;}, focus(){} }; }
function album(rows, language = 'en', protocol = 'https:') {
  let stored = JSON.stringify(rows), writes = 0; const ids = new Map(), assigned = [], cards = [];
  const el = id => { if (!ids.has(id)) ids.set(id,node()); return ids.get(id); };
  const context = vm.createContext({ URLSearchParams, Intl, state:{language}, normalizeLocale:v=>v,
    location:{protocol,assign:to=>assigned.push(to)}, document:{getElementById:el,createElement:node,querySelector:()=>null},
    localStorage:{getItem:()=>stored,setItem(k,v){stored=v;writes++;},removeItem(){stored=null;writes++;}},
    openCard:(...args)=>cards.push(args),navigateTo(){},showWaters(){},waterMap:{visit(){}} });
  for (const name of [...app.matchAll(/^function (\w+Address)\(/gm)].map(m=>m[1]).concat('mapReturn')) vm.runInContext(declaration(name), context);
  vm.runInContext(source.replace('import("./postcard.mjs")','Promise.resolve({openCard})')+';globalThis.album=keepsakes;',context);
  return {context,el,assigned,cards,get stored(){return stored;},get writes(){return writes;}};
}
test('tea is the second street visit without moving its doors or the five destinations', () => {
  assert.deepEqual(site.GAMES.tea,{folder:'../tea/',place:'street'});
  assert.deepEqual(site.child(site.destination('map'),'street').pages,[{id:'lamps',kind:'game',game:'lamps',status:'ready'},{id:'tea',kind:'game',game:'tea',status:'ready'}]);
  assert.deepEqual(PLACES.street.also,['tea']); assert.equal(PLACES.street.lead,'lamps');
  assert.deepEqual(site.SITE.map(d=>d.id),['today','map','wishes','community','profile']);
});
for (const language of words.LOCALES) test(`tea has the same name, album row, card and revisit in ${language}`, async () => {
  const c = COPY[language], f = album([record],language); assert.equal(words.name('tea',language),c.title); assert.equal(words.name('street',language),c.place);
  f.context.album.render(); assert.equal(f.el('albumStatus').textContent,''); const row = f.el('visits').children[0], buttons = row.children[1].children;
  assert.equal(row.children[0].children[0].textContent,c.place+' · '+c.title); assert.ok(row.children[0].children[1].textContent.endsWith(' · '+c.virtual));
  buttons[0].onclick(); const url = new URL(f.assigned[0],'https://example.test'); assert.equal(url.pathname,'/play/tea/'); assert.equal(url.searchParams.get('lang'),language); assert.equal(url.searchParams.get('from'),'/app/?view=profile');
  buttons[1].onclick({currentTarget:buttons[1]}); await Promise.resolve(); assert.deepEqual(f.cards[0],[language,c.place+' · '+c.virtual,'pot-of-tea']);
  assert.ok(contentsMarkup(language,game=>'/play/'+game+'/').includes('href="/play/tea/">'+c.title+'</a>'));
});
test('the tea address defaults to the street and disappears in file mode', () => {
  const f=album([]); const url=new URL(f.context.teaAddress(),'https://example.test'); assert.equal(url.searchParams.get('from'),'/app/?view=map&place=street');
  const file=album([record],'en','file:'); assert.equal(file.context.teaAddress(),null); file.context.album.render(); assert.equal(file.el('visits').children[0].children[1].children[0].hidden,true);
});
test('the street companion preserves its map mode and filter', async () => {
  const f=album([]); Object.assign(f.context,{model:{site,words,places:{PLACES}},waterMap:{mode:'list'},visitor:{current:{setting:'street'}}});
  vm.runInContext((await read('app/visit.js')).match(/^  function alsoAt\([^]*?^  }/m)[0],f.context);
  const links=f.context.alsoAt({place:{id:'street'}}); assert.equal(links.length,1); assert.equal(links[0].id,'tea');
  const url=new URL(links[0].address,'https://example.test'); assert.equal(url.pathname,'/play/tea/'); assert.equal(url.searchParams.get('from'),'/app/?view=map&place=street&setting=street&layout=list');
});
test('album rejects extra tea fields without writing or discarding other visits', () => {
  for (const bad of [{...record,cup:2},{...record,level:.7},{...record,note:'x'},{...record,wish:'x'},{...record,place:'river'},{...record,version:2},{...record,date:'2027-02-30'}]) {
    const f=album([bad]), before=f.stored; f.context.album.offer(); f.el('keepVisit').onclick(); f.context.album.render(); assert.equal(f.writes,0); assert.equal(f.stored,before); assert.equal(f.el('albumStatus').textContent,f.context.album.text('failed'));
  }
});
test('the real save handler keeps one tea row per day and preserves existing visits', async () => {
  const main=await read('play/tea/src/main.mjs'), save=main.match(/\$\('keep'\).addEventListener\('click', \(\) => \{([^\n]+)\}\);/)[1];
  const other={place:'river',activity:'old-ferry',version:1,date:record.date}, f=album([other]);
  Object.assign(f.context,{SAVE:'foobow.visits.v1',keepsake:()=>record,present(){},$:()=>assert.fail('save failed')});
  for (let i=0;i<2;i++) vm.runInContext(`(() => {let kept; ${save}\n})()`,f.context);
  assert.deepEqual(JSON.parse(f.stored),[other,record]); f.context.album.render(); assert.equal(f.el('albumStatus').textContent,'');
  f.el('visits').children[1].children[1].children[2].onclick(); assert.deepEqual(JSON.parse(f.stored),[other]);
});
test('postcards use the tea rest painting', async () => { assert.match(await read('app/postcard.mjs'), /"pot-of-tea":"\.\.\/play\/tea\/assets\/still-rest\.webp"/); });
async function hands(reduced = false) {
  const main=await read('play/tea/src/main.mjs'), nodes=new Map(), globalEvents=new Map(); let now=10000;
  const el=id=>{if (!nodes.has(id)) nodes.set(id,{open:false,events:new Map(),setPointerCapture(){},addEventListener(type,fn){this.events.set(type,fn);}});return nodes.get(id);};
  const document={hidden:false,addEventListener:(type,fn)=>globalEvents.set(type,fn)};
  const events=[], context=vm.createContext({document,last:0,sound:{hold(){}},wake(){},visit:step(createVisit({reduced}),'enter'),$:el,answered:-1e4,hot:0,performance:{now:()=>now},addEventListener:(type,fn)=>globalEvents.set(type,fn),FIRST:()=>context.visit.phase==='tell'?'next':'pour',send(event){events.push(event);context.visit=step(context.visit,event);}});
  vm.runInContext(main.split('// ---------------------------------------------------------------- hands')[1].split('// ---------------------------------------------------------------- one clock')[0],context);
  vm.runInContext(main.match(/^document.addEventListener\('visibilitychange'[^\n]+/m)[0],context);
  const event=extra=>({pointerId:1,isPrimary:true,button:0,timeStamp:now,detail:1,preventDefault(){this.prevented=true;},...extra});
  return {context,el,events,advance(seconds){for(let i=0;i<seconds*20;i++)context.visit=tick(context.visit,.05);now+=seconds*1000;},pointer(id,type,extra={}){const e=event(extra);el(id).events.get(type)(e);return e;},key(type,key,id='scene',extra={}){const e=event({key,target:el(id),...extra});globalEvents.get(type)(e);return e;},blur(){globalEvents.get('blur')();},hide(){document.hidden=true;globalEvents.get('visibilitychange')();}};
}
test('scene holds stop on release, cancellation, lost capture and focus loss', async () => {
  for (const end of ['pointerup','pointercancel','lostpointercapture','blur','hide']) {
    const h=await hands();h.pointer('scene','pointerdown');h.advance(1);const level=h.context.visit.level;assert.ok(level>0);
    if(end==='blur')h.blur();else if(end==='hide')h.hide();else h.pointer('scene',end);h.advance(1);assert.equal(h.context.visit.level,level);assert.equal(h.context.visit.pouring,false);
  }
});
test('the button offers short calm pours, long hand pours and screen-reader clicks', async () => {
  const h=await hands();h.pointer('primary','pointerdown');h.advance(.1);h.pointer('primary','pointerup');assert.equal(h.context.visit.calm,true);
  h.pointer('primary','click');assert.equal(h.events.filter(e=>e==='pour').length,1);
  const long=await hands();long.pointer('primary','pointerdown');long.advance(1);long.pointer('primary','pointerup');assert.equal(long.context.visit.pouring,false);
  const reader=await hands();reader.pointer('primary','click',{detail:0});assert.equal(reader.context.visit.calm,true);
});
test('space and enter hold without repeats, release on keyup, and short button presses finish calmly', async () => {
  for(const key of [' ','Enter']) {
    const h=await hands();assert.ok(h.key('keydown',key).prevented);h.key('keydown',key,'scene',{repeat:true});assert.equal(h.events.filter(e=>e==='hold').length,1);h.advance(1);h.key('keyup',key);assert.equal(h.context.visit.pouring,false);
    const button=await hands();button.key('keydown',key,'primary');button.advance(.1);button.key('keyup',key,'primary');assert.equal(button.context.visit.calm,true);
  }
});
test('a held key cannot repeat into the next memory after an instant reduced fill', async () => {
  const h=await hands(true);h.key('keydown','Enter','primary');assert.equal(h.context.visit.phase,'tell');
  assert.ok(h.key('keydown','Enter','primary',{repeat:true}).prevented);h.key('keyup','Enter','primary');assert.equal(h.context.visit.phase,'tell');
});
test('still pictures retain the previous memory while another cup waits', async () => {
  const main=await read('play/tea/src/main.mjs'), context=vm.createContext({visit:{phase:'arrive',cup:0}});
  vm.runInContext(main.match(/const MEMORIES = [^\n]+/)[0]+main.match(/const stillName = [^\n]+/)[0]+';globalThis.pictureName=stillName;',context);
  for(const [phase,cup,name] of [['arrive',0,'arrive'],['pour',0,'arrive'],['tell',0,'boat'],['pour',1,'boat'],['tell',1,'ride'],['pour',2,'ride'],['tell',2,'branch'],['rest',2,'rest'],['settle',2,'shore'],['shore',2,'shore']]){context.visit={phase,cup};assert.equal(context.pictureName(),name);}
});
test('asking for sound in a waiting still picture starts the current sound immediately', async () => {
  const main=await read('play/tea/src/main.mjs'); let click, followed=0;
  const sound={on:false,toggle(){this.on=!this.on;},hold(){}};
  const context=vm.createContext({document:{hidden:false},visit:{paused:false},sound,$:()=>({addEventListener(type,fn){click=fn;}}),present(){},followSound(){assert.equal(sound.on,true);followed++;}});
  vm.runInContext(main.match(/\$\('sound'\).addEventListener\('click'[^\n]+/)[0],context);click();assert.equal(followed,1);
});
test('coordinator supplies tea pictures, fonts, act, place and scene', async () => {
  for (const file of ['src/act.mjs','src/place.mjs','src/engine/scene.mjs','assets/fonts/han.woff2','assets/fonts/kana.woff2',...['arrive','boat','ride','branch','rest','shore'].flatMap(n=>[`assets/still-${n}.webp`,`assets/still-${n}-tall.webp`])]) assert.ok((await stat(new URL('../prototype/play/tea/'+file,import.meta.url))).size>0,file);
});
