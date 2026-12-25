// One template per kind of page. Each takes the route and returns markup; `wake` adds behaviour afterwards.
import { SITE, SETTINGS, GAMES, destination, child, shown } from './site.mjs';
import { address } from './route.mjs';
import { name, say, SETTING_WORDS } from './words.mjs';
import { REFLECTIONS, STORIES } from './content.mjs';
import { mapArt } from './map-art.mjs';
import * as keep from './keep.mjs';

const art = (id, extra = '') => `<img class="${extra}" src="assets/art/${id}.webp" alt="" decoding="async">`;
const thing = (id, extra = '') => `<img class="${extra}" src="assets/things/${id}.webp" alt="" decoding="async">`;
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-5-5 5 5-5 5"/></svg>';
export const link = (r, text, cls = '', attrs = '') => `<a href="${address(r)}" data-go class="${cls}" ${attrs}>${text}</a>`;
export const gameHref = (id, r, l) => `${GAMES[id].folder}index.html?lang=${l}&from=${encodeURIComponent(location.pathname + address(r).replace('./', ''))}`;
const open = '<span class="open" aria-hidden="true"></span>';   // the mark for a place still waiting

export const titleOf = (r, l) => {
  if (r.item && STORIES[r.item]) return STORIES[r.item].text[l][0];
  if (r.view === 'today') return say('homeTitle', l);
  if (r.item) return name(r.item, l);
  if (r.view === 'map') return name(r.page || 'map', l);
  return r.page === 'bless' ? say('lampTitle', l) : name(r.page, l);
};

function home(r, l) {
  const lake = { view: 'map', page: 'lake', plan: r.plan };
  return `<section class="home"><div class="land">${art('dawn').replace('<img', '<img fetchpriority="high"')}</div>
    <div class="welcome"><h1 tabindex="-1">${say('homeTitle', l)}<span class="seal" lang="zh-Hans" aria-hidden="true">福报</span></h1><p>${say('homeLine', l)}</p>${link({ view: 'map', plan: r.plan }, `<span>${say('explore', l)}</span>${arrow}`, 'press')}</div>
    <a class="now" href="${gameHref('koi', { view: 'today', plan: r.plan }, l)}"><small>${say('now', l)}</small><span>${name(lake.page, l)} · ${name('koi', l)}</span>${arrow}</a></section>`;
}

function activities(place, r, l) {
  const list = shown(place.pages, r.plan);
  if (!list.length) return `<p class="hush">${say('preparing', l)}</p>${link({ ...r, setting: null, page: 'lake', item: null }, name('lake', l) + arrow, 'text')}`;
  return `<h2>${say('fits', l)}</h2><ul>${list.map(a => a.kind === 'game'
    ? `<li><a class="press" href="${gameHref(a.game, r, l)}"><span>${name(a.id, l)}</span>${arrow}</a></li>`
    : `<li>${link({ ...r, page: place.id, item: a.id }, `${open}<span>${name(a.id, l)}</span>`, 'row')}</li>`).join('')}</ul><p class="small">${say('virtual', l)}</p>`;
}

function map(r, l) {
  const dest = destination('map'), places = shown(dest.pages, r.plan).filter(p => !r.setting || p.setting === r.setting), place = places.find(p => p.id === r.page) || places[0];
  const mode = (on, list, key) => link({ ...r, list }, say(key, l), '', on ? 'aria-current="true"' : '');
  const switcher = `<div class="mode">${mode(!r.list, false, 'asMap')}${mode(r.list, true, 'asList')}</div>`;
  if (r.list) return `<section class="places"><h1 tabindex="-1" class="sr">${name('map', l)} · ${say('asList', l)}</h1>${switcher}<ol>${places.map(p => `<li><div class="pic">${art(p.art)}</div><div><h2>${name(p.id, l)}</h2><p class="small">${say('city', l)} · ${say(SETTING_WORDS[p.setting], l)}</p>${activities(p, { ...r, page: p.id }, l).replace(/<h2>.*?<\/h2>/, '')}</div></li>`).join('')}</ol></section>`;
  return `<section class="atlas"><div class="land chart">${mapArt()}<span class="on-map river" data-at="700,262">${say('river', l)}</span><span class="on-map city" data-at="676,372">${say('city', l)}</span>
      ${places.map(p => link({ ...r, page: p.id, item: null }, `<i></i><span>${name(p.id, l)}</span>`, 'pin', `data-at="${p.at}" ${p === place ? 'aria-current="true"' : ''}`)).join('')}</div>
    ${switcher}<p class="drawn">${say('drawn', l)}</p>
    <article class="place"><div class="pic">${art(place.art)}</div><div class="about"><h1 tabindex="-1">${name(place.id, l)}</h1><p class="small">${say('city', l)} · ${say(SETTING_WORDS[place.setting], l)}</p>${activities(place, { ...r, page: place.id }, l)}</div></article></section>`;
}

function practice(r, l, page) {
  const c = REFLECTIONS[l], lamp = page.scene === 'lamp';
  return `<section class="practice" data-scene="${page.scene}"><div class="write"><h1 tabindex="-1">${titleOf(r, l)}</h1>${page.group === 'reflect' ? `<p class="hush">${c.intro}</p>` : ''}
      <form><label class="sr" for="wish">${say('thought', l)}</label><textarea id="wish" rows="4" autocomplete="off" spellcheck="false" placeholder="${lamp ? say('lampHint', l) : ''}"></textarea><p class="small">${c.privacy}</p>
      <div class="acts"><button class="press" type="submit"><span>${lamp ? say('lampLight', l) : page.draws ? c.draw : c.read}</span></button><button class="text" type="button" data-clear hidden>${lamp ? say('lampOut', l) : c.clear}</button></div>
      <p class="said" role="status"></p></form></div>
    <figure class="room land" aria-hidden="true">${art('rain-room')}<div class="glow"></div>${lamp ? thing('flame', 'lamp') : '<div class="slip"><p></p></div>'}</figure></section>`;
}

function stories(r, l, page) {
  if (r.item) {
    const s = STORIES[r.item], next = page.items[(page.items.indexOf(r.item) + 1) % page.items.length];
    return `<article class="story"><div class="pic land">${art(s.art)}</div><div class="tale"><h1 tabindex="-1">${s.text[l][0]}</h1><p>${s.text[l][1]}</p>${link({ ...r, item: next }, `<small>${say('nextStory', l)}</small><span>${STORIES[next].text[l][0]}</span>${arrow}`, 'next')}</div></article>`;
  }
  return `<section class="shelf"><h1 tabindex="-1" class="sr">${name('stories', l)}</h1><p class="hush">${say('storiesLine', l)}</p><ul>${page.items.map(id => `<li>${link({ ...r, item: id }, `<span class="pic">${art(STORIES[id].art)}</span><h2>${STORIES[id].text[l][0]}</h2>`)}</li>`).join('')}</ul></section>`;
}

function album(r, l) {
  const visits = keep.visits();
  const day = d => new Date(d + 'T12:00').toLocaleDateString(l, { year: 'numeric', month: 'long', day: 'numeric' });
  return `<section class="album"><header><h1 tabindex="-1">${name('album', l)}</h1><p class="small">${say('onlyHere', l)}</p></header>${visits.length
    ? `<ul>${visits.map((v, i) => `<li><div class="pic">${art(child(destination('map'), v.place, true).art)}</div><div class="cap"><h2>${name(v.place, l)} · ${name('koi', l)}</h2><p class="small">${day(v.date)} · ${say('virtual', l)}</p></div><div class="acts"><a class="press" href="${gameHref('koi', r, l)}"><span>${say('again', l)}</span></a><button class="text" type="button" data-remove="${i}">${say('remove', l)}</button></div></li>`).join('')}</ul>`
    : `<div class="empty"><div class="pic land">${art('arrival')}</div><p>${say('noVisits', l)}</p>${link({ view: 'map', plan: r.plan }, `<span>${say('explore', l)}</span>${arrow}`, 'press')}</div>`}<p class="said" role="status"></p></section>`;
}

function settings(r, l) {
  const v = keep.choices();
  const row = (key, field, options) => `<fieldset><legend>${say(key, l)}</legend><div class="pick">${options.map(([value, word]) => `<label><input type="radio" name="${field}" value="${value}" ${v[field] === value ? 'checked' : ''}><span>${say(word, l)}</span></label>`).join('')}</div></fieldset>`;
  return `<section class="settings"><h1 tabindex="-1">${name('settings', l)}</h1><form>${row('light', 'light', [['system', 'system'], ['day', 'day'], ['night', 'night']])}${row('text', 'text', [['regular', 'regular'], ['large', 'large']])}${row('motion', 'motion', [['gentle', 'gentle'], ['none', 'none']])}
    <fieldset><legend>${say('sound', l)}</legend><button type="button" class="press" data-sound aria-pressed="false"><span>${say('sound', l)}</span></button></fieldset></form></section>`;
}

const privacy = (r, l) => `<section class="settings"><h1 tabindex="-1">${name('privacy', l)}</h1><p class="lead">${say('privacyLine', l)}</p><ul class="kept">${['keepsVisits', 'keepsChoices', 'keepsNot'].map(k => `<li>${say(k, l)}</li>`).join('')}</ul><div class="acts"><button class="text" type="button" data-forget>${say('forget', l)}</button></div><p class="said" role="status"></p></section>`;

// Only the plan view shows this. It tells the builder what belongs here.
const slot = (r, l, page) => `<section class="slot"><div class="land pic">${art(page.art || 'dawn')}${page.thing ? thing(page.thing, 'thing') : ''}</div><div class="brief"><p class="small">${open} Kept for later. Visitors do not see this page.</p><h1 tabindex="-1">${name(page.id, l)}</h1>
  <dl><dt>What the visitor does</dt><dd>${page.brief.gesture}</dd><dt>What happens</dt><dd>${page.brief.effect}</dd><dt>Start from</dt><dd>${page.brief.reuse}</dd>${page.brief.issue ? `<dt>Tracker</dt><dd>Issue ${page.brief.issue}</dd>` : ''}<dt>Address</dt><dd><code>${address({ ...r, plan: false })}</code></dd></dl></div></section>`;

export function draw(r, l) {
  if (r.view === 'today') return home(r, l);
  const dest = destination(r.view), page = child(dest, r.page, r.plan);
  if (r.view === 'map') { const deed = r.item && child(page, r.item, r.plan); return deed ? slot(r, l, deed) : map(r, l); }
  return { practice, stories, album, settings, privacy, slot }[page.kind](r, l, page);
}

// Behaviour for the page just drawn. Nothing typed here is ever stored or sent.
export function wake(root, r, l, tools) {
  const said = root.querySelector('.said');
  const form = root.querySelector('.practice form');
  if (form) {
    const scene = root.querySelector('.practice'), page = child(destination('wishes'), r.page, r.plan), clear = form.querySelector('[data-clear]'), field = form.querySelector('textarea'), slip = root.querySelector('.slip p'); let turn = Math.floor(Math.random() * 3);
    form.onsubmit = e => {
      e.preventDefault(); const lines = page.draws || [page.topic], line = REFLECTIONS[l].prompts[lines[turn++ % lines.length]];
      scene.classList.remove('lit'); void scene.offsetWidth; scene.classList.add('lit'); clear.hidden = false; if (slip) slip.textContent = line;
      said.textContent = page.scene === 'lamp' ? `${say('lampLit', l)} ${line}` : line; tools.drop();
    };
    clear.onclick = () => { field.value = ''; scene.classList.remove('lit'); said.textContent = ''; clear.hidden = true; field.focus(); };
  }
  for (const b of root.querySelectorAll('[data-remove]')) b.onclick = () => { keep.removeVisit(+b.dataset.remove); tools.redraw(); document.querySelector('.album .said').textContent = say('removed', l); };
  const forget = root.querySelector('[data-forget]');
  if (forget) forget.onclick = () => { if (!forget.dataset.sure) { forget.dataset.sure = 1; forget.textContent = say('sure', l); return; } keep.forgetVisits(); delete forget.dataset.sure; forget.textContent = say('forget', l); said.textContent = say('forgotten', l); };
  const choices = root.querySelector('.settings form');
  if (choices) choices.onchange = e => { keep.choose({ [e.target.name]: e.target.value }); tools.dress(); };
  const chart = root.querySelector('.chart');
  if (chart) {
    // The drawing fills its frame like a background picture. Labels follow it but keep their own size.
    const svg = chart.querySelector('svg'), fit = () => {
      const w = chart.clientWidth, h = chart.clientHeight, narrow = w < 700, box = narrow ? [396, 452 - 330 * h / w, 660, 660 * h / w] : w < 1100 ? [120, 60, 960, 640] : [0, 0, 1200, 760]; svg.setAttribute('viewBox', box.join(' '));
      const k = Math.max(w / box[2], h / box[3]), x0 = box[0] + box[2] / 2 - w / k / 2, y0 = box[1] + box[3] / 2 - h / k / 2;
      for (const el of chart.querySelectorAll('[data-at]')) { const [x, y] = el.dataset.at.split(',').map(Number); const left = (x - x0) * k; el.style.left = left + 'px'; el.style.top = (y - y0) * k + 'px'; if (el.matches('.pin')) { el.classList.remove('flip'); el.classList.toggle('flip', left + el.offsetWidth > w); } }
    };
    fit(); const watch = new ResizeObserver(fit); watch.observe(chart); return () => watch.disconnect();
  }
}
