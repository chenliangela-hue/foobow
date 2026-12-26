// The frame around every page: five destinations, their sub-menus, the contents page and moving between them.
import { SITE, SETTINGS, destination, grouped, shown, tally } from './site.mjs';
import { parse, address, above, heading } from './route.mjs';
import { LOCALES, LANGUAGES, name, group, say, pickLocale, SETTING_WORDS } from './words.mjs';
import { draw, wake, link, titleOf, gameHref } from './pages.mjs';
import { createSound } from './sound.mjs';
import * as keep from './keep.mjs';

const $ = id => document.getElementById(id), root = document.documentElement;
let locale = pickLocale(new URLSearchParams(location.search).get('lang') || keep.language() || navigator.language), route = parse(location.search), rest = null;
const sound = createSound(null);

const ICONS = {
  today: '<path d="M12 19c-3.6-2.6-3.6-8 0-12 3.6 4 3.6 9.400 0 12Zm0 0c-4 .3-7-2-8-6.600 2-.2 3.600.3 5 1.400M12 19c4 .3 7-2 8-6.600-2-.2-3.600.3-5 1.400"/>',
  map: '<path d="M12 20.500s-6-5.600-6-10.300a6 6 0 0 1 12 0c0 4.700-6 10.300-6 10.300Z"/><path d="M9.300 10.300c1.500-1.700 3.600-1.700 5 0-1.400 1.700-3.500 1.700-5 0Z"/>',
  wishes: '<path d="M5.500 14.500h13c-.6 3.200-3.200 5-6.500 5s-5.900-1.800-6.500-5Z"/><path d="M12 11.800c-1.900-1.500-1.500-3.900 0-6.800 1.500 2.900 1.900 5.300 0 6.800Z"/>',
  community: '<path d="M4 12.500C5 7.500 8.200 5 12 5s7 2.500 8 7.500c-2.600-1.400-5.400-1.400-8 0-2.600-1.400-5.400-1.400-8 0ZM12 12.500V18a1.800 1.800 0 0 0 3.600 0"/>',
  profile: '<path d="M4 18.500c2.300-1.400 4.600-1.400 7 0s6 1.400 9 0M6 14.500 10.500 7l3.200 4.600L15.500 9l3.500 5.500"/>'
};
const menuTarget = d => d.id === 'today' ? { view: 'today' } : { view: d.id, page: d.id === 'map' ? null : shown(d.pages, route.plan)[0]?.id };

function frame() {
  const l = locale, here = route.view;
  root.lang = l; $('skip').textContent = say('skip', l); $('brand').setAttribute('aria-label', 'Foobow · ' + name('today', l)); $('brand').href = address({ view: 'today', plan: route.plan });
  for (const nav of [$('menu'), $('dock')]) {
    nav.setAttribute('aria-label', 'Foobow');
    nav.innerHTML = SITE.map(d => link({ ...menuTarget(d), plan: route.plan }, `${nav.id === 'dock' ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[d.id]}</svg>` : ''}<span>${nav.id === 'dock' && d.id === 'map' ? say('asMap', l) : name(d.id, l)}</span>`, '', d.id === here ? 'aria-current="page"' : '')).join('');
  }
  $('contentsOpen').querySelector('span').textContent = say('contents', l); $('contentsOpen').setAttribute('aria-label', say('contents', l)); $('soundWord').textContent = say('sound', l); $('sound').setAttribute('aria-label', say('sound', l)); $('language').setAttribute('aria-label', say('language', l)); $('language').value = l; $('contentsClose').setAttribute('aria-label', say('close', l));
  $('sub').innerHTML = submenu(l); root.dataset.view = here; root.dataset.menu = destination(here).menu; root.dataset.page = route.page || ''; root.dataset.deep = route.item ? '1' : '';
  $('sub').hidden = !$('sub').innerHTML; $('sub').setAttribute('aria-label', name(here, l));
  const up = above(route); $('back').hidden = !up; if (up) $('back').innerHTML = link(up, `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5m5-5-5 5 5 5"/></svg><span>${say('back', l)}${/[a-zé]$|:$/i.test(say('back', l)) ? ' ' : ''}${name(up.page || up.view, l)}</span>`);
  document.title = route.view === 'today' ? 'Foobow · 福报' : `${titleOf(route, l)} · Foobow`;
  $('band').hidden = route.view !== 'community' || !!route.item; $('bandTitle').textContent = name('community', l);
  $('plan').hidden = !route.plan; if (route.plan) { const n = tally(); $('planCount').textContent = `Plan view · ${n.ready} ready · ${n.waiting} waiting`; $('planOff').href = address({ ...route, plan: false }); }
}

const mark = p => p.status === 'waiting' ? '<span class="open" aria-hidden="true"></span>' : '';
function submenu(l) {
  const d = destination(route.view), current = on => on ? 'aria-current="page"' : '';
  if (route.view === 'map') return `<ul>${[null, ...SETTINGS].map(s => `<li>${link({ view: 'map', setting: s, list: route.list, plan: route.plan }, say(s ? SETTING_WORDS[s] : 'all', l), '', current(route.setting === s))}</li>`).join('')}</ul>`;
  if (shown(d.pages, route.plan).length < 2) return '';          // one entry is not a menu
  return grouped(d, route.plan).map(g => `${g.id ? `<h2>${group(g.id, l)}</h2>` : ''}<ul>${g.pages.map(p => `<li>${link({ view: d.id, page: p.id, plan: route.plan }, mark(p) + name(p.id, l), '', current(p.id === route.page))}</li>`).join('')}</ul>`).join('');
}

function contents() {
  const l = locale, li = (r, p) => `<li>${p.kind === 'game' ? `<a href="${gameHref(p.game, r, l)}">${name(p.id, l)}</a>` : link(r, mark(p) + name(p.id, l))}</li>`;
  $('contentsList').innerHTML = SITE.map(d => `<section data-id="${d.id}"><h2>${link({ ...menuTarget(d), plan: route.plan }, name(d.id, l))}</h2><div class="parts">${d.id === 'map'
    ? shown(d.pages, route.plan).map(p => `<div class="part"><h3>${link({ view: 'map', page: p.id, plan: route.plan }, name(p.id, l))}</h3><ul>${shown(p.pages, route.plan).map(a => li({ view: 'map', page: p.id, item: a.id, plan: route.plan }, a)).join('')}</ul></div>`).join('')
    : grouped(d, route.plan).map(g => `<div class="part">${g.id ? `<h3>${group(g.id, l)}</h3>` : ''}<ul>${g.pages.map(p => li({ view: d.id, page: p.id, plan: route.plan }, p)).join('')}</ul></div>`).join('')}</div></section>`).join('');
}

function paint(focus) {
  rest?.(); frame(); $('page').innerHTML = draw(route, locale); rest = wake($('page'), route, locale, { redraw: () => paint(), dress, drop: () => sound.drop(.6) });
  for (const b of document.querySelectorAll('[data-sound]')) { b.setAttribute('aria-pressed', sound.on); b.onclick = toggleSound; }
  const now = $('sub').querySelector('[aria-current]'); if (now) $('sub').scrollTo({ left: now.offsetLeft - $('sub').clientWidth / 2 + now.offsetWidth / 2, behavior: 'instant' });
  if (focus) { scrollTo(0, 0); $('page').querySelector('h1')?.focus({ preventScroll: true }); }
}

const still = () => keep.choices().motion === 'none' || matchMedia('(prefers-reduced-motion: reduce)').matches;
function go(next, push = true) {
  const way = heading(route, next); if (push) history.pushState(null, '', address(next)); route = next; $('contents').open && $('contents').close();
  if (still() || !document.startViewTransition || document.hidden) return paint(true);
  root.dataset.way = way > 0 ? 'on' : way < 0 ? 'back' : 'stay'; document.startViewTransition(() => paint(true));
}

function dress() {
  const v = keep.choices(); root.dataset.text = v.text; root.dataset.motion = v.motion;
  root.dataset.light = v.light === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day') : v.light;
}
async function toggleSound() { const on = await sound.toggle(); for (const b of [$('sound'), ...document.querySelectorAll('[data-sound]')]) b.setAttribute('aria-pressed', on); }

document.addEventListener('click', e => {
  const a = e.target.closest('a[data-go]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault(); go(parse(new URL(a.href).search));
});
addEventListener('popstate', () => go(parse(location.search), false));
addEventListener('pageshow', e => { if (e.persisted) paint(); });          // back from a game: show the visit just kept
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', dress);
$('language').innerHTML = LOCALES.map((l, i) => `<option value="${l}" lang="${l}">${LANGUAGES[i]}</option>`).join('');
$('language').onchange = e => { locale = pickLocale(e.target.value); keep.speak(locale); paint(); };
$('sound').onclick = toggleSound; $('contentsOpen').onclick = () => { contents(); $('contents').showModal(); }; $('contentsClose').onclick = () => $('contents').close();
$('contents').onclick = e => { if (e.target === $('contents')) $('contents').close(); };
dress(); paint();
