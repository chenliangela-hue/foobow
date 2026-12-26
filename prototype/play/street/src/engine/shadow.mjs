// Two drawings for the cloths behind the windows: a cat on the sill with a plant, and somebody who reads to a child.
import * as T from '../../../koi-release/vendor/three.js';
export async function papers() {
  const font = new FontFace('Ink', `url(${new URL('../../../koi-release/assets/fonts/han.woff2', import.meta.url)})`); await font.load(); document.fonts.add(font);
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
  const path = (s, x, y, k = 1, flip = 1) => { g.save(); g.translate(x, y); g.scale(k * flip, k); g.fill(new Path2D(s)); g.restore(); };
  // the cat sits with its back half turned, tail down over the sill
  path('M-62 0C-74 -44 -58 -92 -34 -122C-40 -140 -40 -158 -34 -172L-38 -206L-14 -188C-6 -191 6 -191 14 -188L36 -206L33 -171C39 -156 38 -140 32 -124C52 -98 70 -44 60 0Z', 330, 508, 1.02); g.lineWidth = 17; g.beginPath(); g.moveTo(382, 500); g.bezierCurveTo(440, 505, 452, 470, 436, 440); g.stroke();
  // a plant in a pot
  path('M-34 0L-42 -58L42 -58L34 0Z', 118, 512, 1); g.lineWidth = 5; for (const [x, y, r] of [[-62, -200, -.6], [-30, -250, -.25], [6, -275, .05], [40, -235, .35], [70, -180, .7], [-80, -140, -1], [84, -128, 1.1]]) { g.beginPath(); g.moveTo(118, 452); g.quadraticCurveTo(118 + x * .25, 470 + y * .8, 118 + x, 512 + y); g.stroke(); g.save(); g.translate(118 + x, 512 + y); g.rotate(r); g.beginPath(); g.ellipse(0, -14, 13, 36, 0, 0, 7); g.fill(); g.restore(); }
  // somebody reads: a bent head with a knot of hair, an open book, and a child who leans in
  g.save(); g.translate(512, 0); path('M-128 0C-134 -84 -118 -150 -70 -172C-48 -182 -38 -188 -36 -204C-60 -214 -70 -240 -64 -266C-86 -268 -92 -292 -76 -304C-62 -314 -46 -306 -42 -296C-14 -312 24 -300 32 -266C36 -252 38 -240 44 -228C48 -220 38 -218 36 -212C36 -200 32 -190 16 -190C10 -190 6 -188 4 -178C28 -168 44 -140 54 -112C72 -96 92 -92 112 -96L116 -74C88 -58 60 -62 42 -72L46 0Z', 176, 512, 1.06);
  path('M-70 -10C-46 -34 -22 -34 0 -14C22 -34 46 -34 70 -10L66 6C44 -14 22 -14 0 6C-22 -14 -44 -14 -66 6Z', 318, 420, 1.0);
  path('M-66 0C-68 -56 -54 -92 -24 -104C-20 -108 -20 -114 -22 -118C-46 -128 -56 -152 -48 -178C-38 -206 -2 -216 24 -200C46 -186 50 -160 40 -136C34 -124 24 -118 16 -116C16 -110 18 -106 24 -102C50 -90 62 -50 62 0Z', 424, 512, 1.12, -1); g.restore();
  // the word on the door
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '330px Ink'; g.lineWidth = 9; g.save(); g.translate(256, 768); g.rotate(Math.PI / 4); g.strokeRect(-165, -165, 330, 330); g.restore(); g.font = '250px Ink'; g.fillText('福', 256, 776); g.lineWidth = 5; g.strokeText('福', 256, 776);
  const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t;
}
