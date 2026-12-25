import { fishView } from "./fish-view.mjs";

// A single guest encounter. The shore and its static alternative share these two gestures.
export function eastLake({stage,t,signal,update,reduced}) {
  stage.innerHTML = `<div class="inlet"></div><div class="shoal">
    <svg class="paper-koi" viewBox="0 0 280 120" fill="#fff4dc">
      <path d="M66 64Q31 72 4 39L9 62 2 80Q34 94 66 64M166 52Q134 8 190 11L225 56M156 80Q119 116 176 109L213 79" opacity=".85"/>
      <path d="M47 66C99 39 220 2 267 56Q276 76 235 83Q156 99 47 66"/>
      <path fill="#d54b2d" d="M201 30Q243 28 259 50L227 69Q206 63 201 30M139 41Q156 30 177 40L161 73 136 77 124 61ZM72 61 96 52Q105 60 91 72L72 69"/>
      <circle cx="244" cy="40" r="5" fill="#202929"/><circle cx="244" cy="74" r="5" fill="#202929"/>
    </svg>
    <i class="water-ring"></i>
  </div>`;
  const ring=stage.querySelector(".water-ring");
  const controller=new AbortController();
  signal.addEventListener("abort",()=>controller.abort(),{once:true});
  let view, count=0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const fallback=()=>controller.abort();
  if (!reduced()) {
    motion.addEventListener("change",fallback,{signal:controller.signal});
    import("./shore.mjs").then(({shore})=>{
      if (!controller.signal.aborted && count===0) view=shore(stage,controller.signal,fallback);
    }).catch(fallback);
  }
  update({total:2, count, action:t("Call the koi","唤它靠近","Attirer la carpe","Llamar al koi","เรียกปลาคาร์ป","鯉を呼ぶ"),
    hint:t("Touch the water. Watch it come closer.","轻点水面，等它游近。","Effleurez l’eau pour la faire venir.","Toca el agua para que se acerque.","แตะผิวน้ำแล้วรอปลาเข้ามาใกล้","水面に触れ、鯉が近づくのを待ちます。")});
  function touch({x,y}) {
    if (count>=2) return;
    count++;
    const u=Math.max(.22, Math.min(.78,x/360));
    const v=Math.max(.64, Math.min(.8,y/330));
    ring.style.left = u*100+"%";
    ring.style.top = v*100+"%";
    if (!reduced() && ring.animate) ring.animate([
      { transform:"translate(-50%,-50%) scale(.12,.05)", opacity:.9 },
      { transform:"translate(-50%,-50%) scale(1,.46)", opacity:0 }
    ], { duration:1700, easing:"ease-out" });
    stage.style.setProperty("--fish-x",count===1 ? u*100+"%" : "76%");
    stage.style.setProperty("--fish-y",count===1 ? v*100+"%" : "60%");
    view?.gesture(count,u,v);
    if (count===1) {
      update({count,action:t("Release the koi","送它远游","Libérer la carpe","Soltar al koi","ปล่อยปลาคาร์ป","鯉を放す"),
        hint:t("When you’re ready, let it go.","等你准备好，再送它出发。","Laissez-la partir à votre rythme.","Cuando quieras, déjalo ir.","เมื่อพร้อมแล้วจึงปล่อยไป","心が決まったら、見送りましょう。")});
      return;
    }
    stage.dispatchEvent(new CustomEvent("koi-release",{bubbles:true}));
    const actionFocused = document.activeElement?.matches("[data-deed-action]");
    fishView(stage,t,signal);
    if (actionFocused) stage.parentElement.querySelector("#dive").focus();
    update({count,hint:t("Stay on shore or slip beneath the surface.","留在岸边，或随它潜入水下。","Restez sur la rive ou plongez.","Quédate en la orilla o sumérgete.","อยู่บนฝั่งหรือดำลงใต้น้ำ","岸辺に残るか、水の中へ。")});
  }
  return { activate:()=>touch({x:156,y:226}), up:touch };
}
