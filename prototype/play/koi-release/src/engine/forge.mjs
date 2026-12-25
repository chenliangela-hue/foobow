// Everything that must be compiled or painted once before the first live picture.
//
// Compiling shaders one by one freezes the page for seconds on Windows. Here every program is handed to the
// driver together, the page stays responsive while it works, and only then are the baked pictures painted.
import * as T from '../../vendor/three.js';

const quad = new T.PlaneGeometry(2, 2);
export const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const FULL = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
let scenes = [], chores = [];

export const target = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...o });
export const prepare = scene => { scenes.push(scene); return scene; };
export const once = chore => { chores.push(chore); };

// A full-screen picture drawn by one fragment shader.
export function pass(fragmentShader, uniforms, extra) {
  const scene = prepare(new T.Scene());
  const material = new T.ShaderMaterial({ vertexShader: FULL, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: T.NoBlending, ...extra });
  const mesh = new T.Mesh(quad, material); mesh.frustumCulled = false; scene.add(mesh);
  return { scene, material, uniforms, run(renderer, to) { renderer.setRenderTarget(to); renderer.render(scene, flat); } };
}

const breath = () => new Promise(r => setTimeout(r));
export async function forge(renderer, scene, camera, final) {
  const offscreen = target(4, 4), waiting = [];
  renderer.setRenderTarget(offscreen);                       // programs differ between a texture and the page
  waiting.push(renderer.compileAsync(scene, camera));
  for (const s of scenes) if (s !== final.scene) { await breath(); renderer.setRenderTarget(offscreen); waiting.push(renderer.compileAsync(s, flat)); }
  renderer.setRenderTarget(null); waiting.push(renderer.compileAsync(final.scene, flat));
  await Promise.all(waiting); offscreen.dispose();
  for (const chore of chores) { chore(); await breath(); }
  scenes = []; chores = [];
}
