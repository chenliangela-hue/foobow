// The hill visit inside the site: the album, the ways in, the ways back and the card.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import vm from 'node:vm';
import * as words from '../prototype/app/frame/words.mjs';
import * as route from '../prototype/app/frame/route.mjs';
import { keepsake, createVisit } from '../prototype/play/planting/src/visit.mjs';
import { COPY } from '../prototype/play/planting/src/copy.mjs';

const read = path => readFile(new URL('../prototype/' + path, import.meta.url), 'utf8');
const albumSource = await read('app/keepsakes.js'), appSource = await read('app/app.js');
const declaration = name => {
  const match = appSource.match(new RegExp(`^function ${name}\\([^]*?^}`, 'm'));
  assert.ok(match, name + ' exists');
  return match[0];
};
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

const names = ['种一株青枫','Plant a maple','Planter un érable','Planta un arce','ปลูกต้นเมเปิล','青もみじを植える'];
const notes = ['虚拟植树','Virtual planting','Plantation virtuelle','Plantación virtual','ปลูกต้นไม้เสมือนจริง','バーチャル植樹'];
const hills = ['磨山','Mo Hill','Mont Mo','Colina Mo','เขาโม่','磨山'];
for (const [i,language] of words.LOCALES.entries()) {
  test(`the album shows a maple, leads back to it and makes its card in ${language}`,async()=>{
    const f=album([maple('2026-12-23'),koi('2026-12-23')],language);f.context.album.render();
    assert.equal(f.byId('albumStatus').textContent,'');
    const row=f.byId('visits').children[0];
    assert.equal(row.children[0].children[0].textContent,hills[i]+' · '+names[i]);
    assert.ok(row.children[0].children[1].textContent.endsWith(' · '+notes[i]));
    buttons(row)[0].onclick();
    const url=new URL(f.assigned[0],'https://example.test');
    assert.equal(url.pathname,'/play/planting/');
    assert.deepEqual([...url.searchParams],[['lang',language],['from','/app/?view=profile']]);
    buttons(row)[1].onclick({currentTarget:buttons(row)[1]});await Promise.resolve();
    assert.deepEqual(f.cards[0],[language,hills[i]+' · '+notes[i],'plant-maple']);
  });
  test(`the site and the visit use one name in ${language}`,()=>{
    assert.equal(words.name('tree',language),names[i]);
    assert.equal(COPY[language].title,names[i]);
    assert.equal(COPY[language].place,hills[i]);
  });
}

test('removing a maple leaves the other visits of that day',()=>{
  const rows=[koi('2026-12-23'),lotus('2026-12-23'),maple('2026-12-23')],f=album(rows);
  f.context.album.render();buttons(f.byId('visits').children[2])[2].onclick();
  assert.deepEqual(f.rows,rows.slice(0,2));
});

test('a maple record that makes no sense blocks writing instead of being lost',()=>{
  const good=maple('2026-12-23'),{spot,...bare}=good;
  for (const bad of [bare,{...good,spot:[1]},{...good,spot:['a',0]},{...good,spot:[null,0]},{...good,spot:[99,0]},{...good,place:'lake'},{...good,version:2},{...good,note:'x'}]) {
    const f=album([koi('2026-12-22'),bad]),before=f.raw;
    f.context.album.offer();f.byId('keepVisit').onclick();f.context.album.render();
    assert.equal(f.writes,0);assert.equal(f.raw,before);
    assert.equal(f.byId('albumStatus').textContent,f.context.album.text('failed'));
  }
});

test('what the visit really saves is accepted by the album, wherever the maple stands',async()=>{
  const main=await read('play/planting/src/main.mjs');
  const save=main.match(/\$\('keep'\).addEventListener\('click', \(\) => \{([^\n]+)\}\);/)[1];
  for (const spot of [{x:0,z:0},{x:.52,z:-.52},{x:-.52,z:.34}]) {
    const f=album([koi('2026-12-22')]);
    Object.assign(f.context,{SAVE:'foobow.visits.v1',visit:{...createVisit(),spot},keepsake:where=>keepsake(where,new Date(2026,11,23)),present(){},$:()=>assert.fail('save should succeed')});
    vm.runInContext(`(() => {let kept; ${save}\n})()`,f.context);
    assert.deepEqual(f.rows.map(row=>row.activity),['release-fish','plant-maple']);
    f.context.album.render();assert.equal(f.byId('albumStatus').textContent,'');
    assert.equal(f.byId('visits').children.length,2);
  }
});

test('the hill opens the visit and returns to the same map view, for every layout',()=>{
  for (const [mode,setting] of [['painted',null],['list','hill'],['real','hill'],['village',null]]) {
    const f=album([],'th');
    Object.assign(f.context,{waterMode:true,waterMap:{valid:true,mode,selection:{place:{id:'hill',deed:'plant-tree'}}},visitor:{current:{setting}},
      data:{spots:{'east-lake':{deedId:'release-fish'}}},openMatchingDeed:()=>assert.fail('the old deed should not open')});
    vm.runInContext(declaration('openMapActivity')+'\nopenMapActivity({});',f.context);
    const url=new URL(f.assigned[0],'https://example.test');
    assert.equal(url.pathname,'/play/planting/');assert.equal(url.searchParams.get('lang'),'th');
    const back=route.parse(new URL(url.searchParams.get('from'),'https://example.test').search);
    assert.equal(back.view,'map');assert.equal(back.page,'hill');assert.equal(back.mode,mode);assert.equal(back.setting,setting);
  }
});

test('opened as a file, nothing points at the visit',()=>{
  const f=album([maple('2026-12-23')],'en','file:');
  assert.equal(f.context.plantingAddress(),null);
  f.context.album.render();
  assert.equal(buttons(f.byId('visits').children[0])[0].hidden,true);
});

test('cards of the maple and the lotus carry a picture of their own visit',async()=>{
  const card=await read('app/postcard.mjs'),pictures=[...card.matchAll(/"([a-z-]+)":"\.\.\/(play\/[^"]+\.webp)"/g)];
  assert.deepEqual(pictures.map(m=>m[1]).sort(),['anonymous-blessing','breath','clear-water','five-lamps','incense','lantern','listen-to-water','mended-kite','morning-lotus','old-ferry','paper-crane','path-in-bloom','pebbles','plant-maple','pot-of-tea','send-a-blessing','sit-awhile','wheel','winter-birds','wooden-fish']);
  for (const [,,path] of pictures) assert.ok((await stat(new URL('../prototype/'+path,import.meta.url))).size>1e4,path);
});

test('the map shows the maple for the hill, and the review page is not published',async()=>{
  const map=await read('app/water-map.js');
  assert.match(map,/id:"hill"[^]*?art:"\.\.\/assets\/lake\/maple\.webp"/);
  assert.ok((await stat(new URL('../prototype/assets/lake/maple.webp',import.meta.url))).size<2e5);
  await assert.rejects(stat(new URL('../prototype/play/planting/look.html',import.meta.url)));
});
