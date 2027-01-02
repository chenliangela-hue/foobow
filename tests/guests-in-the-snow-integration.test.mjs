// Guests in the snow inside the site: the deed it grew out of, the ways in, the ways back, the album and the card.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import vm from 'node:vm';
import * as words from '../prototype/app/frame/words.mjs';
import * as route from '../prototype/app/frame/route.mjs';
import { keepsake, createVisit } from '../prototype/play/birds/src/visit.mjs';
import { COPY } from '../prototype/play/birds/src/copy.mjs';
import * as site from '../prototype/app/frame/site.mjs';
import { contentsMarkup } from '../prototype/app/frame/frame.mjs';

const read = path => readFile(new URL('../prototype/' + path, import.meta.url), 'utf8');
const albumSource = await read('app/keepsakes.js'), appSource = await read('app/app.js');
const declaration = name => {
  const match = appSource.match(new RegExp(`^function ${name}\\([^]*?^}`, 'm'));
  assert.ok(match, name + ' exists');
  return match[0];
};
const guests = date => ({ place:'lake', activity:'winter-birds', version:1, date });
const clear = date => ({ place:'lake', activity:'clear-water', version:1, date });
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

const names = ['雪中来客','Guests in the snow','Des invités dans la neige','Invitados en la nieve','แขกในหิมะ','雪の日の客'];
const notes = ['想象中的石桌','An imagined table','Une table imaginée','Una mesa imaginada','โต๊ะหินในจินตนาการ','想像の石の卓'];
const deed = 'winter-birds', old = '?view=deeds&deed=' + deed, atLake = '?view=deeds&place=lake&deed=' + deed;
for (const [i,language] of words.LOCALES.entries()) {
  test(`the album shows a morning with the birds, leads back to it and makes its card in ${language}`,async()=>{
    const f=album([guests('2026-12-23'),koi('2026-12-23')],language);f.context.album.render();
    assert.equal(f.byId('albumStatus').textContent,'');
    const row=f.byId('visits').children[0];
    assert.equal(row.children[0].children[0].textContent,f.context.album.text('east')+' · '+names[i]);
    assert.ok(row.children[0].children[1].textContent.endsWith(' · '+notes[i]));
    buttons(row)[0].onclick();
    const url=new URL(f.assigned[0],'https://example.test');
    assert.equal(url.pathname,'/play/birds/');
    assert.deepEqual([...url.searchParams],[['lang',language],['from','/app/?view=profile']]);
    buttons(row)[1].onclick({currentTarget:buttons(row)[1]});await Promise.resolve();
    assert.deepEqual(f.cards[0],[language,f.context.album.text('east')+' · '+notes[i],'winter-birds']);
  });
  test(`the site and the visit use one name in ${language}`,()=>{
    assert.equal(words.name('birds',language),names[i]);
    assert.equal(COPY[language].title,names[i]);
    assert.equal(COPY[language].enter,words.say('toTable',language));
    assert.equal(COPY[language].virtual,notes[i]);
  });
}

test('removing it leaves the other visits of that day',()=>{
  const rows=[koi('2026-12-23'),lotus('2026-12-23'),clear('2026-12-23'),guests('2026-12-23')],f=album(rows);
  f.context.album.render();buttons(f.byId('visits').children[3])[2].onclick();
  assert.deepEqual(f.rows,rows.slice(0,3));
});

test('a record that makes no sense blocks writing instead of being lost',()=>{
  // How much was given, and which birds came, is not written down: a row that says so is refused.
  const good=guests('2026-12-23');
  for (const bad of [{...good,handfuls:3},{...good,birds:6},{...good,count:5},{...good,place:'hill'},{...good,fish:'kohaku'},{...good,place:'quiet'},{...good,version:2},{...good,note:'x'}]) {
    const f=album([koi('2026-12-22'),bad]),before=f.raw;
    f.context.album.offer();f.byId('keepVisit').onclick();f.context.album.render();
    assert.equal(f.writes,0);assert.equal(f.raw,before);
    assert.equal(f.byId('albumStatus').textContent,f.context.album.text('failed'));
  }
});

test('what the visit really saves is accepted by the album, once a day',async()=>{
  const main=await read('play/birds/src/main.mjs');
  const save=main.match(/\$\('keep'\).addEventListener\('click', \(\) => \{([^\n]+)\}\);/)[1];
  {
    const f=album([koi('2026-12-22'),maple('2026-12-22')]);
    Object.assign(f.context,{SAVE:'foobow.visits.v1',visit:createVisit(),keepsake:()=>keepsake(new Date(2026,11,23)),present(){},$:()=>assert.fail('save should succeed')});
    for (let twice=0;twice<2;twice++) vm.runInContext(`(() => {let kept; ${save}\n})()`,f.context);
    assert.deepEqual(f.rows.map(row=>row.activity),['release-fish','plant-maple','winter-birds']);
    f.context.album.render();assert.equal(f.byId('albumStatus').textContent,'');
    assert.equal(f.byId('visits').children.length,3);
  }
});

// The site with its real list, its real address builders and the real visit.js, without a page around it.
async function app(search, protocol = 'https:', language = 'en') {
  const f=album([],language,protocol),url=new URL('https://example.test/app/'+search),opened=[],replaced=[];
  const node=()=>({dataset:{},classList:{contains:()=>false},querySelector:node,lastElementChild:{},focus(){},close(){},addEventListener(){}});
  const place=id=>({id,name:['East Lake','东湖'],deed:id==='lake'?'release-fish':undefined});
  const data=vm.createContext({window:{}});vm.runInContext(await read('app/data.js'),data);
  Object.assign(f.context,{URL,CustomEvent:class{},destinations:[],data:data.window.FOOBOW_DATA,I18N:{locales:['en','zh-Hans','fr','es','th','ja']},
    location:{href:url.href,search:url.search,protocol,replace:to=>replaced.push(to),assign(){}},history:{replaceState(){},pushState(){}},window:{addEventListener(){},scrollTo(){}},
    document:{documentElement:{dataset:{}},getElementById:node,querySelector:()=>({id:'screen-deeds'}),querySelectorAll:()=>[],dispatchEvent(){}},
    waterMode:true,waterMap:{valid:true,mode:'list',selection:null,findPlace:id=>id&&place(id),choosePlace(){},setSetting(){},matchesSetting:()=>true},renderAll(){},focusPlace(){},openMatchingDeed:id=>opened.push(id)});
  Object.assign(f.context.state,{lamps:[]});
  vm.runInContext(await read('app/visit.js')+';globalThis.visitor=visitor;',f.context);
  f.context.visitor.start({site,route,words});
  return {visitor:f.context.visitor,opened,replaced};
}

test('the deed keeps its home and its name, and its line on the lake card opens the visit',async()=>{
  for (const language of words.LOCALES) {
    const {visitor}=await app('?view=map&place=lake','https:',language),lines=visitor.deedsAt('lake'),line=lines[2];
    assert.equal(line.id,deed);assert.equal(line.name,words.name(deed,language));assert.equal(line.visit,true);
    const url=new URL(line.address,'https://example.test');assert.equal(url.pathname,'/play/birds/');assert.equal(url.searchParams.get('lang'),language);
    const back=route.parse(new URL(url.searchParams.get('from'),'https://example.test').search);
    assert.equal(back.view,'map');assert.equal(back.page,'lake');assert.equal(back.mode,'list');
    // Each deed goes to its own visit, also the one of the temple.
    assert.deepEqual(lines.map(({visit,address})=>visit&&new URL(address,'https://example.test').pathname),['/play/shore/','/play/blossom/','/play/birds/']);
    const [other]=visitor.deedsAt('temple');assert.equal(other.visit,true);assert.equal(new URL(other.address,'https://example.test').pathname,'/play/bells/');
  }
});

test('old addresses keep working: with the lake they lead to the visit, alone they open the page of the deed, which leads there too',async()=>{
  let a=await app(atLake+'&lang=fr');assert.deepEqual(a.opened,[]);assert.equal(a.replaced.length,1);
  const url=new URL(a.replaced[0],'https://example.test');assert.equal(url.pathname,'/play/birds/');assert.equal(url.searchParams.get('lang'),'fr');assert.equal(url.searchParams.get('from'),'/app/?view=map&place=lake');
  for (const search of [old,old+'&place=hill',old+'&place=nowhere']) {a=await app(search);assert.deepEqual(a.opened,[deed],search);assert.deepEqual(a.replaced,[]);}
  const way=a.visitor.visitOf(deed);assert.equal(way.label,'Walk up to the table · Guests in the snow');
  assert.equal(new URL(way.address,'https://example.test').searchParams.get('from'),'/app/'+old);
  for (const id of ['call-elder','release-fish','nothing']) assert.equal(a.visitor.visitOf(id),null,id);
  assert.equal(a.visitor.visitOf('coastline-cleanup').label,'Walk to the water · Clear water');
  assert.deepEqual(route.parse(old),{view:'deeds',page:null,item:deed});
});

test('opened as a file, nothing points at the visit and the deed opens as before',async()=>{
  const f=album([guests('2026-12-23')],'en','file:');assert.equal(f.context.birdsAddress(),null);
  f.context.album.render();assert.equal(buttons(f.byId('visits').children[0])[0].hidden,true);
  const a=await app(atLake,'file:');assert.deepEqual(a.opened,[deed]);assert.deepEqual(a.replaced,[]);
  assert.equal(a.visitor.visitOf(deed),null);assert.equal(a.visitor.deedsAt('lake')[2].address,atLake);assert.equal(a.visitor.deedsAt('lake')[2].visit,false);
});

test('the contents page opens the visit from its line, and the deed where there is no visit',()=>{
  for (const language of words.LOCALES) {
    const html=contentsMarkup(language,game=>game==='birds'?'/play/birds/?lang='+language+'&from=%2F':null);
    assert.ok(html.includes(`<a href="/play/birds/?lang=${language}&amp;from=%2F">${words.name(deed,language)}</a>`));
    assert.ok(contentsMarkup(language,()=>null).includes(`${atLake.replaceAll('&','&amp;')}">${words.name(deed,language)}<`));
  }
  assert.equal(site.GAMES.birds.place,'lake');
});

test('its card has a picture of its own, its still pictures exist, and the working pages are not published',async()=>{
  const path=(await read('app/postcard.mjs')).match(/"winter-birds":"\.\.\/(play\/[^"]+\.webp)"/)[1];
  assert.ok((await stat(new URL('../prototype/'+path,import.meta.url))).size>1e4,path);
  for (const name of ['arrive','feed','rest','shore'].flatMap(n=>[n,n+'-tall'])) assert.ok((await stat(new URL(`../prototype/play/birds/assets/still-${name}.webp`,import.meta.url))).size>1e4,name);
  for (const page of ['look.html','show.html']) await assert.rejects(stat(new URL('../prototype/play/birds/'+page,import.meta.url)));
});
