# Foobow site structure · 网站结构基线

**Approved by the owner on 22 December 2026 as the standard for every menu and page. Not part of the live site yet.**

To move it into the app, read [HANDOFF.md](HANDOFF.md). The prompt for ChatGPT is in [PROMPT-structure.md](../PROMPT-structure.md).

A working frame for the whole website: the five destinations, their sub-menus, a contents page and a template for each kind of page. Content and games go into places that already exist.

## Try it

```
node samples/site-structure/tools/serve.mjs 4185
```

| Open | To see |
| --- | --- |
| <http://127.0.0.1:4185/> | The site as a visitor sees it |
| <http://127.0.0.1:4185/site-structure/?plan> | The plan: every page kept for later, marked with a dashed circle |

Pictures: [home](review/1-home.webp) · [map](review/2-map.webp) · [wishes](review/3-wishes.webp) · [contents](review/4-contents.webp) · [night](review/5-night.webp) · [phone](review/6-phone.webp)

## The menus

| Destination | Sub-menu, open now | Kept for later |
| --- | --- | --- |
| 首页 Home | None. One invitation and the open landscape | |
| 善行地图 Map | 全部, 水域, 山林, 寺院. Map or list. 东湖 → the approved koi visit | 观荷, 听水, 种一棵树, 静坐 |
| 心愿 Wishes | 心意: 祈福, 求一份善意. 静思: 今日黄历, 求灵签, 周公解梦, 求八字, 宝宝起名, 占卜 | 心意卡. 片刻安静: 木鱼, 一炷香, 一呼一吸, 溪石, 转经轮, 天灯 |
| 同行 Community | 善意故事 | 送个祝福, 一起做, 参与榜 |
| 我的 Profile | 此设备: 我的足迹, 声音与显示, 隐私设置 | 我的账号: 种子与装扮, 我的发布 |

Rules behind it:

- Every menu item opens something useful. Nothing depends on hovering.
- Visitors never see an unfinished page. An empty group, or a sub-menu with one entry, stays hidden.
- On a computer the sub-menu sits beside or above the page. On a phone it becomes one strip, with the five destinations at the bottom.
- 目录 lists everything in one place, so the site can grow to many games without crowding the menu.
- The red dot always means "you are here".

## Decided with the approval

1. **片刻安静 (Quiet moments)**, the wooden fish, incense, breathing and other rituals, lives under 心愿.
2. **The painted map** stands in for the live map, and stays as the picture shown when the live map cannot load.
3. **Buttons are dark ink with a gold line**, matching the koi sample. They replace the green in the older frames.

## Adding a page or a game

1. In `src/site.mjs`, change the page's `status` from `waiting` to `ready` and give it a `kind`. For a game, use `kind: 'game'` and add its folder to `GAMES`.
2. Put its name in all six languages in `src/words.mjs`.
3. If it needs a new kind of page, add one template to `src/pages.mjs` and its name to `src/kinds.mjs`.
4. After changing any words, run `tools/fonts.py`. The fonts hold only the characters in use. The script needs Python with `fonttools` and `brotli`, and the `@fontsource` packages in a folder outside this repository. They are tools, not dependencies of the site.
5. Run the checks. Menus, sub-menus, 目录, addresses and back links update by themselves.

A game receives `?lang=` and `?from=`, returns to `from`, and saves a kept visit in `foobow.visits.v1`, as the koi sample does.

## Files

| File | Role |
| --- | --- |
| `src/site.mjs` | The whole site as one list |
| `src/route.mjs` | Addresses, including the ones the app already uses |
| `src/words.mjs`, `src/content.mjs` | Names and words; stories and reflections reused from the app |
| `src/pages.mjs`, `src/map-art.mjs` | Page templates; the painted map |
| `src/main.mjs`, `src/keep.mjs` | The frame; what is stored on the device |
| `src/site.css`, `src/pages.css` | Colours, menus and night; each kind of page |

## Checks

```
node --test samples/site-structure/tests/*.test.mjs
node samples/site-structure/tests/walk.browser.mjs
```

The walk opens every page in six languages at six sizes. It fails if anything overflows, is covered, or is too small to tap.

## Not done

- Tested in Chromium only. No real phones, Safari or Firefox yet.
- The live map, sign-in, posting and music are not connected.
- Thai, Japanese, French and Spanish wording has not been checked by native speakers.
- Night is the day painting recoloured. The approved design asks for separate night paintings.

## Sources

Keyboard and menu behaviour follow the W3C [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/). Keeping the sub-menu always visible follows [GOV.UK Frontend](https://github.com/alphagov/govuk-frontend). No code was copied and no package was added. Paintings are from the public Foobow repository. Fonts: Noto Serif and Cormorant, SIL Open Font License.
