const renderLandscape = (() => {
  const copy = {
    "zh-Hans":["山水","更换频率","每月","每周","固定","时节","春 · 花信","夏 · 清荷","秋 · 暮山","冬 · 晨雾","外观","跟随系统","浅色","深色","取消","应用"],
    en:["Landscape","Change scene","Monthly","Weekly","Fixed","Season","Spring bloom","Summer lotus","Autumn hills","Winter mist","Appearance","System","Light","Dark","Cancel","Apply"],
    fr:["Paysage","Rythme","Mensuel","Hebdomadaire","Fixe","Saison","Printemps fleuri","Lotus d’été","Collines d’automne","Brume d’hiver","Apparence","Système","Clair","Sombre","Annuler","Appliquer"],
    es:["Paisaje","Frecuencia","Mensual","Semanal","Fijo","Estación","Flores de primavera","Loto de verano","Colinas de otoño","Niebla de invierno","Aspecto","Sistema","Claro","Oscuro","Cancelar","Aplicar"],
    ja:["風景","切り替え","毎月","毎週","固定","季節","春の花","夏の蓮","秋の山","冬の霧","外観","端末に合わせる","ライト","ダーク","取消","適用"],
    th:["ทิวทัศน์","เปลี่ยนภาพ","รายเดือน","รายสัปดาห์","คงที่","ฤดู","ดอกไม้ผลิ","บัวฤดูร้อน","เขาฤดูใบไม้ร่วง","หมอกฤดูหนาว","ลักษณะ","ตามระบบ","สว่าง","มืด","ยกเลิก","ใช้"]
  };
  const byId = id => document.getElementById(id);
  const button = byId("landscapeButton");
  const dialog = byId("landscapes");
  const cadence = byId("cadence"), season = byId("season"), mode = byId("appearance");
  const {choice,seasons,resolve,save,system} = lakeAppearance;
  const main = document.querySelector(".hero .lake");
  const preview = byId("landscapePreview");
  let labels;
  function paint(img, attributes, settings) {
    attributes.dataset.season = settings.season;
    attributes.dataset.light = settings.light;
    const src = "assets/lake/" + settings.art + ".webp";
    if (img.getAttribute("src") !== src) img.src = src;
  }
  for (const img of [main,preview]) img.onerror = () => {
    if (!img.src.endsWith("/arrival.webp")) img.src = "assets/lake/arrival.webp";
  };
  function display() {
    const scene = resolve();
    paint(main, document.documentElement, scene);
    button.querySelector("span").textContent = labels[6+seasons.indexOf(scene.season)];
    button.setAttribute("aria-label",labels[0]+" · "+button.textContent.trim());
  }
  const draft = () => ({cadence:cadence.value,season:season.value,mode:mode.value});
  function refresh() {
    const scene = resolve(draft());
    season.disabled = cadence.value !== "fixed";
    if (season.disabled) season.value = scene.season;
    paint(preview, dialog, scene);
  }
  button.onclick = () => {
    cadence.value = choice.cadence;
    season.value = choice.season;
    mode.value = choice.mode;
    refresh();
    dialog.showModal();
  };
  dialog.onchange = refresh;
  dialog.querySelector("form").onsubmit = () => { save(draft()); display(); };
  byId("cancelLandscape").onclick = () => dialog.close();
  system.addEventListener("change", () => { display(); if (dialog.open) refresh(); });
  return locale => {
    labels = copy[locale] || copy.en;
    byId("landscapeTitle").textContent = labels[0];
    byId("cancelLandscape").textContent = labels[14];
    byId("applyLandscape").textContent = labels[15];
    for (const [menu,start,keys] of [[cadence,1,["monthly","weekly","fixed"]],[season,5,seasons],[mode,10,["system","light","dark"]]]) {
      menu.previousElementSibling.textContent = labels[start];
      menu.replaceChildren(...keys.map((k,i)=>new Option(labels[start+i+1], k)));
    }
    display();
  };
})();
