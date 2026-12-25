// What one sees of the water and the sand: one surface from the visitor's feet to the horizon.
import * as T from '../../../koi-release/vendor/three.js';
import { pass, target, once } from '../../../koi-release/src/engine/forge.mjs';
import { easier } from '../../../ease.mjs'; import { thing, U, COMMON } from './light.mjs';
// Rows lie parallel to the shore, close together where waves break and wide apart far out.
function sheet(rows, cols) {
  const g = new T.BufferGeometry(), at = new Float32Array(rows * cols * 3), ix = new Uint32Array((rows - 1) * (cols - 1) * 6); let n = 0;
  for (let j = 0; j < rows; j++) { const v = j / (rows - 1), d = v < .80 ? 1.0 * Math.pow(27, Math.pow(v / .80, .72)) : 27 * Math.pow(60, (v - .80) / .20); for (let i = 0; i < cols; i++) { at[n++] = i / (cols - 1) * 2 - 1; at[n++] = d; at[n++] = 0; } }
  n = 0; for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) { const a = j * cols + i; ix.set([a, a + 1, a + cols, a + 1, a + cols + 1, a + cols], n); n += 6; }
  g.setAttribute('position', new T.BufferAttribute(at, 3)); g.setIndex(new T.BufferAttribute(ix, 1)); return g;
}
export function createShore(renderer) {
  // baked once, and repeating: the lace of foam (two sizes of cell walls), small bubbles, and small ripples as slopes
  const lace = target(1024, 1024, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), ripple = target(1024, 1024, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); for (const t of [lace, ripple]) t.texture.wrapS = t.texture.wrapT = T.RepeatWrapping;
  const cells = pass(`${COMMON} varying vec2 vUv; vec2 h2(vec2 i,float n){ return hash2(mod(i,n)+n*1.7); }
    float walls(vec2 p,float n){ p*=n; vec2 i=floor(p),f=p-i,mr,mg; float md=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),r=g+h2(i+g,n)-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } } md=9.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ vec2 g=mg+vec2(x,y),r=g+h2(i+g,n)-f; if(dot(mr-r,mr-r)>1e-5) md=min(md,dot(.5*(mr+r),normalize(r-mr))); } return md; }
    float tile(vec2 p,float n){ p*=n; vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(hash1(mod(i,n)),hash1(mod(i+vec2(1,0),n)),f.x),mix(hash1(mod(i+vec2(0,1),n)),hash1(mod(i+vec2(1,1),n)),f.x),f.y); }
    void main(){ vec2 w=vec2(tile(vUv,8.)+.5*tile(vUv,16.),tile(vUv+.37,8.)+.5*tile(vUv+.37,16.))-.75; vec2 p=vUv+w*.050; gl_FragColor=vec4(walls(p,7.),walls(p+w*.02,19.),walls(p,52.),tile(vUv,10.)*.5+tile(vUv,22.)*.3+tile(vUv,47.)*.2); }`, { ...U });
  const slopes = pass(`${COMMON} varying vec2 vUv; float tile(vec2 p,float n){ p*=n; vec2 i=floor(p),f=p-i; f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(hash1(mod(i,n)),hash1(mod(i+vec2(1,0),n)),f.x),mix(hash1(mod(i+vec2(0,1),n)),hash1(mod(i+vec2(1,1),n)),f.x),f.y); }
    float up(vec2 p){ return tile(p*vec2(1.,1.),9.)*1.+tile(p+.3,21.)*.42+tile(p+.7,45.)*.17+tile(p+.1,93.)*.06; } float grit(vec2 p){ return tile(p,512.)*.6+tile(p+.4,256.)*.7+tile(p+.2,120.)*.8; }
    void main(){ float e=1./1024.; gl_FragColor=vec4((up(vUv+vec2(e,0.))-up(vUv-vec2(e,0.)))*9.,(up(vUv+vec2(0.,e))-up(vUv-vec2(0.,e)))*9.,grit(vUv+vec2(e,0.))-grit(vUv-vec2(e,0.)),grit(vUv+vec2(0.,e))-grit(vUv-vec2(0.,e))); }`, { ...U });
  once(() => { cells.run(renderer, lace); slopes.run(renderer, ripple); });
  const own = { uLace: { value: lace.texture }, uRipple: { value: ripple.texture }, uTwin: { value: null }, uWide: { value: 1 }, uTwinSize: { value: new T.Vector2(1, 1) }, uView: { value: new T.Matrix4() } };
  const mesh = thing(sheet(760, 420), { own, raw: true, side: T.DoubleSide, defines: { PANORAMA: 1 },
    vert: `uniform float uWide; varying vec3 vW; float far_(vec2 p){ return smoothstep(SEA.y+3.4,SEA.y+.6,p.y); }
      vec3 place(){ float d=position.y; vec2 p=vec2(uCam.x+position.x*(d*uWide+1.),uCam.z-d); vec4 s=textureLod(uSea,clamp(seaUv(p),.002,.998),0.); float b=bedAt(p); float in_=step(p.y,SEA.y+SEA.w); float y=b+(s.b>.0009?s.b:0.)*in_; if(uOpen>.5) y=mix(uLevel,y,smoothstep(SEA.y+SEA.w,SEA.y+SEA.w-.6,p.y)); float t=uLevel+.018*sin(uTime*1.05+p.x*.10)*(1.-uOpen)*smoothstep(60.,14.,-p.y); y=mix(y,t,far_(p)); vW=vec3(p.x,y,p.y); return vW; }`,
    frag: `varying vec3 vW; uniform sampler2D uLace,uRipple,uTwin; uniform vec2 uTwinSize; ${'' /* sand, wet sand, a skin of water, and the sea */}
      vec2 chop(vec2 p,float a){ float t=uTime; vec2 g=(textureLod(uRipple,p*.115+vec2(t*.010,t*.016),a).rg+textureLod(uRipple,p.yx*.21+vec2(-t*.021,t*.012),a+.9).gr*.7); return g+(uLite>.5?vec2(0.):textureLod(uRipple,p*.55+vec2(t*.04,-t*.05),a+2.2).rg*.35); }
      void main(){ vec2 p=vW.xz; vec3 v=uCam-vW; float dist=length(v); v/=dist;
        // no water inside the boat: the same lines that built the hull say where that is
        { vec3 o=(uBoatIn*vec4(vW,1.)).xyz; float t=o.x/2.05; if(abs(t)<.995&&abs(o.z)<.64){ float a=abs(t),b=.64*(t>0.?pow(max(1.-pow(a,2.5),0.),.74):1.-.42*pow(a,2.4)),k=t>0.?.56*pow(a,3.4):.17*pow(a,2.6),r=.47+(t>0.?.37*pow(a,2.3):.17*t*t),y=clamp((o.y-k)/(r-k),0.,1.); float c=1.-pow(y,1.2195),s=sqrt(max(1.-c*c,0.)); if(o.y>k&&abs(o.z)<b*pow(s,.62)-.012) discard; } }
        vec2 q=clamp(seaUv(p),.001,.999); float out_=smoothstep(SEA.y+3.4,SEA.y+.6,p.y); vec4 s=texture(uSea,q),f=texture(uFoam,q); f=mix(f,vec4(0.),out_); f*=smoothstep(.0,.03,q.x)*smoothstep(1.,.97,q.x)*.5+.5; f.rga*=smoothstep(.992,.965,q.y); float h=mix(s.b,uLevel+1.1,out_); vec2 g=mix(s.rg,vec2(0.),out_)*(1.-uOpen*smoothstep(.965,.992,q.y));
        float px=dist*dist*.0011/max(uCam.y,.3)*(900./uRes.y),lod=clamp(log2(max(dist*.0011*(900./uRes.y)*4.,1e-4)*.115*1024.),0.,9.);
        float wet=smoothstep(.0009,.007,h),deep=smoothstep(.01,.30,h);
        // ripples: strong where the sea is alive, almost none when the night is still. Far away they become a soft smear
        float wind=mix(.055,.020,clamp(uCalm,0.,1.))*mix(1.,.30,uOpen); vec2 c=chop(p,lod*.8)*wind*(.18+.82*deep); float smear=wind*(.10+.75*(1.-exp(-dist*.022)));
        vec3 n=normalize(vec3(-g.x-c.x,1.,-g.y-c.y)); vec3 r=reflect(-v,n); r.y=abs(r.y)+.0015; r=normalize(r);
        // sand
        vec4 gr=texture(uRipple,p*.85),gr2=texture(uRipple,p*.29); float speck=hash1(floor(p*420.)),near_=smoothstep(9.,2.5,dist); float marks=sin((p.y*1.0+.22*sin(p.x*1.3)+.35*noise(p*.8))*34.)*.5; marks*=smoothstep(.35,.75,noise(p*.42+3.))*smoothstep(-6.,1.,p.y); vec3 ns=normalize(vec3(-g.x-(gr.b+gr2.b)*.42*near_-c.x*.3,1.,-g.y-(gr.a+gr2.a)*.42*near_-marks*.045));
        float damp=clamp(f.b,0.,1.); damp=max(damp,smoothstep(.10,.0,vW.y-uLevel-.02)*.8); float film=smoothstep(.45,.98,f.b+.10*(noise(p*1.7)-.5));
        vec3 dry=vec3(.36,.29,.225)*(.80+.34*noise(p*3.1)+.16*(speck-.5)*near_),sand=mix(dry,dry*vec3(.30,.31,.36),damp);
        vec3 a=uLamp-vW; float r2=dot(a,a); a/=sqrt(r2); vec3 lamp=LAMPC*uFlick/(r2+.06);
        // the boat keeps the lantern's light from the sand beneath it
        float shade_=1.; { vec3 o=(uBoatIn*vec4(vW,1.)).xyz,l=(uBoatIn*vec4(uLamp,1.)).xyz; float k=(.50-o.y)/(l.y-o.y); vec2 m=mix(o.xz,l.xz,clamp(k,0.,1.)); float e=length(m/vec2(2.0,.60*(1.-.32*sq(m.x/2.)))); shade_=smoothstep(.93,1.10+.10*max(o.y+.1,0.),e); float under=length(o.xz/vec2(2.05,.62)); shade_*=mix(1.,smoothstep(.62,1.16,under),1.-uOpen); }
        vec3 up=dusk(vec3(0.,1.,0.)); vec3 west=dusk(vec3(.06,.05,-1.)); float ao=1.; if(uOpen<.5){ vec3 o=(uBoatIn*vec4(vW,1.)).xyz; ao=mix(.10,1.,smoothstep(.45,1.45,length(o.xz/vec2(2.05,.62)))); } vec3 col=sand*((up*1.5+west*.42*max(.35-ns.z*2.,0.))*ao+lamp*max(dot(ns,a),0.)*shade_);
        // the light of the breaking water falls on the sand around it
        vec3 spill=smoothstep(.992,.90,q.y)*seaBlue((textureLod(uFoam,q,4.5).g*.55+textureLod(uFoam,q,6.).g*.75)*1.25); col+=sand*spill*(1.-out_)*1.5;
        // under water
        vec3 body=mix(vec3(.030,.075,.150),vec3(.0024,.0075,.0200),clamp(uNight,0.,1.)); vec3 through=exp(-h*vec3(5.2,2.6,1.7)*1.2); vec3 under_=col*through*.8+body*(1.-through)*(.6+.8*up.b); under_+=spill*(1.-through)*.10*(1.-out_);
        col=mix(col,under_,wet);
        // what is mirrored: the sky, and in front of it the boat, the rocks and the whale
        vec3 nn=normalize(mix(ns,n,max(wet,film*.92))); float nv=max(dot(nn,v),0.); float fr=mix(.021,.09,clamp(uNight,0.,1.)*wet)+.95*pow(1.-nv,5.); float rough=mix(.05,smear,wet); vec3 rr=reflect(-v,nn); float back=smoothstep(-.1,.6,rr.z); rr.y=abs(rr.y)+.0015; vec3 sky=mirrored(normalize(rr),rough)*(1.-.75*back);
        vec2 bend=vec2(nn.x,(nn.z)*.5)*min(6./dist,1.1); vec4 clip=projectionMatrix_*vec4(vW.x+bend.x*.9,uLevel,vW.z,1.); vec2 tv=clip.xy/clip.w*.5+.5; tv.y-=(nn.z+(1.-wet)*-.0)*.35*min(4./dist,1.); vec4 twin=vec4(0.); float ts=clamp(rough*26.*min(8./dist,1.),0.,1.); for(int i=0;i<5;i++){ float o=(float(i)-2.); twin+=textureLod(uTwin,tv+vec2(o*.0012,o*.006)*ts*2.,ts*2.)*.2; } if(vW.y>uLevel+.16) twin*=smoothstep(.34,.16,vW.y-uLevel);
        sky=mix(sky,twin.rgb/max(twin.a,1e-3),clamp(twin.a,0.,1.)); if(uOpen<.5) sky*=mix(.18,1.,smoothstep(.75,1.35,length((uBoatIn*vec4(vW,1.)).xz/vec2(2.05,.62)))); float shine=max(wet,film*.75); col=mix(col,sky,fr*shine);
        // the lantern's own path across the water
        float path=ggx(nn,v,a,mix(.30,.075+smear*1.6,max(wet,film))); col+=lamp*max(dot(nn,a),0.)*min(path,38.)*(.02+.98*pow(1.-max(dot(normalize(a+v),v),0.),5.))*shine*shade_*.55;
        // foam: a net that tears as it thins out
        vec2 w=texture(uWay,q).rg,l=p-w+vec2(0.,vW.y*1.3); float lf=clamp(lod-1.,0.,8.); vec4 L1=textureLod(uLace,l*.42,lf+1.),L2=textureLod(uLace,l*1.15+.3,lf+2.4); vec4 L3=textureLod(uLace,l*2.3+vec2(.6,uTime*.02),lf+3.2); float net=min(1.,min(.10+L1.r*2.3,min(.05+L1.g*2.5,.16+L2.g*2.2))); float lo=L2.g*2.2; float am=clamp(f.r,0.,1.3); float thick=am*am; float mask=smoothstep(net*.95-.14,net*.95+.12,am*.66)*smoothstep(.02,.14,am); mask=clamp(mask*(1.-.55*smoothstep(.12,.55,lo)*(1.-thick)),0.,1.); mask=mix(mask,am*.55,smoothstep(2.5,5.5,lf)); mask*=max(wet,.55*smoothstep(.0,.5,am));
        vec3 white=vec3(.62,.70,.80)*(up*1.9+west*.65+lamp*max(dot(nn,a)*.6+.4,0.)*shade_*.8); col=mix(col,white,mask*.46);
        // the sea sparkle. In the water it is a glow with bright threads; on the sand single points that go out one by one
        float gg=f.g*(1.-out_); float thread=mask*1.15+smoothstep(.10,.0,L2.g)*.35*smoothstep(.1,.6,gg); float fine_=.55*smoothstep(.24,.0,L2.g)+.60*smoothstep(.30,.02,L3.g)+.35*L2.a; float lip=smoothstep(.55,1.25,gg); float glow=(gg*(.10+.62*fine_+.20*mask)+lip*lip*(.30+.9*fine_))*wet+gg*(1.-wet)*.10; glow=glow/(1.+1.15*glow*smoothstep(8.5,3.5,dist)); col+=seaBlue(glow*1.32);
        vec2 ce=floor(p*62.); vec2 hh=hash2(ce); vec2 cp=(fract(p*62.)-.5-(hh-.5)*.6); float tw=.5+.5*sin(uTime*(1.5+hh.x*5.)+hh.y*40.); float live=max(clamp(f.a,0.,1.),uOpen*.10*smoothstep(.35,.7,noise(p*.5+uTime*.03))); float on=step(1.-live*.17,hash1(ce+3.7)); float ps=max(.16,dist*.0011*62.*.7); float dot_=exp(-dot(cp,cp)/(ps*ps))*on*tw*min(1.,.16*.16/(ps*ps)*2.2); col+=(vec3(.05,.42,1.)*2.2+vec3(.3,.7,1.)*tw)*dot_*(1.-out_)*(.35+f.a)*1.3;
        // a great body passing underneath
        if(uWhale.w>.001){ vec2 o=p-uWhale.xy; o=vec2(o.x*.47-o.y*.8827,o.x*.8827+o.y*.47); float k=exp(-sq(o.x/5.2)-sq((o.y+.4)/3.4)); float t=noise(p*vec2(.8,1.6)+uTime*.4)*.7+noise(p*3.+uTime)*.5; col+=seaBlue(k*uWhale.w*t*t*.95)*.40; }
        // far out everything softens into the mist on the horizon
        float haze=1.-exp(-max(dist-22.,0.)*.0045); vec3 mist=mirrored(normalize(vec3(-v.x,.012,-v.z)),.02); col=mix(col,mist,haze*.75); gl_FragColor=vec4(folded(col),1.); }`.replace('projectionMatrix_*', 'uView*').replace('uniform vec2 uTwinSize;', 'uniform vec2 uTwinSize; uniform mat4 uView;')
  }); mesh.renderOrder = -5; easier(mesh, () => sheet(380, 210));
  return { mesh, own };
}
