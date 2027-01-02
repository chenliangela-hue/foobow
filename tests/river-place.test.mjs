// The river's public place, catalogue, album and ways into the imagined ferry.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import vm from 'node:vm';
import * as site from '../prototype/app/frame/site.mjs';
import * as words from '../prototype/app/frame/words.mjs';
import * as route from '../prototype/app/frame/route.mjs';
import { contentsMarkup } from '../prototype/app/frame/frame.mjs';
import { keepsake } from '../prototype/play/ferry/src/visit.mjs';
import { COPY } from '../prototype/play/ferry/src/copy.mjs';

const read = path => readFile(new URL('../prototype/app/' + path, import.meta.url), 'utf8');
const app = await read('app.js'), albumSource = await read('keepsakes.js'), map = await read('water-map.js');
const declaration = name => app.match(new RegExp(`^function ${name}\\([^]*?^}`, 'm'))?.[0] || assert.fail(name);
const names = ['汉口江边','Hankou riverside','Rive de Hankou','Ribera de Hankou','ริมน้ำฮั่นโข่ว','漢口の川辺'];
const visits = ['渡口','The old ferry','Le vieux bac','La vieja barca','เรือข้ามฟากลำเก่า','渡し舟'];
const notes = ['想象中的渡口','An imagined ferry','Un bac imaginé','Una barca imaginada','ท่าเรือในจินตนาการ','想像の渡し場'];
const river = () => site.child(site.destination('map'), 'river');
const record = { place:'river', activity:'old-ferry', version:1, date:'2027-01-01' };
function node(tagName = 'div') {
  return { tagName, children:[], dataset:{}, listeners:{}, hidden:false, textContent:'',
    classList:{toggle(){}}, setAttribute(){}, querySelector(){return node();},
    get childElementCount(){ return this.children.length; },
    append(...n){ this.children.push(...n); }, replaceChildren(){ this.children=[]; },
    addEventListener(type,fn){ this.listeners[type]=fn; },
    getClientRects(){ return [1]; }, closest(){ return null; }, focus(){} };
}
function album(rows, language = 'en', protocol = 'https:') {
  let stored = JSON.stringify(rows), writes = 0;
  const ids = new Map(), assigned = [], cards = [], el = id => { if (!ids.has(id)) ids.set(id,node()); return ids.get(id); };
  const context = vm.createContext({ URLSearchParams, Intl, state:{language}, normalizeLocale:v=>v,
    location:{protocol,assign:address=>assigned.push(address)}, document:{getElementById:el,createElement:node,querySelector:()=>null},
    localStorage:{getItem:()=>stored,setItem(k,v){stored=v;writes++;},removeItem(){stored=null;writes++;}},
    openCard:(...args)=>cards.push(args),navigateTo(){},showWaters(){},waterMap:{visit(){}} });
  for (const name of [...app.matchAll(/^function (\w+Address)\(/gm)].map(m=>m[1]).concat('mapReturn')) vm.runInContext(declaration(name),context);
  vm.runInContext(albumSource.replace('import("./postcard.mjs")','Promise.resolve({openCard})')+';globalThis.album=keepsakes;',context);
  return {context,el,assigned,cards,get stored(){return stored;},get writes(){return writes;}};
}

test('river is the fifth ready map place, with its own game, filter and unchanged older addresses', () => {
  assert.deepEqual(site.destination('map').pages.map(p=>p.id), ['lake','hill','temple','street','river']);
  assert.deepEqual(site.GAMES.ferry, {folder:'../ferry/',place:'river'});
  assert.equal(river().setting,'river'); assert.equal(river().status,'ready'); assert.equal(river().art,'river');
  assert.deepEqual(river().pages,[{id:'ferry',kind:'game',game:'ferry',status:'ready'},{id:'crane',kind:'game',game:'crane',status:'ready'}]);
  assert.deepEqual(site.SETTINGS,['water','hill','temple','street','river']);
  for (const place of ['lake','hill','temple','street','river']) for (const mode of ['painted','list','real','village']) {
    const r = route.parse(route.address({view:'map',page:place,setting:place==='lake'?'water':place,mode}));
    assert.equal(r.page,place); assert.equal(r.mode,mode); assert.equal(r.setting,place==='lake'?'water':place);
  }
});

test('the catalogue is pure, deeply frozen and only suggests ready games appropriate to each habitat', async () => {
  const { PLACES, suggest } = await import('../prototype/app/places.mjs');
  assert.ok(Object.isFrozen(PLACES));
  const expected = {lake:['lake','koi',['lotus','listen']],hill:['woodland','tree',['kite','pebbles']],temple:['temple','cushion',['muyu','incense']],street:['street','lamps',['tea']],river:['river','ferry',['crane','lantern']]};
  for (const [id,[habitat,lead,also]] of Object.entries(expected)) {
    const p = PLACES[id];
    assert.deepEqual(Object.keys(p).sort(),['also','habitat','id','lead','source']);
    assert.deepEqual([p.id,p.habitat,p.lead,p.also],[id,habitat,lead,also]);
    assert.ok(Object.isFrozen(p)); assert.ok(Object.isFrozen(p.also));
    for (const game of [p.lead,...p.also]) {
      assert.ok(site.GAMES[game]);
      assert.ok([...site.everyPage()].some(({page})=>page.game===game && page.status==='ready'));
    }
  }
  assert.equal(PLACES.lake.source,null); assert.equal(PLACES.hill.source,null); assert.equal(PLACES.temple.source,null);
  assert.match(PLACES.street.source,/OpenStreetMap/);
  assert.equal(PLACES.river.source,'OpenStreetMap way 128400530, Wuhan Customs House (ODbL), checked 1 January 2027');
  for (const [habitat,also] of [['lake','listen'],['river','ferry'],['sea','breath']]) {
    assert.deepEqual(suggest(habitat),{lead:'koi',also:[also]});
    assert.ok(Object.isFrozen(suggest(habitat))); assert.ok(Object.isFrozen(suggest(habitat).also));
  }
  assert.equal(suggest('unknown'),null);
  assert.doesNotMatch(await read('places.mjs'),/fetch\(|localStorage|sessionStorage|navigator|document|window/);
});

for (const [i,language] of words.LOCALES.entries()) test(`river, ferry and album use the supplied names in ${language}`, async () => {
  assert.equal(words.name('river',language),names[i]); assert.equal(words.name('ferry',language),visits[i]);
  assert.equal(words.say(words.SETTING_WORDS.river,language),['江河','Rivers','Fleuves','Ríos','แม่น้ำ','川'][i]);
  assert.equal(words.say('toFerry',language),['走到渡口','Go down to the ferry','Descendre au bac','Bajar a la barca','ลงไปที่ท่าเรือ','渡し場へ'][i]);
  const f=album([record],language); f.context.album.render(); assert.equal(f.el('albumStatus').textContent,'');
  const row=f.el('visits').children[0], buttons=row.children[1].children;
  assert.equal(row.children[0].children[0].textContent,names[i]+' · '+visits[i]);
  assert.ok(row.children[0].children[1].textContent.endsWith(' · '+notes[i]));
  buttons[0].onclick(); const url=new URL(f.assigned[0],'https://example.test');
  assert.equal(url.pathname,'/play/ferry/'); assert.equal(url.searchParams.get('lang'),language); assert.equal(url.searchParams.get('from'),'/app/?view=profile');
  buttons[1].onclick({currentTarget:buttons[1]}); await Promise.resolve();
  assert.deepEqual(f.cards[0],[language,names[i]+' · '+notes[i],'old-ferry']);
  assert.ok(contentsMarkup(language,game=>'/play/'+game+'/').includes('>'+visits[i]+'</a>'));
});

test('the album refuses every extra ferry field and leaves stored records intact', () => {
  for (const bad of [{...record,lantern:true},{...record,spot:[0,0]},{...record,fish:'kohaku'},{...record,note:'x'},{...record,version:2},{...record,place:'lake'},{...record,date:'2027-02-30'}]) {
    const f=album([bad]), before=f.stored; f.context.album.offer(); f.el('keepVisit').onclick(); f.context.album.render();
    assert.equal(f.writes,0); assert.equal(f.stored,before); assert.equal(f.el('albumStatus').textContent,f.context.album.text('failed'));
  }
  const f=album([record],'en','file:'); assert.equal(f.context.ferryAddress(),null); f.context.album.render();
  assert.equal(f.el('visits').children[0].children[1].children[0].hidden,true);
});

test('the ferry primary action preserves the place, layout and filter in every map mode', () => {
  for (const mode of ['painted','list','real','village']) {
    const f=album([],'fr');
    Object.assign(f.context,{waterMode:true,waterMap:{valid:true,mode,selection:{place:{id:'river'}}},visitor:{current:{setting:'river'}},
      data:{spots:{'east-lake':{}}},openMatchingDeed:()=>assert.fail('river is a visit')});
    vm.runInContext(declaration('openMapActivity')+';openMapActivity({});',f.context);
    const url=new URL(f.assigned[0],'https://example.test'); assert.equal(url.pathname,'/play/ferry/');
    const back=route.parse(new URL(url.searchParams.get('from'),'https://example.test').search);
    assert.equal(back.page,'river'); assert.equal(back.mode,mode); assert.equal(back.setting,'river');
  }
});

test('the river record has supplied coordinates, no deed, and existing water art', async () => {
  const p=Function('return ('+map.match(/\{id:"river"[^]*?\}/)[0]+')')();
  assert.equal(p.lat,30.5785585); assert.equal(p.lng,114.2918306); assert.equal(p.kind,'river'); assert.equal(p.deed,undefined);
  for (const [i,language] of ['en','zh-Hans','fr','es','th','ja'].entries()) assert.equal(p.name[i],words.name('river',language));
  assert.deepEqual(p.action,['Row her across','渡她过江','La faire traverser','Cruzarla al otro lado','พายเรือส่งเธอ','向こう岸へ渡す']);
  for (const text of ['An imagined ferry.','这是一个想象中的渡口。','Un bac imaginé.','Una barca imaginada.','นี่คือท่าเรือในจินตนาการ','想像の渡し場です。']) assert.ok(p.intro.some(s=>s.includes(text)));
  assert.ok((await stat(new URL('../prototype/'+p.art.slice(3),import.meta.url))).size>0);
});

test('the river pin lies on the drawn Yangtze, in view, below the switch and clear of every other pin', async () => {
  const [x,y]=river().at;
  // The second Yangtze cubic: reflected control (608,394), then (676,292), end (786,176).
  assert.match(await read('ink-map.mjs'),/M452 800C500 668 548 590 578 492S676 292 786 176/);
  const t=.78, bez=(a,b,c,d)=>(1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d;
  assert.ok(Math.hypot(x-bez(578,608,676,786),y-bez(492,394,292,176))<1);
  const positions=Function('return ('+map.match(/const positions = (\{[^;]+\});/)[1]+')')();
  assert.equal(positions.river,river().at.join(','));
  const css=await read('map.css'); assert.match(css,/@media \(max-width: 1099px\) \{ \.pin\[data-paint=river\] \{ flex-direction: row-reverse/);
  assert.match(map,/el.dataset.paint !== "river" && left\+el.offsetWidth>w/);
  // The very rule of the page, on the heights the map really has. The switch lies over the top right corner.
  const rule=map.match(/      const span = Math\.min[^]*?const box = [^\n]+\n/)[0], fit=Function('w','h',rule+'return box;');
  for (const [w,h] of [[1440,764],[1280,584],[1100,624],[1099,564],[1024,632],[941,560],[940,280],[844,280],[820,420],[768,420],[700,378],[699,378],[667,280],[430,391],[390,354],[375,280],[360,311],[360,280],[320,280]]) {
    const box=fit(w,h), k=Math.max(w/box[2],h/box[3]), x0=box[0]+box[2]/2-w/k/2, y0=box[1]+box[3]/2-h/k/2, on=([x,y])=>[(x-x0)*k,(y-y0)*k];
    const [rx,ry]=on(river().at);
    assert.ok(rx>11 && rx<w-11 && ry>11,`${w}x${h}: the river pin stays on the map`);
    if (w<700) assert.ok(ry-17>=62,`${w}x${h}: its name stays below the switch`);
    if (w<1100) for (const p of site.destination('map').pages) { const [x,y]=on(p.at); assert.ok(x>11 && x<w-11 && y>11 && y<h-11,`${w}x${h}: ${p.id} is in view`); }
    // Names never reach another pin: bounded at .62 em for a Latin or Thai letter and one em for a Chinese or Japanese one.
    for (const locale of words.LOCALES) for (const p of site.destination('map').pages.filter(p=>p.id!=='river')) {
      const em=/zh|ja/.test(locale)?1:.62, wide=words.name('river',locale).length*em*15+26, [px,py]=on(p.at);
      const r=w<1100?{left:rx-26-wide,right:rx+11,top:ry-17,bottom:ry+17}:{left:rx-wide/2,right:rx+wide/2,top:ry-52,bottom:ry+11};
      assert.ok(r.right<=px-11 || px+11<=r.left || r.bottom<=py-11 || py+11<=r.top,`${w}x${h} ${locale}: clear of ${p.id}`);
    }
  }
});

test('catalogue links name ready pages, keep each place and filter, and reveal no free-point position', async () => {
  const places=await import('../prototype/app/places.mjs'), source=await read('visit.js');
  const method=source.match(/^  function alsoAt\([^]*?^  }/m)[0];
  const f=album([]);
  Object.assign(f.context,{model:{site,words,places},waterMap:{mode:'list'},visitor:{current:{setting:'river'}}});
  vm.runInContext(method,f.context);
  const alternatives={lake:[],hill:['kite','pebbles'],temple:['muyu','incense'],street:['tea'],river:['crane','lantern']};
  for (const language of words.LOCALES) {
    f.context.state.language=language;
    for (const [id,expected] of Object.entries(alternatives)) {
      const links=f.context.alsoAt({place:{id}});
      assert.deepEqual(Array.from(links,l=>l.id),expected);
      for (const link of links) {
        const url=new URL(link.address,'https://example.test');
        assert.equal(link.name,words.name(link.id,language)); assert.equal(url.searchParams.get('lang'),language);
        assert.equal(url.pathname,'/play/'+site.GAMES[link.id].folder.slice(3));
        const back=route.parse(new URL(url.searchParams.get('from'),'https://example.test').search);
        assert.equal(back.page,id); assert.equal(back.mode,'list'); assert.equal(back.setting,id==='river'?'river':null);
      }
    }
    for (const [habitat,id] of [['lake','listen'],['river','ferry'],['sea','breath']]) {
      const links=f.context.alsoAt({habitat,lat:12.345678,lng:98.765432});
      assert.equal(links.length,1); assert.equal(links[0].id,id);
      const url=new URL(links[0].address,'https://example.test');
      assert.equal(url.searchParams.get('from'),'/app/?view=map&layout=real');
      assert.doesNotMatch(url.href,/12\.345678|98\.765432|lat|lng/);
    }
  }
  assert.equal(f.writes,0);
  assert.equal(f.context.alsoAt({spot:{},kind:'river'}).length,0);
  f.context.location.protocol='file:';
  for (const selection of [{place:{id:'river'}},{kind:'river'},null]) assert.equal(f.context.alsoAt(selection).length,0);
});

test('card and list share quiet real links, retain focus on redraw, and refresh the same-place return', () => {
  const f=album([]), box=node(), selection={place:{id:'river'}};
  let from='/app/?view=map&place=river&layout=list';
  Object.assign(f.context,{visitor:{deedsAt:()=>[],alsoAt:s=>s?[{id:'lantern',name:words.name('lantern','en'),address:f.context.lanternAddress(from)}]:[]}});
  vm.runInContext(declaration('showPlaceDeeds'),f.context);
  f.context.showPlaceDeeds(box,selection.place);
  assert.equal(box.hidden,false); assert.equal(box.children.length,1);
  const link=box.children[0].children[0]; assert.equal(link.tagName,'a'); assert.equal(link.className,'text');
  assert.equal(link.dataset.alsoVisit,'lantern'); assert.equal(link.textContent,words.name('lantern','en'));
  f.context.showPlaceDeeds(box,selection.place); assert.equal(box.children[0].children[0],link);
  from='/app/?view=map&place=river&setting=river&layout=real'; link.listeners.click();
  assert.equal(new URL(link.href,'https://example.test').searchParams.get('from'),from);
  f.context.showPlaceDeeds(box,null,null); assert.equal(box.hidden,true); assert.equal(box.children.length,0);
});

test('a free river point says the water was chosen by the visitor in every language', () => {
  const expected=['你选的水面 · 江','Water you chose · River','L’eau que vous avez choisie · Fleuve','El agua que elegiste · Río','ผืนน้ำที่คุณเลือก · แม่น้ำ','あなたが選んだ水辺 · 川'];
  for (const [i,language] of words.LOCALES.entries()) {
    const f=album([],language), selection={habitat:'river',lat:30.5,lng:114.3};
    Object.assign(f.context,{waterMode:true,waterMap:{valid:true,selection,label:()=> '30.5000°, 114.3000°'},
      state:{language,selectedSpot:'east-lake'},data:{spots:{'east-lake':{}}},
      visitor:{say:key=>words.say(key,language)},I18N:{locales:['en','zh-Hans','fr','es','th','ja']},
      dictionary:()=>({waterRiver:expected[i].split(' · ')[1]}),showPlaceDeeds(){},
      setText:(id,text)=>{f.el(id).textContent=text;}});
    f.context.document.querySelector=()=>node(); f.context.document.querySelectorAll=()=>[];
    vm.runInContext(declaration('renderMapChoice')+';renderMapChoice();',f.context);
    assert.equal(f.el('spotKind').textContent,expected[i]); assert.equal(f.writes,0);
  }
});

test('the site and the visit use the same names, in every language', () => {
  for (const [i,language] of words.LOCALES.entries()) {
    assert.equal(COPY[language].title,words.name('ferry',language)); assert.equal(COPY[language].place,words.name('river',language)); assert.equal(COPY[language].virtual,notes[i]);
  }
});

test('what the visit really saves is accepted by the album, once a day, and leaves the other visits alone', async () => {
  const main=await readFile(new URL('../prototype/play/ferry/src/main.mjs',import.meta.url),'utf8');
  const save=main.match(/\$\('keep'\).addEventListener\('click', \(\) => \{([^\n]+)\}\);/)[1];
  const koi={place:'lake',activity:'release-fish',fish:'kohaku',version:1,date:'2027-01-01'}, f=album([koi]);
  Object.assign(f.context,{SAVE:'foobow.visits.v1',keepsake:()=>keepsake(new Date(2027,0,1)),present(){},$:()=>assert.fail('save should succeed')});
  for (let twice=0;twice<2;twice++) vm.runInContext(`(() => {let kept; ${save}\n})()`,f.context);
  assert.deepEqual(JSON.parse(f.stored),[koi,record]);
  f.context.album.render(); assert.equal(f.el('albumStatus').textContent,''); assert.equal(f.el('visits').children.length,2);
  f.el('visits').children[1].children[1].children[2].onclick(); assert.deepEqual(JSON.parse(f.stored),[koi]);
});

test('its card and its still pictures exist, and the working pages are not published', async () => {
  const ferry=name=>stat(new URL('../prototype/play/ferry/'+name,import.meta.url));
  assert.match(await read('postcard.mjs'),/"old-ferry":"\.\.\/play\/ferry\/assets\/still-rest\.webp"/);
  for (const name of ['arrive','dawn','rest','shore'].flatMap(n=>[n,n+'-tall'])) assert.ok((await ferry(`assets/still-${name}.webp`)).size>1e4,name);
  for (const page of ['look.html','show.html']) await assert.rejects(ferry(page));
});
