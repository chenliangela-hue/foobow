const labels = {
  en:["A moment for you","Tactile Moments","Two small things to touch and change. No timer, no score.","Koi Pond","Release a virtual koi and watch it find the school.","Wind Chime Workshop","Match three paper sails and catch the breeze.","Play"],
  "zh-Hans":["给自己一点时间","指尖片刻","动手改变两处小景。不计时，也不计分。","锦鲤池","放一条虚拟锦鲤入水，看它游进鱼群。","风铃小筑","把三片纸帆对准标记，让微风吹动风铃。","开始"],
  fr:["Un moment pour soi","Instants tactiles","Deux petits décors à transformer. Sans chrono ni score.","Bassin des koïs","Libérez un koï virtuel et regardez-le rejoindre les autres.","Atelier des carillons","Alignez trois voiles en papier pour capter la brise.","Jouer"],
  es:["Un momento para ti","Momentos al tacto","Dos escenas pequeñas para cambiar a tu ritmo. Sin reloj ni puntos.","Estanque de kois","Suelta un koi virtual y mira cómo se une al grupo.","Taller de campanillas","Alinea tres velas de papel y atrapa la brisa.","Jugar"],
  th:["ช่วงเวลาสำหรับคุณ","ช่วงเวลาแห่งการสัมผัส","แตะเพื่อเปลี่ยนสองฉากเล็ก ๆ ไม่จับเวลาและไม่มีคะแนน","บ่อปลาคาร์ป","ปล่อยปลาคาร์ปเสมือนแล้วดูมันว่ายไปรวมฝูง","เวิร์กช็อปกระดิ่งลม","จัดใบกระดาษทั้งสามให้ตรงกับเครื่องหมายเพื่อรับสายลม","เล่น"],
  ja:["自分のためのひととき","手で楽しむひととき","触れて変化を楽しむ二つの小さな世界。時間制限も得点もありません。","錦鯉の池","バーチャルの錦鯉を放し、群れに合流する様子を眺めましょう。","風鈴工房","紙の帆を三つそろえて、そよ風を受けましょう。","遊ぶ"],
};
const keys = ["eyebrow","heading","intro","koiTitle","koiCopy","chimeTitle","chimeCopy","play"];
const params = new URL(location.href).searchParams;
const cards = [...document.querySelectorAll("[data-moment-game]")];
const text = [...document.querySelectorAll("[data-moment-copy]")];
function renderLanguage() {
  const htmlLang = document.documentElement.lang;
  const lang = htmlLang === "zh" ? "zh-Hans" : (Object.hasOwn(labels, htmlLang) ? htmlLang : "en");
  const copy = Object.fromEntries(keys.map((key, i) => [key, labels[lang][i]]));
  for (const el of text) {
    const value = copy[el.dataset.momentCopy];
    if (value) el.textContent = value;
  }
  for (const card of cards) {
    const url = new URL(card.getAttribute("href"), location.href);
    url.searchParams.set("lang", lang);
    card.setAttribute("href", url.pathname + url.search);
  }
}
renderLanguage();
new MutationObserver(renderLanguage).observe(document.documentElement, {attributes:true, attributeFilter:["lang"]});
const returnCard = params.get("view") === "rituals" && cards.find(card => card.dataset.momentGame === params.get("moment"));
if (returnCard) requestAnimationFrame(() => {
  if (!returnCard.getClientRects().length) return;
  returnCard.focus({preventScroll:true});
  returnCard.scrollIntoView({block:"center",behavior:"instant"});
});

