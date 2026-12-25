// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title:    ['一呼一吸', 'Breathing', 'Respirer', 'Respirar', 'หายใจ', '呼吸'],
  place:    ['蓝色的海湾', 'The blue bay', 'La baie bleue', 'La bahía azul', 'อ่าวสีคราม', '青い入り江'],
  fish:     ['会发光的海', 'A sea that glows', 'Une mer qui luit', 'Un mar que brilla', 'ทะเลที่เรืองแสง', '光る海'],
  virtual:  ['想象中的海', 'An imagined sea', 'Une mer imaginée', 'Un mar imaginado', 'ทะเลในจินตนาการ', '想像の海'],
  invite:   ['天快黑了，小船上的灯已经亮起来', 'Night is near, and the lamp in the little boat is already lit', 'La nuit approche, et la lampe de la petite barque est déjà allumée', 'La noche se acerca y la lámpara de la barca ya está encendida', 'ใกล้ค่ำแล้ว โคมบนเรือลำน้อยสว่างอยู่', '日が暮れて、小舟の灯がともりました'],
  inviteHome: ['海还记得你，灯也还亮着', 'The sea remembers you, and the lamp is still lit', 'La mer se souvient de vous, et la lampe brille encore', 'El mar te recuerda y la lámpara sigue encendida', 'ทะเลยังจำคุณได้ และโคมยังสว่างอยู่', '海はあなたを覚えています。灯もそのままに'],
  waking:   ['海正在醒来', 'The sea is waking', 'La mer s’éveille', 'El mar está despertando', 'ทะเลกำลังตื่น', '海が目を覚ましています'],
  enter:    ['走到海边', 'Walk to the water', 'M’approcher de l’eau', 'Acercarme al agua', 'เดินไปริมทะเล', '波打ち際へ'],
  breathe:  ['按住，吸气', 'Hold and breathe in', 'Maintenir et inspirer', 'Mantener e inhalar', 'กดค้าง หายใจเข้า', '押したまま、吸う'],
  letgo:    ['松开，呼气', 'Let go and breathe out', 'Relâcher et expirer', 'Soltar y exhalar', 'ปล่อยมือ หายใจออก', '離して、吐く'],
  breatheCalm: ['呼吸一次', 'Take one breath', 'Prendre une respiration', 'Respirar una vez', 'หายใจหนึ่งครั้ง', 'ひと呼吸'],
  ready:    ['海会跟着你的呼吸走，快慢都可以', 'The sea follows your breath, at whatever pace is yours', 'La mer suit votre souffle, à votre rythme', 'El mar sigue tu respiración, a tu propio ritmo', 'ทะเลจะไหลตามลมหายใจของคุณ จะช้าหรือเร็วก็ได้', '海はあなたの息についてきます。速さは気にせずに'],
  alone:    ['不想动也可以，海自己也会呼吸', 'You can also just watch. The sea breathes by itself', 'Vous pouvez aussi regarder. La mer respire toute seule', 'También puedes solo mirar. El mar respira por sí mismo', 'แค่นั่งมองก็ได้ ทะเลหายใจเองได้', '見ているだけでも大丈夫。海はひとりで息をしています'],
  rising:   ['潮水慢慢涨上来了', 'The tide is slowly coming in', 'La marée monte doucement', 'La marea sube poco a poco', 'น้ำค่อย ๆ ขึ้นแล้ว', '潮がゆっくり満ちてきました'],
  near:     ['小船快要浮起来了', 'The little boat is almost afloat', 'La petite barque va bientôt flotter', 'La barca está a punto de flotar', 'เรือลำน้อยใกล้จะลอยแล้ว', '小舟がもうすぐ浮かびます'],
  rest:     ['船浮起来了。想待多久，就待多久', 'The boat is afloat. Stay as long as you like', 'La barque flotte. Restez aussi longtemps que vous voulez', 'La barca flota. Quédate cuanto quieras', 'เรือลอยแล้ว อยู่นานเท่าที่ใจต้องการ', '舟が浮かびました。好きなだけここにいてください'],
  board:    ['踏上小船', 'Step into the boat', 'Monter dans la barque', 'Subir a la barca', 'ก้าวขึ้นเรือ', '小舟に乗る'],
  wish:     ['愿你在自己的呼吸里，找到一片海', 'May you find a quiet sea in your own breath', 'Puisses-tu trouver une mer calme dans ton souffle', 'Que encuentres un mar tranquilo en tu respiración', 'ขอให้เธอพบทะเลอันเงียบสงบในลมหายใจของตัวเอง', 'あなたの息のなかに、静かな海がありますように'],
  gone:     ['远处，也有谁在呼吸', 'Far away, someone else is breathing too', 'Au loin, quelqu’un d’autre respire aussi', 'A lo lejos, alguien más también respira', 'ไกลออกไป ก็มีใครบางคนกำลังหายใจ', '遠くで、だれかも息をしています'],
  goneNote: ['这片海一直在，什么时候来都可以', 'This sea is always here. Come back whenever you like', 'Cette mer est toujours là. Revenez quand vous voudrez', 'Este mar siempre está aquí. Vuelve cuando quieras', 'ทะเลนี้อยู่ตรงนี้เสมอ กลับมาเมื่อไรก็ได้', 'この海はいつもここに。いつでもどうぞ'],
  paused:   ['海停在这一刻', 'The sea is holding still', 'La mer reste immobile', 'El mar está en calma', 'ทะเลหยุดอยู่ในช่วงเวลานี้', '海はこのまま止まっています'],
  sound:    ['听海的声音', 'Hear the sea', 'Écouter la mer', 'Oír el mar', 'ฟังเสียงทะเล', '海の音を聴く'],
  map:      ['返回', 'Go back', 'Retour', 'Volver', 'กลับ', '戻る'],
  cardLine: ['在想象中的海湾，我慢慢呼吸，海水为你亮了起来', 'In an imagined bay I breathed slowly, and the sea lit up for you', 'Dans une baie imaginée, j’ai respiré doucement et la mer s’est éclairée pour toi', 'En una bahía imaginada respiré despacio y el mar se iluminó para ti', 'ในอ่าวแห่งจินตนาการ ฉันหายใจช้า ๆ แล้วทะเลก็ส่องแสงเพื่อเธอ', '想像の入り江でゆっくり息をすると、海があなたのために光りました']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
