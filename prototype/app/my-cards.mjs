// "My cards" in the profile: every card the person has hung on the line over the water (play/cards), what became of it, and the way to take it back.
// The page keeps nothing on the device. It is shown only when the server has opened shared cards (frame/frame.mjs).
import { known, spoken, sceneOf, sentenceOf, monthOf, picture, paint } from "./picture-card.mjs";
const el = id => document.getElementById(id), locale = () => normalizeLocale(state.language);
export const words = { // en, zh-Hans, fr, es, th, ja
  title:["My cards","我的心笺","Mes cartes","Mis tarjetas","การ์ดของฉัน","私の便り"],
  note:["These cards hang on the line over the water. Anyone can see them until you take them back.","这些心笺挂在水上的绳子上。在你收回之前，任何人都能看到。","Ces cartes sont accrochées au-dessus de l’eau. Tout le monde peut les voir tant que vous ne les reprenez pas.","Estas tarjetas cuelgan sobre el agua. Cualquiera puede verlas hasta que las retires.","การ์ดเหล่านี้แขวนอยู่เหนือผืนน้ำ ทุกคนมองเห็นได้จนกว่าคุณจะนำกลับ","これらの便りは水の上に吊るされています。取り下げるまで、誰でも見られます。"],
  empty:["You have not hung up a card. Your album stays private unless you choose to share a picture from it.","你还没有挂过心笺。你的足迹是私密的，除非你自己选择分享其中一幅画面。","Vous n’avez accroché aucune carte. Votre album reste privé, sauf si vous choisissez d’en partager une image.","No has colgado ninguna tarjeta. Tu álbum es privado, salvo que decidas compartir una imagen.","คุณยังไม่ได้แขวนการ์ด อัลบั้มของคุณเป็นส่วนตัว เว้นแต่คุณเลือกแบ่งปันภาพจากอัลบั้ม","まだ便りを吊るしていません。アルバムは、自分で選んで分かち合わないかぎり、非公開のままです。"],
  guest:["Sign in to see the cards you have hung up.","登录后，可以看到你挂过的心笺。","Connectez-vous pour voir vos cartes.","Entra para ver tus tarjetas.","เข้าสู่ระบบเพื่อดูการ์ดของคุณ","ログインすると、吊るした便りを見られます。"],
  enter:["Sign in","登录","Se connecter","Entrar","เข้าสู่ระบบ","ログイン"],
  line:["Go to the line","去看水上心笺","Aller vers la corde","Ir a la cuerda","ไปที่เชือก","綱のほうへ"],
  resting:["The line is resting for now, and no cards are shown to anyone. You can still take yours back.","水上心笺暂时休息，目前谁也看不到这些心笺。你仍然可以收回自己的。","La corde se repose pour l’instant et aucune carte n’est visible. Vous pouvez toujours reprendre les vôtres.","La cuerda descansa por ahora y nadie ve ninguna tarjeta. Aún puedes retirar las tuyas.","ตอนนี้พักการแขวนการ์ดไว้ก่อน ไม่มีใครเห็นการ์ดใด ๆ คุณยังนำการ์ดของคุณกลับได้","今はお休みしていて、便りは誰にも表示されません。自分の便りは取り下げられます。"],
  lamps0:["No lamp has been lit below it yet.","笺下的灯还没有人点。","Aucune lampe n’est encore allumée dessous.","Aún no hay ningún farol encendido debajo.","ยังไม่มีใครจุดโคมใต้การ์ด","まだ灯りはともっていません。"],
  lamps1:["Somebody lit a lamp below it.","有人在笺下点了一盏灯。","Quelqu’un a allumé une lampe dessous.","Alguien encendió un farol debajo.","มีคนจุดโคมใต้การ์ดหนึ่งดวง","誰かが灯りをともしてくれました。"],
  lamps2:["A few lamps burn below it.","笺下亮着几盏灯。","Quelques lampes brillent dessous.","Unos cuantos faroles brillan debajo.","มีโคมสองสามดวงสว่างอยู่ใต้การ์ด","いくつかの灯りがともっています。"],
  lamps3:["Many lamps burn below it.","笺下亮着许多灯。","Beaucoup de lampes brillent dessous.","Muchos faroles brillan debajo.","มีโคมมากมายสว่างอยู่ใต้การ์ด","たくさんの灯りがともっています。"],
  waiting:["Somebody reported this card. It is set aside while we look at it. Questions: {contact}","有人举报了这张心笺。我们查看期间，它暂时不公开。有疑问请写信：{contact}","Cette carte a été signalée. Elle est mise de côté le temps que nous la regardions. Questions\u00a0: {contact}","Alguien denunció esta tarjeta. Está apartada mientras la revisamos. Preguntas: {contact}","มีคนรายงานการ์ดใบนี้ เราพักไว้ระหว่างตรวจดู สอบถาม: {contact}","この便りに報告がありました。確認のあいだ、表示を止めています。お問い合わせ：{contact}"],
  removed:["We have taken this card down. Questions: {contact}","我们已撤下这张心笺。有疑问请写信：{contact}","Nous avons retiré cette carte. Questions\u00a0: {contact}","Hemos retirado esta tarjeta. Preguntas: {contact}","เรานำการ์ดใบนี้ลงแล้ว สอบถาม: {contact}","この便りは取り下げました。お問い合わせ：{contact}"],
  take:["Take it back","收回","La reprendre","Retirarla","นำกลับ","取り下げる"],
  sure:["Take it back for good?","确定收回？","La reprendre pour de bon\u00a0?","¿Retirarla del todo?","นำกลับถาวรหรือไม่","本当に取り下げますか？"],
  taken:["The card is back with you. Nobody else can see it now.","心笺已收回，别人看不到了。","La carte est revenue. Plus personne d’autre ne la voit.","La tarjeta ha vuelto contigo. Nadie más puede verla.","การ์ดกลับมาอยู่กับคุณแล้ว ไม่มีใครอื่นเห็นอีก","取り下げました。もうほかの人には見えません。"],
  all:["Show everybody’s cards again","重新显示所有人的心笺","Revoir les cartes de tout le monde","Ver otra vez las tarjetas de todos","แสดงการ์ดของทุกคนอีกครั้ง","全員の便りをまた表示する"],
  alls:["You see everybody’s cards again.","现在又能看到所有人的心笺了。","Vous revoyez les cartes de tout le monde.","Vuelves a ver las tarjetas de todos.","คุณเห็นการ์ดของทุกคนอีกครั้งแล้ว","全員の便りがまた表示されます。"],
  away:["Your cards cannot be reached. Please try again a little later.","暂时看不到你的心笺。请稍后再试。","Vos cartes sont injoignables. Réessayez un peu plus tard.","No se puede llegar a tus tarjetas. Inténtalo un poco más tarde.","ยังเปิดการ์ดของคุณไม่ได้ โปรดลองใหม่ภายหลัง","便りを読み込めません。少し後でもう一度お試しください。"],
  asking:["One moment…","请稍候……","Un instant…","Un momento…","สักครู่…","少しお待ちください……"],
  failed:["That did not work. Please try again.","未能完成。请重试。","Cela n’a pas fonctionné. Réessayez.","No ha funcionado. Inténtalo de nuevo.","ไม่สำเร็จ โปรดลองอีกครั้ง","できませんでした。もう一度お試しください。"]
};
const t = (key,more = {}) => { let s = words[key][["en","zh-Hans","fr","es","th","ja"].indexOf(locale())]; for (const [a,b] of Object.entries(more)) s = s.replace(`{${a}}`,b); return s; };
let phase = "asking", wall = null, said = "", sure = null, busy = false; // asking, guest, in, away
async function ask(body,now = false) {
  if (!now) await window.foobowAccount?.settled; // one question at a time: both answers may renew the same sign-in
  const r = await fetch("/api/cards" + (body ? "" : "?of=mine"),{method:body ? "POST" : "GET",...(body && {headers:{"content-type":"application/json"},body:JSON.stringify(body)}),signal:AbortSignal.timeout(20_000)});
  if (!body && r.status === 404) return {open:false}; if (r.status === 401) return {open:true,guest:true}; const out = await r.json(); if (!r.ok) throw new Error(out.error); return out;
}
const take = answer => { if (answer.guest || !answer.cards) { phase = "guest"; wall = null; } else { phase = "in"; wall = {...answer,cards:answer.cards.filter(c => known(c))}; } };
const name = () => wall?.name ?? null;
async function look() { phase = "asking"; render(); try { take(await ask()); } catch { phase = "away"; } render(); }

function item(card) {
  const lang = locale(), li = document.createElement("li"), paper = document.createElement("canvas"), side = document.createElement("div"), title = document.createElement("h3"), where = document.createElement("p"), now = document.createElement("p"), back = document.createElement("button"), aside = card.state === "waiting" || card.state === "removed", signed = {...card,name:name()};
  paper.width = 400; paper.height = 500; paper.setAttribute("aria-hidden","true"); li.dataset.card = card.id; li.classList.toggle("aside",aside); title.textContent = sentenceOf(card.sentence,lang); where.textContent = sceneOf(card.activity,lang) + " · " + monthOf(card.month,lang); now.textContent = aside ? t(card.state,{contact:wall.contact ?? ""}) : t("lamps" + Math.min(3,card.lamps));
  back.type = "button"; back.className = "keep-text"; back.disabled = busy; back.textContent = t(sure === card.id ? "sure" : "take"); if (sure === card.id) back.dataset.sure = "yes"; back.setAttribute("aria-label",back.textContent + ": " + title.textContent);
  back.onclick = () => { if (sure !== card.id) { sure = card.id; said = ""; render(); el("myCardsList").querySelector(`[data-card="${card.id}"] button`)?.focus(); return; } act({do:"back",card:card.id},"taken"); };
  side.append(title,where,now,back); li.append(paper,side); const serif = getComputedStyle(el("myCards")).fontFamily;
  Promise.all([picture(card.activity),document.fonts.load(`48px ${serif}`,spoken(signed,lang) + "福").catch(() => {})]).then(([image]) => paint(paper,signed,lang,image,serif)); return li;
}
let drawn = "";
function render() {
  const cards = phase === "in" ? wall.cards : []; el("myCardsTitle").textContent = t("title"); el("myCardsNote").textContent = t(phase === "in" ? wall.resting ? "resting" : cards.length ? "note" : "empty" : phase);
  const now = JSON.stringify([cards,locale(),sure,busy,name()]); if (now !== drawn) { drawn = now; el("myCardsList").replaceChildren(...cards.map(item)); }
  el("myCardsLine").hidden = phase === "asking" || phase === "guest"; el("myCardsLine").textContent = t("line"); el("myCardsLine").href = cardsAddress("/app/?view=profile&page=posts") ?? "#"; el("myCardsEnter").hidden = phase !== "guest"; el("myCardsEnter").textContent = t("enter"); el("myCardsEnter").href = `../play/welcome/?lang=${locale()}&from=${encodeURIComponent("/app/?view=profile&page=posts")}`;
  el("myCardsAll").hidden = !(phase === "in" && wall.unseen); el("myCardsAll").textContent = t("all"); el("myCardsAll").disabled = busy; el("myCardsSaid").textContent = said && t(said);
}
async function act(body,word) { if (busy) return; busy = true; said = ""; render(); try { const answer = await ask(body); take(answer); said = phase === "guest" ? "" : word; } catch { said = "failed"; } busy = false; sure = null; render(); el("myCardsTitle").focus({preventScroll:true}); }
el("myCardsAll").onclick = () => act({do:"all"},"alls");
// For the copy of the account: the person's own cards, in words.
window.foobowCards = { async copy() { const {cards} = await ask(null,true); return cards?.map(c => ({scene:sceneOf(c.activity,locale()),sentence:sentenceOf(c.sentence,locale()),month:c.month,state:c.state})); } };
const onPage = () => !el("myCards").hidden && el("screen-profile").classList.contains("active"); let here = false;
document.addEventListener("foobow:visit",() => { const now = onPage(); if (now && !here) { said = ""; sure = null; look(); } else if (now) render(); here = now; });
if (onPage()) { here = true; look(); }
