// Public places and compatible visits. Unknown position sources stay unknown.
const place = (id, habitat, lead, also, source = null) => Object.freeze({ id, habitat, lead, also:Object.freeze(also), source });
export const PLACES = Object.freeze({
  lake: place('lake', 'lake', 'koi', ['lotus', 'listen']),
  hill: place('hill', 'woodland', 'tree', ['kite', 'pebbles']),
  temple: place('temple', 'temple', 'cushion', ['muyu', 'incense']),
  street: place('street', 'street', 'lamps', ['tea'], 'OpenStreetMap (repository: tests/street-integration.test.mjs)'),
  river: place('river', 'river', 'ferry', ['crane', 'lantern'], 'OpenStreetMap way 128400530, Wuhan Customs House (ODbL), checked 1 January 2027')
});

const water = also => Object.freeze({ lead:'koi', also:Object.freeze([also]) });
const SUGGESTIONS = Object.freeze({ lake:water('listen'), river:water('ferry'), sea:water('breath') });
export const suggest = habitat => Object.hasOwn(SUGGESTIONS, habitat) ? SUGGESTIONS[habitat] : null;
