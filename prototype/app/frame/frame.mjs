// The approved sample's frame, around the app's existing screens.
import { SITE, SETTINGS, destination, grouped, shown } from './site.mjs';
import * as site from './site.mjs';
import * as route from './route.mjs';
import * as words from './words.mjs';
import * as places from '../places.mjs';
import { name, group, say, SETTING_WORDS } from './words.mjs';

const ICONS = {
  today: '<path d="M12 19c-3.6-2.6-3.6-8 0-12 3.6 4 3.6 9.400 0 12Zm0 0c-4 .3-7-2-8-6.600 2-.2 3.600.3 5 1.400M12 19c4 .3 7-2 8-6.600-2-.2-3.600.3-5 1.400"/>',
  map: '<path d="M12 20.500s-6-5.600-6-10.300a6 6 0 0 1 12 0c0 4.700-6 10.300-6 10.300Z"/><path d="M9.300 10.300c1.500-1.700 3.600-1.700 5 0-1.400 1.700-3.500 1.700-5 0Z"/>',
  wishes: '<path d="M5.500 14.500h13c-.6 3.200-3.200 5-6.500 5s-5.900-1.800-6.500-5Z"/><path d="M12 11.800c-1.900-1.500-1.500-3.900 0-6.800 1.500 2.900 1.900 5.300 0 6.800Z"/>',
  community: '<path d="M4 12.500C5 7.500 8.200 5 12 5s7 2.500 8 7.500c-2.600-1.400-5.400-1.400-8 0-2.600-1.400-5.400-1.400-8 0ZM12 12.500V18a1.800 1.800 0 0 0 3.600 0"/>',
  profile: '<path d="M4 18.500c2.300-1.400 4.600-1.400 7 0s6 1.400 9 0M6 14.500 10.500 7l3.200 4.600L15.500 9l3.500 5.500"/>'
};
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const menuTarget = d => ({view:d.id});
const address = (r, base = '') => base ? base + (route.address(r) === './' ? '?view=today' : route.address(r)) : route.address(r);
const link = (r, text, current = false, base = '') => `<a data-frame-go href="${esc(address(r,base))}"${current ? ' aria-current="page"' : ''}>${text}</a>`;

export function submenu(r, locale) {
  const d = destination(r.view);
  if (r.view === 'map') return `<ul>${[null, ...SETTINGS].map(setting => `<li>${link({view:'map',setting,mode:r.mode,list:r.list}, say(setting ? SETTING_WORDS[setting] : 'all',locale), (r.setting || null) === setting)}</li>`).join('')}</ul>`;
  if (!d || shown(d.pages).length < 2) return '';
  return grouped(d).map(g => `${g.id ? `<h2>${group(g.id,locale)}</h2>` : ''}<ul>${g.pages.map(p => `<li>${link({view:d.id,page:p.id},name(p.id,locale),p.id === r.page)}</li>`).join('')}</ul>`).join('');
}

export function contentsMarkup(locale, gameAddress, baseAddress = '') {
  const localLink = (r,text) => link(r,text,false,baseAddress);
  const li = (r,p) => {
    if (p.kind === 'deed' && !(p.game && gameAddress(p.game))) return `<li>${localLink({view:'deeds',page:r.page,item:p.id},name(p.id,locale))}</li>`;
    if (!p.game) return `<li>${localLink(r,name(p.id,locale))}</li>`;
    const href = gameAddress(p.game);
    return href ? `<li><a href="${esc(href)}">${name(p.id,locale)}</a></li>` : '';
  };
  return SITE.map(d => `<section data-id="${d.id}"><h2>${localLink(menuTarget(d),name(d.id,locale))}</h2><div class="parts">${d.id === 'map'
    ? shown(d.pages).map(p => `<div class="part"><h3>${localLink({view:'map',page:p.id},name(p.id,locale))}</h3><ul>${shown(p.pages || []).map(a => li({view:'map',page:p.id,item:a.id},a)).join('')}</ul></div>`).join('')
    : grouped(d).map(g => `<div class="part">${g.id ? `<h3>${group(g.id,locale)}</h3>` : ''}<ul>${g.pages.map(p => li({view:d.id,page:p.id},p)).join('')}</ul></div>`).join('')}</div></section>`).join('');
}

export function mount({ ordinaryLinks = false, baseAddress = '' } = {}) {
  const $ = id => document.getElementById(id);
  const compact = matchMedia('(max-width: 940px)');
  new ResizeObserver(entries => {
    const height = entries[0].target.getBoundingClientRect().height;
    document.documentElement.style.setProperty('--frame-top-offset',height + 'px');
  }).observe(document.querySelector('.topbar'));
  function showCurrent() {
    if (!compact.matches) return;
    const now = $('sub')?.querySelector('[aria-current]');
    if (now) $('sub').scrollTo({left:now.offsetLeft - $('sub').clientWidth / 2 + now.offsetWidth / 2,behavior:'instant'});
  }
  document.fonts?.ready.then(showCurrent); // letters that arrive late make the menu wider
  let lastAddress, lastLocale;
  // The pages for shared cards appear only when the server has opened them. It is asked once, where a menu could show them,
  // and gets nothing about the visitor. The answer is remembered for this tab, so that a way back leads straight to the page.
  const HINT = 'foobow.cards';
  let asked = false;
  try { site.setOpen('cards',sessionStorage.getItem(HINT) === 'open'); } catch { /* no storage: ask */ }
  async function askOpen() {
    if (asked || !globalThis.location?.protocol.startsWith('http')) return;
    asked = true;
    let open;
    try { const r = await fetch('/api/cards?of=open',{credentials:'omit',signal:AbortSignal.timeout(8000)}); open = r.ok && (await r.json()).open === true; } catch { return; }
    try { if (open) sessionStorage.setItem(HINT,'open'); else sessionStorage.removeItem(HINT); } catch { /* asked again next time */ }
    if (open === site.isOpen('cards')) return;
    site.setOpen('cards',open);
    lastAddress = null;
    if (ordinaryLinks) paint({route:{view:'today'},locale:lastLocale}); else visitor.restore();
  }
  function paint({route:r,locale}) {
    const view = r.view === 'deeds' ? 'map' : r.view;
    if (view === 'community' || view === 'profile') askOpen();
    const nav = $('topNav');
    if (!nav.children.length) {
      nav.innerHTML = SITE.map(d => {
        const tag = ordinaryLinks ? 'a' : 'button';
        const target = ordinaryLinks ? `href="${esc(address(menuTarget(d),baseAddress))}"` : 'type="button"';
        return `<${tag} ${target} class="nav-item top-nav-item" data-target="${d.id}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[d.id]}</svg><span></span></${tag}>`;
      }).join('');
    }
    for (const d of SITE) {
      const button = nav.querySelector(`[data-target="${d.id}"]`);
      button.querySelector('span').textContent = name(d.id,locale);
      button.classList.toggle('active',d.id === view);
      if (d.id === view) button.setAttribute('aria-current','page'); else button.removeAttribute('aria-current');
    }
    const sub = $('sub');
    const focused = sub?.contains(document.activeElement) ? document.activeElement.getAttribute('href') : null;
    if (sub) {
      const html = submenu({...r,view},locale);
      if (sub.innerHTML !== html) sub.innerHTML = html;
      sub.hidden = !html;
      sub.setAttribute('aria-label',name(view,locale));
    }
    $('contentsOpen').querySelector('span').textContent = say('contents',locale);
    $('contentsOpen').setAttribute('aria-label',say('contents',locale));
    $('contentsClose').setAttribute('aria-label',say('close',locale));
    $('lakeSong').dataset.frameWord = say('sound',locale);
    $('lakeSong').textContent = say('sound',locale);
    $('lakeSong').setAttribute('aria-label',say('sound',locale));
    $('languageSelect').setAttribute('aria-label',say('language',locale));
    if (focused) [...$('sub').querySelectorAll('a')].find(a => a.getAttribute('href') === focused)?.focus({preventScroll:true});
    showCurrent();
    const from = address(r,'/app/');
    if (from !== lastAddress || locale !== lastLocale) {
      $('contentsList').innerHTML = contentsMarkup(locale,game => {
        if (game === 'koi') return ordinaryLinks ? $('homeKoi').getAttribute('href') : koiReleaseAddress('lake');
        const folder = {lotus:'/morning-lotus/',tree:'/planting/',cushion:'/cushion/',muyu:'/woodfish/',incense:'/incense/',breath:'/breath/',pebbles:'/pebbles/',wheel:'/wheel/',lantern:'/lantern/',lamps:'/street/',shore:'/shore/',blossom:'/blossom/',birds:'/birds/',bells:'/bells/',ferry:'/ferry/',listen:'/listen/',letter:'/letter/',together:'/together/',cards:'/cards/'}[game];
        if (!folder) return null;
        if (ordinaryLinks) return location.protocol === 'file:' ? null : $('homeKoi').getAttribute('href').replace('/koi-release/', folder);
        return {lotus:lotusAddress,tree:plantingAddress,cushion:cushionAddress,muyu:woodfishAddress,incense:incenseAddress,breath:breathAddress,pebbles:pebblesAddress,wheel:wheelAddress,lantern:lanternAddress,lamps:streetAddress,shore:shoreAddress,blossom:blossomAddress,birds:birdsAddress,bells:bellsAddress,ferry:ferryAddress,listen:listenAddress,letter:letterAddress,together:togetherAddress,cards:cardsAddress}[game](from);
      },baseAddress);
      lastAddress = from; lastLocale = locale;
    }
  }
  if (ordinaryLinks) document.addEventListener('foobow:home',event => paint({route:{view:'today'},locale:event.detail.locale}));
  else document.addEventListener('foobow:visit',event => paint(event.detail));
  window.addEventListener('resize',showCurrent);
  document.addEventListener('click',event => {
    const a = event.target.closest('a[data-frame-go]');
    if (ordinaryLinks || !a || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if ($('contents').open) $('contents').close();
    // visit.js owns the address and calls restore after pushState.
    visitor.record(a);
  });
  $('contentsOpen').onclick = () => { askOpen(); $('contents').showModal(); };
  $('contentsClose').onclick = () => $('contents').close();
  $('contents').addEventListener('close',() => $('contentsOpen').focus({preventScroll:true}));
  $('contents').onclick = event => { if (event.target === $('contents')) $('contents').close(); };
  if (ordinaryLinks) paint({route:{view:'today'},locale:document.documentElement.lang});
  else visitor.start({site,route,words,places});
  document.documentElement.dataset.frameReady = 'true';
}

if (typeof document !== 'undefined') {
  const script = document.querySelector('script[data-frame-base]');
  mount(script ? {ordinaryLinks:true,baseAddress:script.dataset.frameBase} : {});
}
