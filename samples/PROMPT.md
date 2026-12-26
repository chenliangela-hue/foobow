# Prompt for building the next game

Move the site structure in first, with [PROMPT-structure.md](PROMPT-structure.md). Games open from its menus.

Then copy the block below into ChatGPT (Codex). Replace the two values in angle brackets from the table. Use a new conversation and one pull request per game. High reasoning effort is enough; the maximum setting can use up a whole usage window on one step.

**Game 1 is different.** Its look is finished and approved. Skip steps 2 and 3: copy the sample into the app, connect it and test it. Do not redraw it.

```text
Build the Foobow game: <GAME>. Tracker issue: <ISSUE>.

Read these first, in this order:
1. AGENTS.md, section "Immersive Game Standard"
2. samples/koi-release/HANDOFF.md
3. samples/koi-release/README.md and all pictures in samples/koi-release/review
4. The row for this game in samples/PROMPT.md

Then run `node samples/koi-release/tools/serve.mjs 4184` and play the sample from start to finish. The owner approved it as the standard. Your game must look and feel as if the same person made it.

Work in this order and stop at each STOP:
1. Write a half-page brief: the place, the one gesture, the one visible effect, the camera moves, the ending. Name which sample files you will reuse, adapt or write new. List anything that needs the owner's approval (art, sound, models, dependencies). STOP and show me.
2. Write the rules and their tests with no graphics. Plan the camera with plain shapes for your own use, and do not show me those pictures. Then finish ONE moment completely, the one where the gesture has its effect: real materials, light, air and colour. Put it beside the sample's best picture at 1440x900 and 390x844. STOP and show me.
3. Bring every other moment up to that same finish.
4. Measure on integrated graphics before polishing. Fix speed before adding detail.
5. Put your pictures beside the sample's pictures. List five specific ways yours looks weaker, fix them, and repeat until you cannot find a clear one.
6. Run every check in HANDOFF.md. Open a draft pull request with the pictures, the preview link, the measured numbers and what is still weak. STOP and wait for my approval.

Rules:
- Work on a new branch. Leave samples/koi-release unchanged. Do not touch navigation or menus, except to change this game's own entry from `waiting` to `ready`.
- One game only. Never show me flat shapes, plain colours or placeholder art, not even as a draft.
- Say plainly what you did not test.
```

## Suggested order

Each row reuses more of the sample than the one after it. The owner can reorder this list.

| # | Game | Place in the menu | The one gesture and its effect | Reuse | Issue |
| --- | --- | --- | --- | --- | --- |
| 1 | 东湖放鲤, brought into the app | Map → East Lake | Already built. Connect it to the map, language, album and shared player, and close the known gaps | Everything | #145, #152 |
| 2 | 观荷 Morning lotus | Map → East Lake | Touch a petal. A dewdrop rolls down it and falls, and its ring moves the reflections | Water, lotus, light, air | #155 |
| 3 | 一盏心灯 Wish lamp | Wishes | Bring a flame to the wick. The light grows across the room and settles on the water outside | Light, air, water through the window | open one |
| 4 | 磨山植树 Plant a tree | Map → Mo Hill | Pour water. The soil darkens and one leaf opens. The next visit finds it a little taller | Light, air, leaf shading | #136 |
| 5 | 禅堂静坐 Temple cushion | Map → temple | Choose a cushion. Smoke and light move with a slow breath. One visitor only for now | Light, air | #137 |

After these, bring the existing quiet rituals (wooden fish, incense, prayer wheel, breathing, pebble garden, sky lantern) up to the same standard, one at a time.
