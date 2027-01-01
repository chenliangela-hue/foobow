// Only the visible tiles are requested. Coordinates stay in this page's memory.
function createWaterMap(onChange) {
  const host = document.getElementById("waterTiles");
  const pin = document.getElementById("waterPin");
  const help = document.getElementById("waterHelp");
  const presets = {
    lake: [30.554, 114.377, 13],
    river: [30.558, 114.285, 14],
    sea: [35.18, 139.45, 10]
  };
  // Approximate public viewpoints in WGS84. Both controls select the very same record.
  const places = [
    {id:"lake", lat:presets.lake[0], lng:presets.lake[1], deed:"release-fish", kind:"lake",
      art:"../assets/lake/arrival.webp", name:["East Lake","东湖","Lac de l’Est","Lago del Este","ทะเลสาบตะวันออก","東湖"],
      action:["Meet a Kohaku koi","与红白锦鲤相遇","Voir la carpe koï","Conocer al koi","พบปลาคาร์ป","紅白の錦鯉に会う"]},
    {id:"hill", lat:30.551, lng:114.4124, deed:"plant-tree",
      art:"../assets/lake/maple.webp", name:["Mo Hill","磨山","Mont Mo","Colina Mo","เขาโม่","磨山"],
      action:["Plant a maple","种一株青枫","Planter un érable","Planta un arce","ปลูกต้นเมเปิล","青もみじを植える"],
      intro:["A young maple is waiting at sunrise. Give it a place and some water, then imagine it years from now.","清晨的山顶，有一株小枫树在等你。为它选一处地方，浇一浇水，再想象许多年以后。","Un jeune érable vous attend au lever du soleil. Donnez-lui une place et un peu d’eau, puis imaginez-le bien des années plus tard.","Un arce joven te espera al amanecer. Dale un lugar y un poco de agua, e imagínalo muchos años después.","ต้นเมเปิลอ่อนรออยู่ยามเช้า เลือกที่ให้มัน รดน้ำ แล้วนึกถึงอีกหลายปีข้างหน้า","朝の山で、もみじが待っています。場所を選んで水をあげ、何年も先を思い描いてみましょう。"]},
    {id:"temple", lat:30.54775, lng:114.25371,
      art:"../assets/lake/cushion.webp", name:["Guiyuan Temple","归元寺","Temple Guiyuan","Templo Guiyuan","วัดกุยหยวน","帰元寺"],
      action:["Sit awhile","静坐片刻","S’asseoir un moment","Siéntate un rato","นั่งนิ่งสักครู่","しばし坐る"],
      intro:["A quiet morning hall, imagined for you alone. Choose a cushion, and the doors open a little with each slow breath.","一座想象中的清晨殿堂，只有你一人。选一张垫子坐下，每一次慢慢的呼吸，殿门都会多开一点。","Une salle imaginée, calme au matin, rien que pour vous. Choisissez un coussin : à chaque respiration lente, les portes s’ouvrent un peu.","Una sala imaginada, en la calma de la mañana, solo para ti. Elige un cojín y, con cada respiración lenta, las puertas se abren un poco.","วิหารในจินตนาการยามเช้า มีเพียงคุณคนเดียว เลือกเบาะนั่ง แล้วประตูจะเปิดออกทีละนิดทุกครั้งที่หายใจช้า ๆ","想像のお堂の静かな朝。ここにいるのは、あなただけ。座布団を選んで坐ると、ゆっくり息をするたびに扉が少しずつ開きます。"]},
    {id:"street", lat:30.5552, lng:114.3019,
      art:"../assets/lake/lane.webp", name:["Tanhualin","昙华林","Tanhualin","Tanhualin","ถานหัวหลิน","曇華林"],
      action:["Light a lamp","点一盏灯","Allumer une lampe","Enciende una lámpara","จุดไฟหนึ่งดวง","灯りをひとつ"],
      intro:["An old lane after the rain, imagined for you. Light the lamp by a door and the night flowers open. Behind each door are a few small, kind things to do.","一条想象中的老巷，雨刚停。点亮门前的灯，昙花就开了。每一扇门后，都有几件可以做的小小善事。","Une vieille ruelle imaginée, après la pluie. Allumez la lampe d’une porte et les fleurs de nuit s’ouvrent. Derrière chaque porte, quelques petits gestes de bonté.","Un viejo callejón imaginado, tras la lluvia. Enciende la lámpara de una puerta y se abren las flores nocturnas. Tras cada puerta hay pequeños gestos de bondad.","ตรอกเก่าในจินตนาการหลังฝนหยุด จุดไฟหน้าประตู แล้วดอกไม้ยามค่ำคืนจะบาน หลังประตูแต่ละบานมีเรื่องดีเล็ก ๆ ให้ทำ","雨あがりの、想像の古い路地。戸口に灯りをともすと、月下美人が開きます。どの戸の向こうにも、小さな親切がいくつか待っています。"]},
    {id:"river", lat:30.5785585, lng:114.2918306, kind:"river",
      art:"../assets/lake/river.webp", name:["Hankou riverside","汉口江边","Rive de Hankou","Ribera de Hankou","ริมน้ำฮั่นโข่ว","漢口の川辺"],
      action:["Row her across","渡她过江","La faire traverser","Cruzarla al otro lado","พายเรือส่งเธอ","向こう岸へ渡す"],
      intro:["Before dawn an old woman waits with a lantern. Scull her over slowly, and the sun will rise on the way. An imagined ferry.","天还没亮，一位老人提着灯等船。慢慢摇橹送她过江，太阳会在路上升起。这是一个想象中的渡口。","Avant l’aube, une vieille dame attend avec une lanterne. Menez-la doucement sur l’autre rive, et le soleil se lèvera en chemin. Un bac imaginé.","Antes del alba, una anciana espera con un farol. Crúzala despacio y el sol saldrá por el camino. Una barca imaginada.","ก่อนรุ่งสาง หญิงชราถือโคมรอเรืออยู่ ค่อย ๆ พายส่งเธอข้ามฟาก แล้วดวงอาทิตย์จะขึ้นระหว่างทาง นี่คือท่าเรือในจินตนาการ","夜明け前、灯りを持ったおばあさんが舟を待っています。ゆっくり漕いで渡すうちに、日が昇ります。想像の渡し場です。"]}
  ];
  const region = document.getElementById("region");
  const link = document.getElementById("baiduPlace");
  const frame = host.parentElement;
  const locale = () => I18N.locales.indexOf(normalizeLocale(state.language));
  let mode = "painted", setting = null;
  const atlas = document.querySelector(".atlas-map");
  const painted = document.getElementById("paintedMap");
  const word = key => visitor.say(key);
  const matchesSetting = place => !setting || (setting === "water" ? place.kind === "lake" : place.id === setting);
  function setSetting(value) {
    setting = ["water","hill","temple","street","river"].includes(value) ? value : null;
    for (const button of document.querySelectorAll("[data-water]")) {
      button.hidden = Boolean(setting) && (setting !== "water" || button.dataset.water !== "lake");
    }
    document.getElementById("mapModeGlobalBtn").hidden = Boolean(setting);
    const matchesChoice = choice?.place ? matchesSetting(choice.place) : setting === "water" && Boolean(choice);
    if (setting && !matchesChoice) select(places.find(matchesSetting),true);
    else { label(); draw(); }
  }
  try { if (localStorage.getItem("foobow.region") === "cn") region.value = "cn"; } catch { /* Optional preference. */ }
  const mainland = () => region.value === "cn";
  const positions = {lake:"822,392",hill:"908,556",temple:"462,476",street:"652,406",river:"719,251"};
  const markers = places.map(place => {
    const marker = document.createElement("button");
    marker.type = "button";
    const markerName = document.createElement("span");
    marker.append(markerName);
    const paint = document.createElement("button");
    paint.type = "button";
    paint.className = "pin";
    paint.dataset.paint = place.id;
    paint.dataset.at = positions[place.id];
    const paintName = document.createElement("span");
    paint.append(document.createElement("i"),paintName);
    painted.append(paint);
    const item = document.createElement("li");
    item.dataset.visit = place.id;
    const pic = document.createElement("div");
    pic.className = "pic";
    const img = document.createElement("img");
    img.alt = "";
    img.loading = "lazy";
    img.src = place.art;
    pic.append(img);
    const about = document.createElement("div");
    const name = document.createElement("h3");
    const kind = document.createElement("p");
    kind.className = "small";
    const intro = document.createElement("p");
    const action = document.createElement("button");
    action.className = "press";
    action.type = "button";
    about.append(name,kind,intro,action);
    let more = null, listen = null;
    if (place.id === "lake") {
      more = document.createElement("button");
      more.type = "button";
      more.className = "text";
      more.hidden = !lotusAddress();
      more.addEventListener("click", () => {
        select(place,true);
        openLotus();
      });
      listen = document.createElement("button");
      listen.type = "button";
      listen.className = "text";
      listen.hidden = more.hidden;
      listen.addEventListener("click", () => {
        select(place,true);
        openListening();
      });
      about.append(more,listen);
    }
    const deeds = document.createElement("div");
    deeds.className = "here";
    deeds.hidden = true;
    about.append(deeds);
    item.append(pic,about);
    marker.dataset.marker = place.id;
    marker.addEventListener("click", () => select(place,false));
    paint.addEventListener("click", () => select(place,false));
    action.addEventListener("click", () => {
      select(place,true);
      openMapActivity(action);
    });
    document.getElementById("geoMarkers").append(marker);
    document.querySelector(".place-list").append(item);
    return {place,marker,markerName,paint,paintName,item,name,kind,intro,action,more,listen,deeds};
  });
  let fitPaint = () => {};
  import("./ink-map.mjs").then(({mapArt}) => {
    painted.querySelector(".ink-holder").innerHTML = mapArt();
    const svg = painted.querySelector("svg");
    // Fitting and label placement from samples/site-structure/src/pages.mjs wake().
    fitPaint = () => {
      const w = painted.clientWidth, h = painted.clientHeight;
      if (!w || !h) return;
      // On a narrow map every place stays in view: below the switch, and beside the card where there is one.
      const span = Math.min(1200, Math.max(w < 700 ? 660 : 960, 480 * w / h)), tall = span * h / w;
      const middle = tall < 479 ? 370 + (480 - tall) * .27 : Math.min(370, 251 - 83 * tall / h + tall / 2), centre = w < 350 ? 700 : w < 700 ? 726 : w < 941 ? 600 : 530;
      const box = w < 1100 ? [Math.min(centre - span / 2, 1200 - span), middle - tall / 2, span, tall] : [0, 0, 1200, 760];
      svg.setAttribute("viewBox",box.join(" "));
      const k = Math.max(w / box[2], h / box[3]), x0 = box[0] + box[2] / 2 - w / k / 2, y0 = box[1] + box[3] / 2 - h / k / 2;
      for (const el of painted.querySelectorAll("[data-at]")) {
        const [x,y] = el.dataset.at.split(",").map(Number), left = (x-x0)*k;
        el.style.left = left+"px";
        el.style.top = (y-y0)*k+"px";
        if (el.matches(".pin")) { el.classList.remove("flip"); el.classList.toggle("flip",el.dataset.paint !== "river" && left+el.offsetWidth>w); }
      }
    };
    fitPaint();
    new ResizeObserver(fitPaint).observe(painted);
    document.fonts?.ready.then(fitPaint);
  }).catch(() => { /* Place list and real-map controls remain available. */ });
  region.onchange = () => {
    try { localStorage.setItem("foobow.region", region.value); } catch { /* Keep working in memory. */ }
    clearTiles();
    // Baidu visitors see the painted map, where a free point has no place.
    if (mainland() && !choice?.place) return select(places[0],true);
    // Otherwise the provider never changes selection, view, or history.
    label();
    draw();
  };

  function clearTiles() {
    for (const tile of tiles.values()) tile.remove();
    tiles.clear();
  }

  function select(place, recenter) {
    choice = {lat:place.lat, lng:place.lng, kind:place.kind, place};
    valid = true;
    message = null;
    label();
    if (recenter || !center) framePlaces(place);
    draw();
    onChange();
  }

  const clamp = (v, max) => Math.min(max, Math.max(0, v));
  const wrap = (v, max) => ((v % max) + max) % max;
  const size = () => 256 * 2 ** zoom;
  const project = (lat, lng) => ({
    x: (lng + 180) / 360 * size(),
    y: (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * size()
  });
  function framePlaces(place) {
    const width = host.clientWidth;
    const card = document.querySelector(".spot-detail");
    const covered = width > 940 ? (card?.offsetWidth || 352) + 48 : 0;
    const available = Math.max(1,width-covered);
    zoom = available < 350 ? 10 : available < 655 ? 11 : 12;
    center = project(place.lat,place.lng);
    if (!width) return;
    const points = places.map(p => project(p.lat,p.lng).x);
    const margin = available < 410 ? 76 : 96;
    const left = Math.min(...points) + available/2 - margin;
    const right = Math.max(...points) - available/2 + (available < 410 ? 49 : 78);
    center.x = Math.max(right,Math.min(left,center.x)) - covered/2;
  }
  const coords = ({x,y}) => ({
    lat: Math.atan(Math.sinh(Math.PI * (1 - 2*y/size()))) * 180/Math.PI,
    lng: wrap(x, size()) / size() * 360 - 180
  });
  let zoom, center, choice, drag, message, valid = false;
  const tiles = new Map();

  function label() {
    const words = dictionary();
    const cn = mainland();
    const lang = locale();
    for (const {place,marker,markerName,paint,paintName,item,name,kind,intro,action,more,listen,deeds} of markers) {
      item.hidden = !matchesSetting(place);
      marker.hidden = !matchesSetting(place);
      paint.hidden = !matchesSetting(place);
      markerName.textContent = paintName.textContent = name.textContent = place.name[lang];
      kind.textContent = placeKind(place);
      intro.textContent = place.intro?.[lang] || keepsakes.text("invite");
      action.textContent = place.action[lang];
      if (more) {
        more.textContent = keepsakes.text("lotus");
        more.hidden = !lotusAddress();
        listen.textContent = keepsakes.text("listen");
        listen.hidden = more.hidden;
      }
      showPlaceDeeds(deeds,place);
      marker.title = item.title = place.action[lang];
      for (const b of [action,marker,paint]) b.setAttribute("aria-pressed",String(valid && choice?.place === place));
    }
    region.setAttribute("aria-label",["Map region","地图区域","Région","Región","ภูมิภาค","地域"][lang]);
    region.options[0].textContent = ["World · OpenStreetMap","全球 · 开放街图","Monde · OpenStreetMap","Mundo · OpenStreetMap","ทั่วโลก · OpenStreetMap","世界 · OpenStreetMap"][lang];
    region.options[1].textContent = ["Mainland China · Baidu","中国大陆 · 百度地图","Chine · Baidu","China · Baidu","จีน · Baidu","中国本土 · 百度地図"][lang];
    document.getElementById("regionStatus").textContent = cn ? ["Baidu opens separately. Choose a place here to start.","百度地图在新窗口打开。选择地点即可开始。","Baidu s’ouvre dans une autre fenêtre.","Baidu se abre en otra ventana.","Baidu จะเปิดในหน้าต่างใหม่","百度地図は別の画面で開きます。"][lang] : "";
    syncSurfaces();
    document.getElementById("mapModeInkBtn").textContent = word("asMap");
    document.getElementById("placeListMode").textContent = word("asList");
    document.querySelector(".drawn").textContent = word("drawn");
    painted.querySelector(".city").textContent = word("city");
    painted.querySelector(".river").textContent = word("river");
    fitPaint();
    link.hidden = !cn || !choice?.place;
    if (!link.hidden) {
      link.textContent = ["View on Baidu ↗","在百度地图查看 ↗","Voir sur Baidu ↗","Ver en Baidu ↗","ดูใน Baidu ↗","百度地図で見る ↗"][lang];
      link.href = "https://map.baidu.com/search/" + encodeURIComponent("武汉" + choice.place.name[1]);
    }
    help.textContent = words[message || "waterHelp"];
    host.setAttribute("aria-label", words.chooseWater);
    for (const button of document.querySelectorAll("[data-water]")) {
      button.setAttribute("aria-pressed", String(valid && button.dataset.water === choice?.kind));
    }
    if (!valid) return words.chooseWater;
    if (choice.place) return choice.place.name[lang];
    if (choice.spot) return words["spot_name_" + state.selectedSpot.replaceAll("-","_")] || choice.spot.name;
    return choice.lat.toFixed(4) + "°, " + choice.lng.toFixed(4) + "°";
  }

  function placeKind(place) {
    return word("city") + " · " + word(place.id === "lake" ? "water" : place.id === "hill" ? "hills" : place.id === "street" ? "streets" : place.id === "river" ? "rivers" : "temples");
  }
  function syncSurfaces() {
    atlas.dataset.mode = mode;
    const offline = mode === "real" && choice?.place && tiles.size > 0 && [...tiles.values()].every(tile => tile.hidden);
    const paper = mode === "real" && (mainland() ? "baidu" : offline ? "offline" : null);
    if (paper) atlas.dataset.paper = paper; else delete atlas.dataset.paper;
    painted.hidden = mode !== "painted" && !paper;
    frame.hidden = mode !== "real" || Boolean(paper);
    document.getElementById("embeddedOsmViewport").hidden = mode !== "real";
    document.getElementById("placeList").hidden = mode !== "list";
    document.getElementById("worldMapSurface").hidden = mode !== "village";
    document.getElementById("mapLayerRow").hidden = mode !== "village";
    for (const [id,value] of [["mapModeInkBtn","painted"],["placeListMode","list"],["mapModeOsmBtn","real"]]) {
      document.getElementById(id).setAttribute("aria-pressed",String(mode === value));
    }
  }

  function draw() {
    if (!center || mainland() || mode !== "real" || !host.clientWidth) return;
    const left = center.x - host.clientWidth/2;
    const top = center.y - host.clientHeight/2;
    const n = 2 ** zoom;
    const visible = new Set();
    const url = window.FOOBOW_MAP_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
    for (let x=Math.floor(left/256); x*256<left+host.clientWidth; x++) {
      for (let y=Math.max(0, Math.floor(top/256)); y<n && y*256<top+host.clientHeight; y++) {
        const key = [zoom,x,y].join("/");
        visible.add(key);
        let tile = tiles.get(key);
        if (!tile) {
          tile = new Image();
          tile.alt = "";
          tile.draggable = false;
          tile.referrerPolicy = "strict-origin-when-cross-origin";
          tile.crossOrigin = "anonymous";
          tile.onerror = () => {
            if (!tile.isConnected) return;
            tile.hidden = true;
            syncSurfaces();
            message = "waterOffline";
            label();
          };
          tile.onload = () => { if (tile.isConnected) syncSurfaces(); };
          tile.src = url.replace("{z}",zoom).replace("{x}",wrap(x,n)).replace("{y}",y);
          host.append(tile);
          tiles.set(key,tile);
        }
        tile.style.left = Math.round(x*256-left)+"px";
        tile.style.top = Math.round(y*256-top)+"px";
      }
    }
    for (const [key,tile] of tiles) if (!visible.has(key)) {
      tile.remove();
      tiles.delete(key);
    }
    syncSurfaces();
    for (const {marker,place} of markers) {
      const pt = project(place.lat,place.lng);
      const x = wrap(pt.x-center.x+size()/2,size())-size()/2+host.clientWidth/2;
      marker.hidden = !matchesSetting(place) || !choice.place || x < 0 || x > host.clientWidth || pt.y < top || pt.y > top+host.clientHeight;
      marker.style.left = x + "px";
      marker.style.top = pt.y-top + "px";
    }
    const point = project(choice.lat,choice.lng);
    const dx = wrap(point.x-center.x+size()/2,size())-size()/2;
    pin.style.left = dx + host.clientWidth/2 + "px";
    pin.style.top = point.y-top + "px";
    pin.hidden = Boolean(choice.place) || !valid || Math.abs(dx)>host.clientWidth/2 || Math.abs(point.y-center.y)>host.clientHeight/2;
  }

  function visit(kind, spot) {
    if (kind === "places") return select(places[0],true);
    const [lat,lng,z] = spot ? [spot.lat, spot.lng, spot.zoom || 13] : presets[kind];
    zoom = z;
    center = project(lat,lng);
    choice = { lat, lng, kind, spot };
    valid = true;
    message = null;
    label();
    draw();
    onChange();
  }
  function move(dx,dy) {
    center = {x:wrap(center.x+dx,size()), y:clamp(center.y+dy,size())};
    draw();
  }
  function scale(delta) {
    const c = coords(center);
    zoom = Math.min(18,Math.max(3,zoom+delta));
    center = project(c.lat,c.lng);
    message = null;
    draw();
    label();
  }
  function choose(x,y) {
    if (mainland() || mode !== "real" || (setting && setting !== "water")) return;
    const tile = [...tiles.values()].find(img => !img.hidden && img.naturalWidth &&
      x>=img.offsetLeft && x<img.offsetLeft+256 && y>=img.offsetTop && y<img.offsetTop+256);
    message = "waterOffline";
    valid = false;
    pin.hidden = true;
    if (tile) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const ctx = canvas.getContext("2d");
      try {
        ctx.drawImage(tile,Math.floor(x-tile.offsetLeft),Math.floor(y-tile.offsetTop),1,1,0,0,1,1);
        const [r,g,b] = ctx.getImageData(0,0,1,1).data;
        // Standard cartography paints open water #aad3df. Reject roads and land.
        if (Math.hypot(r-170,g-211,b-223) < 18) {
          valid = true;
          choice = {habitat:choice.kind || choice.habitat || "lake", ...coords({x:center.x+x-host.clientWidth/2,y:center.y+y-host.clientHeight/2})};
          message = null;
          draw();
        } else message = "waterLand";
      } catch { /* An unreadable tile cannot establish a new water point. */ }
    }
    label();
    onChange();
  }
  host.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0) return;
    host.setPointerCapture(e.pointerId);
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  host.addEventListener("pointermove", e => {
    if (drag?.id !== e.pointerId) return;
    const x=drag.x-e.clientX, y=drag.y-e.clientY;
    if (!drag.moved && Math.hypot(x,y)<6) return;
    drag.moved=true;
    drag.x=e.clientX;
    drag.y=e.clientY;
    move(x,y);
  });
  host.addEventListener("pointerup", e => {
    if (drag?.id !== e.pointerId) return;
    const rect=host.getBoundingClientRect();
    if (!drag.moved) choose(e.clientX-rect.left,e.clientY-rect.top);
    drag=null;
  });
  host.addEventListener("lostpointercapture", () => { drag=null; });
  host.addEventListener("keydown", e => {
    if (e.target !== host) return;
    const steps={ArrowLeft:[-60,0],ArrowRight:[60,0],ArrowUp:[0,-60],ArrowDown:[0,60]};
    if (steps[e.key]) move(...steps[e.key]);
    else if (e.key==="Enter" || e.key===" ") choose(host.clientWidth/2,host.clientHeight/2);
    else return;
    e.preventDefault();
  });
  document.getElementById("waterPlus").onclick = () => scale(1);
  document.getElementById("waterMinus").onclick = () => scale(-1);
  for (const button of document.querySelectorAll("[data-water]")) button.onclick = () => visit(button.dataset.water);
  let framedWidth;
  new ResizeObserver(() => {
    // A phone changes only the height when its address bar hides: keep the visitor's own view then.
    if (mode === "real" && choice?.place && host.clientWidth && host.clientWidth !== framedWidth) framePlaces(choice.place);
    framedWidth = host.clientWidth || framedWidth;
    draw();
  }).observe(host);
  function setMode(value) {
    mode = ["painted","list","real","village"].includes(value) ? value : "painted";
    // After a lost connection, opening the real map asks for its tiles again.
    if (tiles.size && [...tiles.values()].every(tile => tile.hidden)) {
      clearTiles();
      if (message === "waterOffline") message = null;
    }
    label();
    if (mode === "real" && choice?.place && !mainland()) framePlaces(choice.place);
    draw();
  }
  return {visit, label, placeKind, setMode, setList:active=>setMode(active ? "list" : "real"), setSetting, matchesSetting, findPlace:id=>places.find(place=>place.id===id),
    choosePlace:place=>select(place,true), get mode(){ return mode; }, get listMode(){ return mode === "list"; },
    get valid() { return valid; }, get selection() { return choice; }};
}
