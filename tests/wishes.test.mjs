import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import vm from 'node:vm';
import {destination, shown} from '../prototype/app/frame/site.mjs';
import {LOCALES, name} from '../prototype/app/frame/words.mjs';

const read = file => readFile(new URL('../prototype/app/'+file, import.meta.url),'utf8');

async function desk(random = 0) {
  const nodes = new Map(), events = new Map();
  const node = key => {
    if (!nodes.has(key)) {
      const classes = new Set();
      nodes.set(key, {textContent:'', value:'', hidden:false, dataset:{}, offsetWidth:440,
        classList:{
          toggle(value, on) { if (on) classes.add(value); else classes.delete(value); },
          remove(value) { classes.delete(value); },
          contains(value) { return classes.has(value); }
        },
        focus() { this.focused = true; }
      });
    }
    return nodes.get(key);
  };
  const forbidden = () => { throw new Error('Private wishes must not use storage, addresses or transport'); };
  const window = {addEventListener:(event, action) => events.set(event,action)};
  const sandbox = {document:{getElementById:() => ({querySelector:node})}, window, Intl,
    I18N:{locales:LOCALES}, Math:Object.assign(Object.create(Math),{random:() => random}),
    Date:class extends Date { constructor(...args) { super(...(args.length ? args : [2026,1,17,12])); } },
    fetch:forbidden, XMLHttpRequest:forbidden, WebSocket:forbidden, navigator:{sendBeacon:forbidden}
  };
  for (const visit of ['woodfish','incense','breath','pebbles','wheel','lantern']) sandbox[visit+'Address'] = () => '/play/'+visit+'/';
  for (const target of [sandbox,window]) for (const key of ['localStorage','sessionStorage','location','history']) {
    Object.defineProperty(target,key,{get:forbidden});
  }
  const context = vm.createContext(sandbox);
  // Inspect the existing private copy without changing the production API.
  const source = (await read('wishes.js')).replace('const lots =','globalThis.wishCopy = copy; const lots =');
  vm.runInContext(source+'; globalThis.wishes = createWishes();',context);
  context.wishes.render('en');
  return {node, events, wishes:context.wishes, copy:context.wishCopy, lunarDay:context.lunarDay};
}

test('all eight wish topic names match the frame in six languages with identical copy keys', async () => {
  const {copy} = await desk();
  assert.deepEqual(Object.keys(copy).sort(),[...LOCALES].sort());
  const keys = value => Object.entries(value).flatMap(([key,entry]) =>
    entry && typeof entry === 'object' && !Array.isArray(entry) ? keys(entry).map(child => key+'.'+child) : [key]).sort();
  const pages = shown(destination('wishes').pages).filter(page => page.kind === 'practice');
  assert.equal(pages.length,8);
  for (const locale of LOCALES) {
    assert.deepEqual(keys(copy[locale]),keys(copy.en),locale);
    assert.equal(copy[locale].topics.length,8,locale);
    assert.equal(copy[locale].prompts.length,10,locale);
    for (const page of pages) assert.equal(copy[locale].topics[page.topic],name(page.id,locale),locale+' '+page.id);
  }
});

const lunarCases = [
  [2026,1,17, ['农历正月初一','Lunar calendar: month 1, day 1','Calendrier lunaire\u00a0: 1er mois, jour 1','Calendario lunar: mes 1, día 1','ปฏิทินจันทรคติ เดือน 1 วันที่ 1','旧暦一月一日']],
  [2026,8,25, ['农历八月十五','Lunar calendar: month 8, day 15','Calendrier lunaire\u00a0: 8e mois, jour 15','Calendario lunar: mes 8, día 15','ปฏิทินจันทรคติ เดือน 8 วันที่ 15','旧暦八月十五日']],
  [2025,6,25, ['农历闰六月初一','Lunar calendar: leap month 6, day 1','Calendrier lunaire\u00a0: 6e mois bis, jour 1','Calendario lunar: mes 6 bis, día 1','ปฏิทินจันทรคติ เดือน 6 (อธิกมาส) วันที่ 1','旧暦閏六月一日']],
  [2026,1,16, ['农历腊月廿九','Lunar calendar: month 12, day 29','Calendrier lunaire\u00a0: 12e mois, jour 29','Calendario lunar: mes 12, día 29','ปฏิทินจันทรคติ เดือน 12 วันที่ 29','旧暦十二月二十九日']]
];
for (const [year,month,day,expected] of lunarCases) test(`lunarDay writes ${year}-${month+1}-${day} in all six languages`,async () => {
  const {lunarDay} = await desk();
  LOCALES.forEach((locale,index) => assert.equal(lunarDay(new Date(year,month,day,12),locale),expected[index],locale));
});

test('French never lets a colon or question mark fall to the next line', async () => {
  const {copy,lunarDay} = await desk();
  for (const text of [...copy.fr.prompts,copy.fr.lamp.title,copy.fr.lamp.lit,lunarDay(new Date(2026,1,17,12),'fr')]) assert.doesNotMatch(text,/ [?!:;]/,text);
});

test('six draws cycle all three lots without consecutive repeats for every starting lot and language', async () => {
  for (const random of [0,.34,.99]) for (const locale of LOCALES) {
    const {node,wishes,copy} = await desk(random);
    wishes.render(locale);
    wishes.show(3);
    await new Promise(done => setTimeout(done)); // the tube has a page of its own (lot/page.mjs); its code is missing here
    const answers = [];
    for (let i=0;i<6;i++) {
      node('#reflect').onclick();
      answers.push(node('output').textContent);
      assert.equal(node('.wish-slip p').textContent,answers.at(-1));
    }
    assert.equal(new Set(answers.slice(0,3)).size,3);
    assert.equal(new Set(answers.slice(3)).size,3);
    assert.deepEqual([...new Set(answers)].sort(),[3,8,9].map(i => copy[locale].prompts[i]).sort());
    answers.slice(1).forEach((answer,i) => assert.notEqual(answer,answers[i]));
  }
});

test('only a Lunar calendar answer includes a date; blessing lights a lamp and seven topics show slips', async () => {
  for (const locale of LOCALES) {
    const {node,wishes,copy,lunarDay} = await desk();
    wishes.render(locale);
    for (const {topic} of shown(destination('wishes').pages).filter(page => page.kind === 'practice')) {
      wishes.show(topic);
      // The lunar calendar, the lots, the dreams, the eight characters, the baby names and the symbols have pages of their own. Here their code is missing, and the slip takes their place.
      if ([2,3,4,5,6,7].includes(topic)) await new Promise(done => setTimeout(done));
      assert.equal(node('output').textContent,'');
      assert.equal(node('.wish-slip p').textContent,'');
      assert.equal(node('.wish-room').dataset.scene,topic === 0 ? 'lamp' : 'slip');
      assert.equal(node('.wish-room').classList.contains('lit'),false);
      node('#reflect').onclick();
      assert.equal(node('.wish-room').classList.contains('lit'),true);
      const date = lunarDay(new Date(2026,1,17,12),locale);
      assert.equal(node('output').textContent.includes(date),topic === 2);
      assert.equal(node('.wish-slip p').textContent.includes(date),topic === 2);
      if (topic === 2) {
        assert.equal(node('output').textContent,date+' · '+copy[locale].prompts[2]);
        assert.equal(node('.wish-slip p').textContent,date+'\n'+copy[locale].prompts[2]);
      }
      wishes.clear();
      assert.equal(node('output').textContent,'');
      assert.equal(node('.wish-slip p').textContent,'');
    }
  }
});

test('Clear follows input immediately, and private writing works without storage or transport', async () => {
  const {node,wishes,events} = await desk();
  assert.equal(node('#clearWish').hidden,true);
  node('textarea').value = 'private words';
  node('textarea').oninput();
  assert.equal(node('#clearWish').hidden,false);
  node('#reflect').onclick();
  for (const locale of LOCALES) {
    wishes.render(locale);
    wishes.render(locale); // Same-locale redraw, as when appearance changes.
    wishes.show(0);
    assert.equal(node('textarea').value,'private words');
    assert.notEqual(node('output').textContent,'');
  }
  node('#clearWish').onclick();
  assert.equal(node('textarea').value,'');
  assert.equal(node('textarea').focused,true);
  assert.equal(node('output').textContent,'');
  assert.equal(node('#clearWish').hidden,true);
  node('textarea').value = 'another thought';
  node('textarea').oninput();
  node('textarea').value = '';
  node('textarea').oninput();
  assert.equal(node('#clearWish').hidden,true);
  node('#reflect').onclick();
  assert.equal(node('#clearWish').hidden,false);
  wishes.show(1);
  assert.equal(node('textarea').value,'');
  assert.equal(node('output').textContent,'');
  node('textarea').value = 'leave no draft';
  node('#reflect').onclick();
  events.get('pagehide')();
  assert.equal(node('textarea').value,'');
  assert.equal(node('output').textContent,'');
  assert.equal(node('#clearWish').hidden,true);
});

test('wish selectors live only in wishes.css and it loads between the frame and the final map stylesheet', async () => {
  const pattern = /#(?:screen-wishes|wishes-title|wish\w*|privateWish|clearWish|reflect)\b|\.wish-(?!btn\b)[\w-]+/;
  const files = (await readdir(new URL('../prototype/app/',import.meta.url))).filter(file => file.endsWith('.css') && file !== 'wishes.css');
  for (const file of [...files,'frame/frame.css']) {
    const css = (await read(file)).replace(/\/\*[^]*?\*\//g,'');
    assert.doesNotMatch(css,pattern,file);
  }
  const html = await read('index.html');
  const styles = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(match => match[1]);
  assert.equal(styles.filter(file => file === 'wishes.css').length,1);
  assert.ok(styles.indexOf('frame/frame.css') < styles.indexOf('wishes.css'));
  assert.equal(styles.at(-1),'map.css');
  assert.ok(styles.indexOf('wishes.css') < styles.indexOf('map.css'));
  const wishes = html.match(/<section class="screen" id="screen-wishes"[^]*?<\/section>/)[0];
  assert.match(wishes,/<button\b[^>]*id="wishCard"/);
  for (const file of ['wish-han.woff2','wish-kana.woff2']) assert.ok((await readFile(new URL('../prototype/app/frame/fonts/'+file,import.meta.url))).length > 0);
});

test('the three kinds of lamp show only for a blessing, never on the way into a visit', async () => {
  const {node,wishes} = await desk();
  assert.equal(node('#lampKinds').hidden,false);
  for (const page of ['muyu','incense','breath','pebbles','wheel','lantern',1]) {
    wishes.show(page);
    assert.equal(node('#lampKinds').hidden,true,String(page));
    wishes.show(0);
    assert.equal(node('#lampKinds').hidden,false);
  }
});
