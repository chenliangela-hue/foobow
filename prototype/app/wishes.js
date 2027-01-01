// Reflections never enter the saved app state. Only the visitor reads the draft.
function createWishes() {
  const root = document.getElementById("screen-wishes");
  const field = root.querySelector("textarea");
  const reply = root.querySelector("output");
  const copy = {
    "zh-Hans": {
      intro:"借传统习俗静思片刻。这里只提供寄语，不做预测或命理推算。",
      privacy:"可以留空。文字仅自己可见，切换话题或离开即清空。",
      clear:"清空", read:"读一段寄语", draw:"抽一签",
      thought:"写下此刻所想",
      lamp:{title:"为谁点一盏灯",light:"点亮心灯",lit:"灯亮了。",rest:"轻轻熄灯",kinds:["心愿","感谢","怀念"],hints:["愿你……","谢谢你……","我记得……"],says:["有些好意，会暖很久。你想谢谢他什么？","灯光替你记着。想起他的哪件小事，你会微笑？"]},
      topics:["祈福","求一份善意","今日黄历","求灵签","求八字","周公解梦","宝宝起名","占卜"],
      prompts:[
        "愿你今日多一分轻松。想把这句话送给谁？",
        "想一位你信任的人。今天希望对方怎样陪伴你？",
        "看看窗外，今天的天气适合做哪件小事？",
        "松间月。把一件不急的事放到明天，今晚会有什么不同？",
        "回想一路陪你长大的习惯，哪一个值得留下？",
        "醒来时，哪一种感受留得最久？",
        "从山水草木里，选一个寄托希望的字。",
        "如果答案还没出现，今天有什么可以先试一小步？",
        "溪水。绕过眼前的石头，还有哪条路可走？",
        "归舟。今天有什么小事让你有回家的感觉？"
      ]
    },
    "en": {
      intro:"These traditions offer prompts for reflection. There are no predictions or personal calculations.",
      privacy:"Writing is optional and private. Changing topics or leaving clears your words.",
      clear:"Clear", read:"Read a reflection", draw:"Draw a lot",
      thought:"Write what is on your mind",
      lamp:{title:"Light a lamp for someone",light:"Light the lamp",lit:"The lamp is lit.",rest:"Let it rest",kinds:["A wish","Thanks","Remembrance"],hints:["May you…","Thank you for…","I remember…"],says:["Some kindness stays warm for years. What would you like to thank them for?","The light remembers with you. Which small thing about them makes you smile?"]},
      topics:["A blessing","Ask for kindness","Lunar calendar","Draw a lot","Eight characters","Dream reflection","Baby names","Symbols"],
      prompts:[
        "May today feel a little lighter. Who comes to mind?",
        "Think of someone you trust. What small kindness could you ask of them today?",
        "Look outside. What small act suits the weather today?",
        "Moon through the pines. What could wait until tomorrow?",
        "What habit from your early years would you keep?",
        "Which feeling stayed with you after waking?",
        "Choose a word from nature that carries a hope for this child.",
        "While the answer is unclear, what small thing could you try?",
        "Stream. What other route could take you around this obstacle?",
        "Returning boat. What made you feel at home today?"
      ]
    },
    "fr": {
      intro:"Ces traditions invitent à la réflexion. Elles ne prédisent rien et ne font aucun calcul personnel.",
      privacy:"Écrire est facultatif et privé. Changer de sujet ou quitter cette page efface votre texte.",
      clear:"Effacer", read:"Lire une pensée", draw:"Tirer un billet",
      thought:"Écrivez ce qui vous vient",
      lamp:{title:"Allumer une lampe pour quelqu’un",light:"Allumer la lampe",lit:"La lampe est allumée.",rest:"La laisser reposer",kinds:["Un vœu","Un merci","Un souvenir"],hints:["Que tu…","Merci pour…","Je me souviens…"],says:["Certaines bontés restent chaudes des années. De quoi aimeriez-vous dire merci\u00a0?","La lumière se souvient avec vous. Quel petit détail de cette personne vous fait sourire\u00a0?"]},
      topics:["Une bénédiction","Demander du soutien","Calendrier lunaire","Tirer un billet","Huit caractères","Souvenir de rêve","Prénoms","Symboles"],
      prompts:[
        "Que la journée soit plus douce. À qui pensez-vous\u00a0?",
        "Quel petit service pourriez-vous demander à une personne de confiance\u00a0?",
        "Regardez dehors. Quel geste se prête au temps qu’il fait\u00a0?",
        "La lune entre les pins. Que pourriez-vous laisser pour demain\u00a0?",
        "Quelle habitude de votre enfance aimeriez-vous garder\u00a0?",
        "Quelle émotion est restée au réveil\u00a0?",
        "Quel mot de la nature porte un souhait pour cet enfant\u00a0?",
        "Dans le doute, quel petit pas pourriez-vous tenter\u00a0?",
        "Le ruisseau. Par où pourriez-vous contourner cet obstacle\u00a0?",
        "La barque revient. Quel moment vous a fait sentir chez vous\u00a0?"
      ]
    },
    "es": {
      intro:"Estas tradiciones invitan a reflexionar. No hacen predicciones ni cálculos personales.",
      privacy:"Escribir es opcional y privado. El texto se borra al cambiar de tema o salir.",
      clear:"Borrar", read:"Leer una reflexión", draw:"Sacar una suerte",
      thought:"Escribe lo que piensas",
      lamp:{title:"Enciende una lámpara por alguien",light:"Encender la lámpara",lit:"La lámpara está encendida.",rest:"Dejarla descansar",kinds:["Un deseo","Gracias","Un recuerdo"],hints:["Que tú…","Gracias por…","Recuerdo…"],says:["Hay bondades que dan calor durante años. ¿Qué te gustaría agradecerle?","La luz recuerda contigo. ¿Qué pequeño detalle de esa persona te hace sonreír?"]},
      topics:["Una bendición","Pedir apoyo","Calendario lunar","Sacar una suerte","Ocho caracteres","Recuerdo de un sueño","Nombres","Símbolos"],
      prompts:[
        "Que hoy sea un poco más fácil. ¿En quién piensas?",
        "¿Qué pequeño favor podrías pedirle a alguien de confianza?",
        "Mira por la ventana. ¿Qué gesto encaja con el tiempo de hoy?",
        "La luna entre los pinos. ¿Qué podría esperar hasta mañana?",
        "¿Qué hábito de la infancia te gustaría conservar?",
        "¿Qué emoción se quedó contigo al despertar?",
        "Elige una palabra de la naturaleza que exprese un deseo para este bebé.",
        "Si aún tienes dudas, ¿qué pequeño paso podrías dar hoy?",
        "Arroyo. ¿Qué otro camino te ayudaría a rodear este obstáculo?",
        "El barco regresa. ¿Qué te hizo sentir en casa hoy?"
      ]
    },
    "ja": {
      intro:"伝統の習わしをきっかけに、心を見つめる時間です。未来の予言や運勢の計算は行いません。",
      privacy:"書くかどうかは自由です。文章は自分だけに見え、話題を変えるか画面を離れると消えます。",
      clear:"消す", read:"言葉を読む", draw:"おみくじを引く",
      thought:"今思うことを書く",
      lamp:{title:"誰かのために灯りをともす",light:"灯りをともす",lit:"灯りがともりました。",rest:"そっと消す",kinds:["願い","感謝","追憶"],hints:["あなたが…","ありがとう…","覚えています…"],says:["やさしさは、長いあいだ温かいままです。何に「ありがとう」と伝えたいですか？","灯りも一緒に覚えています。その人のどんな小さなことを思うと、ほほえみますか？"]},
      topics:["祈り","助けを求める","今日の旧暦","おみくじ","四柱推命","夢の余韻","名づけ","象徴"],
      prompts:[
        "今日が少し穏やかでありますように。誰の顔が浮かびますか？",
        "信頼する人に、小さなお願いをするとしたら？",
        "窓の外を見てみましょう。今日の天気に合う小さな親切は何ですか？",
        "松の間の月。明日まで待てることは何でしょう？",
        "子どもの頃からの習慣で、大切にしたいのはどれですか？",
        "目覚めたあと、どんな気持ちがいちばん長く残りましたか？",
        "この子への願いを込めて、自然から一文字選んでみましょう。",
        "答えが見えない今、試せる小さな一歩は何でしょう？",
        "小川。目の前の石を回り込む道はありますか？",
        "帰り舟。今日、ほっと我が家に帰ったように感じた瞬間は？"
      ]
    },
    "th": {
      intro:"ใช้ประเพณีเหล่านี้เป็นโอกาสทบทวนใจ ไม่มีการทำนายหรือคำนวณดวงส่วนบุคคล",
      privacy:"เขียนหรือไม่ก็ได้ มีเพียงคุณที่เห็น ข้อความจะถูกลบเมื่อเปลี่ยนหัวข้อหรือออกจากหน้านี้",
      clear:"ล้าง", read:"อ่านข้อคิด", draw:"จับใบเซียมซี",
      thought:"เขียนสิ่งที่อยู่ในใจ",
      lamp:{title:"จุดตะเกียงให้ใครสักคน",light:"จุดตะเกียง",lit:"ตะเกียงสว่างแล้ว",rest:"ดับตะเกียงเบา ๆ",kinds:["คำอวยพร","คำขอบคุณ","ความระลึกถึง"],hints:["ขอให้คุณ…","ขอบคุณสำหรับ…","ฉันยังจำได้…"],says:["ความมีน้ำใจบางอย่างอบอุ่นอยู่นานหลายปี คุณอยากขอบคุณเขาเรื่องอะไร","แสงนี้ร่วมระลึกไปกับคุณ เรื่องเล็ก ๆ เรื่องใดของเขาที่ทำให้คุณยิ้ม"]},
      topics:["ขอพร","ขอน้ำใจ","ปฏิทินจันทรคติ","เสี่ยงเซียมซี","อักษรแปดตัว","ทบทวนความฝัน","ตั้งชื่อลูก","สัญลักษณ์"],
      prompts:[
        "ขอให้วันนี้เบาใจขึ้นอีกนิด คุณนึกถึงใครบ้าง",
        "วันนี้คุณอยากขอความช่วยเหลือเล็ก ๆ อะไรจากคนที่ไว้ใจ",
        "มองออกไปนอกหน้าต่าง วันนี้เหมาะกับการทำสิ่งดี ๆ อะไร",
        "จันทร์กลางสน เรื่องใดรอถึงวันพรุ่งนี้ได้บ้าง",
        "นิสัยอะไรในวัยเด็กที่คุณอยากรักษาไว้",
        "ความรู้สึกใดอยู่กับคุณนานที่สุดหลังตื่น",
        "เลือกคำจากธรรมชาติที่สื่อถึงความหวังให้เด็กคนนี้",
        "ขณะที่คำตอบยังไม่ชัด คุณจะลองก้าวเล็ก ๆ อะไรได้บ้าง",
        "ลำธาร มีทางอื่นใดที่พาคุณอ้อมก้อนหินตรงหน้าได้บ้าง",
        "เรือกลับฝั่ง วันนี้มีช่วงเวลาใดที่ทำให้รู้สึกเหมือนได้กลับบ้าน"
      ]
    }
  };
  // Visits that begin here. Each has a picture, its address in the app and its words.
  const visits = {
    muyu: {
      picture:"../play/woodfish/assets/still-choose.webp", address:() => woodfishAddress(),
      "zh-Hans":{title:"木鱼",go:"走进茶室",note:"不计次数，想停就停。",
        intro:"一间想象中的茶室，窗外正下着雨。轻轻敲一下木鱼，听声音慢慢走远，雨也会一点点停下来。"},
      en:{title:"Wooden fish",go:"Step into the room",note:"Nothing is counted. Stop whenever you like.",
        intro:"An imagined tea room, with rain outside the window. Knock softly and listen to the sound travel away. Little by little, the rain grows quiet."},
      fr:{title:"Poisson de bois",go:"Entrer dans la pièce",note:"Rien n’est compté. Arrêtez-vous quand vous voulez.",
        intro:"Une chambre de thé imaginée, et la pluie derrière la fenêtre. Frappez doucement, écoutez le son s’éloigner, et la pluie s’apaise peu à peu."},
      es:{title:"Pez de madera",go:"Entrar en la sala",note:"No se cuenta nada. Para cuando quieras.",
        intro:"Una sala de té imaginada, con lluvia tras la ventana. Toca con suavidad, escucha cómo se aleja el sonido y, poco a poco, la lluvia se calma."},
      ja:{title:"木魚",go:"茶室に入る",note:"回数は数えません。いつやめてもかまいません。",
        intro:"想像の茶室。窓の外は雨。木魚をそっと打って、遠ざかる音に耳を澄ませていると、雨は少しずつ静かになっていきます。"},
      th:{title:"ปลาไม้",go:"เข้าไปในห้อง",note:"ไม่มีการนับ หยุดเมื่อไรก็ได้",
        intro:"ห้องน้ำชาในจินตนาการ นอกหน้าต่างมีฝนตก เคาะปลาไม้เบา ๆ ฟังเสียงค่อย ๆ ไกลออกไป แล้วฝนจะค่อย ๆ ซาลง"}
    },
    incense: {
      picture:"../play/incense/assets/still-gather.webp", address:() => incenseAddress(),
      "zh-Hans":{title:"一炷香",go:"走进书斋",note:"没有时限，想坐多久就坐多久。",
        intro:"一间想象中的书斋，夜深了，烛还亮着。挑一味香，点燃它，看烟慢慢变直，云在小山脚下聚拢来。"},
      en:{title:"Incense",go:"Step into the study",note:"There is no hurry. Stay as long as you like.",
        intro:"An imagined study at night. Light some incense and rest your hand. The smoke grows straight, and clouds gather below a small mountain."},
      fr:{title:"Encens",go:"Entrer dans le cabinet",note:"Rien ne presse. Restez aussi longtemps que vous voulez.",
        intro:"Un cabinet imaginé, tard le soir. Allumez un encens, posez la main. La fumée se redresse, des nuages entourent une petite montagne."},
      es:{title:"Incienso",go:"Entrar en el estudio",note:"No hay prisa. Quédate cuanto quieras.",
        intro:"Un estudio imaginado, de noche. Enciende un incienso y descansa la mano. El humo se endereza y las nubes rodean un pequeño monte."},
      ja:{title:"お香",go:"書斎に入る",note:"時間の決まりはありません。好きなだけどうぞ。",
        intro:"想像の書斎、夜更け。香を選んで焚き、手をとめると、煙はまっすぐになり、小さな山に雲が集まってきます。"},
      th:{title:"ธูปหนึ่งดอก",go:"เข้าไปในห้องหนังสือ",note:"ไม่มีกำหนดเวลา นั่งนานเท่าที่ใจต้องการ",
        intro:"ห้องหนังสือในจินตนาการยามดึก เลือกกลิ่นหอมแล้วจุด เมื่อมือหยุดนิ่ง ควันจะตรงขึ้น และเมฆจะมารวมกันที่เชิงเขาลูกน้อย"}
    },
    breath: {
      picture:"../play/breath/assets/still-gather.webp", address:() => breathAddress(),
      "zh-Hans":{title:"一呼一吸",go:"去海湾",note:"快慢都可以，随着自己的呼吸就好。",
        intro:"一片想象中的海湾，天快黑了。吸气时，海水慢慢退去；呼气时，它带着蓝光回来。潮水涨上来，小船就浮起来了。"},
      en:{title:"Breathing",go:"Go to the bay",note:"There is no right pace. Breathe as you like.",
        intro:"An imagined bay at nightfall. Breathe in and the sea draws back. Breathe out and it returns, glowing blue, until a little boat floats."},
      fr:{title:"Respirer",go:"Aller à la baie",note:"Aucun rythme imposé. Respirez comme vous voulez.",
        intro:"Une baie imaginée, au crépuscule. Inspirez, la mer recule. Expirez, elle revient en lueur bleue et soulève une petite barque."},
      es:{title:"Respirar",go:"Ir a la bahía",note:"No hay un ritmo correcto. Respira como quieras.",
        intro:"Una bahía imaginada, al anochecer. Inhala y el mar se aleja. Exhala y vuelve con un brillo azul, hasta que flota una barca."},
      ja:{title:"呼吸",go:"入り江へ行く",note:"速さに決まりはありません。楽に呼吸してください。",
        intro:"想像の入り江、日暮れどき。息を吸うと海が引き、吐くと青く光って戻ってきます。潮が満ちると、小舟が浮かびます。"},
      th:{title:"หายใจ",go:"ไปที่อ่าว",note:"ไม่มีจังหวะที่ถูกหรือผิด หายใจตามสบาย",
        intro:"อ่าวในจินตนาการยามค่ำ หายใจเข้า ทะเลถอยออกไป หายใจออก ทะเลกลับมาพร้อมแสงสีฟ้า จนเรือลำน้อยลอยขึ้น"}
    },
    pebbles: {
      picture:"../play/pebbles/assets/still-gather.webp", address:() => pebblesAddress(),
      "zh-Hans":{title:"溪石",go:"去溪边",note:"放在石上，或放进水里，都很好。",
        intro:"一条想象中的秋日小溪。把石头一块一块叠起来，或放进水里，让水绕着它走。天黑以后，最后一块石头会自己来。"},
      en:{title:"Stream pebbles",go:"Go to the stream",note:"On the rock or in the water: both are right.",
        intro:"An imagined stream in autumn. Set the stones on a rock, or lay them in the water. When night falls, the last stone comes by itself."},
      fr:{title:"Galets du ruisseau",go:"Aller au ruisseau",note:"Sur le rocher ou dans l’eau, tout est bien.",
        intro:"Un ruisseau imaginé, en automne. Posez les pierres sur un rocher ou dans l’eau. À la nuit, la dernière pierre vient toute seule."},
      es:{title:"Piedras del arroyo",go:"Ir al arroyo",note:"Sobre la roca o en el agua: todo está bien.",
        intro:"Un arroyo imaginado, en otoño. Pon las piedras sobre una roca o en el agua. Al caer la noche, la última piedra viene sola."},
      ja:{title:"小川の石",go:"小川へ行く",note:"岩の上でも、水の中でも、どちらでも大丈夫。",
        intro:"想像の小川、秋の夕方。石を岩の上に重ねたり、水の中へ置いたり。夜になると、最後の石がひとりでにやって来ます。"},
      th:{title:"หินในลำธาร",go:"ไปที่ลำธาร",note:"จะวางบนหินหรือในน้ำก็ดีทั้งนั้น",
        intro:"ลำธารในจินตนาการยามฤดูใบไม้ร่วง วางหินซ้อนบนหินใหญ่ หรือวางลงในน้ำ เมื่อค่ำลง หินก้อนสุดท้ายจะมาเอง"}
    },
    wheel: {
      picture:"../play/wheel/assets/still-gather.webp", address:() => wheelAddress(),
      "zh-Hans":{title:"转经轮",go:"去看经轮",note:"推一推，或让风来转，都很好。",
        intro:"一座想象中的雪山，天还没亮。轻轻转动经轮，第一缕光就从山顶慢慢走下来，最后来到你这里。不用信什么，也不用数。"},
      en:{title:"Prayer wheel",go:"Go to the wheel",note:"By hand or by the wind: both are right.",
        intro:"An imagined mountain before dawn. Turn the wheel gently, and the first light walks down from the summit until it reaches you."},
      fr:{title:"Moulin à prières",go:"Aller au moulin",note:"À la main ou par le vent, tout est bien.",
        intro:"Une montagne imaginée, avant l’aube. Tournez doucement le moulin : la lumière descend du sommet et vient jusqu’à vous."},
      es:{title:"Rueda de oración",go:"Ir a la rueda",note:"Con la mano o con el viento: todo está bien.",
        intro:"Una montaña imaginada, antes del alba. Gira la rueda con suavidad y la primera luz bajará desde la cumbre hasta ti."},
      ja:{title:"マニ車",go:"マニ車のそばへ",note:"手で回しても、風にまかせても大丈夫。",
        intro:"想像の雪山、夜明け前。マニ車をそっと回すと、最初の光が頂から降りてきて、最後にあなたのもとへ届きます。"},
      th:{title:"กงล้อมนตรา",go:"ไปที่กงล้อ",note:"จะหมุนด้วยมือหรือให้ลมช่วยก็ดีทั้งนั้น",
        intro:"ภูเขาหิมะในจินตนาการก่อนฟ้าสาง หมุนกงล้อเบา ๆ แล้วแสงแรกจะค่อย ๆ ลงมาจากยอดเขา จนมาถึงคุณ"}
    },
    lantern: {
      picture:"../play/lantern/assets/still-full.webp", address:() => lanternAddress(),
      "zh-Hans":{title:"天灯",go:"去放一盏灯",note:"用手捧着，或按一下按钮，都可以。",
        intro:"一片想象中的湖，天快黑了。捧住一盏纸灯，等它暖起来，再松开手。它升上去，远处的灯也一盏一盏亮了。这盏灯只在这里飞，不会落下。"},
      en:{title:"Sky lantern",go:"Go to the lantern",note:"Hold it, or press a button: both are right.",
        intro:"An imagined lake at dusk. Warm a paper lantern, then let it go. It rises, and light answers from the hills. It flies only here, so nothing falls."},
      fr:{title:"Lanterne céleste",go:"Aller à la lanterne",note:"Tenez-la, ou touchez un bouton : tout est bien.",
        intro:"Un lac imaginé, au crépuscule. Réchauffez une lanterne de papier, puis laissez-la partir. Elle monte, et les collines s’éclairent."},
      es:{title:"Farol volador",go:"Ir al farol",note:"Sostenlo o pulsa un botón: todo está bien.",
        intro:"Un lago imaginado, al anochecer. Da calor a un farol de papel y luego déjalo ir. Sube, y las colinas responden con luz."},
      ja:{title:"天灯",go:"天灯のそばへ",note:"手を添えても、ボタンでも大丈夫。",
        intro:"想像の湖、日の暮れるころ。紙の灯りを温めて、そっと手を離します。昇っていくと、遠くの灯りがひとつずつ応えます。飛ぶのはここだけです。"},
      th:{title:"โคมลอย",go:"ไปที่โคม",note:"จะประคองด้วยมือหรือกดปุ่มก็ได้ทั้งนั้น",
        intro:"ทะเลสาบในจินตนาการยามพลบค่ำ ประคองโคมกระดาษให้อุ่น แล้วปล่อยมือ โคมลอยขึ้นไป แล้วแสงจากขุนเขาก็ค่อย ๆ ตอบกลับมา"}
    }
  };
  // Lots 3, 8 and 9 take turns, so drawing again always brings a different one.
  const lots = [3,8,9];
  let turn = Math.floor(Math.random()*lots.length);
  let selected = 0, message = null, language;
  const room = root.querySelector(".wish-room"), cardRoom = root.querySelector("#cardRoom"), yearRoom = root.querySelector("#yearRoom"), lotRoom = root.querySelector("#lotRoom"), dreamRoom = root.querySelector("#dreamRoom"), pillarRoom = root.querySelector("#pillarRoom"), namesRoom = root.querySelector("#namesRoom"), sandRoom = root.querySelector("#sandRoom");
  const read = root.querySelector("#reflect");
  const put = root.querySelector("#clearWish");
  const slip = root.querySelector(".wish-slip p");
  const door = root.querySelector("#wishVisit"), scene = root.querySelector(".wish-scene");

  function drawVisit(visit) {
    const strings = visit[language], address = visit.address();
    root.querySelector("#wishes-title").textContent = strings.title;
    root.querySelector("#wishIntro").textContent = strings.intro;
    root.querySelector("#wishPrivacy").textContent = strings.note;
    door.textContent = strings.go;
    door.hidden = !address;
    if (address) door.href = address;
    scene.src = visit.picture;
    put.hidden = true;
    reply.textContent = slip.textContent = "";
  }

  // The card has a page of its own. Its code is fetched when somebody opens it.
  let card;
  function drawCard() {
    card ||= import("./card/page.mjs").then(({createCard}) => createCard(cardRoom,visitor.nameOf));
    // Somebody who came by the button on another wish starts at the title.
    const lost = document.activeElement === root.querySelector("#wishCard");
    card.then(page => {
      if (selected !== "card") return;
      page.render(language);
      page.open(lost);
    }).catch(() => {
      // Without its code the page would be empty. The first wish needs nothing more.
      card = null;
      if (selected === "card") visitor.record({view:"wishes",page:"bless"},true);
    });
  }

  // The lunar calendar is a gate onto the turning year. Should its code be missing, the slip of paper is still there.
  let year, yearLost = false;
  function drawYear() {
    year ||= import("./year/page.mjs").then(({createYear}) => createYear(yearRoom,{lunarDay,toPage:visitor.toPage}));
    year.then(page => {
      if (selected !== 2) return;
      page.render(language);
      if (root.classList.contains("active")) page.open();
    }).catch(() => {
      yearLost = true;
      draw();
    });
  }

  // Drawing a lot: a tube to shake and a scroll that paints itself. Here too the slip of paper stands in if the code is missing.
  let tube, tubeLost = false;
  function drawLots() {
    tube ||= import("./lot/page.mjs").then(({createLots}) => createLots(lotRoom));
    tube.then(page => {
      if (selected !== 3) return;
      page.render(language);
      if (root.classList.contains("active")) page.open();
    }).catch(() => {
      tubeLost = true;
      draw();
    });
  }

  // Dream reflection: old dreams in the mist. The slip of paper stands in here as well.
  let dreams, dreamsLost = false;
  function drawDreams() {
    dreams ||= import("./dream/page.mjs").then(({createDreams}) => createDreams(dreamRoom));
    dreams.then(page => {
      if (selected !== 5) return;
      page.render(language);
      if (root.classList.contains("active")) page.open();
    }).catch(() => {
      dreamsLost = true;
      draw();
    });
  }

  // Eight characters: four revolving lanterns. The slip of paper stands in here as well.
  let pillars, pillarsLost = false;
  function drawPillars() {
    pillars ||= import("./pillars/page.mjs").then(({createPillars}) => createPillars(pillarRoom));
    pillars.then(page => {
      if (selected !== 4) return;
      page.render(language);
      if (root.classList.contains("active")) page.open();
    }).catch(() => {
      pillarsLost = true;
      draw();
    });
  }

  // Baby names: a flowering branch over water. The slip of paper stands in here as well.
  let names, namesLost = false;
  function drawNames() {
    names ||= import("./names/page.mjs").then(({createNames}) => createNames(namesRoom));
    names.then(page => {
      if (selected !== 6) return;
      page.render(language);
      if (root.classList.contains("active")) page.open();
    }).catch(() => {
      namesLost = true;
      draw();
    });
  }

  // Symbols: three lines in fine sand. The slip of paper stands in here as well.
  let sand, sandLost = false;
  function drawSand() {
    sand ||= import("./sand/page.mjs").then(({createSand}) => createSand(sandRoom));
    sand.then(page => {
      if (selected !== 7) return;
      page.render(language);
      if (root.classList.contains("active")) page.open();
    }).catch(() => {
      sandLost = true;
      draw();
    });
  }

  // A lamp is lit for somebody: with a wish, with thanks or in remembrance.
  const kinds = ["#lampWishes","#lampThanks","#lampMemory"].map(id => root.querySelector(id));
  let kind = 0;
  kinds.forEach((button, index) => {
    button.onclick = () => { if (kind !== index) { kind = index; message = null; draw(); } };
  });
  // The rainy study beside it comes alive when its code has arrived. Until then, and without it, its two paintings are there.
  let study;
  function drawStudy(lit) {
    study ||= import("./lamp/page.mjs").then(({createLamp}) => createLamp(root.querySelector(".wish-picture")));
    study.then(scene => {
      if (selected < 2 && !room.hidden && root.classList.contains("active")) scene.show(lit,selected ? 0 : kind);
      else scene.leave();
    }).catch(() => {});
  }

  function draw() {
    const making = selected === "card", turning = selected === 2 && !yearLost, drawing = selected === 3 && !tubeLost, dreaming = selected === 5 && !dreamsLost, naming = selected === 4 && !pillarsLost, flowering = selected === 6 && !namesLost, tracing = selected === 7 && !sandLost;
    room.hidden = making || turning || drawing || dreaming || naming || flowering || tracing;
    cardRoom.hidden = !making;
    yearRoom.hidden = !turning;
    lotRoom.hidden = !drawing;
    dreamRoom.hidden = !dreaming;
    pillarRoom.hidden = !naming;
    namesRoom.hidden = !flowering;
    sandRoom.hidden = !tracing;
    if (study || selected < 2) drawStudy(message !== null);
    if (making) return drawCard();
    if (turning) return drawYear();
    if (drawing) return drawLots();
    if (dreaming) return drawDreams();
    if (naming) return drawPillars();
    if (flowering) return drawNames();
    if (tracing) return drawSand();
    const strings = copy[language], lamp = selected === 0, lit = message !== null, visit = visits[selected];
    room.dataset.scene = visit ? "visit" : lamp ? "lamp" : "slip";
    room.classList.toggle("lit",lit);
    root.querySelector("#wishIntro").hidden = selected < 2;
    door.hidden = !visit;
    for (const part of [field,read,root.querySelector("#wishLabel"),root.querySelector("#wishCard")]) part.hidden = !!visit;
    if (visit) return drawVisit(visit);
    root.querySelector("#wishes-title").textContent = lamp ? strings.lamp.title : strings.topics[selected];
    root.querySelector("#wishIntro").textContent = strings.intro;
    root.querySelector("#wishLabel").textContent = strings.thought;
    field.placeholder = lamp ? strings.lamp.hints[kind] : "";
    root.querySelector("#lampKinds").hidden = !lamp;
    kinds.forEach((button, index) => {
      button.textContent = strings.lamp.kinds[index];
      button.ariaPressed = String(index === kind);
    });
    root.querySelector("#wishPrivacy").textContent = strings.privacy;
    read.textContent = lamp ? strings.lamp.light : selected === 3 ? strings.draw : strings.read;
    put.textContent = lamp && lit ? strings.lamp.rest : strings.clear;
    put.hidden = !lit && !field.value;
    let text = !lit ? "" : lamp && kind ? strings.lamp.says[kind-1] : strings.prompts[message];
    const date = message === 2 ? lunarDay(new Date(),language) : "";
    slip.textContent = date ? date + "\n" + text : text;
    if (date) text = date + " · " + text;
    reply.textContent = lamp && lit ? strings.lamp.lit + (/^(zh|ja)/.test(language) ? "" : " ") + text : text;
  }
  function clear() {
    field.value = "";
    message = null;
    card?.then(page => page.clear());
    year?.then(page => page.clear()).catch(() => {});
    tube?.then(page => page.clear()).catch(() => {});
    dreams?.then(page => page.clear()).catch(() => {});
    pillars?.then(page => page.clear()).catch(() => {});
    names?.then(page => page.clear()).catch(() => {});
    sand?.then(page => page.clear()).catch(() => {});
    if (language) draw();
  }
  function select(index) {
    if (selected !== index) { selected = index; clear(); }
    else if (index < 8 && language) draw(); // back from another screen: whatever moves on this page is there again
  }
  function render(locale) {
    const next = Object.hasOwn(copy,locale) ? locale : "en";
    if (language === next) return;
    language = next;
    draw();
  }
  read.onclick = () => {
    message = selected === 3 ? lots[turn++ % lots.length] : selected;
    room.classList.remove("lit");
    void room.offsetWidth; // Lets the light or the slip arrive again.
    draw();
  };
  field.oninput = draw;
  put.onclick = () => { clear(); field.focus(); };
  scene.onclick = () => door.click();
  // Touching the lamp itself lights it too. It never clears what somebody has written.
  root.querySelector(".wish-picture").onclick = () => { if (selected === 0 && message === null) read.onclick(); };
  window.addEventListener("pagehide",clear);
  return { render, clear, show:select };
}

// Today in the Chinese lunar calendar, in words people use.
function lunarDay(date, locale) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-u-ca-chinese",{month:"numeric",day:"numeric"}).formatToParts(date).map(part=>[part.type,part.value]));
  const month = parseInt(parts.month,10), day = parseInt(parts.day,10), leap = /\D/.test(parts.month);
  const ones = "一二三四五六七八九十";
  if (locale === "zh-Hans") {
    const name = ["正","二","三","四","五","六","七","八","九","十","冬","腊"][month-1];
    const count = day < 11 ? "初"+ones[day-1] : day < 20 ? "十"+ones[day-11] : day === 20 ? "二十" : day < 30 ? "廿"+ones[day-21] : "三十";
    return "农历" + (leap ? "闰" : "") + name + "月" + count;
  }
  // Written numbers, because the slip is read from top to bottom.
  const kanji = n => (n > 19 ? ones[Math.floor(n/10)-1] : "") + (n > 9 ? "十" : "") + (n%10 ? ones[n%10-1] : "");
  if (locale === "ja") return "旧暦" + (leap ? "閏" : "") + kanji(month) + "月" + kanji(day) + "日";
  if (locale === "fr") return "Calendrier lunaire\u00a0: " + (month === 1 ? "1er" : month + "e") + " mois" + (leap ? " bis" : "") + ", jour " + day;
  if (locale === "es") return "Calendario lunar: mes " + month + (leap ? " bis" : "") + ", día " + day;
  if (locale === "th") return "ปฏิทินจันทรคติ เดือน " + month + (leap ? " (อธิกมาส)" : "") + " วันที่ " + day;
  return "Lunar calendar: " + (leap ? "leap " : "") + "month " + month + ", day " + day;
}
