// The old street inside the site: the map with its fourth filter, the album, the ways in, the ways back and the card.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import vm from 'node:vm';
import * as words from '../prototype/app/frame/words.mjs';
import * as route from '../prototype/app/frame/route.mjs';
import { keepsake, createVisit } from '../prototype/play/street/src/visit.mjs';
import { COPY } from '../prototype/play/street/src/copy.mjs';
import { ROOMS, deedAddress } from '../prototype/play/street/src/doors.mjs';
import { SETTINGS } from '../prototype/app/frame/site.mjs';

const read = path => readFile(new URL('../prototype/' + path, import.meta.url), 'utf8');
const albumSource = await read('app/keepsakes.js'), appSource = await read('app/app.js');
const declaration = name => {
  const match = appSource.match(new RegExp(`^function ${name}\\([^]*?^}`, 'm'));
  assert.ok(match, name + ' exists');
  return match[0];
};
const lit = date => ({ place:'street', activity:'five-lamps', version:1, date });
const maple = date => ({ place:'hill', activity:'plant-maple', version:1, date, spot:[.2,-.1] });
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
  for (const name of ['koiReleaseAddress','lotusAddress','plantingAddress','cushionAddress','woodfishAddress','incenseAddress','breathAddress','pebblesAddress','wheelAddress','lanternAddress','streetAddress','shoreAddress','blossomAddress','birdsAddress','bellsAddress','ferryAddress','craneAddress','kiteAddress','teaAddress','listenAddress','letterAddress','mapReturn']) vm.runInContext(declaration(name),context);
  vm.runInContext(albumSource.replace('import("./postcard.mjs")','Promise.resolve({openCard})')+';globalThis.album=keepsakes;',context);
  return {context,byId,assigned,cards,get rows(){return JSON.parse(stored ?? '[]');},get raw(){return stored;},get writes(){return writes;}};
}
const buttons = row => row.children[1].children;

const names = ['点一盏灯','Light a lamp','Allumer une lampe','Enciende una lámpara','จุดไฟหนึ่งดวง','灯りをひとつ'];
const notes = ['想象中的巷子','An imagined lane','Une ruelle imaginée','Un callejón imaginado','ตรอกในจินตนาการ','想像の路地'];
const streets = ['昙华林','Tanhualin','Tanhualin','Tanhualin','ถานหัวหลิน','曇華林'];
for (const [i,language] of words.LOCALES.entries()) {
  test(`the album shows an evening in the lane, leads back to it and makes its card in ${language}`,async()=>{
    const f=album([lit('2026-12-23'),koi('2026-12-23')],language);f.context.album.render();
    assert.equal(f.byId('albumStatus').textContent,'');
    const row=f.byId('visits').children[0];
    assert.equal(row.children[0].children[0].textContent,streets[i]+' · '+names[i]);
    assert.ok(row.children[0].children[1].textContent.endsWith(' · '+notes[i]));
    buttons(row)[0].onclick();
    const url=new URL(f.assigned[0],'https://example.test');
    assert.equal(url.pathname,'/play/street/');
    assert.deepEqual([...url.searchParams],[['lang',language],['from','/app/?view=profile']]);
    buttons(row)[1].onclick({currentTarget:buttons(row)[1]});await Promise.resolve();
    assert.deepEqual(f.cards[0],[language,streets[i]+' · '+notes[i],'five-lamps']);
  });
  test(`the site and the visit use one name in ${language}`,()=>{
    assert.equal(words.name('lamps',language),names[i]);
    assert.equal(words.name('street',language),streets[i]);
    assert.equal(COPY[language].title,streets[i]);
    assert.equal(COPY[language].virtual,notes[i]);
  });
}

test('removing it leaves the other visits of that day',()=>{
  const rows=[koi('2026-12-23'),lotus('2026-12-23'),maple('2026-12-23'),lit('2026-12-23')],f=album(rows);
  f.context.album.render();buttons(f.byId('visits').children[3])[2].onclick();
  assert.deepEqual(f.rows,rows.slice(0,3));
});

test('a record that makes no sense blocks writing instead of being lost',()=>{
  // Which doors were lit, how many, and which deed was chosen are not written down: a row that says so is refused.
  const good=lit('2026-12-23');
  for (const bad of [{...good,door:2},{...good,lit:[true]},{...good,deed:'call-elder'},{...good,place:'hill'},{...good,place:'quiet'},{...good,version:2},{...good,note:'x'}]) {
    const f=album([koi('2026-12-22'),bad]),before=f.raw;
    f.context.album.offer();f.byId('keepVisit').onclick();f.context.album.render();
    assert.equal(f.writes,0);assert.equal(f.raw,before);
    assert.equal(f.byId('albumStatus').textContent,f.context.album.text('failed'));
  }
});

test('what the visit really saves is accepted by the album, once a day',async()=>{
  const main=await read('play/street/src/main.mjs');
  const save=main.match(/\$\('keep'\).addEventListener\('click', \(\) => \{([^\n]+)\}\);/)[1];
  {
    const f=album([koi('2026-12-22'),maple('2026-12-22')]);
    Object.assign(f.context,{SAVE:'foobow.visits.v1',visit:{...createVisit(),lit:[true,true,true,true,true]},keepsake:()=>keepsake(new Date(2026,11,23)),present(){},$:()=>assert.fail('save should succeed')});
    for (let twice=0;twice<2;twice++) vm.runInContext(`(() => {let kept; ${save}\n})()`,f.context);
    assert.deepEqual(f.rows.map(row=>row.activity),['release-fish','plant-maple','five-lamps']);
    f.context.album.render();assert.equal(f.byId('albumStatus').textContent,'');
    assert.equal(f.byId('visits').children.length,3);
  }
});

test('the street opens the visit and returns to the same map view, for every layout',()=>{
  for (const [mode,setting] of [['painted',null],['list','street'],['real','street'],['village',null]]) {
    const f=album([],'th');
    Object.assign(f.context,{waterMode:true,waterMap:{valid:true,mode,selection:{place:{id:'street'}}},visitor:{current:{setting}},
      data:{spots:{'east-lake':{deedId:'release-fish'}}},openMatchingDeed:()=>assert.fail('no deed should open'),openStillness:()=>assert.fail('the plain window should not open')});
    vm.runInContext(declaration('openMapActivity')+'\nopenMapActivity({});',f.context);
    const url=new URL(f.assigned[0],'https://example.test');
    assert.equal(url.pathname,'/play/street/');assert.equal(url.searchParams.get('lang'),'th');
    const back=route.parse(new URL(url.searchParams.get('from'),'https://example.test').search);
    assert.equal(back.view,'map');assert.equal(back.page,'street');assert.equal(back.mode,mode);assert.equal(back.setting,setting);
  }
});

test('opened as a file, nothing points at the visit',()=>{
  const f=album([lit('2026-12-23')],'en','file:');
  assert.equal(f.context.streetAddress(),null);
  f.context.album.render();
  assert.equal(buttons(f.byId('visits').children[0])[0].hidden,true);
});

test('its card carries a picture of its own visit',async()=>{
  const path=(await read('app/postcard.mjs')).match(/"five-lamps":"\.\.\/(play\/[^"]+\.webp)"/)[1];
  assert.ok((await stat(new URL('../prototype/'+path,import.meta.url))).size>1e4,path);
});

test('the map shows the lane, says it is imagined, and the working pages are not published',async()=>{
  const map=await read('app/water-map.js'),street=map.match(/id:"street"[^]*?\}/)[0];
  assert.match(street,/art:"\.\.\/assets\/lake\/lane\.webp"/);
  for (const word of [...names,...streets,'imagined','想象','imaginée','imaginado','จินตนาการ','想像']) assert.ok(street.includes(word),word);
  // The real street, from OpenStreetMap: 30.5552 N, 114.3019 E.
  assert.ok(Math.abs(Number(street.match(/lat:([\d.]+)/)[1])-30.5552)<.001);assert.ok(Math.abs(Number(street.match(/lng:([\d.]+)/)[1])-114.3019)<.001);
  assert.ok((await stat(new URL('../prototype/assets/lake/lane.webp',import.meta.url))).size<2e5);
  for (const page of ['look.html','show.html']) await assert.rejects(stat(new URL('../prototype/play/street/'+page,import.meta.url)));
});

test('the fourth filter is called Streets in six languages and keeps its own address',()=>{
  assert.deepEqual(SETTINGS,['water','hill','temple','street','river']);
  const streetWords=['街巷','Streets','Rues','Calles','ถนน','街並み'];
  for (const [i,language] of words.LOCALES.entries()) assert.equal(words.say(words.SETTING_WORDS.street,language),streetWords[i]);
  assert.equal(route.address(route.parse('?view=map&setting=street&place=street')),'?view=map&setting=street&place=street');
});

test('a deed that opens from a door stays that deed, at the address it always had',()=>{
  for (const room of ROOMS) for (const deed of room.deeds) {
    const plain=route.parse('?view=deeds&deed='+deed),fromDoor=route.parse(new URL(deedAddress(deed,'fr'),'https://example.test/play/street/').search);
    assert.deepEqual(fromDoor,plain);assert.equal(fromDoor.item,deed);
  }
});

test('opened as a file, the street leads to the list of deeds instead of a fish',()=>{
  const f=album([],'en','file:'),went=[];
  Object.assign(f.context,{waterMode:true,waterMap:{valid:true,mode:'painted',selection:{place:{id:'street'}}},visitor:{current:{}},data:{spots:{'east-lake':{deedId:'release-fish'}}},navigateTo:view=>went.push(view),openMatchingDeed:()=>assert.fail('no single deed should open'),openStillness:()=>assert.fail('that is the temple')});
  vm.runInContext(declaration('openMapActivity')+'\nopenMapActivity({});',f.context);
  assert.deepEqual(went,['deeds']);assert.deepEqual(f.assigned,[]);
});
