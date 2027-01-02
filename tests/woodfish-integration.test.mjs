// The wooden fish inside the site: its page under Wishes, the album, the ways in, the ways back and the card.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import vm from 'node:vm';
import * as words from '../prototype/app/frame/words.mjs';
import * as route from '../prototype/app/frame/route.mjs';
import { destination, grouped } from '../prototype/app/frame/site.mjs';
import { submenu } from '../prototype/app/frame/frame.mjs';
import { keepsake, createVisit } from '../prototype/play/woodfish/src/visit.mjs';
import { FISH } from '../prototype/play/woodfish/src/place.mjs';
import { COPY } from '../prototype/play/woodfish/src/copy.mjs';

const read = path => readFile(new URL('../prototype/' + path, import.meta.url), 'utf8');
const albumSource = await read('app/keepsakes.js'), appSource = await read('app/app.js'), wishSource = await read('app/wishes.js');
const declaration = name => {
  const match = appSource.match(new RegExp(`^function ${name}\\([^]*?^}`, 'm'));
  assert.ok(match, name + ' exists');
  return match[0];
};
const addresses = ['koiReleaseAddress','lotusAddress','plantingAddress','cushionAddress','woodfishAddress','incenseAddress','breathAddress','pebblesAddress','wheelAddress','lanternAddress','streetAddress','shoreAddress','blossomAddress','birdsAddress','bellsAddress','ferryAddress','craneAddress','kiteAddress','teaAddress','listenAddress','letterAddress','mapReturn'];
const HOME = '/app/?view=wishes&page=muyu';
const knocked = (date, fish = 2) => ({ place:'quiet', activity:'wooden-fish', version:1, date, fish });
const sat = date => ({ place:'temple', activity:'sit-awhile', version:1, date, seat:3 });
const koi = date => ({ place:'lake', activity:'release-fish', fish:'kohaku', version:1, date });
const lotus = date => ({ place:'lake', activity:'morning-lotus', version:1, date });
function element(tagName = 'div') {
  return { tagName, children:[], dataset:{}, hidden:false, textContent:'',
    get childElementCount(){ return this.children.length; },
    append(...nodes){ this.children.push(...nodes); }, replaceChildren(){ this.children=[]; },
    querySelector(){ return null; }, getClientRects(){ return [1]; }, closest(){ return null; }, focus(){} };
}
function album(rows, language = 'en', protocol = 'https:') {
  let stored = JSON.stringify(rows), writes = 0;
  const nodes = new Map(), assigned = [], cards = [];
  const byId = id => { if (!nodes.has(id)) nodes.set(id,element()); return nodes.get(id); };
  const context = vm.createContext({ URLSearchParams, Intl, state:{language}, normalizeLocale:v=>v,
    location:{protocol,assign:address=>assigned.push(address)},
    localStorage:{getItem:()=>stored,setItem(key,value){assert.equal(key,'foobow.visits.v1');stored=value;writes++;},removeItem(){stored=null;writes++;}},
    document:{getElementById:byId,createElement:element,querySelector:()=>null},
    openCard:(...args)=>cards.push(args),navigateTo(){},showWaters(){},waterMap:{visit(){}} });
  for (const name of addresses) vm.runInContext(declaration(name),context);
  vm.runInContext(albumSource.replace('import("./postcard.mjs")','Promise.resolve({openCard})')+';globalThis.album=keepsakes;',context);
  return {context,byId,assigned,cards,get rows(){return JSON.parse(stored ?? '[]');},get raw(){return stored;},get writes(){return writes;}};
}
const buttons = row => row.children[1].children;

// The Wishes screen, with the real addresses of the app.
function wishes(protocol = 'https:') {
  const nodes = new Map();
  const node = key => { if (!nodes.has(key)) nodes.set(key,{textContent:'',value:'',hidden:false,dataset:{},clicks:0,click(){this.clicks++;},classList:{on:new Set(),toggle(k,v){v?this.on.add(k):this.on.delete(k);},remove(k){this.on.delete(k);}},offsetWidth:440,focus(){}}); return nodes.get(key); };
  const state = { language:'en' };
  const context = vm.createContext({URLSearchParams,Intl,state,normalizeLocale:v=>v,location:{protocol},window:{addEventListener(){}},
    document:{getElementById:()=>({querySelector:node})},I18N:{locales:words.LOCALES}});
  for (const name of addresses) vm.runInContext(declaration(name),context);
  vm.runInContext(wishSource+';globalThis.wishes=createWishes();',context);
  return { node, speak(language){ state.language=language; context.wishes.render(language); }, show:id=>context.wishes.show(id), clear:()=>context.wishes.clear() };
}

const names = ['木鱼','Wooden fish','Poisson de bois','Pez de madera','ปลาไม้','木魚'];
const notes = ['想象中的房间','An imagined room','Une pièce imaginée','Una habitación imaginada','ห้องในจินตนาการ','想像の部屋'];
const rooms = ['听雨的茶室','The rain room','La chambre de pluie','La sala de la lluvia','ห้องฟังฝน','雨を聴く茶室'];
const imagined = [/想象/,/imagined/,/imaginée/,/imaginada/,/จินตนาการ/,/想像/];

test('the wooden fish opens the quiet group, last under Wishes',()=>{
  const groups=grouped(destination('wishes'));
  assert.deepEqual(groups.map(g=>g.id),['heart','reflect','quiet']);
  assert.deepEqual(groups.at(-1).pages.map(p=>p.id),['muyu','incense','breath','pebbles','wheel','lantern']);
  const r=route.parse(new URL(HOME,'https://example.test').search);
  assert.equal(r.view,'wishes');assert.equal(r.page,'muyu');
  assert.equal(route.address(r),'?view=wishes&page=muyu');
});

for (const [i,language] of words.LOCALES.entries()) {
  test(`its page under Wishes invites, leads in and asks for no words in ${language}`,()=>{
    const w=wishes();w.speak(language);w.show('muyu');
    assert.equal(w.node('.wish-room').dataset.scene,'visit');
    assert.equal(w.node('#wishes-title').textContent,names[i]);
    assert.equal(w.node('#wishIntro').hidden,false);
    assert.match(w.node('#wishIntro').textContent,imagined[i]);
    assert.ok(w.node('#wishPrivacy').textContent);
    for (const id of ['#wishLabel','textarea','#reflect','#clearWish','#wishCard']) assert.equal(w.node(id).hidden,true,id);
    assert.equal(w.node('output').textContent,'');
    const door=w.node('#wishVisit');
    assert.equal(door.hidden,false);assert.ok(door.textContent);
    const url=new URL(door.href,'https://example.test');
    assert.equal(url.pathname,'/play/woodfish/');
    assert.deepEqual([...url.searchParams],[['lang',language],['from',HOME]]);
    const menu=submenu({view:'wishes',page:'muyu'},language);
    assert.ok(menu.includes('<h2>'+words.group('quiet',language)+'</h2>'));
    assert.match(menu,new RegExp(`page=muyu" aria-current="page">${names[i]}<`));
  });
  test(`the album shows a wooden fish, leads back to it and makes its card in ${language}`,async()=>{
    const f=album([knocked('2026-12-24'),koi('2026-12-24')],language);f.context.album.render();
    assert.equal(f.byId('albumStatus').textContent,'');
    const row=f.byId('visits').children[0];
    assert.equal(row.children[0].children[0].textContent,rooms[i]+' · '+names[i]);
    assert.ok(row.children[0].children[1].textContent.endsWith(' · '+notes[i]));
    buttons(row)[0].onclick();
    const url=new URL(f.assigned[0],'https://example.test');
    assert.equal(url.pathname,'/play/woodfish/');
    assert.deepEqual([...url.searchParams],[['lang',language],['from','/app/?view=profile']]);
    buttons(row)[1].onclick({currentTarget:buttons(row)[1]});await Promise.resolve();
    assert.deepEqual(f.cards[0],[language,rooms[i]+' · '+notes[i],'wooden-fish']);
  });
  test(`the site and the visit use one name in ${language}`,()=>{
    assert.equal(words.name('muyu',language),names[i]);
    assert.equal(COPY[language].title,names[i]);
    assert.equal(COPY[language].virtual,notes[i]);
    assert.equal(COPY[language].place,rooms[i]);
  });
}

test('changing the language keeps the page and changes its way in; the other pages get their desk back',()=>{
  const w=wishes();w.show('muyu');w.speak('en');
  const english=w.node('#wishes-title').textContent;w.speak('ja');
  assert.notEqual(w.node('#wishes-title').textContent,english);
  assert.equal(new URL(w.node('#wishVisit').href,'https://example.test').searchParams.get('lang'),'ja');
  for (const [topic,scene] of [[0,'lamp'],[1,'slip']]) {
    w.show('muyu');w.show(topic);
    assert.equal(w.node('.wish-room').dataset.scene,scene);
    for (const id of ['#wishLabel','textarea','#reflect','#wishCard']) assert.equal(w.node(id).hidden,false,id);
    assert.equal(w.node('#wishVisit').hidden,true);
  }
  w.node('textarea').value='private words';w.show('muyu');
  assert.equal(w.node('textarea').value,'','leaving for the wooden fish clears private words');
});

test('its picture is only fetched when the page is opened, exists, and opens the visit too',async()=>{
  const w=wishes();w.speak('en');w.show(0);
  assert.equal(w.node('.wish-scene').src,undefined);
  w.show('muyu');
  const picture=w.node('.wish-scene').src;
  assert.match(picture,/^\.\.\/play\/woodfish\/assets\/.+\.webp$/);
  assert.ok((await stat(new URL(picture,new URL('../prototype/app/',import.meta.url)))).size<2e5);
  w.node('.wish-scene').onclick();assert.equal(w.node('#wishVisit').clicks,1);
});

test('removing it leaves the other visits of that day',()=>{
  const rows=[koi('2026-12-24'),lotus('2026-12-24'),sat('2026-12-24'),knocked('2026-12-24')],f=album(rows);
  f.context.album.render();buttons(f.byId('visits').children[3])[2].onclick();
  assert.deepEqual(f.rows,rows.slice(0,3));
});

test('a record that makes no sense blocks writing instead of being lost',()=>{
  const good=knocked('2026-12-24'),{fish,...bare}=good;
  for (const bad of [bare,{...good,fish:3},{...good,fish:-1},{...good,fish:1.5},{...good,fish:'1'},{...good,fish:null},{...good,fish:'kohaku'},{...good,place:'lake'},{...good,version:2},{...good,knocks:8}]) {
    const f=album([koi('2026-12-22'),bad]),before=f.raw;
    f.context.album.offer();f.byId('keepVisit').onclick();f.context.album.render();
    assert.equal(f.writes,0);assert.equal(f.raw,before);
    assert.equal(f.byId('albumStatus').textContent,f.context.album.text('failed'));
  }
});

test('what the visit really saves is accepted by the album, for every fish, once a day',async()=>{
  const main=await read('play/woodfish/src/main.mjs');
  const save=main.match(/\$\('keep'\).addEventListener\('click', \(\) => \{([^\n]+)\}\);/)[1];
  assert.equal(FISH.length,3);
  for (const [fish] of FISH.entries()) {
    const f=album([koi('2026-12-22'),sat('2026-12-22')]);
    Object.assign(f.context,{SAVE:'foobow.visits.v1',visit:{...createVisit(),fish},keepsake:which=>keepsake(which,new Date(2026,11,24)),present(){},$:()=>assert.fail('save should succeed')});
    for (let twice=0;twice<2;twice++) vm.runInContext(`(() => {let kept; ${save}\n})()`,f.context);
    assert.deepEqual(f.rows.map(row=>row.activity),['release-fish','sit-awhile','wooden-fish']);
    f.context.album.render();assert.equal(f.byId('albumStatus').textContent,'');
    assert.equal(f.byId('visits').children.length,3);
  }
});

test('opened as a file, nothing points at the visit',()=>{
  const f=album([knocked('2026-12-24')],'en','file:');
  assert.equal(f.context.woodfishAddress(),null);
  f.context.album.render();
  assert.equal(buttons(f.byId('visits').children[0])[0].hidden,true);
  const w=wishes('file:');w.speak('en');w.show('muyu');
  assert.equal(w.node('#wishVisit').hidden,true);
});

test('its card carries a picture of its own visit, and the review page is not published',async()=>{
  const path=(await read('app/postcard.mjs')).match(/"wooden-fish":"\.\.\/(play\/[^"]+\.webp)"/)[1];
  assert.ok((await stat(new URL('../prototype/'+path,import.meta.url))).size>1e4,path);
  await assert.rejects(stat(new URL('../prototype/play/woodfish/look.html',import.meta.url)));
});

test('the way back never promises the map, because the visit is opened from Wishes and the album',()=>{
  for (const language of words.LOCALES) assert.doesNotMatch(COPY[language].map,/地图|地図|\bmap\b|carte|mapa|แผนที่/i,language);
});
