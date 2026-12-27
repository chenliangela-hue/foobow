// Every word on screen. zh-Hans leads; the other five follow its meaning, not its word order.
import { COPY as LAKE, LOCALES, NAMES, pickLocale } from '../../koi-release/src/copy.mjs';
export { LOCALES, NAMES, pickLocale };
const rows = {
  title:    ['听水', 'Listen to the water', 'Écouter l’eau', 'Escuchar el agua', 'ฟังเสียงน้ำ', '水音を聴く'],
  fish:     ['三种声音', 'Three sounds', 'Trois sons', 'Tres sonidos', 'เสียงสามเสียง', '三つの音'],
  virtual:  ['想象中的湖岸', 'An imagined shore', 'Une rive imaginée', 'Una orilla imaginada', 'ริมฝั่งในจินตนาการ', '想像の岸辺'],
  invite:   ['雾里什么也看不见，正好听一听', 'There is little to see in the mist, and much to hear', 'Dans la brume, peu à voir et beaucoup à entendre', 'En la niebla hay poco que ver y mucho que oír', 'ในหมอกแทบมองไม่เห็นอะไร แต่มีเสียงให้ฟังมากมาย', '霧の中では、見えないぶん、よく聴こえます'],
  inviteHome: ['雾又来了，湖还在那里说话', 'The mist is back, and the lake is still speaking', 'La brume est revenue, et le lac parle encore', 'La niebla ha vuelto, y el lago sigue hablando', 'หมอกกลับมาแล้ว และทะเลสาบยังคงพูดอยู่', '霧がまた来て、湖はまだ話しています'],
  enter:    ['带着声音，走进雾里', 'Enter with sound', 'Entrer avec le son', 'Entrar con sonido', 'เข้าไปพร้อมเสียง', '音とともに入る'],
  hush:     ['静静地走进去', 'Enter quietly', 'Entrer en silence', 'Entrar en silencio', 'เข้าไปเงียบ ๆ', '静かに入る'],
  hear:     ['转向一个声音', 'Turn toward a sound', 'Se tourner vers un son', 'Volverse hacia un sonido', 'หันไปหาเสียงหนึ่ง', 'ひとつの音のほうへ'],
  enough:   ['够了，等天亮', 'Enough. Wait for the light', 'Cela suffit. Attendre le jour', 'Es suficiente. Esperar la luz', 'พอแล้ว รอแสงเช้า', 'もう十分。夜明けを待つ'],
  wait:     ['等天亮', 'Wait for the light', 'Attendre le jour', 'Esperar la luz', 'รอแสงเช้า', '夜明けを待つ'],
  sit:      ['在岸边坐下', 'Sit down by the water', 'S’asseoir au bord de l’eau', 'Sentarse junto al agua', 'นั่งลงริมน้ำ', '水辺に座る'],
  first:    ['慢慢转头，朝着声音看。左边是水，前面是风，右边是芦苇', 'Turn your head slowly toward a sound. Water on the left, wind ahead, reeds on the right', 'Tournez lentement la tête vers un son. L’eau à gauche, le vent devant, les roseaux à droite', 'Gira la cabeza despacio hacia un sonido. Agua a la izquierda, viento enfrente, juncos a la derecha', 'ค่อย ๆ หันไปหาเสียง น้ำอยู่ทางซ้าย ลมอยู่ข้างหน้า ต้นอ้ออยู่ทางขวา', 'ゆっくり音のほうを向いて。左に水、前に風、右に葦'],
  heard0:   ['水一滴一滴落下来，说得很轻', 'Drop by drop, the water speaks softly', 'Goutte à goutte, l’eau parle tout bas', 'Gota a gota, el agua habla bajito', 'น้ำหยดทีละหยด พูดเบา ๆ', 'ひとしずくずつ、水は小さな声で話します'],
  heard1:   ['风没有样子，铃替它说话', 'The wind has no shape, so the bell speaks for it', 'Le vent n’a pas de forme, la cloche parle pour lui', 'El viento no tiene forma, y la campana habla por él', 'ลมไม่มีรูปร่าง กระดิ่งจึงพูดแทน', '風には姿がなく、鈴がかわりに話します'],
  heard2:   ['芦苇弯下腰，又慢慢站直', 'The reeds bow, and slowly rise again', 'Les roseaux se courbent, puis se redressent lentement', 'Los juncos se inclinan y vuelven a alzarse despacio', 'ต้นอ้อโน้มลง แล้วค่อย ๆ ตั้งขึ้นใหม่', '葦は身をかがめ、またゆっくり起き上がります'],
  dawn:     ['你听的时候，天亮了', 'While you were listening, the day came', 'Pendant que vous écoutiez, le jour est venu', 'Mientras escuchabas, llegó el día', 'ขณะที่คุณฟังอยู่ ฟ้าก็สว่างแล้ว', '聴いているうちに、夜が明けました'],
  rest:     ['现在它们一起说话了。随意看看，听听', 'Now they speak together. Look around, and listen', 'Ils parlent maintenant ensemble. Regardez autour de vous, écoutez', 'Ahora hablan juntos. Mira a tu alrededor y escucha', 'ตอนนี้ทุกเสียงพูดพร้อมกัน มองไปรอบ ๆ แล้วฟังดูเถิด', '今はみんなが一緒に話しています。見渡して、聴いてみて'],
  wish:     ['愿你心里，也有这样一处安静', 'May there be a quiet place like this within you', 'Qu’il y ait en vous un lieu aussi calme', 'Que haya dentro de ti un lugar así de tranquilo', 'ขอให้ในใจคุณมีที่เงียบสงบเช่นนี้', 'あなたの心にも、こんな静かな場所がありますように'],
  gone:     ['听过的湖，会留在耳边', 'A lake you have heard stays with you', 'Un lac qu’on a écouté reste avec nous', 'Un lago escuchado se queda contigo', 'ทะเลสาบที่เคยฟัง จะยังอยู่กับคุณ', '聴いた湖は、耳に残ります'],
  goneNote: ['这片湖岸是想象的。今天也可以停一分钟，听听身边最轻的声音', 'This shore is imagined. Today, you could stop for a minute and hear the softest sound near you', 'Cette rive est imaginée. Aujourd’hui, arrêtez-vous une minute et écoutez le son le plus doux autour de vous', 'Esta orilla es imaginada. Hoy puedes parar un minuto y oír el sonido más suave que tengas cerca', 'ริมฝั่งนี้เป็นเพียงจินตนาการ วันนี้ลองหยุดสักหนึ่งนาที แล้วฟังเสียงที่เบาที่สุดใกล้ตัวคุณ', 'この岸辺は想像の景色です。今日も一分だけ立ち止まって、そばのいちばん小さな音を聴いてみてください'],
  sound:    ['听湖的声音', 'Hear the lake', 'Entendre le lac', 'Oír el lago', 'ฟังเสียงทะเลสาบ', '湖の音を聴く'],
  home:     ['返回', 'Go back', 'Retour', 'Volver', 'กลับ', '戻る'],
  cardLine: ['在想象中的东湖岸边，听水，听风，听芦苇，天就亮了', 'On an imagined shore of East Lake: water, wind and reeds, and then the day came', 'Sur une rive imaginée du lac de l’Est : l’eau, le vent, les roseaux, puis le jour est venu', 'En una orilla imaginada del lago del Este: agua, viento, juncos, y luego llegó el día', 'ที่ริมฝั่งในจินตนาการของทะเลสาบตงหู ฟังน้ำ ฟังลม ฟังต้นอ้อ แล้วฟ้าก็สว่าง', '想像の東湖の岸辺で、水を、風を、葦を聴くうちに、夜が明けました']
};
export const COPY = Object.fromEntries(LOCALES.map((l, i) => [l, { ...LAKE[l], ...Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r[i]])) }]));
