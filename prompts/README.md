# Saltspire · 17 MiniMax M4 prompts

[Back to Saltspire](../README.md) · [Video build and code](../versions/v1.0/README.md)

These are the exact text requests from the campaign, harbor repairs, trailer and website sessions. They include the failed requests. The numbering follows the story by topic. Some requests include existing code or expect the surrounding game to be present.

Each file contains a single user message. The client requested `minimax-m4` with low reasoning effort. The output cap counts reasoning tokens. The three rows marked `length` returned empty files. See the [first request’s usage excerpt](../reference/campaign-log-excerpt.json).

## Game · 01–05

| Prompt | Output cap | Finish | Returned bytes |
|---|---:|---|---:|
| [campaign](01-campaign.txt) | 23,500 | length | 0 |
| [route](02-route.txt) | 15,900 | stop | 2,211 |
| [physics](03-physics.txt) | 14,800 | stop | 1,638 |
| [guards](04-guards.txt) | 15,000 | stop | 1,813 |
| [exit](05-exit.txt) | 10,500 | stop | 1,635 |

## Harbor · 06–08

| Prompt | Output cap | Finish | Returned bytes |
|---|---:|---|---:|
| [hook](06-hook.txt) | 16,000 | stop | 3,487 |
| [deck](07-deck.txt) | 9,000 | stop | 1,436 |
| [finale](08-finale.txt) | 21,000 | stop | 5,485 |

## Trailer · 09–11

| Prompt | Output cap | Finish | Returned bytes |
|---|---:|---|---:|
| [teaser](09-teaser.txt) | 9,000 | stop | 3,777 |
| [pickups](10-pickups.txt) | 6,200 | length | 0 |
| [conform](11-conform.txt) | 6,000 | stop | 489 |

## Website · 12–17

| Prompt | Output cap | Finish | Returned bytes |
|---|---:|---|---:|
| [landing](12-landing.txt) | 12,500 | length | 0 |
| [markup](13-markup.txt) | 7,300 | stop | 2,567 |
| [sails](14-sails.txt) | 12,500 | stop | 10,345 |
| [helm](15-helm.txt) | 7,500 | stop | 2,579 |
| [touchup](16-touchup.txt) | 4,600 | stop | 1,185 |
| [theater](17-theater.txt) | 3,800 | stop | 679 |

## Follow a fix

For the gate and missing dash, open [05-exit.txt](05-exit.txt). It includes the previous `action()` function, so you can compare the bug directly with the [function that shipped](../m4/src/voyage.js#L322).

For the crane, [06-hook.txt](06-hook.txt) addresses when the hit registers. [07-deck.txt](07-deck.txt) changes where the hook lands. The [jump script](../m4/tests/probes.cjs) and [deck check](../m4/tests/drop.cjs) test those changes separately.

The prompts are grouped by task. Some draw on earlier prototypes, existing code or recorded gameplay. They cover a subset of the calls in the cost estimate. A fresh run may produce different code. The [v1.1 guidance update](../versions/v1.1/README.md) came after recording.
