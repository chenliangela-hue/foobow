// The Profile pages: sound and display, privacy and account. keepsakes.js draws the visits, device.js knows what is stored,
// appearance.js owns the choices. The controls are built once, so a new language or theme never takes the focus away.
const profile = (() => {
  const el = id => document.getElementById(id);
  const locale = () => normalizeLocale(state.language);
  const words = {
    display:["Sound and display","声音与显示","Son et affichage","Sonido y pantalla","เสียงและการแสดงผล","音と表示"],
    mode:["Appearance","外观","Apparence","Apariencia","ธีม","外観"],
    system:["System","跟随系统","Système","Sistema","ตามระบบ","システム"],
    light:["Day","白天","Jour","Día","กลางวัน","昼"],
    dark:["Night","夜晚","Nuit","Noche","กลางคืน","夜"],
    size:["Text size","文字大小","Taille du texte","Tamaño del texto","ขนาดตัวอักษร","文字の大きさ"],
    regular:["Regular","标准","Normale","Normal","ปกติ","標準"],
    large:["Large","大号","Grande","Grande","ใหญ่","大きめ"],
    scenery:["Scenery","风景","Paysage","Paisaje","ทิวทัศน์","風景"],
    music:["Music","曲目","Musique","Música","ดนตรี","曲目"],
    chants:["Meditation audio","静心梵音","Méditation","Meditación","เสียงสมาธิ","瞑想音楽"],
    privacy:["Privacy","隐私设置","Confidentialité","Privacidad","ความเป็นส่วนตัว","プライバシー"],
    privacyLine:["You can do everything without signing in. These things stay on this device.","不登录也能完整体验。以下内容只留在这台设备上。","Tout est accessible sans connexion. Ceci reste sur cet appareil.","Puedes hacerlo todo sin iniciar sesión. Esto se queda en este dispositivo.","ใช้งานได้ทั้งหมดโดยไม่ต้องเข้าสู่ระบบ สิ่งเหล่านี้อยู่ในอุปกรณ์นี้เท่านั้น","ログインせずにすべて体験できます。次の内容はこの端末にのみ残ります。"],
    privacyShared:["Your album is also kept in your account. Everything else stays on this device.","你的足迹也保存在账号里。其他内容只留在这台设备上。","Votre album est aussi gardé dans votre compte. Tout le reste demeure sur cet appareil.","Tu álbum también se guarda en tu cuenta. Todo lo demás se queda en este dispositivo.","อัลบั้มเก็บไว้ในบัญชีของคุณด้วย สิ่งอื่นอยู่ในอุปกรณ์นี้เท่านั้น","アルバムはアカウントにも保存されます。ほかはすべてこの端末だけに残ります。"],
    clearBoth:["Clear visits here and in your account","清除这里和账号里的足迹","Effacer les visites ici et dans votre compte","Borrar las visitas aquí y en tu cuenta","ล้างการเยือนที่นี่และในบัญชี","ここと、アカウントの記録を消す"],
    sureBoth:["Clear them in both places? This cannot be undone","确定两处都清除？此操作无法撤销","Effacer aux deux endroits\u00a0? C’est irréversible","¿Borrar en ambos sitios? No se puede deshacer","ล้างทั้งสองที่หรือไม่ ย้อนกลับไม่ได้","両方から消しますか？元に戻せません"],
    visits:["Visits you chose to keep: the place, the activity and the date","你选择保存的足迹：地点、活动和日期","Les visites que vous gardez\u00a0: lieu, activité et date","Las visitas que guardas: lugar, actividad y fecha","การเยือนที่คุณเลือกเก็บ: สถานที่ กิจกรรม และวันที่","保存した記録：場所、活動、日付"],
    choices:["Your language, scenery, music, appearance and text size","语言、风景、曲目、外观和文字大小","Langue, paysage, musique, apparence et taille du texte","Idioma, paisaje, música, apariencia y tamaño del texto","ภาษา ทิวทัศน์ ดนตรี ธีม และขนาดตัวอักษร","言語、風景、曲目、外観、文字の大きさ"],
    play:["Game and garden progress, notes, saved wishes and kindness wall posts","游戏和花园的进度、随笔、存下的心愿和善意墙上的留言","Progrès des jeux et du jardin, notes, vœux gardés et messages du mur","Progreso de juegos y jardín, notas, deseos guardados y mensajes del muro","ความคืบหน้าของเกมและสวน บันทึก คำอธิษฐานที่เก็บไว้ และข้อความบนกำแพง","ゲームと庭の進み具合、メモ、保存した願い、壁への書き込み"],
    account:["Your sign-in, if you use one","登录信息（如果你登录）","Votre connexion, si vous en utilisez une","Tu sesión, si la usas","ข้อมูลการเข้าสู่ระบบ หากคุณใช้","ログイン情報（ログインした場合）"],
    never:["Words written in Wishes are never kept. They clear when you leave","心愿里写下的文字从不保存，离开即清除","Les mots écrits dans Vœux ne sont jamais gardés","Lo que escribes en Deseos nunca se guarda","ข้อความในหน้าอธิษฐานไม่ถูกบันทึก และหายไปเมื่อออก","「願い」に書いた言葉は保存されず、離れると消えます"],
    kept:["Kept","已保存","Gardé","Guardado","เก็บไว้","保存中"],
    nothing:["Nothing yet","还没有","Rien encore","Nada todavía","ยังไม่มี","まだありません"],
    copy:["Save a copy","保存副本","Enregistrer une copie","Guardar una copia","บันทึกสำเนา","コピーを保存"],
    clearVisits:["Clear visits from this device","清除这台设备上的足迹","Effacer les visites de cet appareil","Borrar las visitas de este dispositivo","ล้างการเยือนจากอุปกรณ์นี้","この端末の記録を消す"],
    clearAll:["Clear everything on this device","清除这台设备上的全部内容","Tout effacer de cet appareil","Borrar todo de este dispositivo","ล้างทุกอย่างจากอุปกรณ์นี้","この端末の内容をすべて消す"],
    sureVisits:["Clear them? This cannot be undone","确定清除？此操作无法撤销","Effacer\u00a0? C’est irréversible","¿Borrar? No se puede deshacer","ล้างหรือไม่ ย้อนกลับไม่ได้","消しますか？元に戻せません"],
    sureAll:["Clear everything? This cannot be undone","确定全部清除？此操作无法撤销","Tout effacer\u00a0? C’est irréversible","¿Borrar todo? No se puede deshacer","ล้างทั้งหมดหรือไม่ ย้อนกลับไม่ได้","すべて消しますか？元に戻せません"],
    cleared:["Cleared.","已清除。","Effacé.","Borrado.","ล้างแล้ว","消しました。"],
    failed:["This browser could not do that. Please try again.","此浏览器未能完成。请重试。","Ce navigateur n’a pas pu le faire. Réessayez.","Este navegador no pudo hacerlo. Inténtalo de nuevo.","เบราว์เซอร์นี้ทำไม่สำเร็จ โปรดลองอีกครั้ง","このブラウザではできませんでした。もう一度お試しください。"]
  };
  const t = key => words[key][I18N.locales.indexOf(locale())];
  const FLAG = "foobow.cleared"; // one visit only: says "Cleared" after the page has started again
  let said = "";

  // Sound and display -------------------------------------------------------
  const lists = lakeAppearance.lists, choice = lakeAppearance.choice, named = list => Array.from(list,([id,{name}]) => [id,() => name[locale()] || name.en]);
  const rows = {
    profileTheme:{word:"mode",now:() => choice.mode,options:["system","light","dark"].map(id => [id,() => t(id)]),pick(mode) {
      lakeAppearance.save({mode});
      state.theme = lakeAppearance.resolve().light;
      saveState();
      renderAll();
    }},
    readingSize:{word:"size",now:() => state.settings.seniorMode ? "large" : "regular",options:["regular","large"].map(id => [id,() => t(id)]),pick(size) {
      state.settings.seniorMode = size === "large";
      saveState();
      renderAll();
    }},
    profileCollection:{word:"scenery",now:() => choice.collection,options:named(lists.collection),pick(collection) { lakeAppearance.save({collection}); cover(); }},
    soundtrack:{word:"music",now:() => choice.score,options:named(lists.score),pick(score) { lakeAppearance.save({score}); }}
  };
  for (const [id,{options,pick}] of Object.entries(rows)) {
    const group = el(id), pills = document.createElement("div");
    pills.className = "keep-pick";
    for (const [value] of options) {
      const label = document.createElement("label"), input = document.createElement("input");
      Object.assign(input,{type:"radio",name:id,value});
      label.append(input,document.createElement("span"));
      pills.append(label);
    }
    group.append(document.createElement("legend"),pills);
    group.onchange = event => pick(event.target.value);
  }
  el("choices").onsubmit = event => event.preventDefault();

  function cover() {
    const picture = document.querySelector(".album-cover");
    lakeAppearance.paint(picture,picture,lakeAppearance.resolve(),"../");
  }

  // Privacy -------------------------------------------------------------------
  // Signed in, the album is in two places, and clearing it means both.
  const removals = {get clearVisits() { return window.foobowAccount?.signedIn ? ["clearBoth","sureBoth"] : ["clearVisits","sureVisits"]; },deleteDataButton:["clearAll","sureAll"]};
  function relax(button) { delete button.dataset.sure; button.textContent = t(removals[button.id][0]); }
  function clear(id) {
    if (id === "clearVisits") { onDevice.clear("visits"); window.foobowAccount?.changed(); keepsakes.render(); said = "cleared"; return privacy(); }
    // Every game and page starts again from nothing, in the language on screen.
    onDevice.clear();
    const again = new URL(location.href);
    try { sessionStorage.setItem(FLAG,"1"); }
    catch { again.searchParams.set("cleared","1"); }
    again.searchParams.set("lang",locale());
    location.replace(again);
  }
  // Moving on takes the question back. Not blur: Safari never focuses a clicked button, and drops the focus when one is pressed.
  for (const moved of ["pointerdown","focusin"]) document.addEventListener(moved,event => {
    for (const id of Object.keys(removals)) if ("sure" in el(id).dataset && event.target !== el(id)) relax(el(id));
  });
  for (const id of Object.keys(removals)) {
    el(id).onclick = async event => {
      const button = event.currentTarget;
      if (!button.dataset.sure) { button.dataset.sure = "yes"; button.textContent = t(removals[id][1]); return; }
      relax(button);
      try {
        if (id === "deleteDataButton") await window.foobowAccount?.leave();
        clear(id);
      } catch { said = "failed"; privacy(); }
    };
  }
  el("exportDataButton").onclick = () => {
    try {
      const url = URL.createObjectURL(new Blob([JSON.stringify(onDevice.copy(),null,2)],{type:"application/json"}));
      Object.assign(document.createElement("a"),{href:url,download:"foobow-local-data.json"}).click();
      setTimeout(() => URL.revokeObjectURL(url),1000);
    } catch { said = "failed"; privacy(); }
  };
  function held(group) {
    try {
      // The app's own record also holds the language and the text size.
      const saves = onDevice.has(group) || (group === "choices" && onDevice.has("play"));
      if (group === "visits") return saves && onDevice.visits() ? String(onDevice.visits()) : t("nothing");
      return t(saves ? "kept" : "nothing");
    } catch { return t("nothing"); }
  }
  function privacy() {
    el("privacyTitle").textContent = t("privacy");
    el("privacyLine").textContent = t(window.foobowAccount?.signedIn ? "privacyShared" : "privacyLine");
    el("keptHere").replaceChildren(...["visits","choices","play","account","never"].map(key => {
      const line = document.createElement("li"), what = document.createElement("span");
      what.textContent = t(key);
      line.append(what);
      if (key !== "never") { const now = document.createElement("small"); now.textContent = held(key); line.append(now); }
      return line;
    }));
    el("exportDataButton").textContent = t("copy");
    for (const id of Object.keys(removals)) el(id).textContent = t(removals[id]["sure" in el(id).dataset ? 1 : 0]);
    el("privacySaid").textContent = said && t(said);
  }

  function render() {
    el("preferencesTitle").textContent = t("display");
    for (const [id,{word,now,options}] of Object.entries(rows)) {
      el(id).firstElementChild.textContent = t(word);
      const labels = el(id).querySelectorAll("label");
      options.forEach(([value,name],i) => {
        labels[i].lastElementChild.textContent = name();
        labels[i].firstElementChild.checked = value === now();
      });
    }
    // The player only names its button when it starts or stops.
    el("albumSong").textContent = dictionary()[el("albumSong").getAttribute("aria-pressed") === "true" ? "pauseSong" : "playSong"];
    el("albumChants").textContent = t("chants");
    cover();
    privacy();
    window.foobowAccount?.render();
  }
  try {
    if (sessionStorage.getItem(FLAG)) { sessionStorage.removeItem(FLAG); said = "cleared"; }
  } catch { /* Without storage there was nothing to clear. */ }
  const arrival = new URL(location.href);
  if (arrival.searchParams.get("cleared") === "1") {
    said = "cleared";
    arrival.searchParams.delete("cleared");
    history.replaceState(history.state,"",arrival);
  }
  document.addEventListener("foobow:visit",({detail}) => { if (detail.route.page !== "privacy") said = ""; });
  return {render};
})();
