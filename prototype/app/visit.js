// The landscape and journal use the same five destination names. Screen IDs
// such as "today" remain stable for existing bookmarks and journal actions.
const visitor = (() => {
  const el = id => document.getElementById(id);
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
  let ready = false, current = null, model;

  function announce() {
    if (!model || !current) return;
    const view = current.view === "deeds" ? "map" : current.view;
    const dest = model.site.destination(view);
    const menu = view === "community" ? "none" : dest?.menu || "none";
    document.documentElement.dataset.menu = menu;
    document.documentElement.dataset.view = view;
    for (const panel of document.querySelectorAll("#screen-profile [data-profile-page]")) {
      panel.hidden = panel.dataset.profilePage !== current.page ||
        (panel.id === "saved-wishes" && state.lamps.length === 0);
    }
    title(current.view);
    document.dispatchEvent(new CustomEvent("foobow:visit", {
      detail: {route: {...current}, locale: normalizeLocale(state.language)}
    }));
  }

  function title(target) {
    if (!model) return;
    if (target === "today") { document.title = "Foobow · 福报"; return; }
    const locale = normalizeLocale(state.language);
    if (target === "community" && current?.view === "community" && current.item) {
      document.title = stories.headline(locale,current.item) + " · Foobow";
      return;
    }
    const place = target === "map" && waterMode && waterMap.valid ? waterMap.selection?.place : null;
    const id = target === "map" ? place?.id || "map" : current?.page || target;
    document.title = (model.words.name(id,locale) || model.words.name("map",locale)) + " · Foobow";
  }

  function render() {
    const locale = normalizeLocale(state.language);
    for (const {screen,label} of destinations) {
      const button = document.querySelector('#topNav [data-target="'+screen+'"]');
      if (button) button.lastElementChild.textContent = label[locale];
    }
    title(document.querySelector(".screen.active").id.slice(7));
    el("homeExplore").textContent = t("explore");
    el("mapModeGlobalBtn").querySelector("b").textContent = t("village");
    el("preferencesTitle").textContent = t("display");
    el("modeLabel").textContent = t("mode");
    el("profileTheme").setAttribute("aria-label",t("mode"));
    el("readingLabel").textContent = t("larger");
    el("readingSize").checked = Boolean(state.settings.seniorMode);
    el("albumChants").textContent = t("chants");
    for (const option of el("profileTheme").options) option.textContent = t(option.value);
    el("profileTheme").value = lakeAppearance.choice.mode;
    lakeAppearance.options(el("profileCollection"), locale);
    updateCover();
    stories.render(locale,current?.view === "community" ? current.item : null,current?.view === "community");
    announce();
  }

  // Only public IDs are bookmarkable. Never use a wish, marker coordinates,
  // a visitor identifier, or a saved visit as navigation state.
  function record(target, replace=false) {
    if (!ready || location.protocol === "file:") return;
    // Stored rituals have no place in the menus yet, so they have no address.
    if (target === "blessings") return;
    const url = new URL(location.href);
    let next;
    if (target?.tagName === "A") {
      next = model.route.parse(new URL(target.href).search);
    } else if (typeof target === "object") {
      next = {...target};
    } else {
      const same = current?.view === target;
      next = {view:target, page:same ? current.page : null, item:same && target === "community" ? current.item : null};
      if (target === "map") {
        next.setting = current?.view === "map" ? current.setting : null;
        next.mode = waterMap.mode;
        next.list = next.mode === "list";
        // All four surfaces keep the same public place and setting.
        next.page = waterMap.valid ? waterMap.selection?.place?.id || null : null;
      } else if (target === "deeds") {
        next.page = deedOrigin?.water?.place?.id || null;
        next.item = state.selectedDeed;
      }
    }
    if (url.searchParams.has("lang")) next.lang = normalizeLocale(state.language);
    const address = model.route.address(next);
    if (new URL(address,url).href === url.href) return announce();
    if (replace) history.replaceState(history.state,"",address);
    else history.pushState(null,"",address);
    if (typeof target === "string") follow(target,next); else restore(false,true);
  }

  // The app has already moved: name the page without rebuilding it, which would
  // take the keyboard focus away from the visitor.
  function follow(target, next) {
    current = target === "deeds" ? {view:"deeds",page:next.page,item:next.item} :
      model.route.parse(new URL(location.href).search);
    if (target === "map" && waterMode) waterMap.setSetting(current.setting);
    if (target === "wishes") wishes.show(model.site.child(model.site.destination("wishes"), current.page).topic);
    announce();
  }

  function restore(prepaint = false, keepCategory = false) {
    // This synchronous head call reserves the approved frame before first paint.
    // All address reads, including this one, stay in restore()/record().
    if (prepaint === true) {
      const view = new URLSearchParams(location.search).get("view");
      if (!document.documentElement) return;
      document.documentElement.dataset.menu = ["wishes","blessings","profile"].includes(view) ? "side" :
        ["map","water","rituals","deeds"].includes(view) ? "map" : "none";
      return;
    }
    ready = false;
    el("postcard")?.close();
    const params = new URLSearchParams(location.search);
    const view = params.get("view");
    if (model) {
      current = model.route.parse(params);
      // Legacy deed bookmarks keep the full deed scene, including deeds whose
      // placement in the approved menus is still waiting for a later step.
      if (view === "deeds") current = {view:"deeds",page:params.get("place"),item:params.get("deed")};
      const requestedDeed = view === "deeds" && data.deeds.find(deed => deed.id === current.item);
      if (requestedDeed && !keepCategory) state.activeCategory = requestedDeed.categoryKey;
      const requestedLocale = params.get("lang");
      if (requestedLocale === "zh" || I18N.locales.includes(requestedLocale)) state.language = normalizeLocale(requestedLocale);
    }
    const returning = el("screen-deeds").classList.contains("active");
    const place = waterMap.findPlace(view === "water" ? "lake" : params.get("place"));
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
      showWaters(view !== "rituals",null,"places",current.mode);
      waterMap.setSetting(current.setting);
      if (place && waterMap.matchesSetting(place) && place !== waterMap.selection?.place) waterMap.choosePlace(place);
      // A filter can select a different public place while recording is disabled.
      // Correct this entry, keeping the previous destination one Back away.
      if (current.setting && waterMap.selection?.place && current.page !== waterMap.selection.place.id) {
        current.page = waterMap.selection.place.id;
        const lang = params.has("lang") ? normalizeLocale(state.language) : undefined;
        history.replaceState(history.state,"",model.route.address({...current,lang}));
      }
      if (returning) el("spotActionBtn").focus({preventScroll:true});
    } else {
      navigateTo(current.view);
      if (current.view === "wishes") wishes.show(model.site.child(model.site.destination("wishes"), current.page).topic);
    }
    // Render with the restored locale, then publish one move to the frame.
    if (model) { renderAll(); ready = true; }
  }

  function updateCover() {
    const cover = document.querySelector(".album-cover");
    lakeAppearance.paint(cover,cover,lakeAppearance.resolve(),"../");
  }

  function start(frameModel) {
    model = frameModel || model;
    restore();
    if (!model) return;
    window.addEventListener("popstate",restore);
    el("homeExplore").onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      document.querySelector('#topNav [data-target=map]').click();
      el("map-title").tabIndex = -1;
      el("map-title").focus({preventScroll:true});
    };
    el("topNav").addEventListener("click", event => {
      const button = event.target.closest("[data-target]");
      if (!button) return;
      record({view:button.dataset.target});
      window.scrollTo({top:0,behavior:"instant"});
    });
    el("readingSize").onchange = event => {
      state.settings.seniorMode = event.target.checked;
      saveState();
      renderAll();
    };
    el("soundtrack").onchange = event => lakeAppearance.save({score:event.target.value});
    el("profileCollection").onchange = event => {
      lakeAppearance.save({collection:event.target.value});
      updateCover();
    };
    el("profileTheme").onchange = event => {
      lakeAppearance.save({...lakeAppearance.choice,mode:event.target.value});
      state.theme = lakeAppearance.resolve().light;
      saveState();
      renderAll();
    };
  }
  restore(true);

  return {start,render,record,title,restore, say:key=>model?.words.say(key,normalizeLocale(state.language)) || "", get current(){ return current; }};
})();
