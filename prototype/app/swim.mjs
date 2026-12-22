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

function finVeins() {
  const canvas=document.createElement('canvas');
  canvas.width=128;
  canvas.height=256;
  const brush=canvas.getContext('2d');
  const wash=brush.createLinearGradient(0,0,128,0);
  wash.addColorStop(0,'#fff4ddfc');
  wash.addColorStop(.42,'#ffe6daa1');
  wash.addColorStop(1,'#fffcf494');
  brush.fillStyle=wash;
  brush.fillRect(0,0,128,256);
  for(let y=2;y<256;y+=13) {
    brush.beginPath();
    brush.moveTo(0,y);
    brush.bezierCurveTo(50,y-3,90,y+6,128,y+1);
    brush.lineWidth=2;
    brush.strokeStyle='#fff9e6e6';
    brush.stroke();
  }
  const texture=new CanvasTexture(canvas);
  texture.colorSpace=SRGBColorSpace;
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
    const taper = 1+.28*x-.31*x*x;
    pos.setXYZ(i,x,y*.26*taper-.05*x*x*x,z*.2*taper);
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
  const silk = new MeshStandardMaterial({map:finVeins(),color:gold ? 0xffbf6c : 0xfff6e5,side:DoubleSide,transparent:true,depthWrite:false,roughness:.38});
  // Fan the rays out from a short base. Only the tail has a fork. Pectoral
  // fins project out from the flank and the dorsal runs along the spine.
  function membrane(kind) {
    const sheet=new PlaneGeometry(1,1,12,32);
    const p=sheet.attributes.position;
    for (let i=0;i<p.count;i++) {
      const u=p.getX(i)+.5, v=p.getY(i)*2;
      const ridge=.018*u*Math.cos(44*v);
      if(kind==='tail') {
        const length=.58+.46*Math.sin(v*v*2.1)-.18*v**12;
        p.setXYZ(i,-u*length,v*(.079+.408*u),.12*u*u+ridge);
      } else if(kind==='back') {
        const height=(1-v*v)*(.94+.38*v);
        p.setXYZ(i,(v-1)*.51-u*.18,-.15*(1-v)**2+u*height,ridge);
      } else {
        const arc=1-.39*v*v;
        p.setXYZ(i,-u*arc+.24*v*u,.115*v-.32*u+.31*v*u,u*arc*(.75+.38*v)+ridge);
      }
    }
    sheet.computeVertexNormals();
    return sheet;
  }
  const tail = piece(group,membrane('tail'),silk,-.89,.04,0,.54,.68,.52);
  piece(group,membrane('back'),silk,.29,.221,0,.73,.153,.52);
  const fan=membrane('side');
  const fins = [];
  const gills = [];
  piece(group,ball,lips,.993,-.078,0,.039,.026,.078);
  piece(group,ball,black,1.023,-.08,0,.01,.009,.052);
  for (const side of [-1,1]) {
    const operculum=piece(group,ball,pearly,.53,-.01,side*.126,.154,.165,.062);
    gills.push(operculum);
    const whisker = piece(group,ball,lips,.949,-.133,side*.083,.009,.105,.009);
    whisker.rotation.set(-side*.34,0,-.53);
    piece(group,ball,iris,.72,.021,side*.126,.044,.044,.019);
    piece(group,ball,black,.726,.021,side*.136,.034,.034,.015);
    piece(group,ball,gleam,.735,.032,side*.15,.008,.008,.004);
    const fin = piece(group,fan,silk,.39,-.08,side*.13,.38,.36,side*.44);
    fins.push(fin);
    const pelvic=piece(group,fan,silk,-.29,-.12,side*.09,.24,.18,side*.25);
    pelvic.rotation.x=side*.24;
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
      gills[i].rotation.y=(i?1:-1)*(.18+.048*Math.sin(phase*.82));
      fins[i].rotation.x=(i?1:-1)*(.05+.21*beat);
      fins[i].rotation.y=(i?1:-1)*(.12+.16*beat);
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
    // A touch drag may span the whole display in one event. Approach the
    // target at no more than 30 degrees per second and keep the horizon level.
    const ease=1-Math.exp(-dt*4);
    const maxAngle=dt*Math.PI/6;
    if(!paused) {
      yaw+=Math.max(-maxAngle,Math.min(maxAngle,(targetYaw-yaw)*ease));
      pitch+=Math.max(-maxAngle,Math.min(maxAngle,(targetPitch-pitch)*ease));
    }
    const t=time;
    const glide=Math.min(1,t/5);
    camera.position.set(0,0,.82-1.1*glide*glide*(3-2*glide));
    camera.rotation.set(pitch,yaw,0,'YXZ');
    light.intensity=1.85+.41*Math.sin(1.47*t);
    const spread=Math.min(1,camera.aspect/1.21);
    school.forEach(({group,flex},i)=>{
      const side=i?-1:1;
      const cycle=t*(i ? .32 : .38)+i*2.5;
      const z=-4.85-i*1.4-.64*Math.sin(cycle);
      group.position.set(side*(1.09+.22*spread+.41*Math.cos(cycle))*spread,
        (i ? .43 : -.27)+.38*Math.sin(.64*t+i),z);
      group.rotation.set(.08*Math.sin(t+i), (i ? 0 : Math.PI)-side*(.48+.34*Math.sin(cycle)),.09*Math.cos(t*.65+i));
      group.scale.setScalar((i ? 1.02 : 1.13)*spread);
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
      if (paused) return;
      targetYaw=Math.max(-.24,Math.min(.24,targetYaw+dx));
      targetPitch=Math.max(-.14,Math.min(.14,targetPitch+dy));
    }
  };
}
