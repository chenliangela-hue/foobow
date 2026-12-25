# Foobow 福报 · Product requirements

The [approved PRD v3 visit](east-lake-v3.md) narrows the first desktop milestone to one Kohaku at East Lake, a device-only memory and an independent portrait greeting. It takes precedence over the older recording and community plans below.

## Product decision

A person opens Foobow after a hard day and hears silence. They can put on music, find a quiet place on a map, do something kind, pause with a question or leave someone a blessing. They can leave feeling a little lighter without creating an account or earning anything.

This reset supersedes earlier MVP priorities, the games gallery, and plans that put scores, donations, check-ins or rankings on the critical path. Preserve existing journals, locale choices, history, accessibility settings and old links. The [delivery board](https://github.com/users/chenliangela-hue/projects/2) records what has actually shipped.

**First audience.** People looking for a private pause, including visitors in mainland China and people who want to offer or receive kindness. Design the desktop web app first in Simplified Chinese and English. Preserve existing translations and language switching. Maintain narrow-screen usability now. Defer native work and dedicated mobile art direction until desktop acceptance.

## A visit

1. Arrive at a quiet, contemporary Chinese landscape. One prominent invitation, 探索善行地图, leads to the real map. Sound starts only on request. The visitor can also pause here, open a reflection or go straight to their history.
2. Select a marked place or the equivalent keyboard-accessible list item. Show the name, place type, available action and an honest preview. The same place stays selected on return. Mark unavailable experiences as such.
3. At a lake or river, meet a particular fish. Guide it away, then look out through its eyes beneath the surface. Let the visitor linger or leave at any time. Show the selected place and species, and distinguish an artistic reconstruction from live footage.
4. Ask once whether to record a symbolic deed. Anyone can skip, replay, return or write privately. No real animal release, verified impact, payment, post or ranking follows from play.

Success means a newcomer can find the map in one action, explain what a marker offers, finish a visit without help and exit without sharing. Ask in voluntary usability sessions whether they felt calmer and in control. Avoid optimizing for session length, streaks or volume of deeds.

## Information architecture

Working names can change without changing links or stored keys. Keep five top-level destinations and a persistent, optional music control. Expose submenus through labeled links or local navigation usable by touch and keyboard.

| Destination | Visitor intent | Contents |
| --- | --- | --- |
| 首页 · Home | Take a breath | Landscape, daily suggestion, quiet music, private mood check-in |
| 善行地图 · Map | Do something kind somewhere | Water, mountain, temple, accessible place list, all deeds |
| 心愿 · Wishes | Offer a blessing or reflect | 祈福, request kindness, calendar, traditions, personal reflection |
| 同行 · Community | Find company | Blessing wall and supportive responses today, optional posts later |
| 我的 · Profile | Revisit a moment | Activity status, history, private journal, accessibility, language and privacy |

## Place and activity contract

One place record owns a stable ID, bilingual name, public coordinate with declared datum, kind, activity, availability, scene and provenance. A marker and its list alternative open the same action. Visible map tiles, location permissions and accounts must never be prerequisites for a curated visit. Use no device location by default. No storing or publishing custom points. Do not infer religion or home region from language.

- **Mainland China** — plan for Baidu Maps JSAPI 4.0 under an approved, origin-restricted browser key with no new spending. Verify quota and authorization, coordinate alignment, attribution, local network availability and failure recovery before enabling it. Allow explicit region selection. A map failure leaves a working place list and a clear explanation.
- **Elsewhere** — keep the existing geographic map with visible attribution. Request only visible tiles, honor caching and limit public tile use to permitted traffic. Show the illustrated collection as a separate browsing option. Avoid treating rendered tile colors as authoritative geography.
- **Water** — freshwater koi first. Distinguish river current, still lake and sea. Name a marine species for salt water. A custom point inherits the chosen setting until there is verified habitat data. No advice to release real animals. The first-person view must move through depth, respond to the visitor, support pause and exit, and preserve the release state. Reduced motion, no WebGL or context loss must leave a usable alternative.
- **Mountain** — select a planting site, loosen soil, plant and water a virtual sapling. Return to the same grove. No real planting claim.
- **Temple** — preview a respectful, clearly labeled representative interior. Later choose a vacant cushion, sit in silence or with optional bells, leave and release the seat. Until shared occupancy exists, solo practice is explicitly private. Never simulate other visitors.

Future shared cushions need authenticated or scoped anonymous sessions, server time, one atomic lease per seat, short expiry, renewal while present and release on exit. Handle concurrent claims, stale clients and disconnects. Show occupancy only. Test two competing browsers, timeout recovery and unauthorized release before labeling a room shared. No such database change is part of the first milestone.

## Wishes and traditions

Offer secular reflection first and label traditions individually. Nothing here predicts an outcome, diagnoses a person, decides a life choice or guarantees luck. No paywalls around anxiety. A visitor can ask for kindness quietly or write a blessing for someone else. Never silently publish either.

| Group | Direction |
| --- | --- |
| 祈福 · Blessings | Offer a wish, light a symbolic lamp, gratitude or remembrance. Keep drafts private. |
| 今日黄历 · Calendar | Calendar and seasonal reflection. Identify time zone, date source and convention before offering traditional almanac calculations. |
| 求灵签、占卜 · Lots and symbols | A voluntarily drawn prompt, context and a question to ponder. No certain answer. |
| 求八字、周公解梦、宝宝起名 · Life and family | Explain conventions, dream imagery and name meanings. Minimize personal inputs. No child profiles or judgments about destiny. |
| Optional traditions | Explore a Taoist-inspired quiet sitting, Buddhist loving-kindness, or a Catholic evening Examen with specific attribution and cultural review. Include a secular path. Limit the collection to these agreed traditions and Chinese folk practices. |

Personal questions, birth information, dream text and names stay in session memory and clear on exit. No analytics payloads, server requests, URLs, public feeds or automatic journal entries containing these inputs. Provide a clear reset. A future decision to retain any of them requires separate approval.

## Community and personal history

Keep browsing separate from posting. Later, design an image-led editorial feed with private drafts, deliberate publication, preview, audience controls, reporting, blocking, removal and moderation. Rankings are deferred. If revisited, require explicit participation, tamper-resistant server events, no sensitive location or belief disclosure and a complete opt-out. Reuse existing ranking planning. Never label a person morally better.

Profile distinguishes local and synced data, recorded and unrecorded visits, and symbolic and verified outcomes. Preserve existing saved entries. Do not invent counts, imply anonymous actions sync, or change existing account authorization. Donation, advertising, sponsorship, wallet, monetization and new rankings are out of this redesign.

## Delivery and acceptance

| Order | Increment | Evidence required |
| --- | --- | --- |
| 0 | PRD and visual prototypes | Desktop arrival, real-map layout and underwater concept with navigation, controls and art direction |
| 1 | Home and five destinations | One action to map, localized routes, music by choice, visible focus, useful back paths, private reflection |
| 2 | Place-driven map | Real geographic markers and list agree for water, mountain and temple. A failed provider leaves the list. Mainland activation has a separate release gate. |
| 3 | Complete one water visit | Interact, release, enter a steerable fish perspective, pause, return, optionally record once. Verify on desktop and narrow web, keyboard, reduced motion and loss of graphics. |
| 4 | Acceptance | Review screenshots at 1440, tablet and 390 widths, zoom and text wrapping. Run regression, API, data and visual checks, preview and live review. Record gaps and rollback on the board. |
| Later | Planting, shared meditation, expanded traditions, community, mobile refinement | Separate issues. Each feature earns its own interaction, accessibility, evidence and privacy review before launch. |

Use the existing web shell, music engine and lazy Three.js renderer. Richer authored environments can use Blender and optimized glTF when specific assets justify the download. Keep the fish camera optional, bounded and disposable. Avoid unrequested motion, audio or dependence on network fonts. Measure render and load behavior before attributing performance to a framework. Revert the scoped web release to recover the previous UI without a data migration.

## Desktop design concepts

[Landscape home](atlas-concepts/home.webp) · [Place selector](atlas-concepts/map.webp) · [Underwater view](atlas-concepts/dive.webp)

These original concept frames establish the visual direction. Map labels are illustrative. Production uses geographic data and a real-time renderer.

## Enterprise Standards and continuity

- **Map World and Virtual Good Deeds** keep the existing catalog and saved locations available alongside geographic browsing. Treat public coordinates and a visitor's temporary selection differently. Only an explicit confirmation writes to the established journal.
- **Daily Ritual** remains an optional way to check in, choose a suggestion or simply listen. Gamification stays secondary. No loss messages, compulsory streaks or rewards for revealing private information.
- **Social** controls must preserve anonymous use, reporting, blocking and moderation. Profile needs accessible settings, deletion and data export before new types of personal data are retained.
- **Monetization** remains outside the first milestone. Donation transparency requires a named recipient, verification, fees and receipts. No claim that spending changes a blessing or earns spiritual merit.
- **Multi-language support** preserves existing locales. Validate Simplified Chinese and English first and flag translation gaps before expansion. Dark and light mode, keyboard navigation, readable contrast and reduced motion are continuing requirements. No third-party logging of sensitive questions.

## Design references

- [Baidu coordinate conventions](https://lbsyun.baidu.com/docs/jsapi/jsapi4/guide/concept/coord) and [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/).
- [USGS koi profile](https://nas.er.usgs.gov/Queries/FactSheet.aspx?SpeciesID=3294) for the freshwater interpretation and [FishBase](https://www.fishbase.se/Fieldguide/FieldGuideSummary.php?c_code=392&genusname=Pagrus&speciesname=major) for the marine red sea bream.
- [Hong Kong Intangible Cultural Heritage Office](https://www.icho.hk/tc/web/icho/representative_list_wongtaisin.html) for local religious and charitable context and [Ignatian Spirituality](https://www.ignatianspirituality.com/ignatian-prayer/the-examen/) for the Catholic reflection option. Use original copy, respect differences and avoid claims of religious authority.
