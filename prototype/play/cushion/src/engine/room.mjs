// The building: lacquered columns, beams and rafters, lattice doors with paper, and a floor of dark polished brick.
import * as T from '../../../koi-release/vendor/three.js';
import { thing, U } from './light.mjs'; import { gather } from './shapes.mjs';
import { FRONT, INNER, COLUMN, HALL, BAY, LEAF, SIDE, SEATS, TABLE, leaf, roof } from '../hall.mjs';
export const M = { lacquer: 0, timber: 1, plaster: 2, stone: 3, gold: 4, lattice: 5, black: 6, rose: 7, carved: 8, bronze: 9, ash: 10, silk: 11, ember: 12 };
const VERT = `attribute vec4 aGrain; attribute float aMat; uniform mat4 uPlace; varying vec3 vW,vN; varying vec4 vG; varying float vM; vec3 place(){ vW=(uPlace*vec4(position,1.)).xyz; vN=mat3(uPlace)*normal; vG=aGrain; vM=aMat; return vW; }`;
export const SURFACE = /* glsl */`
varying vec3 vW,vN; varying vec4 vG; varying float vM;
float ring(vec2 p,float r,float w){ return smoothstep(w,0.,abs(length(p)-r)); }
// the carved panel of a door: a lotus in a cloud frame
float carve(vec2 p){ vec2 q=abs(p); float h=smoothstep(.010,.0,abs(max(q.x-.375,q.y-.245)))*.7+smoothstep(.006,.0,abs(max(q.x-.350,q.y-.220)))*.4; float a=atan(p.x,p.y),r=length(p*vec2(1.,1.12)); for(int i=0;i<2;i++){ float n=i==0?8.:8.,f=i==0?0.:.3927,k=mod(a+f+3.14159/n,6.28318/n)-3.14159/n; vec2 e=r*vec2(sin(k),cos(k)); float R=i==0?.165:.115,pet=length((e-vec2(0.,R*.62))/vec2(R*.30,R*.44)); h=max(h,smoothstep(1.12,.70,pet)*(i==0?.75:1.)*(.72+.28*smoothstep(.0,.03,abs(e.x)))); } h=max(h,smoothstep(.034,.022,r)*1.15);
  vec2 c=q-vec2(.285,.155); float s=atan(c.y,c.x),l=length(c); h=max(h,smoothstep(.013,.004,abs(l-.018-.0085*(s+3.14159)))*step(l,.075)*.8); return h; }
void main(){ vec3 n=normalize(vN),v=normalize(uCam-vW); if(dot(n,v)<0.&&vM<8.5) n=-n; float m=floor(vM+.5),s=vG.w*37.; vec3 g=vG.xyz; float rough=.5,f0=.04,gloss=0.; vec3 c,metal=vec3(0.); float shut=1.;
  float grain=noise3(vec3(g.x*2.6+s,g.y*46.,g.z*46.+s))*.55+noise3(vec3(g.x*9.,g.y*150.,g.z*150.+s))*.3+noise3(vec3(g.x*.9+s,g.yz*9.))*.35,fine=noise3(vW*190.);
  if(m==0.){ float wear=smoothstep(.60,.86,noise3(vW*vec3(5.,1.6,5.))*.65+noise3(vW*vec3(26.,9.,26.))*.42)*.75; c=mix(vec3(.265,.030,.014),vec3(.150,.018,.010),noise3(vW*2.1)); c*=.82+.3*noise3(vW*vec3(40.,3.,40.)); c=mix(c,vec3(.115,.055,.030),wear); rough=mix(.16,.42,wear); gloss=1.-.7*wear; n=normalize(n+.030*(vec3(noise3(vW*7.),0.,noise3(vW*7.+9.))-.5)); }
  else if(m==1.){ c=mix(vec3(.044,.023,.013),vec3(.150,.082,.044),grain); rough=.55; gloss=.25; }
  else if(m==2.){ c=vec3(.50,.415,.30)*(.80+.26*noise3(vW*1.6)+.10*fine); rough=.9; }
  else if(m==3.){ c=vec3(.215,.205,.185)*(.62+.45*noise3(vW*9.)+.30*fine); rough=.7; gloss=.15; }
  else if(m==4.){ metal=mix(vec3(.95,.60,.20),vec3(.62,.36,.12),smoothstep(.35,.75,noise3(vW*31.)*.6+noise3(vW*90.)*.4)); c=vec3(0.); rough=.28; gloss=1.; }
  else if(m==5.){ c=mix(vec3(.060,.020,.011),vec3(.170,.050,.022),grain); rough=.36; gloss=.6; }
  else if(m==6.){ c=vec3(.012,.010,.009); rough=.12; gloss=1.; }
  else if(m==7.){ c=mix(vec3(.030,.011,.007),vec3(.120,.040,.019),grain); rough=.20; gloss=.55; n=normalize(n+vec3(0.,0.,.03)*(grain-.5)); }
  else if(m==8.){ float e=.0022,h=carve(g.xy),hx=carve(g.xy+vec2(e,0.))-h,hy=carve(g.xy+vec2(0.,e))-h; vec3 ax=normalize(cross(vec3(0,1,0),n)); n=normalize(n-(ax*hx*(n.z>0.?1.:-1.)+vec3(0,1,0)*hy)*.0045/e*1.2); c=mix(vec3(.060,.018,.010),vec3(.160,.042,.018),grain); float gilt=smoothstep(.50,.95,h)*smoothstep(.36,.62,noise3(vW*21.)*.7+noise3(vW*75.)*.3)*.62; metal=vec3(.62,.34,.10)*gilt; c*=1.-gilt; rough=mix(.36,.32,gilt); gloss=.8; shut=.75+.25*h; }
  else if(m==9.){ float pat=smoothstep(.42,.75,noise3(vW*23.)*.6+noise3(vW*70.)*.4); metal=mix(vec3(.36,.215,.095),vec3(.13,.080,.042),pat); c=mix(vec3(.020,.012,.006),vec3(.030,.050,.038),pat*.6); rough=mix(.20,.42,pat); gloss=1.; n=normalize(n+.05*(vec3(noise3(vW*60.),noise3(vW*60.+4.),noise3(vW*60.+8.))-.5)); }
  else if(m==10.){ c=vec3(.42,.38,.33)*(.6+.6*fine); rough=.95; }
  else if(m==11.){ float w=.5+.5*sin(vG.x*900.)*sin(vG.y*900.); c=mix(vec3(.34,.026,.016),vec3(.46,.045,.022),w); rough=.40; gloss=.45; }
  else { gl_FragColor=vec4(vec3(3.4,.62,.10)*(1.5+1.6*max(-uBreath,0.)+.25*sin(uTime*2.3)),1.); return; }
  float lit=sunlit(vW,.0011,.018),nl=max(dot(n,uSun),0.); vec3 sun=sunColour(),h=normalize(uSun+v); float nv=max(dot(n,v),0.);
  float under=smoothstep(0.,.10,vW.y)*.35+.65; // where things stand on the floor it is darker
  vec3 amb=vW.z<-.10?sky(n)*mix(.35,.9,smoothstep(-.4,-2.,vW.z)):bounce(vW,n); vec3 col=c*(amb*1.0*under*shut+sun*nl*lit*.32+flames(vW,n));
  float fr=f0+(1.-f0)*pow(1.-nv,5.)*(1.-rough*.8); vec3 F=metal+(1.-metal)*fr*gloss; vec3 r=reflect(-v,n); vec3 env=vW.z<-.10?sky(r):room(vW,r,rough*.5); col+=F*env*(m==9.||m==4.?1.25:1.)*shut*under; float a2=sq(rough*rough+.02),d_=sq(max(dot(n,h),0.))*(a2-1.)+1.; col+=F*sun*nl*lit*min(a2/(3.14*d_*d_),40.)*.22;
  for(int i=0;i<2;i++){ vec3 L=uFlame[i].xyz-vW; float l=length(L); vec3 hf=normalize(L/l+v); float q=sq(max(dot(n,hf),0.))*(a2-1.)+1.; col+=F*vec3(1.,.5,.17)*uFlame[i].w*max(dot(n,L/l),0.)*min(a2/(3.14*q*q),30.)*.030/(l*l*3.+.06); }
  gl_FragColor=vec4(air(col,vW),1.); }`;
const at = () => ({ uPlace: { value: new T.Matrix4() } });
export const solid = (geometry, extra) => thing(geometry, { vert: VERT, frag: SURFACE, own: at(), ...extra });

// ---------------------------------------------------------------- one leaf of a door. x from 0 to w, y from 0 to h
function lattice(g, x0, y0, x1, y1, m = M.lattice, t = .013, d = .030, z = .004) {
  const bar = (ax, ay, bx, by) => g.box([(ax + bx) / 2, (ay + by) / 2, z], [Math.max(t, bx - ax), Math.max(t, by - ay), d], m, .003), frame = (a, b, c, e) => { bar(a, b, c, b); bar(a, e, c, e); bar(a, b, a, e); bar(c, b, c, e); };
  const w = x1 - x0, h = y1 - y0, step = Math.min(w, h) / 7.2, n = w > h * 1.6 || h > w * 1.6 ? 2 : 2; for (let i = 1; i <= n; i++) { const k = step * i * 1.05; frame(x0 + k, y0 + k, x1 - k, y1 - k); }
  for (let i = 0; i < n; i++) { const a = step * i * 1.05, b = step * (i + 1) * 1.05, along = (L, s0, put) => { const c = Math.max(2, Math.round((L - 2 * b) / (step * 2.1))); for (let k = 0; k <= c; k++) if ((k + i) % 2 === 0) put(s0 + b + (L - 2 * b) * k / c); }; along(w, x0, x => { bar(x, y0 + a, x, y0 + b); bar(x, y1 - b, x, y1 - a); }); along(h, y0, y => { bar(x0 + a, y, x0 + b, y); bar(x1 - b, y, x1 - a, y); }); }
}
function door(w, h) {
  const g = gather(), s = .062, d = .052, low = .80, belt = 1.00; g.box([s / 2, h / 2, 0], [s, h, d], M.lattice, .008).box([w - s / 2, h / 2, 0], [s, h, d], M.lattice, .008); for (const [y, t] of [[.05, .10], [low, .058], [belt, .058], [h - .035, .07]]) g.box([w / 2, y, 0], [w - 2 * s, t, d], M.lattice, .008);
  g.box([w / 2, (low + .07) / 2, 0], [w - 2 * s, low - .13, .018], M.carved, .002).box([w / 2, (low + belt) / 2, 0], [w - 2 * s, belt - low - .05, .018], M.lattice, .002).box([w / 2, (low + belt) / 2, .010], [w * .66, .070, .014], M.lattice, .006).box([w / 2, (low + belt) / 2, .016], [w * .60, .040, .012], M.rose, .005); lattice(g, s, belt + .03, w - s, h - .07); return g.done();
}
const PAPER_FRAG = /* glsl */`varying vec3 vW,vN; varying vec2 vP; void main(){ vec3 v=normalize(uCam-vW); float inside=step(0.,dot(v,normalize(vN))); vec3 o=vW+uSun*.10; float near_=sunSoft(o,.0006,.030),far_=sunlit(o,.0006,.16); float s=mix(near_,far_,.22);
  float f=noise(vP*vec2(38.,9.))*.5+noise(vP*vec2(11.,52.))*.5,b=noise(vP*3.1),k=noise(vP*160.); vec3 t=vec3(1.,.640,.300)*(.72+.22*f+.22*b+.06*k); t*=mix(.62,1.,smoothstep(1.0,2.5,vW.y)); t=mix(t,t*vec3(.86,.70,.52),smoothstep(.62,.9,noise(vP*1.3+7.))*.6);
  float mu=max(dot(-v,uSun),0.); vec3 through=t*(sunColour()*(.046+.120*pow(mu,5.)+.20*pow(mu,34.)+.55*pow(mu,420.))*s+mix(vec3(.30,.32,.40),vec3(.44,.40,.36),uDay)*.24); vec3 back=t*(sky(vec3(0.,.2,-1.))*.30+sunColour()*.035*s); vec3 c=mix(back,through+t*(bounce(vW,vec3(0,0,1))*.30+flames(vW,vec3(0,0,1))),inside); gl_FragColor=vec4(c,1.); }`;
const paperOn = (x0, y0, x1, y1) => { const g = new T.PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, -.016); return g; };
const paper = (g, own = at()) => thing(g, { vert: `uniform mat4 uPlace; varying vec3 vW,vN; varying vec2 vP; vec3 place(){ vW=(uPlace*vec4(position,1.)).xyz; vN=mat3(uPlace)*normal; vP=position.xy+uPlace[3].xy; return vW; }`, frag: PAPER_FRAG, own });

export function createRoom() {
  const g = gather(), H = HALL, meshes = [];
  // columns, on stone drums; the inner pair stands taller
  for (const x of FRONT) for (const [z, r, top] of [[0, COLUMN, 3.8], [4.4, INNER, roof(4.4) - .1]]) { g.lathe([x, 0, z], [[r * 1.62, 0], [r * 1.66, .02], [r * 1.72, .07], [r * 1.60, .125], [r * 1.38, .15], [r * 1.30, .165], [r, .166]], M.stone, 48); g.lathe([x, .165, z], [[r * .985, 0], [r, .3], [r * 1.0, 1.4], [r * .965, top - .165]], M.lacquer, 48); g.lathe([x, .165, z], [[r + .001, 0], [r + .006, .004], [r + .006, .045], [r + .001, .05]], M.gold, 48); }
  // the front: sill, rails, posts beside the doors, the band under the roof
  g.box([0, H.sill / 2, 0], [2 * H.x, H.sill, .15], M.lattice, .012).box([0, (H.door + H.rail) / 2 + .01, 0], [2 * H.x, .13, .13], M.lattice, .01).box([0, H.light + .02, 0], [2 * H.x, .08, .11], M.lattice, .01).box([0, 3.69, .02], [2 * H.x, .22, .20], M.lacquer, .02).box([0, 3.60, .125], [2 * H.x, .012, .012], M.gold, .003).box([0, 3.775, .125], [2 * H.x, .012, .012], M.gold, .003).box([0, 3.98, -.03], [2 * H.x, .40, .05], M.timber, .002);
  const post = (x, w) => g.box([x, 1.82, 0], [w, 3.4, .12], M.lattice, .01); for (const s of [-1, 1]) { post(s * (BAY + .025), .045); post(s * (SIDE.from - .04), .07); post(s * 6.03, .08); for (let i = 1; i < 4; i++) g.box([s * (SIDE.from + i * SIDE.leaf), 3.25, 0], [.05, .45, .07], M.lattice, .008); g.box([s * 6.8, 1.9, 0], [1.1, 3.8, .10], M.plaster, .01); } for (const x of [-1.02, 0, 1.02]) g.box([x, 3.25, 0], [.05, .45, .07], M.lattice, .008);
  const lights = [-2.04, -1.02, 0, 1.02].map(x => [x, x + 1.02]); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) lights.push(s > 0 ? [SIDE.from + i * SIDE.leaf, SIDE.from + (i + 1) * SIDE.leaf] : [-SIDE.from - (i + 1) * SIDE.leaf, -SIDE.from - i * SIDE.leaf]);
  for (const [a, b] of lights) { const x0 = a + .025, x1 = b - .025, n = 7; for (let i = 1; i < n; i++) g.box([x0 + (x1 - x0) * i / n, 3.25, 0], [.012, .43, .030], M.lattice, .003); for (const y of [3.17, 3.35]) g.box([(x0 + x1) / 2, y, 0], [x1 - x0, .012, .030], M.lattice, .003); }
  // beams, and rafters up to the ridge
  g.box([0, 4.55, 4.4], [2 * H.x, .40, .28], M.timber, .03); for (const x of FRONT) g.box([x, 3.66, 2.2], [.20, .30, 4.4], M.timber, .03).box([x, roof(6.7) - .5, 6.8], [.22, .34, 4.8], M.timber, .03); for (const z of [1.5, 3, 6, 7.6]) g.tube([[-H.x, roof(z) - .12, z], [H.x, roof(z) - .12, z]], () => .085, M.timber, 14);
  const pitch = Math.atan(.42), run = 4.6 / Math.cos(pitch); for (let x = -7.05; x <= 7.06; x += .235) g.box([x, roof(2.3) + .005 - .04, 2.3], [.075, .07, run], M.timber, .02, ['x', -pitch]).box([x, roof(6.9) - .035, 6.9], [.075, .07, run], M.timber, .02, ['x', pitch]).box([x, roof(-.62) - .03, -.60], [.075, .07, 1.36], M.timber, .02, ['x', -pitch]);
  g.box([0, roof(2.3) + .045, 2.3], [2 * H.x, .02, run + .1], M.timber, .002, ['x', -pitch]).box([0, roof(6.9) + .045, 6.9], [2 * H.x, .02, run + .1], M.timber, .002, ['x', pitch]).box([0, roof(-.62) + .045, -.60], [2 * H.x + 2, .02, 1.36], M.timber, .002, ['x', -pitch]);
  for (const s of [-1, 1]) g.box([s * (H.x + .05), 2.6, 5], [.1, 5.4, 10], M.plaster, .001).box([s * (H.x - .02), .5, 5], [.03, 1, 10], M.lacquer, .005); g.box([0, 2.6, 10.05], [2 * H.x, 5.4, .1], M.plaster, .001);
  g.box([0, -.10, -.90], [2 * H.x + 3, .20, 1.65], M.stone, .015).box([0, -.26, -1.95], [6.2, .16, .46], M.stone, .015).box([0, -.40, -2.35], [6.8, .14, .46], M.stone, .015); meshes.push(solid(g.done()));
  // the doors
  const h = H.door - H.sill, wide = door(LEAF, h), sheet = paperOn(.062, 1.03, LEAF - .062, h - .07), leaves = [0, 1, 2, 3].map(() => { const own = at(), wood = thing(wide, { vert: VERT, frag: SURFACE, own }), p = paper(sheet, own); meshes.push(wood, p); return own.uPlace.value; });
  const small = door(SIDE.leaf, h), pane = paperOn(.062, 1.03, SIDE.leaf - .062, h - .07); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const own = at(); own.uPlace.value.makeTranslation(s > 0 ? SIDE.from + i * SIDE.leaf : -SIDE.from - (i + 1) * SIDE.leaf, H.sill, 0); meshes.push(thing(small, { vert: VERT, frag: SURFACE, own }), paper(pane, own)); }
  const X = new T.Vector3(), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3();
  function swing(open) { leaves.forEach((m, i) => { const l = leaf(i, open); X.set(l.dir[0], 0, l.dir[1]); Z.crossVectors(X, Y); m.makeBasis(X, Y, Z).setPosition(l.x, H.sill, l.z); if (Z.z < 0 && open < 2) { /* seen from behind: turned so that the lattice still faces the room */ X.negate(); Z.negate(); m.makeBasis(X, Y, Z).setPosition(l.x + l.dir[0] * LEAF, H.sill, l.z + l.dir[1] * LEAF); } }); } swing(0);
  return { meshes, swing };
}

// ---------------------------------------------------------------- the floor
export function createFloor(mirror, depth) {
  const g = new T.PlaneGeometry(2 * HALL.x, HALL.back); g.rotateX(-Math.PI / 2); g.translate(0, 0, HALL.back / 2);
  const own = { uMirror: { value: mirror }, uMirrorDepth: { value: depth }, uSeat: { value: SEATS.map(s => new T.Vector3(s.x, s.z, .33)) } };
  return thing(g, { cast: false, own, vert: 'varying vec3 vW; vec3 place(){ vW=position; return vW; }', frag: /* glsl */`varying vec3 vW; uniform sampler2D uMirror,uMirrorDepth; uniform vec3 uSeat[${SEATS.length}];
    float far(float z){ return .06*300./(300.-z*(300.-.06)); }
    void main(){ vec2 p=vW.xz; const float S=.575; vec2 q=p/S; q.x+=.5*mod(floor(q.y),2.); vec2 id=floor(q),f=fract(q); vec2 r=hash2(id+3.),e=min(f,1.-f)*S; float gap=min(e.x,e.y),foot=length(fwidth(p)),thin=min(1.,.0055/foot),joint=(1.-smoothstep(.0012,.0034+foot*.75,gap+(noise(p*60.)-.5)*.0016*thin))*min(1.,thin*1.6),edge=(1.-smoothstep(.002,.020,gap))*thin*thin;
      float a=noise(p*2.3+r*20.),b=noise(p*11.+r*9.),c_=noise(p*70.),walk=smoothstep(1.4,.2,abs(p.x))*.6; float worn=clamp(a*.62+b*.38+walk*.25,0.,1.); vec3 c=mix(vec3(.030,.030,.031),vec3(.088,.076,.064),worn)*(.78+.44*r.x)*(.86+.28*c_); c=mix(c,vec3(.020,.016,.012),joint);
      vec3 v=normalize(uCam-vW); vec2 slope=(r-.5)*.012+(vec2(noise(p*5.+r*7.),noise(p*5.+31.))-.5)*.008+(vec2(b,noise(p*13.+5.))-.5)*.0022-normalize(f-.5+1e-4)*edge*.05; vec3 n=normalize(vec3(slope.x,1.,slope.y));
      float occ=1.; for(int i=0;i<${SEATS.length};i++){ float d=length(p-uSeat[i].xy)-uSeat[i].z; occ*=1.-.72*exp(-max(d,0.)*13.); } { vec2 d=max(abs(p-vec2(0.,${TABLE.z}))-vec2(${TABLE.w / 2},${TABLE.d / 2}),0.); occ*=1.-.50*exp(-length(d)*6.); }
      float lit=sunlit(vW,.0010,.012+.030*smoothstep(0.,7.,vW.z)); vec3 sun=sunColour(); vec3 col=c*(bounce(vW,vec3(0.,1.,0.))*1.05*occ+sun*uSun.y*lit*.62+flames(vW,vec3(0.,1.,0.))*occ);
      if(uGlow.w>.001){ float d=length(p-uGlow.xy); col+=c*vec3(1.6,.86,.30)*uGlow.w*(exp(-sq((d-.47)/.018))*7.+exp(-sq(d/.62))*1.6); }
      vec2 uv=gl_FragCoord.xy/uRes; float own_=far(gl_FragCoord.z); vec2 shift=slope*vec2(.9,1.6)*1.1; float behind=max(far(textureLod(uMirrorDepth,uv,0.).r)-own_,0.); shift*=clamp(behind*.55,.05,1.3); float rough=.045+.34*worn*worn+.7*joint,lod=clamp(log2(1.+min(behind,6.)*rough*26.*uRes.y/900./max(own_,.6)*1.6),0.,5.5);
      vec3 m=vec3(0.); for(int i=0;i<4;i++){ vec2 o=(vec2(float(i&1),float(i>>1))-.5)*exp2(lod)*1.5/uRes*vec2(1.,1.); vec3 t=textureLod(uMirror,uv+shift+o,max(lod-.6,0.)).rgb; m+=t; } m*=.25; m=m/max(1.-max(m.r,max(m.g,m.b)),.05);
      float nv=max(v.y,0.),fr=.12+.88*pow(1.-nv,2.5); fr*=(1.-.42*worn)*(1.-.9*joint); col+=m*fr*mix(1.,occ,.5); vec3 h=normalize(uSun+v); col+=sun*lit*fr*pow(max(dot(n,h),0.),90.)*.9; gl_FragColor=vec4(col,1.); }` });
}
