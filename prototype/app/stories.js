// Short original editorial vignettes. No author profile, engagement metrics,
// user posts, or network calls enter this reading space.
const stories = (() => {
  const shelf = document.getElementById("storyShelf");
  const dialog = document.getElementById("storyReader");
  const headings = [
    ["Kindness stories","Editorial stories from Foobow","Close"],
    ["善意故事","福报编辑部 · 原创小故事","关闭"],
    ["Histoires de bonté","Récits de la rédaction de Foobow","Fermer"],
    ["Historias de bondad","Relatos de la redacción de Foobow","Cerrar"],
    ["เรื่องราวแห่งน้ำใจ","เรื่องสั้นจากทีมบรรณาธิการ Foobow","ปิด"],
    ["やさしさの物語","福报編集部のオリジナル短編","閉じる"]
  ];
  const editions = [
    ["dawn",
      ["The dry half of the bench","Rain had just passed over the lake. An old man dried half a bench with his newspaper, then moved along and dried the other half. When a stranger sat down, neither of them had to say a word."],
      ["长椅的另一半","东湖刚落过一阵雨。老人拿旧报纸擦干半张长椅，坐了一会儿，又往旁边挪了挪，把另一半也擦干了。后来有人坐下，两个人都没说话，一起看了很久的湖。"],
      ["L’autre moitié du banc","Après la pluie, un homme a séché la moitié du banc avec son journal. Puis il a essuyé l’autre moitié. Un inconnu s’est assis. Ils ont regardé le lac en silence."],
      ["La otra mitad del banco","Tras la lluvia, un hombre secó medio banco con su periódico. Luego secó la otra mitad. Alguien se sentó y juntos miraron el lago en silencio."],
      ["อีกครึ่งหนึ่งของม้านั่ง","หลังฝนตก ชายชราใช้หนังสือพิมพ์เช็ดม้านั่งครึ่งหนึ่ง แล้วขยับไปเช็ดอีกครึ่ง คนแปลกหน้านั่งลง ทั้งสองมองทะเลสาบเงียบ ๆ"],
      ["ベンチのもう半分","雨上がりの湖畔。おじいさんは新聞紙でベンチの半分を拭き、腰を下ろした。少ししてもう半分も拭いた。誰かが隣に座り、二人は静かに湖を眺めた。"]],
    ["village",
      ["Two bowls for the walk home","Each evening the noodle seller put a second bowl of water beside the first. The little dog drank from one. The sparrows waited on the sill until the other was theirs."],
      ["屋檐下的两碗水","傍晚，面馆老板在门边摆了两碗清水。小狗埋头喝着第一碗。窗沿上的麻雀等了一会儿，跳下来，围住了另一碗。"],
      ["Deux bols d’eau","Le soir, le marchand de nouilles posait deux bols d’eau devant sa porte. Le chien buvait dans le premier. Les moineaux attendaient leur tour autour du second."],
      ["Dos cuencos de agua","Cada tarde el vendedor de fideos dejaba dos cuencos de agua en la puerta. El perro bebía de uno. Los gorriones del alféizar bajaban a beber del otro."],
      ["น้ำสองชาม","ทุกเย็นคนขายบะหมี่จะวางน้ำสองชามไว้หน้าร้าน ลูกหมาดื่มจากชามแรก นกกระจอกรอที่ขอบหน้าต่างแล้วบินลงมาล้อมชามที่สอง"],
      ["軒下の二つの器","夕方、麺屋の主人は店先に水を二皿置いた。子犬が一つ目から飲み始めた。窓辺のスズメたちは少し待ってから、もう一つの皿に集まった。"]],
    ["stream",
      ["A stone in the stream","On the way to school, she rolled a flat stone into the gap between two stepping stones. On the way back, she saw a pair of much smaller wet footprints on it."],
      ["溪上的一块石头","上学路上，她把一块平石推进溪里，正好填上两块踏脚石之间宽宽的空隙。傍晚回来，石头上多了一双比她小得多的湿脚印。"],
      ["Une pierre dans le ruisseau","Sur le chemin de l’école, elle a glissé une pierre plate entre deux rochers du gué. À son retour, deux toutes petites empreintes mouillées y étaient posées."],
      ["Una piedra en el arroyo","Camino a la escuela, puso una piedra plana en el hueco del vado. Al volver encontró allí las huellas mojadas de dos pies más pequeños que los suyos."],
      ["หินในลำธาร","ระหว่างทางไปโรงเรียน เธอวางหินแบนในช่องกว้างระหว่างก้อนหินข้ามลำธาร ขากลับเธอเห็นรอยเท้าเปียกคู่เล็กกว่าของเธอบนหินก้อนนั้น"],
      ["小川の石","登校の途中、飛び石のすき間に平たい石を一つ置いた。帰り道、その石の上には自分よりずっと小さな、濡れた足跡が二つ残っていた。"]]
  ];
  function render(locale) {
    const i = I18N.locales.indexOf(locale);
    const [title, source, close] = headings[i];
    document.getElementById("storiesTitle").textContent = title;
    document.getElementById("storySource").textContent = source;
    document.getElementById("closeStory").textContent = close;
    document.getElementById("storyGreeting").textContent = keepsakes.text("card");
    shelf.replaceChildren(...editions.map(([art,...translations]) => {
      const [headline,body] = translations[i];
      const button = document.createElement("button");
      const image = new Image();
      image.alt = "";
      image.src = "../assets/lake/" + art + ".webp";
      image.loading = "lazy";
      button.type = "button";
      button.dataset.story = art;
      const text = document.createElement("span");
      text.textContent = headline;
      button.append(image,text);
      button.onclick = () => {
        dialog.querySelector("img").src = image.src;
        dialog.querySelector("h3").textContent = headline;
        dialog.querySelector("p").textContent = body;
        dialog.showModal();
        dialog.scrollTop = 0;
      };
      return button;
    }));
  }
  return {render};
})();
