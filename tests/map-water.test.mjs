import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import * as words from '../prototype/app/frame/words.mjs';
const source=await readFile(new URL('../prototype/app/water-map.js',import.meta.url),'utf8');
const app=await readFile(new URL('../prototype/app/app.js',import.meta.url),'utf8');
const locales=['en','zh-Hans','fr','es','th','ja'];

function fixture() {
  const ids=new Map(), requests=[], opened=[], resized=[];let width=1440;
  let changes=0, pixel=[170,211,223];
  class Element {
    constructor() {
      this.dataset={};this.style={};this.children=[];this.attributes={};this.listeners={};this.hidden=false;
      const classes=new Set();
      this.classList={toggle(key,on){if(on)classes.add(key);else classes.delete(key);},remove(key){classes.delete(key);},contains:key=>classes.has(key)};
    }
    append(...nodes){for(const node of nodes){node.parentElement=this;node.isConnected=true;this.children.push(node);}}
    remove(){this.parentElement.children=this.parentElement.children.filter(n=>n!==this);this.isConnected=false;}
    setAttribute(key,value){this.attributes[key]=value;}
    addEventListener(key,fn){this.listeners[key]=fn;}
    querySelector(key){return this[key] ||= new Element();}
    querySelectorAll(){return [];}
    get offsetLeft(){return parseFloat(this.style.left)||0;}
    get offsetTop(){return parseFloat(this.style.top)||0;}
    getContext(){return {drawImage(){},getImageData:()=>({data:pixel})};}
    setPointerCapture(){}
    focus(){}
    scrollIntoView(){}
    getBoundingClientRect(){return {left:0,top:0};}
  }
  const el=id=>{if(!ids.has(id))ids.set(id,new Element());return ids.get(id);};
  const atlas=el('atlas'), list=el('list'), frame=el('frame'), host=el('waterTiles');
  frame.append(host);
  Object.defineProperty(host,'clientWidth',{get:()=>frame.hidden?0:width});
  Object.defineProperty(host,'clientHeight',{get:()=>frame.hidden?0:760});
  el('card').offsetWidth=352;
  el('region').value='world';el('region').options=[new Element(),new Element()];
  const water=['lake','river','sea'].map(kind=>{const n=new Element();n.dataset.water=kind;return n;});
  const state={language:'en'};
  const context=vm.createContext({showPlaceDeeds(){},
    document:{getElementById:el,createElement:()=>new Element(),
      querySelector:s=>s==='.atlas-map'?atlas:s==='.spot-detail'?el('card'):s==='.place-list'?list:el(s),
      querySelectorAll:s=>s==="[data-water]"?water:[]},
    Image:class extends Element {constructor(){super();this.naturalWidth=256;}set src(value){requests.push(value);}},
    ResizeObserver:class {constructor(fn){resized.push(fn);}observe(){}},localStorage:{getItem(){return null;},setItem(){}},window:{},
    state,I18N:{locales},normalizeLocale:v=>v,visitor:{say:key=>words.say(key,state.language)},
    keepsakes:{text:()=> 'Meet a koi'},dictionary:()=>({chooseWater:'Choose water',waterHelp:'Help',waterOffline:'Offline',waterLand:'Choose water',waterLake:'Lake',waterRiver:'River',waterSea:'Sea'}),
    openMapActivity:button=>opened.push([context.map.selection.place.id,button]),lotusAddress:()=>'/play/morning-lotus/',listenAddress:()=>'/play/listen/'
  });
  context.recordChange=()=>{changes++;};
  vm.runInContext(source+';globalThis.map=createWaterMap(recordChange);',context);
  context.map.visit('places');
  return {context,map:context.map,el,atlas,list,requests,opened,water,get changes(){return changes;},setPixel(value){pixel=value;},resize(value){width=value;for(const fn of resized)fn();}};
}

test('painted and list views request no tiles; region cannot change mode, selection or notify routing',()=>{
  const f=fixture();
  assert.equal(f.map.mode,'painted');assert.equal(f.requests.length,0);
  f.map.choosePlace(f.map.findPlace('hill'));
  f.map.setMode('list');assert.equal(f.requests.length,0);
  const selected=f.map.selection, changes=f.changes;
  f.el('region').value='cn';f.el('region').onchange();
  assert.equal(f.map.mode,'list');assert.equal(f.map.listMode,true);
  assert.equal(f.map.selection,selected);assert.equal(f.changes,changes);
  f.map.setMode('real');
  assert.equal(f.map.listMode,false);assert.equal(f.atlas.dataset.paper,'baidu');
  assert.equal(f.el('paintedMap').hidden,false);assert.equal(f.requests.length,0);
  f.el('region').value='world';f.el('region').onchange();
  assert.equal(f.map.mode,'real');assert.equal(f.map.selection,selected);
  assert.equal(f.changes,changes);assert.ok(f.requests.length>0);
  f.el('region').value='cn';f.el('region').onchange();
  const count=f.requests.length;
  f.map.choosePlace(f.map.findPlace('temple'));
  f.map.setMode('painted');f.map.setMode('real');
  assert.equal(f.requests.length,count);assert.equal(f.el('waterTiles').children.length,0);
});

test('failed tiles show painted pins only for a selected place and world markers clear the card',()=>{
  const f=fixture();f.map.setMode('real');
  for(const marker of f.el('geoMarkers').children) {
    assert.equal(marker.children.length,1);
    assert.ok(parseFloat(marker.style.left)>400);
    assert.ok(parseFloat(marker.style.left)<1440);
  }
  for(const tile of [...f.el('waterTiles').children])tile.onerror();
  assert.equal(f.atlas.dataset.paper,'offline');assert.equal(f.el('paintedMap').hidden,false);
  const temple=f.el('paintedMap').children.find(n=>n.dataset.paint==='temple');
  temple.listeners.click();assert.equal(f.map.selection.place.id,'temple');
  f.map.visit('sea');assert.equal(f.atlas.dataset.paper,undefined);
});

test('a free point has no place on the painted map, so Baidu shows the lake with its link',()=>{
  const f=fixture();f.map.setMode('real');f.map.visit('sea');
  f.el('region').value='cn';f.el('region').onchange();
  assert.equal(f.map.selection.place.id,'lake');
  assert.equal(f.el('baiduPlace').hidden,false);assert.match(f.el('baiduPlace').href,/map\.baidu\.com/);
});

test('the real map tries again after a lost connection',()=>{
  const f=fixture();f.map.setMode('real');
  for(const tile of [...f.el('waterTiles').children])tile.onerror();
  const failed=f.requests.length;f.map.setMode('painted');f.map.setMode('real');
  assert.ok(f.requests.length>failed);assert.equal(f.atlas.dataset.paper,undefined);
});

test('a change of height alone keeps the dragged map where the visitor left it',()=>{
  const f=fixture();f.map.setMode('real');f.resize(1440);
  f.el('waterTiles').listeners.keydown({target:f.el('waterTiles'),key:'ArrowLeft',preventDefault(){}});
  const at=()=>f.el('geoMarkers').children[0].style.left, moved=at();
  f.resize(1440);assert.equal(at(),moved);
  f.resize(1300);assert.notEqual(at(),moved);
});

test('on a phone the longest place name stays on the real map',()=>{
  const f=fixture();for(const width of [360,390]) { f.resize(width);f.map.setMode('painted');f.map.setMode('real');
    const temple=f.el('geoMarkers').children[2];
    assert.ok(parseFloat(temple.style.left)>=74,width+': '+temple.style.left);
    assert.ok(parseFloat(f.el('geoMarkers').children[1].style.left)<=width-45); }
});

test('each list row retains its primary action that selects and opens, and locale changes retain controls',()=>{
  const f=fixture();f.map.setMode('list');
  const actions=f.list.children.map(row=>row.children[1].children.find(button=>button.className==='press'));
  assert.deepEqual(f.list.children.map(row=>row.dataset.visit),['lake','hill','temple','street','river']);
  for (const [i,action] of actions.entries()) {
    action.listeners.click();
    assert.equal(f.opened.at(-1)[0],['lake','hill','temple','street','river'][i]);
    assert.equal(f.opened.at(-1)[1],action);
  }
  for(const language of locales){f.context.state.language=language;f.map.label();
    assert.deepEqual(f.list.children.map(row=>row.children[1].children.find(button=>button.className==='press')),actions);
    assert.equal(f.map.label(),f.map.findPlace('river').name[locales.indexOf(language)]);
    assert.ok(f.map.placeKind(f.map.findPlace('street')).includes(words.say('city',language)));
  }
});

test('blue points, land rejection, drag, arrows and zoom retain their real-map behavior',()=>{
  const f=fixture();f.map.setMode('real');
  const host=f.el('waterTiles'), tile=host.children[0];
  const point={isPrimary:true,button:0,pointerId:1,clientX:tile.offsetLeft+60,clientY:tile.offsetTop+60};
  host.listeners.pointerdown(point);host.listeners.pointerup(point);
  assert.equal(f.map.valid,true);assert.equal(f.map.selection.place,undefined);
  assert.match(f.map.label(),/^-?\d+\.\d{4}°, -?\d+\.\d{4}°$/);
  const pointChoice=f.map.selection;
  f.map.setSetting('water');assert.equal(f.map.selection,pointChoice);
  f.setPixel([254,238,201]);host.listeners.pointerdown(point);host.listeners.pointerup(point);
  assert.equal(f.map.valid,false);
  f.map.visit('river');assert.equal(f.map.selection.kind,'river');
  f.map.visit('sea');assert.equal(f.map.selection.kind,'sea');
  const selected=f.map.selection;
  host.listeners.pointerdown(point);
  host.listeners.pointermove({...point,clientX:point.clientX+30});host.listeners.pointerup(point);
  host.listeners.keydown({target:host,key:'ArrowLeft',preventDefault(){}});
  f.el('waterPlus').onclick();f.el('waterMinus').onclick();
  assert.equal(f.map.selection,selected);assert.equal(f.map.valid,true);
});

test('both overseas list destinations open their real water map and retain the water filter',async()=>{
  const context={window:{FOOBOW_DATA:{spots:{}},FOOBOW_APP_I18N:{ui:Object.fromEntries(locales.map(l=>[l,{}]))}}};
  vm.runInNewContext(await readFile(new URL('../prototype/app/map-scenarios.js',import.meta.url),'utf8'),context);
  for(const id of ['lake-merritt','lake-biwa']) {
    const f=fixture();
    Object.assign(f.context,{data:context.window.FOOBOW_DATA,waterMap:f.map,waterMode:true,
      renderSpot:id=>{f.context.state.selectedSpot=id;},renderMapChoice(){},renderLocationJourneys(){},visitor:{say:key=>words.say(key,'en'),record(){}}});
    vm.runInContext(app.match(/^function showWaters\([^]*?^}/m)[0]+'\n'+app.match(/^function setupLocationJourneys\([^]*?^}/m)[0]+';setupLocationJourneys();',f.context);
    f.map.setSetting('water');
    f.el('worldJourneyGrid').listeners.click({target:{closest:()=>({dataset:{journeyId:id}})}});
    assert.equal(f.map.mode,'real');
    assert.equal(f.map.selection.spot,context.window.FOOBOW_DATA.spots[id]);
    assert.equal(f.map.selection.kind,'lake');
    const selection=f.map.selection;f.map.setSetting('water');assert.equal(f.map.selection,selection);
  }
});

test('one card separates the place name, city and kind, and free point coordinates',()=>{
  const f=fixture();
  Object.assign(f.context,{waterMap:f.map,waterMode:true,data:{spots:{'east-lake':{name:'East Lake',deedId:'release-fish'}}},setText:(id,text)=>{f.el(id).textContent=text;}});
  f.context.state.selectedSpot='east-lake';
  vm.runInContext(app.match(/^function renderMapChoice\([^]*?^}/m)[0],f.context);
  f.context.renderMapChoice();
  assert.equal(f.el('spotName').textContent,'East Lake');assert.equal(f.el('spotKind').textContent,'Wuhan · Water');
  f.map.visit('sea');f.context.renderMapChoice();
  assert.match(f.el('spotName').textContent,/^35\.1800°, 139\.4500°$/);
  assert.equal(f.el('spotName').classList.contains('point'),true);
  assert.equal(f.el('spotKind').textContent,'Water you chose \u00b7 Sea');
});

test('overseas countries use visitor-language names while journey and source controls retain identity',async()=>{
  const dataContext={window:{FOOBOW_DATA:{spots:{}},FOOBOW_APP_I18N:{ui:Object.fromEntries(locales.map(l=>[l,{}]))}}};
  vm.runInNewContext(await readFile(new URL('../prototype/app/map-scenarios.js',import.meta.url),'utf8'),dataContext);
  const nodes=new Map(), node=key=>{if(!nodes.has(key))nodes.set(key,{});return nodes.get(key);};
  const controls=Object.fromEntries(['lake-merritt','lake-biwa'].map(id=>[id,{querySelector:key=>node(id+key),lastElementChild:{},setAttribute(){}}]));
  const sources=Object.fromEntries(['lake-merritt','lake-biwa'].map(id=>[id,{}]));
  const state={language:'en'};
  const context=vm.createContext({state,data:dataContext.window.FOOBOW_DATA,Intl,normalizeLocale:v=>v,
    dictionary:()=>dataContext.window.FOOBOW_APP_I18N.ui[state.language],
    document:{getElementById:id=>({querySelector:selector=>(id==='worldJourneyGrid'?controls:sources)[selector.match(/="([^"]+)"/)[1]]})}});
  vm.runInContext(app.match(/^function renderLocationJourneys\([^]*?^}/m)[0],context);
  for(const language of locales) {
    state.language=language;context.renderLocationJourneys();
    for(const [id,country] of [['lake-merritt','US'],['lake-biwa','JP']]) {
      assert.equal(node(id+'small').textContent,new Intl.DisplayNames([language],{type:'region'}).of(country));
      assert.ok(sources[id].textContent.includes(dataContext.window.FOOBOW_DATA.spots[id].journey.sourceName));
    }
  }
});

test('map actions keep the koi, planting and cushion builders, and the plain seat with the correct opener in a file',()=>{
  const f=fixture(), calls=[], opener={};
  Object.assign(f.context,{waterMode:true,waterMap:f.map,data:{spots:{'east-lake':{deedId:'release-fish'}}},
    koiReleaseAddress:id=>id==='lake'?'/play/koi-release/':null,mapReturn:id=>id,plantingAddress:from=>from==='hill'?'/play/planting/':null,cushionAddress:from=>from==='temple'?'/play/cushion/':null,streetAddress:from=>from==='street'?'/play/street/':null,ferryAddress:from=>from==='river'?'/play/ferry/':null,location:{assign:address=>calls.push(address)},
    openMatchingDeed:id=>calls.push(id),openStillness:button=>calls.push(button)});
  f.context.state.selectedSpot='east-lake';
  vm.runInContext(app.match(/^function openMapActivity\([^]*?^}/m)[0],f.context);
  for(const id of ['lake','hill','temple','street','river']){f.map.choosePlace(f.map.findPlace(id));f.context.openMapActivity(opener);}
  assert.deepEqual(calls,['/play/koi-release/','/play/planting/','/play/cushion/','/play/street/','/play/ferry/']);
  // Opened as a file, the temple keeps its plain window and the hill its old scene.
  f.map.choosePlace(f.map.findPlace('temple'));f.context.cushionAddress=()=>null;f.context.openMapActivity(opener);assert.equal(calls.at(-1),opener);
  f.context.plantingAddress=()=>null;f.map.choosePlace(f.map.findPlace('hill'));f.context.openMapActivity(opener);
  assert.equal(calls.at(-1),'plant-tree');
});

test('quiet seat has six translations, uses returnMap and restores its actual opener',()=>{
  const functionSource=app.match(/^function openStillness\([^]*?^}/m)[0];
  for(const [i,language] of locales.entries()) {
    let focused=false;
    const nodes=new Map(), opener={focus(){focused=true;}};
    const room={querySelector:key=>{if(!nodes.has(key))nodes.set(key,{});return nodes.get(key);},setAttribute(){},showModal(){},remove(){}};
    const context=vm.createContext({document:{activeElement:opener,createElement:()=>room,body:{append(){}}},
      I18N:{locales},normalizeLocale:v=>v,state:{language},dictionary:()=>({returnMap:'localized return'})});
    vm.runInContext(functionSource+';openStillness();',context);
    assert.equal(nodes.get('button').textContent,'localized return');
    assert.equal(nodes.get('h2').textContent,['Guiyuan · Sit awhile','归元寺 · 静坐','Guiyuan · Un moment assis','Guiyuan · Siéntate un momento','กุยหยวน · นั่งพักสักครู่','帰元寺 · 静かに座る'][i]);
    assert.ok(nodes.get('p').textContent);room.onclose();assert.equal(focused,true);
  }
});
