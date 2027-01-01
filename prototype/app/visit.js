// The landscape and journal use the same five destination names. Screen IDs
// such as "today" remain stable for existing bookmarks and journal actions.
const visitor = (() => {
  const el = id => document.getElementById(id);
  const words = {
    explore: ["Explore the map","探索地图","Explorer la carte","Explorar el mapa","สำรวจแผนที่","地図を開く"],
    village: ["Village","善行村","Village","Pueblo","หมู่บ้าน","村"],
  };
  const t = key => words[key][I18N.locales.indexOf(normalizeLocale(state.language))];
  let ready = false, current = null, model;

  function announce() {
    if (!model || !current) return;
    const view = current.view === "deeds" ? "map" : current.view;
    const dest = model.site.destination(view);
    const menu = dest?.menu || "none";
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

  // The good deeds that live at a place, in the order of the site list.
  function deedsAt(place) {
    if (!model) return [];
    const locale = normalizeLocale(state.language);
    return model.site.shown(model.site.child(model.site.destination("map"),place)?.pages || []).filter(page => page.kind === "deed")
      .map(page => {
        const address = visitAddress(page,mapReturn(place));
        return {id:page.id, name:model.words.name(page.id,locale), visit:Boolean(address),
          address:address || model.route.address({view:"deeds",page:place,item:page.id})};
      });
  }

  // The catalogue supplies quiet alternatives; positions of free water points stay in memory.
  function alsoAt(selection) {
    if (!model?.places || !selection || location.protocol === "file:") return [];
    const place = selection.place;
    const entry = place ? model.places.PLACES[place.id] : selection.spot ? null : model.places.suggest(selection.kind || selection.habitat);
    const from = place ? mapReturn(place.id) : "/app/?view=map&layout=real";
    const builders = {lotus:lotusAddress,listen:listenAddress,pebbles:pebblesAddress,muyu:woodfishAddress,incense:incenseAddress,lantern:lanternAddress,ferry:ferryAddress,breath:breathAddress};
    return (entry?.also || []).filter(id => place?.id !== "lake" || !["lotus","listen"].includes(id)).flatMap(id => {
      const address = builders[id]?.(from);
      return address ? [{id,name:model.words.name(id,normalizeLocale(state.language)),address}] : [];
    });
  }

  // A deed that has grown into a visit of its own is done there. Opened as a file, there is none.
  function visitAddress(page, from) {
    return ({shore:shoreAddress,blossom:blossomAddress,birds:birdsAddress,bells:bellsAddress,ferry:ferryAddress})[page?.game]?.(from) || null;
  }

  // The way from the lunar calendar to another page of the site, and back again.
  function toPage(id) {
    const found = model && [...model.site.everyPage()].find(({page}) => page.id === id && page.status === "ready");
    if (!found) return null;
    const {page,trail} = found, from = "/app/?view=wishes&page=almanac";
    const visit = {koi:()=>koiReleaseAddress("lake",from), lotus:lotusAddress, listen:listenAddress, tree:plantingAddress, cushion:cushionAddress,
      lamps:streetAddress, shore:shoreAddress, blossom:blossomAddress, birds:birdsAddress,bells:bellsAddress,ferry:ferryAddress, letter:letterAddress}[page.game]?.(from);
    return {address:visit || model.route.address(page.kind === "deed" ? {view:"deeds",item:id} : {view:trail[0].id,page:id}),
      label:model.words.name(id,normalizeLocale(state.language))};
  }

  // The visit of a deed at its place, for an address that names both.
  function visitAt(place, id) {
    return model && place && visitAddress(model.site.child(model.site.child(model.site.destination("map"),place.id),id));
  }

  function visitOf(id) {
    if (!model) return null;
    const locale = normalizeLocale(state.language);
    const page = model.site.destination("map").pages.map(place => model.site.child(place,id)).find(page => page?.kind === "deed");
    const address = visitAddress(page,"/app/"+model.route.address({view:"deeds",item:id}));
    return address && {address, label:model.words.say({shore:"toWater",blossom:"toPath",birds:"toTable",bells:"toEaves"}[page.game],locale)+" · "+model.words.name(page.game,locale)};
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
    profile.render();
    stories.render(locale,current?.view === "community" ? current.item : null,current?.view === "community",
      current?.view !== "community" ? false : current.page === "send" ? {to:"send",address:letterAddress()} :
        current.page === "cards" ? {to:"cards",address:cardsAddress()} :
        current.page === "together" && {to:"together",address:togetherAddress()});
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

  // A page under Wishes is either a topic at the desk or the way into a visit.
  function showWish() {
    const page = model.site.child(model.site.destination("wishes"), current.page);
    wishes.show(page.topic ?? page.game ?? page.id);
  }

  // The app has already moved: name the page without rebuilding it, which would
  // take the keyboard focus away from the visitor.
  function follow(target, next) {
    current = target === "deeds" ? {view:"deeds",page:next.page,item:next.item} :
      model.route.parse(new URL(location.href).search);
    if (target === "map" && waterMode) waterMap.setSetting(current.setting);
    if (target === "wishes") showWish();
    announce();
  }

  function restore(prepaint = false, keepCategory = false) {
    // This synchronous head call reserves the approved frame before first paint.
    // All address reads, including this one, stay in restore()/record().
    if (prepaint === true) {
      const view = new URLSearchParams(location.search).get("view");
      if (!document.documentElement) return;
      document.documentElement.dataset.menu = ["wishes","blessings","profile"].includes(view) ? "side" :
        ["map","water","rituals","deeds"].includes(view) ? "map" : view === "community" ? "tabs" : "none";
      // Every painting is fetched by the screen that shows it. The large one of Home and of
      // Wishes is asked for at once; on the way to another page Home's is left alone
      // (today.css) until restore() has chosen the screen.
      const home = !view || view === "today";
      if (!home) document.documentElement.dataset.passing = "";
      const page = new URLSearchParams(location.search).get("page");
      const wish = view !== "wishes" ? "" : !page || page === "bless" || page === "kindness" ? "lamp/dark" : page === "card" ? "rain-room" : "";
      if (home || wish) document.head?.append(Object.assign(document.createElement("link"), {rel:"preload", as:"image", fetchPriority:"high",
        href:"../assets/lake/" + (!home ? wish : matchMedia("(max-width: 600px)").matches ? "village-small" : "village") + ".webp"}));
      return;
    }
    ready = false;
    el("postcard")?.close();
    const params = new URLSearchParams(location.search);
    const view = params.get("view");
    const left = current?.view === "deeds" ? current.item : null;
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
      const address = place.id === "hill" ? plantingAddress() : koiReleaseAddress(place.id);
      if (address) {
        location.replace(address);
        return; // Keep recording disabled until this document has left.
      }
      showWaters(true);
      waterMap.choosePlace(place);
      el("spotActionBtn").click();
    } else if (view === "deeds" && visitAt(place,params.get("deed"))) {
      location.replace(visitAt(place,params.get("deed")));
      return; // As above: this document is leaving.
    } else if (view === "deeds") {
      const deed = data.deeds.find(item => item.id === params.get("deed"));
      // Reached by way of its place, a deed keeps that place one step away.
      const home = deed && place && deedsAt(place.id).some(item => item.id === deed.id);
      if (home) {
        showWaters(true);
        waterMap.choosePlace(place);
      }
      if (deed) openMatchingDeed(deed.id, home ? {id:deed.id, water:{place},
        get name(){ return place.name[I18N.locales.indexOf(normalizeLocale(state.language))]; }} : null);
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
      if (returning) focusPlace(left);
    } else {
      navigateTo(current.view);
      if (current.view === "wishes") showWish();
    }
    delete document.documentElement?.dataset.passing;
    // Render with the restored locale, then publish one move to the frame.
    if (model) { renderAll(); ready = true; }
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
  }
  restore(true);

  return {start,render,record,title,restore,deedsAt,alsoAt,visitOf,toPage, nameOf:(id,locale)=>model?.words.name(id,locale) || "", say:key=>model?.words.say(key,normalizeLocale(state.language)) || "", get current(){ return current; }};
})();
