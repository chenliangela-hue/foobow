import {CanvasTexture, Mesh, MeshStandardMaterial, PlaneGeometry} from '../assets/lake/three/lake.js';

// Keep the distant bank still. A single translucent mesh covers the near
// water, with shorter waves toward the horizon and the koi swimming below.
export function lakeSurface(scene) {
  const film=document.createElement('canvas');
  film.width=512;
  film.height=256;
  const ctx=film.getContext('2d');
  const tint=ctx.createLinearGradient(0,0,0,256);
  tint.addColorStop(0,'#abdbc500');
  tint.addColorStop(.2,'#a9dccd32');
  tint.addColorStop(.64,'#339a9354');
  tint.addColorStop(1,'#083d4500');
  ctx.fillStyle=tint;
  ctx.fillRect(0,0,512,256);

  const mesh=new PlaneGeometry(1,1,88,56);
  const position=mesh.attributes.position;
  // Each row uses a slightly different phase. Bake the static terms once.
  const phases=new Float32Array(position.count*3);
  for(let i=0;i<position.count;i++) {
    const x=position.getX(i)+.5;
    const distance=.5-position.getY(i);
    const y=Math.sqrt(distance+.06);
    phases[i*3]=128*y+6*Math.sin(13*x+y*4);
    phases[i*3+1]=83*y-15*x+.82*Math.cos(33*x+4*y);
    phases[i*3+2]=170*y+36*x;
  }
  const water=new Mesh(mesh,new MeshStandardMaterial({
    map:new CanvasTexture(film),roughness:.27,metalness:.06,
    transparent:true,depthWrite:false
  }));
  water.renderOrder=1;
  scene.add(water);
  return (time,width,height)=>{
    water.position.set(0,-height*.256,134);
    water.scale.set(width,height*.492,height*.492);
    for(let i=0;i<position.count;i++){
      const j=i*3;
      const crest=.00255*Math.sin(phases[j]-time*1.29)+
        .00182*Math.cos(phases[j+1]-time*.86)+.00118*Math.sin(phases[j+2]+time*1.08);
      position.setZ(i,crest);
    }
    position.needsUpdate=true;
    mesh.computeVertexNormals();
  };
}
