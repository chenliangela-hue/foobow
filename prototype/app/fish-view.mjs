// One modal per visit. A still illustration is available immediately, including
// when graphics are unavailable. Dismissing the dialog never records a deed.
export function fishView(stage, t, signal) {
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'dive';
  button.textContent = t('Swim as a koi', '进入锦鲤视角', 'Nager en carpe koï', 'Nadar como un koi', 'ว่ายแบบปลาคาร์ป', '鯉の目で泳ぐ');
  stage.parentElement.append(button);
  signal.addEventListener('abort', () => button.remove(), {once:true});
  button.onclick = async () => {
    const dialog = document.createElement('dialog');
    dialog.id = 'swim';
    dialog.setAttribute('aria-labelledby','swimPlace');
    dialog.innerHTML = '<header><button id="surface" autofocus></button><button id="swimMute" hidden></button><button id="swimPause" hidden></button></header><footer><strong id="swimPlace"></strong><small>Cyprinus rubrofuscus</small><p role="status"></p></footer>';
    const surface = dialog.querySelector('#surface');
    const pause = dialog.querySelector('#swimPause');
    const mute = dialog.querySelector('#swimMute');
    mute.textContent = t('Mute music','静音','Couper le son','Silenciar','ปิดเสียง','消音');
    mute.onclick = () => {
      document.dispatchEvent(new Event('stop-lake-song'));
      surface.focus();
    };
    const help = dialog.querySelector('p');
    const place = document.querySelector('#deedPlace')?.textContent || t('Lake','湖泊');
    dialog.querySelector('#swimPlace').textContent = place + t(' · Koi view',' · 锦鲤视角',' · Vue koï',' · Vista koi',' · มุมมองปลาคาร์ป',' · 鯉の視点');
    surface.textContent = t('← Surface','← 返回水面','← Surface','← Superficie','← ผิวน้ำ','← 水面へ');
    help.textContent = t('Entering the water…','正在潜入水下…','Immersion…','Entrando al agua…','กำลังลงน้ำ…','水中へ…');
    const life = new AbortController();
    const graphics = new AbortController();
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const canvas = document.createElement('canvas');
    const events = {signal:graphics.signal};
    const stop = () => {
      if(life.signal.aborted) return;
      life.abort();
      graphics.abort();
      dialog.close();
      dialog.remove();
      document.dispatchEvent(new Event("surface"));
    };
    surface.onclick = stop;
    dialog.addEventListener('close',stop,{once:true});
    signal.addEventListener('abort',stop,{signal:life.signal});
    document.body.append(dialog);
    dialog.showModal();
    document.dispatchEvent(new Event('submerge'));
    function still() {
      graphics.abort();
      canvas.remove();
      if (document.activeElement === pause) surface.focus();
      pause.hidden = true;
      help.textContent = t('Still underwater illustration · Return when ready','静态水下插画 · 随时可以返回','Illustration fixe · Remontez à votre rythme','Imagen fija · Vuelve cuando quieras','ภาพใต้น้ำนิ่ง · กลับเมื่อพร้อม','静かな水中画 · いつでも戻れます');
    }
    if (motion.matches) return still();
    motion.addEventListener('change', still, events);
    try {
      const background = new Image();
      background.src = new URL('../assets/lake/underwater.webp',import.meta.url).href;
      const [{swim}] = await Promise.all([import('./swim.mjs'),background.decode()]);
      if (graphics.signal.aborted) return;
      dialog.prepend(canvas);
      const view = swim(canvas,background,graphics.signal,still);
      let paused=false, drag;
      pause.hidden=false;
      function render() {
        pause.textContent = paused ? t('Resume','继续','Reprendre','Continuar','เล่นต่อ','再開') : t('Pause','暂停','Pause','Pausa','หยุด','一時停止');
        help.textContent = paused ? t('Paused','已暂停','En pause','En pausa','หยุดชั่วคราว','一時停止中') :
          t('Drag or use arrow keys to look around · Illustration','拖动或用方向键环顾 · 艺术化场景','Faites glisser ou utilisez les flèches · Illustration','Arrastra o usa las flechas · Ilustración','ลากหรือใช้ปุ่มลูกศรเพื่อมองรอบ ๆ · ภาพประกอบ','ドラッグか矢印キーで見渡す · イメージ');
      }
      render();
      pause.onclick = () => {
        paused = !paused;
        view.pause(paused);
        render();
      };
      dialog.addEventListener('keydown', event => {
        const direction = {ArrowLeft:[.09,0],ArrowRight:[-.09,0],ArrowUp:[0,.06],ArrowDown:[0,-.06]}[event.key];
        if (!direction) return;
        event.preventDefault();
        view.turn(...direction);
      },events);
      canvas.addEventListener('pointerdown', e => {
        if(!e.isPrimary || e.button!==0) return;
        drag=e;
        canvas.setPointerCapture(e.pointerId);
      },events);
      canvas.addEventListener('pointermove', e => {
        if(drag?.pointerId!==e.pointerId) return;
        view.turn((e.clientX-drag.clientX)/canvas.clientWidth,(drag.clientY-e.clientY)/canvas.clientHeight);
        drag=e;
      },events);
      canvas.addEventListener('lostpointercapture',()=>{drag=null;},events);
    } catch { still(); }
  };
}
