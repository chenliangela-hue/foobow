// The pictures a card can carry: our own visits, each with the part of it that matters most (across, down) and its place in the strip.
const still = (id, folder, name, x = .5, y = .5) => ({ id, src: `../../play/${folder}/assets/still-${name}.webp`, x, y });
export const SCENES = [
  still('listen', 'listen', 'rest', .62), still('blossom', 'blossom', 'rest', .5), still('lantern', 'lantern', 'shore', .74), still('lotus', 'morning-lotus', 'shore', .8),
  still('shore', 'shore', 'rest', .66), still('breath', 'breath', 'rest', .72), still('muyu', 'woodfish', 'rest', .48), still('lamps', 'street', 'rest', .5),
  still('pebbles', 'pebbles', 'shore', .66), still('cushion', 'cushion', 'rest', .5), still('wheel', 'wheel', 'shore', .7), still('incense', 'incense', 'rest', .5), still('tree', 'planting', 'rest', .55)
];
export const pictureOf = scene => new URL(scene.src, import.meta.url).href;
