// A picture card: one of our scenes, one of our sentences, a name from nature and a month. Used by the line over the water (play/cards) and by "My cards".
// The sentences are ours, so every card can be read in every language and nobody can write anything harmful.
// Add new sentences and scenes at the end, here, in prototype/api/cards.mjs and in a new migration. Never change the order.
import { nameOf, sealOf } from './nature-names.mjs';
const LOCALES = ['en', 'zh-Hans', 'fr', 'es', 'th', 'ja'], at = locale => Math.max(0, LOCALES.indexOf(locale));
export const SENTENCES = [
  ['A quiet moment, passed on to you.', '把这一刻的安静，也送给你。', 'Un moment de calme, pour vous aussi.', 'Un momento de calma, también para ti.', 'ขอส่งความสงบของชั่วขณะนี้ให้คุณด้วย', 'この静けさを、あなたにも。'],
  ['May you be well, whoever you are.', '不论你是谁，愿你安好。', 'Qui que vous soyez, portez-vous bien.', 'Seas quien seas, que estés bien.', 'ไม่ว่าคุณเป็นใคร ขอให้คุณสบายดี', 'どなたであっても、どうかお元気で。'],
  ['If today is heavy, set it down here for a while.', '今天若是太重，先在这里放一放。', 'Si la journée est lourde, posez-la ici un instant.', 'Si el día pesa, déjalo aquí un rato.', 'ถ้าวันนี้หนักเกินไป วางไว้ตรงนี้สักครู่', '今日が重たければ、ここに少し置いていって。'],
  ['The water was still, and for a moment so was I.', '水静了，我也静了一会儿。', 'L’eau était calme et, un instant, moi aussi.', 'El agua estaba en calma y, por un momento, yo también.', 'น้ำนิ่ง และชั่วขณะหนึ่งใจฉันก็นิ่งด้วย', '水は静かで、ひととき、私も静かでした。'],
  ['One small kindness is enough for today.', '今天有一点小小的善意，就够了。', 'Une petite bonté suffit pour aujourd’hui.', 'Por hoy basta con un pequeño gesto amable.', 'วันนี้ ความใจดีเล็ก ๆ หนึ่งอย่างก็พอแล้ว', '今日は、小さなやさしさひとつで十分。'],
  ['You may begin again at any time.', '什么时候都可以重新开始。', 'On peut recommencer à tout moment.', 'Siempre se puede volver a empezar.', 'เริ่มใหม่ได้เสมอ', 'いつでも、もう一度はじめられます。'],
  ['A small lamp still shows the way.', '灯虽小，也照得见路。', 'Même une petite lampe montre le chemin.', 'Una luz pequeña también muestra el camino.', 'โคมดวงเล็กก็ยังส่องทางได้', '小さな灯りでも、道は見えます。'],
  ['I came in a hurry and am leaving slowly.', '匆匆地来，慢慢地走。', 'Arrivée pressée, départ tout en douceur.', 'Llegué con prisa y me voy despacio.', 'มาอย่างรีบร้อน แล้วค่อย ๆ จากไปช้า ๆ', '急いで来て、ゆっくり帰ります。'],
  ['I am thinking of somebody far away.', '想念一个远方的人。', 'Je pense à quelqu’un qui est loin.', 'Pienso en alguien que está lejos.', 'กำลังคิดถึงใครคนหนึ่งที่อยู่ไกล', '遠くの人を想っています。'],
  ['Thank you for being gentle today.', '谢谢你今天的温柔。', 'Merci pour votre douceur aujourd’hui.', 'Gracias por tu amabilidad de hoy.', 'ขอบคุณที่วันนี้คุณอ่อนโยน', '今日のあなたのやさしさに、ありがとう。'],
  ['Breathe in, breathe out. That is all.', '吸气，呼气，这样就好。', 'Inspirer, expirer. C’est tout.', 'Inhalar, exhalar. Nada más.', 'หายใจเข้า หายใจออก แค่นั้นเอง', '吸って、吐いて。それだけで。'],
  ['May your way home be full of light.', '愿你回家的路上有光。', 'Que le chemin du retour vous soit lumineux.', 'Que haya luz en tu camino a casa.', 'ขอให้ทางกลับบ้านของคุณมีแสงสว่าง', '帰り道に、灯りがありますように。']
];
export const SCENES = {
  'release-fish': ['Kohaku koi', '红白锦鲤', 'Carpe koï Kohaku', 'Koi Kohaku', 'ปลาคาร์ปโคฮากุ', '紅白の錦鯉'],
  'morning-lotus': ['Watch the lotus', '观荷', 'Regarder le lotus', 'Mirar el loto', 'ชมดอกบัว', '蓮を眺める'],
  'listen-to-water': ['Listen to the water', '听水', 'Écouter l’eau', 'Escuchar el agua', 'ฟังเสียงน้ำ', '水音を聴く'],
  'clear-water': ['Clear water', '拾一湖清', 'L’eau claire', 'Agua clara', 'น้ำใส', '澄みわたる湖'],
  'path-in-bloom': ['The path in bloom', '一径花开', 'Le chemin en fleurs', 'El camino en flor', 'ทางดอกไม้บาน', '花ひらく小径'],
  'plant-maple': ['Plant a maple', '种一株青枫', 'Planter un érable', 'Planta un arce', 'ปลูกต้นเมเปิล', '青もみじを植える'],
  'sit-awhile': ['Sit awhile', '静坐片刻', 'S’asseoir un moment', 'Siéntate un rato', 'นั่งนิ่งสักครู่', 'しばし坐る'],
  'five-lamps': ['Light a lamp', '点一盏灯', 'Allumer une lampe', 'Enciende una lámpara', 'จุดไฟหนึ่งดวง', '灯りをひとつ'],
  'wooden-fish': ['Wooden fish', '木鱼', 'Poisson de bois', 'Pez de madera', 'ปลาไม้', '木魚'],
  'incense': ['Incense', '一炷香', 'Encens', 'Incienso', 'ธูปหนึ่งดอก', 'お香'],
  'breath': ['Breathing', '一呼一吸', 'Respirer', 'Respirar', 'หายใจ', '呼吸'],
  'pebbles': ['Stream pebbles', '溪石', 'Galets du ruisseau', 'Piedras del arroyo', 'หินในลำธาร', '小川の石'],
  'wheel': ['Prayer wheel', '转经轮', 'Moulin à prières', 'Rueda de oración', 'กงล้อมนตรา', 'マニ車'],
  'lantern': ['Sky lantern', '天灯', 'Lanterne céleste', 'Farol volador', 'โคมลอย', '天灯'],
  'send-a-blessing': ['A letter from the clouds', '云中锦书', 'Une lettre des nuages', 'Una carta de las nubes', 'จดหมายจากหมู่เมฆ', '雲の上からの手紙'],
  'practise-together': ['A lake of lamps', '一湖灯火', 'Un lac de lumières', 'Un lago de luces', 'ทะเลสาบแห่งโคมไฟ', '湖のともしび']
};
export const known = c => !!c && Object.hasOwn(SCENES, c.activity) && !!SENTENCES[c.sentence] && /^20\d\d-(0[1-9]|1[0-2])$/.test(c.month);
export const sentenceOf = (n, locale) => SENTENCES[n]?.[at(locale)] ?? '', sceneOf = (activity, locale) => SCENES[activity]?.[at(locale)] ?? '';
export const monthOf = (month, locale) => new Intl.DateTimeFormat(locale === 'th' ? 'th-u-ca-buddhist' : locale, { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(month + '-01'));
export const pictureOf = activity => new URL(`../play/cards/assets/scenes/${activity}.webp`, import.meta.url).href;
export const spoken = (c, locale) => [sceneOf(c.activity, locale), sentenceOf(c.sentence, locale), [nameOf(c.name, locale), monthOf(c.month, locale)].filter(Boolean).join(' · ')].join('. ').replace(/([.。！!?？])\. /g, '$1 ');
// What can be hung up: each finished scene once a month, the newest first, and not what hangs there already.
export function toShare(visits, mine = []) {
  const hung = new Set(mine.map(c => c.activity + c.month)), seen = new Set(), out = [];
  for (const { activity, date } of [...visits].sort((a, b) => b.date.localeCompare(a.date))) { const month = String(date).slice(0, 7), key = activity + month; if (!Object.hasOwn(SCENES, activity) || hung.has(key) || seen.has(key)) continue; seen.add(key); out.push({ activity, month }); }
  return out;
}

// ---------------------------------------------------------------- the paper: 800 by 1000
export const WIDE = 800, HIGH = 1000;
// As few lines as fit, of nearly the same length, broken between words in every language and best after a comma. Never a full stop at the start of a line.
export function lines(text, locale, width, measure) {
  const parts = [], stays = w => /^[\s,.;:!?…ๆ、。，！？；：’”」』）)]+$/.test(w) || locale === 'ja' && !/[、。]$/.test(parts.at(-1)) && (parts.at(-1) + w).length < 8 && /^([ぁ-ん]{1,2}|でした|ました|ません)$/.test(w);
  for (const { segment } of new Intl.Segmenter(locale, { granularity: 'word' }).segment(text)) if (parts.length && stays(segment)) parts[parts.length - 1] += segment; else parts.push(segment);
  const pause = locale === 'th' ? /\s$/ : /[,.、。，；;]\s*$/, wide = (i, j) => measure(parts.slice(i, j).join('').trim()), all = measure(text); let count = 1, i = 0; for (let j = 1; j <= parts.length; j++) if (j - i > 1 && wide(i, j) > width) { count++; i = j - 1; }
  const best = (i, left) => { if (left === 1) { const w = wide(i, parts.length); return w > width && parts.length - i > 1 ? [Infinity] : [(w * count / all - 1) ** 2, parts.length]; } let out = [Infinity]; for (let j = i + 1; j <= parts.length - left + 1; j++) { const w = wide(i, j); if (w > width && j > i + 1) break; const [cost, ...ends] = best(j, left - 1), c = cost + (w * count / all - 1) ** 2 + (pause.test(parts.slice(i, j).join('')) ? 0 : .3); if (c < out[0]) out = [c, j, ...ends]; } return out; };
  let from = 0; return best(0, count).slice(1).map(end => { const line = parts.slice(from, end).join('').trim(); from = end; return line; });
}
let paper; function sheet() { // the paper is painted once
  if (paper) return paper; paper = document.createElement('canvas'); paper.width = WIDE; paper.height = HIGH; const c = paper.getContext('2d'); let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  c.fillStyle = '#f7ecd6'; c.fillRect(0, 0, WIDE, HIGH); for (let i = 0; i < 900; i++) { const x = rnd() * WIDE, y = rnd() * HIGH, l = 8 + rnd() * 42, a = rnd() * 6.3; c.strokeStyle = rnd() < .5 ? `rgba(255,255,250,${.10 + rnd() * .22})` : `rgba(150,112,64,${.03 + rnd() * .09})`; c.lineWidth = .6 + rnd() * 1.1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + rnd() * 8, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  const g = c.createRadialGradient(WIDE / 2, HIGH / 2, 300, WIDE / 2, HIGH / 2, 700); g.addColorStop(0, 'rgba(255,250,235,.25)'); g.addColorStop(1, 'rgba(170,120,60,.20)'); c.fillStyle = g; c.fillRect(0, 0, WIDE, HIGH); return paper;
}
const pictures = new Map();
export function picture(activity) { if (!pictures.has(activity)) { const i = new Image(); i.src = pictureOf(activity); pictures.set(activity, i.decode().then(() => i, () => null)); } return pictures.get(activity); }
export function paint(canvas, card, locale, image, serif = getComputedStyle(document.documentElement).getPropertyValue('--serif') || 'serif') {
  const c = canvas.getContext('2d'), k = canvas.width / WIDE, X = 44, Y = 44, W = WIDE - 88, H = 548; c.setTransform(k, 0, 0, k, 0, 0); c.drawImage(sheet(), 0, 0);
  if (image) { const s = Math.max(W / image.naturalWidth, H / image.naturalHeight), w = W / s, h = H / s; c.drawImage(image, (image.naturalWidth - w) / 2, (image.naturalHeight - h) / 2, w, h, X, Y, W, H); } else { c.fillStyle = '#d9c39a'; c.fillRect(X, Y, W, H); }
  c.strokeStyle = 'rgba(168,122,52,.85)'; c.lineWidth = 2; c.strokeRect(X - 9, Y - 9, W + 18, H + 18); c.lineWidth = 1; c.strokeRect(20, 20, WIDE - 40, HIGH - 40);
  const cjk = locale === 'zh-Hans' || locale === 'ja', text = sentenceOf(card.sentence, locale); let size = cjk ? 62 : locale === 'th' ? 58 : 66, rows; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#24140a';
  for (; ; size -= 3) { c.font = `400 ${size}px ${serif}`; if ('letterSpacing' in c) c.letterSpacing = cjk ? '3px' : '0px'; rows = lines(text, locale, W - 24, s => c.measureText(s).width); if (rows.length < 3 || size < 50) break; }
  const step = size * (cjk ? 1.36 : locale === 'th' ? 1.45 : 1.18), middle = 752; const ink = (s, x, y, w) => { c.lineWidth = w; c.lineJoin = 'round'; c.strokeStyle = c.fillStyle; c.strokeText(s, x, y); c.fillText(s, x, y); }; // a brush presses a little: the letters must be read from three metres away
  rows.forEach((r, i) => ink(r, WIDE / 2, middle + (i - (rows.length - 1) / 2) * step, 1.5)); if ('letterSpacing' in c) c.letterSpacing = '0px';
  const name = nameOf(card.name, locale), seal = sealOf(card.name, locale), foot = 916; c.font = `400 37px ${serif}`; c.fillStyle = '#5c3f20'; const line = [name, monthOf(card.month, locale)].filter(Boolean).join('  ·  '), wide = c.measureText(line).width, shift = seal ? 36 : 0; ink(line, WIDE / 2 + shift, foot, .8);
  if (seal) { const x = WIDE / 2 + shift - wide / 2 - 68; c.fillStyle = '#b8321c'; c.beginPath(); c.roundRect(x, foot - 27, 50, 52, 4); c.fill(); c.strokeStyle = 'rgba(255,243,226,.7)'; c.lineWidth = 1.6; c.strokeRect(x + 4, foot - 23, 42, 44); c.fillStyle = '#fff3e2'; c.font = `500 34px ${serif}`; c.fillText(seal, x + 25, foot + 1); }
}
