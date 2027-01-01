import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import vm from 'node:vm';
import * as site from '../prototype/app/frame/site.mjs';
import * as words from '../prototype/app/frame/words.mjs';
import { contentsMarkup, mount } from '../prototype/app/frame/frame.mjs';
import * as route from '../prototype/app/frame/route.mjs';
import { keepsake as koiKeepsake } from '../prototype/play/koi-release/src/visit.mjs';

const read = path => readFile(new URL('../prototype/' + path, import.meta.url), 'utf8');
const albumSource = await read('app/keepsakes.js'), appSource = await read('app/app.js');
const declaration = name => {
  const match = appSource.match(new RegExp(`^function ${name}\\([^]*?^}`, 'm'));
  assert.ok(match, name + ' exists');
  return match[0];
};
const koi = date => ({ place:'lake', activity:'release-fish', fish:'kohaku', version:1, date });
const lotus = date => ({ place:'lake', activity:'morning-lotus', version:1, date });
const today = () => {
  const d = new Date();
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
};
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
  const context = vm.createContext({ showPlaceDeeds(){}, URLSearchParams, Intl, state:{language}, normalizeLocale:v=>v,
    location:{protocol,assign:address=>assigned.push(address)},
    document:{getElementById:byId,createElement:element,querySelector:()=>null},
    localStorage:{getItem:()=>stored,setItem(_k,value){stored=value;writes++;},removeItem(){stored=null;writes++;}},
    openCard:(...args)=>cards.push(args), navigateTo(){},showWaters(){},waterMap:{visit(){}} });
  vm.runInContext(declaration('koiReleaseAddress'),context);
  for (const name of ['lotusAddress','plantingAddress','cushionAddress','woodfishAddress','incenseAddress','breathAddress','pebblesAddress','wheelAddress','lanternAddress','streetAddress','shoreAddress','blossomAddress','birdsAddress','bellsAddress','ferryAddress','listenAddress','letterAddress','togetherAddress','mapReturn']) vm.runInContext(declaration(name),context);
  // Stub only the lazy postcard module; execute the album's real handlers and captions.
  vm.runInContext(albumSource.replace('import("./postcard.mjs")','Promise.resolve({openCard})')+';globalThis.album=keepsakes;',context);
  return {context,byId,assigned,cards,get rows(){return JSON.parse(stored);},get raw(){return stored;},get writes(){return writes;}};
}
const buttons = row => row.children[1].children;

test('old koi albums retain their h3, time and action buttons',()=>{
  const f=album([koi('2026-12-22')]); f.context.album.render();
  const [row]=f.byId('visits').children;
  assert.equal(row.children[0].children[0].tagName,'h3');
  assert.equal(row.children[0].children[0].textContent,'East Lake · Kohaku koi');
  assert.equal(row.children[0].children[1].tagName,'time');
  assert.equal(buttons(row).length,3);
  assert.equal(f.writes,0);
});

test('offering koi beside a lotus on the same day saves both and deduplicates only koi',()=>{
  const f=album([lotus(today())]); f.context.album.offer();
  assert.equal(f.byId('keepVisit').disabled,false);
  f.byId('keepVisit').onclick(); f.byId('keepVisit').onclick();
  assert.deepEqual(f.rows,[koi(today()),lotus(today())]);
  assert.equal(f.writes,1);
  f.context.album.offer();
  assert.equal(f.byId('keepVisit').disabled,true);
});

test('removing either activity leaves the other visit on that day',()=>{
  for (const index of [0,1]) {
    const rows=[koi('2026-12-22'),lotus('2026-12-22')],f=album(rows);
    f.context.album.render();
    assert.equal(f.byId('albumStatus').textContent,'');
    buttons(f.byId('visits').children[index])[2].onclick();
    assert.deepEqual(f.rows,[rows[1-index]]);
    assert.equal(f.byId('visits').children.length,1);
  }
});

test('unknown, damaged and extra-key rows still block all album writes',()=>{
  for (const bad of [null,{}, {...lotus('2026-12-22'),fish:'kohaku'}, {...koi('2026-12-22'),extra:true},
    {...lotus('2026-12-22'),activity:'listen'}, {...lotus('2026-12-22'),version:2},
    {...lotus('2026-12-22'),place:'hill'}, lotus('2026-02-30'), lotus('bad')]) {
    const f=album([koi(today()),bad]),before=f.raw;
    f.context.album.offer(); f.byId('keepVisit').onclick(); f.context.album.render();
    assert.equal(f.writes,0);
    assert.equal(f.raw,before);
    assert.equal(f.byId('albumStatus').textContent,f.context.album.text('failed'));
  }
  const f=album([koi(today())]); f.context.album.render();
  const remove=buttons(f.byId('visits').children[0])[2].onclick;
  f.context.localStorage.setItem('foobow.visits.v1',JSON.stringify([koi(today()),{bad:true}]));
  const before=f.raw,writes=f.writes;
  remove(); assert.equal(f.writes,writes); assert.equal(f.raw,before);
});

const lotusNames=['观荷','Watch the lotus','Regarder le lotus','Mirar el loto','ชมดอกบัว','蓮を眺める'];
const virtualNames=['虚拟场景','Virtual place','Lieu virtuel','Lugar virtual','สถานที่เสมือนจริง','バーチャルの風景'];
for (const [i,language] of words.LOCALES.entries()) {
  test(`lotus album labels, revisit and card use ${language}`,async()=>{
    const f=album([lotus('2026-12-22'),koi('2026-12-22')],language); f.context.album.render();
    const row=f.byId('visits').children[0];
    assert.equal(row.children[0].children[0].textContent,f.context.album.text('east')+' · '+lotusNames[i]);
    assert.ok(row.children[0].children[1].textContent.endsWith(' · '+virtualNames[i]));
    buttons(row)[0].onclick();
    const url=new URL(f.assigned[0],'https://example.test');
    assert.equal(url.pathname,'/play/morning-lotus/');
    assert.deepEqual([...url.searchParams],[['lang',language],['from','/app/?view=profile']]);
    buttons(row)[1].onclick({currentTarget:buttons(row)[1]}); await Promise.resolve();
    assert.deepEqual(f.cards[0],[language,f.context.album.text('east')+' · '+virtualNames[i],'morning-lotus']);
    buttons(f.byId('visits').children[1])[0].onclick();
    assert.equal(new URL(f.assigned[1],'https://example.test').pathname,'/play/koi-release/');
  });
  test(`both visit addresses and contents preserve ${language}`,()=>{
    const f=album([],language);
    for (const from of ['/app/?view=map&place=lake','/app/?view=profile','/app/?view=map&place=lake&layout=list']) {
      for (const [address,path] of [[f.context.koiReleaseAddress('lake',from),'/play/koi-release/'],[f.context.lotusAddress(from),'/play/morning-lotus/']]) {
        const url=new URL(address,'https://example.test');
        assert.equal(url.pathname,path); assert.deepEqual([...url.searchParams],[['lang',language],['from',from]]);
      }
    }
    assert.equal(words.name('lotus',language),lotusNames[i]);
    const html=contentsMarkup(language,game=>game==='lotus'?f.context.lotusAddress():game==='tree'?f.context.plantingAddress():game==='cushion'?f.context.cushionAddress():game==='muyu'?f.context.woodfishAddress():game==='incense'?f.context.incenseAddress():game==='breath'?f.context.breathAddress():game==='pebbles'?f.context.pebblesAddress():game==='wheel'?f.context.wheelAddress():game==='lantern'?f.context.lanternAddress():game==='lamps'?f.context.streetAddress():f.context.koiReleaseAddress('lake'));
    assert.ok(html.includes('/play/morning-lotus/?lang='+language+'&amp;from='));
    assert.ok(html.includes('>'+lotusNames[i]+'</a>'));
  });
}

test('file previews hide lotus contents and album revisit buttons',()=>{
  const f=album([lotus('2026-12-22')],'en','file:');
  assert.equal(f.context.lotusAddress(),null);
  f.context.album.render();
  assert.equal(buttons(f.byId('visits').children[0])[0].hidden,true);
  const html=contentsMarkup('en',()=>null);
  assert.ok(!html.includes('Watch the lotus'));
  assert.ok(!html.includes('href="null"'));
});

test('only ready games with existing folders appear in the site list',async()=>{
  const games=[...site.everyPage()].filter(({page})=>page.kind==='game');
  assert.deepEqual(games.map(({page})=>page.game),['koi','lotus','listen','tree','cushion','lamps','ferry','muyu','incense','breath','pebbles','wheel','lantern','letter','together','cards']);
  for (const {page} of games) {
    assert.equal(page.status,page.game==='cards'?'waiting':'ready'); // shared cards wait until the server opens them
    const game=site.GAMES[page.game]; assert.ok(game);
    assert.equal(game.place,{tree:'hill',cushion:'temple',lamps:'street',ferry:'river',muyu:'quiet',incense:'quiet',breath:'quiet',pebbles:'quiet',wheel:'quiet',lantern:'quiet',letter:'cloud-tower',together:'lake-of-lamps',cards:'lake-of-lamps'}[page.game]||'lake');
    const folder=new URL(game.folder,new URL('../prototype/play/koi-release/',import.meta.url));
    assert.equal((await stat(folder)).isDirectory(),true);
    assert.equal((await stat(new URL('index.html',folder))).isFile(),true);
  }
});

test('the real koi and lotus save handlers preserve each other in either order',async()=>{
  const {keepsake:lotusKeepsake}=await import('../prototype/play/morning-lotus/src/visit.mjs');
  const mainKoi=await read('play/koi-release/src/main.mjs'),mainLotus=await read('play/morning-lotus/src/main.mjs');
  const saves=[mainKoi.match(/\$\('keep'\).addEventListener\('click', \(\) => \{([^]*?)\n}\);/)[1],
    mainLotus.match(/\$\('keep'\).addEventListener\('click', \(\) => \{([^\n]+)\}\);/)[1]];
  for (const order of [[0,1],[1,0]]) {
    const f=album([]);
    Object.assign(f.context,{SAVE:'foobow.visits.v1',present(){},$:()=>assert.fail('save should succeed')});
    for (const i of order) {
      f.context.keepsake=()=>[koiKeepsake,lotusKeepsake][i](new Date(2026,11,22));
      vm.runInContext(`(() => {${saves[i]}\n})()`,f.context);
      vm.runInContext(`(() => {${saves[i]}\n})()`,f.context);
    }
    assert.deepEqual(f.rows.map(row=>row.activity).sort(),['morning-lotus','release-fish']);
    assert.equal(f.writes,2);
    f.context.album.render(); assert.equal(f.byId('albumStatus').textContent,'');
  }
});

test('the map card offers lotus only for a valid lake over HTTP, and opens the same public map view',()=>{
  for (const language of words.LOCALES) for (const protocol of ['https:','file:']) {
    const f=album([],language,protocol),context=f.context;
    context.state.selectedSpot='east-lake';
    Object.assign(context,{waterMode:true,waterMap:{valid:true,mode:'painted',selection:{place:null},label:()=>'',placeKind:()=>''},
      visitor:{say:()=>'',current:{setting:'water'}},data:{spots:{'east-lake':{deedId:'release-fish'}}},
      I18N:{locales:words.LOCALES},dictionary:()=>({}),setText:(id,value)=>{f.byId(id).textContent=value;}});
    context.document.querySelector=()=>({setAttribute(){}});
    context.document.querySelectorAll=()=>[];
    f.byId('spotName').classList={toggle(){}};
    vm.runInContext(declaration('renderMapChoice')+'\n'+declaration('openLotus'),context);
    for (const id of ['lake','hill','temple',null]) {
      context.waterMap.selection.place=id?{id,art:'',action:words.LOCALES.map(()=> 'First choice')}:null;
      for (const valid of [true,false]) {
        context.waterMap.valid=valid;
        context.renderMapChoice();
        assert.equal(f.byId('spotMoreBtn').hidden,protocol==='file:' || id!=='lake' || !valid);
        assert.equal(f.byId('spotMoreBtn').textContent,words.name('lotus',language));
        const before=f.assigned.length; context.openLotus();
        assert.equal(f.assigned.length-before,protocol!=='file:' && id==='lake' && valid?1:0);
      }
    }
    context.waterMap.selection.place={id:'lake'}; context.waterMap.valid=true;
    for (const mode of ['painted','list','real','village']) {
      context.waterMap.mode=mode; context.openLotus();
      if (protocol==='file:') {assert.equal(f.assigned.length,0);continue;}
      const url=new URL(f.assigned.at(-1),'https://example.test');
      assert.equal(url.searchParams.get('lang'),language);
      const back=route.parse(new URL(url.searchParams.get('from'),'https://example.test').search);
      assert.equal(back.view,'map');assert.equal(back.page,'lake');
      assert.equal(back.mode,mode);assert.equal(back.setting,'water');
    }
    context.waterMode=false; context.renderMapChoice(); assert.equal(f.byId('spotMoreBtn').hidden,true);
  }
});

test('contents refresh the lotus return address when the current page or map layout changes',()=>{
  const listeners=new Map(),ids=new Map(),f=album([]);
  const node=()=>({children:[],attrs:{},dataset:{},classList:{toggle(){}},
    setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},
    addEventListener(){},contains(){return false;},focus(){},querySelector(){return this.span ||= node();}});
  const el=id=>{if(!ids.has(id))ids.set(id,node());return ids.get(id);};
  Object.defineProperty(el('topNav'),'innerHTML',{set(html){
    this.children=[...html.matchAll(/data-target="([^"]+)"/g)].map(m=>Object.assign(node(),{target:m[1]}));
  }});
  el('topNav').querySelector=selector=>el('topNav').children.find(n=>selector.includes(`"${n.target}"`));
  const globals={document:{documentElement:{dataset:{},style:{setProperty(){}}},getElementById:el,
      querySelector:node,addEventListener:(type,fn)=>listeners.set(type,fn)},
    window:{addEventListener(){}},matchMedia:()=>({matches:false}),ResizeObserver:class{observe(){}},
    visitor:{start(){}},koiReleaseAddress:f.context.koiReleaseAddress,lotusAddress:f.context.lotusAddress,listenAddress:f.context.listenAddress,birdsAddress:f.context.birdsAddress,bellsAddress:f.context.bellsAddress,ferryAddress:f.context.ferryAddress,letterAddress:f.context.letterAddress,togetherAddress:f.context.togetherAddress,cardsAddress:f.context.cardsAddress,plantingAddress:f.context.plantingAddress,cushionAddress:f.context.cushionAddress,woodfishAddress:f.context.woodfishAddress,incenseAddress:f.context.incenseAddress,breathAddress:f.context.breathAddress,pebblesAddress:f.context.pebblesAddress,wheelAddress:f.context.wheelAddress,lanternAddress:f.context.lanternAddress,streetAddress:f.context.streetAddress,shoreAddress:f.context.shoreAddress,blossomAddress:f.context.blossomAddress};
  const previous=Object.keys(globals).map(key=>Object.getOwnPropertyDescriptor(globalThis,key));
  try {
    Object.assign(globalThis,globals);mount();
    for (const current of [{view:'profile',page:'album'},{view:'profile',page:'settings'},
      {view:'map',page:'lake',mode:'list',setting:'water'},{view:'map',page:'lake',mode:'real',setting:'water'}]) {
      listeners.get('foobow:visit')({detail:{route:current,locale:'en'}});
      const href=el('contentsList').innerHTML.match(/href="([^"]*morning-lotus[^\"]*)"/)[1].replaceAll('&amp;','&');
      const from=new URL(href,'https://example.test').searchParams.get('from');
      const back=route.parse(new URL(from,'https://example.test').search);
      assert.equal(back.view,current.view);assert.equal(back.page,current.page);
      if (current.view==='map') {assert.equal(back.mode,current.mode);assert.equal(back.setting,current.setting);}
    }
  } finally {
    Object.keys(globals).forEach((key,i)=>previous[i]?Object.defineProperty(globalThis,key,previous[i]):delete globalThis[key]);
  }
});

test('the supplied visit Back handler returns to its entry without saving anything',async()=>{
  const main=await read('play/morning-lotus/src/main.mjs'),leave=main.match(/^function leave\(\) \{[^\n]+/m)[0];
  for (const from of ['/app/?view=map&place=lake&layout=list','/app/?view=profile','/app/?view=wishes&page=lot']) {
    const assigned=[];
    const context=vm.createContext({params:new URLSearchParams({from}),location:{assign:url=>assigned.push(url)},
      send:()=>assert.fail('a supplied return address should navigate')});
    vm.runInContext(leave+'\nleave();',context);assert.deepEqual(assigned,[from]);
  }
});

test('the place list keeps koi first and adds two quiet buttons, lotus and listening, hidden for file previews',async()=>{
  const source=await read('app/water-map.js');
  for (const protocol of ['https:','file:']) {
    const ids=new Map(),list=element(),handlers=new Map();
    function node(tagName){
      const n=element(tagName); n.style={};n.classList={toggle(){},remove(){}};
      n.setAttribute=()=>{};n.addEventListener=(type,fn)=>{handlers.set(n,fn);};
      n.querySelector=()=>node(); return n;
    }
    const el=id=>{if(!ids.has(id))ids.set(id,node());return ids.get(id);};
    el('waterTiles').parentElement=node();el('waterTiles').parentElement.parentElement=node();
    el('waterTiles').clientWidth=0;el('region').value='world';el('region').options=[node(),node()];
    const f=album([],'en',protocol),context=f.context;
    Object.assign(context,{document:{getElementById:el,createElement:node,querySelector:()=>list,querySelectorAll:()=>[]},
      I18N:{locales:words.LOCALES},dictionary:()=>({chooseWater:'Choose',waterHelp:'Help'}),
      visitor:{say:key=>words.say(key,context.state.language)},ResizeObserver:class{observe(){}},window:{},
      openLotus:()=>{context.opened=context.map.selection.place.id;},
      openListening:()=>{context.heard=context.map.selection.place.id;}});
    vm.runInContext(source+';globalThis.map=createWaterMap(()=>{});',context);
    context.map.visit('places');
    assert.deepEqual(list.children.map(row=>row.children[1].children.filter(n=>n.tagName==='button').length),[3,1,1,1,1]);
    const lake=list.children[0].children[1],own=lake.children.filter(n=>n.tagName==='button'),[,more,listen]=own;
    assert.equal(own[0].className,'press');assert.equal(more.type,'button');assert.equal(more.className,'text');
    assert.equal(more.hidden,protocol==='file:');
    for (const language of words.LOCALES) {
      context.state.language=language;context.map.label();
      assert.equal(more.textContent,words.name('lotus',language));
      assert.equal(listen.textContent,words.name('listen',language));assert.equal(listen.hidden,more.hidden);
    }
    if (protocol!=='file:') {
      context.map.choosePlace(context.map.findPlace('hill'));
      handlers.get(more)();assert.equal(context.opened,'lake');
      context.map.choosePlace(context.map.findPlace('hill'));handlers.get(listen)();assert.equal(context.heard,'lake');
    }
  }
});

test('the map styles its quiet buttons itself, so none shows as a grey browser button',async()=>{
  const css=await readFile(new URL('../prototype/app/map.css',import.meta.url),'utf8');
  const rule=css.match(/\.atlas-map \.text \{([^}]*)\}/)?.[1] ?? '';
  for(const line of ['background: none','border: 0','min-height: 44px','color: inherit']) assert.ok(rule.includes(line),line);
});
