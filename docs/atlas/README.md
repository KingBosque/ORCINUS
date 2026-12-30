# Returning light

[Offline build](../../build/ORCINUS.html) · [Launch, controls and source setup](../../README.md) · [Previous build](https://github.com/KingBosque/ORCINUS/raw/7e5a19e0458deb308e1b51aa9a88817344a69a91/build/ORCINUS.html)

Try the chapter selector. Beneath the ice, follow the fractures toward open water. Look up from the Smoking Strait before diving toward the hot chimneys. In Graveyard of Songs, call while the pale animals pass. They catch the call for a moment. The same procession rises in the Passage of Whales. The distant animals are scenery and give no collision or navigation cues.

The most important connection for me was the gallery. In captivity it belongs to the people watching you. It reappears at impossible scale in the Perfect Bay and again behind the specimens in the Eternal Aquarium. The return to birds and sunlight at the Far Shore should feel like leaving an enclosure a second time.

## Matched views

Each comparison opens the actual chapter on the previous and current standalone builds with seeded randomness, the same viewport and the same diagonal dive. The silent motion clips add reversal, glide, surge and sonar using wall-clock timing. Performance differences can change the exact pose in a recording.

| Selection | Previous | Current | Motion |
| --- | --- | --- | --- |
| The Broken Coast | [Still](chapter3-before.jpg) | [Still](chapter3-hybrid.jpg) |  |
| The Whale Fall | [Still](chapter4-before.jpg) | [Still](chapter4-hybrid.jpg) |  |
| The Ancient Waters | [Still](chapter6-before.jpg) | [Still](chapter6-hybrid.jpg) |  |
| The Far Shoal | [Still](chapter7-before.jpg) | [Still](chapter7-hybrid.jpg) |  |
| The Great Departure | [Still](chapter8-before.jpg) | [Still](chapter8-hybrid.jpg) |  |
| Under the Ice | [Still](chapter9-before.jpg) | [Still](chapter9-hybrid.jpg) | [Before](chapter9-before.webm) · [After](chapter9-hybrid.webm) |
| An Opening | [Still](chapter10-before.jpg) | [Still](chapter10-hybrid.jpg) |  |
| Two Shadows | [Still](chapter11-before.jpg) | [Still](chapter11-hybrid.jpg) |  |
| Homecoming | [Still](chapter12-before.jpg) | [Still](chapter12-hybrid.jpg) |  |
| Where Giants Surface | [Still](chapter13-before.jpg) | [Still](chapter13-hybrid.jpg) |  |
| The Smoking Strait | [Still](chapter14-before.jpg) | [Still](chapter14-hybrid.jpg) |  |
| Graveyard of Songs | [Still](chapter15-before.jpg) | [Still](chapter15-hybrid.jpg) | [Before](chapter15-before.webm) · [After](chapter15-hybrid.webm) |
| The Mountain That Swims | [Still](chapter16-before.jpg) | [Still](chapter16-hybrid.jpg) |  |
| The Perfect Bay | [Still](chapter17-before.jpg) | [Still](chapter17-hybrid.jpg) |  |
| The Last Migration | [Still](chapter18-before.jpg) | [Still](chapter18-hybrid.jpg) |  |
| The Eternal Aquarium | [Still](chapter19-before.jpg) | [Still](chapter19-hybrid.jpg) | [Before](chapter19-before.webm) · [After](chapter19-hybrid.webm) |
| The Passage of Whales | [Still](chapter20-before.jpg) | [Still](chapter20-hybrid.jpg) |  |
| The Far Shore | [Still](chapter21-before.jpg) | [Still](chapter21-hybrid.jpg) |  |

## Rendering decisions

The earlier study established a painted horizon and spatial hero. This pass keeps the Blood movement, camera, interaction rules and save format intact. [Regional art](../../src/horizons.ts) follows geography, so swimming back brings the same landmarks into view. A rolling cache holds three transparent panoramic strips. Near-field silhouettes such as wreck superstructures and the glacial lip follow the [existing terrain](../../src/voyage.ts). The animal picks up warm vent light and cool glacial or spectral bounce. The colony and crest still use the previous Blood optics field. The compiled simulation is byte-identical to the checkpoint.

My first ice capture showed a wall running straight to the top of the frame. I cut the visible end of the cliff into a stepped headland and added refracted seams. I also moved the centre of the Far Shoal fan away from the player. A bright radial shape directly behind the orca read like an action cue. The silhouettes still simplify anatomy at distance, and ice, ridges and gallery arches remain visibly stylized.

The cost of the original ammonites was repeated shell construction. The rigid shell now uses one cached texture while the arms and orientation animate independently. The huge spiral slowly rotates and breathes in brightness as a whole, trading away independent highlights. The opaque Ancient Waters matte, haze and sunlight share one overscanned canvas. At transitions the original blend runs live. A second pass reduced distant animal rendering and culled the guardian's hidden body independently of its tendrils and attack cues. Small late-game companions can switch to illustration as the camera pulls away. The player retains the spatial renderer wherever WebGL is available.

## Performance

[Raw Chromium results](performance.json) on SwiftShader. Each row compares a 2.4-second moving sample at 1280 × 720 or 960 × 540 on low. Frame intervals are milliseconds. These short samples include scheduling noise. They cannot predict sustained performance on a hardware Radeon or prove a human preference.

| Area | Detail | FPS before → after | Median before → after | p95 before → after | p99 before → after |
| --- | --- | --- | --- | --- | --- |
| The Ancient Waters | Full | 22 → 25 | 50 → 33.4 | 50.1 → 66.6 | 50.1 → 100.1 |
| The Ancient Waters | Low | 37 → 39 | 33.3 → 33.3 | 33.4 → 33.4 | 33.4 → 50 |
| The Far Shoal | Full | 22 → 26 | 50 → 33.4 | 66.7 → 50 | 66.7 → 50.1 |
| The Far Shoal | Low | 38 → 41 | 33.3 → 16.7 | 33.4 → 33.4 | 33.5 → 33.4 |
| The Eternal Aquarium | Full | 11 → 13 | 100 → 66.7 | 100.1 → 100 | 100.1 → 100 |
| The Eternal Aquarium | Low | 24 → 21 | 49.9 → 50 | 50.1 → 50.1 | 66.7 → 66.6 |

The first pass improved Ancient Waters but left the Aquarium around 10 fps. The final full-detail medians improved in all three scenes. Ancient Waters still hit a 100.1 ms p99 frame interval, and low-detail Aquarium throughput decreased from 24 to 21 fps even though its p95 held at 50.1 ms. The Aquarium remains the slowest of these scenes. The measurements cover chapter entry and movement, not the entire confrontation.

In the motion samples, the aurora remains above the breach, the passing silhouettes stay behind the graveyard returns and the guardian warning line reads through the arches. The wide camera still makes the orca small in the last two scenes.

## Reproduction

Use a checkout with history through 7e5a19e and the build prerequisites in the root README. The atlas commands replace the comparison files. The compact replay leaves them alone.

```sh
npm run build
npm test
node tools/art-benchmark.mjs --atlas
node tools/art-benchmark.mjs --atlas --performance
node tools/art-benchmark.mjs --atlas --motion
node tools/inspect.mjs --compact --check
node tools/input.mjs
node tools/chapters.mjs
```
