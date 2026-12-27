// A card of 1080 by 1350 points, painted in the browser from one of our pictures and one line of the visitor. Nothing is uploaded or kept.
export const SIZE = [1080, 1350], MOST = 80;
const PLATE = { x: 62, y: 62, w: 956, h: 748 }, WORDS = { x: 120, y: 842, w: 840, h: 322 }, SEAL = { x: 908, y: 1182, w: 74, h: 102 };
export const sealAt = { left: (SEAL.x + SEAL.w / 2) / SIZE[0], top: (SEAL.y + SEAL.h / 2) / SIZE[1], width: SEAL.w / SIZE[0] };

// ---------------------------------------------------------------- words
export const pieces = (text, locale) => typeof Intl.Segmenter === 'function' ? Array.from(new Intl.Segmenter(locale).segment(text), s => s.segment) : Array.from(text);
// One line for a friend: short, and without a way to reach anybody.
export const allowed = (text, locale) => pieces(text, locale).length <= MOST && !/@|https?:|www\.|(?:\d[\s()+.-]*){7,}/i.test(text);
const HAN = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}，。、！？\s]+$/u, STOP = /^[，。、！？；：,.!?;:）」』”’…]$/u;
// Chinese and Japanese are written from top to bottom when the line is short, and in columns that end where the voice rests.
export function columns(text, most = 8, rows = 6) {
  if (!HAN.test(text) || /ー/.test(text)) return null; const out = [];
  for (const part of text.trim().split(/(?<=[，。、！？])\s*|\s+/u).filter(Boolean)) {
    const signs = [...part], n = signs.filter(s => !STOP.test(s)).length; if (n <= most) { out.push(part); continue; }
    const per = Math.ceil(n / Math.ceil(n / most)); let column = '', k = 0; for (const s of signs) { if (!STOP.test(s) && k === per) { out.push(column); column = ''; k = 0; } column += s; if (!STOP.test(s)) k++; } out.push(column);
  }
  return out.length <= rows ? out : null;
}
// Lines of nearly the same length. A closing sign never starts a line.
export function lines(text, measure, wide, locale) {
  const units = [], add = s => { if (units.length && STOP.test(s)) units[units.length - 1] += s; else units.push(s); };
  if (/^(zh|ja|th)/.test(locale)) { const words = typeof Intl.Segmenter === 'function' ? Array.from(new Intl.Segmenter(locale, { granularity: 'word' }).segment(text), s => s.segment) : Array.from(text); for (const w of words) if (measure(w) > wide) pieces(w, locale).forEach(add); else add(w); }
  else for (const w of text.split(/(?<=\s)/)) if (measure(w.trim()) > wide) pieces(w, locale).forEach(add); else units.push(w);
  const set = max => { const out = ['']; for (const u of units) { if (out.at(-1) && measure((out.at(-1) + u).trim()) > max) out.push(''); out[out.length - 1] += u; } return out.map(l => l.trim()).filter(Boolean); };
  const first = set(wide); let low = wide * .45, high = wide; for (let i = 0; i < 9; i++) { const mid = (low + high) / 2, t = set(mid); if (t.length <= first.length && t.every(l => measure(l) <= mid)) high = mid; else low = mid; }
  return set(high);
}

// ---------------------------------------------------------------- paper and ink
const chance = seed => () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let sheet;
// The paper is made once: warm fibres, a few flecks of gold leaf, and a little shade towards the edges.
function paper() {
  if (sheet) return sheet; const [W, H] = SIZE, r = chance(7), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; g.fillStyle = '#fbf3e2'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H, s = 90 + r() * 240, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, r() < .5 ? 'rgba(255,252,240,.16)' : 'rgba(214,178,118,.055)'); q.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = q; g.fillRect(x - s, y - s, s * 2, s * 2); }
  for (let i = 0; i < 2600; i++) { const x = r() * W, y = r() * H, l = 8 + r() * 44, a = r() * 6.3; g.strokeStyle = r() < .62 ? `rgba(140,98,48,${.03 + r() * .07})` : `rgba(255,255,248,${.10 + r() * .22})`; g.lineWidth = .4 + r() * .9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + (r() - .5) * 12, y + Math.sin(a) * l * .5 + (r() - .5) * 12, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  for (let i = 0; i < 74; i++) { const x = r() * W, y = 850 + r() * 500, s = 1.4 + r() ** 3 * 8; g.fillStyle = `rgba(${196 + r() * 30 | 0},${150 + r() * 24 | 0},${70 + r() * 20 | 0},${.18 + r() * .36})`; g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(x + Math.cos(k * 1.257 + r()) * s, y + Math.sin(k * 1.257 + r()) * s * .8); g.fill(); }
  { const q = g.createRadialGradient(W / 2, H * .46, H * .34, W / 2, H * .5, H * .78); q.addColorStop(0, 'rgba(150,100,40,0)'); q.addColorStop(1, 'rgba(150,96,36,.17)'); g.fillStyle = q; g.fillRect(0, 0, W, H); } return sheet = c;
}
let edge;
// Where the picture ends: the uneven edge of a wide, dry brush.
function brushed() {
  if (edge) return edge; const { w, h } = PLATE, r = chance(23), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; g.fillStyle = '#000'; const wave = [0, 1, 2, 3].map(() => [r() * 9, r() * 9, r() * 9]);
  const rough = (t, k) => 9 + 4 * Math.sin(t * 5 + wave[k][0]) + 3 * Math.sin(t * 13 + wave[k][1]) + 2 * Math.sin(t * 41 + wave[k][2]);
  g.beginPath(); for (let i = 0; i <= 240; i++) g.lineTo(i / 240 * w, rough(i / 240, 0) + r() * 2.4); for (let i = 0; i <= 200; i++) g.lineTo(w - rough(i / 200, 1) - r() * 2.4, i / 200 * h); for (let i = 240; i >= 0; i--) g.lineTo(i / 240 * w, h - rough(i / 240, 2) * 1.5 - r() * 3); for (let i = 200; i >= 0; i--) g.lineTo(rough(i / 200, 3) + r() * 2.4, i / 200 * h); g.fill();
  g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round';
  for (const [cx, cy] of [[0, 0], [w, 0], [0, h], [w, h]]) { const q = g.createRadialGradient(cx, cy, 9, cx, cy, 21); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(cx - 40, cy - 40, 80, 80); }
  // single hairs of the brush that ran dry: long, thin, fading inwards
  for (let i = 0; i < 420; i++) { const side = r() * 4 | 0, d = 4 + r() ** 2.4 * 24, l = 14 + r() * 90, at = r(), bend = (r() - .5) * 3; g.strokeStyle = `rgba(0,0,0,${(.16 + r() * .5) * (1 - d / 34)})`; g.lineWidth = .5 + r() * 1.3; g.beginPath(); if (side < 2) { const y = side ? h - d : d, x = at * w; g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + bend, x + l, y); } else { const x = side === 2 ? d : w - d, y = at * h; g.moveTo(x, y); g.quadraticCurveTo(x + bend, y + l / 2, x, y + l); } g.stroke(); }
  return edge = c;
}
let mixed;
export function paint(canvas, { picture, scene = { x: .5, y: .5 }, message, label = '', locale = 'en', sealed = false, gold = sealed ? 1 : 0 }) {
  const g = canvas.getContext('2d'); if (!g) return false; const [W, H] = SIZE; if (canvas.width !== W) { canvas.width = W; canvas.height = H; } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(paper(), 0, 0);
  { const { x, y, w, h } = PLATE; mixed ||= document.createElement('canvas'); mixed.width = w; mixed.height = h; const m = mixed.getContext('2d'); if (picture) { const iw = picture.naturalWidth || picture.width, ih = picture.naturalHeight || picture.height, k = Math.max(w / iw, h / ih), sw = w / k, sh = h / k, at = (f, all, part) => Math.max(0, Math.min(all - part, f * all - part / 2)); m.drawImage(picture, at(scene.x, iw, sw), at(scene.y, ih, sh), sw, sh, 0, 0, w, h); } else { m.fillStyle = '#ead9b6'; m.fillRect(0, 0, w, h); }
    // a breath of the paper comes through the colour, then the brush decides where the colour ends
    m.globalCompositeOperation = 'multiply'; m.globalAlpha = .34; m.drawImage(paper(), -x, -y); m.globalAlpha = 1;
    m.globalCompositeOperation = 'destination-in'; m.drawImage(brushed(), 0, 0); m.globalCompositeOperation = 'source-over'; g.drawImage(mixed, x, y); }
  if (gold > 0) goldLine(g, gold);
  // the words
  g.fillStyle = '#33231a'; g.textBaseline = 'middle'; const family = locale === 'zh-Hans' ? '"Kaiti SC", STKaiti, KaiTi, "Noto Serif SC", "Songti SC", serif' : locale === 'ja' ? '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", serif' : '"Frame Roman", "Frame Thai", Georgia, serif', { x, y, w, h } = WORDS;
  const down = /^(zh|ja)/.test(locale) && columns(message.trim());
  if (down) {
    const tall = h + 44, deep = Math.max(...down.map(c => [...c].reduce((n, s) => n + (STOP.test(s) ? .35 : 1), 0))), size = Math.min(66, tall / (deep * 1.14), w / (down.length * 1.8)), step = size * 1.14, gap = size * 1.76, right = W / 2 + (down.length - 1) * gap / 2, top = y + (tall - deep * step) / 2 + step / 2; g.font = `400 ${size}px ${family}`; g.textAlign = 'center';
    down.forEach((column, i) => { let k = 0; const cx = right - i * gap; for (const s of column) { if (/[，。、]/.test(s)) g.fillText(s, cx + size * .56, top + k * step - size * .66); else { g.fillText(s, cx, top + k * step); k++; } } });
  } else {
    const roman = !/^(zh|ja|th)/.test(locale); let size = 78, set; const measure = t => g.measureText(t).width; for (; size > 34; size -= 4) { g.font = `400 ${size}px ${family}`; set = lines(message, measure, w, locale); if (set.length * size * 1.32 <= h && set.length <= (size > 56 ? 3 : 5)) break; }
    g.textAlign = 'center'; const step = size * (roman ? 1.2 : 1.42), top = y + h / 2 - (set.length - 1) * step / 2; set.forEach((l, i) => g.fillText(l, W / 2, top + i * step));
  }
  g.textAlign = 'left'; g.fillStyle = '#8f6d40'; g.font = `400 27px "Frame Roman", "Frame Thai", "Frame Han", "Frame Kana", ${family}`; g.fillText(label ? `${label}  ·  Foobow` : 'Foobow', 98, 1262);
  if (sealed) seal(g); return true;
}
// A thread of gold that runs round the card once it is finished.
function goldLine(g, k) { const [W, H] = SIZE, m = 30, long = 2 * (W + H - 4 * m); g.save(); const q = g.createLinearGradient(0, 0, W, H); [['#b98a3e', 0], ['#f0d48c', .22], ['#c4933f', .45], ['#f4dc9a', .66], ['#b5843a', 1]].forEach(([c, at]) => q.addColorStop(at, c)); g.strokeStyle = q; g.lineWidth = 3; g.setLineDash([long * k, long]); g.strokeRect(m, m, W - 2 * m, H - 2 * m); g.lineWidth = 1; g.setLineDash([(long - 80) * k, long]); g.strokeRect(m + 10, m + 10, W - 2 * m - 20, H - 2 * m - 20); g.restore(); }
// The red seal, a little uneven, as stone and paste leave it.
export function seal(g, { x, y, w, h } = SEAL) {
  const r = chance(5), c = document.createElement('canvas'), k = c.getContext('2d'); c.width = w * 2; c.height = h * 2; k.scale(2, 2); k.fillStyle = '#b22c18'; k.beginPath(); k.roundRect(1, 1, w - 2, h - 2, 7); k.fill(); k.strokeStyle = '#fbeedb'; k.lineWidth = 2; k.beginPath(); k.roundRect(6, 6, w - 12, h - 12, 4); k.stroke();
  k.fillStyle = '#fbeedb'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = '400 40px "Frame Han", "Kaiti SC", KaiTi, STSong, serif'; k.fillText('福', w / 2, h * .30); k.fillText('报', w / 2, h * .70);
  k.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 150; i++) { k.fillStyle = `rgba(0,0,0,${r() * .5})`; k.beginPath(); k.arc(r() * w, r() * h, r() ** 3 * 2.6, 0, 7); k.fill(); } g.save(); g.globalAlpha = .95; g.globalCompositeOperation = 'multiply'; g.drawImage(c, x, y, w, h); g.restore();
}
