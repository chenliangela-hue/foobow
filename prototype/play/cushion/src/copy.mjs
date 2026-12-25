// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title:    ['静坐片刻', 'Sit awhile', 'S’asseoir un moment', 'Siéntate un rato', 'นั่งนิ่งสักครู่', 'しばし坐る'],
  place:    ['归元寺', 'Guiyuan Temple', 'Temple Guiyuan', 'Templo Guiyuan', 'วัดกุยหยวน', '帰元寺'],
  fish:     ['一方坐垫', 'A cushion', 'Un coussin', 'Un cojín', 'เบาะหนึ่งใบ', 'ひとつの座布団'],
  virtual:  ['想象中的殿堂', 'An imagined hall', 'Une salle imaginée', 'Una sala imaginada', 'วิหารในจินตนาการ', '想像のお堂'],
  invite:   ['清晨的殿里很安静，门还关着', 'Early morning. The hall is quiet, its doors still closed', 'Tôt le matin, la salle est calme, les portes encore closes', 'Es temprano. La sala está en calma, las puertas aún cerradas', 'เช้าตรู่ ในวิหารเงียบสงบ ประตูยังปิดอยู่', '静かな朝、扉はまだ閉じたまま'],
  inviteHome: ['你上次坐过的垫子，还在这里', 'The cushion you sat on is still here', 'Le coussin où vous étiez assis est toujours là', 'El cojín donde te sentaste sigue aquí', 'เบาะที่คุณเคยนั่งยังอยู่ตรงนี้', '前に坐った座布団が、今もここに'],
  waking:   ['殿里正在亮起来', 'The hall is growing light', 'La salle s’éclaire', 'La sala se va iluminando', 'วิหารกำลังสว่างขึ้น', 'お堂が明るくなってきました'],
  enter:    ['走进殿里', 'Step inside', 'Entrer', 'Entrar', 'เข้าไปข้างใน', 'お堂に入る'],
  choose:   ['挑一个坐垫。今天这里只有你', 'Choose a cushion. Today it is only you', 'Choisissez un coussin. Aujourd’hui, il n’y a que vous', 'Elige un cojín. Hoy solo estás tú', 'เลือกเบาะสักใบ วันนี้มีเพียงคุณ', '座布団を選んで。今日はあなただけです'],
  sit:      ['坐在这里', 'Sit here', 'S’asseoir ici', 'Sentarme aquí', 'นั่งตรงนี้', 'ここに坐る'],
  sitting:  ['慢慢坐下来', 'Settle in slowly', 'Installez-vous doucement', 'Acomódate despacio', 'ค่อย ๆ นั่งลง', 'ゆっくり腰を下ろして'],
  breathe:  ['按住，吸气。松开，呼气', 'Hold to breathe in. Let go to breathe out', 'Maintenez pour inspirer. Relâchez pour expirer', 'Mantén para inhalar. Suelta para exhalar', 'กดค้างไว้แล้วหายใจเข้า ปล่อยแล้วหายใจออก', '押さえて吸い、離して吐きます'],
  breatheStill: ['呼一口气，门就开一点', 'With each breath the doors open a little', 'À chaque souffle, les portes s’ouvrent un peu', 'Con cada respiración las puertas se abren un poco', 'ทุกลมหายใจ ประตูจะเปิดออกทีละนิด', 'ひと息ごとに、扉が少し開きます'],
  in:       ['吸气', 'Breathing in', 'J’inspire', 'Inhalo', 'หายใจเข้า', '吸って'],
  out:      ['呼气，门会轻轻推开', 'Breathing out, and the doors give way', 'J’expire, et les portes cèdent', 'Exhalo, y las puertas ceden', 'หายใจออก ประตูค่อย ๆ เปิด', '吐く息で、扉がそっと開きます'],
  pace:     ['快慢都好，按你自己的来', 'Any pace is fine. Follow your own', 'Tous les rythmes conviennent. Suivez le vôtre', 'Cualquier ritmo está bien. Sigue el tuyo', 'ช้าหรือเร็วก็ได้ ตามจังหวะของคุณเอง', '速さは自由です。あなたのままで'],
  once:     ['呼吸一次', 'One breath', 'Une respiration', 'Una respiración', 'หายใจหนึ่งครั้ง', 'ひと呼吸'],
  wind:     ['让风来开门', 'Leave it to the wind', 'Laisser faire le vent', 'Dejárselo al viento', 'ให้ลมเปิดประตู', '風にまかせる'],
  windOn:   ['风会把门推开，你只管坐着', 'The wind will open the doors. You can simply sit', 'Le vent ouvrira les portes. Restez simplement assis', 'El viento abrirá las puertas. Tú solo quédate', 'ลมจะเปิดประตูให้ คุณแค่นั่งอยู่เฉย ๆ', '扉は風が開けます。ただ坐っていてください'],
  own:      ['我自己来', 'I will do it myself', 'Je préfère respirer', 'Prefiero hacerlo yo', 'ฉันทำเอง', '自分の息で'],
  rest:     ['门开了。想坐多久，就坐多久', 'The doors are open. Stay as long as you like', 'Les portes sont ouvertes. Restez aussi longtemps que vous voulez', 'Las puertas están abiertas. Quédate cuanto quieras', 'ประตูเปิดแล้ว นั่งนานเท่าที่ใจต้องการ', '扉が開きました。好きなだけどうぞ'],
  bell:     ['敲一下磬', 'Ring the bowl', 'Faire sonner le bol', 'Hacer sonar el cuenco', 'เคาะขันระฆัง', '鈴を鳴らす'],
  rise:     ['起身，走到门边', 'Rise and walk to the door', 'Se lever et aller à la porte', 'Levantarse e ir a la puerta', 'ลุกขึ้น เดินไปที่ประตู', '立って、扉のほうへ'],
  wish:     ['愿你心里，也有一扇敞开的门', 'May there be an open door in you', 'Qu’il y ait en toi une porte ouverte', 'Que haya en ti una puerta abierta', 'ขอให้ในใจเธอมีประตูที่เปิดกว้าง', 'あなたの心にも、開いた扉がありますように'],
  gone:     ['银杏正黄', 'The ginkgo is gold', 'Le ginkgo est d’or', 'El ginkgo está dorado', 'แปะก๊วยเป็นสีทอง', '黄金色のいちょう'],
  goneNote: ['垫子还在原处，什么时候来都可以', 'The cushion stays where it is. Come back whenever you like', 'Le coussin reste à sa place. Revenez quand vous voudrez', 'El cojín sigue en su sitio. Vuelve cuando quieras', 'เบาะยังอยู่ที่เดิม กลับมาเมื่อไรก็ได้', '座布団はそのまま。いつでもどうぞ'],
  paused:   ['殿里静止了', 'The hall is still', 'La salle est immobile', 'La sala está quieta', 'วิหารหยุดนิ่ง', 'お堂は静止しています'],
  sound:    ['听殿里的声音', 'Hear the hall', 'Écouter la salle', 'Oír la sala', 'ฟังเสียงในวิหาร', 'お堂の音を聴く'],
  cardLine: ['在归元寺想象中的殿堂里，为你静坐了片刻', 'In an imagined hall at Guiyuan Temple, I sat awhile for you', 'Dans une salle imaginée du temple Guiyuan, je me suis assis un moment pour toi', 'En una sala imaginada del templo Guiyuan, me senté un rato por ti', 'ในวิหารในจินตนาการที่วัดกุยหยวน ฉันนั่งนิ่งสักครู่เพื่อเธอ', '帰元寺の想像のお堂で、あなたを思ってしばし坐りました']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
