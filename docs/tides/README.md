# The watching sea

[Play offline](../../build/ORCINUS.html) · [Checkpoint and source](https://github.com/KingBosque/ORCINUS/tree/checkpoint/song-in-two-seas)

Download the HTML and open it in a browser. The normal route runs from the Pool to the Far Shore. Chapter replay gives direct access without changing your save. Swim with arrows or WASD, hold Shift to surge, Space to brake, E to echolocate and Q to call.

## What to look for

The lighthouse sweeps through rain above the wreck. A fork of lightning behind it precedes the rumble. The Whale Fall has a second, distant spine in drifting snow. Cold light bends around the shaft of the Hollow Sea. In the Ancient Waters, cut across the new formation of rays. The wave from E catches their wings in sequence.

Under the ice, look through the air gaps at the moon and moving curtains of light. The last part of the crossing changes the aurora to violet. High paired notes accompany the shelf. Other members of the pod pass below the family at Homecoming. A summit throwing sparks and rows of glowing chimneys mark the Smoking Strait.

At the mountain, compare swimming quietly with sending a ping. The eyelids lift and an answering low sound follows. This is an encounter with an animal at landscape scale. You still navigate the moving gaps. The eye adds no new gate, attack or boss.

In the Perfect Bay, an echo of the living flight moves back and forth in the same water. The pattern returns in rose during the Last Migration. Intervals from the ice play in reverse. In the Aquarium, watch the lenses around the animals and the light behind the guardian during its gaze. When the animals are freed the lenses disappear. Rays rejoin the escaping procession.

## Matched frames

The Pool received a restrained light pass. I kept the existing gate and grove, sunset migration, singing whale and inverted ending as visual anchors. The comparisons include those controls. Chapter openings show only one depth and one moment of a moving composition.

| Replay | Previous | Current |
| --- | --- | --- |
| Behind Glass | ![Behind Glass before](chapter0-before.jpg) | ![Behind Glass after](chapter0-hybrid.jpg) |
| Beyond the Gate | ![Beyond the Gate before](chapter1-before.jpg) | ![Beyond the Gate after](chapter1-hybrid.jpg) |
| The Returning Fish | ![The Returning Fish before](chapter2-before.jpg) | ![The Returning Fish after](chapter2-hybrid.jpg) |
| [The Broken Coast · motion](chapter3-hybrid.webm) | ![The Broken Coast before](chapter3-before.jpg) | ![The Broken Coast after](chapter3-hybrid.jpg) |
| The Whale Fall | ![The Whale Fall before](chapter4-before.jpg) | ![The Whale Fall after](chapter4-hybrid.jpg) |
| The Hollow Sea | ![The Hollow Sea before](chapter5-before.jpg) | ![The Hollow Sea after](chapter5-hybrid.jpg) |
| The Ancient Waters | ![The Ancient Waters before](chapter6-before.jpg) | ![The Ancient Waters after](chapter6-hybrid.jpg) |
| The Far Shoal | ![The Far Shoal before](chapter7-before.jpg) | ![The Far Shoal after](chapter7-hybrid.jpg) |
| The Great Departure | ![The Great Departure before](chapter8-before.jpg) | ![The Great Departure after](chapter8-hybrid.jpg) |
| [Under the Ice · motion](chapter9-hybrid.webm) | ![Under the Ice before](chapter9-before.jpg) | ![Under the Ice after](chapter9-hybrid.jpg) |
| An Opening | ![An Opening before](chapter10-before.jpg) | ![An Opening after](chapter10-hybrid.jpg) |
| Two Shadows | ![Two Shadows before](chapter11-before.jpg) | ![Two Shadows after](chapter11-hybrid.jpg) |
| Homecoming | ![Homecoming before](chapter12-before.jpg) | ![Homecoming after](chapter12-hybrid.jpg) |
| Where Giants Surface | ![Where Giants Surface before](chapter13-before.jpg) | ![Where Giants Surface after](chapter13-hybrid.jpg) |
| The Smoking Strait | ![The Smoking Strait before](chapter14-before.jpg) | ![The Smoking Strait after](chapter14-hybrid.jpg) |
| Graveyard of Songs | ![Graveyard of Songs before](chapter15-before.jpg) | ![Graveyard of Songs after](chapter15-hybrid.jpg) |
| [The Mountain That Swims · motion](chapter16-hybrid.webm) | ![The Mountain That Swims before](chapter16-before.jpg) | ![The Mountain That Swims after](chapter16-hybrid.jpg) |
| The Perfect Bay | ![The Perfect Bay before](chapter17-before.jpg) | ![The Perfect Bay after](chapter17-hybrid.jpg) |
| The Last Migration | ![The Last Migration before](chapter18-before.jpg) | ![The Last Migration after](chapter18-hybrid.jpg) |
| [The Eternal Aquarium · motion](chapter19-hybrid.webm) | ![The Eternal Aquarium before](chapter19-before.jpg) | ![The Eternal Aquarium after](chapter19-hybrid.jpg) |
| The Passage of Whales | ![The Passage of Whales before](chapter20-before.jpg) | ![The Passage of Whales after](chapter20-hybrid.jpg) |
| The Far Shore | ![The Far Shore before](chapter21-before.jpg) | ![The Far Shore after](chapter21-hybrid.jpg) |

## Production notes

[Blood](../../engine/procession.blood) extends the read-only presentation sample with six environmental values and sixteen wing poses. Each pose includes separate leading and trailing motion, local displacement, pitch and the strength of the arriving sonar wave. It uses the current ping age, surge, depth and clock. Sampling twice cannot advance a creature. The field has 1,582 doubles. [The adapter](../../src/sim.ts) and both compiled outputs were updated together.

[TypeScript](../../src/tides.ts) paints the distant scenery in code. The four-entry canvas cache holds static ridge lines, the radial iris, chimneys and galleries while the lids, beam, light and animals move independently. Both detail modes retain the landmarks. Low detail reduces the ray formation, shafts and drifting particles. The [lenses](../../src/voyage.ts) use the existing release state. The [procedural score](../../src/audio.ts) leaves space for calls and uses the existing music switch.

In the first render the pupil sat under the player, the ribs competed with the existing skeleton, and the old purple wash hid the Aquarium architecture. I moved the iris off centre, lowered and dimmed the bones and reduced the wash behind the attack cues. The extra pod and rays are distant choreography. They cannot be caught, and the eye does not track individual prey. The ice still shares a single skyline across adjacent chapters and some facets repeat. New lighting and acoustic cues leave the existing story, steering, respiration and save layout in place.

## Reproduce

Use the [normal build instructions](../../README.md#build-from-source) with the checkpoint commit available locally. The art tool reads the previous standalone directly from Git. Stills use seeded inputs at fixed time steps, motion uses wall time and the video recorder omits audio. The benchmark writes into this directory unless redirected with ORCINUS_ART_OUT.

```sh
npm run build
node tools/sim.test.mjs
RADEON=1 node tools/inspect.mjs --compact --check
RADEON=1 node tools/art-benchmark.mjs --tides
ONLY=hybrid RADEON=1 node tools/art-benchmark.mjs --tides --motion
RADEON=1 node tools/art-benchmark.mjs --tides --performance
```

## Verification and limits

The simulation suite covered deterministic poses, the sonar front, gaze reset, the campaign routes and audio buffers. The compact scripted keyboard route reached the Far Shore, paused and reloaded. Score scheduling and emulated controller and touch checks passed. Motion review exposed an oval moon during breaches. After that replay I fixed the skyline scale, rebuilt and recaptured the affected chapters. These are technical checks and visual review by the developer. Human readability, enjoyment and sound balance remain unverified.

The [first timing run](concurrent.json) overlapped the keyboard replay. The [repeat](performance.json) ran without another browser test. Both sample 2.4 seconds of animation callbacks per chapter and setting, full at 1280 × 720 and low at 960 × 540. The figures below are fps from the repeat. They include neither startup nor a full encounter. Other machine activity, including file transfers, can affect timing. This pass did not benchmark software rendering.

ANGLE (AMD, AMD Radeon Graphics (radeonsi renoir ACO), OpenGL 4.6 (Core Profile) Mesa 25.2.8-0ubuntu0.24.04.5)

| Scene | Full before | Full after | Low before | Low after |
| --- | ---: | ---: | ---: | ---: |
| Broken Coast | 45 | 53 | 60 | 60 |
| Under the Ice | 37 | 44 | 55 | 59 |
| Mountain | 55 | 55 | 60 | 58 |
| Aquarium | 53 | 59 | 60 | 60 |
