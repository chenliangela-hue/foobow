// The landscape and journal use the same five destination names. Screen IDs
// such as "today" remain stable for existing bookmarks and journal actions.
const visitor = (() => {
  const el = id => document.getElementById(id);
  const screens = destinations.map(item => item.screen);
  const words = {
    explore: ["Explore the map","探索地图","Explorer la carte","Explorar el mapa","สำรวจแผนที่","地図を開く"],
    list: ["Place list","地点列表","Liste des lieux","Lugares","รายชื่อสถานที่","場所一覧"],
    village: ["Village","善行村","Village","Pueblo","หมู่บ้าน","村"],
    display: ["Sound and display","声音与显示","Son et affichage","Sonido y pantalla","เสียงและการแสดงผล","音と表示"],
    mode: ["Appearance","外观","Apparence","Apariencia","ธีม","外観"],
    system: ["System","跟随系统","Système","Sistema","ระบบ","システム"],
    light: ["Light","浅色","Clair","Claro","สว่าง","ライト"],
    dark: ["Dark","深色","Sombre","Oscuro","มืด","ダーク"],
    larger: ["Larger text","大号字体","Texte agrandi","Texto grande","ตัวอักษรใหญ่","大きい文字"],
    sizeToggle: ["Toggle senior readability mode","切换大号字体","Basculer en grands caractères","Alternar texto grande","สลับตัวอักษรใหญ่","大きい文字を切り替え"],
    chants: ["Meditation audio","静心梵音","Méditation","Meditación","เสียงสมาธิ","瞑想音楽"],
    account: ["Account","账号","Compte","Cuenta","บัญชี","アカウント"],
    theme: ["Toggle dark mode","切换深浅色","Changer de thème","Cambiar tema","เปลี่ยนธีม","テーマを切り替え"],
    history: ["Activity","过往记录","Activité","Actividad","กิจกรรม","履歴"],
    privacy: ["Privacy","隐私设置","Confidentialité","Privacidad","ความเป็นส่วนตัว","プライバシー"]
  };
  const t = key => words[key][I18N.locales.indexOf(normalizeLocale(state.language))];
  let ready = false;

  function title(target) {
    const dest = destinations.find(item => item.screen === (target === "deeds" ? "map" : target));
    document.title = target === "today" ? "Foobow · 福报" :
      dest ? dest.label[normalizeLocale(state.language)] + " · Foobow" : "Foobow";
  }

  function render() {
    const locale = normalizeLocale(state.language);
    for (const {screen,label} of destinations) {
      document.querySelector('#topNav [data-target="'+screen+'"]').textContent = label[locale];
    }
    title(document.querySelector(".screen.active").id.slice(7));
    el("homeExplore").textContent = t("explore");
    el("mapModeGlobalBtn").textContent = t("village");
    el("placeListMode").textContent = t("list");
    el("preferencesTitle").textContent = t("display");
    el("modeLabel").textContent = t("mode");
    el("readingLabel").textContent = t("larger");
    el("readingSize").checked = Boolean(state.settings.seniorMode);
    el("albumChants").textContent = t("chants");
    for (const [id,key] of [["themeToggle","theme"],["seniorToggle","sizeToggle"],["openChantsHeaderBtn","chants"]]) {
      el(id).title = t(key);
      el(id).setAttribute("aria-label",t(key));
    }
    for (const option of el("profileTheme").options) option.textContent = t(option.value);
    el("profileTheme").value = lakeAppearance.choice.mode;
    lakeAppearance.options(el("profileCollection"), locale);
    updateCover();
    const names = {lakeAlbum:keepsakes.text("album"),preferences:t("display"),pastVisits:t("history"),
      privacySettings:t("privacy"),accountCard:t("account")};
    for (const button of el("profileSections").children) button.textContent = names[button.dataset.section];
    stories.render(locale);
  }

  // Only public IDs are bookmarkable. Never use a wish, marker coordinates,
  // a visitor identifier, or a saved visit as navigation state.
  function record(target, replace=false) {
    if (!ready || location.protocol === "file:") return;
    const url = new URL(location.href);
    if (target === "map" && !waterMode) target = "rituals";
    const place = target === "deeds" ? deedOrigin?.water?.place : target === "map" && waterMap.valid ? waterMap.selection?.place : null;
    const view = target === "map" && !place ? "water" : target;
    for (const key of ["deed","place","layout"]) url.searchParams.delete(key);
    url.searchParams.set("view",view);
    if (url.searchParams.has("lang")) url.searchParams.set("lang",normalizeLocale(state.language));
    if (place) url.searchParams.set("place",place.id);
    if (target === "map" && waterMap.listMode) url.searchParams.set("layout","list");
    if (target === "deeds") url.searchParams.set("deed",state.selectedDeed);
    if (url.href === location.href) return;
    if (replace) history.replaceState(history.state,"",url);
    else history.pushState(null,"",url);
  }

  function restore() {
    ready = false;
    el("storyReader")?.close();
    el("postcard")?.close();
    const params = new URLSearchParams(location.search);
    const view = params.get("view");
    const returning = el("screen-deeds").classList.contains("active");
    const place = waterMap.findPlace(params.get("place"));
    if (view === "deeds" && place?.deed && place.deed === params.get("deed")) {
      const address = koiReleaseAddress(place.id);
      if (address) {
        location.replace(address);
        return; // Keep recording disabled until this document has left.
      }
      showWaters(true);
      waterMap.choosePlace(place);
      el("spotActionBtn").click();
    } else if (view === "deeds") {
      const deed = data.deeds.find(item => item.id === params.get("deed"));
      if (deed) openMatchingDeed(deed.id);
      else navigateTo("deeds");
    } else if (["map","water","rituals"].includes(view)) {
      navigateTo("map");
      showWaters(view !== "rituals",null,view === "water" ? "lake" : "places");
      if (view === "map") {
        waterMap.setList(params.get("layout") === "list");
        if (place && place !== waterMap.selection?.place) waterMap.choosePlace(place);
      }
      if (returning) el("spotActionBtn").focus({preventScroll:true});
    } else {
      navigateTo(screens.includes(view) ? view : "today");
    }
    ready = true;
  }

  function updateCover() {
    const cover = document.querySelector(".album-cover");
    lakeAppearance.paint(cover,cover,lakeAppearance.resolve(),"../");
  }

  function start() {
    restore();
    window.addEventListener("popstate",restore);
    el("homeExplore").onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      document.querySelector('#topNav [data-target=map]').click();
      el("map-title").tabIndex = -1;
      el("map-title").focus({preventScroll:true});
    };
    el("readingSize").onchange = () => el("seniorToggle").click();
    el("soundtrack").onchange = event => lakeAppearance.save({score:event.target.value});
    el("profileCollection").onchange = event => {
      lakeAppearance.save({collection:event.target.value});
      updateCover();
    };
    el("albumChants").onclick = () => el("openChantsHeaderBtn").click();
    el("profileTheme").onchange = event => {
      lakeAppearance.save({...lakeAppearance.choice,mode:event.target.value});
      state.theme = lakeAppearance.resolve().light;
      saveState();
      renderAll();
    };
    for (const b of el("profileSections").children) b.onclick = () => {
      const panel = el(b.dataset.section);
      panel.tabIndex = -1;
      panel.focus({preventScroll:true});
      panel.scrollIntoView({block:"start"});
    };
  }
  return {start,render,record,title};
})();
