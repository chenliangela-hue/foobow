// The temple visit inside the site: the album, the ways in, the ways back and the card.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import vm from 'node:vm';
import * as words from '../prototype/app/frame/words.mjs';
import * as route from '../prototype/app/frame/route.mjs';
import { keepsake, createVisit } from '../prototype/play/cushion/src/visit.mjs';
import { SEATS } from '../prototype/play/cushion/src/hall.mjs';
import { COPY } from '../prototype/play/cushion/src/copy.mjs';

const read = path => readFile(new URL('../prototype/' + path, import.meta.url), 'utf8');
const albumSource = await read('app/keepsakes.js'), appSource = await read('app/app.js');
const declaration = name => {
  const match = appSource.match(new RegExp(`^function ${name}\\([^]*?^}`, 'm'));
  assert.ok(match, name + ' exists');
  return match[0];
};
const sat = (date, seat = 3) => ({ place:'temple', activity:'sit-awhile', version:1, date, seat });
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

const names = ['静坐片刻','Sit awhile','S’asseoir un moment','Siéntate un rato','นั่งนิ่งสักครู่','しばし坐る'];
const notes = ['想象中的殿堂','An imagined hall','Une salle imaginée','Una sala imaginada','วิหารในจินตนาการ','想像のお堂'];
const temples = ['归元寺','Guiyuan Temple','Temple Guiyuan','Templo Guiyuan','วัดกุยหยวน','帰元寺'];
for (const [i,language] of words.LOCALES.entries()) {
  test(`the album shows a time of sitting, leads back to it and makes its card in ${language}`,async()=>{
    const f=album([sat('2026-12-23'),koi('2026-12-23')],language);f.context.album.render();
    assert.equal(f.byId('albumStatus').textContent,'');
    const row=f.byId('visits').children[0];
    assert.equal(row.children[0].children[0].textContent,temples[i]+' · '+names[i]);
    assert.ok(row.children[0].children[1].textContent.endsWith(' · '+notes[i]));
    buttons(row)[0].onclick();
    const url=new URL(f.assigned[0],'https://example.test');
    assert.equal(url.pathname,'/play/cushion/');
    assert.deepEqual([...url.searchParams],[['lang',language],['from','/app/?view=profile']]);
    buttons(row)[1].onclick({currentTarget:buttons(row)[1]});await Promise.resolve();
    assert.deepEqual(f.cards[0],[language,temples[i]+' · '+notes[i],'sit-awhile']);
  });
  test(`the site and the visit use one name in ${language}`,()=>{
    assert.equal(words.name('cushion',language),names[i]);
    assert.equal(COPY[language].title,names[i]);
    assert.equal(COPY[language].virtual,notes[i]);
    assert.equal(COPY[language].place,temples[i]);
  });
}

test('removing it leaves the other visits of that day',()=>{
  const rows=[koi('2026-12-23'),lotus('2026-12-23'),maple('2026-12-23'),sat('2026-12-23')],f=album(rows);
  f.context.album.render();buttons(f.byId('visits').children[3])[2].onclick();
  assert.deepEqual(f.rows,rows.slice(0,3));
});

test('a record that makes no sense blocks writing instead of being lost',()=>{
  const good=sat('2026-12-23'),{seat,...bare}=good;
  for (const bad of [bare,{...good,seat:5},{...good,seat:-1},{...good,seat:1.5},{...good,seat:'1'},{...good,seat:null},{...good,place:'hill'},{...good,version:2},{...good,note:'x'}]) {
    const f=album([koi('2026-12-22'),bad]),before=f.raw;
    f.context.album.offer();f.byId('keepVisit').onclick();f.context.album.render();
    assert.equal(f.writes,0);assert.equal(f.raw,before);
    assert.equal(f.byId('albumStatus').textContent,f.context.album.text('failed'));
  }
});

test('what the visit really saves is accepted by the album, from every cushion, once a day',async()=>{
  const main=await read('play/cushion/src/main.mjs');
  const save=main.match(/\$\('keep'\).addEventListener\('click', \(\) => \{([^\n]+)\}\);/)[1];
  for (const [seat] of SEATS.entries()) {
    const f=album([koi('2026-12-22'),maple('2026-12-22')]);
    Object.assign(f.context,{SAVE:'foobow.visits.v1',visit:{...createVisit(),seat},keepsake:where=>keepsake(where,new Date(2026,11,23)),present(){},$:()=>assert.fail('save should succeed')});
    for (let twice=0;twice<2;twice++) vm.runInContext(`(() => {let kept; ${save}\n})()`,f.context);
    assert.deepEqual(f.rows.map(row=>row.activity),['release-fish','plant-maple','sit-awhile']);
    f.context.album.render();assert.equal(f.byId('albumStatus').textContent,'');
    assert.equal(f.byId('visits').children.length,3);
  }
});

test('the temple opens the visit and returns to the same map view, for every layout',()=>{
  for (const [mode,setting] of [['painted',null],['list','temple'],['real','temple'],['village',null]]) {
    const f=album([],'th');
    Object.assign(f.context,{waterMode:true,waterMap:{valid:true,mode,selection:{place:{id:'temple'}}},visitor:{current:{setting}},
      data:{spots:{'east-lake':{deedId:'release-fish'}}},openMatchingDeed:()=>assert.fail('no deed should open'),openStillness:()=>assert.fail('the plain window should not open')});
    vm.runInContext(declaration('openMapActivity')+'\nopenMapActivity({});',f.context);
    const url=new URL(f.assigned[0],'https://example.test');
    assert.equal(url.pathname,'/play/cushion/');assert.equal(url.searchParams.get('lang'),'th');
    const back=route.parse(new URL(url.searchParams.get('from'),'https://example.test').search);
    assert.equal(back.view,'map');assert.equal(back.page,'temple');assert.equal(back.mode,mode);assert.equal(back.setting,setting);
  }
});

test('opened as a file, nothing points at the visit',()=>{
  const f=album([sat('2026-12-23')],'en','file:');
  assert.equal(f.context.cushionAddress(),null);
  f.context.album.render();
  assert.equal(buttons(f.byId('visits').children[0])[0].hidden,true);
});

test('its card carries a picture of its own visit',async()=>{
  const path=(await read('app/postcard.mjs')).match(/"sit-awhile":"\.\.\/(play\/[^"]+\.webp)"/)[1];
  assert.ok((await stat(new URL('../prototype/'+path,import.meta.url))).size>1e4,path);
});

test('the map shows the hall for the temple, says it is imagined, and the review page is not published',async()=>{
  const map=await read('app/water-map.js'),temple=map.match(/id:"temple"[^]*?\}/)[0];
  assert.match(temple,/art:"\.\.\/assets\/lake\/cushion\.webp"/);
  for (const word of [...names,'imagined','想象','imaginée','imaginada','จินตนาการ','想像']) assert.ok(temple.includes(word),word);
  assert.ok((await stat(new URL('../prototype/assets/lake/cushion.webp',import.meta.url))).size<2e5);
  await assert.rejects(stat(new URL('../prototype/play/cushion/look.html',import.meta.url)));
});
