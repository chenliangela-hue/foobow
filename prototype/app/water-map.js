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
    {id:"lake", lat:presets.lake[0], lng:presets.lake[1], name:["East Lake","东湖"], action:["Meet a Kohaku koi","与红白锦鲤相遇"], deed:"release-fish", kind:"lake"},
    {id:"hill", lat:30.551, lng:114.4124, name:["Mo Hill","磨山"], action:["Plant a virtual tree","种一棵虚拟树"], deed:"plant-tree"},
    {id:"temple", lat:30.54775, lng:114.25371, name:["Guiyuan Temple","归元寺"], action:["Sit in silence","静坐片刻"]}
  ];
  const region = document.getElementById("region");
  const link = document.getElementById("baiduPlace");
  const frame = host.parentElement;
  const locale = () => normalizeLocale(state.language) === "zh-Hans" ? 1 : 0;
  try { if (localStorage.getItem("foobow.region") === "cn") region.value = "cn"; } catch { /* Optional preference. */ }
  const mainland = () => region.value === "cn";
  const markers = places.map(place => {
    const marker = document.createElement("button");
    const item = document.createElement("button");
    marker.type = item.type = "button";
    marker.dataset.marker = item.dataset.visit = place.id;
    marker.addEventListener("click", () => select(place,false));
    item.addEventListener("click", () => select(place,true));
    document.getElementById("geoMarkers").append(marker);
    document.querySelector(".place-list").append(item);
    return {place,marker,item};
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
    frame.hidden = mainland();
    if (recenter || !center) {
      zoom = host.clientWidth < 620 ? 11 : 12;
      center = project(place.lat,place.lng);
    }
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
    for (const {place,marker,item} of markers) {
      marker.textContent = item.textContent = place.name[lang];
      marker.title = item.title = place.action[lang];
      for (const b of [item,marker]) b.setAttribute("aria-pressed",String(valid && choice?.place === place));
    }
    region.setAttribute("aria-label",["Map region","地图区域"][lang]);
    region.options[0].textContent = ["World · OpenStreetMap","全球 · 开放街图"][lang];
    document.getElementById("regionStatus").textContent = cn ? ["Baidu opens separately. Choose a place here to start.","百度地图在新窗口打开。选择上方地点即可开始。"][lang] : "";
    frame.hidden = cn;
    help.hidden = cn;
    document.querySelector(".water-tools").hidden = cn;
    link.hidden = !cn || !choice?.place;
    if (!link.hidden) {
      link.textContent = ["View on Baidu ↗","在百度地图查看 ↗"][lang];
      link.href = "https://map.baidu.com/search/" + encodeURIComponent("武汉" + choice.place.name[1]);
    }
    help.textContent = words[message || "waterHelp"];
    host.setAttribute("aria-label", words.chooseWater);
    for (const button of document.querySelectorAll("[data-water]")) {
      button.setAttribute("aria-pressed", String(valid && button.dataset.water === choice?.kind));
    }
    if (!valid) return words.chooseWater;
    if (choice.place) return choice.place.name[lang] + [" · Wuhan"," · 武汉"][lang];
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
      marker.hidden = !choice.place || x < 0 || x > host.clientWidth || pt.y < top || pt.y > top+host.clientHeight;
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
  return {visit, label, get valid() { return valid; }, get selection() { return choice; }};
}
