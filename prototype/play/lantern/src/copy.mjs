// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title:    ['天灯', 'Sky lantern', 'Lanterne céleste', 'Farol volador', 'โคมลอย', '天灯'],
  place:    ['山水之间的渡口', 'The landing among the hills', 'Le ponton des collines', 'El embarcadero entre las colinas', 'ท่าน้ำกลางขุนเขา', '山と水のあいだの渡し場'],
  fish:     ['一盏天灯', 'One sky lantern', 'Une lanterne céleste', 'Un farol volador', 'โคมลอยหนึ่งดวง', 'ひとつの天灯'],
  virtual:  ['想象中的湖', 'An imagined lake', 'Un lac imaginé', 'Un lago imaginado', 'ทะเลสาบในจินตนาการ', '想像の湖'],
  invite:   ['天快黑了，有一盏灯还没有点亮', 'Night is near, and one lantern is still unlit', 'La nuit approche, et une lanterne n’est pas encore allumée', 'Cae la noche, y un farol sigue sin encender', 'ฟ้าใกล้มืดแล้ว ยังมีโคมอีกดวงที่ไม่ได้จุด', '日が暮れます。灯りのない天灯が、ひとつ'],
  inviteHome: ['水边又有一盏灯，在等你', 'By the water, another lantern is waiting for you', 'Au bord de l’eau, une autre lanterne vous attend', 'Junto al agua, otro farol te espera', 'ริมน้ำมีโคมอีกดวงรอคุณอยู่', '水辺でまたひとつ、天灯が待っています'],
  waking:   ['湖正在醒来', 'The lake is waking', 'Le lac s’éveille', 'El lago está despertando', 'ทะเลสาบกำลังตื่น', '湖が目を覚ましています'],
  enter:    ['走到灯边', 'Walk to the lantern', 'M’approcher de la lanterne', 'Acercarme al farol', 'เดินไปหาโคม', '天灯のそばへ'],
  light:    ['点亮它', 'Light it', 'L’allumer', 'Encenderlo', 'จุดโคม', '灯をともす'],
  letgo:    ['让它走', 'Let it go', 'La laisser partir', 'Dejarlo ir', 'ปล่อยโคมไป', '空へ放つ'],
  more:     ['再放一盏', 'Send one more', 'En lancer une autre', 'Soltar otro más', 'ปล่อยอีกดวง', 'もうひとつ放つ'],
  up:       ['跟它一起升高', 'Rise with it', 'M’élever avec elle', 'Subir con él', 'ลอยขึ้นไปด้วยกัน', '一緒に昇る'],
  ready:    ['用手捧住它，暖气会慢慢把它撑开', 'Hold it, and warm air will slowly fill it', 'Tenez-la, et l’air chaud la gonflera doucement', 'Sostenlo, y el aire cálido lo llenará poco a poco', 'ประคองมันไว้ อากาศอุ่นจะค่อย ๆ เติมเต็มโคม', '手を添えると、温かい空気がゆっくり満ちていきます'],
  first:    ['火苗醒了，纸慢慢鼓起来', 'The flame is awake. Slowly the paper fills', 'La flamme s’éveille. Le papier se gonfle doucement', 'La llama despierta. El papel se llena despacio', 'เปลวไฟตื่นแล้ว กระดาษค่อย ๆ พองขึ้น', '炎が目を覚まし、紙がふくらんでいきます'],
  lighter:  ['它越来越轻了', 'It is growing lighter', 'Elle devient de plus en plus légère', 'Se vuelve cada vez más ligero', 'มันเบาขึ้นเรื่อย ๆ', 'だんだん軽くなってきました'],
  early:    ['不急，再捧一会儿', 'No hurry. Hold it a little longer', 'Rien ne presse. Tenez-la encore un peu', 'Sin prisa. Sostenlo un poco más', 'ไม่ต้องรีบ ประคองไว้อีกสักครู่', '急がずに、もう少しだけ手を添えて'],
  full:     ['它想走了', 'It would like to go now', 'Elle voudrait partir', 'Ya quiere irse', 'มันอยากไปแล้ว', 'もう、行きたがっています'],
  fullHand: ['它想走了。松开手吧', 'It would like to go now. Open your hand', 'Elle voudrait partir. Ouvrez la main', 'Ya quiere irse. Abre la mano', 'มันอยากไปแล้ว ปล่อยมือได้เลย', 'もう、行きたがっています。手を離して'],
  answer:   ['远处的人看见了，也放起了灯', 'Far away someone has seen it, and lights one too', 'Au loin, quelqu’un l’a vue et en allume une aussi', 'A lo lejos alguien lo ha visto, y enciende otro', 'ไกลออกไปมีคนเห็นแล้ว และจุดโคมตาม', '遠くで誰かが気づき、灯をともしました'],
  rest:     ['一盏灯走了，山和水都亮了', 'One lantern left, and the hills and the water are bright', 'Une lanterne est partie, et les collines et l’eau s’éclairent', 'Un farol se fue, y brillan las colinas y el agua', 'โคมดวงเดียวลอยไป ขุนเขาและสายน้ำก็สว่าง', 'ひとつの灯が、山も水も明るくしました'],
  wish:     ['愿你想念的人，抬头也看得见光', 'May the one you miss look up and see a light too', 'Que la personne qui te manque lève les yeux et voie aussi une lumière', 'Que la persona a quien extrañas alce la vista y vea también una luz', 'ขอให้คนที่เธอคิดถึง เงยหน้าแล้วเห็นแสงเช่นกัน', 'あなたの想う人が見上げる空にも、光がありますように'],
  gone:     ['你的灯，和所有的灯在一起了', 'Your lantern is with all the others now', 'Votre lanterne a rejoint toutes les autres', 'Tu farol ya está con todos los demás', 'โคมของคุณอยู่กับโคมทั้งหมดแล้ว', 'あなたの灯は、みんなの灯とともに'],
  goneNote: ['这盏灯只在这里飞。它不会落下，也不会烧着什么', 'This lantern flies only here. Nothing falls, and nothing burns', 'Cette lanterne ne vole qu’ici. Rien ne tombe, rien ne brûle', 'Este farol solo vuela aquí. Nada cae y nada se quema', 'โคมดวงนี้ลอยอยู่ที่นี่เท่านั้น ไม่ตกลงมา และไม่เผาไหม้สิ่งใด', 'この灯が飛ぶのは、ここだけ。落ちることも、何かを燃やすこともありません'],
  paused:   ['夜停在这一刻', 'The night is holding still', 'La nuit reste immobile', 'La noche está en calma', 'ค่ำคืนหยุดอยู่ในช่วงเวลานี้', '夜はこのまま止まっています'],
  sound:    ['听湖边的夜', 'Hear the night by the lake', 'Écouter la nuit au bord du lac', 'Oír la noche junto al lago', 'ฟังเสียงค่ำคืนริมทะเลสาบ', '湖畔の夜の音を聴く'],
  map:      ['返回', 'Go back', 'Retour', 'Volver', 'กลับ', '戻る'],
  cardLine: ['在想象中的湖边，我放走一盏天灯，满天都亮了', 'By an imagined lake I let one lantern go, and the whole sky lit up', 'Au bord d’un lac imaginé, j’ai laissé partir une lanterne et tout le ciel s’est éclairé', 'Junto a un lago imaginado solté un farol, y se iluminó todo el cielo', 'ริมทะเลสาบในจินตนาการ ฉันปล่อยโคมหนึ่งดวง แล้วทั้งฟ้าก็สว่าง', '想像の湖のほとりで天灯をひとつ放すと、空いっぱいに灯がともりました']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
