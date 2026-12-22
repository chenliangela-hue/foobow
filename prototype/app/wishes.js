// Reflections never enter the saved app state. Only the visitor reads the draft.
function createWishes() {
  const root = document.getElementById("screen-wishes");
  const field = root.querySelector("textarea");
  const reply = root.querySelector("output");
  const options = root.querySelector(".wish-options");
  const titles = ["Wishes","心愿","Vœux","Deseos","อธิษฐาน","願い"];
  const copy = {
    "zh-Hans": {
      intro:"借传统习俗静思片刻。这里只提供寄语，不做预测或命理推算。",
      privacy:"可以留空。文字仅自己可见，切换话题或离开即清空。",
      clear:"清空", read:"读一段寄语", draw:"抽一签",
      topics:["祈福","求善意","今日黄历","求灵签","求八字","周公解梦","宝宝起名","占卜"],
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
      topics:["Bénédiction","Demander du soutien","Calendrier lunaire","Tirage au sort","Huit caractères","Souvenir de rêve","Prénoms","Symboles"],
      prompts:[
        "Que la journée soit plus douce. À qui pensez-vous ?",
        "Quel petit service pourriez-vous demander à une personne de confiance ?",
        "Regardez dehors. Quel geste se prête au temps qu’il fait ?",
        "La lune entre les pins. Que pourriez-vous laisser pour demain ?",
        "Quelle habitude de votre enfance aimeriez-vous garder ?",
        "Quelle émotion est restée au réveil ?",
        "Quel mot de la nature porte un souhait pour cet enfant ?",
        "Dans le doute, quel petit pas pourriez-vous tenter ?",
        "Le ruisseau. Par où pourriez-vous contourner cet obstacle ?",
        "La barque revient. Quel moment vous a fait sentir chez vous ?"
      ]
    },
    "es": {
      intro:"Estas tradiciones invitan a reflexionar. No hacen predicciones ni cálculos personales.",
      privacy:"Escribir es opcional y privado. El texto se borra al cambiar de tema o salir.",
      clear:"Borrar", read:"Leer una reflexión", draw:"Sacar una suerte",
      topics:["Bendición","Pedir ayuda","Calendario lunar","Sacar una suerte","Ocho caracteres","Sueños","Nombres de bebé","Símbolos"],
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
      topics:["คำอวยพร","ขอความช่วยเหลือ","ปฏิทินจันทรคติ","เซียมซี","แปดอักษร","ทบทวนความฝัน","ตั้งชื่อลูก","สัญลักษณ์"],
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
  const lotOptions = [3,8,9];
  let selected = 0, message = null, language;
  const label = root.querySelector("#wishLabel");
  const read = root.querySelector("#reflect");

  function clear() {
    field.value = "";
    message = null;
    reply.textContent = "";
  }
  function showMessage() {
    if (message === null) return;
    let text = copy[language].prompts[message];
    if (message === 2) {
      const date = new Intl.DateTimeFormat(language, {calendar:"chinese",month:"long",day:"numeric"}).format(new Date());
      text = date + " · " + text;
    }
    reply.textContent = text;
  }
  function select(index) {
    if (selected !== index) clear();
    selected = index;
    const strings = copy[language];
    [...options.children].forEach((b,i)=>b.setAttribute("aria-pressed", String(i === index)));
    label.textContent = strings.topics[selected];
    read.textContent = index === 3 ? strings.draw : strings.read;
  }
  function render(locale) {
    if (language === locale) return;
    language = Object.hasOwn(copy,locale) ? locale : "en";
    const strings = copy[language];
    root.querySelector("h2").textContent = titles[I18N.locales.indexOf(language)];
    root.querySelector("p").textContent = strings.intro;
    root.querySelector("small").textContent = strings.privacy;
    root.querySelector("#clearWish").textContent = strings.clear;
    options.replaceChildren(...strings.topics.map((topic,i)=>{
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = topic;
      b.onclick = () => select(i);
      return b;
    }));
    select(selected);
    showMessage();
  }
  read.onclick = () => {
    message = selected === 3 ? lotOptions[Math.floor(Math.random()*lotOptions.length)] : selected;
    showMessage();
  };
  root.querySelector("#clearWish").onclick = () => { clear(); field.focus(); };
  window.addEventListener("pagehide",clear);
  return { render, clear };
}
