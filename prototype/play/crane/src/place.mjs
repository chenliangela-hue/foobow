// In parts of each painting. The room and the river have separate measured landmarks.
export const LAYOUTS = {
  wide: {
    size: [1536, 1024], at: [.50, .49], moon: [.6595, .263], moonRadius: .0736, window: [.253, .596], water: .617,
    room: { ring: [.495, .411], radius: .246, moon: [.600, .265], moonRadius: .041, window: [.381, .566], water: .575, desk: .765, flame: [.903, .694] },
    // How large the river stands in the round window, and where: its water line meets the one of the room.
    glass: { scale: .70, at: [.183, .1431] },
    desk: [.50, .790], stand: [.50, .742], field: [.085, .125, .915, .475], flying: .088, flock: .088, nearest: [.253, .554],
    rests: [[.210,.536],[.230,.535],[.251,.535],[.273,.535],[.293,.543],[.192,.557],[.217,.560],[.242,.561],[.268,.560],[.299,.559],
      [.118,.533],[.143,.508],[.166,.526],[.178,.548],[.339,.542],[.365,.522],[.386,.538],[.405,.554],
      [.164,.647],[.206,.662],[.253,.640],[.302,.653],[.350,.641],[.397,.669],[.450,.650],[.500,.678],[.552,.649],[.604,.670]]
  },
  tall: {
    size: [1024, 1536], at: [.50, .50], moon: [.637, .244], moonRadius: .130, window: [.310, .547], water: .56,
    room: { ring: [.495, .357], radius: .433, moon: [.615, .2715], moonRadius: .072, window: [.342, .467], water: .4785, desk: .69, flame: [.901, .654] },
    glass: { scale: .88, at: [-.015, -.0143] },
    desk: [.50, .728], stand: [.50, .682], field: [.105, .13, .90, .448], flying: .150, flock: .108, nearest: [.310, .529],
    rests: [[.268,.515],[.289,.514],[.311,.514],[.334,.514],[.357,.519],[.251,.531],[.276,.532],[.301,.533],[.330,.532],[.359,.532],
      [.177,.518],[.205,.494],[.230,.501],[.247,.516],[.403,.517],[.430,.499],[.452,.504],[.477,.523],
      [.171,.592],[.221,.611],[.273,.579],[.326,.601],[.380,.586],[.433,.618],[.488,.593],[.543,.626],[.602,.600],[.660,.620]]
  }
};
// Tree tops and small roofs along the far bank of the tall painting, measured.
const BANK = [[.172,.482],[.190,.486],[.212,.502],[.385,.513],[.402,.506],[.418,.500],[.438,.498],[.462,.500],[.482,.507],[.500,.520],[.522,.530],[.545,.524],[.566,.522],[.590,.528],[.612,.531],[.638,.532],[.662,.536],[.690,.537],[.712,.530],[.734,.529],[.758,.532],[.782,.528],[.802,.521],[.822,.520],[.415,.528],[.455,.527],[.745,.546],[.815,.540]];
export const layoutFor = aspect => aspect < .92 ? 'tall' : 'wide';
export function cropOf(width, height, [w, h], [ax, ay]) { const k = Math.max(width / w, height / h), cw = width / k / w, ch = height / k / h; return [(1 - cw) * ax, (1 - ch) * ay, cw, ch]; }
// Where the river is drawn while the eye passes through the window: { scale, at }; through = 0 inside the ring, 1 the whole window.
export function riverOf(L, through = 1) { const g = L.glass, scale = g.scale + (1 - g.scale) * through; return { scale, at: g.at.map(n => n * (1 - through)) }; }
export const onRiver = (L, through, [x, y]) => { const r = riverOf(L, through); return [r.at[0] + x * r.scale, r.at[1] + y * r.scale]; };
export function fieldOf({ layout: L, crop: c }) {
  const margin = L.flying * .70, ratio = L.size[0] / L.size[1];
  return [Math.max(L.field[0], c[0] + margin), Math.max(L.field[1], c[1] + margin * ratio), Math.min(L.field[2], c[0] + c[2] - margin), Math.min(L.field[3], c[1] + c[3] * .74 - margin * ratio)];
}
export function restingAt(L, i) {
  if (i < L.rests.length) return L.rests[i].slice();
  // On a phone the last words cover the near water, so the far bank takes more of them.
  const along = i - L.rests.length; if (L === LAYOUTS.tall && along < BANK.length) return BANK[along].slice();
  // On the water: scattered, closer together towards the far bank. A low-discrepancy row never heaps them up.
  const j = i - L.rests.length + 3, part = base => { let n = j, k = 1, x = 0; while (n) { k /= base; x += n % base * k; n = Math.floor(n / base); } return x; }, tall = L === LAYOUTS.tall, near = part(3) ** 1.25;
  return [.5 + (part(2) - .5) * (tall ? .60 + near * .06 : .78 + near * .10), L.water + (tall ? .016 + near * .085 : .030 + near * .165)];
}
export function sheetOf({ layout: L, crop: c }, floating = false) {
  const tall = L === LAYOUTS.tall, ratio = L.size[0] / L.size[1];
  return { x: floating ? c[0] + c[2] * .5 : L.desk[0], y: floating ? c[1] + c[3] * (tall ? .565 : .495) : Math.min(L.desk[1], c[1] + c[3] * .90), size: (tall ? Math.min(.80 * c[2], .45 * c[3] / ratio) : .55 * c[3] / ratio) / Math.SQRT2 * (floating ? 1 : .42),
    fold1: 0, fold2: 0, fold3: 0, curl: 0, rise: floating ? 1 : 0 };
}
// The folded silhouette is centred, not the uncreased square that it came from. The sheet leans back: its upper corner is the far one.
export function paperSpot(L, sheet, [x, y, z]) {
  x -= sheet.fold2 * Math.SQRT1_2 * .5; y += sheet.fold1 * Math.SQRT1_2 * .5;
  const tilt = .92 - sheet.rise * .42, c = Math.cos(tilt), s = Math.sin(tilt), depth = -(y * s + z * c), perspective = 1 + depth * .34;
  return [sheet.x + x * sheet.size / perspective, sheet.y + (y * c - z * s) * sheet.size * L.size[0] / L.size[1] / perspective, depth, perspective];
}
export function cornerPath(L, sheet, fold) {
  // Lower to upper, left to right, then the upper point into the heart of the small triangle.
  const paths = [[[0, Math.SQRT1_2, 0], [0, -Math.SQRT1_2, 0]], [[-Math.SQRT1_2, 0, 0], [Math.SQRT1_2, 0, 0]], [[0, -Math.SQRT1_2, 0], [Math.SQRT1_2 * .5, -.12, 0]]];
  return paths[Math.min(2, Math.max(0, fold))].map(p => paperSpot(L, sheet, p).slice(0, 2));
}
