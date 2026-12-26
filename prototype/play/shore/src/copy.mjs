// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title:    ['拾一湖清', 'Clear water', 'L’eau claire', 'Agua clara', 'น้ำใส', '澄みわたる湖'],
  fish:     ['一只小船', 'One small boat', 'Une petite barque', 'Una barca pequeña', 'เรือลำเล็ก', '一艘の小舟'],
  virtual:  ['想象中的湖湾', 'An imagined bay', 'Une baie imaginée', 'Una bahía imaginada', 'อ่าวในจินตนาการ', '想像の入り江'],
  invite:   ['天还没亮，湖面照不见天空', 'Before sunrise the lake cannot see the sky', 'Avant l’aube, le lac ne voit pas le ciel', 'Antes del alba, el lago no ve el cielo', 'ก่อนฟ้าสาง ทะเลสาบยังมองไม่เห็นฟ้า', '夜明け前、湖に空は映っていません'],
  inviteHome: ['又一个清晨，湖在等一双手', 'Another morning, and the lake waits for a pair of hands', 'Un autre matin, le lac attend deux mains', 'Otra mañana, y el lago espera unas manos', 'อีกเช้าหนึ่ง ทะเลสาบรอมือคู่หนึ่งอยู่', 'また朝が来て、湖は誰かの手を待っています'],
  enter:    ['走到水边', 'Walk to the water', 'Aller au bord de l’eau', 'Ir hasta el agua', 'เดินไปริมน้ำ', '水辺へ'],
  lift:     ['捞起一件', 'Lift one out', 'En retirer un', 'Sacar uno', 'หยิบขึ้นมาหนึ่งชิ้น', 'ひとつ拾いあげる'],
  enough:   ['剩下的，留给湖边的人', 'Leave the rest to others', 'Laisser le reste aux autres', 'Dejar el resto a otros', 'ที่เหลือให้คนริมทะเลสาบช่วย', '残りは湖の人たちに'],
  board:    ['上船', 'Step into the boat', 'Monter dans la barque', 'Subir a la barca', 'ลงเรือ', '舟に乗る'],
  first:    ['轻点水上的杂物，把它捞起来。红叶留着', 'Touch what does not belong, and lift it out. The red leaves may stay', 'Touchez ce qui n’a rien à faire là, retirez-le. Les feuilles rouges peuvent rester', 'Toca lo que no es de aquí y sácalo. Las hojas rojas pueden quedarse', 'แตะสิ่งที่ไม่ควรอยู่บนน้ำแล้วหยิบขึ้นมา ใบไม้แดงปล่อยไว้ได้', '水に似合わないものに触れて、拾いあげて。紅い葉はそのままで'],
  took0:    ['瓶子拿走了，水里先亮了', 'The bottle is gone, and the light begins in the water', 'La bouteille est partie, et la lumière naît dans l’eau', 'La botella ya no está, y la luz empieza en el agua', 'ขวดหายไปแล้ว แสงเริ่มสว่างจากในน้ำ', 'びんがなくなると、水の中から明るくなりました'],
  took1:    ['杯子上了船，水里多了几棵树', 'The cup is in the boat, and trees appear in the water', 'Le gobelet est à bord, et des arbres apparaissent dans l’eau', 'El vaso va en la barca, y aparecen árboles en el agua', 'แก้วอยู่ในเรือแล้ว ต้นไม้ปรากฏขึ้นในน้ำ', 'カップは舟の中へ。水に木々が映りました'],
  took2:    ['袋子很轻，湖也轻了一点', 'The bag weighs little, and the lake feels lighter too', 'Le sac ne pèse rien, et le lac semble plus léger', 'La bolsa pesa poco, y el lago también parece más ligero', 'ถุงเบามาก ทะเลสาบก็เบาขึ้นด้วย', '袋は軽く、湖も少し軽くなりました'],
  took3:    ['罐子不再晃了，影子也站稳了', 'The can no longer rocks, and the reflections stand still', 'La canette ne tangue plus, et les reflets se posent', 'La lata ya no se mece, y los reflejos se aquietan', 'กระป๋องไม่โคลงแล้ว เงาในน้ำก็นิ่งลง', '缶の揺れが止まり、水の影も静まりました'],
  took4:    ['鱼线收好了，白鹭可以放心走路', 'The fishing line is safely away, and the egret can walk freely', 'Le fil de pêche est rangé, l’aigrette peut marcher tranquille', 'El hilo de pescar está recogido, y la garceta puede caminar tranquila', 'เก็บสายเบ็ดเรียบร้อย นกยางเดินได้อย่างสบายใจ', '釣り糸を片づけたので、白鷺も安心して歩けます'],
  clear:    ['水清了，早晨就在里面', 'The water is clear, and the morning was already in it', 'L’eau est claire, et le matin y était déjà', 'El agua está clara, y la mañana ya estaba en ella', 'น้ำใสแล้ว และยามเช้าก็อยู่ในนั้นมาตลอด', '水が澄むと、朝はもうその中にありました'],
  rest:     ['湖把天空还给了大家', 'The lake has given the sky back to everyone', 'Le lac a rendu le ciel à tout le monde', 'El lago ha devuelto el cielo a todos', 'ทะเลสาบคืนท้องฟ้าให้ทุกคนแล้ว', '湖は、みんなに空を返しました'],
  wish:     ['愿你心里的水，也这样清', 'May the water within you be this clear', 'Que l’eau qui est en vous soit aussi claire', 'Que el agua que llevas dentro esté así de clara', 'ขอให้สายน้ำในใจคุณใสเช่นนี้', 'あなたの心の水も、こんなふうに澄みますように'],
  gone:     ['湖面，又照见了天空', 'The lake can see the sky again', 'Le lac voit de nouveau le ciel', 'El lago vuelve a ver el cielo', 'ทะเลสาบมองเห็นฟ้าอีกครั้ง', '湖に、また空が映りました'],
  goneNote: ['这个湖湾是想象的。走在真的湖边，安全时拾起一件就好', 'This bay is imagined. By a real lake, one thing is enough, when it is safe to reach', 'Cette baie est imaginée. Au bord d’un vrai lac, un seul déchet suffit, s’il est sans danger', 'Esta bahía es imaginada. Junto a un lago real, basta con recoger una cosa, si es seguro', 'อ่าวนี้เป็นเพียงจินตนาการ ริมทะเลสาบจริง หยิบแค่ชิ้นเดียวเมื่อปลอดภัยก็พอ', 'この入り江は想像の景色です。本当の湖畔では、安全なときに、ひとつ拾えば十分です'],
  sound:    ['听湖上的清晨', 'Hear the morning on the lake', 'Écouter le matin sur le lac', 'Oír la mañana en el lago', 'ฟังเสียงยามเช้าบนทะเลสาบ', '湖の朝の音を聴く'],
  home:     ['返回', 'Go back', 'Retour', 'Volver', 'กลับ', '戻る'],
  cardLine: ['在想象中的东湖湖湾，水清了，早晨就在里面', 'In an imagined bay of East Lake the water cleared, and the morning was already in it', 'Dans une baie imaginée du lac de l’Est, l’eau s’est éclaircie, et le matin y était déjà', 'En una bahía imaginada del lago del Este, el agua se aclaró, y la mañana ya estaba en ella', 'ในอ่าวจินตนาการของทะเลสาบตงหู เมื่อน้ำใส ยามเช้าก็อยู่ในนั้นแล้ว', '想像の東湖の入り江で水が澄むと、朝はもうその中にありました']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
