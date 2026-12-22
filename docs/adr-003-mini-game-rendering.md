# ADR 003: Incremental illustrated mini-game rendering

Status: Proposed; engine adoption pending benchmark task F03.
Date: 2026-11-09.
Deciders: Foobow product owner and engineering integration owner.

## Context

Foobow already ships five Canvas 2D world scenes and nine DOM/CSS/Canvas Quiet Moments. The requested improvement is understandable, attractive, repeatable play with a shared art direction. A global framework replacement does not itself solve scale, action feedback, content, accessibility or enjoyment. Web completion precedes mobile feature work.

## Proposed decision

Keep the current web shell, API, catalog and progress contracts. Extract pure portable session rules and a minimal renderer boundary on East Lake first. Keep semantic UI outside the canvas. Compare existing Canvas 2D with pinned PixiJS on equivalent content; evaluate Phaser only if its built-in game systems justify selecting it instead. Adopt at most one new web renderer after measured performance, lifecycle, accessibility, dependency and production-build review. Simple rituals retain DOM/CSS where appropriate.

Use compatible WebGL as the proposed rich-renderer baseline. WebGPU is optional and feature-detected, with an explicitly tested DOM/static core-play fallback if GPU initialization fails. Do not assume a library's Canvas fallback is production-ready. Avoid true 3D unless a tested design needs it.

Native mobile remains a later gate. Retain Expo/React Native/TypeScript architecture. Recheck the supported Expo/RN/Skia package matrix and advisories, then compare native Skia with an isolated WebView using the accepted web game. Shared rules/content/assets are feasible; shared renderer implementation is not assumed.

## Options and trade-offs

| Option | Complexity / cost | Benefits | Consequences |
| --- | --- | --- | --- |
| Current Canvas + DOM | Lowest incremental dependency cost; existing team familiarity | Offline behavior, tested shell, no new production package | More custom rendering/lifecycle code; retain if benchmark benefit is weak |
| PixiJS + semantic shell | Moderate; one renderer adapter/build integration | Sprite/texture/effect tooling matches illustrated worlds | Bundle/context/memory testing and dependency upkeep; preferred spike candidate |
| Phaser + semantic shell | Moderate/high for small rituals | More complete game lifecycle/input/tween systems | Extra framework scope and migration work; use only if it replaces enough bespoke logic |
| Three.js / full web app rewrite | High art/runtime/migration cost | Appropriate for some future spatial experiences | No demonstrated need in current loop; defer |
| One Skia renderer for web/native now | High compatibility and web startup risk | Potential renderer sharing | CanvasKit and package transition review, delayed web improvement; reject as immediate path |

MIT license metadata was observed for PixiJS, Phaser, Three.js and both Skia package names. See the dated roadmap for exact version observations, maintenance signals, limitations and source links. Dependency-tree audit, license notices, example/test evaluation and actual shipped bytes remain adoption prerequisites.

## Actions / reconsideration

2026-11-17 evidence update. The product owner liked the local **Beneath the Lilies** prototype. Its fish-eye view makes true depth a candidate for that specific scene. Include the pinned Three.js prototype in F03 alongside the 2D baseline and relevant Pixi experiment. The browser evidence is Chromium on WebGL 2. Record real-device and other-browser evidence, test equivalent progression on the fallback, and compare against the existing budgets before adopting a renderer. Keep DOM/CSS for simple rituals unless their own prototype demonstrates a concrete need. [Prototype evidence](living-sanctuary-story-plan.md#beneath-the-lilies--2026-11-17-review-sample)

- [ ] F01 preserves current launch routes, saves, rewards and test evidence.
- [ ] F02 establishes art scale and motion consistency before asset expansion.
- [ ] F03 records comparable measurements and changes this ADR to Accepted only with a justified selection.
- [ ] F04 proves the boundary in one complete game; no speculative generic engine.
- [ ] Reassess if the preferred renderer misses startup/frame/accessibility budgets, cannot recover from context loss, or adds more code than it removes.
- [ ] Mobile tasks remain blocked until the web and dependency gates are complete.

Full specification: [mini-game roadmap](mini-game-refactor-roadmap-2026-11.md).

## December 11 public web design

Owner requested Three.js. Limit it to optional, local enhancements. Keep HTML as the input, state and completion surface even when graphics initialize. Compare the same game with the enhancement disabled. This leaves the broader native and renderer benchmark open.

- Use [Three.js](https://github.com/mrdoob/three.js/releases) [0.187.0](https://www.npmjs.com/package/three/v/0.187.0) as shipped. MIT, no runtime dependencies, established examples, tests and frequent maintenance. Use [WebGL 2](https://threejs.org/docs/pages/WebGLRenderer) and dispose resources. The retired dive build exports a limited WebGPU subset. Avoid coupling to it and to open [multi-canvas and renderer issues](https://github.com/mrdoob/three.js/issues).
- Keep [PixiJS](https://github.com/pixijs/pixijs/releases) [8.23.0](https://www.npmjs.com/package/pixi.js) out of the new scenes. MIT, mature 2D tooling and tests, active releases and rendering fixes. Sprites fit illustrated maps, but a second renderer and context would duplicate the scene lifecycle.
- Skip [React Three Fiber](https://github.com/pmndrs/react-three-fiber/releases) [9.8.2](https://www.npmjs.com/package/@react-three/fiber). Maintained MIT integration with React, documented lifecycle fixes and test tooling. Its React 19 peers and reconciler would increase scope and startup work on static pages.

Only the selected code ships. Check its license, package integrity, advisories and delivered size. No network renderer service or change to scores, retention or account authorization.

### Web artifact and verification

The two pages share the scene controller in `prototype/assets/lake/scene.mjs`. The browser downloads Three.js only on a requested bloom with motion enabled. The minified module is 542,749 bytes (135,913 bytes gzipped locally). The WebGL canvas caps its drawing buffer at 400 pixels wide. A 23-frame local software-rendering sample during After the Rain measured median / 95th percentile frame intervals of 17 / 17 ms at 390 px and 33 / 50 ms at 1280 px. Rendering stops at rest. These short desktop samples do not establish hardware frame rates. Cold dialog timing varied under concurrent test load. Retain a real phone startup and memory benchmark before extending this renderer.

For the bundled module, install exact `three@0.187.0` and `esbuild@0.28.2` in an isolated staging directory, audit it, then bundle this entry as ESM using `esbuild entry.js --bundle --minify --format=esm --outfile=lake.js`. Copy the output and upstream MIT license to `prototype/assets/lake/three/`.

```js
export { WebGLRenderer, Scene, OrthographicCamera, PerspectiveCamera, CanvasTexture, SRGBColorSpace, FogExp2, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, SphereGeometry, PlaneGeometry, RingGeometry, DoubleSide, Color, Vector3, InstancedMesh, Object3D } from 'three';
```

The lake and game illustrations are original generated artwork. The local fonts are Fontsource 5.3.1 latin WOFF2 subsets of Cormorant Garamond 500 regular and italic, and DM Sans variable weight. Their OFL notices live alongside the files. No font server is required on these entry pages.

Local checks exercised the landing interaction, all six screens and three puzzles on desktop browser engines at narrow and wide widths. Chromium also exercised the disabled GPU path and lost-context recovery. Keep real-device testing and human review of the six puzzle translations distinct from automation.


## November 27 renderer research

- **Three.js 0.187.0 (MIT)** fits a single genuinely spatial prototype. Reuse the WebGL 2 approach from the existing prototype and compare a feature-detected WebGPU build on the same scene. WebGPU still has renderer and material compatibility gaps. Verify equivalent controls and progression with reduced motion and without a GPU. [Package](https://www.npmjs.com/package/three) · [Renderer guide](https://threejs.org/manual/pages/webgpurenderer)
- **Babylon.js 9.38.0 (Apache-2.0)** offers glTF, physics and game tooling. Reconsider when the game needs those systems and measurements show they justify the extra integration. [Package](https://www.npmjs.com/package/@babylonjs/core) · [Engine specifications](https://www.babylonjs.com/specifications/)
- **PixiJS 8.23.0 (MIT)** fits illustrated 2D worlds and sprite effects. Its WebGL renderer is the production baseline, with WebGPU a candidate for testing. [Package](https://www.npmjs.com/package/pixi.js) · [Rendering guide](https://pixijs.download/dev/docs/rendering.html)

Keep the shipped puzzle mechanics and controls in semantic HTML. Before choosing a renderer, measure startup, frame time, asset size and memory on the same puzzle or spatial scene. Test touch, keyboard, reduced motion, and recovery after a lost graphics context. This research does not change the proposed ADR status.

## Desktop underwater visit

Use the same [Three.js](https://github.com/mrdoob/three.js/) MIT release and the existing WebGL2 path. Rebuilt the tree-shaken module using the entry above. The exact npm build dependencies had zero reported advisories at build time. [PerspectiveCamera](https://threejs.org/docs/pages/PerspectiveCamera.html) supplies a bounded first-person pan with a near shoal and a distant illustrated plane. The surface animation sleeps while submerged. The new original landscape and underwater WebP files are environment art, never evidence of the appearance of a particular lake. Abort the scene on exit, lost graphics or a change to reduced motion. Retain the playable surface, optional recording and an underwater still when WebGL is unavailable. No renderer or location data goes to a new service.

[Three on npm](https://www.npmjs.com/package/three) is actively maintained with examples, tests and frequent releases. Keep the audited revision pinned and check renderer compatibility before upgrades. A Blender or glTF pipeline is optional for future environments. Adding another renderer or shipping a full modeling stack to the browser is unnecessary for this bounded visit.

## December 22 approved 3D standard

The owner played and approved the [East Lake koi release](../samples/koi-release/README.md) as the standard for every Foobow game. For these immersive visits, true 3D with Three.js 0.187.0 on WebGL 2 is now the chosen approach. This replaces the earlier advice to avoid true 3D and to limit it to small enhancements. HTML still carries the words, controls and state, and every visit still needs a still-picture version.

It adds no package to the site. The bundled module is 546 KB and the first visit downloads about 1.1 MB. Measured frame times, including the dive's miss on Intel graphics, are in the sample's README. Native mobile remains a separate decision.
