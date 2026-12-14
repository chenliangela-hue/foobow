# Tactile Moments: Foobow web pilot

Track the [Tactile Moments sprint #112](https://github.com/chenliangela-hue/foobow/issues/112). This sprint reuses the Foobow web shell. It doesn't replace the three Quiet Worlds puzzles, the existing East Lake journey, or the prior #110 release work.

| Step | Review target |
| --- | --- |
| Virtual koi pilot, [#10](https://github.com/chenliangela-hue/foobow/issues/10) | Open the pond ready to play. Tap the water or use a keyboard-friendly button to release a virtual koi. The scene responds immediately and the next fish joins the same school. This is only the small, no-reward pilot; the larger East Lake journey and stamp requirements stay open. |
| Wind Chime Workshop, [#115](https://github.com/chenliangela-hue/foobow/issues/115) | Position three paper sails. The shape and notch make each match visible before the chimes sway. Rearrange or leave whenever you like. |
| Discovery, [#114](https://github.com/chenliangela-hue/foobow/issues/114) | Follow Browse games to the Tactile Moments section; each illustrated card links directly to its scene. Back restores focus to that card. Existing puzzle cards, paths, and Next order remain unchanged. |
| QA, [#113](https://github.com/chenliangela-hue/foobow/issues/113) | Run the existing sanctuary suite with the new tests. Inspect touch, keyboard, phone/desktop layout, language changes, reduced motion, replay, and return behavior. |

The [Firewood reference](https://screen.toys/firewood/) inspired the immediate, physical before-and-after loop only. The Foobow scenes and illustrations are original to the project. These games are silent and session-only. They do not create deeds, ranks, Seeds, karma or account records, do not release real animals, and add no network or rendering dependency.

## Local review

Run `npm run serve`. Open `/app/?view=rituals#tactile-moments` for the gallery, `/play/tactile/koi/` for Koi Pond, or `/play/tactile/chime/` for Wind Chime Workshop. All player controls and scene text are available in the app's six web locales; `?lang=zh-Hans` is one direct-link example.

Run `npm run test:browser:sanctuary` for the existing Quiet Worlds and Tactile Moments suite. Local Chromium and device emulation do not replace human translation checks, physical-device review or preview validation. Ship only after reviewing the exact candidate. Revert the isolated web changes to withdraw both scenes; no data migration is involved.
