import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import vm from 'node:vm';
import * as site from '../prototype/app/frame/site.mjs';
import * as words from '../prototype/app/frame/words.mjs';
import { contentsMarkup } from '../prototype/app/frame/frame.mjs';
import { PLACES } from '../prototype/app/places.mjs';
import { keepsake, createVisit, step, tick } from '../prototype/play/kite/src/visit.mjs';
import { COPY } from '../prototype/play/kite/src/copy.mjs';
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
test('kite is the second hill visit without moving its doors or the five destinations', () => {
  assert.deepEqual(site.GAMES.kite,{folder:'../kite/',place:'hill'});
  assert.deepEqual(site.child(site.destination('map'),'hill').pages,[{id:'tree',kind:'game',game:'tree',status:'ready'},{id:'kite',kind:'game',game:'kite',status:'ready'}]);
  assert.deepEqual(PLACES.hill.also,['kite','pebbles']); assert.equal(PLACES.hill.lead,'tree');
  assert.deepEqual(site.SITE.map(d=>d.id),['today','map','wishes','community','profile']);
});
for (const language of words.LOCALES) test(`kite has the same name, album row, card and revisit in ${language}`, async () => {
  const c = COPY[language], f = album([record],language); assert.equal(words.name('kite',language),c.title); assert.equal(words.name('hill',language),c.place);
  f.context.album.render(); assert.equal(f.el('albumStatus').textContent,''); const row = f.el('visits').children[0], buttons = row.children[1].children;
  assert.equal(row.children[0].children[0].textContent,c.place+' · '+c.title); assert.ok(row.children[0].children[1].textContent.endsWith(' · '+c.virtual));
  buttons[0].onclick(); const url = new URL(f.assigned[0],'https://example.test'); assert.equal(url.pathname,'/play/kite/'); assert.equal(url.searchParams.get('lang'),language); assert.equal(url.searchParams.get('from'),'/app/?view=profile');
  buttons[1].onclick({currentTarget:buttons[1]}); await Promise.resolve(); assert.deepEqual(f.cards[0],[language,c.place+' · '+c.virtual,'mended-kite']);
  assert.ok(contentsMarkup(language,game=>'/play/'+game+'/').includes('href="/play/kite/">'+c.title+'</a>'));
});
test('the kite address defaults to the hill and disappears in file mode', () => {
  const f=album([]); const url=new URL(f.context.kiteAddress(),'https://example.test'); assert.equal(url.searchParams.get('from'),'/app/?view=map&place=hill');
  const file=album([record],'en','file:'); assert.equal(file.context.kiteAddress(),null); file.context.album.render(); assert.equal(file.el('visits').children[0].children[1].children[0].hidden,true);
});
test('the hill companion preserves its map mode and filter', async () => {
  const f=album([]); Object.assign(f.context,{model:{site,words,places:{PLACES}},waterMap:{mode:'list'},visitor:{current:{setting:'hill'}}});
  vm.runInContext((await read('app/visit.js')).match(/^  function alsoAt\([^]*?^  }/m)[0],f.context);
  const links=f.context.alsoAt({place:{id:'hill'}}); assert.equal(links.length,2); assert.equal(links[0].id,'kite');
  const url=new URL(links[0].address,'https://example.test'); assert.equal(url.pathname,'/play/kite/'); assert.equal(url.searchParams.get('from'),'/app/?view=map&place=hill&setting=hill&layout=list');
});
test('album rejects extra kite fields without writing or discarding other visits', () => {
  for (const bad of [{...record,mended:3},{...record,hand:{x:0,y:0}},{...record,note:'x'},{...record,wish:'x'},{...record,place:'river'},{...record,version:2},{...record,date:'2027-02-30'}]) {
    const f=album([bad]), before=f.stored; f.context.album.offer(); f.el('keepVisit').onclick(); f.context.album.render(); assert.equal(f.writes,0); assert.equal(f.stored,before); assert.equal(f.el('albumStatus').textContent,f.context.album.text('failed'));
  }
});
test('the real save handler keeps one kite row per day and preserves existing visits', async () => {
  const main=await read('play/kite/src/main.mjs'), save=main.match(/\$\('keep'\).addEventListener\('click', \(\) => \{([^\n]+)\}\);/)[1];
  const other={place:'river',activity:'old-ferry',version:1,date:record.date}, f=album([other]);
  Object.assign(f.context,{SAVE:'foobow.visits.v1',keepsake:()=>record,present(){},$:()=>assert.fail('save failed')});
  for (let i=0;i<2;i++) vm.runInContext(`(() => {let kept; ${save}\n})()`,f.context);
  assert.deepEqual(JSON.parse(f.stored),[other,record]); f.context.album.render(); assert.equal(f.el('albumStatus').textContent,'');
  f.el('visits').children[1].children[1].children[2].onclick(); assert.deepEqual(JSON.parse(f.stored),[other]);
});
test('postcards use the kite flight painting', async () => { assert.match(await read('app/postcard.mjs'), /"mended-kite":"\.\.\/play\/kite\/assets\/still-fly\.webp"/); });

test('the visit card names the kite rather than the paper action', async () => {
  const main=await read('play/kite/src/main.mjs'); let click, cardWords;
  const context=vm.createContext({scene:null,still:true,moment:null,locale:'en',COPY,t:k=>COPY.en[k],Image:class {async decode(){}},drawCard:async (image,words)=>{cardWords=words;return {toDataURL:()=> 'data:image/png,test'};},$:()=>({addEventListener(type,fn){click=fn;},showModal(){}})});
  vm.runInContext(main.match(/^\$\('card'\).addEventListener[^\n]+/m)[0].replace("await import('../../koi-release/src/card.mjs')",'({drawCard:globalThis.drawCard})'),context);
  await click(); assert.equal(cardWords.fish,COPY.en.title); assert.equal(cardWords.virtual,COPY.en.virtual);
});
test('return paths accept local app addresses and reject external or disguised authorities', async () => {
  const main=await read('play/kite/src/main.mjs'), fn=main.match(/^function leave\(\)[^\n]+/m)[0];
  for (const path of ['/app/?view=profile','//example.test','/\\example.test','/\n/example.test','https://example.test',null]) {
    let to; const context=vm.createContext({locale:'en',params:{get:()=>path},location:{assign:value=>{to=value;}}}); vm.runInContext(fn+';leave();',context);
    assert.equal(to,path==='/app/?view=profile'?path:'../../app/?view=map&place=hill&lang=en');
  }
});

async function hands(reduced = false) {
  const main=await read('play/kite/src/main.mjs'), nodes=new Map(), globalEvents=new Map(); let now=10000;
  const el=id=>{if (!nodes.has(id)) nodes.set(id,{open:false,events:new Map(),setPointerCapture(){},addEventListener(type,fn){this.events.set(type,fn);}});return nodes.get(id);};
  const document={hidden:false,addEventListener:(type,fn)=>globalEvents.set(type,fn)};
  const events=[], context=vm.createContext({document,last:0,sound:{hold(){}},wake(){},innerWidth:1000,innerHeight:800,visit:step(createVisit({reduced}),'enter'),scene:{near:(x,y)=>({paper:x<100,tear:x>200 && y>0})},$:el,answered:-1e4,hot:0,performance:{now:()=>now},addEventListener:(type,fn)=>globalEvents.set(type,fn),FIRST:()=>context.visit.phase==='mend'?'blossom':context.visit.phase==='fly'?'turn':'next',send(event){events.push(event);context.visit=step(context.visit,event);}});
  vm.runInContext(main.split('// ---------------------------------------------------------------- hands')[1].split('// ---------------------------------------------------------------- one clock')[0],context);
  vm.runInContext(main.match(/^document.addEventListener\('visibilitychange'[^\n]+/m)[0],context);
  const event=extra=>({target:el('scene'),clientX:50,clientY:100,pointerId:1,pointerType:'mouse',isPrimary:true,button:0,timeStamp:now,detail:1,preventDefault(){this.prevented=true;},...extra});
  return {context,el,events,advance(seconds){for(let i=0;i<seconds*20;i++)context.visit=tick(context.visit,.05);now+=seconds*1000;},pointer(id,type,extra={}){const e=event(extra);el(id).events.get(type)(e);return e;},key(type,key,id='scene',extra={}){const e=event({key,target:el(id),...extra});globalEvents.get(type)(e);return e;},blur(){globalEvents.get('blur')();},hide(){document.hidden=true;globalEvents.get('visibilitychange')();}};
}
test('a paper tap or tear tap mends directly; a drag only mends near its tear', async () => {
  for (const x of [50,250]) { const h=await hands(); h.pointer('scene','pointerdown',{clientX:x}); h.pointer('scene','pointerup',{clientX:x}); assert.equal(h.context.visit.mended,1); }
  const h=await hands(); h.pointer('scene','pointerdown'); h.pointer('scene','pointermove',{clientX:500}); h.pointer('scene','pointerup',{clientX:500}); assert.equal(h.context.visit.mended,1);
  const miss=await hands(); miss.pointer('scene','pointerdown'); miss.pointer('scene','pointermove',{clientX:150}); miss.pointer('scene','pointerup',{clientX:150}); assert.equal(miss.context.visit.mended,0); assert.equal(miss.context.visit.held,false);
});
test('touch can collect a paper from empty scene space; unrelated controls cannot', async () => {
  const h=await hands(); h.pointer('scene','pointerdown',{clientX:150,pointerType:'touch'}); assert.equal(h.context.visit.held,true);
  h.pointer('scene','pointermove',{clientX:300,pointerType:'touch'}); h.pointer('scene','pointerup',{clientX:300,pointerType:'touch'}); assert.equal(h.context.visit.mended,1);
  const control=await hands(); control.pointer('scene','pointerdown',{clientX:150,pointerType:'touch',target:{closest:()=>true}}); assert.equal(control.context.visit.held,false);
});
test('cancellation, capture loss, blur and hiding return a paper without mending it', async () => {
  for (const end of ['pointercancel','lostpointercapture','blur','hide']) {
    const h=await hands(); h.pointer('scene','pointerdown'); assert.equal(h.context.visit.held,true);
    if(end==='blur')h.blur();else if(end==='hide')h.hide();else h.pointer('scene',end);
    assert.equal(h.context.visit.held,false); assert.equal(h.context.visit.mended,0);
  }
});
test('buttons alone mend all papers and offer turn and leave; repeated keys do not mend twice', async () => {
  const h=await hands(true); for (let i=0;i<3;i++) h.pointer('primary','click',{detail:0}); assert.equal(h.context.visit.phase,'lift');
  assert.ok(h.key('keydown','Enter','primary',{repeat:true}).prevented);
  h.pointer('primary','click'); assert.equal(h.context.visit.phase,'fly'); h.pointer('primary','click'); assert.equal(h.context.visit.phase,'fly');
  h.pointer('second','click'); assert.equal(h.context.visit.phase,'settle');
});
test('flight follows a hovering mouse, arrows and touch, with coordinates clamped by the rules', async () => {
  const h=await hands(); h.context.visit={...h.context.visit,phase:'fly',mended:3};
  h.pointer('scene','pointermove',{clientX:750,clientY:200}); assert.deepEqual({...h.context.visit.hand},{x:.5,y:-.5});
  assert.ok(h.key('keydown','ArrowRight').prevented); assert.deepEqual({...h.context.visit.hand},{x:.75,y:-.5});
  h.pointer('scene','pointermove',{clientX:2000,clientY:-100,pointerType:'touch'}); assert.deepEqual({...h.context.visit.hand},{x:1,y:-1});
});
test('secondary pointers, paused hands and held menus cannot change a paper', async () => {
  const h=await hands(); h.pointer('scene','pointerdown',{isPrimary:false}); assert.equal(h.context.visit.held,false);
  h.context.visit=step(h.context.visit,'pause'); h.pointer('scene','pointerdown'); h.pointer('primary','click'); assert.equal(h.context.visit.mended,0);
  assert.ok(h.pointer('scene','contextmenu').prevented);
  assert.ok(h.pointer('primary','contextmenu').prevented);
});
test('still pictures show the three papers before lift, flight, then sunset', async () => {
  const main=await read('play/kite/src/main.mjs'), context=vm.createContext({visit:{phase:'arrive',mended:0}});
  vm.runInContext(main.match(/const stillName = [^\n]+/)[0]+';globalThis.pictureName=stillName;',context);
  for (const [phase,mended,name] of [['arrive',0,'arrive'],['mend',0,'torn'],['mend',2,'torn'],['mend',3,'mended'],['lift',3,'lift'],['fly',3,'fly'],['settle',3,'shore'],['shore',3,'shore']]) { context.visit={phase,mended}; assert.equal(context.pictureName(),name); }
});
test('asking for sound in a waiting picture follows immediately', async () => {
  const main=await read('play/kite/src/main.mjs'); let click, followed=0;
  const sound={on:false,toggle(){this.on=!this.on;},hold(){}};
  const context=vm.createContext({document:{hidden:false},visit:{paused:false},sound,$:()=>({addEventListener(type,fn){click=fn;}}),present(){},followSound(){assert.equal(sound.on,true);followed++;}});
  vm.runInContext(main.match(/\$\('sound'\).addEventListener\('click'[^\n]+/)[0],context);click();assert.equal(followed,1);
});
test('coordinator supplies kite pictures, fonts, act, place and scene', async () => {
  const files=['src/act.mjs','src/place.mjs','src/engine/scene.mjs','assets/fonts/han.woff2','assets/fonts/kana.woff2',...['arrive','torn','mended','lift','fly','shore'].flatMap(n=>[`assets/still-${n}.webp`,`assets/still-${n}-tall.webp`])];
  const checked=await Promise.allSettled(files.map(async file=>assert.ok((await stat(new URL('../prototype/play/kite/'+file,import.meta.url))).size>0,file)));
  assert.deepEqual(checked.flatMap((r,i)=>r.status==='rejected'?[files[i]]:[]),[],'Required coordinator and movement-worker files');
});
