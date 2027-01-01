# Foobow web delivery

[Approved visit](east-lake-v3.md) · [Milestones #151](https://github.com/chenliangela-hue/foobow/issues/151) · [Project board](https://github.com/users/chenliangela-hue/projects/2)

A guest gets to East Lake in one choice from home, decides when to release a virtual Kohaku, then returns, saves a private memory or makes a separate greeting. A peaceful visit is complete even when the visitor keeps sound off and saves nothing.

## Implementation sequence

The board owns status. Work on the first unblocked item in sequence. Complete a desktop visit before expanding the catalog. Numbers below refer to repository issues.

| Order | Work | Demonstration and exit criteria |
| --- | --- | --- |
| 1 | Application structure #150 | Five destinations, language switch, responsive navigation, one in-app player. Move by keyboard through map, wishes, reading and album. Back restores the public place. No draft in the URL or history. |
| 2 | Home and collections #144, #154 | Switch weekly, monthly and fixed views. Change light independently. Lose a picture and recover. Roll back without losing saved visits. Source and export rights for each pair belong in #147. |
| 3 | Geography #143, #135 | Map and list share one record. Keep unverified custom points temporary. Exercise unknown and offline paths. Confirm legal usage, provider configuration, mainland availability and marker accuracy separately. |
| 4 | Interaction #145, #152 | One gesture calls the koi. A second releases it. The fish responds to the ripple, accelerates, glides, and leaves a fading wake. Dive, pause and return with sound and motion independently off. No reward popup. |
| 5 | Production assets #153, #147, #73 | Review the rigged model, water and plants under the actual camera. Test one sound mix across arrival, underwater and return. Document artist, rights, size and fallback. Confirm frame budgets on hardware before adding a species. |
| 6 | Memories #146 | Reopen and remove one saved day. Deny storage. Make and cancel a separate card. Check the exported portrait on a second device for privacy, readability and crop. |
| 7 | Release #149, #134 | Pass required checks on the exact commit, hosted desktop and narrow review, mainland acceptance and first-visitor testing. Use the release checklist. Keep approval and production evidence separate. |
| 8 | New places #155, #136, #137 | Recommend activities only for suitable habitats. Planting needs a return visit. A shared temple requires server seat leases, expiry, conflict and disconnect tests. |
| 9 | Other destinations #138, #139, #140 | Review traditional material as optional reflection. Approve moderation, retention, removal and reporting before enabling submissions. Test dedicated mobile compositions after desktop acceptance. |
| 10 | Optional pilots #88, #71 | Separate consent, identity, idempotent wallet receipts and standing rules. Keep legacy merit separate. No cost, check-in or sharing requirement on the quiet path. |

## Application boundaries

| Module | Responsibility |
| --- | --- |
| `destinations.js` | Labels and links shared by the first landscape and the app. Existing `today` ID serves Home and the previous daily journal. |
| `app/visit.js` | History, focus return, title, display settings and section navigation. Keep saved text, raw coordinates and account data out of route parameters. |
| `app/water-map.js` | Named viewpoints and a separate temporary water choice. List, pins and preview read the same data. The old village and direct water links remain usable. |
| `app/app.js` | Existing state, screen lifecycle, deed selection and journal. Keep session teardown here. |
| `app/wishes.js`, `app/stories.js`, `app/keepsakes.js` | Private reflection, original editorial content and explicitly saved device data. The greeting editor starts fresh. The legacy community composer remains a device-only preview. |
| `app/east-lake.mjs`, `shore.mjs`, `fish-view.mjs`, `swim.mjs` | Input, fish, camera and rendering. Dispose on exit and let the visitor finish on a still image when graphics fail. |

Keep the existing static site and the native [History API](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API). [Navigo](https://github.com/krasimir/navigo) offers route matching and [page.js](https://github.com/visionmedia/page.js) supports middleware. Neither justifies a second route dispatcher for these five existing screens. No new runtime dependencies.

## Scene collections and rollback

The first collection is `year-v1`, "One shore, four seasons": the shore of the arrival painting in spring, summer, autumn and winter, each with a painting for the day and one for the night (`prototype/assets/lake/year/`). It is what a new visitor sees. With "Monthly" it follows the calendar, with "Weekly" the next season comes every Monday, and a fixed season stays. Whoever has already saved another collection keeps it.

Once the page is quiet, `prototype/assets/lake/shore.mjs` lets the painting move: waves and glints on the water, drifting mist, and petals, fireflies, leaves or snow. It is plain WebGL without a library, draws thirty pictures a second at most, lowers its sharpness on slow devices, and stops when it is out of sight. With reduced motion, with data saving, without graphics or after a lost graphics context the painting stands still. The next season comes through a passing mist.

**Where the eight paintings come from.** They were made on 29 December 2026 from the site's own `arrival.webp` with the open model FLUX.2 [klein] 4B by Black Forest Labs (Apache 2.0, https://huggingface.co/black-forest-labs/FLUX.2-klein-4B). No other picture went in, and nothing from the private design pack.

The appearance record accepts a collection ID alongside the existing theme, cadence and fixed season. The two older collections use the site's existing lake paintings (`lake-v1`) and stream and village paintings (`garden-v1`). Preview before applying on the landing page. The album uses the same selection. Missing or unknown IDs resolve to the four seasons. Failed images fall back once to the arrival scene. To withdraw a set, remove its registry entry and keep the default intact. The preference only points to local files and has no effect on the private album or on sound consent.

The two older collections still use a color grade at night. Soundtrack editions, rights and export approval remain in #154 and #147. A local preview does not grant redistribution rights for the private reference set.

## The turning year (Lunar calendar, #138)

Wishes, "Lunar calendar", opens a round gate onto the four-seasons shore. The sun stands on its rim where it really is, and the moon beside it with its real shape. Dragging the sun, touching a term on the rim, the arrow keys or the two buttons walk through the twenty-four solar terms. Each term shows its days, one of its three old signs of nature, the lunar day, one small kindness and a way to a page of the site that suits it.

- **Code:** `prototype/app/year/`. `sky.mjs` holds the arithmetic, `words.mjs` the words, `page.mjs` the gate. It is fetched when the page is opened. If it does not arrive, the slip of paper it replaces is shown.
- **Sky:** the short formulas of Jean Meeus, "Astronomical Algorithms", chapters 25 and 47. Tests compare them with published equinoxes, solstices, eclipses and the Hong Kong Observatory's dates. The sun is right to about a quarter of an hour. Larger libraries (astronomy-engine and suncalc, both open source) do more than the page needs, so no dependency was added.
- **Time zones:** a term begins at one moment for the whole world. Its date is shown by the visitor's own clock, so it can differ by a day from a calendar printed in China.
- **Signs of nature:** "The Seventy-Two Phases" (月令七十二候集解, ascribed to Wu Cheng, 14th century), out of copyright. The translations are our own, and nobody who speaks French, Spanish, Thai or Japanese natively has checked them yet. The page says that they describe northern China.
- **No fortune:** no lucky days, no advice from the stars. A test guards the words.
- **Private:** no place is asked for. The line a visitor may write is cleared on leaving, and neither it nor the shown day is stored or put in the address.

## Draw a lot (#138)

Wishes, "Draw a lot", shows a bamboo tube with twelve lots. A visitor takes it and shakes it, or presses the button. One lot climbs out, flies up and becomes the rod of a hanging scroll. The scroll unrolls, a painting appears first as ink and then in colour, and two lines of an old poem write themselves onto the silk. Beside it stand the lines in the visitor's language, the poet and one quiet question.

- **Code:** `prototype/app/lot/`. `draw.mjs` holds the rules (the tube, the order of the lots), `words.mjs` the words, `paint.mjs` the living painting in plain WebGL, `page.mjs` the page. It is fetched when the page is opened. If it does not arrive, the slip of paper it replaces is drawn.
- **No fortune:** no lot is good or bad, and none tells the future. All twelve come once before one returns. Tests guard the words. The practice itself is old ([Kau chim](https://en.wikipedia.org/wiki/Kau_chim)); only its shape is borrowed. The open source projects found online tell fortunes, so nothing was taken from them and no dependency was added.
- **Poems:** Tao Yuanming and seven poets of the Tang dynasty, out of copyright. All twelve couplets were compared with the texts on [Chinese Wikisource](https://zh.wikisource.org/) on 31 December 2026. One of them, 曲径通幽处, also exists in another old wording. The translations and questions are our own, and nobody who speaks French, Spanish, Thai or Japanese natively has checked them yet.
- **Pictures:** the twelve paintings, the tube, the lot, the silk, rod and roller were painted for Foobow on 31 December 2026 with ChatGPT's picture tool through the Codex command line. Our own season paintings were given as the style reference, and nothing from the private design pack was used. `assets/lake/lots/maps.webp` marks by hand where each painting has water, mist and light.
- **Writing:** the couplet uses the Kai face of the visitor's system, and otherwise the letters of Noto Serif that the site brings along (SIL Open Font License).
- **Private:** which lot came and the line a visitor may write are never stored, sent or put in the address. Both are gone on leaving.
- **Without motion or graphics:** with reduced motion the finished scroll is there at once. Without WebGL the painting stands still and everything else works.
- **Speed, measured at 1440 x 900:** 98 to 100% of frames under 20 ms on a GTX 1650 Ti and on Intel UHD Graphics. The longest single frame was 83 ms, when the painting is handed to the graphics chip. The whole page needs about 1.9 MiB on the first visit, and each further lot 0.1 to 0.25 MiB.

## Dream reflection (#138)

Wishes, "Dream reflection" (周公解梦), is a valley at night. Eight very old dreams float in its mist. A hand brushes the mist aside, and it slowly closes again. A dream that is touched comes near and tells its story, with one question about the visitor's own dreams.

- **Code:** `prototype/app/dream/`. `mist.mjs` holds the rules (the mist, where the dreams float, the walk from one to the next), `words.mjs` the words, `scene.mjs` the valley in plain WebGL, `page.mjs` the page. It is fetched when the page is opened. If it does not arrive, the slip of paper it replaces is drawn.
- **Not a dream book:** later dream books took the Duke of Zhou's name to tell good signs from bad. This page does not, and says so. A dream here is a picture to look at, neither a sign nor a diagnosis. The note suggests talking to somebody, or to a doctor, when bad dreams often keep a person awake. Tests guard the words.
- **Sources:** Zhuangzi 2, the Analects 7.5, 南柯太守传, 枕中记, Li Bai's 梦游天姥吟留别, 开元天宝遗事, and Su Shi's 江城子 and 后赤壁赋, all out of copyright. The quoted lines were compared with [Chinese Wikisource](https://zh.wikisource.org/) on 31 December 2026. The deer dream of Liezi was left out because the deer is killed in it. The translations and questions are our own, and nobody who speaks French, Spanish, Thai or Japanese natively has checked them yet.
- **Pictures:** painted for Foobow on 31 December 2026 with ChatGPT's picture tool through the Codex command line. Three paintings of "Draw a lot" were given as the style reference, and nothing from the private design pack was used. The dreams were painted on a plain ground and freed from it by a small script.
- **Private:** which dream was met and the line a visitor may write are never stored, sent or put in the address. Both are gone on leaving.
- **Every hand:** each dream is a real button with a name, so keyboard and screen reader reach all of them. With reduced motion, or without WebGL, the valley stands still and clear and everything else works.
- **Speed, measured at 1440 x 900:** 98 to 100% of frames under 20 ms on a GTX 1650 Ti and on Intel UHD Graphics. The longest single frame was 50 ms, when a dream comes near for the first time. The whole page needs about 2.3 MiB on the first visit.

## Eight characters (#138)

Wishes, "Eight characters" (求八字), is a gallery by a lake at dusk. Four revolving lanterns hang from its beam, one each for the year, the month, the day and the hour. Their silk shows the two old characters of each, with a picture of nature and an animal. They begin with the present moment, so nobody has to give a date. Pulling a lantern sideways turns it, and time goes along.

- **Code:** `prototype/app/pillars/`. `counts.mjs` holds the counting, `words.mjs` the words, `scene.mjs` the lanterns in plain WebGL 2, `page.mjs` the page. It is fetched when the page is opened. If it does not arrive, the slip of paper it replaces is drawn.
- **Conventions, where traditions differ:** the year changes at the start of spring and the month with the solar terms, both from the sun's calculated place. The day changes at eleven at night, with the hour of the rat. The clock is the one of the visitor's device; no place is asked for, and no correction for true solar time is made. The page says so.
- **Not a fortune:** the page only tells the names. It says nothing about a person's character or future. Tests guard the words.
- **Private:** another moment, such as a birthday, can be looked at. It is never stored, sent or put in the address, and leaving the page forgets it. Tests check this.
- **Sources:** the pictures of the ten stems and the short lines follow 滴天髓, and the rule for the months is the one quoted in 容斋四笔 10. Both were compared with [Chinese Wikisource](https://zh.wikisource.org/) on 31 December 2026. The translations and questions are our own, and nobody who speaks French, Spanish, Thai or Japanese natively has checked them yet.
- **Prior art:** [lunar-javascript](https://github.com/6tail/lunar-javascript) and [tyme4ts](https://github.com/6tail/tyme4ts) (both MIT) are maintained and do the same counting, together with a whole fortune-telling almanac. The sun's place was already calculated for the lunar calendar page, so no dependency was added.
- **Pictures:** painted for Foobow on 31 December 2026 with ChatGPT's picture tool through the Codex command line. Nothing from the private design pack was used. The characters are set in Noto Serif (OFL).
- **Every hand:** the four names are buttons, so keyboard and screen reader reach all of them. With reduced motion, or without WebGL 2, the same lanterns hang still.
- **Speed, measured at 1440 x 900:** 98 to 100% of frames under 20 ms on a GTX 1650 Ti and on Intel UHD Graphics. The longest single frame was 33 ms. The whole page needs about 1.8 MiB on the first visit.

## Baby names (#138)

Wishes, "Baby names" (宝宝起名), is a crabapple branch over still water on a spring morning. Each of its twelve buds holds one character from the Book of Songs. A bud that is touched opens, comes down and floats on a lotus leaf, and its character writes itself over the water with its sound, meaning and line. Two that float together make a name, which can be turned round.

- **Code:** `prototype/app/names/`. `branch.mjs` holds the rules (where the flowers hang and float, which opens next), `words.mjs` the characters and words, `scene.mjs` the pond in plain WebGL 2, `page.mjs` the page. It is fetched when the page is opened. If it does not arrive, the slip of paper it replaces is drawn.
- **A wish, no fate:** nobody is asked for a name, a birthday or anything about a child. No strokes are counted and no name is ranked. The page says so, and tests guard the words.
- **Private:** which flowers were opened and the line a visitor may write are never stored, sent or put in the address. Both are gone on leaving.
- **Sources:** ten poems of the Book of Songs, out of copyright. The lines were compared with [Chinese Wikisource](https://zh.wikisource.org/) on 31 December 2026; the numbers are the usual ones among the 305 poems. The translations are our own, and nobody who speaks French, Spanish, Thai or Japanese natively has checked them yet.
- **Prior art (1 January 2027):** [holynova/gushi_namer](https://github.com/holynova/gushi_namer) makes names from old poems by chance and keeps the source line of each, which is worth having and is done here too. [NanBox/PiPiName](https://github.com/NanBox/PiPiName) ranks names by counting strokes, which this page must not do. Built fresh, without a dependency.
- **Pictures:** painted for Foobow on 31 December 2026 with ChatGPT's picture tool through the Codex command line: the pond with its bare branch, one flower in six steps of opening, six petals and a leaf. Nothing from the private design pack was used. The characters are set in Noto Serif (OFL).
- **Every hand:** each bud is a real button, so keyboard and screen reader reach all of them. With reduced motion, or without WebGL 2, the flowers hang and float still.
- **Speed, measured at 1440 x 900:** 99 to 100% of frames under 20 ms on a GTX 1650 Ti and on Intel UHD Graphics. The longest single frame was 33 ms. The whole page needs about 1.4 MiB on the first visit.

## Symbols (#138)

Wishes, "Symbols" (占卜), is a bed of fine sand. A visitor draws three lines in it, from the bottom up. Each is whole, or broken in the middle. When the third is done the lines fill with light, and the wind carries the sand off one of eight landscapes: sky, lake, fire, thunder, wind, water, mountain or earth, the eight old pictures of nature from the Book of Changes. Each comes with its short old line and a question to ponder.

- **Code:** `prototype/app/sand/`. `lines.mjs` holds the rules (what a pull of the hand means, which three lines make which picture), `words.mjs` the words, `scene.mjs` the sand in plain WebGL 2, `page.mjs` the page. It is fetched when the page is opened, and a landscape only when two lines have been drawn. If the page does not arrive, the slip of paper it replaces is drawn.
- **No oracle:** nothing is drawn by chance. The visitor's hand decides, all eight pictures can be chosen openly, and none is better than another. The page says that it tells no future. Tests guard the words and the absence of chance.
- **Private:** the picture and the line a visitor may write are never stored, sent or put in the address. Both are gone on leaving.
- **Sources:** the old lines are from the Commentary on the Images in the Book of Changes, out of copyright, compared with [Chinese Wikisource](https://zh.wikisource.org/) on 1 January 2027. The translations are our own, and nobody who speaks French, Spanish, Thai or Japanese natively has checked them yet.
- **Prior art (1 January 2027):** [strobus/i-ching](https://github.com/strobus/i-ching) and [vicalejuri/iching](https://github.com/vicalejuri/iching) are oracles that cast by chance, which this page must not do. For the sand, [LanLou123/Webgl-Erosion](https://github.com/LanLou123/Webgl-Erosion) works with a field of heights, which is more than three furrows need. Built fresh, without a dependency.
- **Pictures:** eight landscapes and the sand, painted for Foobow on 1 January 2027 with ChatGPT's picture tool through the Codex command line. Nothing from the private design pack was used. The characters are set in Noto Serif (OFL).
- **Every hand:** two buttons draw the same lines for keyboard and screen reader, and eight more draw a whole picture. With reduced motion, or without WebGL 2, the sand gives way at once.
- **Speed, measured at 1440 x 900:** 99 to 100% of frames under 20 ms on a GTX 1650 Ti and on Intel UHD Graphics. The longest single frame was 50 ms. The page needs about 1.5 MiB on the first visit. After two lines the two landscapes that are still possible are fetched, together 0.4 to 0.7 MiB.

## A blessing (#138)

Wishes, "A blessing" (祈福), is a study on a rainy night. Drops run down the window. A visitor chooses a wish, thanks or remembrance, may write a line, and lights a lotus lamp. Its warmth spreads through the room, the rain ends, the moon comes out and the garden lanterns burn. A wish brings moonlight onto the pond, thanks a few drifting maple leaves, remembrance fireflies.

- **Code:** the writing, the buttons and the privacy rules stay in `prototype/app/wishes.js`. `prototype/app/lamp/` is only the picture: `room.mjs` says where things are and how the light spreads, `scene.mjs` draws it in plain WebGL 2, `page.mjs` wakes it. If it does not arrive, or with reduced motion, the two paintings fade into each other.
- **Private:** the words and the kind of lamp are never stored, sent or put in the address. Nothing is counted, and no lamp earns anything. Touching the picture lights the lamp, and never clears what was written.
- **"Ask for kindness"** shares the room, with its slip of paper in front.
- **Prior art (1 January 2027):** [codrops/RainEffect](https://github.com/codrops/RainEffect) is the best-known rain on glass, but its licence is its own and not a standard one. [raindrop-fx](https://www.npmjs.com/package/raindrop-fx) is MIT, and would be a new dependency for one window. Drawn fresh in one shader; no code was taken from either.
- **Pictures:** one room painted twice, in the rain and with the lamp lit, for Foobow on 1 January 2027 with ChatGPT's picture tool through the Codex command line. The two match to within one pixel. Nothing from the private design pack was used. They replace the flat lotus `flame.webp`.
- **Speed, measured at 1440 x 900:** 99 to 100% of frames under 20 ms on a GTX 1650 Ti and on Intel UHD Graphics. The longest single frame was 50 ms, while the lamp is being lit. The page needs about 1.7 MiB on the first visit.

## Art and motion review

Keep the top of the fish below the far bank at every heading. The local renderer projects the body onto the near water, with a separate wave mesh above it. Check the wake behind the tail and clip edges at 390 and 1280 pixels. The timeline and water use the same clock, which stops offscreen and during a dive.

The original Blender study derives from the procedural fish. It reuses its generated surface and fin maps. The review GLB is 561,868 bytes with eight joints, six material groups and embedded textures. A fresh import preserved Idle, Approach, Brake and Coast. At the middle of each clip at least one vertex moved by more than 30 mm. The largest first-to-last displacement rounded to 0.00000 mm. This checks motion and seam positions only. Check orientation, gill motion, water lighting, natural turning, draw cost and device memory under the real camera before replacing the web mesh.

Use the approved storyboard's beats on pages 32–35. Keep the camera level, frame a recognizable inlet and let visitors set the pace. Compare the [Three.js water study](https://threejs.org/examples/webgl_shaders_ocean.html) at lake scale and [clip blending](https://threejs.org/examples/webgl_animation_skinning_blending.html) for idle, approach, brake and coast. Verify a [glTF import](https://threejs.org/docs/pages/GLTFLoader.html) against Blender source before changing the procedural baseline. No borrowed demo models or reference footage in production. WebGPU remains a comparison until it meets the same fallback and frame requirements.

East Lake uses a generated mesh with independent gills and fins. A pool of six ripples follows the tail and fades over 1.65 seconds. The submerged camera glides forward once, then stays level. Pointer or arrow input changes the view at up to 30 degrees per second. Pause freezes the view. Reduced motion uses an illustration. On a dive the optional lake score fades to a 920 Hz low-pass filter. Returning restores the original tone. Mute never starts audio.

For each new scene, check arrival, input, effect, cancellation, return and static alternative. Test one place in the six supported languages, two themes, keyboard, touch, reduced motion, storage denial and renderer failure. Publish only after the [acceptance checks](east-lake-v3.md#acceptance-before-release) pass. Roll back a failed build and collection together. Keep the device album intact.
