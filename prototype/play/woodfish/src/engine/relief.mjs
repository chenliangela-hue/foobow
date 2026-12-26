// The low relief of the body, shared by the mesh (tools/fish.glsl.mjs) and by the picture, which draws it afresh for every pixel.
// One unit is half the width of the instrument.
export const RELIEF = /* glsl */`
float bump(float x,float w){ x/=w; return exp(-x*x); }
const vec3 C=vec3(0.,.80,0.); const vec3 R=vec3(1.02,.84,.98);
// overlapping scales. p.x along the fish (toward the tail), p.y across, in scale widths. returns height, and how near the rim
vec2 scales(vec2 p){ float best=0.,rim=0.; for(int k=2;k>=0;k--){ float row=floor(p.x)-float(k)+1.; float off=.5*mod(row,2.); float cy=floor(p.y-off)+.5+off; vec2 q=vec2(p.x-row,(p.y-cy)*1.42); float r=length(q*vec2(.80,1.)); // a tongue that starts at its row and reaches over the next
    if(r<1.&&q.x>-.25){ float h=.35+.65*smoothstep(-.2,1.,q.x)-.40*smoothstep(.84,1.,r); h+=.10*bump(q.y,.08)*smoothstep(.0,.3,q.x)*smoothstep(.9,.6,r); best=h; rim=smoothstep(.70,.80,r)*smoothstep(1.,.93,r)*smoothstep(-.1,.3,q.x)+.5*bump(q.y,.05)*smoothstep(.1,.3,q.x)*smoothstep(.75,.5,r); break; } } return vec2(best,rim); }
// a curl: a spiral ridge about a centre
float curl(vec2 p,float r,float turns,float dir){ float l=length(p),a=atan(p.y,p.x*dir); float t=l/r*turns-a/6.2831853; float f=abs(fract(t)-.5)*2.; return smoothstep(.25,.85,f)*smoothstep(r*1.02,r*.86,l); }
// mouth slit, in angle around the body and height
float slit(vec3 p,out float u){ u=atan(p.x,p.z+.10); float x=abs(u),y=p.y-(.49+.10*x*x); float e=max(x-1.04,0.); float w=mix(.050,.036,x)+.062*bump(x-1.10,.10); return length(vec2(e*1.02,y))-w; }
// height and gilding at a point of the body
vec2 relief(vec3 p){ vec3 q=p-C; float u,s=slit(p,u),gold=0.;
  float h=0.; vec3 n=normalize(q/(R*R));
  // the struck place: a smooth oval above the mouth, framed by a double bead
  vec2 mq=vec2(u/.60,(p.y-1.07)/.33); float m=length(mq); float front=step(0.,p.z); float fr=mix(9.,m,front);
  h+=.020*bump(fr-1.,.050)+.010*bump(fr-1.13,.030); gold=max(gold,max(bump(fr-1.,.050),bump(fr-1.13,.032))); h+=.012*smoothstep(1.,.6,fr);
  float beads=abs(fract(atan(mq.y,mq.x)*9.)-.5); { float b=bump(fr-1.235,.045)*smoothstep(.46,.25,beads); h+=.018*b; gold=max(gold,b); }
  // scales over the back and the shoulders
  vec3 P=normalize(vec3(0.,.62,-.78)); float th=acos(clamp(dot(n,P),-1.,1.)); vec3 e1=vec3(1.,0.,0.),e2=cross(P,e1); float ph=atan(dot(n,e1),-dot(n,e2)); vec2 sc=scales(vec2(th*8.4,ph*36./6.2831853)); float dome=smoothstep(1.30,1.40,fr)*smoothstep(.68,.78,p.y-.10*u*u*front)*smoothstep(.10,.25,s); h+=.030*sc.x*dome; gold=max(gold,sc.y*dome*.95);
  // lip of the mouth
  float lip=bump(s-.052,.030); h+=.032*lip; gold=max(gold,lip); h+=.012*bump(s-.125,.020); gold=max(gold,bump(s-.125,.020));
  // clouds and waves below the mouth and around the foot
  { float a=atan(p.x,p.z)*8./6.2831853*2.; float k=floor(a),f=fract(a)-.5; float low=smoothstep(.17,.23,s)*smoothstep(.66,.56,p.y-.085*u*u*front*.0); vec2 c=vec2(f*.40,p.y-.335-.03*sin(k*2.)); float cu=max(curl(c,.125,2.1,mod(k,2.)<.5?1.:-1.),0.); float rest=max(bump(p.y-.175,.014),bump(p.y-.145,.010)); float link=bump(abs(f)*.40-.20+.9*(c.y-.02),.016)*smoothstep(.10,.13,length(c))*step(abs(c.y),.13); float w=max(max(cu,rest),link); h+=.020*w*low; gold=max(gold,w*low*.9); }
  return vec2(h,clamp(gold,0.,1.)); }`;
