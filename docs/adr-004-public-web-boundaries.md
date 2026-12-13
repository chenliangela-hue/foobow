# ADR 004 — Public web application boundaries

**Status** Accepted for the web redesign on December 12, 2026. The renderer comparison in ADR 003 remains open for larger games.

## Context

The owner requested a quiet web experience and a structural review. The production artifact is the static `prototype/` tree. Its landing page and app have separate entry points. The app currently boots a large classic script and several global feature scripts. Some legacy ritual code still initializes even though the gallery now has only three puzzles. A change to a decorative effect should never prevent someone from reading, navigating or finishing a board.

## Decision

Keep one deployable website. Separate UI events, rules and optional rendering at the feature boundary. Use native modules and the existing Playwright and Node suites. No new server, account requirement or external asset service.

| Component | Owns | Boundary |
| --- | --- | --- |
| Landing | Language, daily blessing and entry links | The blessing updates before any optional scene loads |
| App shell | Navigation, device preferences, daily deeds, saved wishes, journal and local community preview | Existing browser storage and export/delete paths stay intact. No game result is written to them |
| Quiet Worlds | Dialog, focus, replay, localized labels, ephemeral session | Rules calculate stream layouts, water reachability, shuffled pairs and mosaic footprints without a DOM, account or GPU |
| Scene controller | Latest requested progress and teardown | Lazy import, skip reduced motion, discard stale completions, stop retrying an unavailable renderer. Progress is the only game input |
| Three.js adapter | WebGL 2 context, petal geometry, lights and rings | Stop after 2.4 seconds per interaction. Dispose on close, context loss, visibility or motion changes. The next interaction can rebuild after a lost context |
| Identity and API | Existing auth adapter and versioned endpoints | The static UI cannot verify an award. Account, moderation and payment authority stay server-side. No change to the Nest, Prisma or PostgreSQL targets of ADR 002 |

## Trade-offs

- Continuing with inline game setup would minimize files but leave shuffle, replay and async races coupled to the DOM. The small rule and scene modules let us test those paths with no browser or server.
- Replacing all global scripts with a new SPA framework would require a new build, routing and storage compatibility plan. It would expose the existing map, journal and account paths to unrelated risk. Revisit only when a measured need justifies migration.
- A separate game service would add latency and data retention decisions to ephemeral play. No session needs a network round trip. Keep future verified awards behind the existing server contracts.
- Static assets and licenses ship together. Rebuild the Three.js subset after a reviewed version change. A root package audit alone cannot inspect vendored browser files.

## Consequences and operations

The main remaining coupling is shared mutable state in `app.js`, including synchronous storage writes, eager legacy feature setup and overlapping CSS. Keep the tested guest and account boundaries when migrating each feature. Measure startup work before deferring map or ritual initialization. Preserve old routes, the shared catalog and all device keys. Review browser-storage failure and account export/deletion before expanding server-backed features.

Use `npm test`, `npm run test:browser`, `npm run test:browser:sanctuary` and `npm run test:visual`. Exercise a delayed import, disabled WebGL, lost context, reduced motion and sequential dialog openings. Check the release commit on its Vercel preview, then confirm the production alias. Recovery is a web revert or redeployment of the preceding verified artifact. No schema or storage rollback is needed.
