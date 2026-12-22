# Prompt for the site structure

Do this before game 1 in [PROMPT.md](PROMPT.md), because games open from these menus. Copy the block into ChatGPT (Codex). Use it again for each step.

```text
Move the approved Foobow site structure into the app. Tracker issue: #150. Do step <STEP> of samples/site-structure/HANDOFF.md, and only that step.

Read these first, in this order:
1. AGENTS.md, section "Site Structure Standard"
2. samples/site-structure/HANDOFF.md
3. samples/site-structure/README.md and all pictures in samples/site-structure/review

Then run `node samples/site-structure/tools/serve.mjs 4185`. Open every menu and sub-menu on a wide screen and at 390 pixels, then open the plan view at /site-structure/?plan. The owner approved this as the standard.

Work in this order and stop at each STOP:
1. List the app files you will change, every address that must keep working, and any existing feature this step would move or hide. STOP and show me.
2. Write the tests first. Then make the change in small commits.
3. Put your pictures beside the sample's at 1440x900 and 390x844, day and night. List what looks weaker, and fix it.
4. Run every check in HANDOFF.md and the app's own tests. Open a draft pull request with the pictures, the preview link and what is still weak. STOP and wait for my approval.

Rules:
- Leave everything in samples/ unchanged.
- Do not delete an existing feature. If it has no place in the menus, list it and ask me.
- Do not add a dependency.
- Say plainly what you did not test.
```

To fill a waiting page that is not a game, use the same prompt and replace the first line with: `Fill the waiting page <PAGE> from samples/site-structure/src/site.mjs. Its brief is in that file.`

For a game, use [PROMPT.md](PROMPT.md).
