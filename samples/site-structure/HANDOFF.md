# Handoff: moving the site structure into the app

Approved by the owner on 22 December 2026. This is the standard for every menu, sub-menu and page on the Foobow website. Tracker: issue #150.

The sample is a working reference, not a replacement app. Copy its structure and look into `prototype/`. Keep the app's own data, sign-in and tests.

## What is fixed and what is free

| Fixed: ask the owner before changing | Free: fill it in |
| --- | --- |
| The five destinations and their order | Text, pictures and games inside a page |
| The groups under each destination, and which group a page sits in | New pages in an existing group |
| Sub-menu beside or above the page; one strip on a phone, destinations at the bottom | The layout inside a new kind of page |
| 目录 lists everything | |
| Visitors never see an unfinished page | |
| Ink, cream and a thread of gold. The red dot means "you are here". No green buttons or menus | |

## The one idea

`src/site.mjs` is the whole site as one list. The menus, 目录, addresses, page titles and back links are all built from it. Do not write a menu by hand anywhere else.

To open a page to visitors, change its `status` from `waiting` to `ready` and give it a `kind`. Each waiting page has a `brief` saying what goes there. See them all at `?plan`.

## Moving it in

One draft pull request per step. Show the owner pictures after each.

1. **The frame.** Bring in `site.mjs`, `route.mjs`, `words.mjs` and the header, sub-menu, phone bar and 目录. `prototype/destinations.js` should read its five names from the list. The existing screens stay inside the new frame.
2. **Map.** Keep the app's real map and its place records. Use the painted map while it loads and when it cannot.
3. **Wishes**, then **Community**, then **Profile**.
4. **Remove old screens** only after the owner has decided where their features go (see "Not placed yet").

| Page here | What the app has now |
| --- | --- |
| Home | `screen-today` and the landing page at `/` |
| Map: `lake`, `hill`, `temple` | The same three ids in `app/water-map.js` |
| Map → East Lake → koi | `samples/koi-release` replaces the older fish visit |
| Wishes: 祈福 to 占卜 | The eight topics in `app/wishes.js`. The sample keeps their numbers as `topic` |
| Wishes → 心意卡 | `app/postcard.mjs` |
| Wishes → 片刻安静 | Quiet Moments: `muyu`, `incense`, `breathe`, `wheel`, `lantern` in the app, and the gratitude stream for 溪石 |
| Community → 善意故事 | `app/stories.js` |
| Profile → 我的足迹 | `app/keepsakes.js` |
| Profile → 声音与显示 | The preferences panel and `appearance.js` |
| Profile → 隐私设置 | The privacy panel |

## Not placed yet: do not delete

The app has features this structure gives no place. Keep them reachable at their present addresses, list them for the owner, and wait for a decision on each.

- The other 17 good deeds in `app/data.js`. Only `release-fish` and `plant-tree` have a place.
- The village view of the map, the Kindness Garden, the walk through the senses and the evening lanterns
- Chants, soundscapes and the sleep wind-down
- The karma journal, activity history, saved wishes, badges and merit progress
- Account and sync, and support for a verified cause
- The community wall
- The pages under `/sanctuary` and `/play`

## Storage: match the app exactly

| Key | Rule |
| --- | --- |
| `foobow.locale.v1` | The language, as plain text. Both samples use it |
| `foobow.visits.v1` | Newest first. Each visit has exactly `place`, `activity`, `fish`, `version`, `date` |
| `foobow.appearance.v1` | The app's appearance choices. Keep this one. The sample's `foobow.site.v1` is only a stand-in |

**Before the second game saves a visit:** `read()` in `app/keepsakes.js` accepts only koi visits and refuses the whole album if any row differs. Teach it the new kind of visit first, with a test, or visitors lose sight of the visits they already have.

Never save or put in an address: a wish, any typed text, a location or an account detail.

## Addresses

Keep every address that works today. `route.mjs` already accepts `view=water`, `rituals`, `deeds`, `blessings`, `deed=release-fish`, `deed=plant-tree` and `layout=list`. It sends unknown deeds to the map, so extend it before using it for the other 17.

A game receives `?lang=` and `?from=`, and returns to `from`. Accept only an address on this site, as the koi sample does.

## Checks

```
node --test samples/site-structure/tests/*.test.mjs
node samples/site-structure/tests/walk.browser.mjs
```

Copy both into the app's tests as each step lands, and keep `tests/browser/foobow.shell.spec.mjs` passing. The walk covers mouse, keyboard, Back and Forward, private wishes, the koi visit and return, blocked storage, and every page in six languages at six sizes.

Also check by hand: a real phone, Safari and Firefox. Nobody has done that yet.
