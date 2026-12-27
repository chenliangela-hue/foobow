// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title:    ['一径花开', 'The path in bloom', 'Le chemin en fleurs', 'El camino en flor', 'ทางดอกไม้บาน', '花ひらく小径'],
  fish:     ['五片花瓣', 'Five petals', 'Cinq pétales', 'Cinco pétalos', 'กลีบดอกไม้ห้ากลีบ', '五枚の花びら'],
  virtual:  ['想象中的花径', 'An imagined path', 'Un chemin imaginé', 'Un camino imaginado', 'ทางเดินในจินตนาการ', '想像の小径'],
  invite:   ['雨刚停，花还没有开', 'The rain has just stopped. Nothing is in flower yet', 'La pluie vient de cesser. Rien n’est encore en fleur', 'Acaba de parar la lluvia. Aún no hay flores', 'ฝนเพิ่งหยุด ดอกไม้ยังไม่บาน', '雨があがったばかり。花はまだ咲いていません'],
  inviteHome: ['又下过一场雨，小路在等人走过', 'It has rained again, and the path waits for someone to pass', 'Il a plu de nouveau, et le chemin attend un passant', 'Ha vuelto a llover, y el camino espera a quien pase', 'ฝนตกอีกครั้ง ทางเดินรอใครสักคนผ่านมา', 'また雨が降り、小径は誰かが通るのを待っています'],
  enter:    ['走上小路', 'Step onto the path', 'Prendre le chemin', 'Entrar en el camino', 'เดินเข้าสู่ทาง', '小径へ'],
  lift:     ['拾起一件', 'Pick one up', 'En ramasser un', 'Recoger uno', 'เก็บขึ้นมาหนึ่งชิ้น', 'ひとつ拾う'],
  enough:   ['剩下的，留给后来的人', 'Leave the rest to others', 'Laisser le reste aux autres', 'Dejar el resto a otros', 'ที่เหลือให้คนที่ผ่านมาช่วย', '残りは次に通る人に'],
  walk:     ['走过花下', 'Walk under the blossom', 'Marcher sous les fleurs', 'Caminar bajo las flores', 'เดินใต้ดอกไม้', '花の下を歩く'],
  first:    ['轻点路上的一件弃物，把它拾起来', 'Touch something left on the path, and pick it up', 'Touchez un objet abandonné sur le chemin, et ramassez-le', 'Toca algo abandonado en el camino y recógelo', 'แตะของที่ถูกทิ้งไว้บนทาง แล้วเก็บขึ้นมา', '小径に残されたものに触れて、拾いあげて'],
  took0:    ['杯子拾起来了，枝头开了第一片花', 'The cup is gone, and the first boughs open', 'Le gobelet n’est plus là, et les premières branches s’ouvrent', 'El vaso ya no está, y se abren las primeras ramas', 'แก้วไม่อยู่แล้ว กิ่งแรกก็ผลิบาน', 'カップを拾うと、最初の枝がひらきました'],
  took1:    ['包装纸收好了，一小片阳光落在这里', 'The wrapper is put away, and a little sunlight lands here', 'L’emballage est rangé, et un peu de soleil se pose ici', 'El envoltorio está guardado, y un poco de sol se posa aquí', 'เก็บห่อขนมแล้ว แสงแดดเล็ก ๆ ตกลงตรงนี้', '包み紙をしまうと、小さな日だまりができました'],
  took2:    ['纸团不见了，草里的小花抬起头', 'The paper is gone, and small flowers lift their heads in the grass', 'Le papier a disparu, et de petites fleurs se redressent dans l’herbe', 'El papel ya no está, y las florecillas se asoman en la hierba', 'ก้อนกระดาษหายไป ดอกไม้เล็ก ๆ ในหญ้าก็ชูช่อ', '紙くずがなくなると、草の中の小さな花が顔を上げました'],
  took3:    ['纸盒进了篮子，树影里有了颜色', 'The carton is in the basket, and colour comes into the puddles', 'La brique est dans le panier, et la couleur vient dans les flaques', 'El cartón está en la cesta, y llega el color a los charcos', 'กล่องอยู่ในตะกร้าแล้ว แอ่งน้ำเริ่มมีสีสัน', '紙パックはかごの中へ。水たまりに色が映りました'],
  took4:    ['袋子不会再被风吹进湖里了', 'The bag will not blow into the lake now', 'Le sac ne s’envolera plus vers le lac', 'La bolsa ya no volará hasta el lago', 'ถุงจะไม่ปลิวลงทะเลสาบอีกแล้ว', 'この袋が湖へ飛んでいくことは、もうありません'],
  bloom:    ['路干净了，花就开到了湖边', 'The path is clear, and the blossom runs all the way to the lake', 'Le chemin est propre, et les fleurs vont jusqu’au lac', 'El camino está limpio, y las flores llegan hasta el lago', 'ทางสะอาดแล้ว ดอกไม้ก็บานไปถึงริมทะเลสาบ', '道がきれいになると、花は湖まで咲きました'],
  rest:     ['五片花瓣，在等你一起走', 'Five petals are waiting to go with you', 'Cinq pétales attendent de partir avec vous', 'Cinco pétalos esperan para ir contigo', 'กลีบดอกไม้ห้ากลีบรอเดินไปกับคุณ', '五枚の花びらが、いっしょに行くのを待っています'],
  wish:     ['愿你走过的路，都有花开', 'May flowers open along every path you walk', 'Que des fleurs s’ouvrent sur tous vos chemins', 'Que se abran flores en cada camino que recorras', 'ขอให้ทุกเส้นทางที่คุณเดินมีดอกไม้บาน', 'あなたの歩く道に、いつも花がひらきますように'],
  gone:     ['五片花瓣，又成了一朵花', 'Five petals are one flower again', 'Cinq pétales redeviennent une fleur', 'Cinco pétalos vuelven a ser una flor', 'ห้ากลีบกลับมาเป็นดอกเดียวกันอีกครั้ง', '五枚の花びらが、また一輪の花に'],
  goneNote: ['这条花径是想象的。走在真的路上，安全时拾起一件就好', 'This path is imagined. On a real one, one thing is enough, when it is safe to pick up', 'Ce chemin est imaginé. Sur un vrai chemin, un seul déchet suffit, s’il est sans danger', 'Este camino es imaginado. En uno real, basta con recoger una cosa, si es seguro', 'ทางนี้เป็นเพียงจินตนาการ บนทางจริง เก็บแค่ชิ้นเดียวเมื่อปลอดภัยก็พอ', 'この小径は想像の景色です。本当の道では、安全なときに、ひとつ拾えば十分です'],
  sound:    ['听雨后的花径', 'Hear the path after the rain', 'Écouter le chemin après la pluie', 'Oír el camino tras la lluvia', 'ฟังเสียงทางเดินหลังฝน', '雨あがりの小径の音を聴く'],
  home:     ['返回', 'Go back', 'Retour', 'Volver', 'กลับ', '戻る'],
  cardLine: ['在想象中的东湖花径，路干净了，花就开到了湖边', 'On an imagined path by East Lake, the way was cleared, and the blossom ran to the water', 'Sur un chemin imaginé près du lac de l’Est, la voie fut dégagée, et les fleurs allèrent jusqu’à l’eau', 'En un camino imaginado junto al lago del Este, quedó limpio el paso, y las flores llegaron hasta el agua', 'บนทางเดินในจินตนาการริมทะเลสาบตงหู เมื่อทางสะอาด ดอกไม้ก็บานไปถึงริมน้ำ', '想像の東湖の小径で、道がきれいになると、花は水辺まで咲きました']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
