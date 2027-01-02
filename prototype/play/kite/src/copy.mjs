// An imagined child on an imagined hill top. Six voices for the same visit.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title: ['补好的风筝','The mended kite','Cerf-volant réparé','Cometa remendada','ว่าวที่ซ่อมแล้ว','つくろった凧'],
  place: ['磨山','Mo Hill','Mont Mo','Colina Mo','เขาโม่','磨山'],
  virtual: ['想象中的山顶','An imagined hill top','Un sommet imaginé','Una cima imaginada','ยอดเขาในจินตนาการ','想像の山頂'],
  invite: ['风筝破了三个洞。孩子在等风，也在等你。','The kite has three holes. A child waits for the wind, and for you.','Le cerf-volant est troué. Un enfant attend le vent, et vous aussi.','La cometa tiene tres agujeros. Un niño espera el viento, y te espera a ti.','ว่าวขาดอยู่สามแห่ง เด็กคนหนึ่งรอสายลม และรอคุณ','凧に穴が三つ。子どもが風を、そしてあなたを待っています。'],
  inviteHome: ['起风了。孩子又把风筝带来了。','The wind is up. The child has brought the kite again.','Le vent se lève. L’enfant est revenu avec son cerf-volant.','Se levanta el viento. El niño ha vuelto con la cometa.','ลมมาแล้ว เด็กน้อยเอาว่าวมาด้วยอีกครั้ง','風が吹いてきました。子どもがまた凧を持ってきています。'],
  enter: ['坐到孩子身边','Sit beside the child','S’asseoir à côté','Siéntate a su lado','นั่งลงข้าง ๆ เด็ก','子どものそばに座る'],
  hand: ['把剪纸放到破的地方','Lay the paper over the tear','Posez le papier sur la déchirure','Pon el papel sobre el desgarro','วางกระดาษทับรอยขาด','切り紙を破れたところに'],
  blossom: ['贴上一朵梅花','Add the plum blossom','Poser la fleur de prunier','Poner la flor de ciruelo','ติดดอกเหมย','梅の花を貼る'],
  cloud: ['贴上一朵云','Add the cloud','Poser le nuage','Poner la nube','ติดก้อนเมฆ','雲を貼る'],
  fish: ['贴上一条小鱼','Add the little fish','Poser le petit poisson','Poner el pececito','ติดปลาน้อย','小さな魚を貼る'],
  mended: ['补好了，比原来还好看。','Mended, and lovelier than before.','Réparé, et plus beau qu’avant.','Arreglada, y más bonita que antes.','ซ่อมแล้ว สวยกว่าเดิมเสียอีก','つくろったら、前よりすてきになりました。'],
  lift: ['起风了，放手吧。','Here is the wind. Let go.','Le vent est là. Lâchez-le.','Ya viene el viento. Suéltala.','ลมมาแล้ว ปล่อยมือได้เลย','風が来ました。手を離して。'],
  fly: ['轻轻带着它，让风来做其余的事。','Lead it gently. The wind does the rest.','Guidez-le doucement. Le vent fera le reste.','Guíala con suavidad. El viento hace el resto.','ค่อย ๆ พาว่าวไป ที่เหลือให้สายลมดูแล','そっと導いて。あとは風にまかせましょう。'],
  turn: ['让它转个圈','Let it circle','Le laisser tourner','Dejarla girar','ให้ว่าวบินวน','ひとまわり飛ばす'],
  leave: ['把线交给孩子','Give the child the string','Rendre le fil à l’enfant','Darle el hilo al niño','ส่งสายว่าวให้เด็กน้อย','子どもに糸を渡す'],
  wish: ['看，洞里透出光来了。','Look, light comes through where it was torn.','Regardez, la lumière traverse les endroits déchirés.','Mira, la luz pasa por donde estaba rota.','ดูสิ แสงลอดผ่านตรงที่เคยขาด','ほら、破れていたところから光が。'],
  gone: ['补过的地方，光会先照进来。','The light finds the mended places first.','La lumière trouve d’abord les endroits réparés.','La luz llega primero a los remiendos.','แสงส่องผ่านรอยซ่อมก่อนที่อื่น','光は、つくろったところから差し込みます。'],
  goneNote: ['也许家里，也有一样东西值得补一补。','Perhaps something at home is worth mending too.','Chez vous aussi, quelque chose attend peut-être d’être réparé.','Quizá en casa también haya algo que merezca un remiendo.','บางทีที่บ้าน อาจมีของสักชิ้นที่น่าซ่อมเก็บไว้','家にも、つくろってみたいものがあるかもしれません。'],
  cardLine: ['在想象中的山顶，和一个孩子补好风筝，交给风','On an imagined hill top, a kite mended with a child and given to the wind','Sur un sommet imaginé, un cerf-volant réparé avec un enfant, puis confié au vent','En una cima imaginada, una cometa remendada con un niño y entregada al viento','บนยอดเขาในจินตนาการ ช่วยเด็กน้อยซ่อมว่าวแล้วฝากไว้กับสายลม','想像の山頂で、子どもと凧をつくろい、風にまかせました'],
  sound: ['听风，听纸响','Hear the wind and paper','Écouter le vent et le papier','Oír el viento y el papel','ฟังเสียงลมและกระดาษ','風と紙の音を聴く'],
  again: ['再来放风筝','Fly the kite again','Revenir le faire voler','Volver a volarla','มาเล่นว่าวอีก','また凧を揚げに'],
  home: ['返回','Go back','Retour','Volver','กลับ','戻る'],
  paused: ['山顶静下来了','The hill top is still','Le sommet est immobile','La cima está en calma','ยอดเขาหยุดนิ่ง','山頂は静止しています'],
  waking: ['山顶正在醒来','The hill top is waking','Le sommet s’éveille','La cima despierta','ยอดเขากำลังตื่น','山頂が目を覚ましています。'],
  next: ['继续','Go on','Continuer','Seguir','ไปต่อ','先へ']
};
const controls = ['map','keep','kept','keptNot','local','card','pause','resume','silence','skip','language','still'];
export const COPY = Object.fromEntries(LOCALES.map((l,i) => [l, { ...Object.fromEntries(controls.map(k=>[k,LAKE[l][k]])), ...Object.fromEntries(Object.entries(rows).map(([k,r])=>[k,r[i]])) }]));
