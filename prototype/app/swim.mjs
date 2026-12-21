import {
  WebGLRenderer, PerspectiveCamera, Scene, Group, Mesh, HemisphereLight,
  DirectionalLight, SphereGeometry, MeshStandardMaterial, MeshBasicMaterial,
  FogExp2, PlaneGeometry, CanvasTexture, SRGBColorSpace, DoubleSide,
  InstancedMesh, Object3D
} from '../assets/lake/three/lake.js';

// A continuous scaled flank with broken patches of pigment around the back.
// The head runs along +X. The surface narrows toward the caudal peduncle.
function skin(gold) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const c = canvas.getContext('2d');
  c.fillStyle = gold ? '#ffc36c' : '#f8f1d9';
  c.fillRect(0,0,512,256);
  c.fillStyle = gold ? '#e28522' : '#df4925';
  for (const x of [30,139,245,373,490]) {
    for (let i=0;i<16;i++) {
      c.beginPath();
      c.ellipse(x + 30*Math.sin(i*8+x), 45 + (42+x%43)*Math.cos(i*2.3+x), 14+i, 16+i, 0,0,2*Math.PI);
      c.fill();
    }
  }
  for (let y=32;y<230;y+=9) {
    for (let x=(y%2)*6;x<512;x+=12) {
      c.beginPath();
      c.arc(x,y,6,.14,Math.PI-.14);
      c.strokeStyle = 'rgba(108,68,38,.26)';
      c.stroke();
      c.beginPath();
      c.arc(x,y+1,6,.14,Math.PI-.14);
      c.strokeStyle = 'rgba(255,255,249,.55)';
      c.stroke();
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function swimmer(gold) {
  const group = new Group();
  function piece(parent, geometry, material, x, y, z, sx, sy, sz) {
    const part = new Mesh(geometry,material);
    part.position.set(x,y,z);
    part.scale.set(sx,sy,sz);
    parent.add(part);
    return part;
  }
  const ball = new SphereGeometry(1,16,12);
  const body = new SphereGeometry(1,56,32);
  const pos = body.attributes.position;
  const uv = body.attributes.uv;
  for (let i=0;i<pos.count;i++) {
    const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
    const taper = 1+.39*x-.49*x*x;
    pos.setXYZ(i,x,y*.255*taper-.055*x*x*x,z*.195*taper);
    uv.setXY(i,(x+1)/2,.5+.5*y);
  }
  body.computeVertexNormals();
  const base = pos.array.slice();
  const pearly = new MeshStandardMaterial({map:skin(gold),roughness:.42,metalness:.08});
  const iris = new MeshStandardMaterial({color:0xb77c41});
  const lips = new MeshStandardMaterial({color:0xebac82});
  const black = new MeshBasicMaterial({color:0x101b20});
  const gleam = new MeshBasicMaterial({color:0xfffae0});
  piece(group,body,pearly,0,0,0,1,1,1);
  const silk = new MeshStandardMaterial({color:gold ? 0xffbd64 : 0xffe5bf,side:DoubleSide,transparent:true,opacity:.78,roughness:.38});
  const fan = new PlaneGeometry(1,1,10,20);
  const p = fan.attributes.position;
  for (let i=0;i<p.count;i++) {
    const u=p.getX(i)+.5, v=p.getY(i);
    p.setXYZ(i,-u*(.61+.78*Math.abs(v)),v*(.18+.82*u),.16*u*u+.025*Math.sin(v*59)*u);
  }
  fan.computeVertexNormals();
  const tail = piece(group,fan,silk,-.88,.038,0,.54,.65,.52);
  const dorsal = piece(group,fan,silk,.24,.244,0,.71,.35,.22);
  dorsal.rotation.z=.15;
  const fins = [];
  piece(group,ball,lips,.993,-.078,0,.039,.026,.078);
  piece(group,ball,black,1.023,-.08,0,.01,.009,.052);
  for (const side of [-1,1]) {
    const whisker = piece(group,ball,lips,.949,-.133,side*.083,.009,.105,.009);
    whisker.rotation.set(-side*.34,0,-.53);
    piece(group,ball,iris,.72,.021,side*.126,.044,.044,.019);
    piece(group,ball,black,.726,.021,side*.136,.034,.034,.015);
    piece(group,ball,gleam,.735,.032,side*.15,.008,.008,.004);
    const fin = piece(group,fan,silk,.37,-.12,side*.168,.45,.34,side*.4);
    fin.rotation.x=side*.35;
    fins.push(fin);
    const pelvic=piece(group,fan,silk,-.29,-.15,side*.1,.27,.18,side*.25);
    pelvic.rotation.y=side*.64;
    pelvic.rotation.z=.42;
  }
  function flex(phase) {
    const beat = Math.sin(phase);
    for (let i=0;i<pos.count;i++) {
      const x=base[i*3];
      const along=(1-x)*.5;
      pos.setZ(i,base[i*3+2]+.19*along*along*Math.sin(phase+2.6*(1-along)));
    }
    pos.needsUpdate=true;
    tail.position.z=.17*Math.sin(phase+.16);
    tail.rotation.y=.56*beat;
    for (let i=0;i<2;i++) {
      fins[i].rotation.y=(i?1:-1)*(.54+.16*beat);
      fins[i].rotation.z=.29+.12*beat;
    }
  }
  return {group,flex};
}

// An eye-height perspective camera travels between the two other released fish.
// The distant illustration stays fixed in world space. Fish and suspended particles
// occupy separate depths, so turning the camera changes their relative positions.
export function swim(canvas, backdrop, signal, onFailure) {
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if (!context) throw new Error('No WebGL2');
  const renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true});
  const scene=new Scene();
  const camera=new PerspectiveCamera(55,1,.05,60);
  scene.fog = new FogExp2(0x18635b,.052);
  const light=new DirectionalLight(0xfff6d9,2.15);
  light.position.set(-2,6,1);
  scene.add(new HemisphereLight(0xfffce8,0x498479,1.6),light);
  const texture=new CanvasTexture(backdrop);
  texture.colorSpace=SRGBColorSpace;
  const distance = new Mesh(new PlaneGeometry(2,1),new MeshBasicMaterial({map:texture,fog:false}));
  distance.position.z=-28;
  scene.add(distance);
  const school=[swimmer(false),swimmer(true)];
  school.forEach(({group})=>scene.add(group));
  const dust=new InstancedMesh(new SphereGeometry(1,5,4),
    new MeshBasicMaterial({color:0xfff4bd,transparent:true,opacity:.53,depthWrite:false}),210);
  dust.frustumCulled=false;
  const point=new Object3D();
  scene.add(dust);
  let frame=0, last=0, time=0, paused=false, disposed=false;
  let yaw=0, pitch=0, targetYaw=0, targetPitch=0;
  function draw(now) {
    frame=0;
    if (disposed || document.hidden) return;
    const dt=last ? Math.min(.07,(now-last)/1000) : 0;
    last=now;
    time+=paused ? 0 : dt;
    const ease=paused ? 1 : 1-Math.exp(-dt*5);
    yaw+=(targetYaw-yaw)*ease;
    pitch+=(targetPitch-pitch)*ease;
    const t=time;
    camera.position.set(.36*Math.sin(t*.51),.12*Math.sin(t*.73),.54*Math.cos(t*.42));
    camera.rotation.set(pitch+.018*Math.sin(.66*t),yaw+.025*Math.sin(t*.5),.014*Math.sin(t*.81),'YXZ');
    light.intensity=1.85+.41*Math.sin(1.47*t);
    const spread=Math.min(1,camera.aspect/.95);
    school.forEach(({group,flex},i)=>{
      const side=i?-1:1;
      const cycle=t*(i ? .32 : .38)+i*2.5;
      const z=-4.2-i*2-.85*Math.sin(cycle);
      group.position.set(side*(1.47+.57*Math.cos(cycle))*spread,
        (i ? .43 : -.27)+.38*Math.sin(.64*t+i),z);
      group.rotation.set(.08*Math.sin(t+i), (i ? 0 : Math.PI)-side*(.48+.34*Math.sin(cycle)),.09*Math.cos(t*.65+i));
      group.scale.setScalar((i ? 1.08 : 1.28)*Math.min(1,.27+spread*.91));
      flex(4*t+i*2.1);
    });
    for(let i=0;i<dust.count;i++){
      point.position.set(15*Math.sin(i*74.41)+Math.sin(i+t*.54)*.3,((i*7.71+t*.06)%13)-6.5,-18+((i*5.49+t*.48)%17));
      point.scale.setScalar(.003+.012*(.5+.5*Math.cos(i*47+t)));
      dust.setMatrixAt(i,point.matrix);
    }
    dust.instanceMatrix.needsUpdate=true;
    try { renderer.render(scene,camera); }
    catch { onFailure(); return; }
    if(!paused) frame=requestAnimationFrame(draw);
  }
  function wake() {
    last=0;
    if (!frame && !disposed) frame=requestAnimationFrame(draw);
  }
  function resize() {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    const scale=Math.min(1.6,devicePixelRatio,1740/Math.max(w,h));
    renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);
    camera.aspect=w/h;
    camera.fov=2*Math.atan(Math.min(.52,1.05/camera.aspect))*180/Math.PI;
    camera.updateProjectionMatrix();
    distance.scale.setScalar(Math.max(44,Math.min(64,31*camera.aspect)));
    wake();
  }
  const observer=new ResizeObserver(resize);
  function dispose(){
    if(disposed)return;
    disposed=true;
    observer.disconnect();
    cancelAnimationFrame(frame);
    const assets=new Set();
    scene.traverse(object=>{
      if(object.geometry) assets.add(object.geometry);
      if(object.material) assets.add(object.material);
      if(object.material?.map) assets.add(object.material.map);
      if(object.isInstancedMesh) assets.add(object);
    });
    for(const asset of assets) asset.dispose();
    renderer.dispose();
  }
  signal.addEventListener('abort',dispose,{once:true});
  document.addEventListener('visibilitychange',wake,{signal});
  canvas.addEventListener('webglcontextlost',onFailure,{signal});
  observer.observe(canvas);
  resize();
  return {
    pause(value) {
      paused=value;
      if (paused) {
        cancelAnimationFrame(frame);
        frame=0;
        targetYaw=yaw;
        targetPitch=pitch;
      } else wake();
    },
    turn(dx,dy) {
      targetYaw=Math.max(-.24,Math.min(.24,targetYaw+dx));
      targetPitch=Math.max(-.14,Math.min(.14,targetPitch+dy));
      if (paused) wake();
    }
  };
}
