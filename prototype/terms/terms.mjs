// Draws the notice in the visitor's language. The address to write to is a setting of the web host, so it never stands in the public code.
import { LOCALES, NAMES, pickLocale } from '../play/together/src/copy.mjs';
import { TEXT, DAY, RESPONSIBLE, COUNTRY } from './words.mjs';
const $ = id => document.getElementById(id), stored = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
let locale = pickLocale(new URLSearchParams(location.search).get('lang') || stored() || navigator.language), contact = '', open = false;
const make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
function draw() {
  const t = TEXT[locale], day = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(DAY)); document.documentElement.lang = locale; document.title = `${t.title} · Foobow 福报`;
  $('title').textContent = t.title; $('back').querySelector('span').textContent = t.back; $('back').href = `../app/?view=profile&page=account&lang=${locale}`; $('tongue').textContent = t.language; $('draft').textContent = t.draft; $('draft').hidden = open; $('of').textContent = t.of.replace('{day}', day);
  $('parts').replaceChildren(...t.parts.map(([head, lines]) => { const s = document.createElement('section'); s.append(make('h2', head), ...lines.map(l => make('p', l.replace('{country}', COUNTRY || t.later).replace('{responsible}', RESPONSIBLE || t.later).replace('{contact}', contact || t.later)))); return s; }));
}
if (typeof lakeAppearance !== 'undefined') document.documentElement.dataset.light = lakeAppearance.resolve().light;
LOCALES.forEach(l => $('lang').add(new Option(NAMES[l], l))); $('lang').value = locale; $('lang').addEventListener('change', e => { locale = pickLocale(e.target.value); try { localStorage.setItem('foobow.locale.v1', locale); } catch { /* private mode */ } draw(); });
draw(); fetch('/api/account').then(r => r.ok ? r.json() : {}).then(a => { if (a.open) { open = true; contact = a.contact; draw(); } }).catch(() => {});
