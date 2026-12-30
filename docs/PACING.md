# Returning Light performance pass

[Current game](../build/ORCINUS.html) · [Original build](https://github.com/KingBosque/ORCINUS/raw/9b075636d1e4a7cdf3b4e8d3cf9826855fd3a3a1/build/ORCINUS.html) · [Timing and pixel data](pace.json) · [Previous visual gallery](atlas/README.md)

[Aquarium before](pace/aquarium-original.png) · [Aquarium after](pace/aquarium-revised.png)

At full detail, the median of the chapter-entry frame rates rose from 14.25 to 17.8 fps. The Eternal Aquarium improved from 12.9 to 20.6 fps and its p95 frame time fell from 100 to 50.1 ms. The low-detail Aquarium improved from 19.8 to 28.8 fps. In its two matched images, no individual color channel changed by more than eight levels. The images show the game canvas alone.

Nineteen of the 22 full-detail samples ran faster. The Broken Coast, Far Shoal and Homecoming were between 0.2 and 1 fps slower. The Far Shore still struggled with many orcas in view, and its p95 interval rose to 116.7 ms. This remains a limitation of the tested software renderer.

## What was expensive

The water between the Smoking Strait and the Passage of Whales was drawn in two-metre strips. At the wide camera scale of the Eternal Aquarium, each strip paid for a gradient and a complex antialiased clip. Even where all strips were fully opaque, their edges overlapped.

I disabled groups of draw operations in a temporary browser probe to isolate costs. In the stationary Aquarium, skipping all rectangle fills raised throughput from roughly 15 to 33 fps. Switching to CPU canvas alone did little. The probe removed visible content and was discarded. Drawing the uniform central span as one path with the same gradient brought the complete scene to about 20 fps in that test. At the entrances, the original stepped fades remain and only the uniform run is merged.

## What ships

- The renderer caches the unchanged Aquarium floor outline and skips stars outside the camera. The guardian's moving tendrils, rotating bells, attack lines, companions and player retain the previous update rate and geometry.
- The deep glow and warning vignette use full-resolution textures. Their caches refresh on resize, and a change in warning color regenerates the vignette. The glow varies with depth. Two RGBA surfaces at 1280 × 720 require about 7 MiB before browser overhead.
- Background layers completely hidden by an opaque painting are skipped. The renderer reuses Blood floor samples at exact half-metre coordinates. The floor is currently a pure function of position. If the bed becomes dynamic, invalidate both the samples and the Aquarium outline.
- Render resolution, art assets, particle counts and quality settings are unchanged. The compiled Blood simulation matches the checkpoint byte for byte.

## How to reproduce

After the [source setup](../README.md#build-from-source), run `node tools/pace.mjs` from a checkout with history through 9b07563. This replaces `docs/pace.json`. Set `PACE_FRAMES=docs/pace` to regenerate the two lossless captures. For a targeted run use `PACE_OUT=/tmp/arena.json node tools/pace.mjs 19`.

Both builds start at the same chapter with seeded randomness. The benchmark advances the game clock by 1/30 second per rendered frame while measuring real Chromium animation-frame intervals. It dives diagonally and releases input to glide. Build order alternates. The first six frames warm up each selection. The report includes 24 measured frames per ordinary sample and 72 per Aquarium sample. The final canvas is compared pixel by pixel after timing. The test fails if mean absolute channel error reaches 1.5 or if at least 1% of pixels differ by more than eight levels in any color channel.

These short SwiftShader samples measure rendering throughput on a fixed movement trace. They do not measure native Radeon performance, full encounters, or every possible camera position. Frame rates fluctuate with scheduling. Small differences in either direction need repeated runs before drawing conclusions. The pixel checks exclude HTML controls and can miss transient differences. Compositing cached light and removing strip overlap can change individual pixels slightly.

## Returning Light → current build

Full detail uses 1280 × 720 and low detail uses 960 × 540. Lower frame times are better.

<!-- results -->
| Chapter | FPS | Median ms | p95 ms | Mean RGB difference |
| --- | ---: | ---: | ---: | ---: |
| Behind Glass | 24 → 25.3 | 49.9 → 33.4 | 50 → 50 | 0.4419 |
| Beyond the Gate | 16 → 17.1 | 50 → 66.6 | 100 → 66.7 | 0.427 |
| The Returning Fish | 17.6 → 18 | 50.1 → 50 | 66.7 → 66.7 | 0.4248 |
| The Broken Coast | 18.5 → 17.6 | 50 → 50 | 66.8 → 66.8 | 0.444 |
| The Whale Fall | 24 → 27.2 | 49.9 → 33.3 | 50.1 → 50 | 0.4321 |
| The Hollow Sea | 20.3 → 20.6 | 50 → 50 | 66.7 → 66.6 | 0.4693 |
| The Ancient Waters | 20.3 → 21.5 | 49.9 → 49.9 | 50.1 → 50.1 | 0.4085 |
| The Far Shoal | 27.7 → 26.7 | 33.4 → 33.3 | 50.1 → 50 | 0.4145 |
| The Great Departure | 14.1 → 14.8 | 66.7 → 66.7 | 83.4 → 83.3 | 0.4116 |
| Under the Ice | 16.4 → 19.5 | 50.1 → 50 | 83.4 → 66.7 | 0.4276 |
| An Opening | 14.4 → 15.2 | 66.7 → 66.7 | 83.4 → 83.3 | 0.4241 |
| Two Shadows | 13.2 → 15.5 | 66.7 → 66.7 | 100 → 83.3 | 0.4242 |
| Homecoming | 11.5 → 11.3 | 83.3 → 83.3 | 100.1 → 100.1 | 0.4193 |
| Where Giants Surface | 13.5 → 14.5 | 66.7 → 66.7 | 100 → 83.4 | 0.4269 |
| The Smoking Strait | 21.5 → 23.2 | 50 → 49.9 | 50.1 → 50 | 0.4418 |
| Graveyard of Songs | 13.2 → 17.3 | 83.3 → 66.6 | 100 → 83.4 | 0.4809 |
| The Mountain That Swims | 13.5 → 20.3 | 83.3 → 50 | 83.4 → 50 | 0.5553 |
| The Perfect Bay | 9.5 → 13.2 | 100 → 83.3 | 133.4 → 83.4 | 0.6618 |
| The Last Migration | 11.9 → 16.7 | 83.3 → 66.6 | 116.6 → 66.8 | 0.6241 |
| The Eternal Aquarium | 12.9 → 20.6 | 83.3 → 50 | 100 → 50.1 | 0.4903 |
| The Eternal Aquarium (low) | 19.8 → 28.8 | 50 → 33.3 | 66.7 → 50 | 0.4866 |
| The Passage of Whales | 14 → 18.7 | 66.7 → 50 | 83.4 → 66.7 | 0.4634 |
| The Far Shore | 10.7 → 10.9 | 99.9 → 83.4 | 100.1 → 116.7 | 0.4198 |

The largest mean absolute RGB difference among sampled frames was 0.6618 levels out of 255. The largest share of a frame with any channel differing by more than eight levels was 0.523%.
