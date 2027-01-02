// Listening to the water inside the site: the buttons on the map, the contents page, the ways back, the album and the card.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import vm from 'node:vm';
import * as words from '../prototype/app/frame/words.mjs';
import * as route from '../prototype/app/frame/route.mjs';
import { keepsake, createVisit } from '../prototype/play/listen/src/visit.mjs';
import { COPY } from '../prototype/play/listen/src/copy.mjs';
import * as site from '../prototype/app/frame/site.mjs';
import { contentsMarkup } from '../prototype/app/frame/frame.mjs';

const read = path => readFile(new URL('../prototype/' + path, import.meta.url), 'utf8');
const albumSource = await read('app/keepsakes.js'), appSource = await read('app/app.js');
const declaration = name => {
  const match = appSource.match(new RegExp(`^function ${name}\\([^]*?^}`, 'm'));
  assert.ok(match, name + ' exists');
  return match[0];
};
const bloom = date => ({ place:'lake', activity:'path-in-bloom', version:1, date });
const heard = date => ({ place:'lake', activity:'listen-to-water', version:1, date });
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

const names = ['听水','Listen to the water','Écouter l’eau','Escuchar el agua','ฟังเสียงน้ำ','水音を聴く'];
const notes = ['想象中的湖岸','An imagined shore','Une rive imaginée','Una orilla imaginada','ริมฝั่งในจินตนาการ','想像の岸辺'];
for (const [i,language] of words.LOCALES.entries()) {
  test(`the album shows a morning by the lake, leads back to it and makes its card in ${language}`,async()=>{
    const f=album([heard('2026-12-23'),koi('2026-12-23')],language);f.context.album.render();
    assert.equal(f.byId('albumStatus').textContent,'');
    const row=f.byId('visits').children[0];
    assert.equal(row.children[0].children[0].textContent,f.context.album.text('east')+' · '+names[i]);
    assert.ok(row.children[0].children[1].textContent.endsWith(' · '+notes[i]));
    buttons(row)[0].onclick();
    const url=new URL(f.assigned[0],'https://example.test');
    assert.equal(url.pathname,'/play/listen/');
    assert.deepEqual([...url.searchParams],[['lang',language],['from','/app/?view=profile']]);
    buttons(row)[1].onclick({currentTarget:buttons(row)[1]});await Promise.resolve();
    assert.deepEqual(f.cards[0],[language,f.context.album.text('east')+' · '+notes[i],'listen-to-water']);
  });
  test(`the site and the visit use one name in ${language}`,()=>{
    assert.equal(words.name('listen',language),names[i]);
    assert.equal(COPY[language].title,names[i]);
    assert.equal(COPY[language].virtual,notes[i]);
  });
}

test('removing it leaves the other visits of that day',()=>{
  const rows=[koi('2026-12-23'),lotus('2026-12-23'),bloom('2026-12-23'),heard('2026-12-23')],f=album(rows);
  f.context.album.render();buttons(f.byId('visits').children[3])[2].onclick();
  assert.deepEqual(f.rows,rows.slice(0,3));
});

test('a record that makes no sense blocks writing instead of being lost',()=>{
  // Which sounds were heard, and for how long, is not written down: a row that says so is refused.
  const good=heard('2026-12-23');
  for (const bad of [{...good,heard:[true]},{...good,sounds:3},{...good,minutes:5},{...good,place:'hill'},{...good,fish:'kohaku'},{...good,place:'quiet'},{...good,version:2},{...good,note:'x'}]) {
    const f=album([koi('2026-12-22'),bad]),before=f.raw;
    f.context.album.offer();f.byId('keepVisit').onclick();f.context.album.render();
    assert.equal(f.writes,0);assert.equal(f.raw,before);
    assert.equal(f.byId('albumStatus').textContent,f.context.album.text('failed'));
  }
});

test('what the visit really saves is accepted by the album, once a day',async()=>{
  const main=await read('play/listen/src/main.mjs');
  const save=main.match(/\$\('keep'\).addEventListener\('click', \(\) => \{([^\n]+)\}\);/)[1];
  {
    const f=album([koi('2026-12-22'),maple('2026-12-22')]);
    Object.assign(f.context,{SAVE:'foobow.visits.v1',visit:createVisit(),keepsake:()=>keepsake(new Date(2026,11,23)),present(){},$:()=>assert.fail('save should succeed')});
    for (let twice=0;twice<2;twice++) vm.runInContext(`(() => {let kept; ${save}\n})()`,f.context);
    assert.deepEqual(f.rows.map(row=>row.activity),['release-fish','plant-maple','listen-to-water']);
    f.context.album.render();assert.equal(f.byId('albumStatus').textContent,'');
    assert.equal(f.byId('visits').children.length,3);
  }
});

test('the button on the map opens the visit from the lake only, and brings the visitor back to the map as it was',()=>{
  for (const language of words.LOCALES) for (const protocol of ['https:','file:']) {
    const f=album([],language,protocol),context=f.context;
    Object.assign(context,{waterMode:true,visitor:{current:{setting:'water'}},waterMap:{valid:true,mode:'painted',selection:{place:null}}});
    vm.runInContext(declaration('openListening'),context);
    for (const id of [null,'hill','temple','street']) {context.waterMap.selection.place=id&&{id};context.openListening();}
    context.waterMap.selection.place={id:'lake'};context.waterMap.valid=false;context.openListening();assert.deepEqual(f.assigned,[]);
    context.waterMap.valid=true;
    for (const mode of ['painted','list','real','village']) {
      context.waterMap.mode=mode;context.openListening();
      if (protocol==='file:') {assert.deepEqual(f.assigned,[]);continue;}
      const url=new URL(f.assigned.at(-1),'https://example.test'),back=route.parse(new URL(url.searchParams.get('from'),'https://example.test').search);
      assert.equal(url.pathname,'/play/listen/');assert.equal(url.searchParams.get('lang'),language);assert.equal(back.page,'lake');assert.equal(back.mode,mode);
    }
  }
});

test('its button appears and disappears together with the lotus button, in the words of the site',()=>{
  const render=declaration('renderMapChoice');assert.match(render,/listen\.hidden = more\.hidden;/);
  for (const [i,language] of words.LOCALES.entries()) assert.equal(album([],language).context.album.text('listen'),names[i]);
});

test('the contents page opens it from its line, and says nothing where it cannot open',()=>{
  for (const language of words.LOCALES) {
    const html=contentsMarkup(language,game=>game==='listen'?'/play/listen/?lang='+language+'&from=%2F':null);
    assert.ok(html.includes(`<a href="/play/listen/?lang=${language}&amp;from=%2F">${words.name('listen',language)}</a>`));
    assert.ok(!contentsMarkup(language,()=>null).includes(words.name('listen',language)));
  }
  assert.equal(site.GAMES.listen.place,'lake');
  const f=album([heard('2026-12-23')],'en','file:');assert.equal(f.context.listenAddress(),null);f.context.album.render();assert.equal(buttons(f.byId('visits').children[0])[0].hidden,true);
});

test('its card has a picture of its own, its still pictures exist, and the working page is not published',async()=>{
  const path=(await read('app/postcard.mjs')).match(/"listen-to-water":"\.\.\/(play\/[^"]+\.webp)"/)[1];
  assert.ok((await stat(new URL('../prototype/'+path,import.meta.url))).size>1e4,path);
  for (const name of ['arrive','water','wind','reeds','rest','shore']) assert.ok((await stat(new URL(`../prototype/play/listen/assets/still-${name}.webp`,import.meta.url))).size>1e4,name);
  await assert.rejects(stat(new URL('../prototype/play/listen/look.html',import.meta.url)));
});
