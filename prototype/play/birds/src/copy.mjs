// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title:    ['雪中来客', 'Guests in the snow', 'Des invités dans la neige', 'Invitados en la nieve', 'แขกในหิมะ', '雪の日の客'],
  fish:     ['一把谷子', 'A handful of seed', 'Une poignée de graines', 'Un puñado de semillas', 'เมล็ดพืชหนึ่งกำมือ', 'ひとにぎりの種'],
  virtual:  ['想象中的石桌', 'An imagined table', 'Une table imaginée', 'Una mesa imaginada', 'โต๊ะหินในจินตนาการ', '想像の石の卓'],
  invite:   ['雪后很冷，小鸟在找吃的', 'It is cold after the snow, and small birds are looking for food', 'Il fait froid après la neige, et les petits oiseaux cherchent à manger', 'Hace frío tras la nevada, y los pajaritos buscan comida', 'หลังหิมะตกอากาศหนาว นกตัวน้อยกำลังหาอาหาร', '雪のあとの寒い朝、小鳥が食べものを探しています'],
  inviteHome: ['又下雪了，它们还记得这张石桌', 'It has snowed again, and they remember this table', 'Il a encore neigé, et ils se souviennent de cette table', 'Ha vuelto a nevar, y ellos recuerdan esta mesa', 'หิมะตกอีกแล้ว และพวกมันยังจำโต๊ะนี้ได้', 'また雪が降り、小鳥たちはこの卓を覚えています'],
  enter:    ['走到石桌前', 'Walk up to the table', 'S’approcher de la table', 'Acercarse a la mesa', 'เดินไปที่โต๊ะหิน', '石の卓へ'],
  scatter:  ['撒一小把', 'Scatter a little', 'En semer un peu', 'Esparcir un poco', 'โปรยเล็กน้อย', 'ひとにぎりまく'],
  back:     ['退后几步', 'Step back', 'Reculer un peu', 'Dar unos pasos atrás', 'ถอยออกมา', '少しさがる'],
  leave:    ['悄悄离开', 'Leave quietly', 'Partir sans bruit', 'Irse sin ruido', 'จากไปเงียบ ๆ', 'そっと立ち去る'],
  first:    ['轻点石桌，在雪上撒一小把谷子', 'Touch the table to scatter a little seed on the snow', 'Touchez la table pour semer quelques graines sur la neige', 'Toca la mesa para esparcir unas semillas en la nieve', 'แตะโต๊ะหิน แล้วโปรยเมล็ดพืชลงบนหิมะเล็กน้อย', '卓に触れて、雪の上に種をすこしまきます'],
  some:     ['够几只小鸟吃了。可以再撒一点，也可以退后', 'Enough for a few small birds. Add a little more, or step back', 'Assez pour quelques petits oiseaux. Ajoutez-en un peu, ou reculez', 'Basta para unos pajaritos. Añade un poco más, o da unos pasos atrás', 'พอสำหรับนกตัวน้อยสองสามตัวแล้ว จะโปรยเพิ่มหรือถอยออกมาก็ได้', '小鳥が何羽か食べられます。もうすこしまくか、さがって待ちましょう'],
  plenty:   ['这些就够了。退后几步，它们才敢来', 'That is plenty. Step back, and they will dare to come', 'C’est bien assez. Reculez, et ils oseront venir', 'Con esto sobra. Da unos pasos atrás y se atreverán a venir', 'เท่านี้พอแล้ว ถอยออกมา แล้วพวกมันจะกล้ามา', 'もう十分です。さがれば、安心して来られます'],
  quiet:    ['别出声，等一等', 'Quietly now, and wait', 'Sans bruit, attendez', 'En silencio, espera', 'เงียบ ๆ แล้วรอสักครู่', '静かに、待ってみましょう'],
  one:      ['麻雀先来了，在枝头看着你', 'A sparrow is first. It watches you from the branch', 'Un moineau arrive le premier. Il vous observe de la branche', 'Un gorrión llega primero. Te mira desde la rama', 'นกกระจอกมาก่อน มันมองคุณจากกิ่งไม้', 'まず雀が来て、枝からこちらを見ています'],
  many:     ['一只接着一只，雪地热闹起来', 'One after another, and the snow comes alive', 'L’un après l’autre, et la neige s’anime', 'Uno tras otro, y la nieve cobra vida', 'ทีละตัว ทีละตัว ลานหิมะก็มีชีวิตชีวา', '一羽、また一羽と、雪の上がにぎやかに'],
  rest:     ['它们吃得很香。什么也不用做，看着就好', 'They are eating well. There is nothing to do but watch', 'Ils mangent de bon cœur. Il n’y a rien à faire, juste regarder', 'Comen a gusto. No hay nada que hacer, solo mirar', 'พวกมันกินอย่างอร่อย ไม่ต้องทำอะไร แค่มองดูก็พอ', 'おいしそうに食べています。何もせず、眺めていましょう'],
  shy:      ['它们飞上枝头了，过一会儿又会信你', 'Up to the branch they went. In a while they will trust you again', 'Les voilà sur la branche. Dans un moment, ils vous feront de nouveau confiance', 'Volaron a la rama. En un rato volverán a confiar en ti', 'พวกมันบินขึ้นกิ่งไม้ อีกสักครู่ก็จะไว้ใจคุณอีก', '枝へ飛びました。しばらくすれば、また信じてくれます'],
  wish:     ['愿寒冷的日子里，也有人记得你', 'On cold days, may somebody remember you too', 'Les jours de froid, que quelqu’un pense aussi à vous', 'En los días fríos, que alguien se acuerde también de ti', 'ในวันที่หนาวเหน็บ ขอให้มีคนนึกถึงคุณเช่นกัน', '寒い日には、あなたのことも誰かが思っていますように'],
  gone:     ['有一只，还舍不得走', 'One of them is in no hurry to leave', 'L’un d’eux n’est pas pressé de partir', 'Uno de ellos no tiene prisa por irse', 'มีตัวหนึ่งยังไม่อยากไป', '一羽だけ、まだ帰りたくないようです'],
  goneNote: ['这张石桌是想象的。真的喂鸟，天冷时才喂，少放一点，地方要干净', 'This table is imagined. If you feed real birds, do it in the cold months, a little at a time, in a clean place', 'Cette table est imaginée. Pour nourrir de vrais oiseaux, faites-le par temps froid, peu à la fois, dans un endroit propre', 'Esta mesa es imaginada. Si alimentas aves de verdad, hazlo en los meses fríos, poco a poco y en un lugar limpio', 'โต๊ะนี้เป็นเพียงจินตนาการ หากให้อาหารนกจริง ๆ ควรให้ในหน้าหนาว ครั้งละน้อย ในที่สะอาด', 'この卓は想像のものです。本物の小鳥にあげるときは、寒い季節だけ、すこしずつ、清潔な場所で'],
  sound:    ['听雪地的声音', 'Hear the snow garden', 'Entendre le jardin de neige', 'Oír el jardín nevado', 'ฟังเสียงสวนหิมะ', '雪の庭の音を聴く'],
  home:     ['返回', 'Go back', 'Retour', 'Volver', 'กลับ', '戻る'],
  cardLine: ['在想象中的东湖边，雪上一把谷子，来了六位客人', 'By an imagined East Lake: a handful of seed on the snow, and six guests', 'Près d’un lac de l’Est imaginé : une poignée de graines sur la neige, et six invités', 'Junto a un lago del Este imaginado: un puñado de semillas en la nieve, y seis invitados', 'ริมทะเลสาบตงหูในจินตนาการ เมล็ดพืชหนึ่งกำมือบนหิมะ กับแขกหกตัว', '想像の東湖のほとり、雪の上のひとにぎりの種に、六羽の客']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
