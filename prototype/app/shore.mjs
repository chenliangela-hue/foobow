import { WebGLRenderer, OrthographicCamera, Scene, DirectionalLight, HemisphereLight,
  Mesh, MeshBasicMaterial, PlaneGeometry, CanvasTexture } from "../assets/lake/three/lake.js";
import { swimmer } from "./swim.mjs";

// Project into the visible inlet, so pointer positions survive changes in aspect ratio.
export function shore(stage,signal,onFailure) {
  const canvas=document.createElement("canvas");
  const context=canvas.getContext("webgl2",{alpha:true,antialias:true});
  if (!context) return;
  const renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true});
  const scene=new Scene();
  const camera=new OrthographicCamera(-1,1,1,-1,.1,1000);
  camera.position.z=500;
  const sun=new DirectionalLight(0xfff1ca,2.1);
  sun.position.set(-3,5,4);
  const fish=swimmer(false);
  scene.add(new HemisphereLight(0xfff7df,0x3f817d,1.9),sun,fish.group);
  const mask=document.createElement("canvas");
  mask.width=mask.height=96;
  const brush=mask.getContext("2d");
  const shade=brush.createRadialGradient(48,48,0,48,48,48);
  shade.addColorStop(0,"#05272ca8"); shade.addColorStop(1,"#05272c00");
  brush.fillStyle=shade; brush.fillRect(0,0,96,96);
  const shadow=new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial({map:new CanvasTexture(mask),transparent:true,depthWrite:false}));
  scene.add(shadow);
  const pool=stage.querySelector(".shoal");
  pool.prepend(canvas);
  let width,height,frame=0,previous=0,elapsed=0,phase=0,step=0;
  let x=.57,y=.63,angle=.35,size=1,path;
  function gesture(number,u,v) {
    const departing=number===2;
    const endX=departing ? (x>.56 ? .28 : .74) : u;
    const endY=departing ? .48 : v;
    path={start:elapsed, fromX:x, fromY:y, endX, endY, initialSize:size,
      // Delay the first turn until the expanding wave reaches the fish.
      wait:departing?0:Math.min(.56,Math.hypot(endX-x,endY-y)*1.6)};
    step=number;
  }
  function draw(now) {
    frame=0;
    if(signal.aborted || document.hidden || document.getElementById("swim")) return;
    const dt=previous ? Math.min((now-previous)/1000,.07) : 0;
    previous=now;
    elapsed+=dt;
    let beat=2.1;
    if (!step) {
      x=.55+.065*Math.sin(elapsed*.44);
      y=.62-.033*Math.sin(elapsed*.53);
    } else {
      const p=path;
      const duration=step===1?2.45:4.8;
      const t=Math.min(1,Math.max(0,(elapsed-p.start-p.wait)/duration));
      const glide=t*t*(3-2*t);
      const arc=Math.sin(Math.PI*glide);
      const sign=p.endX>=p.fromX ? 1 : -1;
      x=p.fromX+(p.endX-p.fromX)*glide;
      y=p.fromY+(p.endY-p.fromY)*glide+sign*arc*.075;
      const dx=(p.endX-p.fromX)*width, dy=(p.fromY-p.endY-sign*Math.PI*.075*Math.cos(Math.PI*glide))*height;
      const turn=Math.atan2(dy,dx)-angle;
      if(t>0) angle+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*6));
      beat+=Math.sin(t*Math.PI)*(step===1?2.5:4);
      size=p.initialSize+((step===1?1.14:.32)-p.initialSize)*glide;
    }
    phase+=dt*beat;
    const s=Math.min(width*.138,height*.206)*size;
    fish.group.position.set((x-.5)*width,(.5-y)*height+Math.sin(elapsed)*2,0);
    fish.group.rotation.set(1.14+.06*Math.sin(phase*.52),0,angle+.048*Math.sin(phase),"ZXY");
    fish.group.scale.setScalar(s);
    fish.flex(phase);
    shadow.position.set(fish.group.position.x+9,fish.group.position.y-10,-95);
    shadow.rotation.z=angle;
    shadow.scale.set(3*s,.85*s,1);
    sun.intensity=1.86+.24*Math.sin(elapsed*1.26);
    try {renderer.render(scene,camera);} catch {onFailure();return;}
    stage.dataset.shore="live";
    frame=requestAnimationFrame(draw);
  }
  function wake() {
    previous=0;
    if(!frame&&!signal.aborted) frame=requestAnimationFrame(draw);
  }
  const observer=new ResizeObserver(()=>{
    width=stage.clientWidth; height=stage.clientHeight;
    if(!width||!height)return;
    const ratio=Math.min(1.6,devicePixelRatio,1800/Math.max(width,height));
    renderer.setSize(Math.round(width*ratio),Math.round(height*ratio),false);
    Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2});
    camera.updateProjectionMatrix();
    wake();
  });
  signal.addEventListener("abort",()=>{
    observer.disconnect();
    cancelAnimationFrame(frame);
    const assets=new Set();
    scene.traverse(part=>{
      if (part.geometry) assets.add(part.geometry);
      if (part.material) assets.add(part.material);
      if (part.material?.map) assets.add(part.material.map);
    });
    assets.forEach(asset=>asset.dispose());
    renderer.dispose();
    canvas.remove();
    delete stage.dataset.shore;
  },{once:true});
  document.addEventListener("surface",wake,{signal});
  document.addEventListener("visibilitychange",wake,{signal});
  canvas.addEventListener("webglcontextlost",onFailure,{signal});
  observer.observe(stage);
  return {gesture};
}
