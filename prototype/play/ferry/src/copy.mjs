// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
// The old woman is nobody in particular, and the ferry is imagined. Nothing here promises a reward for helping her.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  place:    ['汉口江边', 'Hankou riverside', 'Rive de Hankou', 'Ribera de Hankou', 'ริมน้ำฮั่นโข่ว', '漢口の川辺'],
  title:    ['渡口', 'The old ferry', 'Le vieux bac', 'La vieja barca', 'เรือข้ามฟากลำเก่า', '渡し舟'],
  fish:     ['一程江水', 'One crossing', 'Une traversée', 'Una travesía', 'ข้ามฟากหนึ่งครั้ง', 'ひと渡り'],
  virtual:  ['想象中的渡口', 'An imagined ferry', 'Un bac imaginé', 'Una barca imaginada', 'ท่าเรือในจินตนาการ', '想像の渡し場'],
  invite:   ['天还没亮，一位老人提着灯，想到对岸去', 'Before dawn, an old woman with a lantern hopes to reach the other side', 'Avant l’aube, une vieille dame à la lanterne voudrait passer sur l’autre rive', 'Antes del alba, una anciana con un farol quiere llegar a la otra orilla', 'ก่อนรุ่งสาง หญิงชราถือโคมอยากข้ามไปอีกฝั่ง', '夜明け前、灯りを持ったおばあさんが向こう岸へ渡りたがっています'],
  inviteHome: ['又是天亮以前，灯还亮在船头', 'Before dawn once more, and the lantern is lit in the bow', 'De nouveau avant l’aube, la lanterne brille à la proue', 'Otra vez antes del alba, y el farol brilla en la proa', 'ก่อนรุ่งสางอีกครั้ง โคมยังสว่างอยู่หัวเรือ', 'また夜明け前。舳先に灯りがともっています'],
  enter:    ['解开缆绳', 'Untie the boat', 'Détacher la barque', 'Soltar la barca', 'แก้เชือกผูกเรือ', '舟をほどく'],
  row:      ['摇一橹', 'Move the oar', 'Donner un coup de rame', 'Mover el remo', 'โยกพายหนึ่งครั้ง', 'ひと漕ぎする'],
  leave:    ['向她挥挥手', 'Wave to her', 'Lui faire signe', 'Saludarla con la mano', 'โบกมือให้เธอ', '手をふる'],
  first:    ['把橹轻轻推向一边，再推回来', 'Push the oar gently to one side, then back again', 'Poussez doucement la rame d’un côté, puis de l’autre', 'Empuja el remo con suavidad a un lado y luego al otro', 'ดันพายเบา ๆ ไปข้างหนึ่ง แล้วดันกลับมา', '櫓を片側へそっと押し、また戻します'],
  slow:     ['“不急，慢慢来”', '“No hurry. Take your time”', '« Rien ne presse. Prenez votre temps »', '«No hay prisa. Ve con calma»', '“ไม่ต้องรีบ ค่อย ๆ ไปนะ”', '「急がなくていいよ。ゆっくりね」'],
  child:    ['“女儿的灶火，这会儿该生起来了”', '“My daughter will be lighting the stove about now”', '« Ma fille doit être en train d’allumer le poêle »', '«Mi hija estará encendiendo la cocina ahora»', '“ป่านนี้ลูกสาวคงกำลังก่อไฟในครัว”', '「娘が、いまごろかまどに火を入れているよ」'],
  dawn:     ['“你看，天亮了”', '“Look, it is getting light”', '« Regardez, le jour se lève »', '«Mira, ya amanece»', '“ดูสิ ฟ้าสางแล้ว”', '「ほら、夜が明けるよ」'],
  land:     ['“到了。谢谢你送我这一程”', '“Here we are. Thank you for bringing me across”', '« Nous y voilà. Merci de m’avoir fait traverser »', '«Ya llegamos. Gracias por traerme»', '“ถึงแล้ว ขอบใจที่มาส่งนะ”', '「着いたね。送ってくれてありがとう」'],
  ashore:   ['船板上，她留了一个柿子给你', 'She has left a persimmon for you in the boat', 'Elle vous a laissé un kaki dans la barque', 'Te ha dejado un caqui en la barca', 'เธอวางลูกพลับไว้ให้คุณบนเรือหนึ่งลูก', '舟に、柿がひとつ置いてありました'],
  wish:     ['渡人一程，自己也过了江', 'Bringing someone across, you crossed the river too', 'En faisant passer quelqu’un, vous avez traversé aussi', 'Al llevar a alguien, tú también cruzaste el río', 'ส่งใครสักคนข้ามฟาก เราก็ได้ข้ามแม่น้ำด้วย', '人を渡して、自分も川を越えました'],
  gone:     ['江上的雾散了', 'The mist has lifted from the river', 'La brume s’est levée sur le fleuve', 'La niebla se ha ido del río', 'หมอกบนแม่น้ำจางหายแล้ว', '川の霧が晴れました'],
  goneNote: ['身边若有人等着搭把手，一点点就好。今天轮到你歇着，也很好', 'If somebody near you could use a hand, a little is enough. And if today is your day to rest, that is good too', 'Si quelqu’un près de vous a besoin d’un coup de main, un peu suffit. Et si c’est votre jour de repos, c’est bien aussi', 'Si alguien cerca necesita una mano, con un poco basta. Y si hoy te toca descansar, también está bien', 'ถ้าคนใกล้ตัวอยากได้คนช่วย เพียงเล็กน้อยก็พอ และถ้าวันนี้เป็นวันพักของคุณ ก็ดีเหมือนกัน', '近くに手を借りたい人がいたら、ほんの少しで十分です。今日は休む日でも、それもいいのです'],
  sound:    ['听江水的声音', 'Hear the river', 'Entendre le fleuve', 'Oír el río', 'ฟังเสียงแม่น้ำ', '川の音を聴く'],
  again:    ['再渡一程', 'Cross once more', 'Traverser encore', 'Cruzar otra vez', 'ข้ามฟากอีกครั้ง', 'もう一度渡る'],
  home:     ['返回', 'Go back', 'Retour', 'Volver', 'กลับ', '戻る'],
  cardLine: ['在想象中的渡口，天亮以前，送一位老人过了江', 'At an imagined ferry, before dawn: an old woman brought safely across', 'À un bac imaginé, avant l’aube : une vieille dame menée sur l’autre rive', 'En una barca imaginada, antes del alba: una anciana llevada a la otra orilla', 'ที่ท่าเรือในจินตนาการ ก่อนรุ่งสาง ได้ส่งหญิงชราข้ามแม่น้ำ', '想像の渡し場で、夜明け前、おばあさんを向こう岸へ送りました']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
