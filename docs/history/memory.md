# Foobow Memory

This file is the project-local memory. Keep it current whenever product direction, implementation scope, verification, or repo state changes.

## 2026-06-06

- Initialized the local repo in `D:\code\projects\mobileapp\gooddeed` and connected `origin` to `https://github.com/cranewang200/foobow.git`.
- Added the first product deliverable: README, product spec, user stories, reference-product notes, and a static clickable prototype.
- Preserved the existing empty `foobow.com.txt`.
- Created local commit `d2e87b4` with message `Initial Foobow product spec and prototype`.
- Push to GitHub failed with HTTP 403 because the active GitHub credential was `regwang3713`, which does not have permission to push to `cranewang200/foobow.git`.
- Added the second foundation slice: ODD spec, database structure, API interface, project plan, task board, CI workflow, and dependency-free unit/smoke/PA test scripts.
- Added prototype hardening: structured sample data module, local persistence, export/delete controls, blessing report actions, focus states, reduced-motion handling, and object-level acceptance criteria.
- Verified prototype with real Playwright browser runner loaded from `file:///D:/code/projects/mobileapp/gooddeed/prototype/index.html`; mood, deed, map, blessing, report, profile, donation, theme, language, and localStorage persistence flows passed.
- Hardened database/API planning with primary key guidance, relationships, indexes, privacy retention, migration strategy, API base path, cursor pagination, error shape, rate limits, donation idempotency, and payment webhook flow.
- Added `@playwright/test`, browser PA tests for mobile/desktop core prototype flows, and a CI stage that installs Chromium and runs `npm run test:browser`.
- Added category filters for map spots and deed catalog, keyboard-accessible deed selection, and automated Playwright checks for filters, keyboard traversal, keyboard activation, and WCAG 4.5:1 core token contrast.
- Accepted ADR 001: use Expo + React Native + TypeScript for the MVP mobile app scaffold under `apps/mobile`.
- Scaffolded Expo SDK 56 / React Native 0.85 / TypeScript app in `apps/mobile`, removed generated nested `.git`, ported Foobow core flows into `App.tsx`, added typed sample data, and added `npm run test:mobile` typecheck.
- Local scaffold warning: Expo SDK 56 dependencies expect Node `^20.19.4 || ^22.13.0 || ^24.3.0 || >=25.0.0`; current local Node is `20.17.0`.
- Added root and mobile high/critical audit scripts. Root audit found 0 vulnerabilities; mobile high/critical audit passed but has 10 moderate Expo-template transitive advisories where `npm audit fix --force` would downgrade Expo.
- Added backend-readiness artifacts: `database/migrations/0001_initial.sql`, `database/seeds/0001_reference_data.sql`, `docs/openapi.json`, and Node contract tests for OpenAPI/database coverage.
- After adding final audit/CI convenience scripts, further escalated local reruns were blocked by Codex usage limits. `npm test` still passed 8/8 in the sandbox; prior escalated `npm run test:mobile`, `npm run test:browser`, and individual high audit commands passed before the final script/doc edits.
- Added first executable API runtime scaffold in `apps/api` using Node's built-in HTTP server and test runner. The runtime is in-memory and validates health, public discovery, daily check-ins, deed completion, blessings, reports, verified donation campaigns, donation idempotency, and standard error request IDs.
- Accepted ADR 002 as the production backend direction: NestJS + TypeScript + PostgreSQL + Prisma, with versioned SQL retained for database-specific constraints, indexes, retention, and audit behavior.
- Tightened the API runtime after sub-agent contract review: added a deterministic dev bearer auth guard, `/me` user/profile/subscription shape, duplicate daily check-in conflict, OpenAPI-aligned blessing/donation validation, region filtering, cursor-style slicing, and public-ID database guidance.
- Added Playwright visual regression coverage for Today, Map/Environment, and dark-mode Community prototype states across mobile and desktop Chromium. CI runs the visual job on `windows-latest` to match the committed `win32` screenshot baselines.
- Installed NestJS 11, `@nestjs/swagger`, `@prisma/client` 7, and TypeScript tooling in `apps/api`; scaffolded a typed NestJS backend target with DTO validation, dev bearer auth guard, Swagger setup, and route modules mirroring the current contract runtime. Prisma CLI 7 install is blocked locally until Node is upgraded from `20.17.0` to `20.19+`. Added API dependency audit coverage to the root security gate.
- Installed Expo Router and added route files for Today, Map, Deeds, Community, and Profile under `apps/mobile/app/(tabs)`, with the custom Foobow shell driving route-aware tab navigation.
- Added `apps/api/prisma/schema.prisma` as a Prisma persistence target that mirrors the SQL migration draft, public IDs, moderation tables, subscription records, and donation idempotency constraints.
- Cleaned the task board so completed framework, route, browser, and visual-regression work is no longer listed as future work; remaining next steps are credential/Node/service dependent.
- Ran a real PA audit from Chromium-rendered visual baselines after local server/browser launch was blocked by the current environment. Found P1 prototype UI issues: mobile bottom nav overlaps the Today CTA and Community headings clip on mobile/desktop. Added `docs/history/pa-audit-2026-06-07.md` and next tasks.
- Fixed Claude Code orchestration access by backing up `C:\Users\crane\.claude\settings.json` and removing stale custom API/proxy override keys that were taking precedence over the user's Claude.ai Pro OAuth login. A minimal `claude -p` call returned `CLAUDE_OK`. A later repo-context prompt to Claude was blocked by the approval layer because it would transmit private workspace context to an external model.
- Fixed the Expo Router/react/react-dom CI dependency conflict by explicitly pinning `react-dom@19.2.3` to match the Expo-selected `react@19.2.3`; mobile typecheck passes after the lockfile update.
- Fixed PA audit layout findings in `prototype/styles.css`: mobile bottom navigation no longer overlays the Today CTA or Community feed, Community headings have inner screen padding, Map content is not cramped by the nav, and desktop Today no longer forces a large blank lower viewport. Refreshed Playwright visual baselines after inspecting the new screenshots.
- Ran `npm run test:all` successfully after the fixes: 16 root tests, 18 API tests/typecheck, mobile typecheck, 10 browser PA tests, 6 visual regression tests, and high/critical audit gates passed. Mobile still reports known moderate Expo transitive `uuid` advisories that require an unsafe breaking force fix.
- Added sprint readiness docs for production auth strategy, map provider decision, localization workflow, mobile release checklist, and Node `20.19.4` readiness. Added `.node-version` and root content tests so these release-readiness artifacts stay linked from README and cover the required decision points.
- Verified GitHub Actions run `27107971093` passed after the sprint readiness commit. Addressed its forward-looking runner notices by upgrading checkout/setup-node to current Node 24 runtime action majors, pinning visual regression to `windows-2025`, and adding a root test for those workflow expectations.
- Used the Codex bundled Node `24.14.0` runtime to install Prisma CLI 7 in `apps/api` and run Prisma Client generation. Updated Prisma for v7 by moving `DATABASE_URL` to `apps/api/prisma.config.ts`, adding a generate-only unreachable fallback URL, fixing missing inverse relations, and adding `PrismaService` plus Prisma-backed Nest read paths for deed types, map spots, blessings, and donation campaigns. Added `apps/api/.env.example` and configurable dev bearer token support.
- `npm run test:all` passed after Prisma/Nest changes. Security gates remain high/critical clean, but API audit now reports a moderate Prisma dev-tooling transitive `@hono/node-server` advisory whose force fix would downgrade Prisma; track for upstream fix rather than forcing.

## 2026-07-19

- Refactored `apps/mobile` into an enterprise-grade MVC / Modular Architecture (`src/theme/`, `src/types/`, `src/services/`, `src/controllers/`, `src/components/`).
- Implemented Zen and Senior-Friendly UI design tokens with warm sand, tea/jade, bamboo, and soft amber gold tones, high contrast text ratios, senior font scaling, and extra-large 48dp+ tap targets.
- Created custom controller hooks (`useTodayController`, `useMapController`, `useDeedController`, `useCalmRitualController`, `useCommunityController`, `useProfileController`) isolating state logic from view components.
- Extracted isolated view components (`Header`, `NavBar`, `CategoryFilters`, `SafetyNotice`, `TodayView`, `MapView`, `DeedCatalogView`, `CalmRitualCard`, `CommunityView`, `ProfileView`).
- Updated `prototype/styles.css` with 48px minimum touch targets and `.senior-mode` high-readability rules.

## 2026-07-22

- Verified the mobile MVC refactor against all local gates: root 25 tests, API 21 tests + typecheck, mobile typecheck, mobile routing test, 10 browser PA tests, and the dependency advisory watchlist.
- Simplified `useTodayController` to drop its duplicated internal karma state and take an `addKarma(points)` callback, matching the deed/community controller signatures so app-level `sharedKarma` is the single source of truth.
- Found the Playwright community visual baselines stale since `aad9272` (that commit changed `prototype/data.js` sample blessings without refreshing snapshots). Refreshed all six visual baselines after inspecting the new screenshots; the diffs were the intended 48px touch targets plus current sample data. `npm run test:visual` passes 6/6.

- GitHub push works again after the user re-logged in; `origin` now points to `chenliangela-hue/foobow.git` and `main` is pushed.
- Wired the mobile app to the real API contract: new `src/services/apiClient.ts` (env-driven `EXPO_PUBLIC_API_URL` + `/api/v1` base path, optional `EXPO_PUBLIC_FOOBOW_DEV_TOKEN`, 5s timeout, every failure resolves to `{ ok: false }`), `src/types/api.ts` snake_case DTOs, and `src/services/mappers.ts` (DTO→view-model mapping with lat/lng→canvas projection and moderation filtering). Deed/map/community controllers hydrate from the API with bundled offline fallback; check-ins, deed completions, and blessings post fire-and-forget.
- Deleted dead `apps/mobile/src/foobowData.ts` and repointed `scripts/verify-shared-catalog.mjs` at `src/services/foobowService.ts`, which now holds the single mobile copy of the shared catalog sample data.
- Verified end-to-end against the running contract runtime on `:8787`: GET deed-types/map-spots/blessings return items; POST checkins/deed-actions/blessings return 201 with the dev bearer token. Added a root contract test for the mobile service layer (root suite now 26 tests).

## 2026-07-23 (overnight autonomous session)

- CI failed after the refactor push on the security audit gates (new upstream advisories since the last green run on 2026-06-12). Fixed API advisories via non-breaking `npm audit fix` (0 vulnerabilities now) and mobile high advisories the same way (`brace-expansion` 5.0.7, `js-yaml` 4.3.0, `shell-quote` 1.10.0); only the accepted moderate Expo `uuid` chain remains. Note: local npm advisory data lagged CI's — always treat CI as the audit source of truth.
- Moved the resolved Prisma/`@hono/node-server` advisory to a Resolved section in the watchlist doc and updated its verification script.
- Implemented dark mode: new `src/theme/ThemeContext.tsx` (`ThemeProvider` + `useThemeColors` driven by `useColorScheme`), converted all 10 view components and App shell off hardcoded `colors.light`; status bar flips with the scheme. The dark palette already existed in `theme.ts`.
- Implemented local persistence with `@react-native-async-storage/async-storage` 2.2.0 (installed via `npx expo install`): `src/services/storageService.ts` provides versioned keys, best-effort JSON storage, `clearStoredProfile`, and a `usePersistentState` hook that hydrates before it ever writes. Karma, streak, journal, quiet mode, private journal, and senior mode now survive restarts, honoring the "stored locally on your device" promise in the Profile UI.
- Node 20.19.4 is now installed via nvm-windows (`nvm install 20.19.4`) at `C:\Users\crane\AppData\Local\nvm\v20.19.4`; Prisma and Expo tooling run against it by prepending it to PATH. The machine default is still 20.17.0 — switching requires an elevated `nvm use 20.19.4`.

- Implemented mobile localization per `docs/localization-workflow.md` using `expo-localization` + `i18n-js` (standard Expo stack): `src/i18n/translations.ts` holds grouped stable keys for `en` and `zh-Hans` (ported from the prototype dictionary plus new mobile strings), `src/i18n/LocaleContext.tsx` resolves device locale with a persisted System/English/中文 override, and the Profile screen gained a language selector. All components now render through `t()`; accessibility labels are translated alongside visible labels.
- CI `npm ci` failed after the audit fix because the mobile lockfile lost the `react-native-worklets` entry; re-synced with `npm install` and validated all three lockfiles with `npm ci --dry-run`. Lesson: after any `npm audit fix`, validate lockfiles the same way CI installs them.

- CI is fully green again as of commit `2ee0b72` (verify, api-db-smoke, and visual-regression jobs all pass).
- Added the missing senior-mode toggle to the prototype header (`Aa` icon button with `aria-pressed`), wired to persisted `settings.seniorMode` and `body.senior-mode`, making the previously dead `.senior-mode` CSS reachable and matching the mobile toggle. Added a browser PA test for enlarge/persist/restore behavior (12 PA tests now) and regenerated the today-screen visual baselines, which had been within diff tolerance but not showing the new button — note `--update-snapshots` skips rewriting snapshots that pass within `maxDiffPixelRatio`; delete the files first to force a truthful refresh.

## 2026-07-23 (deployment session)

- Audited `.env.local`: Clerk test keys (publishable + secret) and Supabase URL/anon/service-role keys are present; Stripe/EAS/Sentry/PostHog/Resend/OpenAI keys are intentionally empty. Filled derivable values: `AUTH_ISSUER_URL` (from the Clerk publishable key: funky-racer-2.clerk.accounts.dev) and the new Vercel project ID/team slug.
- Found `www.foobow.com` was never deployed — DNS still points at the Namecheap parking page (`registrar-servers.com` nameservers). The Supabase project `ifujcchqlotxenuitrey` recorded in `.env.local` no longer resolves (NXDOMAIN; likely removed after free-tier pause) and must be recreated by the user before database work.
- Created Vercel project `foobow` (`prj_SaxS3F8THrSBX0g4qgy33FsXsR08`, team `team_AqCSnEbzhqzfRQ6rdvKOEgCd`) with the token from `.env.local`, deployed `prototype/` to production (`https://foobow.vercel.app`, HTTP 200 verified), and attached `foobow.com` + `www.foobow.com` (verified but misconfigured until Namecheap DNS is updated; required records documented in `docs/deployment.md`).
- Added a `deploy-web` CI job that deploys `prototype/` to Vercel production on `main` pushes after all test jobs pass; it is gated on repo variable `VERCEL_DEPLOY_ENABLED=true` plus `VERCEL_*` secrets, which the user must set themselves (the permission layer correctly blocked uploading the token on their behalf).
- Recorded the future multi-provider payments direction (Stripe first, Apple Pay/Google Pay via Stripe rails, store-policy IAP caveats, WeChat Pay evaluation) in `docs/payments-roadmap.md`; payments stay deferred for MVP.

- Implemented Clerk JWT verification in the Nest guard: `src/nest/clerk-jwt.ts` verifies session tokens against the instance JWKS (issuer from `AUTH_ISSUER_URL`) via `jose`, and `DevAuthGuard` now accepts either the local dev bearer token or a verified Clerk JWT, attaching `request.auth` with the user id and source. Proved end-to-end with `npm --prefix apps/api run auth:clerk-smoke`, which mints a real session JWT via the Clerk Backend API (this instance is username-based — `email_address` is rejected on user creation), verifies it, and rejects a tampered token. The smoke skips cleanly when Clerk credentials are absent, prefers an existing user, and revokes its session afterward.
- CI stayed green through the deployment commit (`5b5db85`) with `deploy-web` correctly skipped pending the user-set secrets/variable.

## 2026-07-23 (production wiring + design elevation)

- foobow.com is LIVE: the user switched Namecheap nameservers to `ns1/ns2.vercel-dns.com`; apex resolves to Vercel and serves HTTP 200. `www` was still propagating locally but Vercel's authoritative NS already answers correctly.
- Supabase project `ifujcchqlotxenuitrey` is back online (region `us-east-2`). Provisioned the production database via new `apps/api/scripts/supabase-provision.ts` (`npm --prefix apps/api run db:supabase-provision`): applied both SQL migrations and the reference seed through the IPv4 session pooler `aws-1-us-east-2.pooler.supabase.com:5432` (direct `db.*` hosts are IPv6-only). Verified counts: 4 deed types, 4 map spots, 1 campaign. Script is idempotent (skips when guard tables exist) and tolerates the curly quotes in `.env.local`. Filled `DIRECT_URL` with the URL-encoded pooler connection string.
- Design elevation of the prototype ("astonish, a piece of mind everyday"): daily rotating gentle thought in the Today hero (`#dailyThought`, deterministic by day-of-year, en+zh, same lines on web and mobile via `apps/mobile/src/i18n/dailyThoughts.ts`), breathing pearl orb in the Calm Ritual card (8s cycle, reduced-motion safe), slow ambient background drift, 16px card geometry, hover lift/press micro-interactions, gradient primary buttons, karma-ring glow on gain, and a frosted-glass bottom nav. Contrast tokens untouched; all 12 PA tests pass; visual baselines regenerated and inspected.

- Added an opt-in synthesized soundscape engine to the prototype's Calm Ritual: Web Audio filtered noise (brown/white) with slow LFO per soundscape (water/rain/forest), gentle fade in/out, live retuning when the chip changes, an animated equalizer wave, and strictly no autoplay or persistence of the playing state. New PA test covers toggle, retune, and no-resume-on-reload (14 PA tests).
- Implemented Clerk sign-in UI in the mobile app with `@clerk/clerk-expo` + `expo-secure-store` token cache: `ClerkProvider` activates only when `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` is set (guest/offline mode otherwise), and a warm gold-bordered `AccountCard` in Profile handles username+password sign-in/sign-up/sign-out (matching the username-based Clerk instance) with gentle, no-pressure copy in en/zh. Root contract test added (28 root tests).
- New Clerk high advisory (GHSA-w24r-5266-9c3c authorization bypass in @clerk/clerk-js) appeared with the install; cleared via non-breaking `npm audit fix`, lockfile validated with `npm ci --dry-run`.

- CI `verify` failed again on `npm ci` (missing `react-native-worklets` from the mobile lockfile) after the Clerk audit fix — the recurring Expo-tree corruption. Durable fix: raised `@clerk/clerk-expo` floor to `^2.19.42` in package.json (the patched version for GHSA-w24r-5266-9c3c) and regenerated the lockfile from a clean `rm -rf node_modules package-lock.json && npm install`. Recorded the policy in `docs/dependency-advisory-watchlist.md`: never `npm audit fix` the mobile tree — raise the floor and clean-regenerate instead. Verified worklets present, high audit clean, `npm ci --dry-run` OK.

## 2026-07-23 (Phase 1: 福报 elevation — landing + rebrand)

- User asked to evolve Foobow toward the putiyuan.pages.dev (菩提苑) reference: more features + grouping, a beautiful landing page, object storage bucket, enterprise DB rethink, AI blessing responses, an admin backend, Buddhist blessing phrases, and multi-language (fr/es/th/ja). Planned in 6 phases (approved plan at `C:\Users\crane\.claude\plans\shimmying-jumping-whale.md`). **Key framing decision:** money stays symbolic + charity — never "buy luck/fortune" (the reference sells paid fortune readings; Foobow's identity and safety rules forbid that). AI = Claude text + curated animations (Claude can't gen images). Happy accident: **"Foobow" ≈ 福报 (fúbào)**, so the rebrand is a natural tie-in, tagline 积善德，得福报；种善因，收福果.
- Phase 1 shipped: restructured the deployed site into a marketing landing at `prototype/index.html` (foobow.com/) + the app moved to `prototype/app/` (foobow.com/app/). Updated the 6 test/script path refs accordingly. New landing = `index.html` + `landing.css` + `landing.js` + `landing.i18n.js`, fully localized in en/zh-Hans/fr/es/th/ja with all 15 supplied blessing couplets (Chinese + per-locale gloss), five grouped "gates of kindness" (祈福/善举/静修/福报/公益), rotating daily blessing, breathing orb, ambient aurora, ethics band. Added the couplets to the app + mobile daily-thought pools.
- Tests: new `tests/browser/foobow.landing.spec.mjs` (10 tests: brand/couplet/gates, /app/ CTA, six-locale switch + persistence, contrast, reduced-motion), landing content assertions in `unit-content.test.mjs`, and a masked landing hero visual baseline (the rotator is daily-variable so it's masked). `test:browser` now runs both browser specs. Deploy: manual `vercel deploy --prod` from `prototype/`.
- Later phases (2-6): storage buckets + enterprise DB + media pipeline; AI blessing features (Pray for family, wish lamp, release-fish animation) needing an app `ANTHROPIC_API_KEY`; admin backend matching the screenshot; full 6-language app rollout; feature completion + offerings.

## 2026-07-23 (Phase 2: storage + enterprise DB, and web top nav)

- Added the web **top navigation** the user asked for: a consistent sticky top bar on the landing and the app with a clickable 福 Foobow·福报 logo returning to the landing (`/`), section nav (app tabs as role=link to avoid colliding with the bottom-nav buttons; Gates/Path/Wisdom on the landing), and a top-right **account menu** showing merit (karma+streak) with "Open profile", opening on click / closing on outside-click+Escape. Landing header also got an Enter button. The profile trigger's aria-label is "Your account menu" (NOT "…profile…") because `getByRole('button',{name:'Profile'})` substring-matches and would collide with the bottom-nav Profile tab. Bumped the keyboard-traversal test to 14 tabs (top nav adds focusables on desktop). Both nav bars coexist (top for desktop, bottom stays primary on mobile).
- **Phase 2 shipped:** `database/migrations/0003_media_and_commerce.sql` adds enterprise tables — `media_assets` (object-storage pointers only, never blobs), `ai_generations` (tokens + `cost_usd` tracked), `blessing_intentions`, `wish_lamps`, `catalog_items` (pricing), `orders` (idempotency_key, multi-provider), `admin_users`, `admin_audit_log`. Created 3 Supabase Storage buckets via new `apps/api/scripts/supabase-storage-provision.ts` (`public-assets` public/CDN, `user-uploads` + `ai-generated` private/signed-URL). Applied 0003 to live Supabase (validates the SQL) and made the provision script's seed idempotent (`guardRowsTable`). Wired 0003 into CI's api-db-smoke apply step. Docs: `database-structure.md` gained a "Media And Object Storage" enterprise section (no binaries in DB; CDN/signed URLs; time-partitioning; per-generation cost tracking). 2 new DB contract tests (root suite now 31).
- New upstream **high advisory** `find-my-way` (HTTP/2 DoS, via Prisma dev tooling) appeared; `npm audit fix` couldn't resolve within Prisma's range, so pinned `find-my-way ^9.7.0` via `overrides` in `apps/api/package.json` — API-tree overrides are safe (unlike the fragile Expo/mobile tree). Recorded in the advisory watchlist.
- **Provisioning commands** (run with Node 20.19.4 on PATH): `npm --prefix apps/api run db:supabase-provision` (schema+seed) and `npm --prefix apps/api run db:supabase-storage` (buckets). Both idempotent.

## 2026-07-23 (Phase 4: admin management console)

- Built the admin backend the user asked for (菩提苑-style) as a bilingual (zh/en) dark-themed SPA at `prototype/admin/` → foobow.com/admin/ (`noindex`). Matches the reference screenshot: sidebar nav + data board (support today/total income cards, user stat tiles, support-record tiles), order review with approve/reject, users, pricing, audit log, and settings. Files: `index.html`, `admin.css`, `admin.js`, `admin.data.js`.
- Ethics preserved: "income" is framed as transparent donations + voluntary support ("never from buying luck"), not fortune unlocks. Payment channels shown: stripe/applepay/googlepay/wechatpay (per the payments roadmap).
- Wiring: reads live figures from `${apiUrl}/admin/overview` with a bearer token entered in Settings (persisted to localStorage); falls back to clearly-labelled demo data with a "Demo data" badge when no API is configured. The live admin API endpoints (Nest `/admin/*`) are Phase 4b, pending API hosting — the DB tables (admin_users, admin_audit_log, orders, catalog_items) already exist from Phase 2.
- Tests: `tests/browser/foobow.admin.spec.mjs` (10: dashboard cards/tiles/demo-badge, logo→/, nav switching, order approve dequeues, zh/en toggle) + admin content assertions in unit-content (root suite now 32). `test:browser` runs pa+landing+admin specs.

## 2026-07-23 (Phase 3: Blessings 祈福 with mock AI)

- Per user direction: build Phase 3 UI/UX + features with MOCK data now, defer real AI keys (they'll add Gemini/OpenAI/Claude keys later), keep it provider-agnostic. Clarified in `docs/ai-blessings.md` that consumer OAuth (ChatGPT/Claude/Gemini apps) is NOT a supported programmatic path — production needs a provider API key; mock keeps the feature usable until then.
- Added a **祈福 Blessings tab** (6th app tab: Today · Blessings · Map · Deeds · Community · Profile) to the web app. `screen-blessings` has: Pray-for-someone (6 category chips family/health/study/travel/remembrance/gratitude, optional recipient + message, "Receive a blessing") and a Wish lamp (心灯) with an animated glowing flame. New `blessingEngine` in `prototype/app/app.js` — provider-agnostic, `provider: "mock"`, composes warm locale-aware (en/zh) blessings from `BLESSING_LINES`; documented to route through `POST {apiBase}/blessings/intentions` (persists to Phase-2 `ai_generations`) when a key exists. Kept blessings + lamps persist in state; each awards +1 symbolic karma. Flipped the landing 祈福 gate badge soon→available.
- Bottom nav is now 6 columns; nav labels stay English for consistency (bottom-nav Blessings label is English — tests scope to `.bottom-nav` to avoid the "Blessings" deed-category filter name collision). Keyboard-traversal test (14 tabs) still covers the added desktop top-nav link.
- Tests: `tests/browser/foobow.blessings.spec.mjs` (pray→mock blessing→keep→karma; light lamp; persistence) + content assertions; `test:browser` runs 5 specs (pa+landing+admin+blessings). Regenerated today-screen visual baseline (6-tab nav). Root suite now 33; browser 42 pass +1 skipped.

## 2026-07-24 (Phase 5a: six-language web app)

- Extracted the app dictionary from `app.js` into `prototype/app/i18n.js` (mirroring `landing.i18n.js`) and expanded it to all six locales: en, zh-Hans, fr, es, th, ja. Covers UI strings, nav labels, mood labels, streak label, `thankYou`, blessing-engine lines, recipient prefixes, and per-locale daily thoughts. Safety copy ("symbolic comfort only… never a promise of luck") is translated in every locale, never dropped.
- Replaced the binary 中/EN toggle with a six-locale `<select id="languageSelect">` (kept `aria-label="Switch language"` so PA checks hold). Added `normalizeLocale()` so legacy saved `"zh"` states migrate to `"zh-Hans"` and unknown values fall back to `en`.
- Blessing engine is now locale-aware for all six: `I18N.blessingLines`, `recipientPrefix` per locale ("For X —" / "给X：" / "Xへ —" …), and `noSpaceJoin` for zh/ja/th sentence joining.
- **Regression caught by tests:** the wider language select made the sticky topbar overflow horizontally on mobile (449px content in a 412px viewport), which shifted layout and made bottom-nav clicks land on the journal textarea — 5 mobile PA tests timed out. Fixed responsively (<560px: hide `.brand-word`, tighten select + gaps); verified `document.scrollWidth === innerWidth` on Pixel 7 and iPhone 12. Lesson: check horizontal overflow after adding topbar controls.
- New PA test covers all six locales (html lang + title + localized nav + safety copy present + persistence). Browser suite now 45 pass / 1 skipped; root 33.
- Catalog data (deed/spot names) intentionally stays canonical — the API's `localized_name` field (Phase 2 schema) is the proper mechanism for localizing catalog entries.

## 2026-07-24 (Phase 5b: six-language mobile app)

- Extended `apps/mobile/src/i18n/translations.ts` from en/zh-Hans to all six locales (added `fr`, `es`, `th`, `ja`, each typed `TranslationShape` so the compiler enforces full key coverage). Added the four locales' daily thoughts to `dailyThoughts.ts` (its `Record<LocaleTag, …>` forces completeness too — a nice guardrail).
- `LocaleContext.tsx` now exports `supportedLocales` + `localeNames` and builds one `catalog` object; `deviceLocale()` maps the device language across all six with an `en` fallback. The Profile language selector is generated from `supportedLocales`, so adding a locale is now a one-file change.
- Mobile typecheck passes; extended the mobile routing contract test to assert all six locale exports. Phase 5 (web + mobile) is complete.

## 2026-07-24 (palette, zero-token content pack, auto-deploy)

- **Palette overhaul (user: "Chinese don't like green"):** researched Buddhist colour symbolism — gold = enlightenment, vermilion/朱红 = sacred + protective (one of the five Buddhas), saffron = monk robes/renunciation. Removed EVERY green from landing, app, admin, and mobile theme. Tokens renamed `--teal`→`--vermilion`, `--bamboo`/`--moss`→`--saffron`, admin `--green`→`--positive` (gold); added `--lapis` for water and `--lotus`. Map land recoloured sand/ochre, waterline lapis. `theme.ts` keeps the `jade` key name for compatibility but it now carries vermilion. WCAG contrast still passes light + dark (tests updated to `--vermilion`).
- **Zero-token AI (user worried about the bill):** implemented "generate once → bucket → reuse forever". `content/blessing-pack.v1.json` holds AI-authored interaction lines (deed reflections + lamp whispers, all 6 locales); `apps/api/scripts/upload-content-pack.ts` (`npm --prefix apps/api run content:upload`) validates and publishes it to the `public-assets` bucket over CDN. The app fetches it once per session (`contentPackReady` promise so an early tap still gets its line) and picks lines locally — **runtime AI token spend is zero**, and growing the library needs no code deploy. Documented the cost model + bounding strategy in `docs/ai-blessings.md`. New UI: `.action-whisper` line that answers a user action (lamp lit → warm line).
- **CI/CD automation (no GitHub secrets needed):** linked the Vercel project to `chenliangela-hue/foobow` via the API (production branch `main`, `rootDirectory: prototype`), so **every push to main auto-deploys** and PRs get previews. Removed the secret-gated `deploy-web` job from CI; GitHub Actions now purely runs quality gates. Updated `docs/deployment.md`.
- Reminder: consumer OAuth for ChatGPT/Claude/Gemini is not a supported programmatic path; the pack approach gives the same "no bill" outcome legitimately.

## 2026-07-24 (dark-mode fix + profile progress/activity)

- **BUG (user-reported, live):** dark mode was unreadable. Root cause: `body.senior-mode { --ink: #121818 }` hardcoded a near-black ink that overrode the dark theme's light ink (same specificity, later in the file), so headings/stat numbers/nav went near-black on near-black. **Senior mode — the readability feature — was destroying readability.** Fixed by setting ink+muted per theme (`body.senior-mode` deepens for light, `body.dark.senior-mode` brightens for dark). Also stopped the six-tab bar clipping "Community" at senior sizes. Regression test asserts WCAG contrast for ink+muted across **all four** combinations (light, light+senior, dark+senior, dark) — the previous contrast test only checked one, which is why this slipped through.
- Added a **supportive profile page**: progress panel (gradient bar toward the next milestone from `MILESTONES = [10,25,50,75,100]`, milestone chips that fill when reached) and a **Recent activity** timeline. New `state.activity` log (capped at 60 entries) written by `logActivity()` on check-in, deed ritual, kept blessing, and lamp lit; persisted and localized in all six locales.
- Research for the deed catalog expansion is done (sources in docs) but the expanded catalog, the Reddit/Zhihu-style community feed, and per-feature workflow animations are still open — see task board.

## 2026-07-24 (community feed — TDD + ODD)

- Built the Reddit/Zhihu-style **community feed** test-first, per the user's TDD instruction: wrote `tests/browser/foobow.community.spec.mjs` (7 specs × 2 projects) describing the behaviour, confirmed the **red** phase (all failing), then implemented to **green**.
- **ODD modelling** (added to `docs/odd-spec.md` Core Objects): `Community Post` (kind `share`|`ask`, optional tag, moderation status), `Post Reply`, `Post Reaction` (one press per person, reversible — deliberately no pile-on score, consistent with the product's no-leaderboard stance), `Post Tag` (animals/elders/environment/community/learning). Shape follows open-source forum conventions (Discourse, Lemmy): a post owns its replies and carries a moderation status from creation, so reporting withdraws it immediately.
- Implemented as its own module `prototype/app/community.js` (loaded after app.js) rather than growing app.js — `renderAll()` calls it defensively via `typeof renderCommunityFeed === "function"` because the module loads later. Localized in all six locales. Posting also triggers the pre-generated content-pack whisper (still zero AI tokens).
- **Flaky test caught and fixed properly:** the dark-community visual baseline began racing the feed's first render. Rather than re-baseline repeatedly, added an explicit wait on `#feedList`/`.feed-empty`; verified stable across three consecutive runs.
- Note for future edits: bash heredocs (`<<'PYEOF'`) break on content containing French apostrophes/triple quotes — write such files with the Write tool instead.

## 2026-07-24 (expanded deed catalog grouped into project categories — TDD + ODD)

- Expanded the deed catalog from 4 to **19 deeds across 5 project categories** (animals, elders, environment, community, learning), grouped with icon + localized header + count on the Deeds screen. Deed ideas drawn from established kindness catalogs (BeKind, Great Kindness Challenge, Random Acts of Kindness) rather than invented. Categories deliberately match the community-feed tags so browse + post share one vocabulary.
- TDD: wrote `tests/browser/foobow.deeds.spec.mjs` first (red), then implemented to green. New ODD object **Project Category** added to `docs/odd-spec.md`.
- `data.categories` now carry `labelKey` (into the shared i18n tag strings) + `icon`; `renderCategoryFilters` and the new grouped `renderDeeds` localize labels. Remapped the canonical `anonymous-blessing` deed and `night-corridor` spot from `support`→`community`; added a `reading-room` learning map spot + pin. New deed-mark gradients (paw/bird/phone/flower/leaf/meal/hands/book) — gold/vermilion/saffron/lapis/lotus, no green. Shared-catalog contract stayed green (it only requires the 4 canonical deeds to exist; extras are allowed).
- **Two regressions the tests caught:** (1) the new "Community" deed-category filter collides with the "Community" nav tab under `getByRole('button',{name})` — scoped the PA flow test's nav click to `.bottom-nav`. (2) Renaming the "Nature" category label to "Environment" changed the map filter chip; the map visual baseline needed updating, but `--update-snapshots` left it stale because the diff was under `maxDiffPixelRatio` — **had to delete the baseline PNGs first**, then regenerate (the documented footgun, hit again — worth internalizing: any small-area UI text change needs a delete-then-regenerate, not plain --update-snapshots).

## 2026-07-24 (live QA: desktop layout fix)

- **User-reported via screenshot + live QA:** on desktop, the Blessings/Community/Deeds screens had broken layouts (huge empty column, scattered/disconnected cards). Root cause: a generic `@media (min-width:800px) .screen.active { display:grid; grid-template-columns: minmax(0,1fr) 360px }` rule auto-placed each screen's children into two columns. It was designed for the old simple screens; the new content-rich screens (feed composer + filters + list, pray + lamp cards, grouped deed catalog) scattered across the columns illogically.
- Fix: **one calm, centered single column on desktop** (`app-shell` width 720px, removed the two-column grid + the map/community override, map-stage min-height 620→460). Consistent, no empty gaps, matches the phone-column wellness aesthetic. Verified all six screens live-QA clean at 1280px; regenerated desktop visual baselines (delete-then-regenerate to dodge the tolerance footgun).
- QA method: Playwright against the live https://www.foobow.com — screenshot every screen at 1280px + check `document.scrollWidth === innerWidth` (no h-overflow) and console/page errors (none).

## 2026-07-24 (community safety-by-design: Kindness Cards)

- User wants a RedNote-style visual share community but is worried about illegal uploads / content pollution with no time to moderate. Researched UGC-risk guidance (Concentrix/Mocono/2POINT/Utopia/Infosys) and wrote `docs/community-safety.md`: the solution is **app-generated content, not free uploads**. Primary shared object = a **Kindness Card** built from a catalog deed (its illustration + title + category) with an optional short filtered note. **No image upload path anywhere** (removes the biggest legal vector). Free text (note ≤140, replies ≤240) passes a pre-publish filter: reject links (`URL_PATTERN`), length-cap, and `moderation_status` from creation + report-to-withdraw.
- Implemented TDD (added 3 red→green tests in `foobow.community.spec.mjs`): share mode swaps the free-text box for a `#postDeedSelect` deed picker → renders `.feed-post.kindness-card` (mark + title + category badge + note); ask mode stays short filtered text; links are rejected. Updated 2 original tests whose "share = free text" assumption changed. Added a content test asserting `type="file"` appears nowhere in the app. Community browser suite now 20 tests; total browser 79 (+1 skipped).
- ODD: Community Post now has a Kindness-Card template (app-generated) documented in the ODD spec. `categoryLabel` is a global from app.js reused by community.js; a Kindness Card's category comes from its deed, not the chosen tag.

## 2026-09-19 (Buddhist Zen UI/UX elevation: Electronic Wooden Fish, Web Audio synth, and floating merit)

- Completed thorough audit of Foobow goals, multi-surface architecture, and progress across web landing, app, admin, and mobile.
- Researched viral and highly-rated mindfulness and Zen apps (Electronic Wooden Fish 电子木鱼, Virtual Incense, Lotus pond, singing bowls).
- Implemented **Interactive Electronic Wooden Fish (电子木鱼 · 静心敲击)** on the Web Blessings screen with tactile spring bounce, concentric golden ripple expansion, auto-tap mode, and tap milestones.
- Created zero-dependency **Web Audio API synthesizer** for authentic hollow wooden block acoustics (`playMuyuSound`: transient click, sine sweep, body resonance) and singing bowl harmonic shimmer (`playZenChime`).
- Engineered **Dynamic Floating Merit Micro-Animations ("功德 +1" / "福报 +1" / "Karma +1")**: golden calligraphy glyphs ascend and softly dissolve on wooden fish knocks, deed completion, lamp lighting, and blessings.
- Made the **Karma Ring** on the Today screen interactively responsive to gentle taps with wooden block sound and floating merit feedback.
- Localized wooden fish UI strings across all 6 languages (`en`, `zh-Hans`, `fr`, `es`, `th`, `ja`).
- Created reusable React Native **`ZenWoodenFish.tsx`** component for `apps/mobile` with `Animated` spring physics, ripple waves, floating text, and senior accessibility scaling, integrated into `TodayView.tsx`.
- Enhanced Calm Ritual with organic swimming physics (`@keyframes release`), golden radiant ripple expansion, localized dedication banners, and singing bowl acoustic chime (`playZenChime`).
- Connected Map discovery spots to Deeds with dynamic ripple indicators and direct deed action navigation ("Perform matching deed →").
- Expanded Mobile UI: 4-metric stat grid in `ProfileView.tsx`, dedication feedback in `DeedCatalogView.tsx`, and full 6-language token coverage for wooden fish and deed stats in `apps/mobile/src/i18n/translations.ts`.
- Verified all test gates: `npm test` (35/35 passing), shared catalog alignment (`npm run test:catalog` passing), and `apps/mobile` TypeScript typecheck (0 errors).

## 2026-09-19 (Live Supabase & Clerk provisioning, .env key presets, and mobile feature parity)

- Validated user-provided Supabase project `uukmupcmesqsfrymidtf` and Clerk production keys in `.env.local`.
- Executed `npm --prefix apps/api run db:supabase-provision`: applied migrations `0001_initial.sql`, `0002_focus_sessions.sql`, `0003_media_and_commerce.sql`, and `0001_reference_data.sql` to live Supabase via IPv4 session pooler (`aws-0-us-east-1.pooler.supabase.com`).
- Executed `npm --prefix apps/api run db:supabase-storage`: provisioned `public-assets` (public CDN), `user-uploads` (private), and `ai-generated` (private) buckets.
- Uploaded `content/blessing-pack.v1.json` to CDN (`public-assets/content/blessing-pack.v1.json`) ensuring zero-token runtime AI costs.
- Validated Clerk authentication end-to-end with `auth:clerk-smoke` (minting and verifying session JWT).
- Preset `.env.local` and `.env.example` with structured sections for Anthropic, Google Gemini, OpenAI, Stripe, and Mapbox.
- Built mobile 6th tab **`BlessingsView.tsx` (祈福)**:
  - "Pray for someone": Category selector, recipient, worry release message, warm blessing generation, and "Keep this blessing" (+1 karma).
  - "Wish lamp (心灯)": Animated glowing flame stage, quiet wish input, "Light the lamp" (+1 karma), and list of lit lamps.
  - Integrated `ZenWoodenFish` knocker.
- Expanded mobile deed catalog to all **19 deeds grouped by 5 project categories** (`animals`, `elders`, `environment`, `community`, `learning`) and added `reading-room` map spot.
- Upgraded mobile `CommunityView.tsx` to support **Kindness Cards** (app-generated cards from catalog deeds) and anti-spam link blocking.
- Added full 6-language translations across all newly added mobile elements in `translations.ts`.
- All quality gates pass: `npm test` (35/35), `test:catalog` (aligned), `test:env` (passing), `test:api` (21 pass + 0 TS errors), and `test:mobile` (0 TS errors).

## 2026-09-19 (Visual & interactive Zen elevation: Virtual Incense, Lotus Pond with swimming koi, Striker Mallet)

- Designed and implemented **Interactive Virtual Incense (电子焚香 · 静心燃香)**:
  - Web: Added `#incenseCard` in `prototype/app/` with stylized bronze tripod censer vessel, 3 inserted incense sticks, burning ember glow pulsing (`@keyframes emberGlowPulse`), ascending multi-layer smoke ribbons (`@keyframes smokeRiseLeft/Mid/Right`), 4 intention choices (Peace, Clarity, Gratitude, Release), status indicator, synthesized bell/chime, and persistent karma rewards (+1 karma).
  - Mobile: Built `VirtualIncense.tsx` component with React Native `Animated.loop` smoke wave physics, pulsing glowing ember tips, intention selector chips, senior-friendly touch targets, and full integration into `BlessingsView.tsx`.
- Designed and implemented **Zen Lotus Pond & Swimming Koi (荷塘游鲤 · 善念放生)**:
  - Web: Elevated `#ritualScene` into an interactive aquatic ecosystem featuring deep water radial gradients, shimmering light reflections, concentric ripple waves, floating lily pads and blooming lotus flower (`@keyframes lotusFloat`), swimming koi fish with waving fins and undulating tail fin (`@keyframes koiOrbit`, `@keyframes koiTailWiggle`), synthesized water ripple audio (`playWaterSplash`), and a graceful golden koi swooping in upon deed performance.
  - Mobile: Built `LotusPondScene.tsx` component in `apps/mobile/src/components/deeds/` with orbital swimming animation, wagging tail fin physics, floating lotus blossom, and release animation integrated into `DeedCatalogView.tsx`.
- Implemented **Tactile Wooden Fish Striker Mallet (木鱼槌 · 敲击联动)**:
  - Web: Added `#muyuMallet` SVG with wooden handle and cushioned mallet head positioned beside the Muyu button; strikes down with mechanical spring recoil physics (`@keyframes malletStrike`) on manual tap and auto-tap.
  - Mobile: Added animated striker mallet in `ZenWoodenFish.tsx` driven by React Native `Animated.sequence` (spring compression, strike, and rebound).
- Expanded localization across all 6 locales (`en`, `zh-Hans`, `fr`, `es`, `th`, `ja`) in both `prototype/app/i18n.js` and `apps/mobile/src/i18n/translations.ts` ensuring 100% key parity and strict TypeScript `TranslationShape` adherence.
- Added comprehensive automated browser tests in `tests/browser/foobow.blessings.spec.mjs` and `tests/browser/foobow.deeds.spec.mjs` verifying Virtual Incense, Wooden Fish Striker Mallet, and Lotus Pond swimming koi release.
- Added `@media (prefers-reduced-motion: reduce)` accessibility overrides for all new animations (smoke ribbons, embers, mallet strike, koi orbit, and ripples).

## 2026-09-19 (Zen Prayer Wheel, Ambient Soundscape Mixer, Security Audit Resolution)

- Implemented **Interactive Zen Prayer Wheel (菩提转经轮 · 禅意流转)**:
  - Web: Mani Wheel cylinder SVG with lotus crown jewel, central axis spindle, Six-Syllable Mantra glyphs (Om Mani Padme Hum 唵嘛呢叭咪吽), weighted swinging pendulum cord and bead (`#wheelPendulum`), revolutions badge (`#wheelCount`), auto-spin button (`#wheelAutoBtn`), and calligraphy mantra strip. Powered by inertia physics, drag momentum, auto-spin toggle, full 360-degree revolution tracking, karma rewards (+1 karma per spin), and floating merit particles ("转经一匝 · 功德 +1").
  - Mobile: Built `ZenPrayerWheel.tsx` component with React Native `Animated`, `PanResponder` horizontal drag/swipe physics, swinging pendulum physics, continuous auto-spin loop, and floating calligraphy particles, integrated into `BlessingsView.tsx`.
  - Audio: Added Web Audio synthesized ratchet click (`playWheelClick`) and singing bowl harmonic chime (`playWheelChime`).
- Enhanced **Dynamic Soundscape Ambient Mixer (静心禅音 · 声景调音)**:
  - Added Temple Bell ("禅钟晨磐") to soundscape profiles across Web and Mobile.
  - Added ambient volume slider (`#soundscapeVolume`) with Buddhist gold thumb track wired to real-time `master.gain` scaling.
  - Added animated equalizer wave bars in mobile `CalmRitualCard.tsx`.
- Synchronized **Six-Language Localization Completeness**:
  - Full translations for `wheel.*`, `soundscape*`, `bell`, `soundscapeVolume` across `en`, `zh-Hans`, `fr`, `es`, `th`, `ja` in both `prototype/app/i18n.js` and `apps/mobile/src/i18n/translations.ts`.
- Resolved **Upstream Security Advisories Cleanly**:
  - Pinned non-breaking overrides in `apps/api/package.json` (`deepmerge-ts` ^8.0.2, `multer` ^2.4.0, `mysql2` ^3.24.4) and `apps/mobile/package.json` (`image-size` ^2.0.4, `js-yaml` ^4.3.2, `nanoid` ^3.3.19, `@xmldom/xmldom` ^0.9.12, `brace-expansion` ^5.0.12).
  - All security audit gates (`npm run test:security`) pass with 0 high/critical vulnerabilities.
- Regenerated and Verified **Playwright Visual Baselines**:
  - Updated visual snapshots for landing hero and map exploration screens; all 8 visual regression tests pass (`npm run test:visual`).
  - All 88 browser tests pass across mobile-chromium and desktop-chromium (`npm run test:browser`).

## 2026-09-19 (Gemini 3.6 Flash Live AI Blessing Integration with Strict Token Guards & Budget Protection)

- **Gemini API Integration with Zero Surprise Billing**:
  - Built zero-dependency ESM client in `apps/api/src/gemini.mjs` using Node's native `fetch`.
  - Configured model to `gemini-3.6-flash` with disabled thinking tokens (`thinkingConfig: { thinkingBudget: 0 }`), cutting token consumption by 95% down from ~185 to ~10–38 tokens per call.
  - Set `maxOutputTokens: 80` ceiling, temperature 0.7, and strict Buddhist spiritual guidance instructions (symbolic comfort only, no health/financial/fortune-telling claims).
  - Implemented 24-hour intelligent LRU cache (`key: ${category}:${recipient}:${message}:${locale}`) where duplicate prayer requests consume 0 tokens and cost $0.00.
  - Added sliding-window rate limiter (10 calls/min) and automatic graceful fallback to the zero-token CDN blessing pack (`content/blessing-pack.v1.json`) on quota limits, network errors, or absent keys.
- **Contract Runtime & NestJS Backend**:
  - Added `POST /api/v1/blessings/intentions` endpoint across both `apps/api/src/app.mjs` and NestJS `CommunityController` / `FoobowService`.
  - Added `BlessingIntentionCreateDto` with class-validator decorators and OpenAPI Swagger annotations.
  - Logs generations to `ai_generations` table with token metrics and cost accounting.
  - Added comprehensive integration test in `apps/api/tests/api.test.mjs` verifying live token accounting and 0-token cache interception.
- **Client & Mobile Integration**:
  - Web prototype (`prototype/app/app.js` & `styles.css`): Updated `blessingEngine.generate` to call `/api/v1/blessings/intentions` with local fallback, and added a gold `.token-badge` displaying real-time token count and cost in USD while preserving required ethics compliance copy.
  - Mobile app (`apps/mobile/src/services/apiClient.ts` & `BlessingsView.tsx`): Exported typed `generateBlessingIntention` helper and wired "Receive a blessing" with loading spinner and delicate zen token badge (`🌿 Gemini · X tok ($Y)` / `🌿 Gemini (cached · 0 tok)`).
- **Admin Console AI Guard Metrics**:
  - Added "AI Tokens & Budget Guard (Gemini 3.6 Flash)" stat cards to `/admin` dashboard (`prototype/admin/index.html`, `admin.data.js`, `admin.js`, `admin.css`) displaying calls today, tokens consumed, cost in USD, and 24h cache hit rate with explanations in Chinese and English.
- **Full Verification Gate**:
  - 100% clean test passes: Root test suite (35/35), API test suite (22/22 + TypeScript typecheck), Mobile TypeScript typecheck (0 errors), Browser Playwright suite (88/88), Visual regression suite (8/8), Shared catalog alignment, Environment contract, and Security audit.

## 2026-09-19 (OpenStreetMap Live Buddhist Cartography & Voluntary Ethical Offerings Architecture)

- **OpenStreetMap (OSM) Live Tile Integration with Buddhist Cartographic Styling**:
  - Web Prototype (`prototype/app/`):
    - Added geographic metadata to all 5 sanctuary spots in `data.js` (`lat`, `lng`, `zoom`, `coordinates`, `sanctuary`, `environment`).
    - Added `#openLiveMapBtn` trigger on `#screen-map` opening interactive modal `<dialog id="liveMapDialog">`.
    - Computed slippy tile coordinates `(tileX, tileY)` from `(lat, lng, zoom)` and rendered 3x3 tile grid from `tile.openstreetmap.org` with warm Buddhist sepia filter (`sepia(0.35) hue-rotate(15deg) contrast(0.92) brightness(0.98)`).
    - Included graceful offline/file:// SVG vector parchment tile fallback with lotus icon and coordinate grid when offline.
    - Added animated pulsing lotus sanctuary pin, zoom controls (`+` / `-`), spot details, and "Dedicate Ripple to this Sanctuary (+1)" action with activity history and action whispers.
    - Preserved legal OpenStreetMap contributors attribution per ODbL license.
  - Mobile App (`apps/mobile/`):
    - Added `latitude`, `longitude`, `coordinates`, `sanctuary`, and `environment` fields to `MapSpot` type in `types/index.ts` and `foobowService.ts`.
    - Upgraded `MapView.tsx` with animated glowing ripple aura underneath the active pin (`Animated.loop` pulsating aura), real coordinates badge (`📍 30.5539° N, 114.3644° E`), sanctuary title (`🪷 Lotus Lake Sanctuary`), and interactive "Dedicate Ripple Here (+1)" action with instant feedback.
    - Added OpenStreetMap-derived cartography attribution note.
- **Voluntary Ethical Offerings & Decoupled Checkout Flow**:
  - Web Prototype (`prototype/app/`):
    - Upgraded `#impactDialog` while preserving all required compliance copy ("Support a verified cause", "does not buy luck, virtue, or guaranteed karma").
    - Added tier selection ($1, $3, $9), payment method selector (Stripe Test, WeChat Pay, Alipay), optional dedication input, and Pure Giving decoupling badge (0 karma points awarded).
    - Added simulated checkout and Buddhist dedication receipt card modal (`#donationReceiptArea`) displaying receipt code `#FOB-2026-XXXX`, campaign name, amount, dedication text, and pure giving notice.
  - Mobile App (`apps/mobile/`):
    - Added "Ethical Support & Voluntary Offerings" panel in `ProfileView.tsx` with tier selector, multi-method payment selector (Stripe, WeChat Pay, Alipay), dedication input, and checkout action.
    - Connected with `createDonation` helper in `apiClient.ts` with idempotency key generation.
    - Added receipt certificate modal with Pure Giving confirmation.
- **Verification Gates**:
  - Master test gate `npm run test:all` 100% green across all gates: root unit (35/35), shared catalog, env contract, advisory watchlist, API tests (22/22 + TypeScript), mobile TypeScript (0 errors), browser Playwright (88/88), visual regression (8/8), and security audit (0 high/critical vulnerabilities).

## 2026-09-19 (Mobile Native App Store Packaging & EAS Readiness)

- **Mobile Configuration & App Store Packaging**:
  - Configured `apps/mobile/app.json` with iOS bundle identifier `com.foobow.app`, Android package `com.foobow.app`, URL scheme `foobow`, splash screen configuration with `splash-icon.png`, and warm Buddhist sand palette `#FBF9F5`.
  - Added `apps/mobile/eas.json` configuring development, preview (standalone APK for direct Android installation), and production build profiles for Expo Application Services (EAS).
  - Authored comprehensive `docs/store-listing.md` with complete bilingual (EN / ZH-Hans) metadata, subtitles, promotional copy, 100-character keyword lists, content ratings, Apple Privacy nutrition label declarations, and Google Play Data Safety mapping.
  - Re-verified all test gates: mobile TypeScript typecheck (0 errors), shared catalog contract, environment contract, advisory watchlist, and dependency security audit (0 high/critical vulnerabilities).

## Working Principles

- Use ODD to keep development tied to product objects and user-visible value.
- Prefer reusable patterns from proven products before inventing custom behavior.
- Keep docs updated with each meaningful project change.
- Always provide what has been done (progress) and the plan for next steps in every response.
- Maintain automated checks for docs, prototype smoke behavior, and PA readiness.
- Treat virtual karma as symbolic comfort; keep verified donations transparent and separate.

