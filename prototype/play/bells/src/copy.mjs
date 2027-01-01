// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
// The three short blessings are for whoever they may fit. Nothing is sent to anybody, and nothing here says so.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  place:    ['山寺', 'A mountain temple', 'Un temple de montagne', 'Un templo de montaña', 'วัดบนเขา', '山の寺'],
  title:    ['檐下风铃', 'Bells under the eaves', 'Les cloches sous l’avant-toit', 'Campanas bajo el alero', 'กระดิ่งใต้ชายคา', '軒の風鐸'],
  fish:     ['三只风铃', 'Three wind bells', 'Trois cloches à vent', 'Tres campanas de viento', 'กระดิ่งลมสามใบ', '三つの風鐸'],
  virtual:  ['想象中的屋檐', 'Imagined eaves', 'Un avant-toit imaginé', 'Un alero imaginado', 'ชายคาในจินตนาการ', '想像の軒'],
  invite:   ['雨停了，风还没有来', 'The rain has stopped, and the wind has not come yet', 'La pluie a cessé, le vent n’est pas encore là', 'Ha dejado de llover, y el viento aún no llega', 'ฝนหยุดแล้ว แต่ลมยังไม่มา', '雨はやみ、風はまだ来ません'],
  inviteHome: ['又是雨后，风铃还挂在这里', 'After the rain again, and the bells still hang here', 'De nouveau après la pluie, et les cloches sont toujours là', 'Otra vez tras la lluvia, y las campanas siguen aquí', 'หลังฝนอีกครั้ง กระดิ่งยังแขวนอยู่ที่นี่', 'また雨あがり。風鐸は変わらずここに'],
  enter:    ['走到檐下', 'Step under the eaves', 'Venir sous l’avant-toit', 'Ir bajo el alero', 'เดินไปใต้ชายคา', '軒の下へ'],
  turn:     ['转一转风铃', 'Turn a bell', 'Tourner une cloche', 'Girar una campana', 'หมุนกระดิ่ง', '風鐸をまわす'],
  leave:    ['慢慢走下台阶', 'Walk slowly down the steps', 'Descendre doucement les marches', 'Bajar despacio los escalones', 'ค่อย ๆ เดินลงบันได', 'ゆっくり石段をおりる'],
  first:    ['轻点一只风铃，把鱼形的风片转向山谷', 'Touch a bell to turn its fish towards the valley', 'Touchez une cloche pour tourner son poisson vers la vallée', 'Toca una campana para girar su pez hacia el valle', 'แตะกระดิ่ง เพื่อหันแผ่นปลาไปทางหุบเขา', '風鐸に触れて、魚の板を谷へ向けます'],
  more:     ['再转一点，它就迎着风了', 'A little further, and it will face the wind', 'Encore un peu, et il fera face au vent', 'Un poco más, y mirará al viento', 'อีกนิดเดียว ก็จะหันรับลมแล้ว', 'もうすこしで、風を受けます'],
  one:      ['愿有人今天被温柔相待', 'May somebody be met with gentleness today', 'Que quelqu’un soit accueilli avec douceur aujourd’hui', 'Que hoy alguien sea tratado con ternura', 'ขอให้ใครสักคนได้พบความอ่อนโยนในวันนี้', '今日、だれかがやさしさに出会えますように'],
  two:      ['愿走夜路的人，看得见一盏灯', 'May whoever walks at night see a light ahead', 'Que celui qui marche la nuit voie une lumière', 'Que quien camina de noche vea una luz', 'ขอให้คนที่เดินในยามค่ำเห็นแสงไฟข้างหน้า', '夜道を行く人に、灯りがひとつ見えますように'],
  three:    ['愿心里有事的人，今晚睡得安稳', 'May whoever carries a worry sleep well tonight', 'Que celui qui porte un souci dorme bien cette nuit', 'Que quien lleva una pena duerma bien esta noche', 'ขอให้คนที่มีเรื่องหนักใจหลับสบายคืนนี้', '心に重さのある人が、今夜よく眠れますように'],
  coming:   ['风从山谷里来了', 'Here comes the wind, up from the valley', 'Voici le vent qui monte de la vallée', 'Ya llega el viento desde el valle', 'ลมพัดขึ้นมาจากหุบเขาแล้ว', '谷から風がのぼってきます'],
  rest:     ['风自己会来，铃自己会响。听着就好', 'The wind comes by itself, and the bells ring by themselves. Just listen', 'Le vent vient tout seul, les cloches sonnent toutes seules. Écoutez', 'El viento viene solo y las campanas suenan solas. Solo escucha', 'ลมมาเอง กระดิ่งก็ดังเอง แค่ฟังก็พอ', '風はひとりでに来て、鐸はひとりでに鳴ります。ただ聴いていましょう'],
  seen:     ['风自己会来。看着它们轻轻地摇', 'The wind comes by itself. Just watch them sway', 'Le vent vient tout seul. Regardez-les se balancer', 'El viento viene solo. Mira cómo se mecen', 'ลมมาเอง แค่มองกระดิ่งแกว่งไกวเบา ๆ', '風はひとりでに来ます。ゆれるのを眺めていましょう'],
  wish:     ['这一阵风，也愿它经过你', 'And may this wind pass by you too', 'Et que ce vent passe aussi près de vous', 'Y que este viento pase también por ti', 'และขอให้ลมนี้พัดผ่านคุณด้วย', 'この風が、あなたのそばも通りますように'],
  gone:     ['走远了，还听得见', 'Far down the path, you can still hear them', 'Déjà loin, on les entend encore', 'Ya lejos, todavía se oyen', 'เดินมาไกลแล้ว ยังได้ยินอยู่', '遠くまで来ても、まだ聞こえます'],
  goneNote: ['这些祝愿没有寄给谁。若想起一个人，不妨亲口说给他听', 'These wishes were not sent to anybody. If somebody came to mind, you could tell them yourself', 'Ces vœux n’ont été envoyés à personne. Si quelqu’un vous est venu à l’esprit, dites-le-lui vous-même', 'Estos deseos no se enviaron a nadie. Si pensaste en alguien, puedes decírselo tú', 'คำอวยพรเหล่านี้ไม่ได้ส่งถึงใคร หากนึกถึงใครขึ้นมา ลองบอกเขาด้วยตัวเอง', 'この願いは、だれかに送られたものではありません。思い浮かんだ人がいたら、あなたの声で伝えてみませんか'],
  sound:    ['听风铃的声音', 'Hear the bells', 'Entendre les cloches', 'Oír las campanas', 'ฟังเสียงกระดิ่ง', '風鐸の音を聴く'],
  again:    ['再等一阵风', 'Wait for another wind', 'Attendre un autre vent', 'Esperar otro viento', 'รอลมอีกครั้ง', 'もう一度、風を待つ'],
  home:     ['返回', 'Go back', 'Retour', 'Volver', 'กลับ', '戻る'],
  cardLine: ['在想象中的山寺，雨后起了风，三只风铃一起响', 'At an imagined mountain temple: wind after rain, and three bells ringing', 'Dans un temple de montagne imaginé : du vent après la pluie, et trois cloches qui sonnent', 'En un templo de montaña imaginado: viento tras la lluvia, y tres campanas que suenan', 'ที่วัดบนเขาในจินตนาการ ลมหลังฝน กับกระดิ่งสามใบที่ดังพร้อมกัน', '想像の山寺で、雨あがりの風に三つの風鐸が鳴ります'],
  bells:    ['左边的风铃|中间的风铃|右边的风铃', 'Left bell|Middle bell|Right bell', 'Cloche de gauche|Cloche du milieu|Cloche de droite', 'Campana izquierda|Campana central|Campana derecha', 'กระดิ่งซ้าย|กระดิ่งกลาง|กระดิ่งขวา', '左の風鐸|中央の風鐸|右の風鐸'],
  faces:    ['迎着风', 'faces the wind', 'face au vent', 'mira al viento', 'หันรับลมแล้ว', '風を受けています']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
