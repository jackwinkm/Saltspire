# Saltspire

I asked MiniMax M4 to write the level logic for a ten-room platformer. Almost six minutes later, I had a zero-byte file. Here’s the game I eventually finished.

**[v1.0 · Game from the video](versions/v1.0/Saltspire.html)** · [Original source and experiment](versions/v1.0/README.md) · [17 prompts](prompts/README.md) · [768-jump test](m4/tests/probes.cjs)

<img src="hook.jpg" width="640" alt="The diver faces the Tidewright’s crane hook on a wooden pier at sunset.">

## Which file should I play?

| Build | What you get |
| --- | --- |
| **[v1.0 · Video original](versions/v1.0/Saltspire.html)** | The exact game shown in the video. Use this build to check the code, the bugs I fixed and the M4 experiment. |
| **[v1.1 · Guided edition](Saltspire.html)** | The website’s default. After filming, I used Codex to add route guidance, a controls panel and hints that appear after missed jumps. [See the changes](versions/v1.1/README.md). |

Download either HTML file and open it in a desktop browser with a keyboard. If you downloaded the repository, unzip it first. Each game runs offline from that one file. Press **Enter** for the story or **B** on the title screen to practice the crane crab.

## Follow the video

| Time | What happened | Where to look |
| --- | --- | --- |
| 00:00 | M4 used 23,499 of 23,500 output tokens for reasoning. | [First prompt](prompts/01-campaign.txt) · [Usage excerpt](reference/campaign-log-excerpt.json) |
| 01:25 | I split the campaign into rooms, movement and combat. | [Rooms](prompts/02-route.txt) · [Movement](prompts/03-physics.txt) · [Combat](prompts/04-guards.txt) |
| 02:26 | The east gate stayed shut. Starting a second game made the dash disappear. | [Bug report with the old code](prompts/05-exit.txt) · [Fixed function](m4/src/voyage.js#L322) |
| 04:37 | The hook passed every test at my starting position. Then I moved. | [Jump timing](m4/tests/probes.cjs) · [Deck contact](m4/tests/drop.cjs) |
| 07:12 | The first cut missed the impact by four frames. | [Trailer prompts](prompts/README.md) · [Finished trailer](trailer.mp4) |
| 08:48 | The website lets you play or download the same HTML file. | [Website](index.html) · [Download logic](site.js) |
| 10:09 | I went back and counted the free tokens. | [How I estimated the cost](versions/v1.0/README.md#what-the-90-cents-covers) |

## What did M4 do for under a dollar?

I used MiniMax M4 for gameplay code and fixes, trailer camera moves and website code. GPT supplied the artwork. I designed the route, put the pieces together, tested the game and rendered the trailer locally.

**About $0.90** is my estimate for the M4 calls behind the original project, including the prototype work I kept, the game, the trailer and the site. It includes the Saltspire share of my free tokens at full price. Two calls lacked usage data. The estimate excludes those calls, GPT artwork, my time and the later Codex update.

## Try the hook test

From the repository root with Node.js and npm installed, run

```sh
npm ci --ignore-scripts
npm run test:video
```

The test turns off waves and tries every jump timing under the blue arrows at eight positions. The original hook hit me **115 times in 768 jumps**. The v1.0 hook hit me **zero times**. Standing still, I got hit all 24 times in both runs.

[Inspect the results and run individual tests](versions/v1.0/README.md#replay-the-hook-tests) · [Check both builds](versions/v1.1/README.md#run-the-tests)

## Can you break it in a minute?

Try a second run after collecting the dash, or wait until the very last blue flash to jump. If you find a bug, tell me which version you played, the room and the keys you pressed.
