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
      art:"../assets/lake/stream.webp", name:["Mo Hill","磨山","Mont Mo","Colina Mo","เขาโม่","磨山"],
      action:["Plant a virtual tree","种一棵虚拟树","Planter un arbre virtuel","Plantar un árbol virtual","ปลูกต้นไม้เสมือนจริง","木を植える"],
      intro:["Preview a symbolic planting in the hills.","体验预览 · 在山间种下一棵虚拟树。","Aperçu de plantation symbolique.","Vista previa de la plantación virtual.","ทดลองปลูกต้นไม้บนภูเขาแบบเสมือนจริง","山に木を植える体験のプレビューです。"]},
    {id:"temple", lat:30.54775, lng:114.25371,
      art:"../assets/lake/dawn.webp", name:["Guiyuan Temple","归元寺","Temple Guiyuan","Templo Guiyuan","วัดกุยหยวน","帰元寺"],
      action:["Sit in silence","静坐片刻","Se recueillir","Meditar","นั่งสงบ","静かに座る"],
      intro:["Preview a quiet seat for one, inspired by the temple.","体验预览 · 在寺院山水间独自静坐。","Aperçu d’une pause en solo au temple.","Vista previa de una pausa a solas en el templo.","ทดลองนั่งสมาธิคนเดียวในบรรยากาศวัด","寺院で静かに座る体験のプレビューです。"]}
  ];
  const region = document.getElementById("region");
  const link = document.getElementById("baiduPlace");
  const frame = host.parentElement;
  const locale = () => I18N.locales.indexOf(normalizeLocale(state.language));
  let listMode = false, setting = null;
  const matchesSetting = place => !setting || (setting === "water" ? place.kind === "lake" : place.id === setting);
  function setSetting(value) {
    setting = ["water","hill","temple"].includes(value) ? value : null;
    for (const button of document.querySelectorAll("[data-water]")) {
      button.hidden = Boolean(setting) && (setting !== "water" || button.dataset.water !== "lake");
    }
    document.getElementById("mapModeGlobalBtn").hidden = Boolean(setting);
    if (setting && (!choice?.place || !matchesSetting(choice.place))) select(places.find(matchesSetting),true);
    else { label(); draw(); }
  }
  try { if (localStorage.getItem("foobow.region") === "cn") region.value = "cn"; } catch { /* Optional preference. */ }
  const mainland = () => region.value === "cn";
  const markers = places.map(place => {
    const marker = document.createElement("button");
    const item = document.createElement("button");
    marker.type = item.type = "button";
    const img = document.createElement("img");
    img.alt = "";
    img.loading = "lazy";
    img.src = place.art;
    const name = document.createElement("span");
    const action = document.createElement("small");
    item.append(img,name,action);
    marker.dataset.marker = item.dataset.visit = place.id;
    marker.addEventListener("click", () => select(place,false));
    item.addEventListener("click", () => select(place,true));
    document.getElementById("geoMarkers").append(marker);
    document.querySelector(".place-list").append(item);
    return {place,marker,item,name,action};
  });
  region.onchange = () => {
    try { localStorage.setItem("foobow.region", region.value); } catch { /* Keep working in memory. */ }
    for (const tile of tiles.values()) tile.remove();
    tiles.clear();
    frame.classList.remove("tiles-unavailable");
    select(choice?.place || places[0],true);
  };

  function select(place, recenter) {
    choice = {lat:place.lat, lng:place.lng, kind:place.kind, place};
    valid = true;
    message = null;
    frame.hidden = mainland() || listMode;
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
    // Keep the selected point central when there is room for both outer labels.
    const width = host.clientWidth;
    zoom = width < 350 ? 10 : width < 655 ? 11 : 12;
    center = project(place.lat,place.lng);
    if (!width) return;
    const points = places.map(p => project(p.lat,p.lng).x);
    const margin = width < 410 ? 54 : 96;
    const left = Math.min(...points) + width/2 - margin;
    const right = Math.max(...points) - width/2 + (width < 410 ? 49 : 78);
    center.x = Math.max(right, Math.min(left, center.x));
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
    for (const {place,marker,item,name,action} of markers) {
      item.hidden = !matchesSetting(place);
      marker.hidden = !matchesSetting(place);
      marker.textContent = name.textContent = place.name[lang];
      action.textContent = place.action[lang];
      marker.title = item.title = place.action[lang];
      for (const b of [item,marker]) b.setAttribute("aria-pressed",String(valid && choice?.place === place));
    }
    region.setAttribute("aria-label",["Map region","地图区域","Région","Región","ภูมิภาค","地域"][lang]);
    region.options[0].textContent = ["World · OpenStreetMap","全球 · 开放街图","Monde · OpenStreetMap","Mundo · OpenStreetMap","ทั่วโลก · OpenStreetMap","世界 · OpenStreetMap"][lang];
    region.options[1].textContent = ["Mainland China · Baidu","中国大陆 · 百度地图","Chine · Baidu","China · Baidu","จีน · Baidu","中国本土 · 百度地図"][lang];
    document.getElementById("regionStatus").textContent = cn ? ["Baidu opens separately. Choose a place here to start.","百度地图在新窗口打开。选择地点即可开始。","Baidu s’ouvre dans une autre fenêtre.","Baidu se abre en otra ventana.","Baidu จะเปิดในหน้าต่างใหม่","百度地図は別の画面で開きます。"][lang] : "";
    frame.hidden = help.hidden = cn || listMode;
    frame.parentElement.classList.toggle("list-mode",frame.hidden);
    document.querySelector(".water-tools").hidden = frame.hidden;
    document.getElementById("mapModeOsmBtn").hidden = cn;
    document.getElementById("placeListMode").setAttribute("aria-pressed",String(frame.hidden));
    document.getElementById("mapModeOsmBtn").setAttribute("aria-pressed",String(!frame.hidden));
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
    if (choice.place) return choice.place.name[lang] + " · " + ["Wuhan","武汉","Wuhan","Wuhan","อู่ฮั่น","武漢"][lang];
    const name = choice.kind ? words[choice.kind === "lake" ? "waterLake" : choice.kind === "river" ? "waterRiver" : "waterSea"] : words.chooseWater;
    return name + " · " + choice.lat.toFixed(4) + "°, " + choice.lng.toFixed(4) + "°";
  }

  function draw() {
    if (!center || mainland() || !host.clientWidth) return;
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
            updateAvailability();
            message = "waterOffline";
            label();
          };
          tile.onload = () => { if (tile.isConnected) updateAvailability(); };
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
    updateAvailability();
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

  function updateAvailability() {
    frame.classList.toggle("tiles-unavailable", tiles.size > 0 && [...tiles.values()].every(tile => tile.hidden));
  }

  function visit(kind, spot) {
    if (kind !== "places") listMode = false;
    if (kind === "places" || (mainland() && !spot)) return select(places[0],true);
    const [lat,lng,z] = spot ? [spot.lat, spot.lng, spot.zoom || 13] : presets[kind];
    zoom = z;
    center = project(lat,lng);
    choice = { lat, lng, kind, spot };
    valid = true;
    message = null;
    draw();
    label();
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
    if (setting && setting !== "water") return;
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
  new ResizeObserver(draw).observe(host);
  function setList(active) {
    listMode = active;
    label();
    if (!active && choice?.place && !mainland()) framePlaces(choice.place);
    draw();
  }
  return {visit, label, setList, setSetting, matchesSetting, findPlace:id=>places.find(place=>place.id===id),
    choosePlace:place=>select(place,true), get listMode(){ return listMode || mainland(); },
    get valid() { return valid; }, get selection() { return choice; }};
}
