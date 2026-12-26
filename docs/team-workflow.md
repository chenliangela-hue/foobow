# How Claude Code and Codex build Foobow together

Written on 22 December 2026 at the owner's request. `AGENTS.md` points here.

## Who does what

| | Does | Does not |
| --- | --- | --- |
| **Owner** | Approves the look of each game, where things sit in the menus, and every release | Review drafts, code or test logs |
| **Claude Code** | Plans. Writes the checks before the work starts. Makes the first finished moment of each new scene. Runs every browser, picture and speed check. Reviews every change | Accept a result because the report says it passed |
| **Codex** | Builds what has a clear right answer: connecting, data, words in six languages, rules and unit tests, moving old screens, the API | Judge its own pictures, change the approved look, choose menus, release |

The line between the two is one question: **can a check decide whether it is right?** If yes, Codex builds it. If it needs an eye, Claude makes one finished example first, and Codex follows it.

If Claude Code is unavailable, Codex may coordinate by the same rules, except that pictures wait for the owner.

## The loop for every task

1. **Contract.** Claude writes the brief and the checks, and runs the checks to see them fail for the right reason.
2. **Build.** Codex works in a new session, in its own worktree, only on the files the brief names.
3. **Verify.** Claude reads the diff, then runs the unit tests, the browser flow, the picture comparison and the speed check. All of them, every time.
4. **Repair.** One follow-up to Codex with the exact failure. If that fails too, Claude finishes the task. No third round.
5. **Show.** The owner sees finished pictures and a preview, with what was not tested.
6. **Release** only after the owner says yes. Then check the live site.

One writer per worktree at any time. Two Codex tasks run together only if they share no file.

## The brief

Under one page: the goal, what is already decided, the files Codex may touch, tests to write first, the command that proves it, what is out of scope, and the report format. Always include: no secrets or `.env` files, no git writes, no new dependency, no changes in `samples/`.

Codex runs without a browser. Nobody is present to approve one in a command-line run, and Claude checks the pictures anyway.

## Budget

Measured from eight sessions between 20 and 22 December 2026:

- One full 5-hour Codex window uses about 15% of the weekly limit, so a week holds six to seven windows.
- One step at the maximum effort setting, in a very long conversation, used a whole window in 20 minutes.
- Four earlier tasks on `gpt-6.1-sol`, in another project, averaged 34% of a window each.

So: a new session for every task, high effort, never maximum. Start nothing new above 70% of a window unless it is small, and nothing at all above 90%. Check before every task with the quota script, and record the cost after.

## Memory and storage

| Where | Limit |
| --- | --- |
| A task's reading | Only the files its brief names. A new session starts with `AGENTS.md`, not with old records |
| A conversation | One task. Never return to a very long one: each turn pays for its history |
| A game in the browser | First download under 8 MiB. Graphics memory no higher than the koi release. Measured in Chromium at 1440 x 900: about 350 MB at the lowest quality (level 4), 430 MB at level 1, and 650 MB at the highest (level 0), which only strong graphics cards with sharp screens start at. At 390 x 844: 290 MB at level 4, 410 MB at level 1. Six visits in a row use no more than one, and most of it is free ten seconds after leaving |
| The visitor's device | Settings and saved visits only. One record per visit, under 200 bytes. No pictures, no typed text |
| Test pictures and results | In a temporary folder, removed after the review |
| Working copies | Removed once their pull request is merged |

## Queue

Live since 25 December 2026 ([#158](https://github.com/chenliangela-hue/foobow/pull/158)): the site frame, the new front page, map, wishes, stories and profile pages, and ten visits: koi, morning lotus, maple, temple cushion, wooden fish, incense, breathing, stream pebbles, prayer wheel and sky lantern. Badges and merit points are gone from sight. The owner tested the release on a phone. How each visit is built is in [east-lake-v3.md](east-lake-v3.md).

Each row starts only when the owner asks for it.

| # | Task | Builds | Checks that decide it | Issue |
| --- | --- | --- | --- | --- |
| 1 | Move the other good deeds to their places on the map, with Tanhualin as a new place (tables in `samples/site-structure/HANDOFF.md`) | Claude makes the place's first finished picture, Codex connects the deeds | Every deed opens from the map and from its old address. Saved data unchanged | #150, #155 |
| 2 | The entries still marked `waiting` in `prototype/app/frame/site.mjs`, one at a time | Same split as a visit | The owner approves the look first. The sample's walk, run on the app | #150 |

A new visit follows the same steps as the ten that are live: Claude makes the finished look, the owner approves the pictures, then it is connected with its rules, six languages, album row and tests.

## Waiting for the owner

- A place for the village map view, support for a verified cause, the community wall, and the `/sanctuary` and `/play` pages. They stay at their present addresses until then.
- Music rights (#147). Until then the visits play only sounds made in the browser.
- Somebody who practises Tibetan Buddhism to look at the prayer wheel.
