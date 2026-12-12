import {
  Scene, OrthographicCamera, WebGLRenderer, Group, Mesh, PlaneGeometry, SphereGeometry,
  RingGeometry, HemisphereLight, DirectionalLight, MeshBasicMaterial, MeshStandardMaterial, DoubleSide
} from './three/lake.js';

const active = new WeakMap();
const motion = matchMedia('(prefers-reduced-motion: reduce)');

// Sculpt a pointed petal with a cupped edge and a curled lip. Local +Y runs from base to tip.
function petalGeometry() {
  const shape = new PlaneGeometry(1, 1, 12, 18);
  const points = shape.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const t = points.getY(i) + .5;
    const width = Math.sin(Math.PI * t) ** .75;
    const x = points.getX(i) * width;
    points.setXYZ(i, x, t * 1.45, .42 * Math.sin(Math.PI * t) - .56 * x * x - .08 * t);
  }
  shape.computeVertexNormals();
  return shape;
}

export function clearBloom(host) {
  active.get(host)?.dispose();
}

export function bloom(host, progress = 1, palette = ['#ef8b80', '#ffb49c', '#fff1c6']) {
  if (!host.isConnected || !host.clientWidth || motion.matches || document.hidden) return;
  if (active.has(host)) return active.get(host).open(progress);
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return false;

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-3, 3, 1.8, -1.8, .1, 30);
  camera.position.set(0, 4.6, 10);
  camera.lookAt(0, .58, 0);
  const sun = new DirectionalLight(0xffefd8, 2.2);
  sun.position.set(-3, 5, 3);
  const flower = new Group();
  scene.add(new HemisphereLight(0xfff7ef, 0xec947b, 1.9), sun, flower);
  const petals = [];
  const geometry = petalGeometry();
  palette.forEach((tint, layer) => {
    const material = new MeshStandardMaterial({ color: tint, side: DoubleSide, roughness: .62 });
    const count = 10 - 2 * layer;
    for (let i = 0; i < count; i++) {
      const stem = new Group();
      stem.rotation.y = 2 * Math.PI * (i / count + .071 * layer);
      const petal = new Mesh(geometry, material);
      petal.scale.setScalar(1 - .15 * layer);
      flower.add(stem);
      stem.add(petal);
      petals.push({ petal, layer });
    }
  });
  const heart = new Mesh(new SphereGeometry(.28, 20, 12), new MeshStandardMaterial({ color: 0xffc04e }));
  heart.position.y = .42;
  flower.add(heart);
  const rings = [0, 1, 2].map(() => {
    const ring = new Mesh(new RingGeometry(.985, 1, 96), new MeshBasicMaterial({
      transparent: true, color: 0xfff2cc, side: DoubleSide
    }));
    ring.rotation.x = -Math.PI / 2;
    scene.add(ring);
    return ring;
  });
  let frame, started, amount = 0, from, target;
  function dispose() {
    cancelAnimationFrame(frame);
    motion.removeEventListener('change', dispose);
    document.removeEventListener('visibilitychange', dispose);
    window.removeEventListener('pagehide', dispose);
    canvas.removeEventListener('webglcontextlost', dispose);
    active.delete(host);
    canvas.remove();
    const resources = new Set();
    scene.traverse(node => {
      if (node.isMesh) resources.add(node.geometry).add(node.material);
    });
    resources.forEach(resource => resource.dispose());
    renderer.dispose();
  }
  function draw(now) {
    if (!host.isConnected || !host.clientWidth) return dispose();
    const time = Math.max(0, (now - started) / 1000);
    const ease = 1 - Math.pow(1 - Math.min(time / 1.35, 1), 3);
    amount = from + (target - from) * ease;
    for (const { petal, layer } of petals) petal.rotation.x = .18 + amount * (1.28 - layer * .36);
    flower.rotation.y = .4 * amount;
    flower.position.y = .05 * Math.sin(time * Math.PI * 1.25);
    rings.forEach((ring, index) => {
      const t = Math.max(0, (time - index * .24) / 2);
      ring.scale.setScalar(.3 + t * 2.45);
      ring.material.opacity = Math.max(0, .9 - t);
    });
    try { renderer.render(scene, camera); } catch { return dispose(); }
    if (time < 2.4) frame = requestAnimationFrame(draw);
  }
  function open(value) {
    cancelAnimationFrame(frame);
    started = performance.now();
    from = amount;
    target = .16 + value * .84;
    frame = requestAnimationFrame(draw);
  }
  active.set(host, { dispose, open });
  motion.addEventListener('change', dispose);
  document.addEventListener('visibilitychange', dispose);
  window.addEventListener('pagehide', dispose);
  canvas.addEventListener('webglcontextlost', dispose);
  const width = Math.min(400, Math.round(host.clientWidth * 1.5));
  renderer.setSize(width, Math.round(width * .6), false);
  host.append(canvas);
  open(progress);
}
