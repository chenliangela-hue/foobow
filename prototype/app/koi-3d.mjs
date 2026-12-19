import {
  WebGLRenderer, Scene, OrthographicCamera, Group, Mesh, SphereGeometry, PlaneGeometry,
  HemisphereLight, DirectionalLight, MeshStandardMaterial, MeshBasicMaterial, DoubleSide,
  InstancedMesh, Object3D
} from '../assets/lake/three/lake.js';

// The same 360 × 330 coordinate system drives pointer input and the illustrated fallback.
export function createShoal(stage, water, signal) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(0,360,330,0,.1,600);
  camera.position.z = 300;
  const sun = new DirectionalLight(0xffefd5,2.1);
  sun.position.set(-3,4,5);
  scene.add(new HemisphereLight(0xfff7df,0x418688,1.65),sun);
  const ball = new SphereGeometry(1,24,16);
  const fin = new PlaneGeometry(1,1,12,8);
  const vertices = fin.attributes.position;
  for (let i=0; i<vertices.count; i++) {
    const u=vertices.getX(i)+.5, v=vertices.getY(i);
    vertices.setXYZ(i,-u*(1-.28*Math.cos(v*6)),v*(.12+u),.18*u*Math.cos(v*3));
  }
  fin.computeVertexNormals();
  const ivory = new MeshStandardMaterial({color:0xfff0ce,roughness:.36});
  const ink = new MeshStandardMaterial({color:0x192738});
  const silk = new MeshStandardMaterial({color:0xffda93,side:DoubleSide,transparent:true,opacity:.84});
  const marine = (water?.kind || water?.habitat) === 'sea';
  const shades = (marine ? [0xf5a49a,0xef9580,0xfdb592] : [0xeb5425,0xf2a833,0x344967]).map(color=>new MeshStandardMaterial({color,roughness:.42}));
  const shadow = new MeshBasicMaterial({color:0x002835,transparent:true,opacity:.25,depthWrite:false});
  const school = new Map();
  function piece(parent,geometry,material,x,y,z,l,w,h) {
    const part=new Mesh(geometry,material);
    part.position.set(x,y,z);
    part.scale.set(l,w,h);
    parent.add(part);
    return part;
  }
  function add(fish) {
    const body=new Group();
    const stripe=shades[fish.index%3];
    const shade=piece(scene,ball,shadow,0,0,-16,31,8,.1);
    scene.add(body);
    if (marine) {
      piece(body,ball,stripe,5,0,0,23,9,6);
      piece(body,ball,ivory,1,0,5,15,2,1.3);
    } else {
      piece(body,ball,ivory,6,0,0,23,8,7);
      piece(body,ball,stripe,18,0,2,8,6,4.4);
      piece(body,ball,stripe,2,-2,3,8,5,4.2);
      piece(body,ball,ivory,-10,0,0,14,5,4.5);
    }
    const fins=[];
    for (const side of [-1,1]) {
      piece(body,ball,ink,21,side*5,3,1.75,1.55,1.5);
      piece(body,ball,ivory,21.5,side*5,4.35,.55,.5,.5);
      const pectoral=piece(body,fin,silk,12,side*5,-1,13,7,5);
      fins.push(pectoral);
    }
    const tail=new Group();
    tail.position.x=-15;
    body.add(tail);
    piece(tail,ball,stripe,-4,0,0,9,3.8,3.6);
    piece(tail,fin,silk,-9,0,0,14,15,6);
    const model={body,tail,shade,fins};
    school.set(fish,model);
    return model;
  }

  let frame, disposed=false;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const habitat = water?.kind || water?.habitat;
  const current = habitat === 'river' ? 1.55 : habitat === 'sea' ? .72 : 1;
  const phase = (water?.lng || 0) * Math.PI / 180;
  // A single instanced draw for suspended flecks of light at different depths.
  const glint = new MeshBasicMaterial({color:0xfff5bb,transparent:true,opacity:.5,depthWrite:false});
  const specks = new SphereGeometry(1,6,4);
  const motes = new InstancedMesh(specks,glint,64);
  const point = new Object3D();
  motes.frustumCulled=false;
  scene.add(motes);
  function draw(now) {
    frame=0;
    if (disposed || document.hidden || motion.matches || document.querySelector("#swim[open]")) return;
    const time = now * .001 * current;
    for (let i=0;i<motes.count;i++) {
      const glimmer = .5+.5*Math.sin(time+i*3.7);
      point.position.set((i*137+16*Math.sin(i+time*.3)+360)%360,
        (i*31+time*(i%4+2))%330, i%3 ? -8 : 26);
      point.scale.setScalar(.25+glimmer*(.45+i%4*.23));
      point.updateMatrix();
      motes.setMatrixAt(i,point.matrix);
    }
    motes.instanceMatrix.needsUpdate=true;
    sun.position.x=-3+Math.sin(time*.45+phase);
    for (const [fish,model] of school) {
      if (!fish.body.isConnected) {
        scene.remove(model.body,model.shade);
        school.delete(fish);
        continue;
      }
      const {x,y,heading,scale}=fish.pose;
      const t=(now-fish.born)/1000;
      // Continue along the arrival tangent. Swim a slow circle centred a
      // body-width inside the pool, so the fish never teleports or reverses.
      const elapsed=Math.max(0,t-3.45);
      const direction=fish.index%2 ? -1 : 1;
      const arc=direction*(elapsed-1+Math.exp(-elapsed))*.49*current;
      const radius=direction*Math.min(26,x*.22,(360-x)*.22,y*.22,(330-y)*.22);
      const drift=Math.min(1,elapsed/2);
      const beat=Math.sin(t*(fish.settled ? 3 : 8)+fish.index);
      const depth=drift*(.5+.5*Math.sin(t*.85));
      const {body,tail,shade,fins}=model;
      body.position.set(x+radius*(Math.sin(heading+arc)-Math.sin(heading)),
        330-y+radius*(Math.cos(heading+arc)-Math.cos(heading)),10-depth*7);
      body.rotation.set(.17*beat,.18*Math.sin(t),-heading-arc+.09*beat);
      body.scale.setScalar(scale*(1-.16*depth));
      shade.position.set(body.position.x+4-depth*2,body.position.y-8+depth*4,-16);
      shade.rotation.z=body.rotation.z;
      shade.scale.set(30*scale,7*scale,.1);
      tail.rotation.z=beat*.42;
      fins.forEach((p,i)=>{p.rotation.z=(i? -1:1)*(.88+.17*beat);});
    }
    try { renderer.render(scene,camera); } catch { dispose(); return; }
    if (school.size) frame=requestAnimationFrame(draw);
  }
  function wake() {
    if (motion.matches) return dispose();
    if (!frame && !disposed) frame=requestAnimationFrame(draw);
  }
  function dispose() {
    if (disposed) return;
    disposed=true;
    cancelAnimationFrame(frame);
    canvas.remove();
    stage.removeAttribute('data-three');
    for (const asset of [motes,specks,glint,ball,fin,ivory,ink,silk,shadow,...shades]) asset.dispose();
    renderer.dispose();
    school.clear();
  }
  signal.addEventListener('abort',dispose,{once:true});
  canvas.addEventListener('webglcontextlost',dispose,{signal});
  motion.addEventListener('change',wake,{signal});
  document.addEventListener('visibilitychange',wake,{signal});
  document.addEventListener("surface",wake,{signal});
  renderer.setSize(720,660,false);
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  stage.append(canvas);
  return fish=>{
    if (disposed) return;
    add(fish);
    stage.dataset.three='true';
    wake();
  };
}
