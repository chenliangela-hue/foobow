// The letter from the clouds inside the site: its page under Community, the way in, the ways back, the album, the card and what a link may hold.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import vm from 'node:vm';
import * as words from '../prototype/app/frame/words.mjs';
import * as route from '../prototype/app/frame/route.mjs';
import * as site from '../prototype/app/frame/site.mjs';
import { submenu, contentsMarkup } from '../prototype/app/frame/frame.mjs';
import { LETTERS, keepsake, linkFor, createVisit } from '../prototype/play/letter/src/visit.mjs';
import { COPY } from '../prototype/play/letter/src/copy.mjs';

const read = path => readFile(new URL('../prototype/' + path, import.meta.url), 'utf8');
const [albumSource, appSource, storySource, main] = await Promise.all(['app/keepsakes.js','app/app.js','app/stories.js','play/letter/src/main.mjs'].map(read));
const declaration = name => { const match = appSource.match(new RegExp(`^function ${name}\\([^]*?^}`, 'm')); assert.ok(match, name + ' exists'); return match[0]; };
const addresses = [...appSource.matchAll(/^function (\w+Address)\(/gm)].map(m => m[1]);
const HOME = '/app/?view=community&page=send';
const sent = date => ({ place:'cloud-tower', activity:'send-a-blessing', version:1, date });
const koi = date => ({ place:'lake', activity:'release-fish', fish:'kohaku', version:1, date });

function element(tagName = 'div') {
  return { tagName, children:[], dataset:{}, hidden:false, textContent:'', parts:{},
    get childElementCount(){ return this.children.length; }, get lastElementChild(){ return this.children.at(-1); },
    append(...nodes){ this.children.push(...nodes); }, replaceChildren(){ this.children=[]; }, getAttribute(k){ return this[k]; },
    querySelector(s){ return this.parts[s] ||= element(s); }, querySelectorAll(){ return this.children.map(li => li.children[0]).filter(a => a?.dataset.story); },
    getClientRects(){ return [1]; }, closest(){ return null; }, focus(){} };
}
function app(rows, language = 'en', protocol = 'https:') {
  let stored = JSON.stringify(rows), writes = 0;
  const nodes = new Map(), assigned = [], cards = [], byId = id => { if (!nodes.has(id)) nodes.set(id, element()); return nodes.get(id); };
  const context = vm.createContext({ URLSearchParams, Intl, state:{language}, normalizeLocale:v=>v, I18N:{locales:['en','zh-Hans','fr','es','th','ja']}, window:{scrollTo(){}}, Image:function(){ return element('img'); },
    location:{protocol,assign:address=>assigned.push(address)},
    localStorage:{getItem:()=>stored,setItem(key,value){assert.equal(key,'foobow.visits.v1');stored=value;writes++;},removeItem(){stored=null;writes++;}},
    document:{getElementById:byId,createElement:element,querySelector:()=>null}, openCard:(...args)=>cards.push(args),navigateTo(){},showWaters(){},waterMap:{visit(){}} });
  for (const name of addresses) vm.runInContext(declaration(name),context);
  vm.runInContext(albumSource.replace('import("./postcard.mjs")','Promise.resolve({openCard})')+';globalThis.album=keepsakes;',context);
  vm.runInContext(storySource+';globalThis.stories=stories;',context);
  return {context,byId,assigned,cards,get rows(){return JSON.parse(stored ?? '[]');},get raw(){return stored;},get writes(){return writes;}};
}
const buttons = row => row.children[1].children;
const names = ['送个祝福','Send a blessing','Envoyer un mot','Enviar unas palabras','ส่งคำอวยพร','言葉を贈る'];
const imagined = [/想象/,/imagined/,/imaginée/,/imaginad[oa]/,/จินตนาการ/,/想像/];

test('it is the second page of Community; the pages that need an account still wait',()=>{
  const community=site.destination('community');
  assert.deepEqual(site.shown(community.pages).map(p=>p.id),['stories','send','together']);
  assert.deepEqual(community.pages.filter(p=>p.status==='waiting').map(p=>p.id),['cards','standings']);
  assert.equal(route.parse('?view=community').page,'stories','the old address still opens the stories');
  const r=route.parse(new URL(HOME,'https://example.test').search);
  assert.deepEqual([r.view,r.page,route.address(r)],['community','send','?view=community&page=send']);
});

for (const [i,language] of words.LOCALES.entries()) {
  test(`its page under Community invites and leads in, in ${language}`,()=>{
    const f=app([],language),{stories,letterAddress}=f.context;
    stories.render(language,null,true,{address:letterAddress()});
    assert.equal(f.byId('letterDoor').hidden,false);assert.equal(f.byId('talesShelf').hidden,true);assert.equal(f.byId('storyPage').hidden,true);
    assert.equal(f.byId('letterTitle').textContent,COPY[language].title);
    assert.match(f.byId('letterIntro').textContent,imagined[i]);assert.ok(f.byId('letterNote').textContent);
    const way=f.byId('letterWay'),url=new URL(way.href,'https://example.test');
    assert.equal(way.querySelector('span').textContent,COPY[language].enter);assert.equal(way.hidden,false);
    assert.equal(url.pathname,'/play/letter/');assert.deepEqual([...url.searchParams],[['lang',language],['from',HOME]]);
    stories.render(language,null,true,false);
    assert.equal(f.byId('letterDoor').hidden,true);assert.equal(f.byId('talesShelf').hidden,false);
    assert.match(submenu({view:'community',page:'send'},language),new RegExp(`page=send" aria-current="page">${names[i]}<`));
    const html=contentsMarkup(language,game=>game==='letter'?'/play/letter/?lang='+language:null);
    assert.ok(html.includes(`<a href="/play/letter/?lang=${language}">${names[i]}</a>`));
    assert.ok(!contentsMarkup(language,()=>null).includes(names[i]));
  });
  test(`the album shows the letter, leads back to it and makes its card in ${language}`,async()=>{
    const f=app([sent('2026-12-27'),koi('2026-12-27')],language);f.context.album.render();
    assert.equal(f.byId('albumStatus').textContent,'');
    const row=f.byId('visits').children[0],text=f.context.album.text;
    assert.equal(row.children[0].children[0].textContent,text('tower')+' · '+COPY[language].title);
    assert.ok(row.children[0].children[1].textContent.endsWith(' · '+text('clouds')));assert.match(text('clouds'),imagined[i]);
    buttons(row)[0].onclick();
    const url=new URL(f.assigned[0],'https://example.test');
    assert.equal(url.pathname,'/play/letter/');assert.deepEqual([...url.searchParams],[['lang',language],['from','/app/?view=profile']]);
    buttons(row)[1].onclick({currentTarget:buttons(row)[1]});await Promise.resolve();
    assert.deepEqual(f.cards[0],[language,text('tower')+' · '+text('clouds'),'send-a-blessing']);
  });
}

test('which letter was sent is not written down: a record that says more is refused, and nothing is lost',()=>{
  const good=sent('2026-12-27'),{date,...bare}=good;
  for (const bad of [bare,{...good,letter:'lamp'},{...good,to:'a friend'},{...good,date:'2026-13-27'},{...good,place:'lake'},{...good,version:2}]) {
    const f=app([koi('2026-12-22'),bad]),before=f.raw;
    f.context.album.offer();f.byId('keepVisit').onclick();f.context.album.render();
    assert.equal(f.writes,0);assert.equal(f.raw,before);assert.equal(f.byId('albumStatus').textContent,f.context.album.text('failed'));
  }
});

test('what the visit really saves is accepted by the album, once a day, and can be removed alone',()=>{
  const save=main.match(/^function keep\(\) \{([^\n]+)\}$/m)[1],f=app([koi('2026-12-22')]);
  Object.assign(f.context,{SAVE:'foobow.visits.v1',kept:false,told:'',present(){},keepsake:()=>keepsake(new Date(2026,11,27))});
  for (let twice=0;twice<2;twice++) vm.runInContext(`(() => {${save}\n})()`,f.context);
  assert.deepEqual(f.rows,[koi('2026-12-22'),sent('2026-12-27')]);assert.equal(f.context.told,'');
  f.context.album.render();assert.equal(f.byId('albumStatus').textContent,'');
  buttons(f.byId('visits').children[1])[2].onclick();assert.deepEqual(f.rows,[koi('2026-12-22')]);
});

test('a link says which letter and nothing else, wherever the sender came from',()=>{
  for (const id of LETTERS) {
    const url=new URL(linkFor(id,'https://foobow.com/play/letter/index.html?lang=th&from=%2Fapp%2F%3Fview%3Dprofile&letter=far#x'));
    assert.equal(url.pathname,'/play/letter/');assert.deepEqual([...url.searchParams],[['letter',id]]);assert.equal(url.hash,'');
    assert.equal(createVisit({letter:id}).mode,'read');
  }
  assert.doesNotMatch(main,/fetch\(|sendBeacon|XMLHttpRequest|WebSocket/,'the page itself sends nothing');
});

test('the page does not promise what only the web host could keep',()=>{
  // The host sees that a page was opened, as for every page. So nothing here says that nobody can know.
  for (const language of words.LOCALES) assert.doesNotMatch(COPY[language].goneNote,/记录|記録|record|trace|registro|บันทึก/i,language);
});

test('the preview under a link is the same for every letter and names nobody',async()=>{
  const html=await read('play/letter/index.html'),meta=name=>html.match(new RegExp(`property="og:${name}" content="([^"]+)"`))?.[1];
  assert.ok(meta('title')&&meta('description'));assert.equal(meta('image'),'https://foobow.com/play/letter/assets/preview.jpg');
  assert.ok((await stat(new URL('../prototype/play/letter/assets/preview.jpg',import.meta.url))).size<3e5);
  assert.match(html,/name="referrer" content="no-referrer"/);
});

test('its pictures exist, opened as a file nothing points at it, and the working page is not published',async()=>{
  const card=(await read('app/postcard.mjs')).match(/"send-a-blessing":"\.\.\/(play\/[^"]+\.webp)"/)[1];
  for (const path of [card,...['arrive','ready','shore','night','landed','read'].map(n=>`play/letter/assets/still-${n}.webp`)]) assert.ok((await stat(new URL('../prototype/'+path,import.meta.url))).size>1e4,path);
  const f=app([sent('2026-12-27')],'en','file:');assert.equal(f.context.letterAddress(),null);
  f.context.stories.render('en',null,true,{address:f.context.letterAddress()});assert.equal(f.byId('letterWay').hidden,true);
  f.context.album.render();assert.equal(buttons(f.byId('visits').children[0])[0].hidden,true);
  await assert.rejects(stat(new URL('../prototype/play/letter/look.html',import.meta.url)));
});
