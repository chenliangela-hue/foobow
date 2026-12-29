// The Account page, and the album in two places. Signing in itself happens by the lake (play/welcome).
// This page never holds a session: it lives in a cookie no script can read. It remembers only which account the album was last matched with.
import { merge, afterLeaving } from "./album-sync.mjs";
import { nameOf, sealOf } from "./nature-names.mjs";
const NOTE = "foobow.account.v1", SAMPLE = "foobow_user_session"; // SAMPLE: left by the sample sign-in of earlier versions
const el = id => document.getElementById(id), locale = () => normalizeLocale(state.language);
export const words = { // en, zh-Hans, fr, es, th, ja
  guest:["Quiet Helper","访客","Visiteur","Visitante","ผู้เยี่ยมชม","ゲスト"],
  optional:["Signing in is optional","不登录也可以","La connexion est facultative","Iniciar sesión es opcional","ไม่จำเป็นต้องเข้าสู่ระบบ","ログインしなくても使えます"],
  offer:["With an account, your album opens on your other devices too. You need an email address, no password, and no real name.","有了账号，换一台设备也能打开你的足迹。只需要一个邮箱，不用密码，也不用真名。","Avec un compte, votre album s’ouvre aussi sur vos autres appareils. Il faut une adresse e-mail, ni mot de passe ni vrai nom.","Con una cuenta, tu álbum se abre también en tus otros dispositivos. Basta un correo, sin contraseña ni nombre real.","เมื่อมีบัญชี คุณเปิดอัลบั้มบนอุปกรณ์อื่นได้ด้วย ใช้เพียงอีเมล ไม่ต้องมีรหัสผ่านหรือชื่อจริง","アカウントがあれば、ほかの端末でもアルバムを開けます。必要なのはメールアドレスだけ。パスワードも本名もいりません。"],
  enter:["Sign in by lamplight","以灯为记，登录","Se connecter à la lueur des lampes","Entrar a la luz de los faroles","เข้าสู่ระบบด้วยแสงโคม","灯りをしるべにログイン"],
  closed:["Accounts are not open yet","账号还没有开放","Les comptes ne sont pas encore ouverts","Las cuentas aún no están abiertas","บัญชียังไม่เปิดให้ใช้","アカウントはまだ始まっていません"],
  closedNote:["Everything works without one. Your album stays on this device.","不登录也能使用全部内容。足迹保存在这台设备上。","Tout fonctionne sans compte. Votre album reste sur cet appareil.","Todo funciona sin cuenta. Tu álbum se queda en este dispositivo.","ใช้ได้ทุกอย่างโดยไม่ต้องมีบัญชี อัลบั้มอยู่ในอุปกรณ์นี้","なくても、すべて使えます。アルバムはこの端末に残ります。"],
  waiting:["One moment…","请稍候……","Un instant…","Un momento…","สักครู่…","少しお待ちください……"],
  with:["Your album is with you","足迹与你同行","Votre album vous accompagne","Tu álbum va contigo","อัลบั้มอยู่กับคุณ","アルバムはいつもそばに"],
  withNote:["Visits you keep go to your account when you open these pages. Other visitors cannot see them.","你保存的足迹会在打开这些页面时存入账号。其他访客看不到。","Les visites gardées rejoignent votre compte quand vous ouvrez ces pages. Les autres visiteurs ne les voient pas.","Las visitas que guardas pasan a tu cuenta al abrir estas páginas. Los demás visitantes no pueden verlas.","การเยือนที่เก็บไว้จะเข้าบัญชีเมื่อเปิดหน้าเหล่านี้ ผู้เยี่ยมชมคนอื่นมองไม่เห็น","残した記録は、このページを開いたときにアカウントへ保存されます。ほかの訪問者には見えません。"],
  ended:["Your sign-in has ended","登录已过期","Votre session est terminée","Tu sesión ha terminado","การเข้าสู่ระบบหมดอายุแล้ว","ログインが切れました"],
  endedNote:["Your visits are still on this device. Sign in again to match them with your account.","足迹还在这台设备上。重新登录后，会与账号合在一起。","Vos visites sont toujours sur cet appareil. Reconnectez-vous pour les réunir avec votre compte.","Tus visitas siguen en este dispositivo. Inicia sesión de nuevo para reunirlas con tu cuenta.","การเยือนยังอยู่ในอุปกรณ์นี้ เข้าสู่ระบบอีกครั้งเพื่อรวมกับบัญชี","記録はこの端末に残っています。もう一度ログインすると、アカウントとひとつになります。"],
  away:["The account cannot be reached","暂时连不上账号","Le compte est injoignable","No se puede acceder a la cuenta","ติดต่อบัญชีไม่ได้","アカウントに接続できません"],
  awayNote:["Everything on this device works as always. Please try again a little later.","这台设备上的一切照常。请稍后再试。","Tout fonctionne comme d’habitude sur cet appareil. Réessayez un peu plus tard.","En este dispositivo todo funciona como siempre. Inténtalo un poco más tarde.","ทุกอย่างในอุปกรณ์นี้ใช้ได้ตามปกติ โปรดลองใหม่ภายหลัง","この端末ではいつも通り使えます。少し後でお試しください。"],
  again:["Try again","再试一次","Réessayer","Reintentar","ลองอีกครั้ง","もう一度試す"],
  rename:["Choose another name","换个名字","Choisir un autre nom","Elegir otro nombre","เลือกชื่ออื่น","別の名前を選ぶ"],
  copy:["Save a copy of my account","保存账号副本","Enregistrer une copie de mon compte","Guardar una copia de mi cuenta","บันทึกสำเนาบัญชี","アカウントのコピーを保存"],
  leave:["Sign out","退出登录","Se déconnecter","Cerrar sesión","ออกจากระบบ","ログアウト"],
  remove:["Delete my account","删除账号","Supprimer mon compte","Eliminar mi cuenta","ลบบัญชีของฉัน","アカウントを削除"],
  sure:["Delete the account, the email address and the album in it? This cannot be undone","确定删除账号、邮箱和其中的足迹？此操作无法撤销","Supprimer le compte, l’adresse et son album\u00a0? C’est irréversible","¿Eliminar la cuenta, el correo y su álbum? No se puede deshacer","ลบบัญชี อีเมล และอัลบั้มในบัญชีหรือไม่ ย้อนกลับไม่ได้","アカウント、アドレス、保存した記録を削除しますか？元に戻せません"],
  left:["You are signed out. Your album waits in your account and has left this device.","已退出登录。足迹留在账号里，已从这台设备移除。","Vous êtes déconnecté. Votre album vous attend dans votre compte et a quitté cet appareil.","Has cerrado sesión. Tu álbum te espera en tu cuenta y ya no está en este dispositivo.","ออกจากระบบแล้ว อัลบั้มรออยู่ในบัญชี และไม่อยู่ในอุปกรณ์นี้แล้ว","ログアウトしました。アルバムはアカウントに残り、この端末からは消えました。"],
  gone:["Your account is deleted. The visits on this device are still here.","账号已删除。这台设备上的足迹还在。","Votre compte est supprimé. Les visites de cet appareil sont toujours là.","Tu cuenta se ha eliminado. Las visitas de este dispositivo siguen aquí.","ลบบัญชีแล้ว การเยือนในอุปกรณ์นี้ยังอยู่","アカウントを削除しました。この端末の記録は残っています。"],
  failed:["That did not work. Please try again.","未能完成。请重试。","Cela n’a pas fonctionné. Réessayez.","No ha funcionado. Inténtalo de nuevo.","ไม่สำเร็จ โปรดลองอีกครั้ง","できませんでした。もう一度お試しください。"],
  terms:["Terms and privacy notice","使用约定与隐私说明","Conditions et confidentialité","Condiciones y privacidad","ข้อตกลงและประกาศความเป็นส่วนตัว","利用のきまりとプライバシー"]
};
const t = key => words[key][["en","zh-Hans","fr","es","th","ja"].indexOf(locale())];
let phase = "waiting", person = null, said = "", sure = false, busy = false; // waiting, closed, guest, in, ended, away

// ---------------------------------------------------------------- the note on this device, and the server
const note = () => { try { const n = JSON.parse(localStorage.getItem(NOTE)); return n && typeof n.mark === "string" && Array.isArray(n.seen) ? n : null; } catch { return null; } };
const remember = n => localStorage.setItem(NOTE,JSON.stringify(n)), forget = () => { try { localStorage.removeItem(NOTE); } catch { /* nothing could be kept */ } };
async function ask(body) {
  const r = await fetch("/api/account",{method:body ? "POST" : "GET",...(body && {headers:{"content-type":"application/json"},body:JSON.stringify(body)}),signal:AbortSignal.timeout(20_000)});
  if (!body && r.status === 404) return {open:false}; // a copy of the site without its server function
  const out = await r.json(); if (r.status === 401) return {person:null}; if (!r.ok) throw new Error(out.error); return out;
}
// ---------------------------------------------------------------- the album in both places
async function match() {
  for (let i = 0; i < 40; i++) {
    const m = merge({here:keepsakes.rows(),note:note(),person,known:keepsakes.known}); keepsakes.put(m.rows); remember(m.note); if (!m.keep.length && !m.drop.length) return;
    const answer = await ask({do:"visits",keep:m.keep.slice(0,200),drop:m.drop.slice(0,200)}); if (!answer.person) { person = null; phase = "ended"; return; } person = answer.person;
  }
}
let line = Promise.resolve(); const inTurn = work => line = line.then(work,work);
const look = () => inTurn(async () => {
  try {
    const answer = await ask(); person = answer.person ?? null; phase = !answer.open ? "closed" : person ? "in" : note() ? "ended" : "guest";
    if (person) await match().catch(() => {}); // the album is matched the next time
  } catch { phase = "away"; }
  render(); keepsakes.render(); profile.render();
});
async function leave(all = false) {
  if (!note() && !person) return; await ask({do:"leave"}); if (!all) keepsakes.put(afterLeaving(keepsakes.rows(),note())); forget(); person = null; phase = "guest";
}
// ---------------------------------------------------------------- the page
function render() {
  const inside = phase === "in", lang = locale(), named = inside && Number.isInteger(person.name), here = encodeURIComponent("/app/?view=profile&page=account"), [title,text] = {waiting:["waiting"],closed:["closed","closedNote"],guest:["optional","offer"],in:["with","withNote"],ended:["ended","endedNote"],away:["away","awayNote"]}[phase];
  el("profileAvatar").textContent = named ? sealOf(person.name,lang) : "F"; el("profileAvatar").classList.toggle("account-seal",named); el("profile-title").textContent = named ? nameOf(person.name,lang) : t("guest"); el("profileUserEmail").textContent = inside ? person.email : "";
  el("accountLine").textContent = t(title); el("accountNote").textContent = text ? t(text) : "";
  if (phase !== "waiting") { const src = `../play/welcome/assets/still-${inside ? "home" : phase === "guest" || phase === "ended" ? "name" : "mail"}.webp`; if (el("accountPicture").getAttribute("src") !== src) el("accountPicture").src = src; } el("accountPicture").hidden = phase === "waiting";
  const show = (id,on,key) => { el(id).hidden = !on; el(id).textContent = t(key); }, door = `../play/welcome/?lang=${lang}&from=${here}`;
  show("accountEnter",phase === "guest" || phase === "ended","enter"); el("accountEnter").href = door; show("accountRename",inside,"rename"); el("accountRename").href = door + "&rename"; show("accountAgain",phase === "away","again");
  show("accountCopy",inside,"copy"); show("accountLeave",inside,"leave"); show("accountDelete",inside,sure ? "sure" : "remove"); sure ? el("accountDelete").dataset.sure = "yes" : delete el("accountDelete").dataset.sure;
  for (const id of ["accountAgain","accountLeave","accountDelete"]) el(id).disabled = busy; el("accountSaid").textContent = said && t(said); el("accountTerms").textContent = t("terms"); el("accountTerms").href = `../terms/?lang=${lang}`;
}
// One thing at a time, and a plain word when it did not work. The focus goes where the page goes on.
async function act(work,word) {
  if (busy) return; busy = true; said = ""; render(); try { await inTurn(work); said = word; } catch { said = "failed"; } busy = sure = false; render(); keepsakes.render(); profile.render(); if (el("accountLeave").hidden) el("profile-title").focus({preventScroll:true});
}
el("accountAgain").onclick = () => { phase = "waiting"; render(); look(); };
el("accountLeave").onclick = () => act(async () => { if (phase === "in") await match().catch(() => {}); await leave(); },"left");
el("accountDelete").onclick = () => { if (!sure) { sure = true; said = ""; render(); return; } act(async () => { const {gone} = await ask({do:"delete"}); if (!gone) { phase = "ended"; person = null; throw new Error("signed out"); } forget(); person = null; phase = "guest"; },"gone"); };
for (const moved of ["pointerdown","focusin"]) document.addEventListener(moved,e => { if (sure && !busy && e.target !== el("accountDelete")) { sure = false; render(); } });
el("accountCopy").onclick = () => act(async () => {
  const cards = await window.foobowCards.copy(), {mark,...mine} = person, url = URL.createObjectURL(new Blob([JSON.stringify({app:"foobow",savedAt:new Date().toISOString(),account:{...mine,name:nameOf(person.name,locale()),...(cards && {cards})}},null,2)],{type:"application/json"}));
  Object.assign(document.createElement("a"),{href:url,download:"foobow-account.json"}).click(); setTimeout(() => URL.revokeObjectURL(url),1000);
},"");
// What the privacy page and the album need to know.
window.foobowAccount = { get settled() { return line; }, get signedIn() { return Boolean(note()); }, leave:() => inTurn(() => leave(true)), render, changed() { if (person) inTurn(() => match().catch(() => {})).then(render); } };

try { localStorage.removeItem(SAMPLE); } catch { /* nothing was kept */ }
// The server is asked only where it matters: on the Account page, and for people who have signed in on this device.
const onPage = () => !el("accountCard").hidden && el("screen-profile").classList.contains("active") && new URLSearchParams(location.search).get("page") === "account";
const start = () => { if (phase === "waiting" && (note() || onPage())) look(); };
document.addEventListener("foobow:visit",() => { said = ""; sure = false; render(); start(); }); addEventListener("pageshow",e => { if (e.persisted && (note() || onPage())) look(); });
render(); start(); keepsakes.render(); profile.render();
