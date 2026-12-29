// The lake of lamps inside the site: its page under Community, the way in, the ways back, the album and the card. (Who is counted: together.test.mjs and lake-api.test.mjs.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import vm from 'node:vm';
import * as words from '../prototype/app/frame/words.mjs';
import * as route from '../prototype/app/frame/route.mjs';
import * as site from '../prototype/app/frame/site.mjs';
import { submenu, contentsMarkup } from '../prototype/app/frame/frame.mjs';
import { keepsake } from '../prototype/play/together/src/visit.mjs';
import { COPY } from '../prototype/play/together/src/copy.mjs';

const read = path => readFile(new URL('../prototype/' + path, import.meta.url), 'utf8');
const [albumSource, appSource, storySource, main] = await Promise.all(['app/keepsakes.js','app/app.js','app/stories.js','play/together/src/main.mjs'].map(read));
const declaration = name => { const match = appSource.match(new RegExp(`^function ${name}\\([^]*?^}`, 'm')); assert.ok(match, name + ' exists'); return match[0]; };
const addresses = [...appSource.matchAll(/^function (\w+Address)\(/gm)].map(m => m[1]);
const HOME = '/app/?view=community&page=together';
const been = date => ({ place:'lake-of-lamps', activity:'practise-together', version:1, date });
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
const names = ['一起静心','Quiet together','Au calme ensemble','En calma juntos','สงบใจด้วยกัน','一緒に静かに'];
const imagined = [/想象/,/imagined/,/imaginaire/,/imaginario/,/จินตนาการ/,/想像/];

test('it is the third page of Community; the page that needs accounts still waits',()=>{
  const community=site.destination('community');
  assert.deepEqual(site.shown(community.pages).map(p=>p.id),['stories','send','together']);
  assert.deepEqual(community.pages.filter(p=>p.status==='waiting').map(p=>p.id),['cards','standings']);
  assert.equal(route.parse('?view=community').page,'stories','the old address still opens the stories');
  const r=route.parse(new URL(HOME,'https://example.test').search);
  assert.deepEqual([r.view,r.page,route.address(r)],['community','together','?view=community&page=together']);
});

for (const [i,language] of words.LOCALES.entries()) {
  test(`its page under Community invites and leads in, in ${language}`,()=>{
    const f=app([],language),{stories,letterAddress,togetherAddress}=f.context;
    stories.render(language,null,true,{to:'together',address:togetherAddress()});
    assert.equal(f.byId('letterDoor').dataset.to,'together');
    assert.equal(f.byId('letterDoor').hidden,false);assert.equal(f.byId('talesShelf').hidden,true);assert.equal(f.byId('storyPage').hidden,true);
    assert.equal(f.byId('letterTitle').textContent,COPY[language].title);
    assert.match(f.byId('letterIntro').textContent,imagined[i]);assert.ok(f.byId('letterNote').textContent);
    const way=f.byId('letterWay'),url=new URL(way.href,'https://example.test');
    assert.equal(way.querySelector('span').textContent,COPY[language].enter);assert.equal(way.hidden,false);
    assert.equal(url.pathname,'/play/together/');assert.deepEqual([...url.searchParams],[['lang',language],['from',HOME]]);
    stories.render(language,null,true,{to:'send',address:letterAddress()});
    assert.equal(f.byId('letterDoor').dataset.to,'send');assert.notEqual(f.byId('letterTitle').textContent,COPY[language].title);
    stories.render(language,null,true,false);
    assert.equal(f.byId('letterDoor').hidden,true);assert.equal(f.byId('talesShelf').hidden,false);
    assert.match(submenu({view:'community',page:'together'},language),new RegExp(`page=together" aria-current="page">${names[i]}<`));
    const html=contentsMarkup(language,game=>game==='together'?'/play/together/?lang='+language:null);
    assert.ok(html.includes(`<a href="/play/together/?lang=${language}">${names[i]}</a>`));
    assert.ok(!contentsMarkup(language,()=>null).includes(names[i]));
  });
  test(`the album shows the visit, leads back to it and makes its card in ${language}`,async()=>{
    const f=app([been('2026-12-27'),koi('2026-12-27')],language);f.context.album.render();
    assert.equal(f.byId('albumStatus').textContent,'');
    const row=f.byId('visits').children[0],text=f.context.album.text;
    assert.equal(row.children[0].children[0].textContent,text('steps')+' · '+COPY[language].title);
    assert.ok(row.children[0].children[1].textContent.endsWith(' · '+text('nightlake')));assert.match(text('nightlake'),imagined[i]);
    buttons(row)[0].onclick();
    const url=new URL(f.assigned[0],'https://example.test');
    assert.equal(url.pathname,'/play/together/');assert.deepEqual([...url.searchParams],[['lang',language],['from','/app/?view=profile']]);
    buttons(row)[1].onclick({currentTarget:buttons(row)[1]});await Promise.resolve();
    assert.deepEqual(f.cards[0],[language,text('steps')+' · '+text('nightlake'),'practise-together']);
  });
}

test('how many were there, or for how long, is not written down: a record that says more is refused, and nothing is lost',()=>{
  const good=been('2026-12-28'),{date,...bare}=good;
  for (const bad of [bare,{...good,others:12},{...good,lamp:'3b241101'},{...good,date:'2026-13-28'},{...good,place:'lake'},{...good,version:2}]) {
    const f=app([koi('2026-12-22'),bad]),before=f.raw;
    f.context.album.offer();f.byId('keepVisit').onclick();f.context.album.render();
    assert.equal(f.writes,0);assert.equal(f.raw,before);assert.equal(f.byId('albumStatus').textContent,f.context.album.text('failed'));
  }
});

test('what the visit really saves is accepted by the album and can be removed alone',()=>{
  const f=app([koi('2026-12-22'),keepsake(new Date(2026,11,28))]);assert.deepEqual(f.rows[1],been('2026-12-28'));
  f.context.album.render();assert.equal(f.byId('albumStatus').textContent,'');
  buttons(f.byId('visits').children[1])[2].onclick();assert.deepEqual(f.rows,[koi('2026-12-22')]);
});

test('no invented company: the site holds no example lake, and the still pictures are taken on an empty one',async()=>{
  for (const file of ['main','presence','act','copy']) assert.doesNotMatch(await read(`play/together/src/${file}.mjs`),/exampleLake|\.example\b|params\.get\('people'\)/,file);
  assert.match(main,/others = \(\) => people\.count\(\) \?\? 0/,'an unknown number shows nobody');
});

test('no database address or key is given to the page',async()=>{
  for (const file of ['play/together/index.html','play/together/src/main.mjs','play/together/src/presence.mjs']) assert.doesNotMatch(await read(file),/supabase|apikey|sb_publishable|eyJ/i,file);
});

test('its pictures exist, opened as a file nothing points at it, and the working page is not published',async()=>{
  const card=(await read('app/postcard.mjs')).match(/"practise-together":"\.\.\/(play\/[^"]+\.webp)"/)[1];
  for (const path of [card,'play/together/assets/preview.jpg',...['arrive','hold','lit','sail','together','low','shore'].map(n=>`play/together/assets/still-${n}.webp`)]) assert.ok((await stat(new URL('../prototype/'+path,import.meta.url))).size>1e4,path);
  const f=app([been('2026-12-28')],'en','file:');assert.equal(f.context.togetherAddress(),null);
  f.context.stories.render('en',null,true,{to:'together',address:f.context.togetherAddress()});assert.equal(f.byId('letterWay').hidden,true);
  await assert.rejects(stat(new URL('../prototype/play/together/look.html',import.meta.url)));
});
