# A private visit to East Lake

PRD v3 was approved on 20 December 2026. The desktop goal is a complete guest visit in one sitting. A visitor opens a quiet landscape, chooses a place, calls a single Kohaku to the surface and releases it. They can linger, look through its eyes or leave. Everything through the return to the map works without an account, permission to locate the device, sound, payment or a public post.

## Boundaries

| Owner | Input and decision | Failure or recovery |
| --- | --- | --- |
| Home | Device calendar chooses the seasonal palette on arrival. Monthly is the default. Weekly starts on Monday. Fixed pins a landscape. The appearance choice is independent of language and sound. | A missing picture keeps the invitation and Map action. Storage failure affects the next visit only. |
| Place selector | The marker and button resolve the same curated record. Only the public East Lake record, ID `lake`, starts this encounter. World uses the current tile renderer. The mainland selector suppresses tile requests and offers search by public name. | Keep the list available even on tile failure. An arbitrary user point cannot create a named lake visit. Going back preserves the selection. |
| Encounter | The existing deed controller owns round lifetime. The initial gesture sends a ripple. The next gesture releases the fish. The underwater view is optional. Pause, exit and replay have no points effect. | Keep semantic controls and still artwork usable when graphics fail. Cancel observers, late imports, frames, audio filters and dialogs on exit. |
| Music | One opt-in lake player on each page. Choose Still Water, Bamboo Rain or Reeds in Moonlight on the landscape or in Profile. Store only the score ID in the existing appearance preference. Switching a playing score fades the previous phrase. | No autoplay. Hidden pages stop playback. A dive filters only active music. The original synthesized scores use no external recordings or voice services. |
| Album | Only an explicit save writes `foobow.visits.v1` in this browser. One entry per local calendar day for this place, fish, activity and scene version. Replays reopen that day's keepsake. | Anyone with access to this browser can see it. Retain until removal or clearing site data. Never upload on sign-in. Failed writes leave the card and exit available. |
| Portrait editor | Create a fresh 1080 × 1350 PNG from an original locally drawn scene and a new caption. A greeting from Wishes starts blank. A visit card always identifies a virtual activity. | A canceled editor discards the draft. File handoff never implies delivery. No screenshot, draft, location coordinates, album ID, scores, tracking or account writes. |

Keep the Nest API, accounts, legacy recorded deeds and data migrations outside this flow. Preserve generic river, lake and sea visits through their existing links. The five destinations remain Home, Kindness Map, Wishes, Community and Profile. Editorial stories need labels. Moderation, retention and appeals must precede new public posting. Seeds and standings remain separate pilots. Verify debit concurrency, duplicate protection, account export and deletion before enabling rewards.

## The hill: plant a maple

Approved on 23 December 2026 ([#136](https://github.com/chenliangela-hue/foobow/issues/136)). A visitor chooses a place on Mo Hill, sets the roots, presses the earth, waters it and imagines the tree many years later. Every step works with a pointer, a finger or the keyboard, without motion, and in still pictures.

- Code: `prototype/play/planting/`. It borrows three.js, the shader noise, the quality levels, the card and the interface styles from `prototype/play/koi-release/` and adds no dependency. `src/visit.mjs` holds the rules, `src/act.mjs` the movement, `src/engine/` the picture.
- Ways in: the hill on the map and in the place list, the contents list, the album, and old `deed=plant-tree&place=hill` links. `plantingAddress()` in `app/app.js` builds every address. Opened from a file, the old scene stays.
- Kept only when asked: `{ place: "hill", activity: "plant-maple", version: 1, date, spot: [x, z] }` in `foobow.visits.v1`. `app/keepsakes.js` must accept a new kind of row before any page can save it, because one unknown row closes the album to protect it.
- Coming back finds the same maple in the same place, a little taller. It cannot be kept twice, never needs water and loses nothing with time.
- It is always called virtual. No real tree is planted or promised.
- Not measured yet: phones. On integrated graphics (Intel UHD, 1440 x 900) it draws 34 to 37 frames a second at the lowest level, after tuning on 25 December 2026; before it was 19 to 22. While the years pass and the tree grows it is 23, before 15. The finest level draws about eight million triangles.

## The temple: sit awhile

Approved on 24 December 2026 ([#137](https://github.com/chenliangela-hue/foobow/issues/137)). A visitor chooses one of five cushions in a closed morning hall. With each slow breath the doors open a little, until the courtyard with its golden ginkgo is in view. They stay as long as they like and stand up when they want to. Every step works with a pointer, a finger or the keyboard, without motion, and in still pictures.

- Code: `prototype/play/cushion/`. It borrows three.js, the shader noise, the quality levels, the card and the interface styles from `prototype/play/koi-release/`, and the tree from `prototype/play/planting/`. It adds no dependency. `src/visit.mjs` holds the rules, `src/act.mjs` the movement, `src/engine/` the picture.
- Ways in: the temple on the map and in the place list, the contents list and the album. `cushionAddress()` in `app/app.js` builds every address. Opened from a file, the plain "Sit awhile" window stays.
- Kept only when asked: `{ place: "temple", activity: "sit-awhile", version: 1, date, seat }` in `foobow.visits.v1`, with a seat from 0 to 4. One row a day.
- Coming back finds the same cushion. Nothing is counted: no minutes, no breaths, no number of visits.
- It is always labelled an imagined hall. It is not a picture of the real rooms at Guiyuan Temple. The visitor is alone there, and no other visitor is ever shown or suggested.
- Not measured yet: phones. On integrated graphics (Intel UHD, 1440 x 900) it draws 31 to 35 frames a second at the lowest level, after tuning on 25 December 2026; before it was 21 to 24 with stops of 0.3 s.

## The rain room: wooden fish

Approved on 24 December 2026. The first of the quiet moments under Wishes. A visitor sits at a table in an imagined tea room at dusk, chooses one of three wooden fish and knocks. The sound travels out through the round window, the rain hangs gold in the air, and in the quiet after each knock it grows lighter until the moon comes out. They may also simply listen until the rain stops by itself. Every step works with a pointer, a finger or the keyboard, without motion, and in still pictures.

- Code: `prototype/play/woodfish/`. It borrows three.js, the shader noise, the quality levels, the card and the interface styles from `prototype/play/koi-release/`, the tree from `prototype/play/planting/` and shapes from `prototype/play/cushion/`. It adds no dependency. `src/visit.mjs` holds the rules, `src/act.mjs` the movement, `src/engine/` the picture, `src/sound.mjs` the three voices.
- Ways in: Wishes, then Wooden fish under Quiet moments (`/app/?view=wishes&page=muyu`), the contents list and the album. `woodfishAddress()` in `app/app.js` builds every address. The words and picture of its page are in `visits` in `app/wishes.js`; the next quiet moments go there too.
- Kept only when asked: `{ place: "quiet", activity: "wooden-fish", version: 1, date, fish }` in `foobow.visits.v1`, with a fish from 0 to 2. One row a day.
- Nothing is counted and there is no rhythm to keep. Knocking faster does not calm the rain sooner. No merit is claimed.
- The older tap counter stays in the unlinked `#screen-blessings`. It has not been removed.
- All sound is made in the browser. No recording is used.
- Not measured yet: phones. On integrated graphics (Intel UHD, 1440 x 900) it draws 28 to 37 frames a second at the lowest level, after tuning on 25 December 2026; before it was 14 to 21.

## The night study: incense

Approved on 24 December 2026. The second of the quiet moments under Wishes. A visitor sits in an imagined study late at night, chooses sandalwood, agarwood or plum, and lights it at the candle. Smoke rises from a bronze censer shaped like a mountain and runs down into its dish. A moving hand bends it; a soft breath makes the ember glow. When the hand rests, the smoke grows straight and clouds gather around the little mountain. The visitor may then go into it, and finds the same mountain at full size above a sea of clouds at dawn. Each incense has its own morning. Every step works with a pointer, a finger or the keyboard, without motion, and in still pictures.

- Code: `prototype/play/incense/`. It borrows from `koi-release`, `planting` and `cushion` as the wooden fish does, and adds no dependency. `src/visit.mjs` holds the rules, `src/act.mjs` the movement, `src/engine/` the picture, `src/sound.mjs` the sounds.
- The smoke is drawn as thin moving sheets, after the idea of von Funck and others, "Smoke Surfaces" (IEEE TVCG 14(6), 2008). The string notes follow Karplus and Strong (Computer Music Journal 7(2), 1983). No code was copied. The censer, stem and mountain were shaped by our own code.
- Ways in: Wishes, then Incense under Quiet moments (`/app/?view=wishes&page=incense`), the contents list and the album. `incenseAddress()` in `app/app.js` builds every address.
- Kept only when asked: `{ place: "quiet", activity: "incense", version: 1, date, incense }` in `foobow.visits.v1`, with an incense from 0 to 2. One row a day.
- Nothing is counted. Stirring the smoke only makes the clouds wait; it never takes any away. No merit is claimed.
- The older incense card stays in the unlinked `#screen-blessings`. It has not been removed.
- All sound is made in the browser. No recording is used.
- Not measured yet: phones. On integrated graphics (Intel UHD, 1440 x 900) it draws 28 to 41 frames a second at the lowest level, after tuning on 25 December 2026; before it was 16 to 35, with stops of 0.3 s about twice a second before the morning.

## The blue bay: breathing

Approved on 24 December 2026. The third of the quiet moments under Wishes. A visitor comes to an imagined bay at nightfall, where a small boat with a paper lantern lies on the sand. While they hold, the air comes in and the sea draws back. When they let go, it returns as a wave that glows blue. Each breath brings the tide up a little and the night closer, until the boat floats. The visitor may then step into it. The view rises to the stars and comes down on an open sea, where a whale far away comes up to breathe. Every step works with a pointer, a finger, the keyboard or a screen reader, without motion, and in still pictures. Someone who does nothing sees the sea breathe by itself.

- Code: `prototype/play/breath/`. It borrows `forge`, `glsl`, `quality`, `copy` and `card` from `koi-release`, and adds no dependency. `src/visit.mjs` holds the rules, `src/act.mjs` the movement, `src/engine/` the picture, `src/sound.mjs` the sounds.
- The sea is worked out on the graphics chip as shallow water, after Chentanez and Müller, "Real-Time Simulation of Large Bodies of Water with Small Scale Details" (SCA 2010). No code was copied.
- Ways in: Wishes, then Breathing under Quiet moments (`/app/?view=wishes&page=breath`), the contents list and the album. `breathAddress()` in `app/app.js` builds every address.
- No pace is asked for, no breath is held and nothing is counted on screen. The sea learns the pace the visitor shows it, within what is comfortable, and forgets it when the visit ends.
- Kept only when asked: `{ place: "quiet", activity: "breath", version: 1, date }` in `foobow.visits.v1`. How somebody breathes is never written down, and the album refuses a row that holds it. One row a day.
- All sound is made in the browser. No recording is used.
- Not measured yet: phones. On integrated graphics (Intel UHD, 1440 x 900) it draws 45 to 49 frames a second at the lowest level, after tuning on 25 December 2026; before it was 19 to 20.

## The autumn stream: stream pebbles

Approved on 24 December 2026. The fourth of the quiet moments under Wishes. A visitor comes to an imagined stream in late autumn, where five river stones lie in the shallows: slate, red jasper, granite, honey agate and white quartz. A stone may be set on the big rock or laid in the water, by dragging it, tapping it or pressing a button. Both are right, and in any order. On the rock a stone rocks a little and finds its own balance. In the water the stream really parts round it. With every stone the evening goes on a little. When all five have their place, one last stone is missing: night falls, and the moon comes to rest on the others. Every step works with a pointer, a finger, the keyboard or a screen reader, without motion, and in still pictures.

- Code: `prototype/play/pebbles/`. It borrows `forge`, `glsl`, `quality`, `copy` and `card` from `koi-release` and the maple leaf from `planting`, and adds no dependency. `src/visit.mjs` holds the rules, `src/shapes.mjs` the stones and where they balance, `src/act.mjs` the movement, `src/engine/` the picture, `src/sound.mjs` the sounds.
- The stream is worked out on the graphics chip as shallow water, after Chentanez and Müller, "Real-Time Simulation of Large Bodies of Water with Small Scale Details" (SCA 2010), and its ripples travel with the current after Vlachos, "Water Flow in Portal 2" (SIGGRAPH 2010). No code was copied.
- Ways in: Wishes, then Stream pebbles under Quiet moments (`/app/?view=wishes&page=pebbles`), the contents list and the album. `pebblesAddress()` in `app/app.js` builds every address.
- Nothing falls down, nothing is counted on screen and there is no wrong place for a stone. The stream is called imagined, the stones go back to it before dawn, and nobody is invited to move stones in a real one.
- Kept only when asked: `{ place: "quiet", activity: "pebbles", version: 1, date }` in `foobow.visits.v1`. What was built is never written down, and the album refuses a row that says so. One row a day.
- The older gratitude pebbles stay in the unlinked `#screen-blessings`. They have not been removed.
- All sound is made in the browser. No recording is used.
- Not measured yet: phones. On integrated graphics (Intel UHD, 1440 x 900) it draws 30 to 32 frames a second at the lowest level, after tuning on 25 December 2026; before it was 10.

## The pavilion below the snow: prayer wheel

Approved on 24 December 2026. The fifth of the quiet moments under Wishes. Before dawn a gilded wheel stands in a small pavilion on a terrace, facing an imagined snow mountain above a sea of clouds. A hand, a button or the wind may turn it, and all three count the same. As it turns, the first sunlight comes down from the summit to the ridges and the clouds. It reaches the visitor last, and the wheel goes on turning in the wind. Every step works with a pointer, a finger, the keyboard or a screen reader, without motion, and in still pictures. No turning gesture is needed.

- Code: `prototype/play/wheel/`. It borrows `forge`, `quality`, `copy` and `card` from `koi-release` and adds no dependency. `src/visit.mjs` holds the rules, `src/act.mjs` the movement, `src/engine/` the picture, `src/sound.mjs` the sounds.
- The mountains and clouds are our own: worked out by a stream-power erosion after Braun and Willett, "A very efficient O(n), implicit and parallel method to solve the stream power equation" (Geomorphology 2013), and painted once into `assets/range-*.webp` and `assets/clouds.webp`. The moment at which the sun reaches each spot is painted too, so the light really comes down the slopes. No photograph, map or terrain data was used, and no real peak is named.
- The wheel carries the six syllables om mani padme hum. The letters in `assets/relief.webp` and `assets/flag.webp` were drawn with Noto Sans Tibetan (Copyright 2015 Google, SIL Open Font License 1.1); the font itself is not shipped.
- Customs, after the [Rubin Museum](https://rubinmuseum.org/projecthimalayanart/essays/prayer-wheel/): the wheel turns with the sun, clockwise seen from above. The other way it only leans, and a line says so kindly. No readable mantra is ever drawn on the ground. The flags hang in their order: blue, white, red, green, yellow. A reader who practises this tradition has not yet looked at it.
- Turns are not counted on screen, no merit is promised and no belief is asked for. The mountain is called imagined.
- Ways in: Wishes, then Prayer wheel under Quiet moments (`/app/?view=wishes&page=wheel`), the contents list and the album. `wheelAddress()` in `app/app.js` builds every address.
- Kept only when asked: `{ place: "quiet", activity: "wheel", version: 1, date }` in `foobow.visits.v1`. How long somebody turned it is never written down, and the album refuses a row that says so. One row a day.
- The older prayer wheel stays in the unlinked `#screen-blessings`. It has not been removed.
- All sound is made in the browser. No recording is used.
- Measured at 1440 x 900: 61 frames a second on a GTX 1650 Ti. On integrated graphics (Intel UHD) 47 on arrival, 55 at the wheel and 37 at sunrise, at the lowest level, so the sunrise misses the 20 ms budget there. The visit's own files are 2.4 MiB. Phones are not measured yet; tuning for slow devices comes later by the owner's decision.

## The landing among the hills: sky lantern

Approved on 25 December 2026. The sixth and last of the quiet moments under Wishes. At the end of an old jetty an unlit paper lantern hangs from a bamboo pole, on an imagined lake among steep hills at dusk. Held by a hand, or lit with a button, it slowly fills with warm air. An opened hand or a button lets it go. The far shore answers, first with a few lanterns and then with up to 3,200, all mirrored in the water. The visitor may send more, or rise with their own lantern, which stays in the picture all the way. Every step works with a pointer, a finger, the keyboard or a screen reader, without motion, and in still pictures.

- Code: `prototype/play/lantern/`. It borrows `forge`, `quality`, `copy` and `card` from `koi-release` and adds no dependency. `src/visit.mjs` holds the rules, `src/act.mjs` and `src/flight.mjs` the movement, `src/engine/` the picture, `src/sound.mjs` the sounds.
- Prior art looked at: [Valley of Lanterns](https://github.com/letazancode/valley-of-lanterns) (MIT; the idea that one lantern starts many, and a mirrored river), [Wish Lanterns](https://github.com/orbworlds/wish-lanterns) (MIT; it shares typed wishes, which we never do) and [Lantern Riverside 3D](https://github.com/Xiao-Lu-Liu/lantern-riverside-3d) (MIT; about 50 MB). No code was copied.
- The hills, the bamboo and the ink lotus are our own, painted once by our own shaders into `assets/`. No photograph, map or terrain data was used and no real place is named. The 福 seal in `assets/lotus.webp` was drawn with Noto Serif SC (SIL Open Font License 1.1).
- Real sky lanterns start fires, hurt animals and leave litter ([RSPCA](https://rspca.org.uk/adviceandwelfare/litter/skylanterns)). The visit does not teach anybody to release one: its last words say that this lantern flies only here, nothing falls and nothing burns.
- Lanterns are not counted on screen, no wish is typed, no merit is promised.
- Ways in: Wishes, then Sky lantern under Quiet moments (`/app/?view=wishes&page=lantern`), the contents list and the album. `lanternAddress()` in `app/app.js` builds every address.
- Kept only when asked: `{ place: "quiet", activity: "lantern", version: 1, date }` in `foobow.visits.v1`. How many were sent is never written down, and the album refuses a row that says so. One row a day.
- The older loving-kindness lantern card and the drifting lantern of the old screens stay where they are, unlinked. They have not been removed.
- All sound is made in the browser. No recording is used.
- Measured at 1440 x 900: 61 frames a second on a GTX 1650 Ti. On integrated graphics (Intel UHD) 31 to 38 at the lowest level, so it misses the 20 ms budget there. Phones are not measured yet; tuning for slow devices comes later by the owner's decision.

## The old street: Tanhualin

The look was approved on 25 December 2026. The first place under a new map filter, 街巷 Streets. An imagined lane in Wuchang, in the evening just after rain. Five doors wait in the dark. A touch or a button lights the lamp by a door, the night-blooming flowers beside it open, and the door shows its short list of good deeds. The visitor may go to another door, open a deed, or see the whole lane. Nobody has to light all five: the neighbours light what is left.

- Code: `prototype/play/street/`. It borrows `forge`, `quality`, `copy` and `card` from `koi-release` and adds no dependency. `src/visit.mjs` holds the rules, `src/doors.mjs` the doors, their deeds and every address, `src/act.mjs` and `src/camera.mjs` the movement, `src/engine/` the picture, `src/sound.mjs` the sounds.
- The doors and the deeds behind them, grouped by the category names the app already had. Elders: `elder-crosswalk`, `call-elder`, `teach-phone`, `care-home-flowers`. Learning: `read-aloud`, `share-skill`, `donate-book`. Community: `food-drive`, `soup-kitchen`, `carry-groceries`. Animals: `shelter-day`, `walk-neighbour-dog`. Environment: `unplug-devices`.
- A door opens the deed's existing page, `/app/?view=deeds&deed=…`. Those pages and their addresses did not change. Before leaving, the visit writes only the name of the door in its own address (`door=elders`), so that Back returns to that door with its lamp lit.
- Prior art looked at: the mirrored-camera pattern of the [three.js Reflector](https://threejs.org/docs/pages/Reflector.html) (MIT) for wet stones, and a rain and puddle effect, 3DGS Weather, that we ruled out because it is GPL-3.0. No ready-made lane fitted, and no code was copied.
- About the name: people say that every house here once kept night-blooming flowers (昙花). Professor Yan Changhong [traces the name to a temple](http://iwr.cssn.cn/xw/201310/t20131010_3048165.shtml) instead. The visit therefore says "they say" and never states the flower story as fact.
- The houses, the flowers and the paper on the doors are our own, drawn by our own code. No photograph or map data was used, no real house, shop or person is shown, and the visit is always labelled as an imagined lane. Letters are subsets of Noto Serif SC and JP (SIL Open Font License 1.1).
- The pin stands on the pedestrian street in [OpenStreetMap](https://www.openstreetmap.org/?mlat=30.5552&mlon=114.3019#map=17/30.5552/114.3019): 30.5552 N, 114.3019 E.
- Ways in: the map (`/app/?view=map&place=street`), its filter (`&setting=street`), the contents list and the album. `streetAddress()` in `app/app.js` builds every address. Opened as a file, the place leads to the list of deeds.
- Kept only when asked: `{ place: "street", activity: "five-lamps", version: 1, date }` in `foobow.visits.v1`. Which doors were lit, how many, and which deed was chosen are never written down, and the album refuses a row that says so. One row a day.
- All sound is made in the browser. No recording is used.
- Measured at 1440 x 900: 61 frames a second on a GTX 1650 Ti, 45 to 49 with the whole lane lit. On integrated graphics (Intel UHD) 32 to 48 at the lowest level (16 to 28 before tuning), so it still misses the 20 ms budget there. Phones are not measured yet.

## The good deeds of a place

The owner decided where every good deed lives (`samples/site-structure/HANDOFF.md`). East Lake holds `coastline-cleanup`, `litter-five` and `winter-birds`; Guiyuan Temple holds `anonymous-blessing`. The koi and the maple are visits of their own, and the other 13 deeds wait behind the doors of Tanhualin.

- One list: the entries with `kind: 'deed'` in `prototype/app/frame/site.mjs`. The place card, the list of places and the contents page read it. To give a place another deed, add one line there and its names in `words.mjs`; a test keeps those names equal to the title on the deed's own page.
- `/app/?view=deeds&place=temple&deed=anonymous-blessing` opens the visit of the deed. Where there is no visit, because the site is opened as a file, the deed opens with its place above it and a way back to the same line on the card. An address with a place where the deed does not live is read without the place. `/app/?view=deeds&deed=anonymous-blessing` opens the full page of deeds, as it always did.
- Nothing is saved. A deed that has grown into a visit names it with `game` on its line: the card, the list, the contents page and the address with the place then open the visit, and the deed's own page shows the way there. These are `coastline-cleanup`, `litter-five`, `winter-birds` and, at the temple, `anonymous-blessing`, so every deed on the map has one.
- Opened as a file, the site list does not load, so the card shows no deeds. They stay in the list of all good deeds.

## The clear water: the first deed of East Lake with a visit of its own

The look was approved on 26 December 2026. In an imagined bay, before sunrise, tall trees stand in still water and five lost things float between them. A hand or a button lifts them out one by one. Where each one lay, the water clears and the trees come back to it. When all are out, or when the visitor says it is enough, the sun comes through the trunks and a small boat carries them out to the open lake.

- Code: `prototype/play/shore/`. It borrows `forge`, `quality`, `copy` and `card` from `koi-release` and adds no dependency. `src/visit.mjs` holds the rules, `src/place.mjs` the bay and the things, `src/act.mjs` and `src/camera.mjs` the movement, `src/engine/` the picture, `src/sound.mjs` the sounds.
- Prior art looked at: [three-good-godrays](https://github.com/ameobea/three-good-godrays) for the idea of light shafts read from the shadow map; it needs another dependency, so ours are written fresh. Clean-up games such as [Marine Patch](https://devpark.itch.io/marine-patch) and [Ripple Effect](https://devpost.com/software/ripple-effect) work with scores and targets, which we never do. No code was copied.
- We found no source for a flooded cypress forest at East Lake itself, so the visit is always labelled as an imagined bay. No photograph, map data, brand or real place is shown.
- One thing is enough, and nothing is counted on screen. There is no score, no time limit and no promise of merit.
- Ways in: the deed's line on the card of East Lake, in the list and on the contents page, the album, and the old address `/app/?view=deeds&place=lake&deed=coastline-cleanup`. `shoreAddress()` in `app/app.js` builds every address.
- The older drawn beach stays at `/app/?view=deeds&deed=coastline-cleanup`, with a link to the visit under its name. Opened as a file, only the drawn beach is there.
- Kept only when asked: `{ place: "lake", activity: "clear-water", version: 1, date }` in `foobow.visits.v1`. What was lifted out, and how much, is never written down, and the album refuses a row that says so. One row a day.
- All sound is made in the browser. No recording is used. Letters are subsets of Noto Serif SC and JP (SIL Open Font License 1.1).
- Measured at 1440 x 900: 52 to 58 frames a second on a GTX 1650 Ti. On integrated graphics (Intel UHD) 32 to 35 at the lowest level (16 to 20 before tuning), so it still misses the 20 ms budget there. Phones are not measured yet.

## The path in bloom: the second deed of East Lake with a visit of its own

The look was approved on 26 December 2026. After rain, five lost things lie on a wet stone path between bare cherry trees. A hand or a button picks them up one by one, in any order. Where each one lay, blossom and sunlight spread and one petal comes down. When all are gone, or when the visitor leaves the rest to others, the whole avenue flowers. A slow walk under the trees leads to the lake, where the five petals become one flower.

- Code: `prototype/play/blossom/`, built like the clear water. It borrows `forge`, `quality`, `copy` and `card` from `koi-release` and adds no dependency. `src/visit.mjs` holds the rules, `src/place.mjs` the path, the trees and the things, `src/act.mjs` and `src/camera.mjs` the movement, `src/engine/` the picture, `src/sound.mjs` the sounds.
- The trees grow in the browser by space colonization (after Runions, Lane and Prusinkiewicz, 2007). Prior art looked at: [Petals 2020](https://discourse.threejs.org/t/petals-2020-for-ny-contest/11623.md) for petals shaped in the shader, and [Leaf Me Alone](https://discourse.threejs.org/t/leaf-me-alone-a-leaf-blower-game-with-7-200-simulated-leaves-three-js-230-kb-mobile/95503.md) for thousands of leaves on phones. No code was copied.
- East Lake has a real cherry garden, and sources do not agree on how it began. The visit therefore makes no claim about it and is always labelled as an imagined path. No building, photograph, map data or brand of the real place is shown.
- One thing is enough, and nothing is counted on screen. There is no score, no time limit and no promise of merit.
- Ways in: the deed's line on the card of East Lake, in the list and on the contents page, the album, and the old address `/app/?view=deeds&place=lake&deed=litter-five`. `blossomAddress()` in `app/app.js` builds every address.
- The older page of the deed stays at `/app/?view=deeds&deed=litter-five`, with a link to the visit under its name. It never had a drawn scene. Opened as a file, only that page is there.
- Kept only when asked: `{ place: "lake", activity: "path-in-bloom", version: 1, date }` in `foobow.visits.v1`. What was picked up, and how much, is never written down, and the album refuses a row that says so. One row a day.
- All sound is made in the browser. No recording is used. Letters are subsets of Noto Serif SC and JP (SIL Open Font License 1.1).
- Measured at 1440 x 900: 54 to 61 frames a second on a GTX 1650 Ti. On integrated graphics (Intel UHD) 33 to 37 at the lowest level (19 to 27 before tuning), so it still misses the 20 ms budget there. Phones are not measured yet.

## Guests in the snow: the third deed of East Lake with a visit of its own

Snow has fallen, it is the blue hour before sunrise, and a stone table stands by the lake. The visitor walks up to it, scatters a little seed on the snow with a hand or a button, and steps back. That is the whole deed: then it is time to be still. A sparrow comes first and watches from the plum branch. When nothing moves it hops down and eats, and the others follow one by one, while the sun rises.

- Code: `prototype/play/birds/`. It borrows `quality`, `copy` and `card` from `koi-release` and adds no dependency. `src/visit.mjs` holds the rules, `src/act.mjs` how six birds fly in, land, hop, look up, peck and keep their distance, `src/place.mjs` where the table and the branch lie in the painting, `src/camera.mjs` the slow steps, `src/engine/` the picture, `src/sound.mjs` the sounds.
- The picture is a painting that is moved by its depth: near things shift more than far ones when the visitor walks or leans. The plum tree is a layer of its own, so the lake is whole behind it. The same painting is cold and blue before sunrise and gold after it. Snow, shadows, seed, footprints and the water are drawn live on top.
- Birds are shy. A quick touch near them lets them fly up to the branch, and they come back when it is quiet. At the end one sparrow stays, always where the last words do not cover it: at the right of the table, and on a phone held upright on the branch. Nothing is lost by it, and nobody is blamed.
- One handful is enough and five are the most, because more seed than birds eat is no kindness. Nothing is counted on screen. There is no score, no time limit and no promise of merit.
- The visit gives no feeding advice and does not say which birds live at East Lake. Advice differs by country and season (for one example, the [RSPB](https://www.rspb.org.uk/birds-and-wildlife/ask-an-rspb-expert/all-about-bird-feeding) asks people to feed seed only in the cold months and to keep the place clean). The table is always labelled as imagined.
- Prior art looked at: [usini/depth](https://github.com/usini/depth) and [depthy](https://github.com/bgnq/depthy) (both MIT) for pictures moved by their depth, and [Bird Feeder](https://sweaters.itch.io/birdfeeder) for the idea of waiting. Only the idea of the first two was used. No code was copied.
- The paintings were made for this project on 30 and 31 December 2026 with ChatGPT's picture tool (through the Codex CLI), from written descriptions and with the site's own winter painting of the front page as the only model for style: the scene without the tree, the tree, and four birds in five poses each. The depth picture is computed from the known shapes of the scene, without a model. No photograph, no work of another person and no picture of the private design pack was used.
- Ways in: the deed's line on the card of East Lake, in the list and on the contents page, the album, and the old address `/app/?view=deeds&place=lake&deed=winter-birds`. `birdsAddress()` in `app/app.js` builds every address. The older page of the deed stays at `/app/?view=deeds&deed=winter-birds`, with its drawn scene and a link to the visit. Opened as a file, only that page is there.
- Kept only when asked: `{ place: "lake", activity: "winter-birds", version: 1, date }` in `foobow.visits.v1`. How much was given, and which birds came, is never written down, and the album refuses a row that says so. One row a day.
- All sound is made in the browser. No recording is used. Letters are subsets of Noto Serif SC and JP (SIL Open Font License 1.1).
- Measured at 1440 x 900: 59 to 61 frames a second, with 98.7 to 100% of the frames under 20 ms, both on integrated graphics (Intel UHD, the lowest level) and on a GTX 1650 Ti (level 1). One frame of about 0.1 s was seen on the Intel chip while walking up to the table. The first download is 1.2 MiB (1.1 MiB on a phone). Phones are not measured yet.

## Bells under the eaves: the deed of the temple, with a visit of its own

Rain has just stopped. Three bronze wind bells hang under the eave of a temple, each with a fish-shaped plate below its clapper, and none of them faces the wind. The visitor turns them, one notch at a time. As a plate comes into the wind its bell answers once, and a short wish appears. When all three face the valley the wind comes: the bells ring by themselves, ginkgo leaves fly past, the evening opens over the hills, and the three lanterns are lit one after another.

- Code: `prototype/play/bells/`. It borrows `quality`, `copy` and `card` from `koi-release` and adds no dependency. `src/visit.mjs` holds the rules, `src/act.mjs` the wind and the swinging, `src/place.mjs` where the hooks lie in the two paintings, `src/engine/` the WebGL picture, `src/sound.mjs` the sound.
- Each bell is a heavy pendulum and its clapper a lighter one inside it. A bell sounds only when its clapper really touches the rim, so no two evenings are quite the same. A plate takes more wind the more it faces it.
- Three ways to turn a bell: touch it, reach it with Tab and press Enter, or use the button below. Each bell is a real button with a name. A bell that faces the wind stays there, so no touch is ever wrong. There is no score, no time limit and no promise of merit. This also carries the idea of the wind chime workshop, issue #115.
- **The wishes are for nobody in particular.** Nothing is sent to anybody, and the last page says so. The site no longer says anywhere that a blessing goes "to another user".
- The eave is imagined. The visit makes no claim about the history of such bells or about what the fish means: sources disagree (see [Korean wind chime](https://en.wikipedia.org/wiki/Korean_wind_chime)), and no reliable Chinese source was found on 1 January 2027.
- Each ring also shows as a thin circle of light, so nothing is lost without sound. With reduced motion a turned plate is simply turned, and the evening is there at once.
- Prior art looked at on 1 January 2027: [javachimes](https://github.com/kevinboone/javachimes) (Java), [chimes](https://github.com/mryndzionek/chimes) (C, sums of uneven tones) and [windchime-simulator](https://github.com/myrakrusemark/windchime-simulator) (live weather, which means a request to an outside service). None fits a page that sends nothing, so this was built fresh. No code was copied.
- The paintings were made for this project on 1 January 2027 with ChatGPT's picture tool (through the Codex CLI), from written descriptions and with the site's own paintings as the only models for style: one place in two lights, wide and tall, the parts of one bell, and four ginkgo leaves. Nothing from the private design pack was used.
- Ways in: the deed's line on the card of the temple, in the list and on the contents page, the album, and the address above. `bellsAddress()` in `app/app.js` builds every address. The older page of the deed stays at `/app/?view=deeds&deed=anonymous-blessing`, with its drawn lanterns on the river and a link to the visit.
- Kept only when asked: `{ place: "temple", activity: "anonymous-blessing", version: 1, date }` in `foobow.visits.v1`. No wish and no count is written down, and the album refuses a row that says more. One row a day.
- All sound is made in the browser. No recording is used. Letters are subsets of Noto Serif SC and JP (SIL Open Font License 1.1).
- Measured at 1440 x 900: 59 to 61 frames a second, with 98.7 to 100% of the frames under 20 ms, on a GTX 1650 Ti (level 1) and on Intel UHD Graphics (the lowest level). The longest single frames were 39 ms and 93 ms, while walking up. The first download is 1.05 MiB, and 0.95 MiB on a phone. Real phones are still to be tested by the owner.

## The old ferry: a fifth place, Hankou riverside

Before dawn an old woman with a lantern waits to be taken across a river. The visitor moves the oar, slowly, to one side and back. She speaks three times, egrets cross the sky, the night turns into morning, and she steps ashore under an old maple. On the bench of the empty boat lies one persimmon.

- Code: `prototype/play/ferry/`. It borrows `quality`, `copy` and `card` from `koi-release` and adds no dependency. `src/visit.mjs` holds the rules, `src/act.mjs` the movement, `src/place.mjs` where things lie in the paintings, `src/engine/` the WebGL picture with moving water, `src/sound.mjs` the sound.
- Ways to row: push the oar with mouse or finger, tap one side of the water, use the arrow keys, or the button. A hurried stroke only carries less, no stroke is wrong, and the river itself carries the boat a little. About twelve calm strokes reach the other side. No score, no time limit and no promise of a reward for helping.
- The ferry and the woman are imagined, and the page says so. The place is real: the pin and the real map use the Wuhan Customs House, OpenStreetMap way 128400530 (ODbL), checked on 1 January 2027, because no mapped ferry pier could be confirmed.
- **The catalogue** (issue #155): `prototype/app/places.mjs` gives every place on the map its habitat, one lead visit, at most two others, and the source of its position. `suggest(habitat)` does the same for water that a visitor chose on the real map. Such a point is now labelled "Water you chose", so it cannot be taken for a checked habitat, and its position never enters an address. Where no source is recorded for an older place, the catalogue says `null` instead of guessing. No local species are named.
- The painted map now fits narrow windows by one rule (`fitPaint` in `app/water-map.js`): every place in view, below the switch and beside the card. Measured in 20 window sizes and six languages, 119 of 120 have nothing touching. The exception is Thai in a window exactly 941 pixels wide, where the name of East Lake reaches Tanhualin.
- Prior art looked for on 1 January 2027: GitHub searches for sculling and rowing games, river crossings in mist, yuloh and wake shaders for WebGL found nothing that fits a quiet page without a score. Built fresh, no code copied.
- The paintings were made for this project on 1 January 2027 with ChatGPT's picture tool (through the Codex CLI), from written descriptions: the river at night and at sunrise, the landing, the boat, the woman, the oar and four wing positions of an egret. Nothing from the private design pack was used.
- Ways in: the place's card, the list, the contents page and the album. `ferryAddress()` in `app/app.js` builds every address. Kept only when asked: `{ place: "river", activity: "old-ferry", version: 1, date }` in `foobow.visits.v1`. No stroke and no time is written down.
- All sound is made in the browser. No recording is used. Letters are subsets of Noto Serif SC and JP (SIL Open Font License 1.1).
- Measured at 1440 x 900: 59 to 61 frames a second, with 99.2 to 100% of the frames under 20 ms, on a GTX 1650 Ti (level 1) and on Intel UHD Graphics (the lowest level). The longest single frames were 41 ms and 90 ms, at the first stroke. The first download is 1.12 MiB, and 1.23 MiB on a phone. Real phones are still to be tested by the owner.

## A pot of tea: the second visit of Tanhualin street

It rains on the lane. An old neighbour sits at the open window of a tea house. The visitor pours him three cups. Each time he tells one thing he remembers, and it takes shape in the steam: a paper boat, two people on one bicycle under one umbrella, a magnolia that still flowers. Then the rain stops and the evening sun comes over the table. The visit is about listening: the visitor says nothing, and nothing is asked.

- Code: `prototype/play/tea/`. It borrows `quality`, `copy` and `card` from `koi-release` and adds no dependency. `src/visit.mjs` holds the rules, `src/act.mjs` the movement, `src/place.mjs` where things lie in the paintings, `src/engine/scene.mjs` the WebGL picture, `src/sound.mjs` the sound.
- Ways to pour: hold anywhere, hold Space or Enter, or press the button once and the pot pours by itself. The cup is full at seven tenths, as the custom for a guest has it, and the pot stops there, so nothing can be spilled. Letting go early only waits. No score and no time limit. Each memory can be skipped.
- Three paintings of the same room lie exactly on each other: he listens to the rain, he holds the cup, the sun comes out. Rain, drops from the eave, rings on the stones, tea, steam, light beams and petals are made in the browser. In the steam, noise carries a painted shape apart and together again.
- The neighbour, his memories and the tea house are imagined, and the page says so. The last line says that somebody older may be waiting for a call. It is a thought, not a task.
- Prior art looked for on 1 January 2027: [WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) (MIT) and [webglSmoke](https://github.com/githole/webglSmoke) (MIT) make real smoke, but are heavy for a phone and cannot hold a picture. Nothing was found for pouring tea. Built fresh, no code copied.
- The paintings were made for this project on 1 January 2027 with ChatGPT's picture tool (through the Codex CLI), from written descriptions. Nothing from the private design pack was used.
- Ways in: the button beside the lamps on the card of Tanhualin, the list, the contents page and the album. `teaAddress()` in `app/app.js` builds every address. Kept only when asked: `{ place: "street", activity: "pot-of-tea", version: 1, date }` in `foobow.visits.v1`.
- All sound is made in the browser. No recording is used. Letters are subsets of Noto Serif SC and JP (SIL Open Font License 1.1).
- Measured at 1440 x 900: 59 to 60 frames a second, with 98.8 to 100% of the frames under 20 ms, on a GTX 1650 Ti (level 1) and on Intel UHD Graphics (the lowest level). The longest single frames were 48 ms and 112 ms, at the first pour. The first download is 1.04 MiB, and 1.03 MiB on a phone. Real phones and the sounds are still to be tested by the owner.

## The mended kite: the second large visit of Mo Hill

On the top of the hill, above a sea of clouds, a child waits beside a torn swallow kite. The visitor lays three paper cuttings over the tears: a plum blossom, a cloud, a fish. Then the kite goes up, and against the sun the mended places shine brightest. At sunset the string goes back to the child.

- Code: `prototype/play/kite/`. It borrows `quality`, `copy` and `card` from `koi-release` and adds no dependency. `src/visit.mjs` holds the rules, `src/act.mjs` the movement, `src/place.mjs` where things lie in the paintings, `src/engine/scene.mjs` the WebGL picture, `src/sound.mjs` the sound.
- Ways to mend: carry a paper to its tear, tap the paper or the tear, or press the button. A paper let go elsewhere glides back. Ways to fly: move the mouse or a finger, use the arrow keys, or press "Let it circle". The kite cannot fall, tear or be lost. No height, no score, no time limit.
- The string is a true hanging curve that sags less in a gust. The two silk tails are chains of 16 points, moved in fixed steps of 1/120 second, so the flight is the same at any frame rate. Light comes through the paper, more the nearer the kite is to the sun.
- The hill top and the child are imagined, and the page says so.
- Prior art looked for on 1 January 2027: GitHub searches for kites in WebGL and canvas found only simulators for wind energy, such as [google/makani](https://github.com/google/makani). Nothing fits a quiet page. Built fresh, no code copied. The shape of the kite follows the traditional Beijing swallow kite.
- The paintings were made for this project on 1 January 2027 with ChatGPT's picture tool (through the Codex CLI), from written descriptions: the hill by day and at sunset, the stone, the kite and the three cuttings. Nothing from the private design pack was used.
- Ways in: the button beside the maple on the card of Mo Hill, the list, the contents page and the album. `kiteAddress()` in `app/app.js` builds every address. Kept only when asked: `{ place: "hill", activity: "mended-kite", version: 1, date }` in `foobow.visits.v1`.
- All sound is made in the browser. No recording is used. Letters are subsets of Noto Serif SC and JP (SIL Open Font License 1.1).
- Measured at 1440 x 900: 60 frames a second, with 99.6 to 100% of the frames under 20 ms, on a GTX 1650 Ti (level 1) and on Intel UHD Graphics (the lowest level). The longest single frame was 27 ms. The first download is 1.34 MiB, and 1.25 MiB on a phone. Real phones and the sounds are still to be tested by the owner.

## The paper crane: the third visit of the Hankou riverside

A full moon over the wide river, and one window on the far bank is still lit: somebody cannot sleep. At an old desk by a round window the visitor folds one sheet of gold paper. The third fold opens into a crane, which breathes, flies out through the window and leads a flock that comes out of the moonlight. They come to rest round the far house, its light grows soft, and morning comes.

- Code: `prototype/play/crane/`. It borrows `quality`, `copy` and `card` from `koi-release` and adds no dependency. `src/visit.mjs` holds the rules, `src/act.mjs` the movement, `src/paper.mjs` the crane, `src/place.mjs` where things are in the paintings, `src/engine/scene.mjs` the WebGL picture, `src/sound.mjs` the sound.
- Ways to fold: draw the corner over, tap the sheet, or press the button. Let go before the middle and the sheet opens again; "Open it again" undoes a fold. Ways to fly: mouse, finger, arrow keys, or "Circle the moon". No exact angle, no number of cranes, no score, no time limit, and no promise that it helps against illness or sleeplessness. Nobody is seen at the window.
- The sheet bends round a moving cylinder and keeps its length within 3%. Its plain gold side lies up, so each fold brings the flowered side over it, as with real paper. The crane is 32 flat paper faces; each face starts inside the small folded triangle, so the third fold is one movement and nothing is swapped. Its wings beat in the graphics chip, the outer half a little later. The whole flock is one draw call (instancing), with a plain loop where that is missing.
- Behind the round window lies the same river painting that later fills the whole window, only smaller. Flying out is therefore one continuous move.
- The flock follows the way of the first crane, each with its own delay. Asked for a ring, it draws close together round the moon. The numbers come from a fixed seed and fixed steps, so the flight is the same at any frame rate. 90 cranes on good graphics, 50 and 28 on weak ones.
- Prior art looked for on 1 January 2027: GitHub searches for origami and paper folding in WebGL. The closest is [amandaghassaei/OrigamiSimulator](https://github.com/amandaghassaei/OrigamiSimulator), a fine physical simulator that is far more than one sheet and one crane need; flocking follows the general idea of boids, in a simpler form of our own. Built fresh, no code copied.
- The paintings were made for this project on 1 January 2027 with ChatGPT's picture tool (through the Codex CLI), from written descriptions: the study, the river by night and at dawn, and both sides of the paper. Nothing from the private design pack was used.
- Ways in: the card of the Hankou riverside, the list, the contents page and the album. `craneAddress()` in `app/app.js` builds every address. Kept only when asked: `{ place: "river", activity: "paper-crane", version: 1, date }` in `foobow.visits.v1`.
- All sound is made in the browser. No recording is used. Letters are subsets of Noto Serif SC and JP (SIL Open Font License 1.1).
- Measured at 1440 x 900: 60 frames a second, with 97 to 100% of the frames under 20 ms, on a GTX 1650 Ti (level 1) and on Intel UHD Graphics (the lowest level). The longest single frame was 24 ms. The first download is 0.96 MiB, and 0.90 MiB on a phone. Real phones and the sounds are still to be tested by the owner.

## Listening to the water

Built on 27 December 2026. Before sunrise a short jetty stands in thick blue mist. There is little to see and much to hear. The visitor turns their head toward a sound: to the left an old boat with a paper lamp and a dripping oar, ahead a bronze bell in the wind, to the right a stand of reeds. A look that rests on a sound opens the mist there, and what makes the sound becomes visible. Each sound brings some light. Then the sun rises over the reeds, all three sound together, and the visitor may sit down by the water.

- Code: `prototype/play/listen/`, built like the clear water. It borrows `forge`, `quality`, `copy` and `card` from `koi-release` and adds no dependency. `src/visit.mjs` holds the rules, `src/place.mjs` the jetty, the reeds and the directions of the sounds, `src/act.mjs` and `src/camera.mjs` the movement, `src/engine/` the picture, `src/sound.mjs` the sounds.
- Turning works by drawing the picture sideways, by touching a hidden sound, with the arrow keys, and with the button that turns the head by itself. Nothing opens before the visitor has turned. One sound is enough, in any order.
- It is silent until asked. The first screen offers two ways in, with sound or quietly. The words say where each sound is and what it is like, so the visit also works without hearing it.
- Each of the three voices has a direction. It moves across the two ears as the head turns, is duller from behind, and comes closer when somebody listens to it. All sound is made in the browser. No recording is used.
- Prior art looked at: [volumetric clouds for games](https://discourse.threejs.org/t/volumetric-clouds-game-ready/86598), [three-volumetric-pass](https://www.npmjs.com/package/three-volumetric-pass-fork), [procedural ocean waves](https://www.aes.org/e-lib/browse.cfm?elib=21678) and [a survey of 3D audio](https://gala.gre.ac.uk/id/eprint/35842/7/35842_McARTHUR_A_survey_of_3D_audio.pdf). None joins mist, reeds and sounds with a direction. No code was copied.
- Ways in: the button beside the lotus on the card of East Lake and in the list, the contents page, and the album. `listenAddress()` in `app/app.js` builds every address. Opened as a file, nothing points at it.
- Kept only when asked: `{ place: "lake", activity: "listen-to-water", version: 1, date }` in `foobow.visits.v1`. Which sounds were heard, and for how long, is never written down, and the album refuses a row that says so. One row a day.
- The shore is always labelled as imagined. Letters are subsets of Noto Serif SC and JP (SIL Open Font License 1.1).
- Measured at 1440 x 900: 53 to 61 frames a second on a GTX 1650 Ti, 30 to 38 on integrated graphics (Intel UHD) at the lowest level, so it misses the 20 ms budget there. Phones are not measured yet.

## The heart card: a page under Wishes

Built on 27 December 2026. In the rain room lies a card on the dark table. The visitor writes one line for a friend, chooses one of thirteen views from the visits, and presses the red seal. The seal comes down, the lamp warms the room, a thread of gold runs round the edge, and the card can be saved as a picture or shared.

- Code: `prototype/app/card/`, fetched when the page is opened. `paint.mjs` holds the rules and draws the card, `page.mjs` the page, `scenes.mjs` the views, `words.mjs` six languages with five lines each to borrow. `strip.webp` holds the thirteen small pictures.
- The picture is 1080 by 1350 points and made in the browser. The paper, the gold flecks, the brushed edge and the seal are drawn, not loaded. Short Chinese and Japanese lines stand upright, in columns that end where the voice rests. Longer lines and other languages are set in lines of nearly equal length.
- At most 80 characters, and no address or telephone number. The line is never stored, sent or put in an address, and it is gone when the visitor leaves the page.
- On a narrow screen the card stays at the top while the words and views pass below it.
- `#wishCard` on the other wishes now leads here. The small pop-up card (`postcard.mjs`) stays for the album and the story shelf.
- Prior art looked at: [dohliam/ecards](https://github.com/dohliam/ecards), [vertical-text-canvas](https://www.pkgstats.com/pkg:@mogamoga1024/vertical-text-canvas) and [an older sketch for upright canvas text](https://gist.github.com/1721182). The first shares a card through a link made from it, which Foobow must not do with a visitor's words. The second is a new dependency and keeps half-width letters lying flat. The sketch says itself that it does not handle closing signs. No code was copied and no dependency added.
- The upright Chinese uses the handwriting face of the device (Kaiti) where there is one, and a serif face elsewhere, because a visitor may write any character.

## The letter from the clouds: a page under Community

Built on 27 December 2026 for the menu entry `send`. A visitor stands in an imagined tower above the clouds at sunrise, chooses one of eight blessings, folds the sheet into a paper goose and lets it fly to the others. A link for one person is ready then. Whoever opens it sees the same tower under a full moon: the goose lands, opens, and shows the words. "Send a letter too" turns the night into morning, and it is their turn to write.

- Code: `prototype/play/letter/`. `visit.mjs` holds the rules for both roles, `fold.mjs` the folding of the paper, `act.mjs` every movement, `copy.mjs` six languages and the eight letters. The way in is `#letterDoor` in the app (`stories.js`, `community.css`), sunrise by day and the moon in the dark theme.
- By hand: sideways for another letter, down to fold, up to let go. By button and keyboard: the same steps, and the arrow keys choose.
- The link is `/play/letter/?letter=<public id>` and nothing else. The language, the way back and anything else in the address stay behind. An unknown id is an invitation to write a letter. No name, no typed text, no account, no public post. Personal words belong in the sender's own message beside the link.
- The page sends nothing and does not tell the sender whether the link was opened. The web host still sees that a page was opened, as it does for every page. So the page only says what the link holds and does not promise that nobody could know.
- The album keeps `{place: "cloud-tower", activity: "send-a-blessing", version, date}`. Which letter it was is not written down.
- A messenger shows the same title and picture (`assets/preview.jpg`) for every letter. The page draws nothing about the letter into it.
- Without WebGL the page shows six still pictures. The paper in them is blank, because the words come in the visitor's language.
- Speed at 1440 by 900: 60 frames a second on a GTX 1650 Ti, 95% of frames under 18 ms. On integrated graphics (Intel UHD) at the lowest level, after tuning, 60 as well: 95% under 18 to 19 ms, once 21 ms while the letter is read. Before tuning it was 45 to 49 and 95% under 31 to 48 ms.
- The clouds are drawn small and laid over the scene. The smoothing in between respects the outline of things, but only where they can be seen: under thick cloud the outline of a hidden peak must not count, or it cuts a straight line into the cloud (`calm` and `whole` in `scene.mjs`).
- Prior art looked at: [OrigamiSimulator](https://github.com/amandaghassaei/OrigamiSimulator) (MIT, a full physics simulation and too heavy here), [Rabbit Ear](https://github.com/rabbit-ear/rabbit-ear) (MIT, would be a new dependency) and [dohliam/ecards](https://github.com/dohliam/ecards) (cards shared through a link). Only two ideas were kept: paper that folds along real creases, and a link instead of an account. No code was copied and no dependency added.

## Asset and provider decisions

Keep scene identity independent of presentation. Version a collection together with its seasonal day and night artwork, thumbnails, audio arrangements, habitat-compatible species, reduced-motion variant and fallback. Require origin, credit, rights, derivative/export permission, locale coverage, sizes and a named review before public use. Changing a collection must preserve the place, progress, sound choice and saved records. An older record always has a text equivalent. Roll back by restoring the previous reviewed collection and code together. Do not rewrite the local album.

The private archive passed a separate restore of both objects, all 61 entries plus the catalog and SHA-256 verification. A modified download failed the exact-entry check. Do not extract unverified archives or use the private bucket as a live CDN. The first implementation uses the site's existing scenery and procedural fish. Final seasonal pairs, rigged models and recordings require [art and audio review](https://github.com/chenliangela-hue/foobow/issues/147).

- Reuse the existing MIT [Three.js build](adr-003-mini-game-rendering.md) and [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) lifecycle. The maintained [upstream repository](https://github.com/mrdoob/three.js) and [npm package](https://www.npmjs.com/package/three) provide tests, examples and releases. Avoid a second runtime. Test context loss and real hardware independently.
- Keep the current visible-tile map and [attribution](https://operations.osmfoundation.org/policies/tiles/). [Leaflet](https://github.com/Leaflet/Leaflet) has strong keyboard support and established [releases](https://www.npmjs.com/package/leaflet). A second projection, gesture and marker lifecycle adds migration risk without solving mainland availability. Reassess before a larger catalog, including the [advisory record](https://github.com/advisories/GHSA-h5cx-hfj5-x8v3).
- Use the native [Canvas PNG encoder](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob). Drawing only allowed content prevents accidental inclusion of page text or other users' data. No remote capture service or new dependency.
- [Baidu JSAPI 4.0](https://lbsyun.baidu.com/docs/jsapi/jsapi4/guide/concepts/load) needs a browser AK with JavaScript access enabled. Require allowed origins and documented [quota and usage authorization](https://lbsyun.baidu.com/faq/details?id=2294&title=2588). The four curated coordinates are approximate WGS84 viewpoints. Verify [conversion to BD-09](https://lbsyun.baidu.com/docs/jsapi/jsapi4/guide/concept/coord) with the supported provider path before adding the layer. On mainland networks, compare East Lake, Mo Hill and Guiyuan Temple to known landmarks. Record marker alignment at two zooms, attribution, denied-key and network failure behavior. The external search test alone cannot clear [#135](https://github.com/chenliangela-hue/foobow/issues/135). No billing changes.

## Weak devices

Levels 3 and 4 of `quality.mjs` are for weak devices (`q.lite`, `uLite`). Savings belong there and nowhere else, so the approved picture stays as it is.

- `prototype/play/ease.mjs` holds the shared means: shadows and mirrors that take turns, simpler shapes for the same thing or the same crowd, shapes without triangles that have no size, and depth that is laid down first so that hidden walls are never worked out.
- Tanhualin keeps the light of its windows in a small table (`street/src/engine/spill.mjs`), filled again only when a window changes. At the clear water and on the path in bloom the mist and the coming of the light are worked out at the corners of the triangles, and the sky is drawn last. All three smooth their edges with two samples instead of four. The letter from the clouds shows every second line of its peaks, simpler pines and geese, and rock without its finest grain.
- Compare the finest level pixel by pixel with the approved version, and the lowest level by eye, side by side. At the finest level the six tuned visits differ by at most 4 of 255 steps, in single pixels. Tanhualin does not differ at all; at the clear water and on the path in bloom fewer than 40 dots of 1.3 million differ by more than 2 steps, the largest by 46.
- Do not change anything in `prototype/play/koi-release`; a test keeps the approved sample byte for byte.

## Acceptance before release

Check all six locales, both themes, zoom and keyboard, phone and short laptop layouts. Verify replay, storage denial, dismissal and a received portrait on a second device. Record the map, shore, ripple, wake, waterline and return. Budget 8 MiB for the first shore. On a named integrated GPU at 1440 × 900, measure 60 seconds of active swimming. Target 95% of intervals below 20 ms or 40 ms in simplified mode. Separate startup stalls from steady frames. Ask five new visitors to try without coaching. At least four should reach the map in one action and finish. Record unwanted motion, unexpected sound or unclear privacy. Check the exact commit in CI and on the hosted preview before release. Keep [#134](https://github.com/chenliangela-hue/foobow/issues/134) open for remaining evidence.
