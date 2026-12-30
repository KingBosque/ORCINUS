# A song in two seas

[Standalone game](../../build/ORCINUS.html) · [Previous game and source](https://github.com/KingBosque/ORCINUS/tree/checkpoint/returning-light-performance) · [Migration with live game audio](answer.webm)

Open the downloaded HTML offline. On the title screen you can replay any of these chapters. Use arrows or WASD to swim, Shift to surge, Space to brake, E to echolocate and Q to call. The campaign, collision surfaces, steering and save keys remain intact. This pass changes how events are staged and how the sea answers you. It adds no new chapters.

## Follow one voice

| Playable moment | Before | This build |
| --- | --- | --- |
| Beyond the Gate · dive, turn and surge into the air | ![Original breach](leap-before.jpg) | ![Breach over the grove](leap-hybrid.jpg) |
| The Returning Fish · cut across the current | ![Original coast](grove-before.jpg) | ![Kelp sanctuary](grove-hybrid.jpg) |
| Where Giants Surface · pass beneath a rorqual | ![Old migration](passage-before.jpg) | ![Evening encounter](passage-hybrid.jpg) |
| Graveyard of Songs · call near the ribs | ![Old call](songs-before.jpg) | ![The answering shape](songs-hybrid.jpg) |
| The Passage of Whales · surface beneath the escaping animals | ![Former exit](return-before.jpg) | ![Return of the procession](return-hybrid.jpg) |
| The Far Shore · breach under the second sea | ![Former ending](coda-before.jpg) | ![Inverted water](coda-hybrid.jpg) |

Matched motion, with game sound omitted by the browser recorder, is available for the [coast before](grove-before.webm) and [after](grove-hybrid.webm), [migration before](passage-before.webm) and [after](passage-hybrid.webm), [graveyard before](songs-before.webm) and [after](songs-hybrid.webm), and [shore before](coda-before.webm) and [after](coda-hybrid.webm). The separate clip at the top records the game canvas and audio bus together. Still comparisons advance a seeded keyboard sequence at fixed time steps. Video uses real elapsed time, so loading and frame scheduling vary.

I left the [Aquarium encounter](witness-before.jpg) [visually intact](witness-hybrid.jpg). Its attack lines need the empty water. The procession becomes visible again on the way out. The ending now resolves the migration in an impossible position above the pod. No change to the breathing rules or explanatory text was needed.

## What survived comparison

The [silhouette](passage-ink.jpg) reads well in distant pairs. At the closest distance the [painted animal](passage-paint.jpg) looked thin and the sideways fluke read as a fish tail. The [spatial animal](passage-hybrid.jpg) has a tapered body assembled from cross sections, separate flippers, a rolling spine, throat grooves and a delayed fluke stroke. The studies share the approach into the same sunset. Distant spacing and the school were also adjusted in the final composition. Append `#scene=chapter13&study=ink` or `#scene=chapter13&study=paint` to replay the alternative treatments. Low detail uses the articulated painting for the near whale. It keeps the response, sounds, twilight and inverted sea.

The first ghost treatment depended on small, dim silhouettes. The call was nearly invisible against the bones. In the selected version a recognisable adult rises through the ribs and fades while the smaller animals light up in succession. In motion the delayed appearance and the empty interval afterwards matter as much as the illuminated frame. The inverted horizon also needed a wider camera and a fixed image aspect ratio. Stretching the painting made the sun oval.

[Matt Nava's ABZÛ notes](https://mattnava.com/ABZU) and the [gameplay gallery](https://store.steampowered.com/app/384190/ABZU/) suggested using a group to establish scale and leaving space around the swimmer. A side view needs a clear lane through that group. [Playdead's lighting breakdown](https://blog.playdead.com/articles/the_lighting_of_inside/lighting_of_inside.html) informed the separation between the orca's rim, reflected sky and water. The [Blue Planet II production account](https://www.televisual.com/news/blue-planet-ii-how-we-made-it_bid-1001/) suggested letting a turn reveal a surface through changes in light. All scenery, geometry, music and animal voices are original to ORCINUS. The forest, red sky and inverted shore are new AI-generated paintings. They remain scenic planes behind independently animated bodies.

## What Blood contributes

[Procession](../../engine/procession.blood) samples simulation time, position, surge and call age. It computes a current, key light, projected shadow, adult and calf poses and the changing ribbon of fish. The leading whale banks after a short delay. Pairs respond in order. A surge parts the silver trail and a call sends a rolling flash through it. These are analytic paths with local displacement. The additional animals are scenic and have no new collision or feeding targets. Drawing twice does not advance the simulation.

[The adapter](../../src/sim.ts) owns the Wasm buffers. [Scene composition](../../src/scene.ts), [the procession](../../src/procession.ts), [the whale mesh](../../src/leviathan.ts) and [orca lighting](../../src/orca-mesh.ts) consume their values. The larger animal can shade the orca. Floating matter and the kelp share the phase of a travelling current. In the other sea the same signal brightens the orca's edge. The ghosts use the camera plane, so their scale is stable across a dive. The living adult occupies world space.

Blood's `cantus` integrates a changing fundamental and drifting partials into three seconds of mono audio at 24 kHz. [Web Audio](../../src/audio.ts) pans two voices, changes their speed under the bones and leaves rests in the new harmonic lines. Disabling music leaves animal communication audible. The first call originally paid the cost of preparing the mesh and synthesizing both samples. The regular build now prepares the mesh before Begin and the voices when audio opens. Startup latency is outside the frame samples.

I retained the project SDK v0.0.25 after checking [v0.0.28](https://github.com/anomalyco/blood/releases/tag/v0.0.28). The shipped path uses Blood math, slices and exports, a browser WebGL host and GLSL shaders. Both voices matched sample for sample between native Linux and Wasm on this machine. The native check omits the linker option specific to exported Wasm memory. I did not validate a native GPU backend or move the project to a new compiler.

## Performance and verification

Chromium 145 on Ubuntu, 2.4 seconds of real-time animation callbacks per sample. Full detail uses 1280 × 720, low uses 960 × 540. The [Radeon run](performance.json) reported ANGLE on integrated Renoir hardware. The [software run](software.json) reported SwiftShader. These are short samples of chapter openings, with no video capture. They cannot establish sustained frame rates or human enjoyment.

| Scene | Radeon full fps | Radeon low | Software full before → after | Software low after |
| --- | ---: | ---: | ---: | ---: |
| Grove | 60 | 60 | 19 → 19 | 21 |
| Migration | 59 | 60 | 16 → 12 | 35 |
| Graveyard | 59 | 60 | 21 → 15 | 29 |
| Far Shore | 60 | 60 | 12 → 10 | 40 |
| Aquarium | 60 | 60 | 24 → 18 | 34 |

The first cold Graveyard trial averaged 50 fps on Radeon with a 100 ms p99. After preparation moved earlier, the isolated repeat measured 16.8 ms p99. A separate [run with concurrent work](contended.json) still dropped to 37 fps there. There is no guarantee against hitches. On browsers reporting a major WebGL performance caveat the whale buffer falls from 832 × 448 to 416 × 224. This helped compared with the initial software trial at 10 fps in the migration and 8 at the shore. Full detail still runs poorly without GPU acceleration. Prefer low detail on those systems. Variation even in the unchanged Aquarium limits causal conclusions.

The simulation tests covered both traversal routes, repeatable poses, surge displacement and PCM. The compact keyboard replay reached the coda and reloaded the save. Separate checks covered replay isolation, retry, legacy saves, simulated pad and touch, and music switching. The audio capture decoded to 7.38 seconds with a nonzero signal. I reviewed gameplay frames and motion samples. Vocal balance, first-time recognition and emotional effect still need human listening and playtesting. The distant animals can overlap, the near adult follows a limited arc and the painted vistas lack full spatial parallax.

After the [source build](../../README.md#build-from-source), reproduce from the repository root with the previous commit in local history. The native voice comparison uses Linux and Python 3. The capture commands rewrite the corresponding evidence. Set ORCINUS_ART_OUT to redirect the art benchmark. Check the actual renderer in the report even when requesting hardware.

```sh
node tools/sim.test.mjs
node tools/voices.mjs
RADEON=1 node tools/inspect.mjs --compact --check
RADEON=1 node tools/art-benchmark.mjs --majesty
RADEON=1 node tools/art-benchmark.mjs --majesty --motion
RADEON=1 node tools/art-benchmark.mjs --majesty --performance
ORCINUS_ART_OUT=/tmp/orcinus-software node tools/art-benchmark.mjs --majesty --performance
RADEON=1 node tools/hear.mjs
```
