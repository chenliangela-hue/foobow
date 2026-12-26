# Foobow AI Team Usage Dashboard

## PRD v3 · East Lake

Claude Code returned an expired-login error on the health check. Keep it off the critical path until a new check passes. Gemini remains deferred by the owner. Codex handles local integration and verification. Historical load figures are stale.

Last updated: 2026-10-12 17:08 America/Toronto

## Desktop reset · 2026-12-19

Neither Claude nor Gemini returned a usable OK response on the new health checks. Keep the first milestone on local integration and review. Current loads are unavailable.

## Water deeds release · 2026-12-16

Claude and Gemini CLI health checks returned no usable OK response. Keep both off blocking work pending successful checks. Historical load figures below are not live.

## Current Load

| Agent | 5h Window Used | Weekly Used | Requests Today | Est. Tokens In/Out | Load % | Last Task |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Codex 5.5 | ~306 min | Unknown | 50 | ~261k in / ~68k out | 99% | Integrated focus-session draft, provider setup plan, Node standardization marker, and verification |
| Claude 4.8 | ~11 min | Unknown | 9 | ~7k in / ~3k out | 14% | Reviewed non-secret focus-session API/database draft scope |
| Gemini 3.5 | ~45 min | Unknown | 25 | ~60k in / ~30k out | 48% | Implemented sanctuary night lantern release micro-game, persistent celestial constellation, companion koi release schools, and stillness environment bloom |

## Assignment Rules

- Claude 4.8: deep planning, architecture, documentation. Use only while under 60% 5h load.
- Gemini 3.5: high-volume execution, implementation support, creative alternatives. Prefer while under 70% load.
- Codex 5.5: orchestration, diff review, integration, tests, DevOps, final decisions.
- Reassign future heavy tasks away from any agent at or above 80% 5h load and record recovery time when visible.
- When Codex is above 80%, keep Codex focused on orchestration, patch integration, verification, and final acceptance; push research/planning review prompts to Claude/Gemini when the CLI responds.

## Current Repo State

- Local branch: `main`.
- Remote: `origin/main`.
- Status before dashboard update: clean working tree, local `main` synced with `origin/main`.
- Claude blocker resolved by removing stale custom API/proxy override keys from Claude Code user settings after creating a timestamped backup.
- PA audit layout gaps fixed and visual baselines refreshed.
- Mobile dependency conflict fixed by pinning `react-dom@19.2.3` to match `react@19.2.3`.
- Sprint readiness artifacts added for auth, maps, localization, mobile release, and Node runtime.
- Latest pushed sprint commit passed GitHub Actions; follow-up CI warning hardening upgrades checkout/setup-node to Node 24 runtime action majors.
- Prisma CLI 7 is installed and Prisma Client generation succeeds when commands run with bundled Node `24.14.0` first on PATH.
- Current top project concern: default local Node is still `20.17.0`; use the bundled Node 24 path or upgrade system Node before running Prisma CLI commands directly.
- Local PostgreSQL now runs through `docker compose up -d foobow-postgres` on port `55432`; schema/seed have been applied and verified locally.
- Nest Prisma write paths are now implemented for account bootstrap, daily check-in, deed action plus karma event, blessings, reports, and donation idempotency.
- CI now includes an Ubuntu PostgreSQL service job that applies SQL migration/seed and runs both direct Prisma and endpoint-level Nest DB smoke scripts.
- Active automation: `foobow-vibeorchestrator-usage-check` wakes this thread every 30 minutes to recheck usage, rotate agents, inspect task state, and continue safe local sprint work.
- Plugin setup status: Browser, GitHub, Chrome, Computer Use, Documents, Presentations, Spreadsheets, Canva, and thread/automation tools are available; no extra plugin install is required for the current sprint.
- Shared catalog status: `shared/foobow-catalog.json` plus `npm run test:catalog` now verifies prototype, mobile, API fixture, and SQL seed product-object alignment.
- External service setup status: root `.env.example`, ignored `.env.local`, `docs/external-service-resources.md`, and `npm run test:env` now define a reduced mobile MVP key set: Supabase/local Postgres, Clerk, OSM/MapLibre map config, API URL, and local dev token. Stripe is optional for donation mode; Vercel/Sentry/PostHog/Expo tokens are deferred; no email API key is required for MVP.
- API DB integration status: `npm --prefix apps/api run test:db-integration` now runs both the Prisma service write-path smoke and Nest HTTP DB smoke; CI uses the same command after applying SQL schema/seed. The suite now tags each run with `FOOBOW_DB_TEST_RUN_ID` and removes records created by that run.
- Dependency advisory status: `docs/dependency-advisory-watchlist.md` plus `npm run test:advisories` now tracks accepted moderate Prisma/Expo transitive advisories and documents why `npm audit fix --force` is not acceptable without review.

## Last Sync Notes

- 2026-12-11 web redesign. Historical percentages do not measure current capacity. Neither CLI confirmed availability on the short health check. Gemini reported an API key requirement and Claude returned no OK. No project content was provided. Keep blocking work local until a successful check.

- 2026-11-09 roadmap planning check: the October 12 usage percentages are historical, not current capacity measurements. Gemini's short health prompt failed because its API key is not configured. Claude's short health prompt produced no response before cancellation. Neither received repository contents or blocking-path work; Codex integrated the planning specification and tracker structure. Recheck health and actual usage before future assignments.

- 2026-10-12 ritual refinement health check: local Node is `20.19.4`. Claude CLI returned an expired OAuth session; Gemini CLI requested `GEMINI_API_KEY`. Neither was assigned blocking work. The web ritual changes were implemented and verified locally; no secrets were sent to either CLI.

- Dashboard initialized from zero counters as requested.
- `claude` and `gemini` CLIs are available on PATH.
- Claude planning assignment initially failed due API socket connectivity; root cause was stale custom API/proxy settings overriding the user's logged-in Claude.ai account.
- Claude now uses the authenticated Claude.ai Pro OAuth route and is available for planning/orchestration.
- A repo-context Claude orchestration prompt was rejected by the approval layer because it would send private workspace context to an external model. Use Claude only after explicit approval for that transfer.
- Gemini plan prioritizes CI dependency stabilization, PA layout fixes, Node/Prisma unblock, mobile component extraction, and persistent NestJS routes.
- `npm run test:all` passed after the fixes: root tests, API tests/typecheck, mobile typecheck, browser PA, visual regression, and high/critical security audits.
- Latest sprint run added 17th root test for release-readiness docs and reran `npm run test:all` successfully.
- GitHub Actions warning follow-up pins visual regression to `windows-2025`, upgrades `actions/checkout` and `actions/setup-node` to current Node 24 runtime majors, and preserves project Node `20.19.4`.
- API backend progress: Prisma 7 config moved DB URL into `prisma.config.ts`, schema relations were fixed, Nest has `PrismaService`, and read endpoints can use Prisma when `DATABASE_URL` is present.
- Local DB smoke progress: Prisma 7 required the official PostgreSQL driver adapter, so `@prisma/adapter-pg` was installed and `PrismaService` now constructs `PrismaClient` with `PrismaPg`.
- `npm --prefix apps/api run prisma:smoke` passed against local Postgres after aligning the SQL migration with Prisma donation payment provider columns.
- `npm --prefix apps/api run nest:db-smoke` passed after making Nest controller/service DI explicit for the `tsx` runtime used by local smoke and CI.
- Remote CI run inspection is temporarily blocked by the Codex approval layer usage limit; local gates and pushes succeeded.
- External AI policy: user explicitly approved sending Foobow repo context to Claude Code and Gemini; continue avoiding any secret values in prompts.
- Latest external AI validation: Codex assigned the env/key-reduction review to both Claude Code and Gemini; both CLI calls timed out at 120 seconds with no usable output, so Codex completed the integration locally and recorded the timeout as the current blocker.
- Latest local gate: `npm run test:all` passed before push, Docker Postgres was verified healthy through elevated Docker access, `npm --prefix apps/api run test:db-integration` passed against the local database, and `npm test` passed after the remote CI URL patch.
- Latest remote CI finding: run `27137795568` failed because the `psql` schema/seed step used the Prisma URL with `?schema=public`; CI now keeps `DATABASE_URL` for Prisma and uses `PSQL_DATABASE_URL` without query parameters for `psql`.
- Latest remote CI gate: run `27137979006` for `3bbfeac Fix CI database seed URL` completed successfully.
- Latest local gate: `npm run test:api`, `npm --prefix apps/api run test:db-integration`, `npm test`, and `npm run test:all` passed after adding per-run DB cleanup.
- Latest remote CI gate: run `27139516012` for `3952c4f Isolate API DB integration smoke records` completed successfully.
- Latest heartbeat task: Added advisory watchlist and verification gate; `npm run test:advisories`, `npm test`, and `npm run test:all` passed locally before commit/push.
- Latest remote CI gate: run `27140916474` for `d6806a9 Track accepted dependency advisories` completed successfully.
- Latest external AI validation: Claude timed out on a short 60s orchestration prompt; Gemini first failed with a sandbox `EPERM` resolving `C:\Users\crane`, then timed out after elevated retry. Do not depend on either CLI for blocking-path work until a short prompt returns successfully.
- Latest heartbeat audit: working tree was clean, `npm run test:advisories` passed, and `npm test` passed. No safe new local sprint task was available without provider credentials, local Node upgrade approval, or reliable external AI CLI rotation.
- Latest heartbeat audit: working tree was clean, `npm run test:advisories` passed, `npm test` passed, and GitHub Actions run `27148145672` for `76c11d2 Record blocked heartbeat audit` completed successfully.
- Rotation note: Codex is now above the 80% threshold; next orchestration pass should avoid assigning new heavy implementation work to Codex until capacity recovers. Claude/Gemini are low-load in the dashboard but currently unreliable due CLI timeouts.
- Latest orchestration update: durable `AGENTS.md` rules now require checking usage and rotating heavy work away from any agent at or above 80% load. Claude Code passed `CLAUDE_HEALTH_OK`; Gemini passed `GEMINI_HEALTH_OK` only when run with elevation because sandboxed startup still hits `EPERM` on `C:\Users\crane`.
- Latest external AI assignments: Claude reviewed sprint priorities and recommended provider setup, Node standardization, Calm Ritual spec-first work, agent health checks, and decoupled API contract tasks. Gemini reviewed meditation-inspired product QA and recommended adaptive soundscapes, intentionality timer, hold-to-complete, gentle ripple animation, and private reflection.
- Latest local gate: `npm test` passed with 23/23 tests after adding `AGENTS.md`, sprint audit notes, and Calm Ritual feature planning.
- Latest heartbeat sprint task: Calm Ritual is now visible in the static prototype and Expo shell with soundscape choices, focus progress, guided steps, accessible completion controls, quiet progress copy, and safety language separating symbolic comfort from guaranteed outcomes.
- Latest external AI assignments: Claude recommended focus session tables/endpoints, server-side thresholds, idempotent karma, and private reflections. Gemini recommended Node standardization first, then provider credentials, then provider-backed PA, with Stripe deferred.
- Latest sprint task: Focus-session API/database draft added through OpenAPI, `database/migrations/0002_focus_sessions.sql`, Prisma models, docs, and tests. Provider CLI setup plan and `.nvmrc` were added. Prisma generate passed when run through bundled Node 24; default local Node `20.17.0` remains below project baseline.
- Latest local gates: `npm test` passed with 25/25 tests; `npm run test:api`, `npm run test:env`, and `npm run test:advisories` passed elevated after sandbox EPERM; `database/migrations/0002_focus_sessions.sql` applied cleanly to local `foobow-postgres`; `npm --prefix apps/api run test:db-integration` passed against local Postgres.
- Provider-backed PA status: not runnable yet because real Clerk and Supabase/Postgres connection values are not fully configured. Mapbox token is no longer required for MVP because the default map path uses OSM/MapLibre configuration.
- Latest CI fix: run `27364694883` failed in `api-db-smoke` because CI applied only `0001_initial.sql` while Prisma expected `0002_focus_sessions.sql`. The workflow now applies `0002_focus_sessions.sql` before seed data, and `npm test` plus local `npm --prefix apps/api run test:db-integration` pass after the fix.
- Latest remote CI gate: run `27364947871` for `b5b0198 Apply focus session migration in CI` completed successfully.
- Latest UI/UX sprint task: Completed Foobow "Digital Sanctuary" redesign across web prototype (`prototype/`) and mobile app theme (`apps/mobile/`). Aligned all web app screens (`#screen-today`, `#screen-blessings`, `#screen-map`, `#screen-deeds`, `#screen-community`, `#screen-profile`) and modals (`#impactDialog`, `#liveMapDialog`, `#chantsDialog`) with the landing page's dark teal glassmorphic and gold aesthetic. All test gates passed: 35/35 unit tests, 88/88 browser tests, 8/8 visual regression baselines refreshed, and mobile typecheck.
- Latest Light Mode & Cloudflare R2 sprint task: Integrated curated distinct light-mode backgrounds for every page/tab (`shared/sample-background-light/` -> `tab-*-light.png` and `landing-light.png`). Aligned light mode design tokens with the authoritative spec (`ChatGPT Image Sep 21, 2026, 11_01_17 PM.png`) using warm linen canvas (`#FFF9F2`), earthy deep jade (`#2E7D6B`), sunlit gold (`#EFBC78`), high-contrast slate text (`#1F2937`, `#4B5563`), and soft borders (`#E5E7EB`). Added `scripts/sync-assets-r2.mjs` for Cloudflare R2 bucket asset synchronization with local fallback. Verified 100% pass across all test gates: 35/35 root tests, 88/88 browser tests (contrast, keyboard, flows, localization), 8/8 visual regressions, and mobile typecheck.
- Latest Mobile App Release Packaging & Quality Gate sprint task: Synchronized complete 30-asset offline bundle (58.85 MB) with matching SHA256 checksums in `apps/mobile/assets/foobow/` and typed `assetCatalog.ts` resolver. Validated Expo config (`app.json`), EAS build profiles (`eas.json`), dual-language store listing spec (`docs/store-listing.md`), and release checklist (`docs/mobile-release-checklist.md`). Expanded root test suite to 39/39 passing tests. Verified 100% pass across all 9 gates in `npm run test:all` (39 unit, catalog, env, advisories, 25 API, mobile typecheck, 93 browser, 8 visual baselines, 0 high/critical vulnerabilities).
- Latest 3D Sanctuary Mini-Game sprint task: Implemented interactive 3D and animation mini-game engine (`prototype/app/game3d.js`) connected to real-world map sanctuaries (Wuhan East Lake fish release, Toronto elder crosswalk kindness escort, Amazon sacred tree nurturing, Kyoto night wish lanterns). Integrated modal controls in Map and Deeds screens, mobile haptic release interaction (`LotusPondScene.tsx`), and full 6-locale i18n support. 100% test gate pass: 40/40 root tests, 95/95 browser tests, mobile typecheck, and shared catalog verification.
- Latest 3D Gamification & Animation Elevation sprint task: Added 5th Sanctuary Scenario (Oxford Wisdom Library with 3D desk, banker's lamp, curling page-turns, and floating wisdom glyphs), real-time Atmospheric Time-of-Day Lighting (Dawn, Day, Sunset, Night with starry cosmos), East Lake Species Customizer (Golden Koi, Kohaku, Showa, and River Terrapin with 3D paddle flippers), Sanctuary Guardian Badges achievement celebration modal with sunburst medal, multi-mode camera (Orbit, Follow, Top-Down), and mobile pond species bar with guardian progression. 100% test pass across all gates: 40/40 unit tests, mobile typecheck (0 errors), and 95/95 Playwright browser tests.
- Latest Micro-Game & Sanctuary Night Lantern Elevation sprint task: Transformed all rituals into tactile micro-games (Web Audio micro-pitch synthesizer, haptic feedback, particle physics, Kindness Garden persistence, smoke canvas fluid simulation, presence combo, physical prayer wheel, hold-to-light lamp), added Sanctuary Night Lantern release micro-game soaring into persistent celestial constellation with profile emotional history ("14 lights released"), companion koi release schools diving into open water together with water-to-globe luminous kindness arc, and stillness environment bloom at 30 steady taps. 100% test pass across all gates: 40/40 unit tests, 22/22 deeds browser tests, and mobile typecheck.
- Latest Mobile Tactile Parity sprint task: Brought complete tactile micro-game parity to `apps/mobile/` (`ZenWoodenFish.tsx` with presence combo Settling/Flowing/Stillness and 3 sound timbres, `ZenPrayerWheel.tsx` with progressive 6-syllable mantra illumination and 6th-turn unison celebration haptics, and `LotusPondScene.tsx` with companion koi schools and guide prompt). 100% pass across root unit tests (40/40) and mobile typecheck.
