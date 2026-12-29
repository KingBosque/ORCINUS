# The pursuit of beauty

[Play offline](../../build/ORCINUS.html) · [Build and controls](../../README.md) · [Checkpoint 3da8e12](https://github.com/KingBosque/ORCINUS/tree/3da8e12aa0535a0c9bebe969d4f87e06d854e43b) · [Earlier renderer study](../ART-DISCOVERY.md)

Use the four selections on the title screen. The shots use the same camera code, seeded randomness, 1280 × 720 viewport and input ticks. The silent 960 × 540 WebMs use real-time input windows, so compare the actions, not exact frame numbers. The opening of a recording can include menu time.

| Water | Before | Current | What to try |
| --- | --- | --- | --- |
| Pool | [Still](pool-before.jpg) · [Motion](pool-before.webm) | [Still](pool-hybrid.jpg) · [Motion](pool-hybrid.webm) | Reverse beneath the gallery, brake and breach beside the buoy. Watch the two ripples separate on reentry. |
| Coast | [Still](coast-before.jpg) · [Motion](coast-before.webm) | [Still](coast-hybrid.jpg) · [Motion](coast-hybrid.webm) | Turn through the kelp with the companion below you. Follow the warm shaft up to the sky. |
| Abyss | [Still](abyss-before.jpg) · [Motion](abyss-before.webm) | [Still](abyss-hybrid.jpg) · [Motion](abyss-hybrid.webm) | Echo from different sides of the chain. Watch the order in which the bells light up. |
| Other Sea | [Still](other-before.jpg) · [Motion](other-before.webm) | [Still](other-hybrid.jpg) · [Motion](other-hybrid.webm) | Swim east past the shells and look back at the spiral. Watch the hunter's jaw and the direction of its charge. |

## What I kept and what failed

The motion comparison made the case for keeping the painted coast. In a breach, that long horizon gives a reliable sense of height. The more obvious discontinuity was the sea surface. The old fine lines kept waving unchanged through impact. A short travelling disturbance now rides on the swell. The boundary for breathing remains stable. The visible crest can therefore cross the blowhole slightly before or after the physical surface.

The pen repeats pools of light. On the coast a single warm source breaks up into rays. In the dark water I chose cool edge light and a passing translucent colony. Its wave of illumination uses the outgoing echo's origin and speed. It is distant scenery and cannot block a passage or generate a false target. In the Ancient Waters a shell shape recurs at geological scale. The first spiral bleached out much of the left half of the frame. Moving it west and cutting its opacity let the moving shells keep the foreground. The hunter now uses the existing spatial model, with a corrected jaw hinge and the original warning beam. The abyssal collision shelves still look blunt. The spiral reads as a graphic motif in places. Neither is a finished environment.

I kept the hybrid after looking at the [paint, mesh and hybrid comparisons](../ART-DISCOVERY.md). A shared GPU scene could sort transparent layers and cast shadows across them, but would need a replacement for the existing path renderer and a fallback. A fully spatial set would also need depth-authored terrain and matching collision silhouettes at every passage. Those alternatives remain design assessments. Only the hybrid changes were implemented this cycle. The current approach still pays for copying WebGL canvases into Canvas 2D. The orca uses a fixed backing store and cropped viewport, with offscreen culling. The hunter is loaded on demand. A lost WebGL context falls back to illustration. Low detail keeps the light field, crest and distant forms, reduces vegetation and omits the concentrated shafts and spatial hunter.

The old wet-skin highlights moved with the body. A world-anchored texture now traverses the back as it swims. The bed and surface use the same source map with different projections. This suggests shared light without tracing rays. [NOAA's explanation of absorption and scattering](https://oceanservice.noaa.gov/facts/oceanblue.html) informed the shallow warm light and cooler depth palette. The colors and visible ranges are art-directed. The wave field, bloom and scale cues are approximations.

## Blood boundary

[The fixed-step rig](../../engine/light.blood) takes effort, turn, brake, speed, floor distance and water entry from the simulation. Slots 500–511 hold filtered pose, flow, surface impulse, silt and acoustic values. The peduncle leads the flukes and the difference drives feathering. The render pose never writes back into steering or collision. [The adapter](../../src/sim.ts) allocates a separate reusable 771-double view. One optics call produces 193 height, slope and focus triples plus 64 colony sections. Consume the view before the next draw. TypeScript projects the results, colors the scene and schedules sound. Flow and proximity to the bed affect the rumble. Depth and confinement affect echo feedback. The existing score and its silences remain. Automated audio checks cover scheduling only.

I kept [Blood 0.0.25](https://github.com/anomalyco/blood/releases/tag/v0.0.25) after reviewing [0.0.26 migration notes](https://github.com/anomalyco/blood/releases/tag/v0.0.26). A package and language migration needs its own regression pass. I inspected the SDK examples, language reference and package signatures. The [GPU](https://github.com/anomalyco/blood/tree/v0.0.25/pkg/gpu) host interface and [shader](https://github.com/anomalyco/blood/tree/v0.0.25/pkg/shader) tooling did not provide a direct replacement for the browser WebGL host. I reviewed motion and audio package interfaces, without establishing browser support for either. The working paths here are standard math in freestanding Wasm and the official [noise sources](https://github.com/anomalyco/blood/tree/v0.0.25/pkg/noise) in both native and Wasm builds. No new runtime package downloads are required.

The optional bake warps a periodic Worley edge field with periodic Perlin noise and varies its brightness with value noise. An exact seam assertion failed at f32 rounding scale. The bake now checks both boundaries within 0.0001 before encoding. All 65,536 rounded intensities matched the native shared library on this host. To regenerate from a local Blood v0.0.25 source checkout, set BLOOD_SRC to its root and use a fresh temporary directory.

```sh
work=$(mktemp -d)
cp "$BLOOD_SRC"/pkg/noise/{package,noise,cellular,fractal,fractal_noise,periodic,wiggle}.blood "$work/"
cp tools/caustics.blood "$work/probe.blood"
sed -i '/caps:/a\    ffi: Ffi { symbols: ["sample"] }' "$work/package.blood"
(cd "$work" && blood build noise --emit cdylib --target wasm32-unknown -o trial.wasm)
(cd "$work" && blood build noise --emit cdylib -o trial.so)
node tools/bake.mjs "$work/trial.wasm"
npm run display
```

## Frame cost and verification

[Raw results](performance.json) use headless Chromium 145 and SwiftShader. Each cell shows frames per second followed by p95 frame interval in milliseconds. The regular canvas was 1280 × 720 and low detail used 960 × 540. The captures sample requestAnimationFrame over 2.4 seconds of movement per setting. They include scheduling jitter and are too short for reliable long-tail estimates.

| Region | Previous | Current | Previous low | Current low |
| --- | --- | --- | --- | --- |
| Pool | 35 / 33.4 | 31 / 33.4 | 59 / 16.8 | 55 / 33.3 |
| Coast | 24 / 50.1 | 24 / 50.1 | 38 / 33.4 | 37 / 33.4 |
| Abyss | 36 / 33.4 | 32 / 33.4 | 57 / 33.3 | 45 / 33.4 |
| Other Sea | 32 / 33.4 | 24 / 50.1 | 52 / 33.3 | 41 / 33.4 |

Full-size additive shafts initially cut Pool throughput to 16 fps and coast throughput to 17. Accumulating them at 288 × 72 before one composite restored most of that loss. The Pool still showed an 83.4 ms p99 interval. Other Sea frame pacing remains the clearest sustained regression. There was no hardware Radeon device available. Motion review used sampled frames from recordings. These results cannot establish smoothness on the target laptop, acoustic balance or player preference.

```sh
npm run build
node tools/sim.test.mjs
node tools/inspect.mjs --low --compact --check
node tools/input.mjs
node tools/chapters.mjs
node tools/score.mjs
node tools/art-benchmark.mjs --pursuit
node tools/art-benchmark.mjs --pursuit --motion
node tools/art-benchmark.mjs --pursuit --performance
```

The comparisons require local history through 3da8e12. Simulation checks include camera translation, render isolation, braking, entry and decay. The compact low-detail keyboard replay reached the Far Shore, paused and reloaded. Chapter retry, isolated selections, legacy save, emulated standard gamepad, touch and score switching passed. The scripted journey still takes 416.2 simulation seconds. This pass leaves campaign geography and controls in place.
