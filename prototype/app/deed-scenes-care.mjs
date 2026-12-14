const svg = (label, contents) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 330" role="img" aria-label="${label}">${contents}</svg>`;

const shelter = `
<defs>
 <linearGradient id="care-wall" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#243c38"/><stop offset="1" stop-color="#40564c"/></linearGradient>
 <linearGradient id="care-floor" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#554132"/><stop offset="1" stop-color="#2f2628"/></linearGradient>
 <linearGradient id="care-cloth" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#ad7560"/><stop offset="1" stop-color="#744139"/></linearGradient>
 <linearGradient id="care-window" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#deac79"/><stop offset="1" stop-color="#7c9f8a"/></linearGradient>
 <linearGradient id="care-bowl" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#c1a985"/><stop offset="1" stop-color="#755247"/></linearGradient>
 <pattern id="care-weave" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1h5M1 0v5" stroke="#f4c790" stroke-opacity=".19" stroke-width=".7"/></pattern>
</defs>
<path fill="url(#care-wall)" d="M0 0h360v218H0z"/>
<path fill="url(#care-floor)" d="M0 213h360v117H0z"/>
<path d="M0 214h360M0 244h360M0 286h360M77 215l-60 115m128-115-25 115m103-115 23 115m35-115 63 115" fill="none" stroke="#e9c08f" stroke-opacity=".15" stroke-width="1.3"/>
<path d="M0 208h360v7H0z" fill="#8e7455"/><path d="M0 219h360" stroke="#181f1a" stroke-opacity=".66"/>
<path d="M19 209V5M99 209V5m45 204V5m47 204V5m50 204V5m54 204V5m45 204V5" stroke="#9fbc9e" stroke-opacity=".14" stroke-width="1.5"/>
<path d="M75 36h119v97H75z" fill="#0f2526" opacity=".55" transform="translate(4 7)"/>
<path d="M67 29h126v101H67z" fill="#ac8c66" stroke="#d2a77b" stroke-width="2"/>
<path d="M73 35h114v88H73z" fill="url(#care-window)"/>
<path d="M73 101l21-18 12 7 19-20 16 17 19-12 27 22v26H73z" fill="#587c72"/><path d="M73 112l25-10 18 7 25-8 18 7 28-15v30H73z" fill="#3c645e"/>
<path d="M130 35v88M73 79h114m-121 49h129" stroke="#795c46" stroke-width="4"/><path d="M76 36h109m-54 1v39m-56 4h110" stroke="#ead0a2" stroke-opacity=".65" stroke-width="1"/>
<path d="m145 132-61 84-33 86h158l57-86-77-84z" fill="#f3c778" opacity=".08"/>
<path d="M268 88v21m-32-2h65l-13 30h-39z" fill="#bc8861" stroke="#deb887" stroke-width="1.5"/>
<path d="M246 132h44M266 137v11m2-148v85" stroke="#f4d5a1" stroke-opacity=".6" fill="none"/>
<path d="m242 137-35 78h123l-38-78z" fill="#edb36b" opacity=".08"/>
<path d="M18 196h39m-33 4h28l-5 17H31z" fill="#c78b65" stroke="#d3a288" stroke-width="1.5"/>
<path d="M37 201c-2-31-4-32-15-44 14 1 19 9 19 19 1-19 9-25 18-30-1 12-9 27-17 36" fill="#729579" stroke="#9fb181" stroke-width=".7"/>
<ellipse cx="184" cy="282" rx="98" ry="23" fill="#241c22" opacity=".75"/>
<ellipse cx="172" cy="273" rx="102" ry="29" fill="#a27f58" opacity=".31"/>
<path d="M82 246q-3-14 21-20l117-3q36 9 35 32l-4 22q-13 19-78 19-76-2-86-19z" fill="#916849" stroke="#e2b58a" stroke-width="1.6"/>
<ellipse cx="170" cy="244" rx="82" ry="17" fill="#543f35"/>
<path d="M88 254q64 35 166 3m-166 5q66 34 164 3m-162 5q70 35 160 3m-156 5q65 28 153 2m-145 5q59 23 134 1" fill="none" stroke="#daba8a" stroke-opacity=".75" stroke-width="1.1"/>
<path d="m106 263 3 22m11-17 4 19m14-15 3 20m15-16 1 18m17-17v18m17-19-2 19m17-21-3 19m19-23-4 21m19-26-5 23" fill="none" stroke="#402e28" stroke-opacity=".55"/>
<g id="care-blanket" opacity="0">
 <path d="M106 230q34-12 74-7l44 7q16 4 15 17l-11 17q-57 15-96 4l-30-15z" fill="url(#care-cloth)" stroke="#d99c80" stroke-width="1.4"/>
 <path d="M106 230q34-12 74-7l44 7q16 4 15 17l-11 17q-57 15-96 4l-30-15z" fill="url(#care-weave)"/>
 <path d="M108 248q68 25 124 1m-111 10q52 14 109-1m-65-32 18 42m-6-43 18 42" fill="none" stroke="#edb788" stroke-opacity=".7" stroke-width="1.8"/>
</g>
<g id="care-cushion" opacity="0">
 <path d="M166 235q-4-12 9-19 12 0 35-1 11 3 14 16-5 8-27 9z" fill="#9ebb9c" stroke="#d8d8ae" stroke-width="1.2"/>
 <path d="M170 232q12-4 19-7m14-4 14 8" fill="none" stroke="#6c836d" stroke-width="1"/>
</g>
<g id="care-sleeper" opacity="0">
 <ellipse cx="164" cy="248" rx="53" ry="9" fill="#523a2e" opacity=".57"/>
 <path d="M192 230c-14-16-56-18-65-3-17 2-22 14-10 20 13 7 55 7 71-4z" fill="#c7966c" stroke="#f3c594" stroke-width="1.6"/>
 <path d="M125 243q20 11 39-4m-17-9q-1 11-10 12" fill="none" stroke="#8d624b" stroke-width="1.8" stroke-linecap="round"/>
 <path d="M176 232c-1-11 5-17 19-17 11 4 20 11 21 17-12 7-30 9-40 0z" fill="#e6b889"/>
 <path d="M190 218c-6-7-16-8-17 1 0 10 5 13 11 8z" fill="#8c5949"/>
 <path d="M200 227q3 3 6 0" fill="none" stroke="#5a4239" stroke-width="1.2" stroke-linecap="round"/>
 <ellipse cx="214" cy="231" rx="3.5" ry="2.2" fill="#594039"/>
 <path d="M216 206q5-4 9 0l-6 5q4 3 7-1m4-14q5-4 8 0l-6 5" fill="none" stroke="#eee1ae" stroke-width="1.1" stroke-linecap="round"/>
</g>
<g aria-hidden="true"><ellipse cx="283" cy="267" rx="25" ry="6" fill="#252d2b" opacity=".6"/><path d="M261 250l4 13q19 11 37 0l5-13" fill="url(#care-bowl)" stroke="#e2bf96" stroke-width="1.5"/><ellipse cx="284" cy="250" rx="23" ry="6" fill="#4c645b" stroke="#e1bd91" stroke-width="2"/><path d="M270 251q12 2 27-2" fill="none" stroke="#abcbbb" stroke-width="1" opacity=".8"/></g>
<g id="care-cue"><ellipse cx="160" cy="244" rx="29" ry="11" fill="none" stroke="#fff0bf" stroke-width="1.2" stroke-dasharray="2 3"/><path d="M160 234v12m-6-6h12" stroke="#fff0bf" stroke-width="1.2" stroke-linecap="round"/></g>
`;

const walk = `
<defs>
 <linearGradient id="walk-sky" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#406e70"/><stop offset="1" stop-color="#aac5a2"/></linearGradient>
 <linearGradient id="walk-grass" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#567f69"/><stop offset="1" stop-color="#203e37"/></linearGradient>
 <linearGradient id="walk-sand" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#cdb88d"/><stop offset="1" stop-color="#a7805e"/></linearGradient>
 <pattern id="walk-paper" width="13" height="9" patternUnits="userSpaceOnUse"><path d="M1 3h3m4 4h1" stroke="#eff1c4" stroke-width=".5" opacity=".18"/></pattern>
</defs>
<path d="M0 0h360v330H0z" fill="url(#walk-sky)"/>
<circle cx="262" cy="57" r="27" fill="#efdbc2" opacity=".78"/>
<path d="M0 125q49-13 76-27 35-19 65 7 37 11 61-18 37-27 73 11l85 21v211H0z" fill="#88a68a"/>
<path d="M0 139q32-30 65-29 50 2 82 23 28 7 54-8 52-20 89-8l70 29v184H0z" fill="#729b81"/>
<path d="M0 167q47-27 109-21 65 33 101 6l82-13 68 18v173H0z" fill="url(#walk-grass)"/>
<path d="M78 330C133 279 92 274 137 237c41-30 104-43 122-64 7-7 5-15-1-21 17 3 27 12 22 24-8 30-61 58-72 69-37 36-2 61-22 85z" fill="url(#walk-sand)" stroke="#d9c397" stroke-width="1.25"/>
<path d="M97 318q21-12 27-28m17-20q4-11 18-19m27-16 18-9m36-26 9-5m-99 104-9 15m46-64-6 9" fill="none" stroke="#805f54" stroke-opacity=".44" stroke-linecap="round"/>
<path d="M0 135q12 67 1 194h70q-16-60-12-111l-2-79-13-27H21z" fill="#574a3e"/>
<path d="M18 328q8-119 4-209m20 82-17-30m20 97 4-47m-30 73-18-19" stroke="#9c7e65" stroke-width="2" opacity=".6" fill="none"/>
<path d="M0 0h117q10 14 1 29 17 23-12 43-1 39-39 44-8 18-30 15Q13 132 0 151z" fill="#244a47"/>
<path d="M0 0h72q25 11 16 34 15 11 3 29-3 15-23 15Q48 102 31 96 19 119 0 113z" fill="#34605a"/>
<path d="M0 3h101M0 46q21-12 31-12 21-17 34-15m-49 68 34-30m25-20 14-2" fill="none" stroke="#81a784" stroke-opacity=".44" stroke-width="1.5"/>
<path d="M360 37q-28 3-39 25-26 6-27 24-12 22 5 35 13 11 40 8l21 25z" fill="#436f64"/>
<path d="M360 117l-25 7-9-24m9 24 2 65" fill="none" stroke="#594e42" stroke-width="5" stroke-linecap="round"/>
<path d="M0 314q36-8 65 6m166 10q38-21 83-14l46-10v24" fill="#254238"/>
<path d="m36 293-6-13m7 14 5-14m23 31-3-15m0 12 7-8m155 9-4-13m6 11 9-11m33-12-2-21m2 20 9-14m37 6 4-22m2 14 8-8" fill="none" stroke="#a7bc86" stroke-opacity=".8" stroke-linecap="round"/>
<g fill="#e8c67e"><circle cx="37" cy="285" r="2.7"/><circle cx="62" cy="297" r="2.4"/><circle cx="223" cy="295" r="2.2"/><circle cx="271" cy="271" r="2.6"/><circle cx="315" cy="256" r="2.3"/><circle cx="327" cy="267" r="2.5"/></g>
<path fill="url(#walk-paper)" d="M0 0h360v330H0z"/>
<g id="walk-tracks"></g>
<g id="walk-cue"><ellipse rx="18" ry="8" fill="none" stroke="#f8edc3" stroke-width="1.2" stroke-dasharray="2 3"/><circle cy="-1" r="2.3" fill="#f8edc3"/></g>
<g id="walk-dog" style="transform-box:view-box">
 <ellipse cx="0" cy="3" rx="20" ry="5" fill="#5a5440" opacity=".45"/>
 <path d="M-15-12c-11-3-12-10-15-7-2 4 3 12 12 13" fill="none" stroke="#dfab76" stroke-width="4.2" stroke-linecap="round"/>
 <path d="M-14-14q16-7 25 0l-2 10-21 2q-14-1-10-7z" fill="#c58b56" stroke="#7d523e" stroke-width="1.1"/>
 <path d="m-12-6-2 9m13-8-1 8m10-10 3 10" stroke="#875b42" stroke-width="2.9" stroke-linecap="round"/>
 <path d="M5-12q-2-13 8-17 8 0 11 6l2 8q-2 6-8 6L6-8z" fill="#dfa771"/><path d="M22-20q5-2 9 2 1 5-7 6l-5-4" fill="#e9bf8d"/>
 <path d="M8-25q-6-2-6 6 0 8 7 5 7-5-1-11" fill="#895543"/>
 <circle cx="19" cy="-21" r="1.2" fill="#362b28"/><circle cx="30" cy="-17" r="1.6" fill="#422e2b"/>
 <path d="m6-13 6 6" stroke="#d06654" stroke-width="2.2" stroke-linecap="round"/><circle cx="13" cy="-6" r="1.9" fill="#f2cd85"/>
</g>
`;

const SVG_NS = 'http://www.w3.org/2000/svg';
const points = [[135,303],[152,269],[191,235],[246,197],[267,168]];
const parts = ['blanket','cushion','sleeper'];

function makeShelter({stage,t,update,reduced}) {
  const title=t('A soft bed in a wooden shelter','木屋里的一张暖床','Un lit douillet dans un abri en bois','Una cama suave en un refugio de madera','ที่นอนนุ่มในบ้านพักไม้','木のシェルターにある柔らかなベッド');
  stage.innerHTML=svg(title,shelter);
  let i=0;
  const cue=stage.querySelector('#care-cue');
  const objects=parts.map(name=>stage.querySelector('#care-'+name));
  const action=[
    t('Unfold the blanket','铺开毯子','Déplier la couverture','Desplegar la manta','คลี่ผ้าห่ม','毛布を広げる'),
    t('Set down a cushion','放上软垫','Poser un coussin','Colocar el cojín','วางเบาะ','クッションを置く'),
    t('Let the dog settle','让小狗躺下','Laisser le chien s’installer','Dejar que el perro se acomode','ให้สุนัขนอนพัก','犬を寝かせる'),
    t('The dog is resting','小狗睡着了','Le chien se repose','El perro descansa','สุนัขกำลังพักผ่อน','犬は休んでいます'),
  ];
  const hints=[
    t('Tap the empty bed to unfold a blanket. This is a virtual scene.','点一下空床，铺开一张毯子。这是虚拟场景。','Touchez le lit vide pour déplier une couverture. Cette scène est virtuelle.','Toca la cama vacía para desplegar una manta. Esta escena es virtual.','แตะที่นอนว่างเพื่อคลี่ผ้าห่ม นี่คือฉากเสมือน','空のベッドをタップして毛布を広げましょう。これは仮想の場面です。'),
    t('A soft cushion makes it a little warmer.','再放一块软垫，床就更暖了。','Un coussin rendra le lit plus douillet.','Un cojín hará la cama más acogedora.','เพิ่มเบาะนุ่มให้อุ่นขึ้นอีกนิด','柔らかなクッションを置いて、もっと心地よく。'),
    t('The bed is ready. Give the dog a place to rest.','暖床准备好了，请小狗来休息。','Le lit est prêt. Le chien peut venir se reposer.','La cama está lista. Invita al perro a descansar.','ที่นอนพร้อมแล้ว ให้สุนัขได้พักสักหน่อย','寝床ができました。犬を休ませましょう。'),
    t('A quiet nap, safe and warm.','小狗安稳地睡了。','Une sieste calme, à l’abri et au chaud.','Una siesta tranquila, a salvo y con calor.','หลับสบาย อบอุ่นและปลอดภัย','暖かく安心して、静かなお昼寝。'),
  ];
  const paint=()=>update({hint:hints[i],action:action[i],count:i,total:3});
  function activate() {
    if(i>=3) return;
    const next=objects[i++];
    next.setAttribute('opacity','1');
    if(!reduced() && typeof next.animate==='function') next.animate([{opacity:.16,transform:'translateY(-4px)'},{opacity:1,transform:'translateY(0)'}],{duration:270,easing:'ease-out'});
    cue.setAttribute('opacity',i===3?'0':'.9');
    paint();
  }
  paint();
  return {activate,up({x,y}) { if(x>72&&x<270&&y>195&&y<306)activate(); }};
}

function makeWalk({stage,t,update,reduced}) {
  const title=t('A dog on a sunlit woodland trail','阳光林间小径上的小狗','Un chien sur un sentier boisé ensoleillé','Un perro en un sendero soleado del bosque','สุนัขบนทางเดินในป่าที่มีแดด','陽の差す森の小道を歩く犬');
  stage.innerHTML=svg(title,walk);
  const dog=stage.querySelector('#walk-dog'), cue=stage.querySelector('#walk-cue'), tracks=stage.querySelector('#walk-tracks');
  let i=0;
  function paint() {
    const p=points[i], n=points[i+1];
    dog.style.transform='translate('+p[0]+'px,'+p[1]+'px) scale('+(1.12-i*.12)+')';
    if(n) cue.setAttribute('transform','translate('+n.join(' ')+')');
    cue.setAttribute('opacity',n?'1':'0');
    update({
      action:n?t('Walk to the next marker','走到下一个路标','Marcher jusqu’au prochain repère','Caminar al siguiente punto','เดินไปยังจุดถัดไป','次の目印まで歩く'):t('Walk complete','散步结束','Promenade terminée','Paseo terminado','เดินเล่นเสร็จแล้ว','お散歩おしまい'),
      hint:i===0?t('Tap the first trail marker, or walk there with the button.','点一下小径上的第一个路标，也可以用按钮前进。','Touchez le premier repère ou avancez avec le bouton.','Toca el primer punto o avanza con el botón.','แตะที่จุดแรกบนทางเดินหรือกดปุ่มเพื่อไปต่อ','最初の目印をタップするか、ボタンで進みましょう。'):n?t('A little farther along the trail. No need to rush.','沿小径再走一小段，不用着急。','Un peu plus loin sur le sentier, sans se presser.','Un poco más por el sendero, sin prisa.','เดินต่ออีกนิด ไม่ต้องรีบ','小道をもう少し。急がなくて大丈夫です。'):t('A gentle walk for a virtual companion.','和虚拟小伙伴散了一会儿步。','Une promenade tranquille avec un compagnon virtuel.','Un paseo tranquilo con un compañero virtual.','เดินเล่นสบาย ๆ กับเพื่อนเสมือน','仮想の相棒との、穏やかなお散歩。'),
      count:i,total:4,
    });
  }
  function activate() {
    if(i>=4) return;
    const a=points[i], b=points[i+1];
    for (const fraction of [.28,.64]) {
      const g=document.createElementNS(SVG_NS,'g');
      const x=a[0]+(b[0]-a[0])*fraction,y=a[1]+(b[1]-a[1])*fraction;
      g.setAttribute('transform','translate('+x+' '+y+') rotate(-34)');
      g.setAttribute('fill','#6a5445');g.setAttribute('opacity','.58');
      g.innerHTML='<ellipse cx="0" cy="2" rx="2.6" ry="1.8"/><circle cx="-2.7" cy="-.4" r=".8"/><circle cx="-.7" cy="-1.3" r=".8"/><circle cx="1.4" cy="-1.3" r=".8"/><circle cx="3" cy="0" r=".8"/>';
      tracks.append(g);
    }
    i++;
    dog.style.transition=reduced()?'none':'transform 480ms cubic-bezier(.25,.7,.25,1)';
    paint();
  }
  function close({x,y}) {
    const p=points[i+1]; return p && Math.hypot(p[0]-x,p[1]-y)<39;
  }
  paint();
  return {
    activate,
    up(point) { if(close(point)) activate(); },
  };
}

export default function care(context) {
  return context.id==='shelter-day' ? makeShelter(context) : makeWalk(context);
}

