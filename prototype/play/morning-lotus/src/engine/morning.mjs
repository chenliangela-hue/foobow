// The koi's lake is painted at sundown. These lines give the same lake its morning: the painting keeps its own
// colours, the open sky above it is pale blue, and the water is more of a mirror.
export const CHANGES = [
  ['c=mix(c,c*c*1.35+c*.10,.60);', 'c=mix(c,c*c*1.10+c*.06,.28);'],
  ['c*=vec3(1.02,.935,.90);', ''],
  ['c+=c*smoothstep(.62,.95,l)*vec3(.75,.42,.16);', 'c+=c*smoothstep(.62,.95,l)*vec3(.26,.18,.08);'],
  ['mix(vec3(.58,.33,.25),vec3(.016,.058,.066),smoothstep(1.0,1.95,h))', 'mix(vec3(.50,.58,.66),vec3(.08,.22,.27),smoothstep(1.0,2.3,h))'],
  ['vec3(1.1,.50,.20)*pow(glow,6.)*.42+vec3(1.,.42,.30)*pow(glow,1.5)*.10', 'vec3(1.1,.72,.42)*pow(glow,6.)*.34+vec3(1.,.70,.52)*pow(glow,1.5)*.08']
];
// Stems: round, with fine prickles instead of blotches
export const STEMS = [
  ['c=mix(c,vec3(.10,.075,.03),step(.80,noise(vec2(vUv.x*30.,vWorld.y*70.)))*.7);', 'c=mix(c,vec3(.34,.30,.10),smoothstep(.70,.86,noise(vec2(vUv.x*34.,vWorld.y*150.)))*.45);'],
  ['col=c*.62*(uSun*(.24+.4*pow(max(dot(-v,uSunDir),0.),2.))*(1.-.85*uEvening)+vec3(.36,.32,.33)*mix(1.,.35,uEvening));', 'float round_=max(dot(n,v),0.); col=c*(uSun*(.10+.62*pow(max(dot(n,normalize(uSunDir+vec3(.75,.3,.9))),0.),1.4)+.34*pow(1.-round_,2.))+vec3(.34,.35,.36)*(.35+.65*round_)); col+=vec3(1.,.8,.6)*pow(1.-round_,4.)*.10;']
];
export const MIRROR = ['float fres=.02+.98*', 'float fres=.045+.955*'];
export const morning = (shader, changes = CHANGES) => changes.reduce((s, [evening, dawn]) => s.replace(evening, dawn), shader);
