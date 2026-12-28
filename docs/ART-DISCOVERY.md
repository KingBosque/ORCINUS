# ORCINUS visual discovery

Open the [offline game](../build/ORCINUS.html) and choose a benchmark below **Begin**. Each starts at an existing Blood campaign checkpoint and accepts the normal swim, surge, brake, echo, and call inputs. The benchmarks can be played past their starting encounters. They keep separate in-memory progress so a campaign save is safe.

| Benchmark | Campaign entry | Original | Painted | Mesh | Hybrid |
| --- | --- | --- | --- | --- | --- |
| The Pool | Behind Glass | [Original](art/pool-before.jpg) | [Painted](art/pool-paint.jpg) | [Mesh](art/pool-mesh.jpg) | [Hybrid](art/pool-hybrid.jpg) |
| The Living Coast | The Returning Fish | [Original](art/coast-before.jpg) | [Painted](art/coast-paint.jpg) | [Mesh](art/coast-mesh.jpg) | [Hybrid](art/coast-hybrid.jpg) |
| The Abyss | The Hollow Sea | [Original](art/abyss-before.jpg) | [Painted](art/abyss-paint.jpg) | [Mesh](art/abyss-mesh.jpg) | [Hybrid](art/abyss-hybrid.jpg) |
| The Other Sea | The Ancient Waters | [Original](art/other-before.jpg) | [Painted](art/other-paint.jpg) | [Mesh](art/other-mesh.jpg) | [Hybrid](art/other-hybrid.jpg) |

For a direct comparison, append `#scene=pool&look=paint`, `#scene=pool&look=mesh`, or `#scene=pool&look=hybrid` to the local file URL in the browser. Substitute `coast`, `abyss`, or `other` for `pool`. `look=legacy` selects the earlier renderer in the new shell. The Original frames and recordings use the actual pre-change HTML. [Pool motion before](art/pool-before.webm) · [Pool hybrid motion](art/pool-hybrid.webm) · [Coast motion before](art/coast-before.webm) · [Coast hybrid motion](art/coast-hybrid.webm)

## What the previous renderer could do

The Blood movement already communicated inertia through acceleration, gliding, braking, and late reversal. In the rendered game, fluke pitch and the peduncle followed the stroke, but the whole animal was drawn with side-view Béziers. Turns narrowed that view and faded in a frontal ellipse. The eye patch, saddle, mouth, and fins were positioned in screen space. Their separate silhouettes and fixed gradients could only suggest self-occlusion or body lighting. A better illustration would improve a still frame. Maintained volume through bank and reversal required a different representation.

The background artwork already gave the coast color and atmosphere. Its lateral drift, foreground kelp, particles, weather, surface lines, and collision-aligned floor offered useful layers. The reuse of the reef under the pen made captivity read as a natural bay. The same bright teal and pastel waves persisted into the Hollow Sea, so depth was hard to judge by light alone. Per-metre slate facets and repeated kelp patterns sometimes read as a tiled edge. Water and spray conveyed the surface mechanically but shared little light with the animal. Large creatures borrowed scale from the framing, but their fixed 2D shading limited continuity across encounters. Several material and depth problems could be improved through composition alone. Refraction through glass, local cast shadows, shared light on terrain and characters, and real depth ordering across the entire scene would need additional rendering work.

The camera already kept the avatar and forward route in view, including at wide aspect ratios. During fast movement, guidance and encounter telegraphs matter more than a staged camera reveal. I kept the tracking and UI timing and evaluated each look with the same movement trace. A translucent control strip, restrained chapter text and breath warning remain legible at the tested desktop viewport. Small-screen gameplay was exercised with touch emulation, without a visual readability study across mobile sizes.

## What the comparisons showed

- **Painted.** The environmental redesign alone made captivity distinct, opened a legible swimming channel in the kelp, and gave the Other Sea a different spatial logic. It preserved the old animal's unusually bright markings, which remain easier to track in a few deep silhouettes. The squash and fade through a turn persisted. I retained this as a complete fallback and a comparison mode.
- **Mesh.** The same old coast and pen expose what the mesh does by itself. During a reversal, the rostrum, flippers, and flukes travel through depth in one continuous pose. The caudal bend and narrower peduncle do more for weight than adding a brighter highlight. The old environment still reads as a set of flat plates. This experiment tested a 3D animal in the real game. A full-3D environment, shared lights, and a world depth buffer were outside what it demonstrated.
- **Hybrid.** This is the default because the two experiments address different failures. Captivity has man-made repetition and amber markers. The Living Coast uses irregular kelp stands, a darker channel, and small moving schools at different depths. A separate abyssal painting and expanding pulse emphasize what an echo reveals. In the Other Sea, the distant stone hangs and curves overhead while particulate climbs through warm light. The tonal transitions develop as the player crosses the existing geography. That combination suggests a visual identity of recognizable marine anatomy set against increasingly unfamiliar geography.

The strongest evidence is in the Pool reversal and the differences in spatial character among the four benchmark frames. A true turn can appear unusually narrow for an instant, so the avatar can still lose readability in dark scenes. The inorganic foreground along the Ancient Waters encounter also reads noticeably flatter than the new animal and the suspended geography behind it. The final look establishes a direction and an economical workflow. It is a benchmark pass with uneven fidelity across the campaign.

## Art direction and reference study

- **INSIDE and Planet of Lana.** Playdead’s authored lighting and Wishfully’s willingness to preserve painted composition in a spatial scene suggested placing useful light in deliberate pockets. The Pool has a direction for its practical lights and a separate real-time body response. [Playdead lighting notes](https://blog.playdead.com/articles/the_lighting_of_inside/lighting_of_inside.html) · [Wishfully art and animation interview](https://www.gamedeveloper.com/business/exploring-the-art-and-animation-behind-hand-painted-odyssey-i-planet-of-lana-i-)
- **Ori and the Will of the Wisps.** Stylized palettes and multilayered space can remain coherent with 3D character art. Concentrate detail toward scene edges and reserve value separation around traversable space. [Moon Studios artists](https://www.cgmagonline.com/interviews/blending-art-and-music-with-ori-and-the-will-of-the-wisps/)
- **ABZÛ and Ecco the Dolphin.** A school shows the sea is inhabited when it moves as a group. A familiar animal and biological behavior give strange environments a point of reference. The coastal schools are ambient and the original interactive shoal remains driven by Blood. [Matt Nava on fish behavior](https://www.inverse.com/article/21362-abz-creative-director-matt-nava-interview) · [Ed Annunziata on nature and adventure](https://www.syfy.com/syfy-wire/ecco-the-dolphin-creator-interview-movie-remaster)
- **Shadow of the Colossus.** Monumentality is read relative to the controlled body, gaps in the frame, and movement. Preserve player agency through those reveals. [Fumito Ueda interview](https://shmuplations.com/ueda/)
- **Avatar: The Way of Water and Blue Planet II.** The apparent loss of color, changes in surface light, and the relation between a creature's movement and the surrounding volume matter more than a blanket blue tint. In the Abyss, sparse points and a moving echo do more to show the surrounding darkness than persistent shafts. [Wētā FX production account](https://www.wetafx.co.nz/articles/our-work-on-avatar-the-way-of-water) · [Blue Planet II camera field notes](https://www.youtube.com/watch?v=Gzt2qVR0T6c)
- **Marine natural history.** The model uses the field-guide relationship between a rounded melon, small eye forward of the white patch, dorsal saddle, pale throat, caudal peduncle, and notched horizontal flukes. The less exaggerated dorsal and asymmetrical poses favor a recognizable individual over an emblematic silhouette. [NOAA field-guide illustrations](https://repository.library.noaa.gov/view/noaa/49077/noaa_49077_DS1.pdf#page=16) · [NOAA anatomy](https://uat.oceantoday.noaa.gov/killerwhaleanatomy/welcome.html)

No reference-game content, film footage, music, or photographs are bundled through this study.

## Working pipeline

1. Frame the benchmark at its actual Blood checkpoint. Reserve open value space where swimming, obstacles, and companions must read. Take a matched frame before changing the art.
2. Author the distant environment as a wide plate. Keep foreground collision silhouettes, directional cues, and surface height in TypeScript. The four new assets use a restrained palette and simple painterly framing. Bake into WebP and compare at gameplay size before adding near-field detail.
3. Reuse the creature mesh and material. [orca-mesh.ts](../src/orca-mesh.ts) contains the metre-scale anatomical cross-sections, fin lofts, pigment shader, and water response. Pose follows the Blood stroke phase, effort, pitch and facing, with presentation-driven bank and brake. Companion orcas share the mesh at their existing scale and alpha. The hero is parametrically authored with analytic deformation. It has no external rig, authored motion clips, or photogrammetry.
4. Bind geography and effects in [scene.ts](../src/scene.ts). Distant plate motion, foreground kelp, bottom facets, fish schools, depth absorption, an approximation of caustics, and the shallow meniscus compose around the existing gameplay plane. WebGL renders the animal to a transparent tile at a capped resolution. Canvas composites the tile at the animal's original draw position, retaining landmark and effects draw order. A missing or lost WebGL context falls back to the vector animal.
5. Run the comparisons before propagating a choice across more of the campaign. The animal already applies horizontally to the existing cast of orcas. Other creatures and collision landmarks largely use their previous 2D art. The camera can move through the rest of the campaign with legacy plates. The tenable reuse here is a shared animal and selective art replacement, with one plate and a composition pass per studied environment.

The four WebPs were generated for ORCINUS using OpenAI image generation and resized from the originals to a maximum 1920 pixels wide. Source files are [Pool](../src/art-pool.webp), [Coast](../src/art-coast.webp), [Abyss](../src/art-abyss.webp), and [Other Sea](../src/art-other.webp). The original painting prompts described respectively a slate-cyan industrial oceanarium with amber lights, an open British Columbia kelp channel, a dark basin with distant ribs and bioluminescence, and suspended pale basalt with upward particles. The mesh and shaders were authored in this workspace. Existing painted backgrounds and original audio are from the previous build. The recordings are silent. The installed Blender snap could not start in this environment because its confinement launcher lacked a required capability. The editable loft was tested through the running game.

## Checkpoints and measurement

The exact pre-change standalone build is in Git at `c939227`. To recover a separate playable copy, run `git show c939227:build/ORCINUS.html > /tmp/ORCINUS-before.html` from the repo. `425ce82` remains the original Homecoming checkpoint. The new build embeds the same WASM bytes as `c939227`. `npm run display` rebuilds it from the TypeScript and assets with the checked-in WASM.

```sh
npm run display
npm test
npm run inspect -- --check
node tools/input.mjs
node tools/art-benchmark.mjs --full
node tools/art-benchmark.mjs --motion
node tools/art-benchmark.mjs --performance
```

Still captures step the browser clock at 60 Hz with deterministic input and particle seeds. They use the same viewport, input timing, and checkpoint in each renderer. The motion clips use the real browser clock and follow the same swim, reverse, glide, rise and echo inputs. Frame-time samples use 2.4-second real-time traces per setting and report observed animation-frame throughput and p95 interval. See [raw performance results](art/performance.json). The normal detail tests render at 1280×720. **Lower graphics detail** caps the canvas at 960×540 for the samples, cuts the mesh tile and particle cost, and disables the live shafts and creature caustics. The painterly look is available when the extra render pass is too costly.

The local CPU identifies as a Ryzen 7 5700U. The runtime exposes no Radeon render device and the Chromium figures use software graphics. They establish the actual cost in that environment. Hardware-accelerated Radeon performance and sustained late-campaign frame pacing remain unverified. This pass has no shared terrain depth buffer, real optical refraction, projected animal shadows, authored cinematic camera track, or independent creature animation library. The swimmer has a modeled turn, bend, and bank alongside the existing splash and breach events, but fine flipper articulation, physically lit contacts, full surface behavior, and variation between individuals remain limited.

## Pass 2 — Cohesive Hybrid Art Direction & Visual Production

Inspection of the initial hybrid frames (`pool-hybrid`, `coast-hybrid`, `abyss-hybrid`, `other-hybrid`) revealed four structural failures holding back artistic quality even with the new painted plates and 3D orca:

1. **Orca anatomy, markings & shading** (`src/orca-mesh.ts`). The dorsal fin was stiff and slightly sharp, the pectoral flippers were thin, the caustic pattern read like dry tiled scales, and dark scenes crushed the body into a flat silhouette. Replaced with higher-resolution lofted hydrofoils (fuller melon/rostrum profile, swept dorsal fin, broad rounded obovate pectoral flippers, wide notched tail flukes), authentic organic pigmentation (tapered teardrop eye patch, glossy dark eye with specular glint, swept pewter saddle patch, hourglass flank blaze, strictly masked ventral belly so flippers remain glossy black), dual-lobe wet specular, fast dual-wave analytic caustics, domain-matched Fresnel rim and seafloor bounce light, subsurface fin-edge translucency, and four individual variants (`0` hero, `1` falcate companion, `2` warm compact calf, `3` ancient spectral singer).
2. **Harsh geometric clutter in foreground & mid-ground** (`src/voyage.ts`). Flat boxy `coves()` rectangles with sawtooth teeth, jagged triangular roof/floor silhouettes, clip-art ammonite spirals, flat maroon `hunter()` triangles, and translucent crescent `migrant()` whales clashed sharply with the painted plates. Replaced with smooth collision-aligned geological strata monoliths with corner-blended rims and bioluminescent polyps, curved sculpted basalt roofs, pearlescent logarithmic-spiral ammonites with waving translucent arms, an articulated armored Dunkleosteus-inspired hunter with bony cranial plates and hinged shear jaw, a shaded abyssal leviathan with throat pleats and constellation mottling, weathered steel wrecks, crystalline glacial ice shelves, and soft shaded seals.
3. **Pool gallery, surface interface & volumetric atmosphere** (`src/scene.ts`). Replaced the misaligned flat gray bars along the top of The Pool with a recessed steel-and-glass observation gallery with glowing halogen lamps and a steel coping beam. Added feathered Gaussian-like volumetric light shafts (no razor-sharp cellophane edges), a pre-baked seamless procedural caustic web canvas dancing on shallow Pool and Living Coast floors, smooth layered kelp with pneumatocyst bladders, shimmering fusiform fish schools, translucent pulsing abyssal jellyfish with gossamer tentacles, a wet-specular weathered training buoy on a sagging tether, seafloor contact shadows beneath swimming orcas, continuous fluke-tip vortex bubble ribbons, and layered luminous acoustic echolocation rings.
4. **Software-renderer efficiency pass**. After initial Pass 2 builds dropped SwiftShader throughput to 22–30 FPS at `1280×720`, replaced nested `vnoise()` fragment caustics with a fast dual-wave analytic interference formula, capped WebGL tile size at `320px` (`192px` low), removed an extra full-screen `multiply` composite pass, and replaced per-jellyfish radial gradient allocations with layered soft halos.

### Verification & measured SwiftShader performance (Pass 2 final)

All 18 Blood simulation tests (`npm test`), the full 22-chapter campaign check (`npm run inspect -- --check`), keyboard route/pause/reload, and emulated gamepad/touchscreen checks (`node tools/input.mjs`) passed with zero console or page errors. Real-time 2.4-second Chromium SwiftShader samples (`docs/art/performance.json`):

| Scene | `before` 1280×720 | `hybrid` 1280×720 | `before` 960×540 (`low`) | `hybrid` 960×540 (`low`) |
| --- | --- | --- | --- | --- |
| The Pool | 49 fps (p95 33.4 ms) | 36 fps (p95 33.4 ms) | 60 fps (p95 16.7 ms) | 60 fps (p95 16.8 ms) |
| The Living Coast | 57 fps (p95 33.2 ms) | 26 fps (p95 50.0 ms) | 60 fps (p95 16.8 ms) | 42 fps (p95 33.4 ms) |
| The Abyss | 53 fps (p95 33.3 ms) | 37 fps (p95 33.4 ms) | 60 fps (p95 16.8 ms) | 60 fps (p95 16.8 ms) |
| The Other Sea | 59 fps (p95 16.8 ms) | 33 fps (p95 33.4 ms) | 60 fps (p95 16.7 ms) | 54 fps (p95 33.3 ms) |

*Note*: The `hybrid` motion recordings (`pool-hybrid.webm`, `coast-hybrid.webm`) were captured just prior to the final fast-shader optimization pass; stills and performance figures reflect the final `build/ORCINUS.html`. Hardware-accelerated Radeon GPU pacing remains to be measured directly on the target laptop display.

### Recoverable checkpoints

- Pre-art-discovery baseline: Git commit `c939227` (`git show c939227:build/ORCINUS.html > /tmp/ORCINUS-before.html`).
- Previous Pass 1 hybrid backup (outside repo): session scratch backup `prev-hybrid/ORCINUS.html` and `prev-hybrid/*-hybrid.jpg`.
- Pass 2 final bundle: `build/ORCINUS.html` (2.3 MB offline single-file HTML; Blood WASM unchanged).

### Remaining opportunities

- Convert the armored `hunter` predator and giant `spiral` ammonite to shared WebGL 3D meshes matching the orca pipeline for full turn/bank volume in combat encounters.
- Author dedicated painted plates for the remaining campaign chapters (Storm, Whale Fall exterior, Ice Shelf) to extend the same art-direction ceiling horizontally across the entire voyage.
- Validate frame pacing and color balance directly on hardware-accelerated Radeon graphics.

