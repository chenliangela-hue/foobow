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
  const collection = byId("collection");
  const {choice,seasons,resolve,save,system,paint} = lakeAppearance;
  const main = document.querySelector(".hero .lake");
  const preview = byId("landscapePreview");
  let labels;
  function display() {
    const scene = resolve();
    paint(main, document.documentElement, scene);
    follow(scene);
    button.querySelector("span").textContent = labels[6+seasons.indexOf(scene.season)];
    button.setAttribute("aria-label",labels[0]+" · "+button.textContent.trim());
  }
  // Once the page is quiet the painting starts to move: water, mist, and one small thing of the season.
  // Whoever asked for stillness or saves data keeps the painting as it is, and so does a device without graphics.
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let shore, making, wanted, ready = false;
  function follow(scene) {
    wanted = scene;
    if (!ready || still.matches || navigator.connection?.saveData || scene.collection !== "year-v1") { shore?.leave(); shore = undefined; return; }
    import("./assets/lake/shore.mjs").then(async ({createShore}) => {
      const src = main.src, picture = new Image();
      picture.src = src;
      await picture.decode();
      const plate = await createImageBitmap(picture);
      if (!shore || shore.gone) { making ??= createShore(main).finally(() => { making = undefined; }); shore = await making; }
      if (wanted !== scene || main.src !== src) return;
      if (still.matches) { shore?.leave(); shore = undefined; return; }
      shore?.show(plate, {season:scene.season, night:scene.light === "dark"});
    }).catch(() => { /* The painting alone is complete. */ });
  }
  if (location.protocol !== "file:") addEventListener("load", () => (window.requestIdleCallback ?? setTimeout)(() => { ready = true; follow(resolve()); }));
  still.addEventListener("change", () => follow(resolve()));
  const soundtrack = byId("soundtrack");
  const draft = () => ({cadence:cadence.value,season:season.value,mode:mode.value,collection:collection.value,score:soundtrack.value});
  function refresh() {
    const scene = resolve(draft());
    season.disabled = cadence.value !== "fixed";
    if (season.disabled) season.value = scene.season;
    paint(preview, dialog, scene);
  }
  button.onclick = () => {
    collection.value = choice.collection;
    soundtrack.value = choice.score;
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
    lakeAppearance.options(collection, locale);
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
