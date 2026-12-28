// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
// The letters. A line break is where the brush lifts.
const letters = {
  wind:   ['愿你所行\n皆有清风', 'Wherever you go,\nmay the wind\nbe kind', 'Où que tu ailles,\nque le vent\nte soit doux', 'Donde vayas,\nque el viento\nte sea amable', 'ไม่ว่าไปที่ใด\nขอให้ลมเย็น\nอยู่กับคุณ', 'あなたの行く道に\nやさしい風を'],
  sleep:  ['愿你今夜\n安然入梦', 'May you sleep\nin peace\ntonight', 'Que ta nuit\nsoit calme\net douce', 'Que esta noche\nduermas\nen paz', 'ขอให้คืนนี้\nคุณหลับ\nอย่างสงบ', '今夜あなたが\n安らかに\n眠れますように'],
  lamp:   ['愿你心里\n有灯长明', 'May a lamp\nstay lit\nin your heart', 'Qu’une lampe\nreste allumée\nen ton cœur', 'Que una lámpara\nsiga encendida\nen tu corazón', 'ขอให้มีดวงไฟ\nส่องอยู่\nในใจคุณ', 'あなたの心に\n灯りがひとつ\nともり続けますように'],
  clear:  ['风雨过后\n愿你天晴', 'After the rain,\nmay your sky\nclear', 'Après la pluie,\nque ton ciel\ns’éclaire', 'Tras la lluvia,\nque tu cielo\nse aclare', 'เมื่อฝนผ่านไป\nขอให้ฟ้าของคุณ\nสดใส', '雨のあと\nあなたの空が\n晴れますように'],
  thanks: ['谢谢你\n一直都在', 'Thank you\nfor always\nbeing there', 'Merci\nd’être toujours\nlà', 'Gracias\npor estar\nsiempre', 'ขอบคุณ\nที่อยู่ตรงนี้\nเสมอ', 'いつも\nいてくれて\nありがとう'],
  slow:   ['慢慢来\n不着急', 'Take your time.\nThere is\nno hurry', 'Prends ton temps.\nRien\nne presse', 'Ve despacio.\nNo hay\nprisa', 'ค่อย ๆ ไป\nไม่ต้อง\nรีบ', 'ゆっくりで\n大丈夫'],
  far:    ['山高水远\n有人念你', 'However far,\nsomeone is\nthinking of you', 'Si loin sois-tu,\nquelqu’un\npense à toi', 'Por lejos que estés,\nalguien\npiensa en ti', 'แม้ไกลแค่ไหน\nยังมีคน\nคิดถึงคุณ', 'どんなに遠くても\nあなたを想う\n人がいます'],
  well:   ['愿你平安\n愿你欢喜', 'May you be safe.\nMay you\nbe glad', 'Sois en paix.\nSois\nheureux de vivre', 'Que estés bien.\nQue tengas\nalegría', 'ขอให้คุณ\nปลอดภัย\nและเบิกบาน', '無事でありますように\n笑顔で\nありますように']
};
const rows = {
  title:    ['云中锦书', 'A letter from the clouds', 'Une lettre des nuages', 'Una carta de las nubes', 'จดหมายจากหมู่เมฆ', '雲の上からの手紙'],
  fish:     ['一封信', 'One letter', 'Une lettre', 'Una carta', 'จดหมายหนึ่งฉบับ', '一通の手紙'],
  virtual:  ['想象中的云上楼台', 'An imagined tower above the clouds', 'Une tour imaginée au-dessus des nuages', 'Una torre imaginada sobre las nubes', 'หอในจินตนาการเหนือหมู่เมฆ', '想像の雲上の楼'],
  invite:   ['把一句祝福，折成雁，寄给一个人', 'Fold a blessing into a wild goose, and send it to someone', 'Pliez un vœu en oie sauvage et envoyez-le à quelqu’un', 'Dobla un buen deseo en forma de ganso y envíalo a alguien', 'พับคำอวยพรเป็นห่านป่า แล้วส่งถึงใครสักคน', '祝福のことばを雁に折って、だれかに届けましょう'],
  inviteRead: ['有人托一只雁，给你带来一封信', 'Someone has sent you a letter, carried by a wild goose', 'Quelqu’un vous envoie une lettre, portée par une oie sauvage', 'Alguien te envía una carta, y la trae un ganso', 'มีคนฝากห่านป่านำจดหมายมาถึงคุณ', 'だれかが雁に託して、あなたに手紙を届けました'],
  enter:    ['写一封信', 'Write a letter', 'Écrire une lettre', 'Escribir una carta', 'เขียนจดหมาย', '手紙を書く'],
  enterRead:['等它飞来', 'Wait for it to arrive', 'Attendre son arrivée', 'Esperar a que llegue', 'รอให้มันบินมา', '飛んで来るのを待つ'],
  hush:     ['静静地开始', 'Begin quietly', 'Commencer en silence', 'Empezar en silencio', 'เริ่มอย่างเงียบ ๆ', '静かに始める'],
  prev:     ['上一封', 'Previous letter', 'Lettre précédente', 'Carta anterior', 'ฉบับก่อนหน้า', '前の手紙'],
  next:     ['下一封', 'Next letter', 'Lettre suivante', 'Carta siguiente', 'ฉบับถัดไป', '次の手紙'],
  choose:   ['左右滑动，选一句想说的话', 'Swipe left or right to find the words you mean', 'Glissez à gauche ou à droite pour trouver vos mots', 'Desliza a un lado u otro y elige tus palabras', 'ปัดซ้ายหรือขวา เลือกคำที่อยากบอก', '左右にすべらせて、伝えたいことばを選んで'],
  fold:     ['折成一只雁', 'Fold it into a goose', 'La plier en oie', 'Doblarla en un ganso', 'พับเป็นห่านป่า', '雁に折る'],
  folding:  ['话，折在里面', 'The words are folded inside', 'Les mots sont pliés à l’intérieur', 'Las palabras quedan dentro', 'ถ้อยคำถูกพับไว้ข้างใน', 'ことばは、内側に折りこまれます'],
  ready:    ['想着那个人，然后松开手', 'Think of that person, and let go', 'Pensez à cette personne, puis laissez partir', 'Piensa en esa persona y suelta', 'นึกถึงคนนั้น แล้วปล่อยมือ', 'その人を想って、手を放して'],
  release:  ['放它飞走', 'Let it fly', 'La laisser s’envoler', 'Dejarla volar', 'ปล่อยให้บินไป', '空へ放つ'],
  unfold:   ['再看看信', 'Read it again', 'Relire la lettre', 'Volver a leerla', 'อ่านอีกครั้ง', 'もう一度読む'],
  flight:   ['雁群在等它', 'The others are waiting for it', 'Les autres l’attendent', 'La bandada lo espera', 'ฝูงของมันรออยู่', '仲間が待っています'],
  gone:     ['信，准备好了', 'Your letter is ready', 'Votre lettre est prête', 'Tu carta está lista', 'จดหมายพร้อมแล้ว', '手紙の用意ができました'],
  goneNote: ['把这个链接发给那个人。链接里只有这句话的编号，没有名字，也没有关于你的任何信息', 'Send this link to that person. It holds only which letter you chose: no names, and nothing about you', 'Envoyez ce lien à cette personne. Il indique seulement la lettre choisie : aucun nom, rien sur vous', 'Envía este enlace a esa persona. Solo indica qué carta elegiste: sin nombres y sin nada sobre ti', 'ส่งลิงก์นี้ให้คนนั้น ในลิงก์มีเพียงรหัสของจดหมายที่เลือก ไม่มีชื่อ และไม่มีข้อมูลใด ๆ เกี่ยวกับคุณ', 'このリンクをその人へ。含まれるのは選んだ手紙の番号だけ。名前も、あなたについての情報も入っていません'],
  share:    ['发给那个人', 'Send it', 'L’envoyer', 'Enviarla', 'ส่งให้คนนั้น', 'その人に送る'],
  copy:     ['复制链接', 'Copy the link', 'Copier le lien', 'Copiar el enlace', 'คัดลอกลิงก์', 'リンクをコピー'],
  copied:   ['已复制，可以贴给那个人了', 'Copied. You can paste it to that person now', 'Copié. Vous pouvez le coller à cette personne', 'Copiado. Ya puedes pegárselo a esa persona', 'คัดลอกแล้ว วางส่งให้คนนั้นได้เลย', 'コピーしました。その人に貼って送れます'],
  byHand:   ['请选中上面的链接来复制', 'Please select the link above to copy it', 'Sélectionnez le lien ci-dessus pour le copier', 'Selecciona el enlace de arriba para copiarlo', 'โปรดเลือกลิงก์ด้านบนเพื่อคัดลอก', '上のリンクを選択してコピーしてください'],
  link:     ['给那个人的链接', 'The link for that person', 'Le lien pour cette personne', 'El enlace para esa persona', 'ลิงก์สำหรับคนนั้น', 'その人へのリンク'],
  preview:  ['看看对方会看到什么', 'See what they will see', 'Voir ce que cette personne verra', 'Ver lo que verá esa persona', 'ดูสิ่งที่คนนั้นจะเห็น', '相手に見える景色を見る'],
  again:    ['再写一封', 'Write another', 'En écrire une autre', 'Escribir otra', 'เขียนอีกฉบับ', 'もう一通書く'],
  landing:  ['月光里，有一只雁飞来了', 'In the moonlight, a goose is coming', 'Au clair de lune, une oie approche', 'A la luz de la luna, llega un ganso', 'ในแสงจันทร์ มีห่านตัวหนึ่งบินมา', '月あかりのなか、雁が一羽やって来ます'],
  landed:   ['它停在窗前，翅膀里有话', 'It rests before you, with words in its wings', 'Elle se pose devant vous, des mots dans les ailes', 'Se posa ante ti, con palabras en las alas', 'มันเกาะอยู่ตรงหน้า มีถ้อยคำในปีก', '目の前にとまりました。翼の中に、ことばがあります'],
  open:     ['打开信', 'Open the letter', 'Ouvrir la lettre', 'Abrir la carta', 'เปิดจดหมาย', '手紙をひらく'],
  read:     ['这句话，是有人为你选的', 'Someone chose these words for you', 'Quelqu’un a choisi ces mots pour vous', 'Alguien eligió estas palabras para ti', 'มีคนเลือกคำนี้ให้คุณ', 'だれかが、あなたのために選んだことばです'],
  reply:    ['也寄一封信', 'Send a letter too', 'Envoyer une lettre aussi', 'Enviar una carta también', 'ส่งจดหมายบ้าง', 'わたしも手紙を送る'],
  daybreak: ['天亮了，轮到你写了', 'Day is breaking. Now it is your turn', 'Le jour se lève. À votre tour', 'Amanece. Ahora te toca a ti', 'ฟ้าสว่างแล้ว ถึงตาคุณเขียนบ้าง', '夜が明けます。今度はあなたの番です'],
  sound:    ['听云上的风', 'Hear the wind', 'Entendre le vent', 'Oír el viento', 'ฟังเสียงลม', '風の音を聴く'],
  home:     ['返回', 'Go back', 'Retour', 'Volver', 'กลับ', '戻る'],
  message:  ['给你寄了一封信', 'I sent you a letter', 'Je t’ai envoyé une lettre', 'Te he enviado una carta', 'ฉันส่งจดหมายถึงคุณ', 'あなたに手紙を送りました']
};
const turn = o => Object.fromEntries(LOCALES.map((l, i) => [l, Object.fromEntries(Object.entries(o).map(([k, r]) => [k, r[i]]))]));
export const COPY = Object.fromEntries(LOCALES.map((l) => [l, { ...LAKE[l], ...turn(rows)[l] }]));
export const WORDS = Object.fromEntries(Object.entries(letters).map(([id, r]) => [id, Object.fromEntries(LOCALES.map((l, i) => [l, r[i]]))]));
