// The names a person can choose from. The account keeps the number only, so the name is read in every language, and nobody writes a name of their own.
// Add new ones at the end (database/migrations/0006_accounts.sql allows 0 to 15) and never change the order.
const LOCALES = ['zh-Hans', 'en', 'fr', 'es', 'th', 'ja'];
const LIST = [ // the one character on the seal: Chinese, Japanese · then the name in each language
  ['鹭鷺', '静鹭', 'Quiet Heron', 'Héron paisible', 'Garza serena', 'กระสาสงบ', '静かな鷺'],
  ['荷蓮', '晚荷', 'Evening Lotus', 'Lotus du soir', 'Loto del atardecer', 'บัวยามเย็น', '夕べの蓮'],
  ['松松', '松风', 'Pine Wind', 'Vent des pins', 'Viento entre pinos', 'ลมสน', '松の風'],
  ['舟舟', '月舟', 'Moon Boat', 'Barque de lune', 'Barca de luna', 'เรือจันทร์', '月の舟'],
  ['石石', '溪石', 'Stream Stone', 'Pierre du ruisseau', 'Piedra del arroyo', 'หินลำธาร', '小川の石'],
  ['梅梅', '雪梅', 'Snow Plum', 'Prunier sous la neige', 'Ciruelo en la nieve', 'เหมยกลางหิมะ', '雪の梅'],
  ['竹竹', '竹露', 'Bamboo Dew', 'Rosée de bambou', 'Rocío de bambú', 'น้ำค้างบนไผ่', '竹の露'],
  ['云雲', '云山', 'Cloud Hill', 'Colline aux nuages', 'Colina de nubes', 'เขาเมฆ', '雲の山'],
  ['燕燕', '归燕', 'Returning Swallow', 'Hirondelle de retour', 'Golondrina que vuelve', 'นางแอ่นคืนรัง', '帰り燕'],
  ['枫楓', '秋枫', 'Autumn Maple', 'Érable d’automne', 'Arce de otoño', 'เมเปิลฤดูใบไม้ร่วง', '秋の楓'],
  ['钟鐘', '晨钟', 'Morning Bell', 'Cloche du matin', 'Campana del alba', 'ระฆังยามเช้า', '朝の鐘'],
  ['灯灯', '湖灯', 'Lake Lamp', 'Lampe du lac', 'Lámpara del lago', 'โคมริมทะเลสาบ', '湖の灯'],
  ['鹤鶴', '白鹤', 'White Crane', 'Grue blanche', 'Grulla blanca', 'กระเรียนขาว', '白い鶴'],
  ['兰蘭', '幽兰', 'Valley Orchid', 'Orchidée du vallon', 'Orquídea del valle', 'กล้วยไม้ในหุบเขา', '谷の蘭'],
  ['桂桂', '桂香', 'Osmanthus Air', 'Parfum d’osmanthus', 'Aroma de osmanto', 'กลิ่นหอมหมื่นลี้', '桂の香り'],
  ['雨雨', '春雨', 'Spring Rain', 'Pluie de printemps', 'Lluvia de primavera', 'ฝนใบไม้ผลิ', '春の雨']
];
export const COUNT = LIST.length;
export const nameOf = (n, locale) => LIST[n]?.[1 + Math.max(0, LOCALES.indexOf(locale))] ?? null;
export const sealOf = (n, locale) => LIST[n]?.[0][locale === 'ja' ? 1 : 0] ?? null;
