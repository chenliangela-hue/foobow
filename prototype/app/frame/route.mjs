// Adapted from the approved site-structure sample. Public IDs only.
import { SITE, SETTINGS, destination, child, shown } from './site.mjs';

const OLD = { home: 'today', water: 'map', rituals: 'map', deeds: 'map', blessings: 'wishes' };
const OLD_DEEDS = { 'release-fish': ['lake', 'koi'], 'plant-tree': ['hill', 'tree'] };

export function parse(search = '') {
  const q = new URLSearchParams(search);
  const original = q.get('view');
  let view = original || 'today'; view = OLD[view] || view;
  if (original === 'deeds' && !OLD_DEEDS[q.get('deed')]) {
    return { view: 'deeds', page: child(child(destination('map'), q.get('place')), q.get('deed')) ? q.get('place') : null, item: q.get('deed') };
  }
  const dest = destination(view) || SITE[0], r = { view: dest.id, page: null, item: null };
  if (dest.id === 'map') {
    const old = OLD_DEEDS[q.get('deed')];
    const place = child(dest, old ? old[0] : q.get('place'));
    r.page = original === 'water' ? 'lake' : place?.id || null;
    r.setting = SETTINGS.includes(q.get('setting')) ? q.get('setting') : null;
    r.mode = original === 'rituals' ? 'village' : original === 'water' ? 'real' : ['list','real'].includes(q.get('layout')) ? q.get('layout') : 'painted';
    r.list = r.mode === 'list';
  } else if (dest.pages.length) {
    const page = child(dest, q.get('page')) || shown(dest.pages)[0];
    r.page = page.id; r.item = page.items?.includes(q.get('item')) ? q.get('item') : null;
  }
  return r;
}

export function address(r) {
  const q = new URLSearchParams();
  if (r.view && r.view !== 'today') q.set('view', r.view === 'map' && r.mode === 'village' ? 'rituals' : r.view);
  if (r.view === 'map') {
    if (SETTINGS.includes(r.setting)) q.set('setting', r.setting);
    if (r.page) q.set('place', r.page);
    if (r.item) q.set('deed', r.item);
    if (r.mode === 'real') q.set('layout', 'real');
    else if (r.mode === 'list' || (!r.mode && r.list)) q.set('layout', 'list');
  } else if (r.view === 'deeds') {
    if (r.page) q.set('place', r.page);
    if (r.item) q.set('deed', r.item);
  } else if (['wishes', 'profile', 'community'].includes(r.view)) {
    const dest = destination(r.view), page = child(dest, r.page);
    if (page) q.set('page', page.id);
    if (r.item) q.set('item', r.item);
  }
  if (r.lang) q.set('lang', r.lang);
  return q.size ? '?' + q.toString() : './';
}

export function above(r) { return r.item ? { ...r, item: null } : null; }
export function heading(from, to) {
  const i = r => SITE.findIndex(d => d.id === r.view);
  return Math.sign(i(to) - i(from));
}
