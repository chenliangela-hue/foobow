// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title:    ['转经轮', 'Prayer wheel', 'Moulin à prières', 'Rueda de oración', 'กงล้อมนตรา', 'マニ車'],
  place:    ['雪山下的小亭', 'The pavilion below the snow', 'Le pavillon sous les neiges', 'El pabellón bajo la nieve', 'ศาลาใต้ภูเขาหิมะ', '雪山のふもとの東屋'],
  fish:     ['一座转经轮', 'One prayer wheel', 'Un moulin à prières', 'Una rueda de oración', 'กงล้อมนตราหนึ่งองค์', 'ひとつのマニ車'],
  virtual:  ['想象中的雪山', 'An imagined mountain', 'Une montagne imaginée', 'Una montaña imaginada', 'ภูเขาในจินตนาการ', '想像の雪山'],
  invite:   ['天还没亮，雪山在等第一缕光', 'Before dawn, the mountain waits for the first light', 'Avant l’aube, la montagne attend la première lueur', 'Antes del alba, la montaña espera la primera luz', 'ฟ้ายังไม่สาง ภูเขาหิมะรอแสงแรก', '夜明け前、雪山は最初の光を待っています'],
  inviteHome: ['风还在替你转着它', 'The wind has kept it turning for you', 'Le vent l’a fait tourner pour vous', 'El viento la ha seguido girando por ti', 'สายลมยังช่วยหมุนมันแทนคุณอยู่', '風が、あなたの代わりに回していました'],
  waking:   ['雪山正在醒来', 'The mountain is waking', 'La montagne s’éveille', 'La montaña está despertando', 'ภูเขากำลังตื่น', '雪山が目を覚ましています'],
  enter:    ['走到经轮前', 'Walk to the wheel', 'M’approcher du moulin', 'Acercarme a la rueda', 'เดินไปหากงล้อ', 'マニ車のそばへ'],
  push:     ['轻轻推一下', 'Turn the wheel', 'Faire tourner', 'Girar la rueda', 'หมุนกงล้อเบา ๆ', 'そっと回す'],
  wind:     ['让风来转', 'Let the wind turn it', 'Laisser faire le vent', 'Dejar que gire el viento', 'ให้สายลมช่วยหมุน', '風にまかせる'],
  ready:    ['往左轻轻推，经轮顺着太阳的方向转', 'Push it gently to the left. It turns the way the sun goes', 'Poussez doucement vers la gauche. Il tourne comme le soleil', 'Empújala suavemente hacia la izquierda. Gira como el sol', 'ผลักเบา ๆ ไปทางซ้าย กงล้อหมุนตามทางของดวงอาทิตย์', '左へそっと押すと、太陽と同じ向きに回ります'],
  first:    ['第一缕光，落在最高的雪峰上', 'The first light touches the highest snow', 'La première lueur touche la plus haute neige', 'La primera luz toca la nieve más alta', 'แสงแรกแตะยอดหิมะที่สูงที่สุด', '最初の光が、いちばん高い雪に届きました'],
  down:     ['光顺着雪山，慢慢走下来', 'The light walks slowly down the mountain', 'La lumière descend lentement la montagne', 'La luz baja despacio por la montaña', 'แสงค่อย ๆ เดินลงมาตามภูเขา', '光が雪山をゆっくり降りてきます'],
  clouds:   ['云海也快亮了', 'Soon it will reach the sea of clouds', 'Bientôt elle atteindra la mer de nuages', 'Pronto llegará al mar de nubes', 'อีกไม่นานแสงจะถึงทะเลหมอก', 'もうすぐ雲の海にも届きます'],
  wrong:    ['它顺着太阳转。往左，轻轻推', 'It turns with the sun. Gently, to the left', 'Il tourne avec le soleil. Doucement, vers la gauche', 'Gira con el sol. Suavemente, hacia la izquierda', 'มันหมุนตามดวงอาทิตย์ ผลักไปทางซ้ายเบา ๆ', '太陽と同じ向きに。左へ、そっと'],
  rest:     ['光快到你这里了。松开手，让它自己转', 'The light has almost reached you. Let go, and let it turn', 'La lumière est presque là. Lâchez, il tournera tout seul', 'La luz casi llega hasta ti. Suelta, y deja que gire', 'แสงใกล้ถึงคุณแล้ว ปล่อยมือ ให้มันหมุนเอง', '光はもうすぐここへ。手を離して、回るにまかせて'],
  wait:     ['等光来', 'Wait for the light', 'Attendre la lumière', 'Esperar la luz', 'รอแสง', '光を待つ'],
  wish:     ['愿这光，也照到你心里想着的人', 'May this light also reach the one you are thinking of', 'Que cette lumière atteigne aussi la personne à qui tu penses', 'Que esta luz llegue también a quien llevas en el corazón', 'ขอให้แสงนี้ส่องถึงคนที่เธอคิดถึงด้วย', 'この光が、あなたの想う人にも届きますように'],
  gone:     ['光走了很远，来到你这里', 'The light came a long way to you', 'La lumière a fait un long chemin jusqu’à vous', 'La luz ha hecho un largo camino hasta ti', 'แสงเดินทางมาไกล จนถึงคุณ', '光は遠くから、あなたのもとへ'],
  goneNote: ['风会替你，让它慢慢转下去', 'The wind will keep it turning for you', 'Le vent continuera de le faire tourner pour vous', 'El viento la seguirá girando por ti', 'สายลมจะช่วยหมุนมันต่อไปแทนคุณ', '風があなたの代わりに、ゆっくり回し続けます'],
  paused:   ['雪山停在这一刻', 'The mountain is holding still', 'La montagne reste immobile', 'La montaña está en calma', 'ภูเขาหยุดอยู่ในช่วงเวลานี้', '雪山はこのまま止まっています'],
  sound:    ['听山上的声音', 'Hear the mountain', 'Écouter la montagne', 'Oír la montaña', 'ฟังเสียงบนภูเขา', '山の音を聴く'],
  map:      ['返回', 'Go back', 'Retour', 'Volver', 'กลับ', '戻る'],
  cardLine: ['在想象中的雪山下，我轻轻转动经轮，等到了第一缕光', 'Below an imagined mountain I turned a wheel, and the first light came', 'Sous une montagne imaginée, j’ai fait tourner un moulin et la lumière est venue', 'Bajo una montaña imaginada giré una rueda, y llegó la primera luz', 'ใต้ภูเขาในจินตนาการ ฉันหมุนกงล้อเบา ๆ แล้วแสงแรกก็มาถึง', '想像の雪山のふもとでマニ車をそっと回すと、最初の光がやって来ました']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
