// Browser-only album. Do not pass app state, draft text, coordinates or account details to the card.
const keepsakes = (() => {
  const key = "foobow.visits.v1";
  const byId = id => document.getElementById(id);
  const copy = {
    river:["Hankou riverside","汉口江边","Rive de Hankou","Ribera de Hankou","ริมน้ำฮั่นโข่ว","漢口の川辺"],
    ferry:["The old ferry","渡口","Le vieux bac","La vieja barca","เรือข้ามฟากลำเก่า","渡し舟"],
    ferryNote:["An imagined ferry","想象中的渡口","Un bac imaginé","Una barca imaginada","ท่าเรือในจินตนาการ","想像の渡し場"],
    lotus:["Watch the lotus","观荷","Regarder le lotus","Mirar el loto","ชมดอกบัว","蓮を眺める"],
    place:["Virtual place","虚拟场景","Lieu virtuel","Lugar virtual","สถานที่เสมือนจริง","バーチャルの風景"],
    hill:["Mo Hill","磨山","Mont Mo","Colina Mo","เขาโม่","磨山"],
    maple:["Plant a maple","种一株青枫","Planter un érable","Planta un arce","ปลูกต้นเมเปิล","青もみじを植える"],
    planting:["Virtual planting","虚拟植树","Plantation virtuelle","Plantación virtual","ปลูกต้นไม้เสมือนจริง","バーチャル植樹"],
    temple:["Guiyuan Temple","归元寺","Temple Guiyuan","Templo Guiyuan","วัดกุยหยวน","帰元寺"],
    sit:["Sit awhile","静坐片刻","S’asseoir un moment","Siéntate un rato","นั่งนิ่งสักครู่","しばし坐る"],
    rain:["The rain room","听雨的茶室","La chambre de pluie","La sala de la lluvia","ห้องฟังฝน","雨を聴く茶室"],
    muyu:["Wooden fish","木鱼","Poisson de bois","Pez de madera","ปลาไม้","木魚"],
    night:["The night study","夜里的书斋","Le cabinet de nuit","El estudio de noche","ห้องหนังสือยามค่ำ","夜の書斎"],
    incense:["Incense","一炷香","Encens","Incienso","ธูปหนึ่งดอก","お香"],
    bay:["The blue bay","蓝色的海湾","La baie bleue","La bahía azul","อ่าวสีคราม","青い入り江"],
    breath:["Breathing","一呼一吸","Respirer","Respirar","หายใจ","呼吸"],
    sea:["An imagined sea","想象中的海","Une mer imaginée","Un mar imaginado","ทะเลในจินตนาการ","想像の海"],
    creek:["The autumn stream","秋天的溪涧","Le ruisseau d’automne","El arroyo de otoño","ลำธารฤดูใบไม้ร่วง","秋の渓流"],
    pebbles:["Stream pebbles","溪石","Galets du ruisseau","Piedras del arroyo","หินในลำธาร","小川の石"],
    stream:["An imagined stream","想象中的小溪","Un ruisseau imaginé","Un arroyo imaginado","ลำธารในจินตนาการ","想像の小川"],
    pavilion:["The pavilion below the snow","雪山下的小亭","Le pavillon sous les neiges","El pabellón bajo la nieve","ศาลาใต้ภูเขาหิมะ","雪山のふもとの東屋"],
    wheel:["Prayer wheel","转经轮","Moulin à prières","Rueda de oración","กงล้อมนตรา","マニ車"],
    mountain:["An imagined mountain","想象中的雪山","Une montagne imaginée","Una montaña imaginada","ภูเขาในจินตนาการ","想像の雪山"],
    landing:["The landing among the hills","山水之间的渡口","Le ponton des collines","El embarcadero entre las colinas","ท่าน้ำกลางขุนเขา","山と水のあいだの渡し場"],
    lantern:["Sky lantern","天灯","Lanterne céleste","Farol volador","โคมลอย","天灯"],
    lake:["An imagined lake","想象中的湖","Un lac imaginé","Un lago imaginado","ทะเลสาบในจินตนาการ","想像の湖"],
    street:["Tanhualin","昙华林","Tanhualin","Tanhualin","ถานหัวหลิน","曇華林"],
    lamps:["Light a lamp","点一盏灯","Allumer une lampe","Enciende una lámpara","จุดไฟหนึ่งดวง","灯りをひとつ"],
    lane:["An imagined lane","想象中的巷子","Une ruelle imaginée","Un callejón imaginado","ตรอกในจินตนาการ","想像の路地"],
    clear:["Clear water","拾一湖清","L’eau claire","Agua clara","น้ำใส","澄みわたる湖"],
    cove:["An imagined bay","想象中的湖湾","Une baie imaginée","Una bahía imaginada","อ่าวในจินตนาการ","想像の入り江"],
    birds:["Guests in the snow","雪中来客","Des invités dans la neige","Invitados en la nieve","แขกในหิมะ","雪の日の客"],
    snow:["An imagined table","想象中的石桌","Une table imaginée","Una mesa imaginada","โต๊ะหินในจินตนาการ","想像の石の卓"],
    bells:["Bells under the eaves","檐下风铃","Les cloches sous l’avant-toit","Campanas bajo el alero","กระดิ่งใต้ชายคา","軒の風鐸"],
    eaves:["Imagined eaves","想象中的屋檐","Un avant-toit imaginé","Un alero imaginado","ชายคาในจินตนาการ","想像の軒"],
    bloom:["The path in bloom","一径花开","Le chemin en fleurs","El camino en flor","ทางดอกไม้บาน","花ひらく小径"],
    path:["An imagined path","想象中的花径","Un chemin imaginé","Un camino imaginado","ทางเดินในจินตนาการ","想像の小径"],
    listen:["Listen to the water","听水","Écouter l’eau","Escuchar el agua","ฟังเสียงน้ำ","水音を聴く"],
    mist:["An imagined shore","想象中的湖岸","Une rive imaginée","Una orilla imaginada","ริมฝั่งในจินตนาการ","想像の岸辺"],
    tower:["The cloud tower","云上楼台","La tour des nuages","La torre de las nubes","หอเหนือหมู่เมฆ","雲上の楼"],
    letter:["A letter from the clouds","云中锦书","Une lettre des nuages","Una carta de las nubes","จดหมายจากหมู่เมฆ","雲の上からの手紙"],
    clouds:["An imagined sea of clouds","想象中的云海","Une mer de nuages imaginée","Un mar de nubes imaginado","ทะเลหมอกในจินตนาการ","想像の雲海"],
    steps:["The stone steps","湖边石阶","Les marches de pierre","Los escalones de piedra","ขั้นบันไดหินริมน้ำ","湖畔の石段"],
    lamplake:["A lake of lamps","一湖灯火","Un lac de lumières","Un lago de luces","ทะเลสาบแห่งโคมไฟ","湖のともしび"],
    nightlake:["An imagined lake at night","想象中的夜湖","Un lac imaginaire, la nuit","Un lago imaginario de noche","ทะเลสาบยามค่ำคืนในจินตนาการ","想像の夜の湖"],
    room:["An imagined room","想象中的房间","Une pièce imaginée","Una habitación imaginada","ห้องในจินตนาการ","想像の部屋"],
    hall:["An imagined hall","想象中的殿堂","Une salle imaginée","Una sala imaginada","วิหารในจินตนาการ","想像のお堂"],
    fish:["Kohaku koi","红白锦鲤","Carpe koï Kohaku","Koi Kohaku","ปลาคาร์ปโคฮากุ","紅白の錦鯉"],
    invite:["Meet a Kohaku koi in the shallows. Let it swim free, then see the lake through its eyes.","在浅水边与一尾红白锦鲤相遇。送它游远，再随它潜入湖底。","Rencontrez une carpe koï, puis explorez le lac à travers ses yeux.","Conoce a un koi y contempla el lago a través de sus ojos.","พบปลาคาร์ปแล้วมองทะเลสาบผ่านดวงตาของมัน","浅瀬で紅白の錦鯉に出会い、その目で湖を眺めます。"],
    arrive:["Visit East Lake","走近东湖","Visiter le lac de l’Est","Visitar el Lago del Este","เยือนทะเลสาบตะวันออก","東湖を訪ねる"],
    virtual:["Virtual release","虚拟放流","Remise à l’eau virtuelle","Liberación virtual","ปล่อยปลาเสมือนจริง","バーチャル放流"],
    album:["My visits","我的足迹","Mes visites","Mis visitas","การเยือนของฉัน","訪れた記録"],
    none:["No visits kept yet. The map is a good place to start.","还没有留下足迹。去地图看看吧。","Aucune visite gardée. Commencez par la carte.","Aún no hay visitas. Empieza por el mapa.","ยังไม่มีการเยือน เริ่มจากแผนที่ได้เลย","まだ記録はありません。地図から始めましょう。"],
    privacy:["Only in this browser. Visible to others who use it.","仅保存在此浏览器。共用浏览器的人也可见。","Visible par toute personne utilisant ce navigateur uniquement.","Solo en este navegador. Quienes lo usan pueden verlo.","บันทึกในเบราว์เซอร์นี้เท่านั้น ผู้ใช้ร่วมกันมองเห็นได้","このブラウザだけに保存。共用する人にも見えます。"],
    shared:["In this browser and in your account. Visible to others who use this browser.","保存在此浏览器和你的账号里。共用浏览器的人也可见。","Dans ce navigateur et dans votre compte. Visible par toute personne utilisant ce navigateur.","En este navegador y en tu cuenta. Quienes usan este navegador pueden verlo.","อยู่ในเบราว์เซอร์นี้และในบัญชีของคุณ ผู้ใช้เบราว์เซอร์ร่วมกันมองเห็นได้","このブラウザとアカウントに保存。ブラウザを共用する人にも見えます。"],
    save:["Save here","保存在本机","Garder ici","Guardar aquí","เก็บไว้ที่นี่","ここに保存"],
    saved:["Saved in this browser","已保存在此浏览器","Enregistré ici","Guardado aquí","บันทึกแล้ว","保存しました"],
    failed:["This browser could not save changes. Try again or make a card.","此浏览器未能保存更改。请重试，或制作心意卡。","Enregistrement impossible. Réessayez ou créez une carte.","No se pudo guardar. Reintenta o crea una tarjeta.","บันทึกไม่ได้ ลองอีกครั้งหรือสร้างการ์ด","保存できません。再試行するかカードを作ってください。"],
    card:["Make a card","制作心意卡","Créer une carte","Crear tarjeta","สร้างการ์ด","カードを作る"],
    remove:["Remove","移除","Retirer","Quitar","ลบ","削除"],
    back:["Revisit","重访","Revenir","Volver","ไปอีกครั้ง","再訪する"],
    east:["East Lake","东湖","Lac de l’Est","Lago del Este","ทะเลสาบตะวันออก","東湖"]
  };
  // How each kind of visit is named: its place, what was done there, and that it is virtual.
  const named = {"old-ferry":["river","ferry","ferryNote"],"release-fish":["east","fish","virtual"],"morning-lotus":["east","lotus","place"],"plant-maple":["hill","maple","planting"],"sit-awhile":["temple","sit","hall"],"wooden-fish":["rain","muyu","room"],"incense":["night","incense","room"],"breath":["bay","breath","sea"],"pebbles":["creek","pebbles","stream"],"wheel":["pavilion","wheel","mountain"],"lantern":["landing","lantern","lake"],"five-lamps":["street","lamps","lane"],"clear-water":["east","clear","cove"],"path-in-bloom":["east","bloom","path"],"winter-birds":["east","birds","snow"],"anonymous-blessing":["temple","bells","eaves"],"listen-to-water":["east","listen","mist"],"send-a-blessing":["tower","letter","clouds"],"practise-together":["steps","lamplake","nightlake"]};
  const locale = () => normalizeLocale(state.language);
  const text = name => copy[name][["en","zh-Hans","fr","es","th","ja"].indexOf(locale())] || copy[name][0];
  const panel = byId("lakeKeepsake");
  const keep = byId("keepVisit");
  const list = byId("visits");
  // One row of the album: a visit of a kind this page knows, and nothing else in it.
  const known = row => row?.version === 1 &&
    ((row.place === "lake" && row.activity === "release-fish" && row.fish === "kohaku" && Object.keys(row).length === 5) ||
     (row.place === "lake" && ["morning-lotus", "clear-water", "path-in-bloom", "winter-birds", "listen-to-water"].includes(row.activity) && Object.keys(row).length === 4) ||
     (row.place === "hill" && row.activity === "plant-maple" && Object.keys(row).length === 5 &&
      Array.isArray(row.spot) && row.spot.length === 2 && row.spot.every(n => Number.isFinite(n) && Math.abs(n) <= 1)) ||
     (row.place === "temple" && row.activity === "anonymous-blessing" && Object.keys(row).length === 4) ||
     (row.place === "temple" && row.activity === "sit-awhile" && Object.keys(row).length === 5 &&
      Number.isInteger(row.seat) && row.seat >= 0 && row.seat <= 4) ||
     (row.place === "quiet" && row.activity === "wooden-fish" && Object.keys(row).length === 5 &&
      Number.isInteger(row.fish) && row.fish >= 0 && row.fish <= 2) ||
     (row.place === "quiet" && row.activity === "incense" && Object.keys(row).length === 5 &&
      Number.isInteger(row.incense) && row.incense >= 0 && row.incense <= 2) ||
     (row.place === "quiet" && ["breath", "pebbles", "wheel", "lantern"].includes(row.activity) && Object.keys(row).length === 4) ||
     (row.place === "street" && row.activity === "five-lamps" && Object.keys(row).length === 4) ||
     (row.place === "river" && row.activity === "old-ferry" && Object.keys(row).length === 4) ||
     (row.place === "cloud-tower" && row.activity === "send-a-blessing" && Object.keys(row).length === 4) ||
     (row.place === "lake-of-lamps" && row.activity === "practise-together" && Object.keys(row).length === 4)) &&
    typeof row.date === "string" && /^\d{4}-\d\d-\d\d$/.test(row.date) &&
    new Date(row.date).toISOString().startsWith(row.date);
  function read() {
    const rows = JSON.parse(localStorage.getItem(key) ?? "[]");
    // Never overwrite a newer or damaged schema with a partial read.
    if (!Array.isArray(rows) || !rows.every(known)) throw new Error("Unknown album format");
    return rows;
  }
  function put(rows) {
    if (rows.length) localStorage.setItem(key,JSON.stringify(rows));
    else localStorage.removeItem(key);
  }
  function card(visit, source) {
    const lang = locale();
    import("./postcard.mjs").then(({openCard}) => {
      if (source.getClientRects().length && !document.querySelector("#postcard")) {
        const [place,,note] = named[visit?.activity] || named["release-fish"];
        openCard(lang, visit ? text(place)+" · "+text(note) : "", visit?.activity);
      }
    }).catch(() => {
      const message = source.id === "storyGreeting" ? "storySource" :
        source.closest("#lakeAlbum") ? "albumStatus" : visit ? "keepResult" : "wishReply";
      byId(message).textContent = text("failed");
    });
  }
  byId("wishCard").onclick = () => visitor.record({view:"wishes",page:"card"});
  byId("storyGreeting").onclick = e => card(false,e.currentTarget);
  byId("makeCard").onclick = e => card(true,e.currentTarget);
  function offer() {
    const now = new Date();
    const date = [now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,"0")).join("-");
    const visit = { place:"lake", activity:"release-fish", fish:"kohaku", version:1, date };
    panel.hidden = false;
    byId("makeCard").textContent = text("card");
    byId("keepResult").textContent = text("privacy");
    function saved(done) {
      keep.disabled = done;
      keep.textContent = text(done ? "saved" : "save");
    }
    try { saved(read().some(row=>row.activity===visit.activity && row.date===date)); } catch { saved(false); }
    keep.onclick = () => {
      try {
        const rows = read();
        if (!rows.some(row=>row.activity===visit.activity && row.date===date)) localStorage.setItem(key, JSON.stringify([visit,...rows]));
        saved(true);
        byId("keepResult").textContent = text("saved");
      } catch { byId("keepResult").textContent = text("failed"); }
    };
  }
  function addressOf(activity) {
    const from = "/app/?view=profile";
    const to = {"morning-lotus":lotusAddress,"plant-maple":plantingAddress,"sit-awhile":cushionAddress,"wooden-fish":woodfishAddress,"incense":incenseAddress,"breath":breathAddress,"pebbles":pebblesAddress,"wheel":wheelAddress,"lantern":lanternAddress,"old-ferry":ferryAddress,"five-lamps":streetAddress,"clear-water":shoreAddress,"path-in-bloom":blossomAddress,"winter-birds":birdsAddress,"anonymous-blessing":bellsAddress,"listen-to-water":listenAddress,"send-a-blessing":letterAddress,"practise-together":togetherAddress}[activity];
    return to ? to(from) : koiReleaseAddress("lake", from);
  }
  function revisit(activity = "release-fish") {
    const address = addressOf(activity);
    if (address) return location.assign(address);
    navigateTo("map");
    showWaters(true);
    waterMap.visit("places");
    byId("spotActionBtn").click();
  }
  function render() {
    byId("wishCard").textContent = text("card");
    byId("albumTitle").textContent = text("album");
    byId("albumPrivacy").textContent = text(globalThis.foobowAccount?.signedIn ? "shared" : "privacy");
    const status = byId("albumStatus");
    status.textContent = "";
    list.replaceChildren();
    const button = (label,action,style="keep-text") => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = style;
      b.textContent = text(label);
      b.onclick = action;
      return b;
    };
    try {
      const rows = read();
      const format = new Intl.DateTimeFormat(locale(),{dateStyle:"long", timeZone:"UTC"});
      for (const entry of rows) {
        const {date,activity} = entry;
        const [place,name,note] = named[activity];
        const row = document.createElement("div");
        const label = document.createElement("div");
        const title = document.createElement("h3");
        const when = document.createElement("time");
        const acts = document.createElement("div");
        title.textContent = text(place)+" · "+text(name);
        when.dateTime = date;
        when.textContent = format.format(new Date(date))+" · "+text(note);
        label.append(title,when);
        // Only the newest visit, the one in the picture, has the strong button.
        const visit = button("back",()=>revisit(activity),list.childElementCount ? "keep-text" : "keep-press");
        visit.hidden = activity !== "release-fish" && !addressOf(activity);
        visit.dataset.revisit = "";
        const forget = button("remove",()=>{
          try {
            put(read().filter(item=>item.activity!==activity || item.date!==date));
            globalThis.foobowAccount?.changed();
            render();
            list.querySelector("button")?.focus();
          } catch { status.textContent = text("failed"); }
        });
        forget.dataset.forget = "";
        acts.className = "keep-acts";
        acts.append(visit,button("card",e=>card(entry,e.currentTarget)),forget);
        row.append(label,acts);
        list.append(row);
      }
    } catch { status.textContent = text("failed"); }
    if (!list.childElementCount) {
      const none = document.createElement("p");
      none.textContent = text("none");
      if (!status.textContent) list.append(none);
      list.append(button("arrive",()=>{
        navigateTo("map");
        showWaters(true);
        waterMap.visit("places");
        byId("spotActionBtn").focus();
      },"keep-press"));
    }
  }
  return {render,offer,text,rows:read,put,known,end() { panel.hidden = true; keep.onclick = null; }};
})();
