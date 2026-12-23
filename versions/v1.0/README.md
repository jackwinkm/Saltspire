# Saltspire v1.0 · The video build

[Repository home](../../README.md) · [Original game](Saltspire.html) · [17 prompts](../../prompts/README.md) · [Guided edition](../v1.1/README.md)

The original HTML contains the game code, artwork and sound. Save it locally and open it in a desktop browser. Press **Enter** to start or **B** to practice the harbor fight.

## Read the original source

These five modules appear in the HTML in the order below. They include MiniMax M4 output, code carried over from prototypes and local integration work.

| File | What to look for |
| --- | --- |
| [engine.js](../../m4/src/engine.js) | Hook timing, damage, waves and the final fight |
| [visual.js](../../m4/src/visual.js) | Crane animation, warning arrows and sparks |
| [sound.js](../../m4/src/sound.js) | Synthesized game sounds |
| [voyage.js](../../m4/src/voyage.js) | Rooms, doors, pickups, checkpoints and enemies |
| [bridge.js](../../m4/src/bridge.js) | Rendering the campaign and the harbor encounter |

### Trace a prompt to the game

The [gate repair prompt](../../prompts/05-exit.txt) includes the broken function. It set `S.gate` while the harbor checked `gate`. It also erased pickups from the shared map. The [replacement](../../m4/src/voyage.js#L322) checks inventory and leaves the map intact. This later response replaced the earlier movement function from prompt 03.

| Prompt | Where the returned code appears in v1.0 |
| --- | --- |
| [02 · Route](../../prompts/02-route.txt) | [Room transitions, checkpoints and new games](../../m4/src/voyage.js#L313-L321) |
| [04 · Guards](../../prompts/04-guards.txt) | [Enemy placement and combat](../../m4/src/voyage.js#L323) |
| [05 · Exit](../../prompts/05-exit.txt) | [The corrected action function](../../m4/src/voyage.js#L322) |
| [06 · Hook](../../prompts/06-hook.txt) | [The step function](../../m4/src/engine.js#L86) survived the next revision. |
| [07 · Deck](../../prompts/07-deck.txt) | [The revised motion function](../../m4/src/engine.js#L65) replaced the earlier hook path. |
| [08 · Finale](../../prompts/08-finale.txt) | [Harbor state, inputs and fight controls](../../m4/src/engine.js#L134) |

Run `npm run check:video` from the repository root with Node.js and npm. This check needs no package installation. It compares the original HTML with its recorded SHA-256 digest, checks the five embedded modules and verifies the 17 prompt files and six code excerpts against the [saved checksums](../../reference/video-build.json).

The offsets in that file count bytes from zero in each source module. Five excerpts contain the full response. Prompt 06 contributes only the retained `step()` function. The checks establish whether the supplied files match the saved references. They cannot independently authenticate the model that wrote a piece of code.

## What the 90 cents covers

The video estimates the cost of MiniMax M4 usage for Saltspire in US dollars. I rounded both parts.

| Phase | Estimated M4 cost |
| --- | ---: |
| 26 pay-as-you-go calls with usage records | $0.50 |
| Saltspire prototype work during the free period, valued at the standard rate | $0.40 |
| **Estimated total** | **$0.90** |

I shared the one-million-token allowance across several projects. Only the Saltspire portion enters this estimate. The records cover just over 420,000 tokens across both phases. Two calls returned no usage information, so I left them out. GPT artwork, my time and the later Codex work are outside this estimate.

The 17 prompts document the production tasks shown in the video. The cost estimate also includes earlier prototype calls. The [campaign excerpt](../../reference/campaign-log-excerpt.json) shows the output cap, reasoning usage and elapsed time for the first failed attempt.

## Replay the hook tests

From the repository root, install the locked Canvas dependency once. The tests then run locally without model calls.

```sh
npm ci --ignore-scripts
npm run test:video
```

The [runner](../../m4/tests/verify.cjs) loads the sprite and final engine from the archived v1.0 game. It compares two development versions with the hook that shipped. Each run uses eight positions and three swings with 31, 32 and 33 valid jump ticks. Waves stay off to isolate the hook. Three standing trials at each position make sure the hook still deals damage.

| Hook | Hits in 768 jumps | Standing hits | Gap at impact, in pixels |
| --- | ---: | ---: | --- |
| [Before the timing fix](../../m4/src/buggy.js) | 115 | 24 / 24 | Unmeasured |
| [Timing fix](../../m4/src/timing.js) | 0 | 24 / 24 | 25.12, 18.94, 36.67 |
| [Final v1.0](../../m4/src/engine.js) | 0 | 24 / 24 | Under 0.01 on each swing |

At the starting position, x = 248, the original hook missed every jump. At x = 720 on the first swing, damage registered on tick 150. The scheduled jump was six ticks away.

To run just the final [jump sweep](../../m4/tests/probes.cjs) and [deck check](../../m4/tests/drop.cjs), use

```sh
node m4/tests/probes.cjs engine
node m4/tests/drop.cjs engine
```

The sweep writes `proof/positions-engine.json`. Compare the [original results](../../reference/positions-buggy.json) with the [final results](../../reference/positions-engine.json). Running the sweep without an argument selects the [standalone development simulation](../../m4/src/isolated.js).
