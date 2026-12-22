# Good Deeds: interactive scene refresh

Tracking: #117 (design and implementation), #118 (verification). This refresh changes the web Good Deeds route in place. It does not modify the Games tab, Quiet Worlds, the native mobile app, or the separate Tactile Moments pilot.

## Experience

- The current deed has a visible title, an illustration that is also the playable surface, a concise instruction, and one accessible action. Move from a short scene to the existing catalog without another dialog or sign-in.
- A meaningful input immediately changes the scene and leaves evidence of what happened. A fish remains in the pond; a bird approaches scattered feed; the shelter bed accumulates a blanket and cushion; a dog leaves pawprints along the woodland trail.
- Mouse and touch can interact directly. The scene's native button offers the same progression without requiring a pointed gesture. Reset is local to the scene. Reduced-motion users get the same outcomes without movement being required to interpret them.
- Non-playable deed ideas remain in the catalog. They are identified as ideas and do not borrow the koi scene or a generic play affordance.
- Scenes are virtual. Play, completion, and reset do not send a message, claim a real-world deed, change the ledger, or grant points. Explicit recording continues through the app's existing recording path. The optional Calm Ritual and existing Map actions stay independent.
- Only virtual user-facing content uses illustrations. No Screen Toys assets, code, scoring, or imitation of its firewood mechanic is included.

## Playable entries

| Catalog entry | Direct action | On-screen result |
| --- | --- | --- |
| Compassionate Fish Release | Release digital koi into the illustrated pond | Ripples at the release area and illustrated koi remain in the pond |
| Feed the winter birds | Scatter virtual seed | A bird approaches the seed and leaves tracks in the snow |
| Shelter day | Place bedding and settle a shelter dog | The blanket and cushion remain; the dog curls up |
| Walk a neighbour's dog | Tap the marked points on the illustrated trail | The dog moves and the previous stretch keeps its pawprints |
| Coastline cleanup | Pick up visible litter | Objects disappear from the coast |
| Anonymous blessing | Release symbolic lanterns | Lanterns move along the water; no person is contacted |
| Help an elder cross | Guide the illustrated walk | Progress is visible on the crossing |

## Engineering

- Route: `/app/?view=deeds`.
- Catalog retains the original deed IDs, category membership, and map integration. Localize labels, search, and game instructions in en, zh-Hans, fr, es, th, and ja.
- The scene controller owns native actions, pointer events, state announcements, progress, reset, and cleanup. Individual scenes own art and scene-local state. No new dependencies or external services.
- Add a new scene by implementing a scene module, mapping its exact deed ID in the scene controller, and testing its primary input, outcome, keyboard equivalent, and reset. Do not infer a game from a deed's category.

## Review

Open Animals, then winter birds. Try it with touch or mouse, then use the action button with a keyboard. Compare it with the fish, shelter, and dog entries. Check that filtering, searching, and choosing another deed restore the right scene. Confirm that a real user gesture is not silently counted as a recorded deed. Review at desktop width and on a narrow phone at enlarged text. Run `npm run test:browser:deeds` with a configured local Playwright browser.

