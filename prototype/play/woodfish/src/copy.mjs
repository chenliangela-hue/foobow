// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title:    ['木鱼', 'Wooden fish', 'Poisson de bois', 'Pez de madera', 'ปลาไม้', '木魚'],
  place:    ['听雨的茶室', 'The rain room', 'La chambre de pluie', 'La sala de la lluvia', 'ห้องฟังฝน', '雨を聴く茶室'],
  fish:     ['一只木鱼', 'A wooden fish', 'Un poisson de bois', 'Un pez de madera', 'ปลาไม้หนึ่งตัว', 'ひとつの木魚'],
  virtual:  ['想象中的房间', 'An imagined room', 'Une pièce imaginée', 'Una habitación imaginada', 'ห้องในจินตนาการ', '想像の部屋'],
  invite:   ['傍晚下着雨，灯已经亮了', 'Rain at dusk, and the lamp is already lit', 'Il pleut au crépuscule, la lampe est déjà allumée', 'Llueve al anochecer y la lámpara ya está encendida', 'ฝนตกยามค่ำ โคมไฟสว่างแล้ว', '雨の夕暮れ、灯りはもうともっています'],
  inviteHome: ['你上次敲过的木鱼，还在这里', 'The wooden fish you played is still here', 'Le poisson de bois de la dernière fois est toujours là', 'El pez de madera de la última vez sigue aquí', 'ปลาไม้ที่คุณเคยเคาะยังอยู่ตรงนี้', '前に鳴らした木魚が、今もここに'],
  waking:   ['灯光正在亮起来', 'The lamp is growing brighter', 'La lampe s’éclaire peu à peu', 'La lámpara se va encendiendo', 'แสงโคมกำลังสว่างขึ้น', '灯りが明るくなってきました'],
  enter:    ['走到桌边', 'Come to the table', 'Venir à la table', 'Acercarme a la mesa', 'มาที่โต๊ะ', '机のそばへ'],
  choose:   ['三只木鱼，三种声音。挑一只', 'Three wooden fish, three voices. Choose one', 'Trois poissons de bois, trois voix. Choisissez-en un', 'Tres peces de madera, tres voces. Elige uno', 'ปลาไม้สามตัว สามเสียง เลือกสักตัว', '三つの木魚、三つの声。ひとつ選んで'],
  take:     ['就用这一只', 'This one', 'Celui-ci', 'Este', 'ตัวนี้', 'これにします'],
  near:     ['拿起木槌', 'Take up the mallet', 'Prenez le maillet', 'Toma el mazo', 'หยิบไม้เคาะขึ้นมา', '撥を手に取ります'],
  ready:    ['轻轻敲一下，看声音走进雨里', 'Knock softly, and watch the sound go out into the rain', 'Frappez doucement, et regardez le son partir sous la pluie', 'Toca con suavidad y mira cómo el sonido sale a la lluvia', 'เคาะเบา ๆ แล้วดูเสียงเดินทางออกไปในสายฝน', 'そっと打って、音が雨の中へ広がるのを見てください'],
  heard:    ['雨听见了。让声音慢慢走远', 'The rain has heard it. Let the sound go', 'La pluie l’a entendu. Laissez le son s’éloigner', 'La lluvia lo ha oído. Deja que el sonido se aleje', 'ฝนได้ยินแล้ว ปล่อยให้เสียงค่อย ๆ ไกลออกไป', '雨に届きました。音が遠ざかるままに'],
  pace:     ['不用跟着节奏，想停就停', 'There is no rhythm to keep. Stop whenever you like', 'Aucun rythme à suivre. Arrêtez-vous quand vous voulez', 'No hay ritmo que seguir. Para cuando quieras', 'ไม่ต้องตามจังหวะใด หยุดเมื่อไรก็ได้', '拍子は要りません。いつやめてもいいのです'],
  quiet:    ['声音过后的安静里，雨正在变小', 'In the quiet after each knock, the rain grows lighter', 'Dans le calme qui suit, la pluie faiblit', 'En la calma que queda, la lluvia amaina', 'ในความเงียบหลังเสียง ฝนค่อย ๆ ซาลง', '音のあとの静けさに、雨が細くなっていきます'],
  knock:    ['敲一下', 'Knock', 'Frapper', 'Tocar', 'เคาะ', 'ひとつ打つ'],
  listen:   ['只听雨', 'Just listen to the rain', 'Écouter seulement la pluie', 'Solo escuchar la lluvia', 'ฟังแค่เสียงฝน', '雨だけを聴く'],
  listenOn: ['雨会自己停，你只管听着', 'The rain will stop by itself. You can simply listen', 'La pluie cessera d’elle-même. Écoutez, tout simplement', 'La lluvia parará sola. Tú solo escucha', 'ฝนจะหยุดเอง คุณแค่ฟังไปเรื่อย ๆ', '雨はひとりでにやみます。ただ聴いていてください'],
  own:      ['还是我来敲', 'I would like to knock', 'Je préfère frapper', 'Prefiero tocar yo', 'ขอเคาะเองดีกว่า', 'やはり自分で打つ'],
  rest:     ['雨停了。想坐多久，就坐多久', 'The rain has stopped. Stay as long as you like', 'La pluie a cessé. Restez aussi longtemps que vous voulez', 'Ha dejado de llover. Quédate cuanto quieras', 'ฝนหยุดแล้ว นั่งนานเท่าที่ใจต้องการ', '雨がやみました。好きなだけどうぞ'],
  rise:     ['到窗外看看', 'Go and look outside', 'Aller voir dehors', 'Salir a mirar', 'ออกไปดูข้างนอก', '窓の外へ'],
  wish:     ['愿你心里的雨，也慢慢停下来', 'May the rain in you grow quiet too', 'Que la pluie en toi s’apaise aussi', 'Que la lluvia en ti también se calme', 'ขอให้ฝนในใจเธอค่อย ๆ สงบลงเช่นกัน', 'あなたの心の雨も、静かにやみますように'],
  gone:     ['雨过，月明', 'After the rain, the moon', 'Après la pluie, la lune', 'Tras la lluvia, la luna', 'หลังฝน พระจันทร์', '雨あがりの月'],
  goneNote: ['木鱼还在桌上，什么时候来都可以', 'The wooden fish stays on the table. Come back whenever you like', 'Le poisson de bois reste sur la table. Revenez quand vous voudrez', 'El pez de madera sigue en la mesa. Vuelve cuando quieras', 'ปลาไม้ยังอยู่บนโต๊ะ กลับมาเมื่อไรก็ได้', '木魚は机の上に。いつでもどうぞ'],
  paused:   ['雨停在半空', 'The rain is holding still', 'La pluie reste suspendue', 'La lluvia está suspendida', 'สายฝนหยุดค้างกลางอากาศ', '雨は宙で止まっています'],
  sound:    ['听房间里的声音', 'Hear the room', 'Écouter la pièce', 'Oír la habitación', 'ฟังเสียงในห้อง', '部屋の音を聴く'],
  map:      ['返回', 'Go back', 'Retour', 'Volver', 'กลับ', '戻る'],
  cardLine: ['在想象中的茶室里，伴着一只木鱼，为你听雨慢慢停下来', 'In an imagined room, beside a wooden fish, I listened for you until the rain stopped', 'Dans une pièce imaginée, près d’un poisson de bois, j’ai écouté pour toi jusqu’à ce que la pluie cesse', 'En una habitación imaginada, junto a un pez de madera, escuché por ti hasta que dejó de llover', 'ในห้องในจินตนาการ ข้างปลาไม้ตัวหนึ่ง ฉันนั่งฟังฝนเพื่อเธอจนฝนหยุด', '想像の茶室で、木魚のそばに坐り、あなたを思って雨がやむまで聴いていました']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
