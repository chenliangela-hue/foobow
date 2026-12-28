// The letter: vermilion with flecks of gold outside, cream inside. It can be written on, folded, and flown.
import * as T from '../../../koi-release/vendor/three.js';
import { thing, U } from './light.mjs'; import { panels, shape } from '../fold.mjs';
const { sin, cos } = Math, SIZE = 1024;
// the words, painted once: red channel ink, green channel when it is written
export function paintWords(words, locale) {
  const c = document.createElement('canvas'); c.width = c.height = SIZE; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, SIZE, SIZE); if (!words) return c;
  const order = document.createElement('canvas'); order.width = order.height = SIZE; const o = order.getContext('2d'), cell = (x, y, w, h, a, b, across) => { const r = across ? o.createLinearGradient(x, 0, x + w, 0) : o.createLinearGradient(0, y, 0, y + h); r.addColorStop(0, `rgb(0,${a * 255 | 0},0)`); r.addColorStop(1, `rgb(0,${b * 255 | 0},0)`); o.fillStyle = r; o.fillRect(x, y, w, h); };
  g.fillStyle = '#f00'; g.textAlign = 'center'; g.textBaseline = 'middle'; const han = /^(zh|ja)/.test(locale), family = getComputedStyle(document.documentElement).getPropertyValue('--serif') || 'serif', mid = SIZE / 2;
  if (han) { const cols = words.split('\n'), rows = Math.max(...cols.map(l => l.length)), s = Math.min(150, 640 / (rows + cols.length * .55)), gap = s * 1.18, all = cols.join('').length; let n = 0; g.font = `400 ${s}px ${family}`; cols.forEach((l, i) => { const x = mid + ((cols.length - 1) / 2 - i) * s * 1.42; [...l].forEach((ch, k) => { const y = mid + (k - (rows - 1) / 2) * gap; g.fillText(ch, x, y); cell(x - s * .6, y - gap / 2, s * 1.2, gap, n / all, (n + 1) / all); n++; }); }); }
  else { const ls = words.split('\n'), least = f => { g.font = `400 ${f}px ${family}`; return ls.every((l, i) => g.measureText(l).width < SIZE - 150 - 2 * Math.abs((i - (ls.length - 1) / 2) * f * 1.18) - f * .8); }; let s = 124; while (s > 40 && !least(s)) s -= 2; const gap = s * 1.18; g.font = `400 ${s}px ${family}`; ls.forEach((l, i) => { const y = mid + (i - (ls.length - 1) / 2) * gap, w = g.measureText(l).width; g.fillText(l, mid, y); g.strokeStyle = '#f00'; g.lineWidth = s * .022; g.lineJoin = 'round'; g.strokeText(l, mid, y); cell(mid - w / 2 - 8, y - gap / 2, w + 16, gap, i / ls.length, (i + 1) / ls.length, true); }); }
  g.globalCompositeOperation = 'lighter'; g.drawImage(order, 0, 0); return c;
}
export function createLetter() {
  const cut = panels(16), n = cut.at.length, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); shape(cut, {}, pos, nor);
  const g = new T.BufferGeometry(), P = new T.BufferAttribute(pos, 3), N = new T.BufferAttribute(nor, 3); P.setUsage(35048); N.setUsage(35048); g.setAttribute('position', P); g.setAttribute('normal', N); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(cut.at.flat()), 2)); g.setIndex(new T.BufferAttribute(new Uint32Array(cut.index), 1));
  const own = { uPose: { value: new T.Matrix4() }, uWords: { value: null }, uInk: { value: new T.Vector4(0, 0, 0, 0) } };
  const vert = `attribute vec2 uv_; uniform mat4 uPose; varying vec3 vW,vN,vX; varying vec2 vP; vec3 place(){ vP=uv; vW=(uPose*vec4(position,1.)).xyz; vN=mat3(uPose)*normal; vX=mat3(uPose)*vec3(1.,0.,0.); return vW; }`.replace('attribute vec2 uv_; ', '');
  const mesh = thing(g, { cast: 'own', own, vert, frag: `uniform sampler2D uWords; uniform vec4 uInk; varying vec3 vW,vN,vX; varying vec2 vP;
    // pieces of beaten gold, scattered: x how much of it, yz which way it lies
    vec3 flecks(vec2 p,float n,float much){ vec2 g=p*n,c=floor(g); vec3 r=vec3(0.); for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 k=c+vec2(i,j),h=hash2(k+n),e=g-k-h; float s=hash1(k*1.7+n),big=.06+.30*s*s*s; if(hash1(k+n*3.1)>much*(.35+1.3*noise(k*.23+n))) continue; float f=hash1(k+9.)*6.283; e=mat2(cos(f),sin(f),-sin(f),cos(f))*e; float d=max(abs(e.x)*(.8+.6*h.x)+.25*e.y,max(abs(e.y),abs(e.x+e.y*.8)*.72))+(noise(p*n*7.)-.5)*.10*big; float o=smoothstep(big,big*.78,d); if(o>r.x) r=vec3(o,h-.5); } return r; }
    void main(){ vec3 v=normalize(uCam-vW),n=normalize(vN); bool inside=dot(n,v)<0.; if(inside) n=-n; vec2 p=vP; float edge=1.-(abs(p.x)+abs(p.y)),fib=noise3(vec3(p*vec2(70.,240.),1.)),fib2=noise3(vec3(p*vec2(260.,60.),5.)),cloudy=fbm(p*5.+3.);
      vec3 x=normalize(vX-n*dot(vX,n)),y=cross(n,x); n=normalize(n+(x*(fib-.5)+y*(fib2-.5))*.10); vec3 G; vec3 c,thin; float r=.72,gl=.35;
      if(inside){ c=vec3(.80,.66,.455)*(.93+.10*cloudy+.06*(fib-.5)); G=flecks(p,11.,.20); vec3 G2=flecks(p+3.,38.,.30); if(G2.x>G.x) G=G2; thin=vec3(.36,.215,.085)*(.85+.3*cloudy); }
      else { c=vec3(.500,.020,.011)*(.82+.30*cloudy+.12*(fib-.5)); G=flecks(p,9.,.42); vec3 G2=flecks(p+5.,30.,.62); if(G2.x>G.x) G=G2; thin=vec3(.25,.014,.003)*(.85+.3*cloudy); }
      thin*=mix(1.,.55,uInk.z*smoothstep(.42,.10,length(p)));
      float line=smoothstep(.0035,.0015,abs(edge-.052))+.8*smoothstep(.0022,.0008,abs(edge-.066)); if(inside) G=mix(G,vec3(1.,0.,0.),clamp(line,0.,1.));
      if(inside){ vec4 t=texture2D(uWords,vec2(.5-.5*p.y,.5+.5*p.x)); float ink=smoothstep(.34,.60,t.r+(fib-.5)*.14),when=smoothstep(uInk.x*1.12,uInk.x*1.12-.12,t.g); ink*=when; G.x*=1.-ink*(1.-uInk.y); vec3 blk=vec3(.012,.009,.008)*(1.+1.4*fib2); c=mix(c,blk,ink*.985); thin*=1.-ink*.996; r=mix(r,.36,ink); }
      vec3 col=lit(vW,n,v,Skin(c,r,1.,gl,thin*(1.-.75*G.x)),.0012);
      if(G.x>.01){ vec3 m=normalize(n+(x*G.y+y*G.z)*.42+(x*(noise(p*150.)-.5)+y*(noise(p*150.+7.)-.5))*.20),q=reflect(-v,m); q.y=abs(q.y); float sun=sunAt(vW+n*.004,.0012); vec3 h=normalize(uKey+v),l=normalize(uLamp.xyz-vW); float d2=dot(uLamp.xyz-vW,uLamp.xyz-vW); vec3 F=vec3(1.,.69,.27); vec3 gold=F*(heaven(q,0.)*.85+around(m)*1.5+KEYC*sun*.045+KEYC*sun*(min(ggx(max(dot(m,h),0.),.30),7.)*.24+.16*max(dot(m,uKey),0.))+LAMPC*uLamp.w/(d2+.06)*(.10*pow(max(dot(q,l),0.),9.)+.085*mix(.3,1.,uNight))); col=mix(col,gold,G.x); }
      col+=c*vec3(1.,.74,.44)*uNight*(inside?.34:.42); col+=vec3(1.,.62,.24)*uInk.w*(.5+.5*smoothstep(.2,0.,edge)); gl_FragColor=vec4(col,1.); }` });
  let shown = null, last = ''; const m4 = new T.Matrix4(), tr = new T.Matrix4(), e = new T.Quaternion(), base = new T.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1);
  const turned = (yaw, pitch, roll) => { const q = new T.Quaternion(), ax = (x, y, z, a) => new T.Quaternion(x * sin(a / 2), y * sin(a / 2), z * sin(a / 2), cos(a / 2)); return q.copy(ax(0, 1, 0, yaw)).multiply(ax(1, 0, 0, pitch)).multiply(ax(0, 0, 1, roll)); };
  return { mesh, write(words, locale, version = 0) { const key = words + locale + version; if (key === shown) return; shown = key; own.uWords.value?.dispose(); const t = new T.CanvasTexture(paintWords(words, locale)); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 8; own.uWords.value = t; },
    // over: 0 the words lie open to the sky, 1 the letter has turned over and its outside is on top
    state({ at, yaw = 0, pitch = 0, roll = 0, over = 0, size, written = 1, glow = 0, hidden = false, ...folds }) {
      mesh.visible = !hidden; if (mesh.caster) mesh.caster.visible = !hidden; if (hidden) return; const key = JSON.stringify(folds); if (key !== last) { last = key; shape(cut, folds, pos, nor); P.needsUpdate = N.needsUpdate = true; }
      m4.makeRotationFromQuaternion(turned(yaw, pitch, roll + Math.PI * (1 - over))); tr.makeScale(size, size, size); own.uPose.value.makeTranslation(...at).multiply(m4).multiply(base).multiply(tr); own.uInk.value.set(written, 0, folds.tuck ?? 0, glow);
      const c = new T.Vector3(...at), k = U.uKey.value, r = size * 1.25, cam = new T.OrthographicCamera(-r, r, r, -r, .1, 6); cam.position.copy(c).addScaledVector(k, 3); cam.lookAt(c); cam.updateMatrixWorld(); U.uOwnView.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); } };
}
