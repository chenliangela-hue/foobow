// An imagined neighbour, an imagined tea house. Six voices for the same afternoon.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title: ['一壶茶','A pot of tea','Un thé partagé','Un té compartido','ชาสักกา','ひと壺のお茶'],
  place: ['昙华林','Tanhualin','Tanhualin','Tanhualin','ถานหัวหลิน','曇華林'],
  virtual: ['想象中的茶馆','An imagined tea house','Une maison de thé imaginée','Una casa de té imaginada','โรงน้ำชาในจินตนาการ','想像の茶館'],
  fish: ['一壶茶','A pot of tea','Un thé partagé','Un té compartido','ชาสักกา','ひと壺のお茶'],
  invite: ['下雨了。邻家老伯在窗边坐着，陪他喝杯茶吧。','It is raining. An old neighbour sits by the window. Have tea with him.','Il pleut. Un vieux voisin est assis près de la fenêtre. Partagez un thé avec lui.','Llueve. Un vecino mayor está junto a la ventana. Toma un té con él.','ฝนตกแล้ว คุณลุงข้างบ้านนั่งอยู่ริมหน้าต่าง มาดื่มชาเป็นเพื่อนแกเถอะ','雨です。近所のおじいさんが窓辺に座っています。一緒にお茶を飲みませんか。'],
  inviteHome: ['又下雨了。老伯给你留了位子。','Raining again. He has kept your seat.','La pluie revient. Il vous a gardé une place.','Vuelve a llover. Te ha guardado un sitio.','ฝนตกอีกแล้ว คุณลุงเว้นที่นั่งไว้ให้คุณ','また雨です。あなたの席を空けて待っています。'],
  enter: ['坐下来','Sit down','S’asseoir','Siéntate','นั่งลง','腰をおろす'],
  hand: ['按住，慢慢倒茶','Press and hold to pour','Maintenez pour verser doucement','Mantén pulsado para servir despacio','กดค้างไว้ ค่อย ๆ รินชา','押したまま、ゆっくり注ぐ'],
  seven: ['七分满，正好','Seven tenths full. Just right.','Aux sept dixièmes. Juste ce qu’il faut.','Siete décimas. Justo lo necesario.','รินเจ็ดส่วน กำลังพอดี','七分目で、ちょうどいい。'],
  pour: ['倒茶','Pour','Verser le thé','Servir té','รินชา','お茶を注ぐ'],
  on: ['再倒一点','Pour on','Verser encore un peu','Un poco más','รินต่ออีกหน่อย','もう少し注ぐ'],
  second: ['再添一杯','Another cup','Une autre tasse','Otra taza','เติมอีกถ้วย','もう一杯'],
  third: ['最后一杯','One last cup','Une dernière tasse','Una última taza','ถ้วยสุดท้าย','最後の一杯'],
  boat: ['小时候，下雨天，我就在这条巷子里放纸船。','When I was small, I sailed paper boats down this lane in the rain.','Petit, les jours de pluie, je faisais voguer des bateaux en papier dans cette ruelle.','De niño, cuando llovía, soltaba barquitos de papel por este callejón.','ตอนเด็ก ๆ วันฝนตก ฉันชอบลอยเรือกระดาษในตรอกนี้','子どものころ、雨の日はこの路地で紙の舟を流したものだよ。'],
  ride: ['后来她坐在我的车后面，给两个人撑一把伞。','Later she sat behind me on the bicycle and held one umbrella over us both.','Plus tard, elle s’asseyait derrière moi à vélo, un parapluie pour nous deux.','Después, ella iba detrás en mi bicicleta y nos cubría a los dos con un paraguas.','ต่อมา เธอนั่งซ้อนท้ายจักรยานฉัน กางร่มคันเดียวให้เราสองคน','それからは、あの人が自転車の後ろに乗って、ふたりに傘をさしてくれた。'],
  branch: ['她走了以后，那棵玉兰还是年年开花。','She is gone now. The magnolia still flowers every year.','Elle n’est plus là. Le magnolia fleurit encore chaque année.','Ella ya no está. El magnolio sigue floreciendo cada año.','ตอนนี้เธอจากไปแล้ว แต่ต้นแมกโนเลียต้นนั้นยังออกดอกทุกปี','あの人がいなくなってからも、あの木蓮は毎年花を咲かせるんだ。'],
  rest: ['谢谢你听我说这些。','Thank you for listening.','Merci de m’avoir écouté.','Gracias por escucharme.','ขอบใจที่นั่งฟังนะ','話を聞いてくれて、ありがとう。'],
  leave: ['再坐一会儿','Stay a little longer','Rester encore un peu','Quédate un poco más','นั่งต่ออีกสักพัก','もう少し座っていく'],
  wish: ['雨停了。','The rain has stopped.','La pluie s’est arrêtée.','Ha dejado de llover.','ฝนหยุดแล้ว','雨がやみました。'],
  gone: ['有人听，茶就不凉。','With somebody listening, the tea stays warm.','Quand quelqu’un écoute, le thé reste chaud.','Con alguien que escuche, el té sigue caliente.','มีคนนั่งฟัง ชาก็ยังอุ่น','聞いてくれる人がいれば、お茶は冷めない。'],
  goneNote: ['也许今天，也有一位老人在等你的电话。','Perhaps somebody older is waiting for your call today.','Peut-être qu’aujourd’hui, une personne âgée attend votre appel.','Quizá hoy una persona mayor esté esperando tu llamada.','บางทีวันนี้ อาจมีผู้สูงวัยสักคนรอโทรศัพท์จากคุณอยู่','今日もどこかで、あなたの電話を待つ年配の方がいるかもしれません。'],
  cardLine: ['在想象中的茶馆，陪一位老邻居喝茶，听他聊起从前','In an imagined tea house, tea and old stories shared with a neighbour','Dans une maison de thé imaginée, un thé et les souvenirs d’un vieux voisin','En una casa de té imaginada, un té y los recuerdos de un vecino','ในโรงน้ำชาแห่งจินตนาการ นั่งดื่มชาและฟังเรื่องเก่าจากคุณลุงข้างบ้าน','想像の茶館で、近所のおじいさんとお茶を飲み、昔の話を聞きました'],
  sound: ['听雨，听茶声','Hear the rain and tea','Écouter la pluie et le thé','Oír la lluvia y el té','ฟังเสียงฝนและเสียงรินชา','雨とお茶の音を聴く'],
  again: ['再来喝茶','Come for tea again','Revenir prendre le thé','Volver a tomar té','มาดื่มชาอีก','またお茶を飲みに'],
  home: ['返回','Go back','Retour','Volver','กลับ','戻る'],
  paused: ['茶馆静下来了','The tea house is still','La maison de thé est immobile','La casa de té está en calma','โรงน้ำชาหยุดนิ่ง','茶館は静止しています'],
  waking: ['茶馆正在醒来','The tea house is waking','La maison de thé s’éveille','La casa de té despierta','โรงน้ำชากำลังตื่น','茶館が目を覚ましています'],
  next: ['继续听','Go on','Continuer','Seguir','ฟังต่อ','続きを聞く']
};
// Shared controls keep their familiar wording; none of the lake's story comes along.
const controls = ['map','keep','kept','keptNot','local','card','pause','resume','silence','skip','language','still'];
export const COPY = Object.fromEntries(LOCALES.map((l,i) => [l, { ...Object.fromEntries(controls.map(k=>[k,LAKE[l][k]])), ...Object.fromEntries(Object.entries(rows).map(([k,r])=>[k,r[i]])) }]));
