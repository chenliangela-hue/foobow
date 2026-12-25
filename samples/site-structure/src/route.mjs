// Address in, place in the site out, and back again. No page access, so it is easy to test.
// The names match the addresses the app already uses, so old bookmarks keep working.
import { SITE, SETTINGS, destination, child, shown } from './site.mjs';

const OLD = { home: 'today', water: 'map', rituals: 'map', deeds: 'map', blessings: 'wishes' };
const OLD_DEEDS = { 'release-fish': ['lake', 'koi'], 'plant-tree': ['hill', 'tree'] };

export function parse(search = '') {
  const q = new URLSearchParams(search), plan = q.has('plan');
  let view = q.get('view') || 'today'; view = OLD[view] || view;
  const dest = destination(view) || SITE[0], r = { view: dest.id, page: null, item: null, plan };
  if (dest.id === 'map') {
    const old = OLD_DEEDS[q.get('deed')];
    const place = child(dest, old ? old[0] : q.get('place'), plan), activity = place && child(place, old ? old[1] : q.get('deed'), plan);
    r.page = place?.id || null; r.item = activity?.kind === 'slot' ? activity.id : null;
    r.setting = SETTINGS.includes(q.get('setting')) ? q.get('setting') : null; r.list = q.get('layout') === 'list';
    if (r.setting && place && place.setting !== r.setting) r.setting = null;
  } else if (dest.pages.length) {
    const page = child(dest, q.get('page'), plan) || shown(dest.pages, plan)[0];
    r.page = page.id; r.item = page.items?.includes(q.get('item')) ? q.get('item') : null;
  }
  return r;
}

export function address(r) {
  const q = new URLSearchParams();
  if (r.view && r.view !== 'today') q.set('view', r.view);
  if (r.view === 'map') {
    if (r.setting) q.set('setting', r.setting);
    if (r.page) q.set('place', r.page);
    if (r.item) q.set('deed', r.item);
    if (r.list) q.set('layout', 'list');
  } else {
    if (r.page) q.set('page', r.page);
    if (r.item) q.set('item', r.item);
  }
  const s = q.toString() + (r.plan ? (q.size ? '&' : '') + 'plan' : '');
  return s ? '?' + s : './';
}

// One step up, for the back link. Nothing above a destination's own pages.
export function above(r) {
  if (r.item) return { ...r, item: null };
  return null;
}

// Which way the landscape should travel between two addresses: 1 onward, -1 back, 0 stay.
export function heading(from, to) {
  const i = r => SITE.findIndex(d => d.id === r.view);
  return Math.sign(i(to) - i(from));
}
