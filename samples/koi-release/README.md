# 东湖放鲤 · A koi for East Lake

**Approved by the owner on 22 December 2026 as the visual standard for every Foobow game.**

This is a reference, not a page of the live site. Only `prototype/` is deployed. To build another game from it, read [HANDOFF.md](HANDOFF.md) and use [the prompt](../PROMPT.md).

## Play it

```
node samples/koi-release/tools/serve.mjs 4184
```

Open <http://127.0.0.1:4184/?lang=zh-Hans>. It needs no install and no network.

| Step | What to do |
| --- | --- |
| 1 Arrive | 走近湖边 |
| 2 Meet | Tap the water. The ring travels to the koi, and it comes when the ring reaches it |
| 3 Release | 送它远游 |
| 4 Choose | 进入锦鲤视角, or 留在岸边 |
| 5 The koi's lake | Drag or use the arrow keys to look around. Hold 按住前行 to swim |
| 6 Evening | 返回湖面. Keep the visit, make a card, or go again |

Useful addresses: `?lang=en` (zh-Hans, en, fr, es, th, ja), `?still` (still pictures only), `?level=0` to `?level=4` (sharpest to lightest).

## Pictures

[Before and after](review/before-after.webp) · [arrive](review/1-arrive.webp) · [ripple](review/2-ripple.webp) · [meet](review/3-meet.webp) · [release](review/4-release.webp) · [dive](review/5-dive.webp) · [koi view](review/6-koi-view.webp) · [evening](review/7-evening.webp) · [card](review/8-card.webp)

## Measured

1440 × 900 in Chromium, share of frames under 20 ms. The target is 95%.

| Scene | Intel UHD (three runs) | NVIDIA GTX 1650 Ti |
| --- | --- | --- |
| Arrive | 99–100% | 100% |
| Meet | 95–99% | 99% |
| Release | 100% | 100% |
| Dive | **86–97%** | 100% |
| Koi's view | 96–100% | 100% |
| Evening | 99–100% | 100% |

The first download is about 1.1 MB. The first live picture takes 3 to 5 seconds, with a still of the same view until then.

## Known gaps

Close these while bringing the visit into the app (#145, #152).

- The 1.8-second dive missed the frame target in one of three Intel runs.
- The page can freeze for about 1.4 seconds while loading on NVIDIA. The limit is 0.5.
- On a 390-pixel-wide screen the koi leaves the frame for about 13% of the time while swimming forward.
- Tested in Chromium only. Safari, Firefox and real phones still need a check.
- This copy has no music. The score heard in the owner's review is in the private design pack and must not be published until its rights are cleared (#147).
