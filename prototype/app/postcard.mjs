// The only inputs are a supported locale, a reviewed public label and freshly typed text.
const words = {
  en:["A wish for you","New message","Up to 80 characters. Leave out personal details.","Download PNG","Close","May today be gentle.","Shorten your message or remove contact details.","Image unavailable. Select the text to copy it."],
  "zh-Hans":["一张心意卡","写一句新的祝福","最多 80 字。请勿填写个人信息。","保存图片","关闭","愿你今日安好。","请缩短祝福或去掉联系方式。","图片暂不可用，请选中文字复制。"],
  fr:["Un vœu pour toi","Nouveau message","80 caractères. Sans informations personnelles.","Télécharger","Fermer","Que ta journée soit douce.","Raccourcissez le message ou retirez les coordonnées.","Image indisponible. Copiez le texte."],
  es:["Un deseo para ti","Nuevo mensaje","Hasta 80 caracteres. Evita datos personales.","Descargar","Cerrar","Que tengas un día tranquilo.","Acorta el mensaje o quita datos de contacto.","Imagen no disponible. Copia el texto."],
  ja:["願いを込めて","新しいメッセージ","80文字以内。個人情報は入れないでください。","画像を保存","閉じる","今日も穏やかに。","短くするか連絡先を削除してください。","画像を保存できません。文をコピーしてください。"],
  th:["คำอวยพรถึงคุณ","ข้อความใหม่","ไม่เกิน 80 ตัวอักษร งดข้อมูลส่วนตัว","ดาวน์โหลด","ปิด","ขอให้วันนี้ราบรื่น","ลดข้อความหรือลบข้อมูลติดต่อ","ใช้รูปไม่ได้ โปรดคัดลอกข้อความ"]
};

// A visit that has a picture of its own carries it on its card. The koi keeps the drawn lake below.
// If a picture cannot be used, the card shows the same landscape without a koi.
const pictures = {"paper-crane":"../play/crane/assets/still-fly.webp","mended-kite":"../play/kite/assets/still-fly.webp","pot-of-tea":"../play/tea/assets/still-rest.webp","old-ferry":"../play/ferry/assets/still-rest.webp","anonymous-blessing":"../play/bells/assets/still-rest.webp","winter-birds":"../play/birds/assets/still-rest.webp","send-a-blessing":"../play/letter/assets/still-ready.webp","listen-to-water":"../play/listen/assets/still-rest.webp","path-in-bloom":"../play/blossom/assets/still-rest.webp","clear-water":"../play/shore/assets/still-rest.webp","five-lamps":"../play/street/assets/still-rest.webp","lantern":"../play/lantern/assets/still-shore.webp","wheel":"../play/wheel/assets/still-shore.webp","pebbles":"../play/pebbles/assets/still-shore.webp","breath":"../play/breath/assets/still-rest.webp","incense":"../play/incense/assets/still-rest.webp","wooden-fish":"../play/woodfish/assets/still-rest.webp","sit-awhile":"../play/cushion/assets/still-rest.webp","plant-maple":"../play/planting/assets/still-rest.webp","morning-lotus":"../play/morning-lotus/assets/still-shore.webp"};
const PLATE = {x:64,y:64,w:952,h:744};
function plate(c, label, picture) {
  const {x,y,w,h} = PLATE, scale = Math.max(w/picture.naturalWidth,h/picture.naturalHeight), sw = w/scale, sh = h/scale;
  c.fillStyle="#fbf4e4"; c.fillRect(0,0,1080,1350);
  c.drawImage(picture,(picture.naturalWidth-sw)*.47,(picture.naturalHeight-sh)/2,sw,sh,x,y,w,h);
  c.strokeStyle="#c9a86a"; c.lineWidth=2; c.strokeRect(x-14,y-14,w+28,h+28);
  c.fillStyle="#8a6a3c"; c.font="32px serif"; c.textAlign="center";
  c.fillText(label+"   /   Foobow",540,1268,940);
}

function landscape(c, label, fish) {
  const sky = c.createLinearGradient(0,0,0,1350);
  for (const [at,color] of [[0,"#f8f1db"],[.55,"#f5d5ae"],[.71,"#b6ccbd"],[1,"#245454"]]) sky.addColorStop(at,color);
  c.fillStyle=sky;
  c.fillRect(0,0,1080,1350);
  c.fillStyle="#d66646";
  c.beginPath(); c.arc(709,676,74,0,2*Math.PI); c.fill();
  ["#d5bda1","#a9aca0","#79948a","#3f6a62","#194b45"].forEach((color,i)=>{
    const base=740+43*i;
    c.beginPath(); c.moveTo(0,base);
    for(let x=0;x<=1080;x+=3) {
      const bank=(i%2 ? x : 1080-x)/1080;
      const h=bank**2*(172+79*Math.sin(x*.013+i*9)+18*Math.cos(x*.038)+6*Math.sin(x*.13+2*i));
      c.lineTo(x,base-h);
    }
    c.lineTo(1080,base); c.fillStyle=color; c.fill();
  });
  c.fillStyle="#fff6da8c";
  for(let i=0;i<145;i++){
    const x=(i*371)%1080,y=940+(i*71)%370;
    c.fillRect(x,y,10+25*Math.sin(i)**2,1.6);
    c.fillRect(700+Math.sin(i*7)*i*.8,y,9+17*Math.cos(i)**2,1.8);
  }
  if (fish) {
    c.save(); c.translate(310,1090); c.rotate(-.52);
    c.strokeStyle="#ffffedaa"; c.lineWidth=3;
    for(const r of [94,116]) {c.beginPath(); c.ellipse(25,5,r,r*.58,.52,0,Math.PI*2); c.stroke();}
    c.beginPath(); c.moveTo(-82,0); c.bezierCurveTo(-5,-12,42,-55,83,-5);
    c.bezierCurveTo(64,31,16,21,-82,0); c.lineTo(-119,20); c.lineTo(-114,-16);
    c.fillStyle="#fff6dd"; c.fill();
    c.fillStyle="#c85232";
    for(const [x,y,r] of [[55,-5,15],[8,0,12],[-29,3,7]]) {c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();}
    c.restore();
  }
  c.fillStyle="#fffbeb"; c.font="32px serif"; c.textAlign="center";
  c.fillText(label ? label+"   /   Foobow" : "福报    Foobow",540,1268,940);
}

export function openCard(locale,label,activity) {
  const [title,prompt,hint,download,close,initial,warning,failure]=words[locale]||words.en;
  const dialog=document.createElement("dialog");
  dialog.id="postcard";
  dialog.setAttribute("aria-labelledby","cardTitle");
  dialog.innerHTML='<canvas width="1080" height="1350" role="img"></canvas><form method="dialog"><h2 id="cardTitle"></h2><label for="cardCaption"></label><input id="cardCaption" autocomplete="off" aria-describedby="cardHelp" autofocus><small id="cardHelp"></small><output role="status"></output><button type="button" id="saveCard"></button><button id="closeCard"></button></form>';
  const canvas=dialog.querySelector("canvas"),c=canvas.getContext("2d");
  const input=dialog.querySelector("input"),save=dialog.querySelector("#saveCard");
  const status=dialog.querySelector("output");
  const splitter=typeof Intl.Segmenter==="function" ? new Intl.Segmenter(locale) : null;
  dialog.querySelector("h2").textContent=title;
  dialog.querySelector("label").textContent=prompt;
  dialog.querySelector("small").textContent=hint;
  input.placeholder=initial;
  save.textContent=download;
  dialog.querySelector("#closeCard").textContent=close;
  // A picture opened from a file would stop the card from being saved, so it is not used there.
  let picture=null,waiting=!!pictures[activity] && location.protocol!=="file:";
  if (waiting) {
    const img=new Image();
    img.onload=()=>{picture=img;waiting=false;if(dialog.open)draw();};
    img.onerror=()=>{waiting=false;if(dialog.open)draw();};
    img.src=new URL(pictures[activity],import.meta.url).href;
  }
  function draw() {
    if (!c) { status.textContent=failure; save.disabled=true; return; }
    if (waiting) { c.fillStyle="#fbf4e4"; c.fillRect(0,0,1080,1350); save.disabled=true; return; }
    if (picture) plate(c,label,picture); else landscape(c,label,label && !pictures[activity]);
    const message=input.value.trim()||initial;
    const glyphs=splitter ? Array.from(splitter.segment(message),s=>s.segment) : Array.from(message);
    const lines=[""];
    c.font=(glyphs.length<=22 ? 68 : 47)+"px serif";
    c.fillStyle=picture ? "#4a2a1c" : "#204d45"; c.textAlign="center";
    for(const ch of glyphs.slice(0,80)){
      if(c.measureText(lines.at(-1)+ch).width>880) lines.push("");
      lines[lines.length-1]+=ch;
    }
    save.disabled=glyphs.length>80 || lines.length>5 || /@|https?:|(?:\d[\s()+.-]*){7,}/i.test(message);
    status.textContent=save.disabled ? warning : "";
    canvas.setAttribute("aria-label",save.disabled ? title : label+" "+message);
    if(!save.disabled) lines.forEach((line,i)=>c.fillText(line,540,(picture ? 1040 : 324)+86*(i-(lines.length-1)/2),880));
  }
  save.onclick=()=>{
    draw();
    if(save.disabled)return;
    canvas.toBlob(blob=>{
      if(!dialog.open)return;
      if(!blob){status.textContent=failure;return;}
      const a=document.createElement("a");
      a.download="Foobow.png";
      a.href=URL.createObjectURL(blob);
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    },"image/png");
  };
  dialog.querySelector("form").onsubmit=e=>{if(!e.submitter)e.preventDefault();};
  input.oninput=draw;
  dialog.addEventListener("close",()=>{input.value="";dialog.remove();},{once:true});
  document.body.append(dialog);
  draw();
  dialog.showModal();
}
