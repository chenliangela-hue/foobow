import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import vm from 'node:vm';

const read = file => readFile(new URL('../prototype/'+file,import.meta.url),'utf8');
const locales = ['en','zh-Hans','fr','es','th','ja'];
async function page({blocked=false, sessionBlocked=false, saved=new Map(), session=new Map(), language='en', address='https://example.test/app/?view=profile&page=privacy'}={}) {
  const nodes=new Map(), events=new Map(), removals=[], redirects=[];
  let active=null, writes=0, signouts=0, visits=0, url=new URL(address);
  function node(tag='div') {
    return {tagName:tag.toUpperCase(),children:[],dataset:{},textContent:'',hidden:false,attrs:{},
      append(...children){this.children.push(...children);},replaceChildren(...children){this.children=[...children];},
      get firstElementChild(){return this.children[0];},get lastElementChild(){return this.children.at(-1);},
      querySelectorAll(selector){return this.children.flatMap(child => [...(selector===child.tagName.toLowerCase()?[child]:[]),...child.querySelectorAll(selector)]);},
      setAttribute(key,value){this.attrs[key]=value;},getAttribute(key){return this.attrs[key];},focus(){active=this;},click(){},
    };
  }
  const el=id=>{if(!nodes.has(id)) {const value=node();value.id=id;nodes.set(id,value);}return nodes.get(id);};
  const localStorage={getItem(key){if(blocked)throw Error('Denied');return saved.get(key)??null;},setItem(key,value){if(blocked)throw Error('Denied');saved.set(key,value);},removeItem(key){if(blocked)throw Error('Denied');removals.push(key);saved.delete(key);}};
  const sessionStorage={getItem(key){if(sessionBlocked)throw Error('Denied');return session.get(key)??null;},setItem(key,value){if(sessionBlocked)throw Error('Denied');session.set(key,value);},removeItem(key){if(sessionBlocked)throw Error('Denied');session.delete(key);}};
  const sent=[], account={signedIn:false,async leave(){signouts++;},render(){},changed(){sent.push('changed');}};
  const context=vm.createContext({localStorage,sessionStorage,URL,Blob,Event,setTimeout,Date,matchMedia:()=>({matches:false}),
    document:{getElementById:el,createElement:node,querySelector:()=>el('cover'),addEventListener:(name,fn)=>events.set(name,fn),dispatchEvent(){}},
    location:{get href(){return url.href;},replace:next=>redirects.push(String(next))},
    history:{state:null,replaceState(_state,_title,next){url=new URL(next,url);}},
    window:{matchMedia:()=>({matches:false}),foobowAccount:account},
    state:{language,settings:{}},I18N:{locales},normalizeLocale:value=>value,
    dictionary:()=>({profileCopy:'Guest',playSong:'Play',pauseSong:'Pause'}),
    saveState(){writes++;try{localStorage.setItem('foobow.prototype.state.v1',JSON.stringify(context.state));}catch{}},
    renderAll(){context.subject.render();},keepsakes:{render(){visits++;}}
  });
  vm.runInContext(await read('appearance.js'),context);
  vm.runInContext(await read('app/device.js'),context);
  vm.runInContext((await read('app/profile.js')).replace('const t = key','globalThis.copy = words; const t = key')+';globalThis.subject=profile;',context);
  context.subject.render();
  const click=async id=>el(id).onclick({currentTarget:el(id)});
  const pick=(id,value)=>{const input=el(id).querySelectorAll('input').find(input=>input.value===value);input.focus();el(id).onchange({target:input});return input;};
  return {context,el,events,saved,session,removals,redirects,sent,account,click,pick,get active(){return active;},get writes(){return writes;},get signouts(){return signouts;},get visits(){return visits;}};
}

test('every Profile word exists in six languages and French punctuation stays attached',async()=>{
  const {context}=await page();
  for(const [key,values] of Object.entries(context.copy)) {
    assert.equal(values.length,6,key);
    for(const value of values) assert.ok(typeof value==='string' && value.trim(),key);
    assert.doesNotMatch(values[2],/ [?!:;]/,key);
  }
});

test('radio choices apply once, persist and keep their nodes and focus across language/theme redraws',async()=>{
  const p=await page();
  const controls=p.el('profileTheme').querySelectorAll('input');
  const dark=p.pick('profileTheme','dark');
  assert.equal(p.context.state.theme,'dark');assert.equal(p.writes,1);assert.equal(p.active,dark);
  const large=p.pick('readingSize','large');
  assert.equal(p.context.state.settings.seniorMode,true);assert.equal(p.writes,2);assert.equal(p.active,large);
  p.pick('profileCollection','garden-v1');p.pick('soundtrack','moon-v1');
  const choice=JSON.parse(p.saved.get('foobow.appearance.v1'));
  assert.equal(choice.mode,'dark');assert.equal(choice.collection,'garden-v1');assert.equal(choice.score,'moon-v1');
  const active=p.active;
  for(const language of locales) {p.context.state.language=language;p.context.subject.render();assert.equal(p.active,active);assert.deepEqual(p.el('profileTheme').querySelectorAll('input'),controls);}
  const restored=await page({saved:p.saved});
  assert.equal(restored.el('profileTheme').querySelectorAll('input').find(input=>input.checked).value,'dark');
  assert.equal(restored.el('profileCollection').querySelectorAll('input').find(input=>input.checked).value,'garden-v1');
  assert.equal(restored.el('soundtrack').querySelectorAll('input').find(input=>input.checked).value,'moon-v1');
  restored.context.state.settings=JSON.parse(p.saved.get('foobow.prototype.state.v1')).settings;
  restored.context.subject.render();
  assert.equal(restored.el('readingSize').querySelectorAll('input').find(input=>input.checked).value,'large');
});

test('activity dates use the chosen language in all six locales',async()=>{
  const source=(await read('app/app.js')).match(/^function renderProfileActivity\([^]*?^}/m)[0];
  const date=new Date('2026-12-22T12:00:00Z');
  for(const language of locales) {
    const list={children:[],replaceChildren(){this.children=[];},append(child){this.children.push(child);}};
    const context=vm.createContext({state:{language,activity:[{kind:'deed',at:date.toISOString()}]},normalizeLocale:value=>value,
      dictionary:()=>({actDeed:'A deed'}),document:{getElementById:()=>list,
        createElement:()=>({children:[],setAttribute(){},append(...children){this.children.push(...children);}})}});
    vm.runInContext(source+';renderProfileActivity();',context);
    assert.equal(list.children[0].children[2].textContent,new Intl.DateTimeFormat(language,{dateStyle:'long'}).format(date),language);
  }
});

test('clear asks again, moving on cancels it, and clearing visits leaves other data alone',async()=>{
  const p=await page({saved:new Map([['foobow.visits.v1','[{}]'],['foobow_user_session','sample']])});
  await p.click('clearVisits');assert.deepEqual(p.removals,[]);
  for(const moved of ['pointerdown','focusin']) {
    p.events.get(moved)({target:p.el('clearVisits')});assert.equal(p.el('clearVisits').dataset.sure,'yes',moved+' on the button itself keeps the question');
    p.events.get(moved)({target:p.el('exportDataButton')});assert.equal(p.el('clearVisits').dataset.sure,undefined,moved+' elsewhere takes it back');
    if(moved==='pointerdown') {await p.click('clearVisits');assert.deepEqual(p.removals,[]);}
  }
  await p.click('clearVisits');assert.deepEqual(p.removals,[]);
  await p.click('clearVisits');assert.deepEqual(p.removals,['foobow.visits.v1']);
  assert.equal(p.visits,1);assert.equal(p.saved.get('foobow_user_session'),'sample');assert.equal(p.el('privacySaid').textContent,'Cleared.');
});

test('clear everything signs out, reloads in the chosen language and announces clearing once',async()=>{
  const p=await page({language:'fr',saved:new Map([['foobow.admin.session','untouched']])});
  await p.click('deleteDataButton');assert.equal(p.signouts,0);assert.equal(p.redirects.length,0);
  await p.click('deleteDataButton');assert.equal(p.signouts,1);assert.equal(p.saved.get('foobow.admin.session'),'untouched');
  assert.equal(new URL(p.redirects[0]).searchParams.get('lang'),'fr');
  const restarted=await page({language:'fr',session:p.session});
  assert.equal(restarted.el('privacySaid').textContent,'Effacé.');
  assert.equal((await page({session:p.session})).el('privacySaid').textContent,'');
});

test('storage refusal leaves controls usable and failed copy/clearing explain the failure',async()=>{
  const p=await page({blocked:true,sessionBlocked:true});
  p.pick('profileTheme','dark');p.pick('readingSize','large');
  assert.equal(p.context.state.theme,'dark');assert.equal(p.context.state.settings.seniorMode,true);
  p.el('exportDataButton').onclick();assert.match(p.el('privacySaid').textContent,/could not/);
  await p.click('clearVisits');await p.click('clearVisits');assert.match(p.el('privacySaid').textContent,/could not/);
  assert.equal(p.redirects.length,0);
});

test('refused session storage still reloads after clearing and reports success just once',async()=>{
  const p=await page({sessionBlocked:true,language:'ja'});
  await p.click('deleteDataButton');await p.click('deleteDataButton');
  assert.equal(p.redirects.length,1);
  assert.equal(new URL(p.redirects[0]).searchParams.get('lang'),'ja');
  const restarted=await page({sessionBlocked:true,language:'ja',address:p.redirects[0]});
  assert.equal(restarted.el('privacySaid').textContent,'消しました。');
  const again=await page({sessionBlocked:true,address:restarted.context.location.href});
  assert.equal(again.el('privacySaid').textContent,'');
});

test('signed in, the album is in two places: the page says so, and clearing it means both',async()=>{
  const p=await page({saved:new Map([['foobow.visits.v1','[{}]']])});assert.equal(p.el('clearVisits').textContent,'Clear visits from this device');assert.match(p.el('privacyLine').textContent,/stay on this device/);
  p.account.signedIn=true;p.context.subject.render();assert.equal(p.el('clearVisits').textContent,'Clear visits here and in your account');assert.match(p.el('privacyLine').textContent,/also kept in your account/);
  await p.click('clearVisits');assert.match(p.el('clearVisits').textContent,/both places/);assert.deepEqual(p.sent,[]);await p.click('clearVisits');assert.deepEqual(p.sent,['changed'],'the account hears of it');assert.deepEqual(p.removals,['foobow.visits.v1']);
});

test('nothing is cleared when signing out fails: the person is told',async()=>{
  const p=await page({saved:new Map([['foobow.visits.v1','[{}]']])});p.account.leave=async()=>{throw Error('away');};await p.click('deleteDataButton');await p.click('deleteDataButton');
  assert.deepEqual(p.removals,[]);assert.equal(p.redirects.length,0);assert.match(p.el('privacySaid').textContent,/could not/);
});

test('reduced motion has no transitions at all: Safari holds the old look until even a tiny one ends',async()=>{
  const css=await read('app/styles.css'), block=css.match(/prefers-reduced-motion: reduce\) \{\s*\*,[^}]*\}/)[0];
  assert.match(block,/transition: none !important/);assert.doesNotMatch(block,/transition-duration/);
});

test('Profile styles live in profile.css and the approved scripts and fonts load in order',async()=>{
  const pattern=/#(?:lakeAlbum|visits|albumTitle|albumPrivacy|albumStatus|albumChants|preferences|readingSize|accountCard\w*|profileAvatar)\b|\.(?:album-index|album-cover|account-[\w-]+|auth-status-[\w-]+|auth-sync-[\w-]+|sso-[\w-]+|activity-[\w-]+|profile-head|avatar|settings-panel|privacy-actions)\b/;
  for(const file of (await readdir(new URL('../prototype/app/',import.meta.url))).filter(file=>file.endsWith('.css') && file!=='profile.css')) assert.doesNotMatch((await read('app/'+file)).replace(/\/\*[^]*?\*\//g,''),pattern,file);
  assert.doesNotMatch((await read('app/frame/frame.css')).replace(/\/\*[^]*?\*\//g,''),pattern);
  const html=await read('app/index.html');
  const styles=[...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(styles.slice(-2),['profile.css','map.css']);
  assert.match(html,/appearance\.js"><\/script>\s*<script src="device\.js"><\/script>\s*<script src="keepsakes\.js"><\/script>\s*<script src="profile\.js"><\/script>\s*<script src="stories\.js"/);
  assert.doesNotMatch(html,/id="setting(?:PrivateJournal|DonationReceipts)"/);
  for(const font of ['keep-han.woff2','keep-kana.woff2']) assert.ok((await readFile(new URL('../prototype/app/frame/fonts/'+font,import.meta.url))).length>0);
  const large=await read('app/large-text.css');
  assert.match(large,/html:has\(body\.senior-mode\)\s*\{\s*font-size:\s*119%/);
  assert.doesNotMatch(large,/--surface/);
});
