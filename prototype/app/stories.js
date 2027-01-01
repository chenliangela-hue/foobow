// Short original editorial vignettes. No author profile, engagement metrics,
// user posts, or network calls enter this reading space.
const stories = (() => {
  const el = id => document.getElementById(id);
  const words = [
    ["Community","Short original stories from the Foobow editors","Back to Stories","Next story","Kindness wall · preview"],
    ["同行","福报编辑部 · 原创小故事","返回善意故事","下一篇","善意墙 · 预览"],
    ["Communauté","Petits récits originaux de la rédaction de Foobow","Retour\u00a0: Histoires","Histoire suivante","Mur de bonté · aperçu"],
    ["Comunidad","Relatos originales de la redacción de Foobow","Volver a Historias","Siguiente historia","Muro de bondad · vista previa"],
    ["ชุมชน","เรื่องสั้นจากทีมบรรณาธิการ Foobow","กลับไป เรื่องราว","เรื่องถัดไป","กำแพงน้ำใจ · ตัวอย่าง"],
    ["交流","福報編集部のオリジナル短編","戻る：物語","次の物語","やさしさの壁 · プレビュー"]
  ];
  // The ways into the letter from the clouds, the lake of lamps and the shared cards: the name, what one does there, what is known about the visitor, and the button.
  const doors = { send: [
    ["A letter from the clouds","Choose a blessing in an imagined tower above the clouds, fold it into a paper goose and let it fly. Then you have a link to give to one person.","No account, and nothing is posted. The link holds only which blessing you chose.","Write a letter"],
    ["云中锦书","在想象中的云上楼台，选一句祝福，折成纸雁，放它飞走。然后把链接发给那个人。","不需要账号，也不会公开。链接里只有这句话的编号。","写一封信"],
    ["Une lettre des nuages","Choisissez un vœu dans une tour imaginée au-dessus des nuages, pliez-le en oie de papier et laissez-le s’envoler. Vous aurez alors un lien à donner à une personne.","Sans compte, et rien n’est publié. Le lien indique seulement le vœu choisi.","Écrire une lettre"],
    ["Una carta de las nubes","Elige un buen deseo en una torre imaginada sobre las nubes, dóblalo en un ganso de papel y déjalo volar. Después tendrás un enlace para una persona.","Sin cuenta, y no se publica nada. El enlace solo indica qué deseo elegiste.","Escribir una carta"],
    ["จดหมายจากหมู่เมฆ","เลือกคำอวยพรในหอในจินตนาการเหนือหมู่เมฆ พับเป็นห่านกระดาษ แล้วปล่อยให้บินไป จากนั้นคุณจะมีลิงก์ไว้ส่งให้คนหนึ่งคน","ไม่ต้องมีบัญชี และไม่มีการเผยแพร่ ในลิงก์มีเพียงรหัสของคำอวยพรที่เลือก","เขียนจดหมาย"],
    ["雲の上からの手紙","想像の雲上の楼で祝福のことばを選び、紙の雁に折って空へ放ちます。できたリンクを、その人に送ってください。","アカウントは不要で、公開もされません。リンクに入るのは、選んだことばの番号だけです。","手紙を書く"]
  ], together: [
    ["A lake of lamps","Light a paper lotus and set it on an imagined lake at night. Everyone who is quiet at the same moment is one lamp beside yours, and all the lamps breathe together.","No account and no names. While your lamp burns, it is counted under a random number, and the page only ever hears a rounded count. When you go, it goes out within about a minute.","Go down to the water"],
    ["一湖灯火","点亮一朵纸莲，放到想象中的夜湖上。此刻静下来的每一个人，都是你身边的一盏灯；所有的灯一起呼吸。","不需要账号，也没有名字。灯亮着时，只用一个随机编号来数它，页面只知道大概有多少盏。你离开后，大约一分钟内灯就熄了。","走到水边"],
    ["Un lac de lumières","Allumez un lotus de papier et posez-le sur un lac imaginaire, la nuit. Chaque personne au calme au même moment est une lampe près de la vôtre, et toutes les lampes respirent ensemble.","Ni compte, ni nom. Tant que votre lampe brille, elle est comptée sous un numéro aléatoire, et la page ne reçoit qu’un nombre arrondi. À votre départ, elle s’éteint en une minute environ.","Descendre au bord de l’eau"],
    ["Un lago de luces","Enciende un loto de papel y déjalo en un lago imaginario de noche. Cada persona en calma en ese mismo momento es un farol junto al tuyo, y todos los faroles respiran a la vez.","Sin cuenta y sin nombres. Mientras tu farol brilla, se cuenta con un número al azar, y la página solo recibe una cifra redondeada. Cuando te vas, se apaga en un minuto aproximadamente.","Bajar a la orilla"],
    ["ทะเลสาบแห่งโคมไฟ","จุดดอกบัวกระดาษแล้ววางลงบนทะเลสาบยามค่ำคืนในจินตนาการ ทุกคนที่กำลังสงบใจในขณะเดียวกันคือโคมหนึ่งดวงข้างคุณ และโคมทุกดวงหายใจไปพร้อมกัน","ไม่ต้องมีบัญชีและไม่มีชื่อ ขณะที่โคมยังสว่าง ระบบนับด้วยหมายเลขสุ่ม และหน้านี้รู้เพียงจำนวนโดยประมาณ เมื่อคุณจากไป โคมจะดับภายในราวหนึ่งนาที","เดินลงไปที่ริมน้ำ"],
    ["湖のともしび","紙の蓮に火をともし、想像の夜の湖に浮かべます。同じときに静かに過ごしているひとりひとりが、あなたのそばの灯りです。すべての灯りが、一緒に呼吸します。","アカウントも名前もいりません。ともっている間だけ、ランダムな番号で数えます。このページに届くのは、おおよその数だけです。あなたが離れると、一分ほどで消えます。","水辺へ下りる"]
  ], cards: [
    ["Cards over the water","On a line above an imagined lake at dusk hang small cards: a scene, one sentence and a month. Light the lamp below one, or hang up a card of your own after a visit.","Looking needs no account; hanging up a card or lighting a lamp does. There are no counts and no rankings, and you can take your card back at any time.","Go to the line"],
    ["水上心笺","想象中的暮色湖上，有一根长绳，挂着小小的心笺：一幅画面、一句话、一个月份。你可以点亮笺下的灯，也可以在走完一处风景后挂上自己的一张。","看，不需要账号；挂笺和点灯需要登录。这里没有数字，也没有排名。自己的心笺随时可以收回。","去看看"],
    ["Des cartes sur l’eau","Sur une corde, au-dessus d’un lac imaginaire au crépuscule, pendent de petites cartes\u00a0: une scène, une phrase et un mois. Allumez la lampe sous l’une d’elles, ou accrochez la vôtre après une visite.","Regarder ne demande pas de compte\u00a0; accrocher une carte ou allumer une lampe, si. Ni chiffres, ni classement, et vous pouvez reprendre votre carte à tout moment.","Aller vers la corde"],
    ["Tarjetas sobre el agua","De una cuerda sobre un lago imaginario al anochecer cuelgan pequeñas tarjetas: una escena, una frase y un mes. Enciende el farol que hay debajo de una, o cuelga la tuya después de una visita.","Para mirar no hace falta cuenta; para colgar una tarjeta o encender un farol, sí. No hay cifras ni clasificaciones, y puedes retirar tu tarjeta cuando quieras.","Ir a la cuerda"],
    ["การ์ดเหนือผืนน้ำ","บนเชือกเหนือทะเลสาบยามพลบค่ำในจินตนาการ มีการ์ดใบเล็ก ๆ แขวนอยู่ แต่ละใบมีภาพ ข้อความหนึ่งประโยค และเดือน จุดโคมใต้การ์ดสักใบ หรือแขวนการ์ดของคุณเองหลังการเยือน","ดูได้โดยไม่ต้องมีบัญชี ส่วนการแขวนการ์ดและจุดโคมต้องเข้าสู่ระบบ ไม่มีตัวเลข ไม่มีการจัดอันดับ และนำการ์ดของคุณกลับได้ทุกเมื่อ","ไปที่เชือก"],
    ["水の上の便り","想像の夕暮れの湖に渡した綱に、小さな便りが吊るされています。風景がひとつ、ことばがひとつ、そして月。下の灯りをともすことも、訪れのあとに自分の一枚を吊るすこともできます。","見るだけならアカウントはいりません。便りを吊るす、灯りをともすにはログインが必要です。数字も順位もなく、自分の便りはいつでも取り下げられます。","綱のほうへ"]
  ] };
  const editions = [
    ["bench","dawn",
      ["The dry half of the bench","Rain had just passed over the lake. An old man dried half a bench with his newspaper, then moved along and dried the other half. When a stranger sat down, neither of them had to say a word."],
      ["长椅的另一半","东湖刚落过一阵雨。老人拿旧报纸擦干半张长椅，坐了一会儿，又往旁边挪了挪，把另一半也擦干了。后来有人坐下，两个人都没说话，一起看了很久的湖。"],
      ["L’autre moitié du banc","Après la pluie, un homme a séché la moitié du banc avec son journal. Puis il a essuyé l’autre moitié. Un inconnu s’est assis. Ils ont regardé le lac en silence."],
      ["La otra mitad del banco","Tras la lluvia, un hombre secó medio banco con su periódico. Luego secó la otra mitad. Alguien se sentó y juntos miraron el lago en silencio."],
      ["อีกครึ่งหนึ่งของม้านั่ง","หลังฝนตก ชายชราใช้หนังสือพิมพ์เช็ดม้านั่งครึ่งหนึ่ง แล้วขยับไปเช็ดอีกครึ่ง คนแปลกหน้านั่งลง ทั้งสองมองทะเลสาบเงียบ ๆ"],
      ["ベンチのもう半分","雨上がりの湖畔。おじいさんは新聞紙でベンチの半分を拭き、腰を下ろした。少ししてもう半分も拭いた。誰かが隣に座り、二人は静かに湖を眺めた。"]],
    ["bowls","village",
      ["Two bowls for the walk home","Each evening the noodle seller put a second bowl of water beside the first. The little dog drank from one. The sparrows waited on the sill until the other was theirs."],
      ["屋檐下的两碗水","傍晚，面馆老板在门边摆了两碗清水。小狗埋头喝着第一碗。窗沿上的麻雀等了一会儿，跳下来，围住了另一碗。"],
      ["Deux bols d’eau","Le soir, le marchand de nouilles posait deux bols d’eau devant sa porte. Le chien buvait dans le premier. Les moineaux attendaient leur tour autour du second."],
      ["Dos cuencos de agua","Cada tarde el vendedor de fideos dejaba dos cuencos de agua en la puerta. El perro bebía de uno. Los gorriones del alféizar bajaban a beber del otro."],
      ["น้ำสองชาม","ทุกเย็นคนขายบะหมี่จะวางน้ำสองชามไว้หน้าร้าน ลูกหมาดื่มจากชามแรก นกกระจอกรอที่ขอบหน้าต่างแล้วบินลงมาล้อมชามที่สอง"],
      ["軒下の二つの器","夕方、麺屋の主人は店先に水を二皿置いた。子犬が一つ目から飲み始めた。窓辺のスズメたちは少し待ってから、もう一つの皿に集まった。"]],
    ["stone","stream",
      ["A stone in the stream","On the way to school, she rolled a flat stone into the gap between two stepping stones. On the way back, she saw a pair of much smaller wet footprints on it."],
      ["溪上的一块石头","上学路上，她把一块平石推进溪里，正好填上两块踏脚石之间宽宽的空隙。傍晚回来，石头上多了一双比她小得多的湿脚印。"],
      ["Une pierre dans le ruisseau","Sur le chemin de l’école, elle a glissé une pierre plate entre deux rochers du gué. À son retour, deux toutes petites empreintes mouillées y étaient posées."],
      ["Una piedra en el arroyo","Camino a la escuela, puso una piedra plana en el hueco del vado. Al volver encontró allí las huellas mojadas de dos pies más pequeños que los suyos."],
      ["หินในลำธาร","ระหว่างทางไปโรงเรียน เธอวางหินแบนในช่องกว้างระหว่างก้อนหินข้ามลำธาร ขากลับเธอเห็นรอยเท้าเปียกคู่เล็กกว่าของเธอบนหินก้อนนั้น"],
      ["小川の石","登校の途中、飛び石のすき間に平たい石を一つ置いた。帰り道、その石の上には自分よりずっと小さな、濡れた足跡が二つ残っていた。"]]
  ];
  let last = null;
  const text = (id, i) => editions.find(row => row[0] === id)[2+i];
  const address = id => "?view=community&page=stories" + (id ? "&item=" + id : "");

  // `open` is the story in the address, or null. visit.js owns the address.
  // `door` is given on a page that leads to a visit: which one, and its address; opened as a file, it has no address.
  function render(locale, open = null, active = false, door = false) {
    const i = I18N.locales.indexOf(locale);
    const [title,source,back,next,wall] = words[i];
    el("storiesTitle").textContent = title;
    el("storySource").textContent = source;
    el("storyGreeting").textContent = keepsakes.text("card");
    el("kindnessWall").querySelector("summary").textContent = wall;
    const shelf = el("storyShelf");
    if (!shelf.children.length) shelf.append(...editions.map(([id,art]) => {
      const item = document.createElement("li"), link = document.createElement("a"), picture = document.createElement("span");
      const image = new Image();
      image.alt = "";
      image.loading = "lazy";
      image.src = "../assets/lake/" + art + ".webp";
      picture.className = "tales-picture";
      picture.append(image);
      link.href = address(id);
      link.dataset.story = id;
      link.dataset.frameGo = "";
      link.append(picture,document.createElement("h3"));
      item.append(link);
      return item;
    }));
    for (const link of shelf.querySelectorAll("[data-story]")) link.lastElementChild.textContent = text(link.dataset.story,i)[0];
    el("letterDoor").hidden = !door;
    if (door) {
      const to = door.to || "send", [name,intro,note,enter] = doors[to][i], way = el("letterWay");
      el("letterDoor").dataset.to = to;
      el("letterTitle").textContent = name;
      el("letterIntro").textContent = intro;
      el("letterNote").textContent = note;
      way.querySelector("span").textContent = enter;
      way.hidden = !door.address;
      if (door.address) way.href = door.address;
    }
    el("talesShelf").hidden = Boolean(open || door);
    el("storyPage").hidden = !open;
    if (open) {
      const at = editions.findIndex(row => row[0] === open), after = editions[(at+1) % editions.length][0];
      const image = el("storyPage").querySelector("img"), src = "../assets/lake/" + editions[at][1] + ".webp";
      if (image.getAttribute("src") !== src) image.src = src;
      [el("storyTitle").textContent,el("storyBody").textContent] = text(open,i);
      el("storyBack").querySelector("span").textContent = back;
      el("storyNext").href = address(after);
      el("storyNext").querySelector("small").textContent = next;
      el("storyNext").querySelector("span").textContent = text(after,i)[0];
    }
    // Opening or leaving a story moves the reader; a new language does not.
    if (active && open !== last) {
      if (open) { window.scrollTo({top:0,behavior:"instant"}); el("storyTitle").focus({preventScroll:true}); }
      else shelf.querySelector('[data-story="' + last + '"]')?.focus();
    }
    last = active ? open : null;
  }
  return {render, headline:(locale,id) => text(id,I18N.locales.indexOf(locale))[0]};
})();
