import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import vm from 'node:vm';
import {destination,child} from '../prototype/app/frame/site.mjs';
import {LOCALES} from '../prototype/app/frame/words.mjs';
import {parse,address} from '../prototype/app/frame/route.mjs';
const read=file=>readFile(new URL('../prototype/app/'+file,import.meta.url),'utf8');
const source=await read('stories.js');
const wallIds=['community-title', 'kindnessMosaic', 'kindnessMosaicKicker', 'kindnessMosaicTitle', 'kindnessMosaicBadge', 'kindnessMosaicIntro', 'kindnessMosaicPrivacy', 'mosaicCategoryList', 'mosaicTileField', 'mosaicDetailIcon', 'mosaicDetailCount', 'mosaicDetailTitle', 'mosaicDetailCopy', 'blessingForm', 'blessingInput', 'feed-title', 'feedPreviewNote', 'postKindRow', 'postTagRow', 'postDeedLabel', 'postDeedSelect', 'postBody', 'postSubmit', 'feedFilterRow', 'feedList', 'blessingList'];

function shelf() {
  let focused=null, scrolls=0;
  class Node {
    constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.hidden=false;this.textContent='';}
    append(...items){this.children.push(...items);}
    get lastElementChild(){return this.children.at(-1);}
    getAttribute(key){return this[key] || null;}
    querySelectorAll(selector){return this.children.flatMap(n=>[...(selector==='[data-story]' && n.dataset.story?[n]:[]),...n.querySelectorAll(selector)]);}
    querySelector(selector){return this.querySelectorAll('[data-story]').find(n=>selector===`[data-story="${n.dataset.story}"]`) || this.children.find(n=>n.tagName.toLowerCase()===selector);}
    focus(){focused=this;}
  }
  const nodes=new Map(), el=id=>{if(!nodes.has(id))nodes.set(id,new Node());return nodes.get(id);};
  for(const [id,tags] of [['kindnessWall',['summary']],['storyPage',['img']],['storyBack',['span']],['storyNext',['small','span']]]) el(id).append(...tags.map(tag=>new Node(tag)));
  const context={document:{getElementById:el,createElement:tag=>new Node(tag)},Image:class extends Node {constructor(){super('img');}},
    I18N:{locales:LOCALES},keepsakes:{text:()=> 'Greeting card'},window:{scrollTo(){scrolls++;}}};
  const denied=()=>{throw new Error('Storage denied');};
  for(const object of [context,context.window]) for(const key of ['localStorage','sessionStorage']) Object.defineProperty(object,key,{get:denied});
  vm.runInNewContext(source+';globalThis.subject=stories;',context);
  return {stories:context.subject,el,get focused(){return focused;},get scrolls(){return scrolls;}};
}

test('three public story ids equal the Community items in the site list',()=>{
  const f=shelf();f.stories.render('en');
  const links=f.el('storyShelf').querySelectorAll('[data-story]');
  assert.deepEqual(links.map(n=>n.dataset.story),['bench','bowls','stone']);
  assert.deepEqual(links.map(n=>n.dataset.story),child(destination('community'),'stories').items);
  for(const link of links){
    assert.equal(link.tagName,'A');
    assert.equal(link.dataset.frameGo,'');
    assert.equal(parse(link.href).item,link.dataset.story);
  }
});

test('every story and label exists in all six languages without storage',()=>{
  const f=shelf();
  for(const locale of LOCALES){
    f.stories.render(locale,null,true);
    for(const id of ['storiesTitle','storySource','storyGreeting']) assert.ok(f.el(id).textContent,locale+' '+id);
    assert.ok(f.el('kindnessWall').querySelector('summary').textContent,locale);
    for(const link of f.el('storyShelf').querySelectorAll('[data-story]')){
      const id=link.dataset.story;
      assert.ok(link.lastElementChild.textContent,locale+' '+id);
      f.stories.render(locale,id,true);
      assert.equal(f.el('storyTitle').textContent,f.stories.headline(locale,id));
      assert.ok(f.el('storyBody').textContent.length>40,locale+' '+id);
      assert.ok(f.el('storyBack').querySelector('span').textContent,locale);
      assert.ok(f.el('storyNext').querySelector('small').textContent,locale);
      assert.equal(f.el('storyNext').querySelector('span').textContent,f.stories.headline(locale,parse(f.el('storyNext').href).item));
      if(locale==='fr') for(const text of [f.el('storyTitle').textContent,f.el('storyBody').textContent,f.el('storyBack').querySelector('span').textContent,f.el('storyNext').querySelector('small').textContent,f.el('storiesTitle').textContent,f.el('storySource').textContent,f.el('kindnessWall').querySelector('summary').textContent]) assert.doesNotMatch(text,/ [?!:;]/,text);
    }
  }
});

test('opening focuses the title, display changes stay put and Back focuses its picture link',()=>{
  const f=shelf();f.stories.render('en',null,true);
  for(const id of ['bench','bowls','stone']){
    f.stories.render('en',id,true);
    assert.equal(f.focused,f.el('storyTitle'));
    assert.equal(f.el('talesShelf').hidden,true);
    assert.equal(f.el('storyPage').hidden,false);
    const count=f.scrolls;
    f.el('storyNext').focus();
    f.stories.render('fr',id,true);f.stories.render('fr',id,true);
    assert.equal(f.focused,f.el('storyNext'));assert.equal(f.scrolls,count);
    f.stories.render('en',null,true);
    assert.equal(f.focused.dataset.story,id);
    assert.equal(f.el('storyPage').hidden,true);
  }
  f.el('storyGreeting').focus();f.stories.render('en',null,false);
  assert.equal(f.focused,f.el('storyGreeting'));
});

test('unknown public ids show the shelf and never enter the story renderer',()=>{
  const f=shelf(), r=parse('?view=community&page=stories&item=unknown');
  assert.equal(r.item,null);f.stories.render('en',r.item,true);
  assert.equal(f.el('storyPage').hidden,true);assert.equal(f.el('talesShelf').hidden,false);
  for(const item of ['bench','bowls','stone']) assert.equal(parse(address({...r,item,lang:'fr'})).item,item);
});

test('folded wall retains every old id exactly once and disappears under a story and the way to the letter',async()=>{
  const html=await read('index.html'), wall=html.match(/<details id="kindnessWall"[^]*?<\/details>/)?.[0];
  assert.ok(wall);assert.doesNotMatch(wall,/<details[^>]*\bopen\b/);
  for(const id of wallIds){
    assert.equal([...html.matchAll(new RegExp('\\bid="'+id+'"','g'))].length,1,id);
    assert.ok(wall.includes('id="'+id+'"'),id);
  }
  assert.match(html,/<section class="screen" id="screen-community" aria-labelledby="storiesTitle">/);
  assert.doesNotMatch(html,/id="(?:storyReader|closeStory)"/);
  assert.match(await read('community.css'),/#screen-community:has\(:is\(#storyPage, #letterDoor\):not\(\[hidden\]\)\) #kindnessWall\s*\{\s*display: none/);
});

test('story selectors have one stylesheet, before Profile and the final map stylesheet, with both fonts present',async()=>{
  const pattern=/\.journal\b|#(?:storyShelf|storyReader|closeStory|storiesTitle|storySource|storyGreeting|storyPage|storyTitle|storyBody|storyNext|storyBack|talesShelf)\b|\.tales?[-\w]*\b/;
  for(const file of [...(await readdir(new URL('../prototype/app/',import.meta.url))).filter(f=>f.endsWith('.css') && f!=='community.css'),'frame/frame.css']) assert.doesNotMatch((await read(file)).replace(/\/\*[^]*?\*\//g,''),pattern,file);
  const styles=[...(await read('index.html')).matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(styles.slice(-4),['community.css','large-text.css','profile.css','map.css']);
  assert.equal(styles.filter(s=>s==='community.css').length,1);
  for(const name of ['tale-han.woff2','tale-kana.woff2']) assert.ok((await readFile(new URL('../prototype/app/frame/fonts/'+name,import.meta.url))).length>0);
});
