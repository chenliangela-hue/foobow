// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title:    ['观荷', 'Morning lotus', 'Lotus du matin', 'Loto de la mañana', 'บัวยามเช้า', '観蓮'],
  fish:     ['观荷', 'Morning lotus', 'Lotus du matin', 'Loto de la mañana', 'บัวยามเช้า', '観蓮'],
  virtual:  ['虚拟场景', 'A virtual place', 'Un lieu virtuel', 'Un lugar virtual', 'สถานที่เสมือนจริง', 'バーチャルの風景'],
  invite:   ['清晨，花瓣上还留着露水', 'Early morning, dew still on the petals', 'Au petit matin, la rosée est encore là', 'De mañana, aún hay rocío en los pétalos', 'ยามเช้า น้ำค้างยังอยู่บนกลีบบัว', '朝、花びらにまだ露が残っています'],
  enter:    ['走近荷花', 'Come closer', 'S’approcher', 'Acércate', 'เข้าไปใกล้ ๆ', '蓮のそばへ'],
  look:     ['露水正停在花瓣上', 'Dew is resting on the petals', 'La rosée repose sur les pétales', 'El rocío descansa en los pétalos', 'น้ำค้างกำลังพักอยู่บนกลีบบัว', '花びらの上で、露が休んでいます'],
  touch:    ['轻触花瓣', 'Touch a petal', 'Effleurer un pétale', 'Tocar un pétalo', 'แตะกลีบบัว', '花びらに触れる'],
  rolling:  ['看这滴露水', 'Watch the dewdrop', 'Regardez la goutte', 'Mira la gota', 'มองตามหยดน้ำค้าง', '露のゆくえを見て'],
  ringing:  ['涟漪散开了，想看多久都可以', 'The ring is spreading. Stay as long as you like', 'L’onde s’élargit. Restez autant que vous voulez', 'La onda se abre. Quédate cuanto quieras', 'ระลอกน้ำกำลังแผ่ออก อยู่ดูนานเท่าไรก็ได้', '波紋が広がります。好きなだけどうぞ'],
  more:     ['再碰一片', 'Another petal', 'Un autre pétale', 'Otro pétalo', 'แตะอีกกลีบ', 'もう一枚'],
  follow:   ['抬头看看湖', 'Look up at the lake', 'Lever les yeux vers le lac', 'Mirar hacia el lago', 'เงยหน้ามองทะเลสาบ', '湖へ目を上げる'],
  wish:     ['愿你这一天，清亮如露', 'May your day be as clear as dew', 'Que ta journée soit claire comme la rosée', 'Que tu día sea claro como el rocío', 'ขอให้วันของเธอใสดังน้ำค้าง', 'あなたの一日が、露のように澄みますように'],
  gone:     ['天亮了', 'It is morning', 'Il fait jour', 'Ya es de día', 'เช้าแล้ว', '朝になりました'],
  goneNote: ['湖水记得这一圈涟漪', 'The lake remembers the ripple', 'Le lac se souvient de l’onde', 'El lago recuerda la onda', 'ทะเลสาบยังจำระลอกน้ำนั้นได้', '湖はあの波紋を覚えています'],
  cardLine: ['在东湖，为你看了一朵清晨的荷花', 'At East Lake I watched a morning lotus for you', 'Au lac de l’Est, j’ai regardé un lotus pour toi', 'En el lago del Este miré un loto por ti', 'ที่ทะเลสาบตงหู ฉันชมดอกบัวยามเช้าแทนเธอ', '東湖で、あなたのために朝の蓮を見ました']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
