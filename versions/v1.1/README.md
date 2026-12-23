# Saltspire v1.1 · Guided edition

[Repository home](../../README.md) · [Downloadable game file](../../Saltspire.html) · [Original v1.0 experiment](../v1.0/README.md)

After filming, I used Codex to improve the map, add a controls panel and make hints respond to failed jumps. The website opens this edition and downloads the same HTML file. The video’s M4 cost estimate covers the original project through v1.0.

## Play

Open `Saltspire.html` from the repository root in a desktop browser. You can play offline. Press **Enter** for the story or **B** on the title screen to practice the harbor boss.

| Key | Action |
| --- | --- |
| A / D | Move left or right |
| Space | Jump. Once unlocked, release and press again for a double jump. |
| K | Air dash once unlocked |
| E | Use a door |
| J | Slash in the campaign or parry the harbor hook |
| L | Fire a pulse |
| M | Open or close the campaign map |
| P | Pause, check controls or resume |

New abilities get a four-second introduction. At a tricky gap, look for the gold edge. A missed jump brings up a short tip. Miss the same jump again and the game shows the key sequence. Landing on the next platform clears the tip.

<details>
<summary>Stuck at Broken Span or the upper door?</summary>

If the bridge shows a lock, return through Tidegate and take the left door to Copper Steps. Climb to the blue light. Back at the bridge, hold **D**, jump from the gold edge and press **K** near the top.

Moon Reef holds the double jump. Once you have it, stand under the upper door in Tidegate. Jump, release **Space** and tap it again near the top of the first jump.

In The Spillway and Chime Vault, double jump to the middle ledge. Save the dash for the next gap. Double jump from the middle ledge and press **K** at the second peak.

</details>

## Compare the source

| Area | v1.0 | v1.1 |
| --- | --- | --- |
| Map, objectives and input hints | [Original map](../../m4/src/voyage.js#L461) | [New guide](src/guide.js) |
| Campaign display | [Original voyage](../../m4/src/voyage.js) | [Voyage with guidance](src/voyage.js) |
| Harbor pause display | [Original bridge](../../m4/src/bridge.js) | [Bridge with controls](src/bridge.js) |

The [builder](build.cjs) reads the original wrapper and artwork from [v1.0](../v1.0/Saltspire.html). Both versions use the same [engine](../../m4/src/engine.js), [visuals](../../m4/src/visual.js) and [sound](../../m4/src/sound.js). Run `npm run build` from the repository root to rebuild the top-level `Saltspire.html`. The archived HTML stays untouched.

## Run the tests

From the repository root with Node.js and npm installed, run

```sh
npm ci --ignore-scripts
npm test
```

The full suite runs the [v1.0 checks](../v1.0/README.md#replay-the-hook-tests) and then checks the guided edition. Use `npm run test:play` for the guided edition alone.

- [Replay and hint checks](tests/guide.cjs) compare the game state reported by both versions at each of 9,703 ticks of the [recorded run](../../reference/story-keys.json). The tests also check falls, hints, alternate doors, checkpoints and restart.
- [Four keyboard routes](tests/routes.cjs) combine two choices. Return via The Spillway or Broken Span, and collect or skip the pearl. Enemies and waves remain active. The script uses keyboard inputs throughout.

If you find a bug, include the build, room, keys and what happened when you tried again.
