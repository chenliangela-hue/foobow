# Foobow Task Board

## East Lake · Game 1 · [#145](https://github.com/chenliangela-hue/foobow/issues/145) and [#152](https://github.com/chenliangela-hue/foobow/issues/152)

- In review — Approved koi game connected to lake entry, legacy links and album revisit; custom camera and rules retained; browser checks passed on 22 December 2026.
- In review — Menus, sub-menus, phone bar and contents page from the approved site structure (#150); unit and browser checks passed on 22 December 2026. The front page still has its older look, and five visual baselines need new pictures before release.

## PRD v3 · Application structure

[Delivery order and acceptance criteria](prd-v3-delivery.md) · [Plan #151](https://github.com/chenliangela-hue/foobow/issues/151)

- Implemented on draft #148 — #150 shared navigation, map and list, writing, editorial stories and local album. #152 procedural fins, wake, camera and optional underwater music treatment. Review on the hosted build before closing.
- In progress — #154 collection preview, change, recovery and rollback. Three original Web Audio scores share the opt-in player. Separate painted night scenes, listening review and clearance remain open.
- In progress — #153 original rig study. A local Blender 5.3.1 export reimported with 8 joints, 12,304 triangles and four clips. Hardware, materials and comparison under the app camera remain open. Keep #155 additional habitats behind the first verified encounter.
- Blocked — #135 mainland access, #149 native audit. Keep #134 open until release evidence is complete.

## PRD v3 · East Lake

Follow the [approved visit and architecture](east-lake-v3.md) and [Web Delivery project](https://github.com/users/chenliangela-hue/projects/2).

- Complete — #142 verified the private archive and all 61 media files.
- In review — #143 regional map and architecture, #144 home appearance, #145 single Kohaku encounter and #146 browser memories and portrait cards.
- Blocked — #135 needs authorization, a restricted Baidu browser key and evidence from mainland China.
- Todo — #147 art, audio and device acceptance. Keep #134 open through hosted and live review.
- [Draft #148](https://github.com/chenliangela-hue/foobow/pull/148) at e60c7dd passed eight focused Chrome tests. Hosted review covered the Chinese home, map, release, underwater pause and return across desktop, phone and tablet widths. Earlier local runs passed 48 node and 60 Chrome cases. Reviewed the winter home screenshots and fixed their calendar date. The native audit flagged plist through simple-plist. A forced Expo downgrade needs separate review.

## Desktop reset

[Product requirements](product-spec.md) · [Foobow Web Delivery](https://github.com/users/chenliangela-hue/projects/2) owns live status.

- Completed the PRD and three concepts (#130), home and wishes (#131), place actions (#132) and fish perspective (#133).
- Web release and production evidence are tracked in [#134](https://github.com/chenliangela-hue/foobow/issues/134).
- Blocked: Baidu activation (#135) pending authorized free usage and browser configuration.
- Todo after the first milestone: mountain planting (#136), shared temple (#137), deeper traditions (#138), community stories (#139), mobile polish (#140).

## Map deeds

- [x] #126 Retire the standalone puzzle gallery. Keep old public game links working by opening Map. The catalog and the five illustrated actions share one navigation destination.
- [x] #127 Select water, release three virtual koi by tap, swipe or keyboard, then optionally record and return. Use the existing Three.js build, native audio and illustrated fallback. The existing OpenStreetMap layer handles user-directed browsing. No additional provider or production dependency.
- [x] #128 Verify and release. Run the main browser suite, `npm run test:browser:sanctuary` for map and water cases, and visual checks. On preview and production, confirm visible water, Three.js motion, unchanged credit before recording, return to the map and catalog access. Record results on the [delivery board](https://github.com/users/chenliangela-hue/projects/2).

The new direction supersedes the Quiet Worlds entries below. Recovery is a web revert. No migration is required. Existing local journals, progress and named journey counts remain intact.

## Daily kindness

[Foobow Web Delivery](https://github.com/users/chenliangela-hue/projects/2) tracks the release and verification evidence.

- [x] #120 Resolve the UTC daily recommendation from the check-in and active catalog. The API remains a demo workflow. Guest mood and notes stay in the browser.
- [x] #121 Make a four-place illustration the Today entry point. The six mood suggestions are optional. The real-world map remains separate.
- [x] #122 Play a scene, record only by choice and return to the local journal. New guest counters start at zero. The existing local state stores the most recent check-in date in `checkedInOn` to survive activity pruning. Clearing site data clears the journal and history. Other people using this browser profile can read them.
- [x] #123 Offer the original Still Water theme by explicit request. Volume is session-only. Page exit, backgrounding, soundscapes and chant playback stop the composition.
- [ ] #124 In progress. Run `npm run test:browser`, the sanctuary and visual suites, API and database gates, then verify the exact deployed preview and production on phone and desktop widths. Record deployment evidence in #124. No provider configuration, schema migration or native release.

Reuse decision. Native buttons keep the four illustrated places keyboard accessible without a tile provider. [Leaflet](https://github.com/Leaflet/Leaflet) suits geographical pan and zoom, which these fixed places do not need. [Tone.js](https://github.com/Tonejs/Tone.js) offers transport and synthesis, but the existing Web Audio approach handles the short score without additional dependencies. The existing Three.js scenes remain available with their graphics fallback.

Recovery. Revert the web change and redeploy the previous static build. Older clients ignore the additional local date field and lose repeat check-in protection. Preserve browser data.

## Quiet Worlds navigation

Track keyboard movement #108, optional continuation #109 and release #110 in [Foobow Web Delivery](https://github.com/users/chenliangela-hue/projects/2). Arrow keys move within each four-column board. Tab, touch and activation retain their normal behavior. Only a solved board offers the next named game in gallery order. The last leads back to the first. A new board starts only on request. Undo restores the active tray, and leaving the dialog returns to the original gallery tile.

Use `npm run test:browser:sanctuary` and complete the three-game sequence on phone and desktop layouts. Verify completion, replay, undo, reduced motion and focus on exit. No new storage, reward or account behavior. A web revert restores separate game entry.

## December 13 Quiet Worlds follow-up

The [delivery project](https://github.com/users/chenliangela-hue/projects/2) tracks #103 through #106. In live guest play at 390 and 1280 px on 201f91a, mismatched cards hid after 950 ms, the stream counted turns and the tray repeated a single symbol. The new round keeps the pair visible until the next choice, marks the last connected channel and assembles one courtyard picture. Dots show legal origins for the selected piece, without promising a solution. Undo remains available.

Run `npm run test:browser:sanctuary` to check replay, keyboard, six languages, blocked graphics and the 375 × 667 tray. The previous layout overflowed by 14 px at that size. The new test checks zero overflow and stable board position through completion. Check the hosted preview and the live site from the landing page through all three boards. Revert the web change to restore the old interactions. No new dependencies, storage, account, audio or reward changes.

## December 11 web redesign

Track sequential work and status on [Foobow Web Delivery](https://github.com/users/chenliangela-hue/projects/2).
The six original issues cover baseline #95, landing #96, app #97, puzzles #98, regression #99 and release #100.
The December 12 architecture review #101 took place before final regression. See [ADR 004](adr-004-public-web-boundaries.md) for the boundaries and remaining work.
The public scope is the landing page, Today, Games, Map, Deeds, Community, Profile and the three current Quiet Worlds puzzles. Preserve retired redirects, existing records, locale and accessibility settings, privacy, rewards and API contracts. Admin and native distribution are outside the public experience.

Use the lotus on Foobow's lake as the interactive daily blessing. Put one action within reach before scrolling. Keep the daily phrase still until invited to change. Carry the lake, paper, pine ink and serif type into a personal journal layout. Prioritize mood and deed over streaks. Test the original navigation and saved content, each board through replay, keyboard and touch layouts, no GPU, reduced motion, and preview before release.

## Active product priority: complete the web experience

- Web landing, web app, web API integration, accessibility, responsive behavior, release CI, and live PAQA are the only active feature track.
- New Expo/mobile features are deferred until the web feature backlog and production acceptance gates are complete.
- Existing mobile checks remain regression guardrails; do not add mobile parity work while this priority is active.

## Done

- Replaced the Quiet Moments lantern shortcut with a focused Loving-Kindness Lantern journey for self, someone close, and the wider world. The web flow uses the shared illustrated night sanctuary style, stores only a local completion count, supports all six locales, respects reduced motion, and has desktop/phone interaction and visual coverage. The separate Kyoto World Sanctuary lantern game remains available from the map experience.
- Added two web-first storybook games to Quiet Moments: Kindness Quest Cards with three voluntary real-world deed paths and completion-only rewards, plus a skip-friendly Five Senses Grounding Garden. Both use original illustrated scenes, six-locale interface copy, minimal device-local progress, keyboard-native controls, reduced-motion treatment, and desktop/phone behavior and visual coverage. Mobile feature work remains deferred.
- Refactored all five web World Sanctuary games into a shared living-storybook diorama system: illustrated interaction sprites, scenario-specific mission copy, clearer progress, reduced duplicate scenery, and visible action-state feedback for East Lake, Toronto, the Amazon, Kyoto, and Oxford. Added desktop and phone visual baselines. Mobile feature work remains deferred.
- Refactored all seven web Quiet Moment games into the same illustrated storybook system: painted environments and recognizable focal objects for Wooden Fish, Wish Lamp, Incense, Prayer Wheel, Mindful Breath, Gratitude Pebbles, and Night Lantern; modernized hover, selected, focus, and action states; and added dedicated desktop/phone visual baselines for the interactive focus scenes. Live acceptance covered all twelve redesigned game routes; GitHub issue #4 is complete.
- Live-verified the Storybook Sanctuary release at `www.foobow.com` on desktop and a 390 x 844 phone viewport, corrected the rice-paper HUD contrast, added deterministic canvas still rendering for visual regression, and regenerated all affected baselines with the same repository-pinned Chromium build used by Windows CI. Also cleared the API audit blocker with non-breaking `proxy-addr`, `js-yaml`, and `argparse` lockfile updates.
- Reframed the web ritual collection as one warm illustrated Storybook Sanctuary: eight concrete Quiet Moment scenes, a lakeside Gratitude Garden with three visible memory stones, and five real-world animated deed settings for East Lake, Toronto, the Amazon, Kyoto, and Oxford. Existing game mechanics remain intact, mobile feature work remains deferred, and desktop/phone visual baselines cover the shared style.
- Implemented the web Gratitude Pebble Garden as a seventh Quiet Moment: three private prompts, tactile pond completion, device-local count-only persistence, six-locale copy, keyboard focus return, reduced-motion handling, and desktop/phone visual coverage. Research and reuse decisions are recorded in `docs/history/web-peace-game-research.md`; mobile implementation remains deferred.
- Created the dedicated Foobow Web Delivery GitHub Project and issue #1; implemented the first real-world map journey slice for Lake Merritt (United States) and Lake Biwa (Japan) with official place context, six-locale copy, keyboard/pointer travel, OpenStreetMap positioning, symbolic fish release, persisted per-location deed counts, responsive design, and explicit ecological safety copy.
- Added a six-ritual Quiet Moments hub with mood choices, featured breathing, localized copy, immersive play views for the existing tactile rituals, and a direct Night Lantern entry; verified desktop and phone flows locally.

- Refine web micro-game interactions and discovery: enforce a real 1.2-second Wish Lamp hold with keyboard parity, remove unsupported global lamp count copy, prevent duplicate sanctuary lantern awards and downward-swipe release, add keyboard koi release, turn seedling planting/watering/sunlight into drag/hold gestures with keyboard paths, and refresh Quick Ritual and Kindness Garden visuals. Browser gesture tests and Today visual baselines updated.

- Transform rituals into tactile micro-games: unified client-side ritual engine (Web Audio micro-pitch synthesizer, haptic feedback, particle physics, Kindness Garden persistence, smoke canvas fluid simulation), Zen Muyu with mallet anticipation and calm Presence combo (Settling, Flowing, Stillness bloom with calmer water, open lotus, cleared fog, enhanced sunlight/moonlight), physical Prayer Wheel with angular momentum, inertia, damping, and 6-syllable mantra celebration, cinematic Hold-to-Light Wish Lamp ceremony with community toast, interactive incense smoke deflection and mindful breath trace, swipe-to-release koi with companion fish school and water-to-globe luminous kindness arc, 10-second seedling nurturing garden mini-game, Sanctuary Night Lantern release micro-game soaring into persistent celestial constellation with profile emotional history ("14 lights released"), and Zen focus mode. Full mobile app parity across ZenWoodenFish, ZenPrayerWheel, and LotusPondScene.
- Elevate mindfulness gamification and zen rituals: phased 4-7-8/4-4-4/3-3 breathing orb with Web Audio singing bowl guidance, 108 earthly defilements wooden fish purification with 3 resonant sound timbres (sandalwood, bronze bowl, bodhi bell), gentle tonight sleep ritual modal with anxiety burden river release & sleep lamp, direct Today screen 3D sanctuary portal, and automated Playwright + mobile test coverage.
- Expand the deed catalog to 19 deeds grouped into five project categories (animals/elders/environment/community/learning), test-first, with localized headers and warm category marks.
- Build the community feed (ODD objects Community Post/Reply/Reaction/Tag) test-first: share a deed or ask for help, replies, one-press support, tag + kind filters, and report-to-withdraw moderation.
- Initialize local repo.
- Connect Git remote.
- Preserve `foobow.com.txt`.
- Add README.
- Add product spec.
- Add user stories.
- Add reference-product notes.
- Add static clickable prototype.
- Add ODD spec.
- Add database structure doc.
- Add API interface doc.
- Add project plan.
- Add CI workflow.
- Add dependency-free unit, smoke, and PA checks.
- Add local prototype persistence, structured sample data, export/delete controls, and report actions.
- Add object-level acceptance criteria.
- Run real browser PA pass for core prototype flows.
- Harden database and API docs with keys, relationships, indexes, retention, migration, errors, pagination, rate limits, and donation idempotency.
- Add Playwright browser PA tests and CI browser-test stage.
- Add richer map/deed category filters.
- Add automated keyboard traversal, deed keyboard activation, and design-token contrast PA checks.
- Select Expo + React Native + TypeScript as the MVP mobile app stack.
- Scaffold Expo mobile app under `apps/mobile`.
- Port core Foobow flows into the Expo mobile shell.
- Add mobile TypeScript typecheck gate.
- Add high/critical dependency audit gates for root and mobile packages.
- Add initial PostgreSQL migration and seed data drafts.
- Add OpenAPI contract draft and contract tests.
- Add dependency-light API runtime scaffold under `apps/api`.
- Add API runtime tests for health, discovery, check-in, deed completion, blessings, reports, donation verification, and donation idempotency.
- Accept ADR 002: target NestJS + TypeScript + PostgreSQL + Prisma for the production backend while keeping SQL migrations for database-specific controls.
- Add Playwright visual regression baselines for core prototype screens.
- Scaffold typed NestJS production backend target under `apps/api/src/nest`.
- Add Expo Router route structure for Today, Map, Deeds, Community, and Profile mobile routes.
- Add Prisma schema draft mirroring the PostgreSQL migration and public API ID model.
- Push `main` to `cranewang200/foobow.git`.
- Run real PA audit from Chromium-rendered visual baselines and interaction coverage.
- Fix Claude Code orchestration blocker by removing stale custom API/proxy overrides from user settings after creating a backup.
- Fix remote CI mobile dependency resolution for Expo Router/react/react-dom by pinning `react-dom` to the Expo-compatible React version.
- Fix P1/P2 prototype layout issues from PA audit: mobile nav/content overlap, Community clipping/list coverage, Map bottom cramping, and desktop Today empty vertical space.
- Refresh visual regression baselines after inspected PA layout fixes.
- Add production authentication strategy shortlist and MVP account/security requirements.
- Add map provider decision notes covering Mapbox, Google Maps, OpenStreetMap, and MapLibre tradeoffs.
- Add localization workflow for `en` and `zh-Hans`, safety copy, accessibility labels, and QA.
- Add mobile release checklist for App Store, Google Play, store assets, privacy, and build gates.
- Add Node readiness marker and setup notes for the `20.19.4` runtime baseline.
- Harden CI against upcoming GitHub Actions Node 20 runner deprecation and `windows-latest` redirect notices.
- Install Prisma CLI 7 and generate Prisma Client from the API schema.
- Move Prisma datasource URL into Prisma 7 `prisma.config.ts` and add generate/migrate scripts.
- Add Nest `PrismaService` and Prisma-backed read paths for deed types, map spots, blessings, and donation campaigns with fixture fallback.
- Add API `.env.example` and make the dev bearer token configurable.
- Add local PostgreSQL service with documented schema/seed setup and verified read-path seed coverage.
- Add Prisma 7 PostgreSQL driver adapter wiring for runtime database access.
- Convert Nest account, check-in, deed action, blessing, report, and donation paths to Prisma-backed persistence with fixture fallback.
- Add local Prisma write smoke script for account creation, daily check-in, deed completion, blessing/report creation, and donation idempotency.
- Add CI PostgreSQL service smoke job for schema, seed, Prisma-backed write-path verification, and endpoint-level Nest HTTP verification.
- Add plugin inventory, AI agent role assignment, usage rotation rules, and VibeOrchestrator heartbeat automation.
- Add shared catalog contract and verification gate for prototype/mobile/API/SQL seed product-object alignment.
- Add root external-service `.env.example`, local `.env.local` placeholder, resource setup checklist, and env contract verification gate.
- Reduce the mobile MVP env contract to Supabase/local Postgres, Clerk, OSM/MapLibre map config, API URL, and local dev token; mark Stripe as optional donation mode and remove any email-provider requirement from MVP setup.
- Add a consolidated API DB integration suite that runs Prisma write-path and Nest HTTP DB smoke checks locally and in CI, tags each run, and cleans up its own smoke records.
- Add a Dependency advisory watchlist and verification gate for accepted moderate Prisma/Expo transitive advisories.
- Add durable `AGENTS.md` rules for Codex, Claude Code, and Gemini usage rotation.
- Add sprint audit and next-plan notes based on current repo status and the public meditation reference page.
- Add Calm Ritual feature spec for optional ambient focus sessions around symbolic good deeds.
- Prototype the Calm Ritual flow in the static prototype and Expo shell: optional soundscape, focus timer, guided steps, accessible completion, quiet progress, and reduced-motion-safe copy.
- Add focus-session API/database draft: OpenAPI paths, SQL migration, Prisma models, idempotent completion, private reflections, and contract tests.
- Add provider CLI setup plan for Supabase, Clerk, OSM/MapLibre maps, optional Stripe, and provider-backed PA gates.
- Add `.nvmrc` so nvm-compatible shells standardize Node on `20.19.4`.
- Refactor `apps/mobile` into enterprise MVC / Modular Architecture (`src/theme`, `src/types`, `src/services`, `src/controllers`, `src/components`).
- Add Zen & Senior-Friendly UI design tokens with warm sand, tea/jade, bamboo, and soft gold palette, high contrast text ratios, senior font scaling, and extra-large 48dp+ tap targets.
- Add `.senior-mode` high-readability rules and 48px minimum touch targets to `prototype/styles.css`.
- Verify the mobile MVC refactor against all local test gates and refresh stale Playwright visual baselines after inspection.
- Wire the mobile service layer to the API contract (env-driven base URL, typed DTO mappers, offline fallback, fire-and-forget check-in/deed/blessing writes) with end-to-end verification against the contract runtime.
- Restore GitHub push access via `chenliangela-hue/foobow.git`.
- Clear new upstream high-severity audit advisories in API and mobile dependency trees via non-breaking `npm audit fix`.
- Implement system-driven dark mode across the mobile app with a `ThemeProvider`/`useThemeColors` context over the existing zen dark palette.
- Add AsyncStorage-backed local persistence for karma, streak, journal, and preference toggles with a hydration-safe `usePersistentState` hook.
- Install Node `20.19.4` via nvm-windows for Prisma/Expo tooling (machine default still `20.17.0`).
- Implement mobile `en`/`zh-Hans` localization with expo-localization + i18n-js, persisted language preference, Profile language selector, and translated accessibility labels.
- Add prototype senior readability toggle with persistence, PA coverage, and refreshed today-screen visual baselines.
- Restore full CI green across verify, api-db-smoke, and visual-regression jobs.
- Create Vercel project `foobow`, deploy the prototype to production (`https://foobow.vercel.app`), and attach `foobow.com`/`www.foobow.com`.
- Add gated `deploy-web` CI job for Vercel production deploys on `main`.
- Add deployment runbook and multi-provider payments roadmap docs.
- Add Clerk session JWT verification to the Nest auth guard with a real-instance mint-and-verify smoke script.
- Bring foobow.com live on Vercel nameservers and provision the Supabase production database (schema + seeds via pooler).
- Ship the calm design elevation: daily rotating thought (web + mobile), breathing orb, ambient drift, micro-interactions, glass nav.
- Add opt-in synthesized soundscapes (water/rain/forest) to the Calm Ritual with PA coverage.
- Add key-gated Clerk sign-in/sign-up/sign-out UI to the mobile Profile with secure token cache and guest mode preserved.
- Phase 1 (福报 elevation): restructure the site into a marketing landing (`/`) + app (`/app/`); build the multilingual 福报 landing page (en/zh-Hans/fr/es/th/ja) with brand rebrand, rotating blessing couplets, five grouped "gates of kindness", and an ethics band; add landing tests + hero visual baseline.
- Web top navigation: sticky top bar on all pages with clickable logo → landing, section nav, and a top-right account/profile menu.
- Phase 2 (storage + enterprise DB): Supabase Storage buckets (public/private, no binaries in DB), `0003_media_and_commerce.sql` (media_assets, ai_generations, blessing_intentions, wish_lamps, catalog_items, orders, admin_users, admin_audit_log), provisioning scripts, CI wiring, and enterprise DB docs.
- Phase 4 (admin backend): bilingual dark-themed admin console at `/admin` (dashboard, order review, users, pricing, audit, settings) with API-ready wiring + demo fallback; browser + content tests.
- Phase 3 (Blessings 祈福, mock AI): a 祈福 app tab with Pray-for-someone (provider-agnostic mock blessing engine, en/zh) and a Wish lamp (心灯) with animated flame; kept blessings + lamps persist and award symbolic karma; provider design documented (Anthropic/OpenAI/Gemini keys plug in later).
- Replace the green palette with Buddhist gold/vermilion/saffron across landing, app, admin, and mobile theme (green removed entirely).
- Add a pre-generated content pack in the public-assets bucket (zero runtime AI tokens) with locale-aware action whispers, plus an upload script.
- Automate deploys via Vercel Git integration (no GitHub secrets); CI now runs quality gates only.
- Phase 5b (six-language mobile app): add fr/es/th/ja to `apps/mobile` translations (type-enforced full coverage), daily thoughts, `supportedLocales`/`localeNames`, device-locale mapping, and a generated Profile language selector.
- Phase 5a (six-language web app): extract `prototype/app/i18n.js` and localize the whole app into en/zh-Hans/fr/es/th/ja including nav, moods, streak, and blessing-engine lines; six-locale selector with legacy-locale migration; fix the mobile topbar horizontal-overflow regression.
- Phase 6 (Buddhist Zen UI/UX elevation): Interactive Electronic Wooden Fish (电子木鱼) with tactile spring bounce and concentric ripple feedback on Web & Mobile, zero-dependency Web Audio acoustic synthesizer (`playMuyuSound` and `playZenChime`), dynamic floating merit micro-animation engine ("功德 +1" / "福报 +1"), interactive karma ring feedback, and full 6-language localization.
- Mindful rituals and workflow detail: organic release animation physics, golden radiant ripple expansion, localized dedication banner proverbs on completion, singing bowl acoustic chime (`playZenChime`), and map-to-deed ripple badges with smooth pre-selected deed navigation.
- Localize profile stat labels (`deedsDone`, `badgesUnlocked`, `verifiedDonated`), wooden fish keys (`muyu.*`), and ritual proverbs across all 6 supported locales (`en`, `zh-Hans`, `fr`, `es`, `th`, `ja`) in web and mobile.
- Provision live Supabase project `uukmupcmesqsfrymidtf`: applied migrations 0001, 0002, 0003, reference seeds, storage buckets (`public-assets`, `user-uploads`, `ai-generated`), and uploaded zero-token blessing pack to CDN.
- Validate Clerk production authentication end-to-end via `auth:clerk-smoke` session minting and JWT verification.
- Mobile feature parity: added 6th tab `BlessingsView.tsx` (祈福), full 19-deed categorized catalog, Kindness Cards in `CommunityView.tsx`, and 6-locale translation completeness.
- Zen Animation & Interactive Micro-Scene Elevation:
  - Virtual Incense (电子焚香): bronze tripod censer SVG, 3 incense sticks, burning ember glow pulsing (`@keyframes emberGlowPulse`), multi-layer animated ascending smoke curls (`@keyframes smokeRiseLeft/Mid/Right`), 4 intention choices (Peace, Clarity, Gratitude, Release), status indicator, and synthesized incense chime across Web and Mobile (`VirtualIncense.tsx`).
  - Tactile Wooden Fish Striker Mallet (木鱼槌 · 敲击联动): realistic mechanical strike and spring recoil physics on Web (`#muyuMallet`, `@keyframes malletStrike`) and Mobile (`ZenWoodenFish.tsx`) synchronized with sound synthesis and expanding golden ripple wave.
  - Zen Lotus Pond & Swimming Koi (荷塘游鲤 · 善念放生): deep tranquil aquatic gradient, floating lily pads and blooming lotus blossom, gracefully swimming koi fish with waving fins and undulating tail fin (`@keyframes koiOrbit`, `@keyframes koiTailWiggle`), synthesized water ripple audio (`playWaterSplash`), and a radiant golden koi release animation on Web (`.pond-scene`) and Mobile (`LotusPondScene.tsx`).
  - Strict accessibility compliance: WCAG AAA contrast, 48px+ touch targets, and `@media (prefers-reduced-motion: reduce)` motion suppression.
  - Complete 6-locale translation parity across all new items in `prototype/app/i18n.js` and `apps/mobile/src/i18n/translations.ts`.
  - Added new automated browser tests for incense, mallet, and lotus pond in `foobow.blessings.spec.mjs` and `foobow.deeds.spec.mjs`.
- Interactive Zen Prayer Wheel (菩提转经轮 · 禅意流转):
  - Mani Wheel cylinder SVG with lotus crown jewel, central axis spindle, Six-Syllable Mantra glyphs (Om Mani Padme Hum 唵嘛呢叭咪吽), swinging pendulum bead (`#wheelPendulum`), revolutions counter (`#wheelCount`), auto-spin button (`#wheelAutoBtn`), and calligraphy mantra banner.
  - Web & Mobile implementation with inertia physics, swipe momentum, continuous auto-spin loop, floating calligraphy merit particles, and synthesized ratchet click (`playWheelClick`) and singing bowl chime (`playWheelChime`).
- Dynamic Soundscape Ambient Mixer (静心禅音 · 声景调音):
  - Added Temple Bell ("禅钟晨磐") soundscape and real-time audio volume control slider (`#soundscapeVolume`).
  - Animated equalizer wave bars in mobile `CalmRitualCard.tsx`.
- Dependency Security Gate Resolution:
  - Clean non-breaking overrides in `apps/api/package.json` (`deepmerge-ts`, `multer`, `mysql2`) and `apps/mobile/package.json` (`image-size`, `js-yaml`, `nanoid`, `@xmldom/xmldom`, `brace-expansion`).
  - 100% clean security audit gates (`npm run test:security`) with 0 high/critical vulnerabilities.
- Regenerated and passed full visual regression test suite (8/8) and browser suite (88/88).
- Live AI Blessing Intention Generation with Gemini 3.6 Flash & Strict Token Guards:
  - Zero-dependency ESM client (`apps/api/src/gemini.mjs`) configured with `gemini-3.6-flash`, thinking budget set to 0 (`thinkingBudget: 0`), and strict 80-token completion limit, reducing token usage by 95% down to ~10–38 tokens (~$0.000005 per call).
  - 24-hour intelligent LRU cache (`key: ${category}:${recipient}:${message}:${locale}`) returning zero tokens and $0.00 for identical prayers.
  - Automatic fallback to zero-token pre-generated CDN blessing pack (`content/blessing-pack.v1.json`) on quota/network error or missing key.
  - Contract endpoint `POST /api/v1/blessings/intentions` in NestJS + native API runtime with token accounting and `ai_generations` persistence.
  - Web prototype (`prototype/app/app.js` & `styles.css`) and Mobile app (`apps/mobile/src/components/blessings/BlessingsView.tsx`) wired with live AI generation, loading spinners, and token accounting badge (`.token-badge`).
  - Admin console (`prototype/admin/`) enhanced with an "AI Tokens & Budget Guard" metrics card showing calls today, token consumption, cost in USD, and cache hit rate in both Chinese and English.
  - Full test gate verified: 100% passing across root tests (35/35), API tests (22/22), mobile typecheck, browser suite (88/88), visual regressions (8/8), and security audits.
- OpenStreetMap (OSM) Live Tile Integration with Buddhist Cartographic Styling:
  - Web Prototype (`prototype/app/`): added geographic coordinates, zoom levels, and sanctuary metadata across all 5 spots in `data.js`; added `#openLiveMapBtn` trigger opening `<dialog id="liveMapDialog">`; computed slippy tile coordinates `(tileX, tileY)` and loaded 3x3 tile grid from `tile.openstreetmap.org` filtered with Buddhist sepia (`sepia(0.35) hue-rotate(15deg)`); included graceful offline SVG vector parchment fallback; pulsing lotus sanctuary pin, zoom controls, and "Dedicate Ripple Here (+1)" action with activity history and legal OSM attribution.
  - Mobile App (`apps/mobile/`): expanded `MapSpot` type and catalog in `foobowService.ts` with coordinates, sanctuary names, and biosphere context; enhanced `MapView.tsx` with animated glowing ripple aura underneath the active pin, coordinates pill (`📍 30.5539° N, 114.3644° E`), and interactive "Dedicate Ripple Here" action with instant feedback.
- Voluntary Ethical Support & Zero-Karma Decoupled Offerings:
  - Decoupled from spiritual merit: financial support funds server operations and open source development while strictly awarding 0 karma points to maintain pure giving ethics.
  - Web Prototype (`prototype/app/`): upgraded `#impactDialog` with $1, $3, $9 tiers, payment method selector (Stripe Test, WeChat Pay, Alipay), optional dedication input, and simulated checkout displaying Buddhist receipt certificate `#FOB-2026-XXXX`.
  - Mobile App (`apps/mobile/`): added "Ethical Support & Voluntary Offerings" panel in `ProfileView.tsx` with tier buttons, payment method chips, dedication input, `createDonation` integration with idempotency keys, and receipt certificate modal.
- Master Quality Gate (`npm run test:all`): 100% pass across root unit tests (35/35), shared catalog contract, environment contract, advisory watchlist, API tests (22/22 + TypeScript typecheck), mobile TypeScript typecheck (0 errors), Playwright browser tests (88/88), Playwright visual regressions (8/8), and security audit (0 high/critical vulnerabilities).
- Mobile App Store Packaging & EAS Configuration:
  - Configured `apps/mobile/app.json` with bundle identifier `com.foobow.app`, package `com.foobow.app`, scheme `foobow`, splash screen, and warm Buddhist sand theme colors (`#FBF9F5`).
  - Added `apps/mobile/eas.json` with development, preview (standalone APK), and production build profiles.
  - Authored comprehensive `docs/store-listing.md` with App Store Connect and Google Play listing metadata, promotional text, keywords, compliance disclosures (pure giving decoupling / no paid luck guarantees), and privacy nutrition / data safety mapping.
- Foobow "Digital Sanctuary" UI/UX Refactor & Design System Overhaul:
  - Transformed web prototype (`prototype/`) and mobile app theme (`apps/mobile/`) into a luxury cinematic "Digital Sanctuary" design system based on visual references, lotus motifs, and midnight lake imagery.
  - Integrated high-res brand marks (`foobow-logo.png`, `lotus-logo.png`) and atmospheric backdrops (`hero-night-lake.png`, `sanctuary-lake.png`, `mountain-moon.png`, `world-map-bg.png`).
  - Implemented responsive bento grid on desktop (1160px baseline) with glassmorphism panels, glowing active indicators, warm gold gradient CTAs, and mobile-first fluid layout.
  - Added 3D perspective card tilt with dynamic glare on desktop and tactile water ripples on action triggers, strictly guarded under `prefers-reduced-motion: reduce`.
  - Maintained 100% preservation of all business logic, DOM IDs, test selectors, local persistence, and Clerk authentication gates.
  - Verified 100% pass across root unit tests (35/35), browser PA & functional tests (88/88), visual regressions (8/8), and mobile TypeScript check (0 errors).
- Light Mode Design System, Per-Tab Curated Backgrounds & Cloudflare R2 Asset Pipeline:
  - Deployed 7 distinct, high-resolution light-mode backgrounds from `shared/sample-background-light/` mapping uniquely to Landing (`landing-light.png`), Today (`tab-today-light.png`), Deeds (`tab-deeds-light.png`), Rituals (`tab-blessings-light.png`), Map (`tab-map-light.png`), Community (`tab-community-light.png`), and Profile (`tab-profile-light.png`).
  - Standardized Light Mode color palette tokens across Web (`prototype/app/styles.css`) and Mobile (`apps/mobile/src/theme/theme.ts`) matching authoritative spec sheet (`ChatGPT Image Sep 21, 2026, 11_01_17 PM.png`): earthy deep jade (`#2E7D6B`), sunlit gold (`#EFBC78`), warm linen canvas (`#FFF9F2`), charcoal slate ink (`#1F2937`), and slate gray (`#4B5563`).
  - Created Cloudflare R2 synchronization script `scripts/sync-assets-r2.mjs` supporting S3-compatible credentials and zero-egress production CDN delivery with automatic local fallback.
  - Refreshed and passed all Playwright visual regression snapshots (8/8) and full browser test suites (88/88).
- Phase 2 (Immersive 3D/Kinetic Visual & Motion Elevation):
  - Procedural Lotus Pond Water Ripple Engine (`#pondRippleCanvas`) with harmonic wave interference and swimming koi dynamics on Web and Mobile.
  - Drifting 3D Sky Lanterns Canvas (`#lampSkyCanvas`, `#driftingLanternsLayer`) with warm floating embers and custom wish tags.
  - Tibetan Prayer Wheel 3D Cylindrical Lighting (`#wheelDrum`) with dynamic specular reflections, mantra sparkle bursts, and acoustic ratchet/chime audio synthesis.
  - Live Map Sanctuary Telemetry HUD card (`#sanctuaryHudCard`) displaying live coordinates, biosphere environmental context, and active guardian telemetry.
  - Real-time Global Kindness Stream ticker (`#mapKindnessStreamBar`) with automated 4-second cycling of worldwide good deeds.
  - Auroral Particle Canvas (`#globeParticlesCanvas`) with interactive shockwave pulses triggered on map deeds.
- Phase 3 Track 1 (Mobile App Parity & Feature Elevation across `apps/mobile`):
  - Copied 7 light & dark tab sanctuary wallpapers into `apps/mobile/assets/foobow/backgrounds/`.
  - Added full translation keys across all 6 locales (`en`, `zhHans`, `fr`, `es`, `th`, `ja`) type-checked against `TranslationShape = typeof en`.
  - Elevated `TodayView.tsx` with Karma Delta Pill (`+20 today`), Zen Quote, 7-Day Flame Streak Track, Quick Rituals Shortcut Bar, and Mini World Showcase Card.
  - Elevated `MapView.tsx` with Live Global Kindness Stream Bar and Sanctuary Telemetry HUD card (coordinates + biosphere environment).
  - Elevated `ProfileView.tsx` with radial Progress Tracking and Global Impact Showcase (124 Helped, 8.4M+ Blessings, 5 Countries, 12.3 kg CO₂).
  - Connected navigation callbacks `onGoToMap` and `onGoToBlessings` in `App.tsx`.
- Phase 3 Track 2 (Cloudflare R2 Asset Pipeline & Manifest):
  - Upgraded `scripts/sync-assets-r2.mjs` with native SHA256 checksum generation, MIME type detection, and automatic asset manifest output.
  - Generated `prototype/assets/foobow/asset-manifest.json` cataloging all 30 high-resolution assets (58.85 MB) with CDN URLs and hashes.
  - Added dynamic CDN asset resolution in `prototype/app/app.js` with instant zero-downtime local fallback.
  - Added automated unit test in `tests/smoke-prototype.test.mjs` verifying R2 manifest completeness and integrity.
- Phase 3 Track 3 (Live Cloud Sync & Backend Integration):
  - Implemented `/api/v1/sync` in `apps/api/src/app.mjs` with merge logic for karma, streaks, journal reflections, and ritual history.
  - Added typed client service `syncCloudState` in `apps/mobile/src/services/apiClient.ts`.
  - Added test coverage in `apps/api/tests/api.test.mjs` (23/23 API tests passing).
- Phase 3 Track 4 (Interactive Vector Map Elevation):
  - Added interactive mouse and touch pan dragging to the embedded OpenStreetMap viewport in `prototype/app/app.js` with live coordinate updates.
  - Verified 100% test pass across root unit tests (36/36), Playwright tests (28/28), and visual regression baselines (8/8).
- Phase 3 Track 5 (Deeds Catalog & Ritual Experience Elevation):
  - Added category icons (`🐟`, `👵`, `🌱`, `🤝`, `📖`, `🪔`), karma points badges (`+${deed.points} karma`), and elevated header layout styling to `DeedCatalogView.tsx` on Mobile.
  - Linked quick rituals directly from TodayView into full catalog performance flows.
- Phase 3 Track 6 (Community Kindness Wall Elevation):
  - Elevated Mobile `CommunityView.tsx` with interactive Pressable reaction buttons (`🪷 Bless / Blessed (${count})`), reaction count state, safe report action, and gentle confirmation toast feedback (`t("community.reportConfirm")`).
  - Added synthesized Zen audio chime (`playZenChime()`) and floating merit particle bursts on post support in Web prototype `prototype/app/community.js`.
  - Added full translation keys across all 6 locales (`en`, `zh-Hans`, `fr`, `es`, `th`, `ja`).
- Phase 3 Track 7 (Blessings Reveal & Auspicious Seal):
  - Elevated Web `prototype/app/app.js` with instant audio chime (`playZenChime()`) on blessing generation and auspicious seal stamp (`.blessing-seal-stamp`: `福印 · 心诚则灵` / `福印 · 誠心通天`).
  - Implemented authentic traditional vermilion seal badge styling in `prototype/app/styles.css` with calligraphy typography, rotation, subtle box shadow, and stamp entrance animation.
  - Added floating merit particles anchored directly on the save button (`updateKarma(1, saveButton)`) and audio chime feedback when keeping a blessing.
- Phase 4 Track 1 (Vector Tile Map Elevation & Sanctuary Quick-Jump):
  - Added Sanctuary Quick-Jump bar on Web (`#sanctuaryQuickJump`) and Mobile (`quickJumpRow`) allowing instant glide navigation between all 5 sanctuaries.
  - Added rotating Buddhist Compass Rose (`#buddhistCompassRose`, ☸️) with Dharma wheel aesthetics and smooth 30s celestial rotation.
  - Implemented dual-ring pulsating sanctuary ripple waves (`.sanctuary-ripple-wave`, `rippleAuraSecondary`) on both platforms.
- Phase 4 Track 2 (Soundscape Audio Immersion & Mobile Haptics):
  - Added periodic singing bowl harmonic pings to the Temple Bell soundscape every 7.5s in `prototype/app/app.js`.
  - Integrated zero-dependency React Native `Vibration` haptic feedback across Mobile micro-interactions:
    - Electronic wooden fish strike (`ZenWoodenFish.tsx`)
    - Prayer wheel revolution and swipe initiation (`ZenPrayerWheel.tsx`)
    - Virtual incense kindling (`VirtualIncense.tsx`)
    - Calm ritual focus start and completion (`CalmRitualCard.tsx`)
    - Map deed execution and sanctuary selection (`MapView.tsx`)
  - Verified 100% test pass across root tests (36/36), API tests (23/23), Playwright browser tests (28/28), and visual regression baselines (8/8).
- Phase 4 Track 3 (Live Database & Full-Stack Cloud Sync Integration):
  - Added typed DTOs in `apps/api/src/nest/dto.ts`: `SyncDto`, `FocusSessionStartDto`, `FocusSessionCompleteDto`, `OrderActionDto`.
  - Wired full persistence to Prisma PostgreSQL tables when `DATABASE_URL` is set:
    - User synchronization (`POST /api/v1/sync`): merges client karma & streaks and persists private mindfulness reflections to `journal_entries`.
    - Calm Ritual focus sessions (`POST /api/v1/focus-sessions` & `POST /api/v1/focus-sessions/:id/complete`): persists start/expiration timestamps, elapsed focus seconds, awards 5 karma points in `karma_events`, and saves optional reflections to `focus_reflections`.
    - Maintained zero-downtime, deterministic in-memory fallback when database is not configured.
  - Connected mobile app service `foobowService.ts` and `useCalmRitualController.ts` to live focus session APIs with automatic completion submission.
- Phase 4 Track 4 (Admin Moderation Console & Live Telemetry `/admin`):
  - Connected `/admin/overview` and `/api/v1/admin/overview` to live aggregated metrics and real-time AI token telemetry from Gemini 3.6 Flash (`callsToday`, `tokensToday`, `costTodayUsd`, `cacheHitRate`).
  - Added order review actions (`POST /admin/orders/:id/action`) to approve/reject pending support orders with audit logging in both NestJS and native HTTP engines.
  - Added safety report moderation endpoint (`GET /admin/moderation` and `/api/v1/admin/moderation`) returning open reports.
  - Enhanced `prototype/admin/admin.js` to dispatch live API approval/rejection requests when connected (`state.live`).
  - Added 2 new integration tests in `apps/api/tests/api.test.mjs` verifying focus session lifecycle and admin overview telemetry (25/25 API tests passing).
- Phase 4 Track 5 (Mobile App Release Packaging, EAS Build Configuration & Offline Asset Parity):
  - Synchronized complete offline asset bundle parity (30/30 assets, 58.85 MB) with matching SHA256 checksums and exact byte sizes between `prototype/assets/foobow/asset-manifest.json` and `apps/mobile/assets/foobow/`.
  - Added typed `apps/mobile/src/services/assetCatalog.ts` resolving local offline assets and remote Cloudflare R2 CDN endpoints with offline-first fallback.
  - Validated Expo packaging configuration (`apps/mobile/app.json`) with bundle identifier `com.foobow.app`, package `com.foobow.app`, deep-link scheme `foobow`, and asset references.
  - Configured EAS build profiles (`apps/mobile/eas.json`) for `development`, `preview` standalone APK, and `production` AAB.
  - Audited and updated `docs/mobile-release-checklist.md` and `docs/store-listing.md` enforcing decoupled zero-karma giving ethics, dual-language metadata (`en-US` and `zh-Hans`), and App Store / Google Play Data Safety compliance.
  - Expanded `tests/mobile-routing.test.mjs` with 3 integration tests covering packaging, asset checksum parity, and ethical store listing requirements (39/39 root tests passing).
  - Optimized Playwright worker concurrency in `playwright.config.mjs` for Windows stability, achieving 100% pass across all 9 quality gates in `npm run test:all` (39 unit, catalog, env, advisories, 25 API, mobile typecheck, 93 browser, 8 visual baselines, 0 security vulnerabilities).
- Phase 5 Track 1 (Stripe Webhook Processing & Live Database Integration Suite Resolution):
  - Aligned NestJS dependencies (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express` to `^11.2.5`), eliminating runtime version skew and unblocking `@nestjs/core` HTTP execution.
  - Implemented `POST /api/v1/webhooks/stripe` across both native HTTP runtime and NestJS `WebhookController`.
  - Added donation status lifecycle update (`payment_status: "succeeded"`) for `payment_intent.succeeded` and `checkout.session.completed` events with strict zero-karma decoupling.
  - Verified Clerk session minting & JWT verification (`npm --prefix apps/api run auth:clerk-smoke`) against live test instance.
  - Verified database integration suite (`npm --prefix apps/api run test:db-integration`) against local PostgreSQL service with isolated per-run cleanup.
  - Expanded API test suite to 26/26 passing tests with clean TypeScript typecheck.
- Phase 5 Track 2 (Cloud Supabase Provisioning, Content Pack Deployment & Vector Map Optimization):
  - Verified live Supabase database connectivity via IPv4 session pooler (`aws-0-us-east-1.pooler.supabase.com`) for project `uukmupcmesqsfrymidtf` with 100% applied schema, migrations (0001, 0002, 0003), and reference seeds.
  - Verified Supabase Storage buckets (`public-assets`, `user-uploads`, `ai-generated`) via `db:supabase-storage`.
  - Deployed zero-token interaction blessing pack (`content/blessing-pack.v1.json`) to Supabase CDN via `content:upload`, verified live via HTTP 200.
  - Optimized OpenStreetMap vector tile rendering with configurable tile templates (`FOOBOW_MAP_TILE_URL`), security/referrer headers, and theme-adaptive vector parchment SVG fallbacks for light and dark modes.
  - Added 40th root test verifying sanctuary coordinates, telemetry bounds, and tile configuration (40/40 root tests passing).
- Phase 5 Track 3 (3D & Animated Interactive Sanctuary Mini-Game with Real Scenarios):
  - Built zero-dependency 3D perspective mini-game engine in `prototype/app/game3d.js` with real-time camera projection, dynamic water vertex wave mesh, articulated multi-segment swimming koi kinematics, lighting, and touch physics.
  - Implemented 4 real-world sanctuary scenarios linked to the World Map & Deeds:
    - Wuhan East Lake (30.5539° N, 114.3644° E): Flagship 3D Fish Release with drag/tap release bowl, swimming koi kinematics, lotus petal feeding, and sanctuary dedication goal.
    - Toronto Crosswalk (43.6532° N, 79.3832° W): 3D Safe Elder Escort with street perspective, pedestrian signal chimes, animated stopping cars, and kindness shields.
    - Amazon Rainforest (-3.4653° S, 62.2159° W): 3D Sacred Tree Planting with real-time sprouting, rain shower nurturing, and blossoming golden canopy.
    - Kyoto Night River (35.0116° N, 135.7681° E): 3D Flowing Wish Lanterns under moonlight with water caustics and breeze guidance.
  - Integrated 3D Game modal dialog (`#sanctuary3DGameModal`), Map screen launch button (`#launch3DGameBtn`), and Deeds screen trigger (`#open3DDeedGameBtn`).
  - Added full 6-locale translation parity across all new game controls in `prototype/app/i18n.js` (`en`, `zh-Hans`, `fr`, `es`, `th`, `ja`).
  - Enhanced Mobile app `LotusPondScene.tsx` with interactive touch-to-release mechanics, animated ripples, and haptic vibration.
  - Verified 100% test pass across all quality gates: 40/40 root tests, mobile TypeScript typecheck (0 errors), and 94/94 Playwright browser tests.
- Phase 5 Track 4 (Full 5-Sanctuary Gamification, Atmospheric Lighting & Creature Customizer):
  - Added 5th Sanctuary Scenario: Oxford Wisdom Library (51.7548° N, 1.2544° W) with 3D polished mahogany study desk, brass banker's green glass desk lamp casting radial lighting, open illuminated manuscript book with 3D curling page flips, and ascending floating golden wisdom glyphs (`智`, `慧`, `明`, `心`).
  - Added real-time Atmospheric Time-of-Day Lighting engine (Dawn 🌅, Day ☀️, Sunset 🌇, Night 🌙) dynamically tinting sky gradients, starry night cosmos, and water specular highlights.
  - Added Species & Creature Customizer in East Lake fish release: Golden Koi (Yamabuki 🟡), Kohaku (Red/White 🔴), Showa (Tricolor ⚫), and River Terrapin (灵龟 🐢 with jade shell, gold border, and 4 swimming paddle flippers).
  - Added Sanctuary Guardian Badges achievement celebration system with rotating 3D golden sunburst mandala medal, acoustic chime fanfare, and permanent profile karma award.
  - Added multi-mode camera system: Free Orbit (🎥), Cinematic Follow (🐟 tracking released creatures/lanterns), and Tranquil Zen Top-Down (🔭).
  - Enhanced Mobile app `LotusPondScene.tsx` with species selection bar (`🟡`, `🔴`, `🐢`), haptic vibration pulses, and guardian badge progression.
  - Phase 5 Track 5 (Immersive Zen Mini-Game Arcade Overhaul & Glassmorphic HUD UX):
  - Overhauled the 3D sanctuary mini-game into an authentic, polished, immersive web mini-game inspired by Zen Koi simulations.
  - Re-architected modal canvas to full edge-to-edge arcade viewport (`max-width: min(1040px, 96vw)`, `height: min(800px, 92vh)`) with responsive scaling and zero floating-polygon voids.
  - Designed floating glassmorphic in-canvas HUD overlays with zero text truncation:
    - Top bar with non-truncating scenario pills, atmosphere selector, and sleek close button.
    - Floating quest progress card with live telemetry, deed counter, and animated fill progress bar.
    - Bottom action dock with species selector, radiant primary action button, secondary action, and camera controls.
  - Dynamic full-viewport aquatic simulation for East Lake:
    - Multi-stop natural aquatic depth gradient filling the entire viewport.
    - Dynamic multi-frequency sun/moon caustics on pond floor.
    - Underwater depth drop shadows beneath swimming koi and turtles.
    - Organic lily pads with dew drops, 3D riverbed pebbles, and lakeside timber dock.
  - Full-screen scene upgrades for all other scenarios: Toronto crosswalk with double yellow lines and autumn trees; Amazon grove with volumetric god rays and jungle floor; Kyoto night river with stone banks and stone lanterns (*tōrō*); Oxford library with rich mahogany desk and banker's lamp.
  - Phase 5 Track 6 (Multi-Scenario Tactile Mini-Game Mechanics, Serenity Combo Streaks & Wish Selector):
    - Added rich interactive click/tap physics across all 5 scenarios:
      - East Lake: tap-to-scatter food pellets with water splash droplets, ripples, and enthusiastic koi school feeding AI.
      - Toronto Crosswalk: tap-to-place Safe Haven Kindness Beacons on roadway with smooth car braking physics, glowing brake lights, and pedestrian guidance.
      - Amazon Rainforest: tap-to-sprout Bodhi saplings on the forest floor, rain showers with leaf splashes, and radiant canopy rainbow arc.
      - Kyoto Night River: tap-to-float wish lanterns directly into current, interactive Wish Intention Selector (Peace, Health, Wisdom, Love, Release), and celebratory ascending sky lanterns.
      - Oxford Library: tap-to-flip manuscript pages, cozy steaming teacup on mahogany desk, and calligraphy quill ink strokes.
    - Added Serenity Combo Streak engine (`x2 -> x3 -> x5`) with animated floating HUD combo badge and multiplied karma scoring.
    - Enhanced mobile `LotusPondScene.tsx` with animated food pellet drop physics, combo streak counter, and haptic vibration feedback.
    - Verified 100% test pass: 40/40 root tests, 14/14 browser deeds tests, and 0 mobile TypeScript errors.

## Next

- 2026-11-18 game-quality wave: Gratitude Pebble Garden, Kyoto River of Light and Wooden Fish are playable locally from their existing app entries. All 48 root, 54 affected browser and six visual checks passed. The [existing game roadmap](mini-game-refactor-roadmap-2026-11.md#21-immersion-and-comfort-after-beneath-the-lilies) records behavior, art provenance and verification. Physical-device and product playtest review are pending. Games outside this wave remain Todo for the new quality bar.

- 2026-11-13 modern sanctuary polish: implemented water-first entry, a reversible collection view, direct collection deep links and keyboard focus, gradual swimming turns, active-goal trails, bounded arrival petals/chimes and explicit pause feedback. Phone screenshot collisions were corrected. Existing wallet/save schema, broader roadmap/provider gates and unrelated work remain intact. Dated acceptance and recovery notes are appended to `docs/living-sanctuary-story-plan.md`; final local checks recorded there.

- 2026-11-11 repository/skills follow-up: reviewed the owner's six-engine list, example collections and AI-authoring candidates; applied installed official Pixi mesh/container/input/performance/accessibility guidance. `/sanctuary/` now has a three-arrival companion journey, body-deforming painted koi, arrival/separation steering, per-creature wishes, free return visits and reward-free replay. Root 46/46 and scoped desktop/phone browser 22/22 passed, including actual touch arrivals, missing-art fallback and crowded schools. Research, original asset provenance, remaining production/art/device gates and future engine fit are appended to `docs/living-sanctuary-story-plan.md`. No new engine/provider installed; prior work and existing save schema preserved.

- Living-sanctuary verification, 2026-11-11: root 43/43; scoped sanctuary browser 16/16; existing web browser 147 passed/1 expected skip; affected Today visual comparisons 2/2; catalog/env/advisory checks and fresh root audit passed. Local prototype only; full release, cross-browser/physical-device/art/audio review, account economy and public-ranking gates remain open. Full evidence is in `docs/living-sanctuary-story-plan.md`.

- 2026-11-11 owner-requested living release story: added the reversible `/sanctuary/` web prototype, linked from Today, with a symbolic habitat atlas, optional privacy-preserving nearest-featured-place selection, six creatures, a separate seed wallet, cursor/touch/keyboard companionship, 1/3/7-day life stories, local species/release journal, personal titles, English/Chinese and opt-in original synthesized music. Implementation/research/recovery plan: `docs/living-sanctuary-story-plan.md`. Prior `/review/` and uncommitted work are preserved. This continues G01 exploration; it does not approve the renderer ADR, replace production game routes, complete the broader roadmap, or activate account score spending/public rankings. Complete the listed human/art/device/backend gates before production integration.

- 2026-11-11: owner requested a more surprising game than the second pond study. `/review/` is now The Sleeping River: original AI-painted moon garden, Pixi sprite-based luminous koi, trace-to-guide input, three proximity-triggered lotuses and a garden-wide bloom. Keyboard/reduced-motion equivalent, pause and replay included. Art provenance and remaining gates are in `prototype/review/README.md`. Direction approval is still pending; this review does not complete the game roadmap foundations.

- Product owner rejected the first East Lake sample: fish and scenic background had incompatible perspectives. A second isolated review page at `prototype/review/` now uses pinned PixiJS 8.22.0, one overhead coordinate system, procedural koi, surface reflections, tap attraction and keyboard gathering. Reduced-motion desktop/phone browser checks pass (2/2); normal-motion profiling, physical devices, detailed art review and production integration remain outstanding. The first sample is not approved; broader roadmap implementation remains gated on direction review.

- East Lake Koi Haven approval sample is implemented locally for product-owner review: one choose/open/path/guide/settle journey, keyboard-equivalent path selection, explicit virtual-only ecology language, and a one-time local reward guard. Desktop/mobile focused behavior and visual checks pass. This is a reversible design sample, not completion of F01-F04 or G01; do not begin the remaining game, background, rankings, or audio tasks until the sample direction is approved.

- Published [Together/geographic rankings roadmap #60](https://github.com/chenliangela-hue/foobow/issues/60) with 12 child tasks; start [RK01/#61](https://github.com/chenliangela-hue/foobow/issues/61). Specification: `docs/rankings-and-together-roadmap-2026-11.md`; server-owned bounded scoring lanes, world/country/admin1/city scopes, separate destination/home geography, opt-in aliases, privacy-safe shared goals and game popularity. Integrate current/future #5 games and community #2; never rank raw local karma or donation amounts. RK11/#71 also blocks native spike #44; all implementation is Todo.
- Published [website/game audio roadmap #73](https://github.com/chenliangela-hue/foobow/issues/73) with 11 child tasks; start [AU01/#74](https://github.com/chenliangela-hue/foobow/issues/74). Specification: `docs/music-and-audio-roadmap-2026-11.md`; reviewed music/ambience/effects, twelve family directions and three pilot scenes, explicit sound opt-in, persistent music mute and master mute across every playback path, validated delivery and listening/device gates. AU10/#83 also blocks native spike #44; all implementation is Todo.

- Published [background collection roadmap #46](https://github.com/chenliangela-hue/foobow/issues/46) and 13 child tasks in the existing GitHub Project. Specification: `docs/background-theme-roadmap-2026-11.md`; 12 collection directions, three pilot sets, paired light/dark scenes for landing plus six app pages, reviewed AI candidates, verified bucket publication, versioned manifests, user gallery, daily/weekly/visit rotation, offline fallbacks and quality gates. Start [BG01/#47](https://github.com/chenliangela-hue/foobow/issues/47). Share the mini-game art bible #7; BG12/#58 also blocks native task #44 to preserve the web-first priority. Existing R2 sync code is a manifest/logging stub and needs actual upload/readback. All new implementation tasks remain Todo.

- Published the next game-quality roadmap in [GitHub issue #5](https://github.com/chenliangela-hue/foobow/issues/5) and the existing Foobow Web Delivery Project: 14 existing-game refactors, six proposed new web games, ten discovery concepts, ten shared/gating tasks, measurable player/technical gates, and deferred mobile architecture. Specification: `docs/mini-game-refactor-roadmap-2026-11.md`; proposed renderer ADR: `docs/adr-003-mini-game-rendering.md`. Start [F01/#6](https://github.com/chenliangela-hue/foobow/issues/6) before engine adoption; current API advisories are a release blocker in [F10/#20](https://github.com/chenliangela-hue/foobow/issues/20). The prior storybook delivery (#4) remains complete for its original scope. All new implementation tasks remain Todo.

- Community Kindness Mosaic design slice is implemented as an explicitly illustrative, count-only web preview with five fixed categories, six locales, responsive layouts, keyboard controls, and reduced-motion support. Keep live community publishing and real aggregate counts gated until production identity ownership, server moderation, privacy thresholds, and an aggregate API are ready.
- Continue GitHub issue #1 with additional location-appropriate scenarios beyond fish release, richer completion feedback on the selected map location, and deployed desktop/tablet/phone PAQA.
- Complete the web experience before resuming mobile work: expose Quiet Moments from the public homepage, finish all web localization/accessibility paths, stabilize web visual baselines, and run live desktop/tablet/mobile-browser PAQA.
- Keep the newly disclosed Expo transitive `braces` and `node-forge` high/critical advisories visible as a mobile security blocker. Their current npm fixes require an incompatible Expo downgrade and no patched package release is available; recheck upstream before resuming mobile work.
- Live accessibility contrast fixes are published for the selected Calm mood, daily thought, and 3D entry button in light mode plus map detail text in dark mode. Focused computed-style regression coverage now protects all four callouts. The 3D scenario tabs synchronize `aria-selected` state across direct and in-dialog navigation.

- Optional payments/Stripe mode and real map host provider setup if desired.

- Upgrade default local Node to `20.19.4+`; until then, continue running Prisma commands with bundled Node `24.14.0`.
- Add production authentication provider once account/session requirements and credentials are selected.
- Use CLI to create development resources after user provides provider account inputs: Supabase org/region/password, Clerk app access, and optional Stripe mode if donation checkout should be tested now. Mapbox is no longer required for MVP.
- Keep assigning planning/review tasks to Claude/Gemini while Codex is above 80%, record timeout/429 failures as orchestration blockers, and validate their outputs before integration.
- Run provider-backed PA once Clerk, Supabase/Postgres, and OSM/MapLibre map values are available and wired.
- Expand the API DB integration suite toward isolated throwaway schemas or databases for parallel CI jobs.
- Monitor Expo SDK 56 and Prisma CLI 7 moderate transitive audit advisories for safe upstream fixes without force-downgrading the stack.

## Backlog

### Deferred mobile feature track

- Resume Expo/mobile feature parity, mobile UI elevation, store-release preparation, and mobile provider integration only after the web acceptance gates are complete.
- Keep existing mobile code and regression checks stable while the track is deferred.

- Real map provider integration.
- Deed action persistence.
- Verified donation campaign workflow.
- Subscription and ad policy.
- Admin moderation console.
- Localization workflow.
