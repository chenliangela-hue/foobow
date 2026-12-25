// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title:    ['一炷香', 'Incense', 'Encens', 'Incienso', 'ธูปหนึ่งดอก', 'お香'],
  place:    ['夜里的书斋', 'The night study', 'Le cabinet de nuit', 'El estudio de noche', 'ห้องหนังสือยามค่ำ', '夜の書斎'],
  fish:     ['一缕香', 'A thread of smoke', 'Un fil de fumée', 'Un hilo de humo', 'ควันธูปหนึ่งสาย', 'ひとすじの煙'],
  virtual:  ['想象中的房间', 'An imagined room', 'Une pièce imaginée', 'Una habitación imaginada', 'ห้องในจินตนาการ', '想像の部屋'],
  invite:   ['夜深了，烛还亮着，香炉像一座小山', 'It is late. A candle burns beside a little mountain of bronze', 'Il est tard. Une bougie veille près d’une petite montagne de bronze', 'Es tarde. Una vela arde junto a una pequeña montaña de bronce', 'ดึกแล้ว เทียนยังส่องอยู่ข้างภูเขาทองสัมฤทธิ์ลูกน้อย', '夜は更けて、青銅の小さな山のそばに灯がひとつ'],
  inviteHome: ['上次的香气，还留在房间里', 'The scent of your last visit still lingers here', 'Le parfum de votre dernière visite flotte encore ici', 'El aroma de tu última visita sigue aquí', 'กลิ่นหอมจากครั้งก่อนยังอยู่ในห้องนี้', '前の香りが、まだこの部屋に残っています'],
  waking:   ['烛光正在亮起来', 'The candle is growing brighter', 'La bougie s’éclaire peu à peu', 'La vela se va encendiendo', 'แสงเทียนกำลังสว่างขึ้น', '灯りが明るくなってきました'],
  enter:    ['坐到案前', 'Sit at the table', 'M’asseoir à la table', 'Sentarme a la mesa', 'นั่งลงที่โต๊ะ', '机の前に坐る'],
  choose:   ['檀香、沉香、梅花香。挑一味，它会带来不同的清晨', 'Sandalwood, agarwood or plum. Each one opens on a different morning', 'Santal, bois d’agar ou prunier. Chacun s’ouvre sur un autre matin', 'Sándalo, agar o ciruelo. Cada uno trae otra mañana', 'ไม้จันทน์ กฤษณา หรือดอกบ๊วย แต่ละกลิ่นพาไปสู่เช้าที่ต่างกัน', '白檀、沈香、梅の香。選んだ香りで、朝の色が変わります'],
  take:     ['点这一味', 'Light this one', 'Allumer celui-ci', 'Encender este', 'จุดกลิ่นนี้', 'これを焚く'],
  kindle:   ['借一点烛火', 'Borrow a little fire from the candle', 'Empruntez un peu de feu à la bougie', 'Toma un poco de fuego de la vela', 'ขอไฟจากเทียนสักนิด', '灯から火を少しもらって'],
  ready:    ['手停下来，烟就会慢慢变直', 'When your hand rests, the smoke grows straight', 'Quand la main se pose, la fumée se redresse', 'Cuando la mano descansa, el humo se endereza', 'เมื่อมือหยุดนิ่ง ควันจะค่อย ๆ ตรงขึ้น', '手をとめると、煙はまっすぐになっていきます'],
  stirred:  ['烟正跟着你的手走', 'The smoke is following your hand', 'La fumée suit votre main', 'El humo sigue tu mano', 'ควันกำลังลอยตามมือคุณ', '煙があなたの手についていきます'],
  heard:    ['炉里的火亮了一下', 'The ember glows for a moment', 'La braise rougeoie un instant', 'La brasa brilla un momento', 'ถ่านในกระถางสว่างขึ้นครู่หนึ่ง', '炉の火がふっと明るくなりました'],
  pace:     ['什么都不用做，云会自己聚拢来', 'There is nothing you need to do. The clouds gather by themselves', 'Il n’y a rien à faire. Les nuages s’assemblent d’eux-mêmes', 'No hace falta hacer nada. Las nubes se juntan solas', 'ไม่ต้องทำอะไรเลย เมฆจะค่อย ๆ รวมตัวเอง', '何もしなくて大丈夫。雲はひとりでに集まってきます'],
  quiet:    ['小山脚下，已经是一片云海', 'A sea of clouds lies at the foot of the little mountain', 'Une mer de nuages s’étend au pied de la petite montagne', 'Un mar de nubes se extiende al pie de la pequeña montaña', 'ที่เชิงเขาลูกน้อย ทะเลหมอกแผ่ออกไปแล้ว', '小さな山のふもとに、雲の海が広がっています'],
  breathe:  ['轻轻吹一口气', 'Blow softly', 'Souffler doucement', 'Soplar con suavidad', 'เป่าเบา ๆ', 'そっと息を吹く'],
  rest:     ['云聚好了。想坐多久，就坐多久', 'The clouds have gathered. Stay as long as you like', 'Les nuages sont là. Restez aussi longtemps que vous voulez', 'Las nubes ya están aquí. Quédate cuanto quieras', 'เมฆมารวมกันแล้ว นั่งนานเท่าที่ใจต้องการ', '雲が集まりました。好きなだけどうぞ'],
  rise:     ['走进这座山', 'Go into the mountain', 'Entrer dans la montagne', 'Entrar en la montaña', 'เข้าไปในภูเขา', '山の中へ'],
  wish:     ['愿你的心，像无风时的烟', 'May your heart be like smoke when there is no wind', 'Que ton cœur soit comme la fumée quand il n’y a pas de vent', 'Que tu corazón sea como el humo cuando no hay viento', 'ขอให้ใจเธอเป็นดั่งควันในยามไร้ลม', 'あなたの心が、風のない日の煙のようでありますように'],
  gone:     ['云开，山在', 'The mountain remains', 'La montagne demeure', 'La montaña permanece', 'เมฆเปิด ภูเขายังอยู่', '雲はひらき、山はここに'],
  goneNote: ['香炉还在案上，什么时候来都可以', 'The censer stays on the table. Come back whenever you like', 'Le brûle-parfum reste sur la table. Revenez quand vous voudrez', 'El incensario sigue en la mesa. Vuelve cuando quieras', 'กระถางธูปยังอยู่บนโต๊ะ กลับมาเมื่อไรก็ได้', '香炉は机の上に。いつでもどうぞ'],
  paused:   ['烟停在半空', 'The smoke is holding still', 'La fumée reste suspendue', 'El humo está suspendido', 'ควันหยุดค้างกลางอากาศ', '煙は宙で止まっています'],
  sound:    ['听房间里的声音', 'Hear the room', 'Écouter la pièce', 'Oír la habitación', 'ฟังเสียงในห้อง', '部屋の音を聴く'],
  map:      ['返回', 'Go back', 'Retour', 'Volver', 'กลับ', '戻る'],
  cardLine: ['在想象中的书斋里，为你点了一炷香，看着烟慢慢变直', 'In an imagined study I lit incense for you, and watched the smoke grow straight', 'Dans un cabinet imaginé, j’ai allumé de l’encens pour toi et regardé la fumée se redresser', 'En un estudio imaginado encendí incienso por ti y miré cómo el humo se enderezaba', 'ในห้องหนังสือในจินตนาการ ฉันจุดธูปเพื่อเธอ แล้วมองควันค่อย ๆ ตรงขึ้น', '想像の書斎で、あなたを思って香を焚き、煙がまっすぐになるのを見ていました']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
