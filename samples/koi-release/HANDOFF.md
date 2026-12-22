# Handoff: building the other games from this sample

**The owner approved this sample on 22 December 2026.** Match it or better it. Keep this folder as the reference: copy from it, and leave the original unchanged.

## What makes it feel good

Keep these six things and a new game will belong to the same world. Technique comes second.

1. **One continuous place.** The camera moves through a single scene. There are no cards, panels or page changes between steps.
2. **The visitor's touch causes everything.** The ring crosses the water at 1.25 units a second and the koi reacts when it arrives, not on a timer. Find the equivalent cause and effect in each game: breath and incense smoke, a hand and a bell, a lantern and the current.
3. **One light.** One sun direction and colour lights every material (`U.uSunDir`, `U.uSun`). Evening is a single number, `uEvening`.
4. **Few words.** One line and one button at a time. Every state waits for the visitor. No score, timer, streak or claim of merit.
5. **Colour has a job.** Red belongs to the koi and the seal. The interface is ink, cream and a thread of gold. Leaves stay jade, never neon; `grade` in `stage.mjs` enforces this.
6. **Quiet by default.** Sound is off until asked for, and the horizon never tilts.

## How it is built

| File | Role | For a new game |
| --- | --- | --- |
| `src/visit.mjs` | Rules: which step comes next. No screen, no clock | Rewrite |
| `src/koi-brain.mjs` | How the koi decides and moves. Plain numbers | Rewrite per living thing |
| `src/camera-path.mjs` | Visit state in, camera pose out | Keep the helpers, change `SHOTS` |
| `src/copy.mjs` | Every word, six languages | Rewrite |
| `src/quality.mjs` | Quality levels, first guess by chip, frame governor | **Reuse as is** |
| `src/engine/forge.mjs` | Compiles all shaders together so the page never freezes | **Reuse as is** |
| `src/engine/crowd.mjs` | Draws only what is visible, nearest first | **Reuse as is** |
| `src/engine/glsl.mjs` | Shared uniforms, noise, light, water and sky | Reuse, extend |
| `src/engine/water.mjs` | Swell, ripples, light net, surface from above and below | Reuse for any water |
| `src/engine/lotus.mjs`, `bed.mjs`, `air.mjs`, `koi.mjs` | Things in the scene | Reuse or replace |
| `src/engine/stage.mjs` | Order of the pictures and the final grade | Adapt |
| `src/sound.mjs`, `card.mjs`, `ui.css` | Sound, keepsake card, interface | Reuse, restyle lightly |
| `src/main.mjs` | Connects the parts | Adapt |

The first three have no Three.js and no page access, so they are tested in milliseconds. Keep it that way.

## Order of work

1. Write the rules and their tests.
2. Block the camera and one light with plain shapes. Get the composition right first.
3. Make the one cause and effect work, and make it clearly visible.
4. Add materials, then air (mist, motes, glints), then the grade.
5. Measure on integrated graphics **before** polishing.
6. Take screenshots of every transition, not only the resting views.

## Mistakes already made here

- **1.4 million triangles in the lake bed.** Beautiful in stills, 10 frames a second in use. The same picture needed about 180,000.
- **Testing on the wrong chip.** Chrome picks Intel graphics on this laptop, even when a page asks for high performance. Test there.
- **Computed noise in per-frame shaders.** Use `GRAIN` (a small texture) for anything drawn each frame. Use `NOISE` only for pictures baked once.
- **Shaders compiled one by one.** The page froze for 7 seconds. Register work with `pass`, `prepare` and `once`, then `await forge(...)`.
- **`pow()` of an interpolated value.** At antialiased edges it can fall below zero, and bloom turns the bad pixel into a white spark. Clamp first. `tests/shaders.test.mjs` watches for it.
- **Backdrops drawn last need their depth test on.** Otherwise they paint over the scene.
- **Physically correct ripples were invisible.** Looking down at water shows little reflection, so the sunset side of each ring is lit on purpose.

## Budgets

| | Limit | Here |
| --- | --- | --- |
| Frames under 20 ms at 1440 × 900 | 95% | See README |
| First download | 8 MiB | 1.1 MB |
| Longest freeze while loading | 0.5 s | About 0.3 s on Intel, 1.4 s on NVIDIA. **NVIDIA is over and still open** |
| Buttons | 44 px tall, never covered | Tested at 5 sizes and in 6 languages |

## Checks

```
npm ci
cd samples/koi-release
node --test tests/*.test.mjs
node tests/play.browser.mjs
node tests/play.browser.mjs speed
```

`play.browser.mjs` plays the visit by mouse and by keyboard, with reduced motion, with still pictures and after losing the graphics context. Run `speed` alone, because anything else using the graphics chip spoils it. `DISCRETE=1` selects the second chip.

`?debug&hold` freezes the scene and exposes `window.__lake`. For example, `__lake.run(2)` moves time on by two seconds.

## Joining Foobow

1. Copy the folder without `tests`, `tools` and `review` into `prototype/play/<game>/`, beside `courtyard` and `lamp`. It has no build step. Move its tests into the repository's `tests/` so CI runs them.
2. Link to it with `?from=/path/to/map`. Only same-site paths are accepted. Back and 返回地图 then return there.
3. Kept visits are stored in `localStorage` under `foobow.visits.v1` as `{ place, fish, activity, version, date }`. Check this against the format used in `foobow-v3` before joining.
4. Language is shared through `foobow.locale.v1`.
5. Check the site's content security policy for module scripts, `blob:` and `data:` images.
6. Release through the usual branch, pull request, checks and preview in `AGENTS.md`.

## Sources and licences

- [Three.js](https://github.com/mrdoob/three.js) 0.187.0, MIT, in `vendor/`. To rebuild, see `tools/three.entry.js`.
- Ripples and caustics follow Evan Wallace's published [WebGL Water](https://github.com/evanw/webgl-water) method. No licence was found there, so **no code was copied**; do not copy any.
- Projecting light through a mesh follows Martin Renou's [threejs-caustics](https://github.com/martinRenou/threejs-caustics), BSD-3-Clause. Also re-implemented, not copied.
- Koi steering follows Craig Reynolds' "arrival" behaviour.
- Fonts: Noto Serif and Cormorant, SIL Open Font License, texts in `assets/fonts/`. They contain only the characters used, so run `tools/fonts.py` after changing any words.
- The East Lake painting is `prototype/assets/lake/arrival.webp`, already in this repository.
- **Music:** none here. The score used in the owner's review belongs to the private design pack. Do not copy anything from that pack into this public repository. Use a track only after its rights are recorded in #147, and connect it to the app's one shared player.
