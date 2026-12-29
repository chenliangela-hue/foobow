import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import vm from 'node:vm';

const root = new URL('../prototype/', import.meta.url);
async function scripts(path) {
  const url = new URL(path, root);
  const entries = await readdir(url, {withFileTypes:true});
  return (await Promise.all(entries.filter(e => !['node_modules','vendor','dist'].includes(e.name)).map(async entry => {
    const file = path + entry.name;
    if (entry.isDirectory()) return scripts(file + '/');
    return /\.(?:m?js|html)$/.test(file) ? [[file, await readFile(new URL(file, root), 'utf8')]] : [];
  }))).flat();
}
async function device() {
  const saved = new Map(), removed = [];
  const localStorage = {getItem:key => saved.get(key) ?? null, removeItem(key) {removed.push(key); saved.delete(key);}};
  const context = vm.createContext({localStorage});
  vm.runInContext(await readFile(new URL('app/device.js',root),'utf8') + ';globalThis.device=onDevice;',context);
  return {subject:context.device, saved, removed};
}

test('one visitor inventory covers every localStorage key, excluding CDN configuration and admin', async () => {
  const files = (await Promise.all(['app/','play/','sanctuary/'].map(scripts))).flat();
  for (const file of ['appearance.js','landing.js']) files.push([file,await readFile(new URL(file,root),'utf8')]);
  const found = new Set();
  for (const [file,source] of files) {
    // device.js consumes the inventory itself; discover independent consumers here.
    if (file === 'app/device.js') continue;
    for (const call of source.matchAll(/localStorage\s*\.\s*(?:getItem|setItem|removeItem)\s*\(\s*(?:(["'])([^"']+)\1|([\w$]+))/g)) {
      if (call[2]) found.add(call[2]);
      else {
        const definitions = [...source.matchAll(new RegExp('\\b'+call[3]+'\\s*=\\s*(["\x27])([^"\x27]+)\\1','g'))];
        assert.ok(definitions.length, `Unresolved storage key ${call[3]} in ${file}`);
        for (const definition of definitions) found.add(definition[2]);
      }
    }
  }
  found.delete('foobow_cdn_url');
  const {subject} = await device();
  assert.deepEqual([...subject.keys].sort(), [...found].sort());
  assert.equal(new Set(subject.keys).size,subject.keys.length);
  assert.ok(subject.keys.every(key => !key.startsWith('foobow.admin')));
});

test('saved copy includes visitor records and choices, never sign-in or unrelated browser data', async () => {
  const {subject,saved} = await device();
  subject.keys.forEach(key => saved.set(key,JSON.stringify({key})));
  saved.set('foobow.region','cn');
  saved.set('foobow.admin.session','private');
  saved.set('foobow_cdn_url','configuration');
  saved.set('another-app','unrelated');
  const copy = JSON.parse(JSON.stringify(subject.copy()));
  assert.equal(copy.app,'foobow');
  assert.ok(Number.isFinite(Date.parse(copy.savedAt)));
  assert.deepEqual(Object.keys(copy.kept).sort(),[...subject.keys].filter(key => !['foobow.account.v1','foobow_user_session'].includes(key)).sort());
  assert.equal(copy.kept['foobow.region'],'cn');
  assert.deepEqual(copy.kept['foobow.visits.v1'],{key:'foobow.visits.v1'});
});

test('clear visits removes exactly one key; clear everything removes precisely the inventory', async () => {
  const {subject,saved,removed} = await device();
  subject.keys.forEach(key => saved.set(key,'[]'));
  for (const key of ['foobow.admin.session','foobow.admin.settings','foobow_cdn_url','another-app']) saved.set(key,'untouched');
  subject.clear('visits');
  assert.deepEqual(removed,['foobow.visits.v1']);
  assert.equal(subject.has('visits'),false);
  assert.equal(subject.has('choices'),true);
  removed.length=0;
  subject.clear();
  assert.deepEqual([...removed].sort(),[...subject.keys].sort());
  assert.deepEqual([...saved.keys()].sort(),['foobow.admin.session','foobow.admin.settings','foobow_cdn_url','another-app'].sort());
});
