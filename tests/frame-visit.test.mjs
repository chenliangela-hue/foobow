import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import * as site from '../prototype/app/frame/site.mjs';
import * as route from '../prototype/app/frame/route.mjs';
import * as words from '../prototype/app/frame/words.mjs';

const source = await readFile(new URL('../prototype/app/visit.js',import.meta.url),'utf8');
const waterSource = await readFile(new URL('../prototype/app/water-map.js',import.meta.url),'utf8');
const appSource = await readFile(new URL('../prototype/app/app.js',import.meta.url),'utf8');
const dataContext = {window:{}};
vm.runInNewContext(await readFile(new URL('../prototype/app/data.js',import.meta.url),'utf8'),dataContext);
const locales = ['en','zh-Hans','fr','es','th','ja'];
function node() {
  return {dataset:{},children:[],options:[],value:'',classList:{contains(){return false;},toggle(){},remove(){}},
    style:{},querySelector(){return node();},setAttribute(){},addEventListener(){},focus(){},close(){},append(...nodes){this.children.push(...nodes);}};
}
function visitAt(search) {
  let url = new URL('https://example.test/app/' + search), active = 'today', topic = 0;
  const ids = new Map(), listeners = new Map(), events = [], writes = [], storyRenders = [], profileRenders = [];
  const el = id => {if (!ids.has(id)) ids.set(id,node());return ids.get(id);};
  const panels = ['album','settings','privacy','account'].map(page => ({...node(),dataset:{profilePage:page}}));
  panels.push({...node(),id:'saved-wishes',dataset:{profilePage:'album'}});
  const context = vm.createContext({URL,URLSearchParams,destinations:[],
    state:{language:'en',lamps:[],settings:{},activeCategory:'all'},I18N:{locales},normalizeLocale:v=>v,
    data:dataContext.window.FOOBOW_DATA,deedSearchQuery:'',renderCategoryFilters(){},renderMapPins(){},focusDeedStage(){},
    document:{documentElement:{dataset:{}},title:'',getElementById:el,
      querySelector:s=>s === '.screen.active' ? {id:'screen-'+active} : s === '.album-cover' ? el('cover') : null,
      querySelectorAll:()=>panels,dispatchEvent:event=>events.push(event)},
    CustomEvent:class {constructor(type,{detail}){this.type=type;this.detail=detail;}},
    location:{get href(){return url.href;},get search(){return url.search;},protocol:'https:'},
    history:{state:null,pushState(_s,_t,address){writes.push(['push',address]);url=new URL(address,url);},
      replaceState(_s,_t,address){writes.push(['replace',address]);url=new URL(address,url);}},
    window:{addEventListener:(type,fn)=>listeners.set(type,fn),scrollTo(){}},
    profile:{render(){profileRenders.push(context.state.language);}},stories:{render(...args){storyRenders.push(args);},headline:(locale,id)=>`${locale}: ${id}`},
    waterMode:false,waterMap:{valid:true,selection:{place:{id:'lake'}},
      findPlace:id=>site.child(site.destination('map'),id),
      setSetting(value){this.setting=value;if(value && !this.matchesSetting(this.selection.place)) this.selection.place=this.findPlace(value==='water'?'lake':value);},
      matchesSetting(place){return !this.setting || place.id===(this.setting==='water'?'lake':this.setting);},
      choosePlace(place){this.selection.place=place;},setList(value){this.listMode=value;}
    },showWaters(value,_spot,_initial,mode){context.waterMode=value;context.waterMap.mode=mode || 'painted';},deedOrigin:null,
    wishes:{draft:'',show(next){if (topic!==next)this.draft='';topic=next;}},saveState(){},
    navigateTo(target){active=target;if(target!=='wishes')context.wishes.draft='';context.subject.record(target);},
    renderAll(){context.subject.render();}
  });
  vm.runInContext(appSource.match(/^function openMatchingDeed\([^]*?^}/m)[0],context);
  vm.runInContext(source+';globalThis.subject=visitor;',context);
  context.subject.start({site,route,words});
  return {context,panels,events,writes,listeners,storyRenders,profileRenders,get url(){return url;},setURL(value){url=new URL(value,url);}};
}

test('address moves choose topics, preserve drafts on display changes and emit one event',()=>{
  const f=visitAt('?view=wishes&page=lot&lang=en');
  assert.equal(f.events.length,1);
  assert.equal(f.context.subject.current.page,'lot');
  assert.equal(f.context.document.title,'Draw a lot · Foobow');
  f.context.wishes.draft='temporary words';
  f.context.state.language='fr';
  f.context.subject.record('wishes',true);
  assert.equal(f.url.searchParams.get('page'),'lot');
  assert.equal(f.url.searchParams.get('lang'),'fr');
  assert.equal(f.context.wishes.draft,'temporary words');
  assert.equal(f.events.length,2);
  f.context.subject.record({view:'wishes',page:'dream'});
  assert.equal(f.context.wishes.draft,'');
  assert.equal(f.events.length,3);
  assert.equal(f.writes.at(-1)[0],'push');
});

test('a move the app already made only updates the address, so focus and scroll stay',()=>{
  const f=visitAt('?view=map&lang=en');
  let moves=0; const go=f.context.navigateTo; f.context.navigateTo=target=>{moves++;go(target);};
  f.context.navigateTo('deeds');
  f.context.state.selectedDeed='winter-birds';
  f.context.subject.record('deeds',true);
  assert.equal(moves,1);
  assert.equal(f.url.searchParams.get('deed'),'winter-birds');
  assert.equal(f.context.subject.current.item,'winter-birds');
  f.context.navigateTo('wishes');
  assert.equal(moves,2);
  assert.equal(f.context.subject.current.page,'bless');
  assert.equal(f.context.document.title,'A blessing · Foobow');
});

test('stored rituals outside the menus have no address of their own',()=>{
  const f=visitAt('?view=wishes&lang=en'), before=f.url.href;
  f.context.subject.record('blessings');
  assert.equal(f.url.href,before);
  assert.deepEqual(f.writes,[]);
});

test('Back restores the address without writes and profile pages show only their own panels',()=>{
  const f=visitAt('?view=profile&page=settings');
  assert.deepEqual(f.profileRenders,['en']);
  assert.deepEqual(f.panels.filter(p=>!p.hidden).map(p=>p.dataset.profilePage),['settings']);
  f.context.subject.record({view:'profile',page:'privacy'});
  assert.deepEqual(f.panels.filter(p=>!p.hidden).map(p=>p.dataset.profilePage),['privacy']);
  const count=f.writes.length;
  f.setURL('?view=profile');
  f.listeners.get('popstate')({type:'popstate'});
  assert.equal(f.writes.length,count);
  assert.equal(f.context.subject.current.page,'album');
  assert.deepEqual(f.panels.filter(p=>!p.hidden).map(p=>p.dataset.profilePage),['album']);
  f.context.state.lamps.push({id:'local'});
  f.context.subject.render();
  assert.equal(f.panels.at(-1).hidden,false);
  f.context.subject.record({view:'profile',page:'account'});
  assert.deepEqual(f.panels.filter(p=>!p.hidden).map(p=>p.dataset.profilePage),['account']);
});

test('leaving a section removes its page/filter keys and clears private wishes',()=>{
  const f=visitAt('?view=wishes&page=lot');
  f.context.wishes.draft='private';
  f.context.subject.record({view:'community'});
  assert.equal(f.url.searchParams.has('page'),false);
  assert.equal(f.url.searchParams.has('setting'),false);
  assert.equal(f.context.wishes.draft,'');
  assert.equal(f.context.subject.current.view,'community');
});

test('a deed bookmark restores its own category before opening and after redraw',()=>{
  const f=visitAt('?view=deeds&deed=winter-birds&lang=zh-Hans');
  assert.equal(f.context.state.activeCategory,'animals');
  assert.equal(f.context.state.selectedDeed,'winter-birds');
  f.context.subject.restore();
  assert.equal(f.context.state.activeCategory,'animals');
});

test('opening a deed from the All catalog keeps the visitor chosen category',()=>{
  const f=visitAt('');
  f.context.openMatchingDeed('winter-birds');
  assert.equal(f.context.state.activeCategory,'all');
  assert.equal(f.context.state.selectedDeed,'winter-birds');
  assert.equal(f.url.searchParams.get('deed'),'winter-birds');
});

test('Home keeps the approved brand title in every language',()=>{
  for (const locale of locales) assert.equal(visitAt('?lang='+locale).context.document.title,'Foobow · 福报');
});

test('filter fallback replaces the pushed address and Back restores in one step',()=>{
  const f=visitAt('?view=map&place=lake&lang=en');
  f.context.subject.record({view:'map',setting:'hill'});
  assert.equal(f.url.searchParams.get('setting'),'hill');
  assert.equal(f.url.searchParams.get('place'),'hill');
  assert.deepEqual(f.writes.map(write=>write[0]),['push','replace']);
  assert.equal(f.events.length,2);
  f.setURL('?view=map&place=lake&lang=en');
  f.listeners.get('popstate')({type:'popstate'});
  assert.equal(f.context.waterMap.selection.place.id,'lake');
  assert.equal(f.writes.length,2);
  const all=visitAt('?view=map');
  assert.equal(all.url.searchParams.has('place'),false);
  assert.equal(all.writes.length,0);
});

test('changing map views pushes, selecting replaces, and Back restores each mode and selection',()=>{
  const f=visitAt('?view=map&place=hill&setting=hill');
  for (const mode of ['list','real','village','painted']) {
    f.context.waterMap.mode=mode;
    f.context.subject.record('map');
    assert.equal(f.writes.at(-1)[0],'push');
    const parsed=route.parse(f.url.search);
    assert.equal(parsed.mode,mode);
    assert.equal(parsed.page,'hill');
    assert.equal(parsed.setting,'hill');
  }
  f.context.subject.record('map',true);
  f.context.waterMap.selection.place=f.context.waterMap.findPlace('temple');
  f.context.subject.record('map',true);
  assert.equal(f.writes.at(-1)[0],'replace');
  for (const query of ['?view=map&layout=real&place=temple','?view=map&layout=list&place=lake','?view=rituals&place=hill','?view=map&layout=bad&place=temple','?view=water']) {
    const count=f.writes.length;
    f.setURL(query);
    f.listeners.get('popstate')({type:'popstate'});
    assert.equal(f.writes.length,count);
    assert.equal(f.context.waterMap.mode,route.parse(query).mode);
    assert.equal(f.context.waterMap.selection.place.id,route.parse(query).page);
  }
});

test('map kind filters cover markers and list, replace a hidden selection and restore All',()=>{
  const ids=new Map(), list=node(), water=['lake','river','sea'].map(kind=>({...node(),dataset:{water:kind}}));
  const el=id=>{if(!ids.has(id))ids.set(id,node());return ids.get(id);};
  const frame=node();frame.parentElement=node();el('waterTiles').parentElement=frame;el('waterTiles').clientWidth=0;
  el('region').value='world';el('region').options=[node(),node()];
  const context=vm.createContext({
    document:{getElementById:el,createElement:node,querySelector:()=>list,querySelectorAll:()=>water},
    state:{language:'en'},I18N:{locales},normalizeLocale:v=>v,dictionary:()=>({chooseWater:'Choose water',waterHelp:'Help'}),
    showPlaceDeeds(){},visitor:{say:key=>words.say(key,'en')},keepsakes:{text:()=> 'A visit'},lotusAddress:()=>'/play/morning-lotus/',
    localStorage:{getItem(){return null;}},ResizeObserver:class {observe(){}},window:{}
  });
  vm.runInContext(waterSource+';globalThis.map=createWaterMap(()=>map.label());',context);
  const map=context.map;
  map.visit('places');
  map.choosePlace(map.findPlace('hill'));
  for (const [filter,place] of [['water','lake'],['hill','hill'],['temple','temple'],['street','street'],['river','river']]) {
    map.setSetting(filter);
    assert.equal(map.selection.place.id,place);
    assert.deepEqual(list.children.filter(n=>!n.hidden).map(n=>n.dataset.visit),[place]);
    assert.deepEqual(el('geoMarkers').children.filter(n=>!n.hidden).map(n=>n.dataset.marker),[place]);
    assert.equal(el('mapModeGlobalBtn').hidden,true);
  }
  map.setSetting(null);
  assert.equal(list.children.filter(n=>!n.hidden).length,5);
  assert.ok(water.every(n=>!n.hidden));
  assert.equal(el('mapModeGlobalBtn').hidden,false);
  map.visit('river');assert.equal(map.selection.kind,'river');
  map.visit('sea');assert.equal(map.selection.kind,'sea');
});

test('all five village pins select their existing spot and open its existing activity',()=>{
  const ids=['east-lake','toronto-crosswalk','amazon-grove','night-corridor','reading-room'];
  const pins=ids.map(id=>({dataset:{spotId:id},addEventListener(_event,fn){this.click=fn;}}));
  const opened=[],state={selectedSpot:'east-lake'};
  const context=vm.createContext({data:dataContext.window.FOOBOW_DATA,state,waterMode:false,
    document:{querySelectorAll:()=>pins,getElementById:()=>({textContent:'Place'})},
    renderMapChoice(){},saveState(){},koiReleaseAddress:()=>null,openMatchingDeed:id=>opened.push(id)});
  vm.runInContext(appSource.match(/^function renderSpot\([^]*?^}/m)[0]+'\n'+
    appSource.match(/^function openMapActivity\([^]*?^}/m)[0]+'\n'+
    appSource.match(/^document.querySelectorAll\("\.atlas-pin"\).forEach\(\(pin\) => \{[^]*?\n\}\);/m)[0],context);
  for(const [i,pin] of pins.entries()) {
    pin.click();assert.equal(state.selectedSpot,ids[i]);
    context.openMapActivity();assert.equal(opened.at(-1),dataContext.window.FOOBOW_DATA.spots[ids[i]].deedId);
  }
  assert.equal(opened.length,5);
});

test('Community keeps its public story through language and appearance changes',()=>{
  for (const id of ['bench','bowls','stone']) {
    const f=visitAt('?view=community&page=stories&item='+id+'&lang=en');
    assert.deepEqual(f.storyRenders.at(-1),['en',id,true,false]);
    assert.equal(f.context.document.title,'en: '+id+' · Foobow');
    f.context.state.language='fr';
    f.context.subject.record('community',true);
    f.context.subject.render();
    assert.equal(f.url.searchParams.get('item'),id);
    assert.equal(f.url.searchParams.get('lang'),'fr');
    assert.deepEqual(f.storyRenders.at(-1),['fr',id,true,false]);
    assert.equal(f.context.document.title,'fr: '+id+' · Foobow');
    const before=f.url.href;
    f.context.subject.render();
    assert.equal(f.url.href,before);
    f.context.subject.record('today');
    f.context.subject.render();
    assert.equal(f.url.searchParams.has('item'),false);
    assert.deepEqual(f.storyRenders.at(-1),['fr',null,false,false]);
  }
});

test('unknown story addresses render the shelf and Back restores a story without writes',()=>{
  const f=visitAt('?view=community&page=stories&item=unknown');
  assert.deepEqual(f.storyRenders.at(-1),['en',null,true,false]);
  assert.equal(f.context.document.title,'Stories · Foobow');
  f.context.subject.record({view:'community',page:'stories',item:'bowls'});
  assert.deepEqual(f.storyRenders.at(-1),['en','bowls',true,false]);
  const before=f.writes.length;
  f.setURL('?view=community&page=stories');
  f.listeners.get('popstate')({type:'popstate'});
  assert.deepEqual(f.storyRenders.at(-1),['en',null,true,false]);
  assert.equal(f.writes.length,before);
});

test('the lunar calendar opens the visit of a deed, and leads back to the calendar',async()=>{
  const {PLACES}=await import('../prototype/app/year/words.mjs'), f=visitAt('?view=wishes&page=almanac');
  const names=[...new Set([...source.matchAll(/\b[a-zA-Z]+Address\b/g)].map(m=>m[0]))].filter(name=>new RegExp('^function '+name,'m').test(appSource));
  for (const name of names) f.context[name]=(...args)=>`/play/${name}?from=${args.at(-1)}`;
  const pages=new Map([...site.everyPage()].map(({page})=>[page.id,page]));
  for (const id of PLACES.filter(id=>pages.get(id).kind==='deed' && pages.get(id).game)) assert.match(f.context.subject.toPage(id).address,/^\/play\/.*from=\/app\/\?view=wishes&page=almanac$/,id);
  assert.match(f.context.subject.toPage('winter-birds').address,/birdsAddress/);
});
