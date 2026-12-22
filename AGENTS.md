# Foobow Agent Operating Rules

This repo is managed by a three-agent coding team: Codex, Claude Code, and Gemini.

## Orchestration Rule

Codex is the default orchestrator, reviewer, and integration owner. Codex must not consume the whole work budget when other approved coding agents are available. Before assigning or starting meaningful work, check `USAGE_DASHBOARD.md`, `docs/task-board.md`, and the current git state.

## Usage Rotation

- Do not assign new heavy implementation, research, or documentation work to an agent at or above 80% load.
- When Codex is at or above 80%, Codex should focus on orchestration, task decomposition, diff review, test verification, and final acceptance.
- Assign architecture, product review, and documentation planning to Claude Code when it is below 60% and its CLI returns a short health-check prompt.
- Assign implementation alternatives, high-volume refactors, fixture expansion, and exploratory QA ideas to Gemini when it is below 70% and its CLI returns a short health-check prompt.
- If Claude Code or Gemini times out, hits a quota/429, or cannot run because of sandbox/auth issues, record that in `USAGE_DASHBOARD.md` and do not put blocking-path work on that agent until a health check succeeds.
- Never send secrets, `.env.local` values, API keys, tokens, private customer data, or payment data to external AI tools.

## Coordination Loop

1. Audit current state: `USAGE_DASHBOARD.md`, `docs/task-board.md`, `git status --short`, and latest test/CI state when available.
2. Pick the next unblocked task from `docs/task-board.md`.
3. Split the task into agent-sized assignments with clear acceptance criteria.
4. Route the assignment away from agents above the usage threshold.
5. Validate all external-agent output locally before integration.
6. Run the smallest relevant test gate first, then the broader gate when the change affects shared product behavior.
7. Update the dashboard and task board only when they change materially.

## Current Blockers

The next production sprint depends on provider inputs or local environment changes:

- Supabase organization, region, project password, and database URL.
- Clerk application keys and redirect settings.
- Map provider decision. Default MVP path is OpenStreetMap-derived tiles with MapLibre/Leaflet; Mapbox is optional later if paid/premium styling is approved.
- Optional Stripe donation mode details.
- Default local Node upgrade to `20.19.4+`, or consistently using the bundled Node 24 runtime for Prisma.

## Immersive Game Standard

The owner approved `samples/koi-release` on 22 December 2026 as the quality standard for every Foobow game. These rules apply to any agent that designs, builds or reviews a game.

1. Before writing code, play the sample and read `samples/koi-release/HANDOFF.md`. Start each game with the prompt in `samples/PROMPT.md`.
2. Build one game per pull request and keep it in draft. Show the owner finished-quality pictures and a playable preview, never plain-shape drafts. Do not start the next game or release this one until the owner approves it.
3. Reuse the sample's quality levels, shader loading, culling, light and water. Copy them into the game; leave the sample itself unchanged.
4. The visitor's gesture must cause a visible effect in the scene, and every state waits for the visitor. No scores, timers, streaks, reward popups or claims of merit.
5. Interface colours are ink, cream and a thread of gold. Red is only for the koi and the seal. No green buttons or menus.
6. Meet the budgets on integrated graphics, measured with the sample's `speed` scenario: 95% of frames under 20 ms at 1440 x 900, first download under 8 MiB. Report real numbers, including misses.
7. Pass by mouse, touch and keyboard, with reduced motion, with still pictures, after a lost graphics context, in six languages, and at 1440, 1280, 820 and 390 pixels wide.
8. This repository is public. Never commit files from the private design pack, reference videos, or any art, model or music without recorded rights. New dependencies need the owner's approval.
9. Do not change the site's navigation or menus in a game pull request, except to open the game's own entry.

## Site Structure Standard

The owner approved `samples/site-structure` on 22 December 2026 as the standard for every menu, sub-menu and page on the website. These rules apply to any agent that changes navigation or adds a page.

1. Read `samples/site-structure/HANDOFF.md` before changing navigation or adding a page. Start with the prompt in `samples/PROMPT-structure.md`.
2. The five destinations, their order and their groups are fixed. Ask the owner before moving, renaming or removing any of them. New pages go into an existing group.
3. The whole site is one list. Menus, the contents page, addresses and back links are built from it. Do not write a menu by hand.
4. Visitors never see an unfinished page. Unfinished pages stay `waiting` and appear only in the plan view.
5. Do not delete or hide an existing feature because the menus have no place for it. List it and ask the owner.
6. Existing addresses keep working. Never put a wish, typed text, a location or an account detail in an address or in storage.
7. Every page passes in six languages, by mouse, touch and keyboard, day and night, from 360 to 1440 pixels wide.
