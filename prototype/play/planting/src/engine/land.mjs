// The hilltop itself: turf, the opened earth and its crumbs, stones, and the sky behind.
import * as T from '../../../koi-release/vendor/three.js';
import { thing, attribute, instanced, U, WET } from './light.mjs';
import { random } from '../tree.mjs';
import { hill } from '../earth.mjs'; import { easier, thinner } from '../../../ease.mjs';
const { sin, cos, abs, sign, max } = Math;

export function createSky() {
  const own = { uEye: { value: new T.Matrix4() }, uLens: { value: new T.Vector2(1, 1) } };
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { ...U, ...own }, depthWrite: false, depthTest: true, vertexShader: 'uniform mat4 uEye; uniform vec2 uLens; varying vec3 vD; void main(){ vD=(uEye*vec4(position.xy*uLens,-1.,0.)).xyz; gl_Position=vec4(position.xy,.999999,1.); }',
    fragmentShader: '' })); mesh.frustumCulled = false; mesh.renderOrder = -10; mesh.own = own; return mesh;
}
export const SKY_FRAG = `varying vec3 vD; void main(){ vec3 d=normalize(vD),c=vista(d,0.); float s=max(dot(d,uDisc),0.); float r=acos(min(s,1.)); c+=mix(vec3(3.,1.7,.8),vec3(15.,10.5,6.),uDay)*smoothstep(.0300,.0262,r)+mix(vec3(.55,.24,.12),vec3(1.5,.86,.42),uDay)*(exp(-r*9.)*.40+exp(-r*3.2)*.07); gl_FragColor=vec4(c,1.); }`;

const EARTH = /* glsl */`
vec3 earthColour(vec2 p,float fine,vec2 wet){ vec3 dry=mix(vec3(.105,.052,.026),vec3(.225,.124,.066),noise(p*21.)*.55+.45*fine); return dry*mix(vec3(1.),vec3(.40,.31,.26),smoothstep(.02,.85,wet.y)); }`;
export function createGround() {
  const plane = N => { const pos = [], idx = [], w = u => sign(u) * (abs(u) * .9 + abs(u) ** 2.6 * 8.4); for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = w(i / N * 2 - 1), z = w(j / N * 2 - 1) * .92 - .05; pos.push(x, 0, z); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); return g; };
  return easier(thing(plane(300), { cast: false, vert: `varying vec3 vW,vN; vec3 place(){ vec2 p=position.xz; float e=.012; vW=vec3(p.x,land(p),p.y); vN=normalize(vec3(land(p-vec2(e,0.))-land(p+vec2(e,0.)),2.*e,land(p-vec2(0.,e))-land(p+vec2(0.,e)))); return vW; }`,
    frag: `${WET}${EARTH} varying vec3 vW,vN;
float turf(vec2 p){ return noise(p*24.)*.5+noise(p*61.)*.32+noise(p*150.)*.18; } float grit(vec2 p){ float a=noise(p*46.),b=noise(p*112.); return abs(a-.5)*1.1+b*.42+noise(p*260.)*.22; }
void main(){ vec2 p=vW.xz; vec3 v=normalize(uCam-vW),n=normalize(vN); float m=earthMask(p),far=length(uCam-vW),e=.0022*max(1.,far*.7); vec2 wet=wetAt(p)*m; float fade=smoothstep(7.,2.,far);
  float t0=turf(p),g0=grit(p); vec2 gt,gg; if(uLite>.5){ vec2 a=dFdx(p),b=dFdy(p); float k=a.x*b.y-a.y*b.x; k=abs(k)<1e-12?1e-12:k; vec2 u=vec2(dFdx(t0),dFdy(t0)); gt=clamp(vec2(u.x*b.y-u.y*a.y,u.y*a.x-u.x*b.x)/k,-60.,60.)*.010; } else gt=vec2(turf(p+vec2(e,0.))-t0,turf(p+vec2(0.,e))-t0)/e*.010; gg=vec2(0.); if(uLite<.5||m>0.) gg=vec2(grit(p+vec2(e,0.))-g0,grit(p+vec2(0.,e))-g0)/e*.0078; gg*=(1.-.45*uTamp)*(1.-.45*smoothstep(.1,.8,wet.x)); vec2 gr=mix(gt,gg,m)*fade; n=normalize(n-vec3(gr.x,0.,gr.y));
  vec3 moss=mix(vec3(.018,.026,.005),vec3(.075,.092,.014),t0); moss=mix(moss,vec3(.150,.110,.040),smoothstep(.52,.78,noise(p*3.1+7.))*.6); moss=mix(moss,vec3(.26,.14,.035),uSeason*.30*t0); vec3 c=mix(moss,earthColour(p,g0,wet),m);
  float s=sunlit(vW,.0030,.0034)*dapple(vW),occl=mix(mix(.55,1.,t0),mix(.50,1.,smoothstep(.15,.62,g0)),m); vec3 sun=sunColour(); float back=pow(max(dot(-v,uDisc),0.),4.);
  vec3 col=c*(sun*max(dot(n,uSunDir),0.)*.62*s+skyFrom(n)*occl)+(1.-m)*pow(c,vec3(.75))*sun*vec3(1.,.95,.4)*back*.10*s;
  float slick=smoothstep(.03,.55,wet.x)*.95+smoothstep(.45,1.,wet.y)*.22; vec3 nn=normalize(mix(n,vN,smoothstep(.15,.9,wet.x)*.75)); float fr=.03+.75*pow(1.-max(dot(nn,v),0.),4.); vec3 r=reflect(-v,nn); r.y=abs(r.y); vec3 mir=vista(r,3.5); mir=mix(vec3(dot(mir,vec3(.3,.6,.1))),mir,.45)*vec3(1.12,.94,.72); col=mix(col,mir,clamp(slick*fr*1.3,0.,.85)); col+=sun*slick*(pow(max(dot(nn,normalize(uSunDir+v)),0.),180.)*.9+pow(max(dot(nn,normalize(uSunDir+v)),0.),30.)*.05)*s;
  float d=length(p-uBed.xy)+(noise(p*7.)-.5)*.02; float ring=exp(-sq((d-.235)/.011))*.80+exp(-sq((d-.235)/.050))*.20+smoothstep(.235,.0,d)*.07; col+=vec3(1.75,1.05,.40)*ring*uRing*(.80+.20*sin(uTime*1.7));
  gl_FragColor=vec4(air(col,vW),1.); }` }), () => plane(150));
}
function lump(detail, seed, rough) { const g = new T.IcosahedronGeometry(1, detail), p = g.attributes.position, s = seed; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + rough * (sin(x * 3.1 + s) * cos(z * 2.7 + s * 2) * .5 + sin(y * 5.3 + s * 3) * sin(x * 4.1 - s) * .3 + cos(z * 7.7 + y * 6.1 + s) * .2); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); const n = g.attributes.normal, sum = new Map(), key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e4)).join(); for (let i = 0; i < p.count; i++) { const k = key(i), m = sum.get(k) || [0, 0, 0]; m[0] += n.getX(i); m[1] += n.getY(i); m[2] += n.getZ(i); sum.set(k, m); } for (let i = 0; i < p.count; i++) { const m = sum.get(key(i)), l = Math.hypot(...m) || 1; n.setXYZ(i, m[0] / l, m[1] / l, m[2] / l); } return g; }
export const createCrumbs = count => thinner(crumbs(count), () => lump(0, 2, 1.05));
function crumbs(count = 5200) {
  const g = instanced(lump(2, 2, 1.05), count), rnd = random(5), seat = new Float32Array(count * 4), hang = new Float32Array(count * 2); for (let i = 0; i < count; i++) { const a = rnd() * 6.283, r = .53 * Math.sqrt(rnd()) ** .92, big = rnd(); seat.set([cos(a) * r, sin(a) * r, .0022 + .0062 * big ** 3.2 + (big > .99 ? .006 : 0), rnd()], i * 4); hang.set([rnd() * 6.28, rnd()], i * 2); }
  attribute(g, 'aSeat', 4, seat); attribute(g, 'aHang', 2, hang);
  return thing(g, { vert: `attribute vec4 aSeat; attribute vec2 aHang; varying vec3 vW,vN; varying vec2 vS; vec3 place(){ vec2 q=uBed.xy+aSeat.xy; float m=earthMask(q),k=aSeat.z*smoothstep(.12+.3*aHang.y,.55+.3*aHang.y,m)*smoothstep(0.,.3,uBed.z); float a=aHang.x,c=cos(a),s=sin(a),b=aHang.y*6.; vec3 p=position,n=normal; p.xy=mat2(c,s,-s,c)*p.xy; n.xy=mat2(c,s,-s,c)*n.xy; p.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.yz; n.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*n.yz; p.y*=1.-.35*uTamp; vW=vec3(q.x,land(q)+k*mix(.55,.18,uTamp),q.y)+p*k; vN=n; vS=vec2(aSeat.w,m); return vW; }`,
    frag: `${WET}${EARTH} varying vec3 vW,vN; varying vec2 vS; void main(){ vec3 n=normalize(vN),v=normalize(uCam-vW); vec2 wet=wetAt(vW.xz); float g=noise3(vW*190.); n=normalize(n+(vec3(noise3(vW*150.),noise3(vW*150.+9.),noise3(vW*150.+19.))-.5)*1.1); vec3 c=earthColour(vW.xz,g*.8+.2,wet)*(.70+.65*vS.x); float s=sunlit(vW,.0024,.0030)*dapple(vW); vec3 sun=sunColour(); vec3 col=c*(sun*max(dot(n,uSunDir),0.)*.70*s+skyFrom(n)*(.55+.45*n.y)); float w=smoothstep(.2,.9,wet.y)*.5+smoothstep(.05,.6,wet.x)*.7; col+=(sun*pow(max(dot(n,normalize(uSunDir+v)),0.),34.)*.20*s+vista(reflect(-v,n)*vec3(1.,sign(reflect(-v,n).y),1.),5.)*(.02+.18*pow(1.-max(dot(n,v),0.),4.)))*w; gl_FragColor=vec4(air(col,vW),1.); }` });
}
export function createStones(list) {
  const g = instanced(lump(12, 1.3, .30), list.length), seat = [], hang = []; list.forEach(([x, z, r, f], i) => { seat.push(x, z, r, f); hang.push(i * 1.9, i * .37 % 1); }); attribute(g, 'aSeat', 4, seat); attribute(g, 'aHang', 2, hang);
  return thing(g, { vert: `attribute vec4 aSeat; attribute vec2 aHang; varying vec3 vW,vN; vec3 place(){ float c=cos(aHang.x),s=sin(aHang.x); vec3 p=position,n=normal; p.xz=mat2(c,s,-s,c)*p.xz; n.xz=mat2(c,s,-s,c)*n.xz; float r=(noise3(p*2.3+aHang.y*9.)-.5)*.34; p*=1.+r; p.y*=aSeat.w; n.y/=aSeat.w; vW=vec3(aSeat.x,hill(aSeat.xy)+aSeat.z*aSeat.w*.35,aSeat.y)+p*aSeat.z; vN=normalize(n); return vW; }`,
    frag: `varying vec3 vW,vN; void main(){ vec3 n=normalize(vN),v=normalize(uCam-vW); float a=noise3(vW*7.),b=noise3(vW*38.),d=noise3(vW*130.),e=noise3(vW*410.); vec3 c=mix(vec3(.120,.100,.080),vec3(.345,.290,.230),a*.55+b*.45)*(.55+.45*d+.45*e); c*=1.-.62*smoothstep(.055,.0,abs(noise3(vW*5.5+b*.22)-.5)); c=mix(c,vec3(.42,.30,.13)*(.6+.7*e),smoothstep(.60,.70,noise3(vW*23.+4.)*.7+.3*d)*.55); float m=smoothstep(.45,.78,n.y*.62+noise3(vW*5.+2.)*.62); m=smoothstep(.25,.75,m+(d*.5+e*.5-.5)*.7); vec3 mo=mix(vec3(.040,.060,.010),vec3(.120,.138,.020),d*.6+e*.4); c=mix(c,mo,m); n=normalize(n+(vec3(b,noise3(vW*38.+7.),noise3(vW*38.+17.))-.5)*mix(.45,.5,m)+(vec3(d,noise3(vW*130.+7.),noise3(vW*130.+17.))-.5)*mix(.50,.8,m)+(vec3(e,noise3(vW*410.+7.),noise3(vW*410.+17.))-.5)*mix(.35,.9,m)); float s=sunlit(vW,.003,.004)*dapple(vW); vec3 sun=sunColour(); gl_FragColor=vec4(air(c*(sun*max(dot(n,uSunDir),0.)*.62*s+skyFrom(n)*vec3(1.08,.97,.84))+m*mo*sun*pow(1.-max(dot(vN,v),0.),3.)*.35*s,vW),1.); }` });
}
// The earth the seedling arrives with.
export function createRoots(base) {
  return thing(lump(9, 4.1, .30), { own: { uBase: { value: base } }, vert: `uniform vec4 uBase; varying vec3 vW,vN; vec3 place(){ vec3 p=position; p*=1.+(noise3(p*3.)-.5)*.5+(noise3(p*9.)-.5)*.22; p.y=p.y*.74-.62; vW=uBase.xyz+p*vec3(.066,.066,.066); vN=normal; return vW; }`,
    frag: `varying vec3 vW,vN; void main(){ vec3 n=normalize(vN+(vec3(noise3(vW*120.),noise3(vW*120.+9.),noise3(vW*120.+19.))-.5)*1.3); float g=noise3(vW*75.); vec3 c=mix(vec3(.070,.040,.024),vec3(.190,.118,.070),g); float root=smoothstep(.030,.008,abs(noise3((vW-uCam*0.)*vec3(38.,11.,38.))-.5)); c=mix(c,vec3(.34,.215,.120),root*.6); float s=sunlit(vW,.003,.004); gl_FragColor=vec4(air(c*(sunColour()*max(dot(n,uSunDir),0.)*.62*s+skyFrom(n)),vW),1.); }` });
}
