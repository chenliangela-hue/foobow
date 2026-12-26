// Holds the frame budget. Steps down when a device struggles, never climbs back mid-visit,
// so the picture does not flicker between two sharpnesses.
// scale: sharpest pixel ratio. pixels: ceiling in millions, so a very large window costs no more than a laptop screen.
export const LEVELS = [
  { scale: 1.5, pixels: 3.2, samples: 4, rays: 26, caustic: 1536, grid: 300, reflect: .5 },
  { scale: 1.25, pixels: 2.2, samples: 4, rays: 22, caustic: 1536, grid: 300, reflect: .5 },
  { scale: 1, pixels: 1.5, samples: 4, rays: 18, caustic: 1024, grid: 256, reflect: .5 },
  { scale: 1, pixels: .80, samples: 2, rays: 13, caustic: 768, grid: 190, reflect: .4, lite: true },
  { scale: 1, pixels: .52, samples: 2, rays: 10, caustic: 640, grid: 150, reflect: .36, lite: true }
];
export const fitPixels = (q, width, height, dpr = 1) => Math.min(dpr, q.scale, Math.sqrt(q.pixels * 1e6 / (width * height)));
const BUDGET = 21, WINDOW = 40, HOPELESS = 60, SHORT = 12;

// A guess from the name of the graphics chip. The governor corrects it from measured frames.
export function firstLevel(chip = '', dpr = 1) {
  if (/swiftshader|llvmpipe|software|basic render/i.test(chip)) return LEVELS.length - 1;
  if (/nvidia|geforce|radeon rx|radeon pro|arc\(tm\) a/i.test(chip)) return dpr > 1.4 ? 0 : 1;
  if (/apple/i.test(chip)) return 1;
  if (/intel.*(u?hd graphics)/i.test(chip)) return 4;             // the most common office laptop
  if (/intel|adreno|mali|powervr|radeon|vega|xclipse/i.test(chip)) return 3;
  return 2;
}

export const createGovernor = (level = 1) => ({ level, slow: 0, awful: 0, seen: 0 });
export function observe(g, ms) {
  if (!(ms > 0) || ms > 250) return g;            // a tab switch is not a slow frame
  const slow = g.slow + (ms > BUDGET ? 1 : 0), awful = g.awful + (ms > HOPELESS ? 1 : 0), seen = g.seen + 1, floor = LEVELS.length - 1;
  if (awful >= SHORT) return createGovernor(Math.min(floor, g.level + 2));
  if (seen < WINDOW) return { ...g, slow, awful, seen };
  return createGovernor(slow > WINDOW * .15 ? Math.min(floor, g.level + 1) : g.level);
}
