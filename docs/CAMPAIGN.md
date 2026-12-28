# Homecoming · first campaign pass

This record covers the continuous game after [The Pool](https://github.com/KingBosque/ORCINUS/tree/checkpoint/the-pool). The earlier [discovery record](DISCOVERY.md) and breach, gate, coast and deep screenshots describe that baseline. Its local tag is `pool-v0.1`. The local tag `first-migration` preserves the intermediate journey ending at the passing pod.

## Route and design decisions

The owner approved the animal, movement foundation, captive origin, wild return, supernatural ambition and Blood / TypeScript split. This particular route, the characters, the return through the ice and the local save design are provisional creative choices. The extraordinary events are original fiction. No traditional sacred names, imagery or narratives are used.

1. **Behind Glass.** The pen, float and gate use the tested movement model. An echo in the pen draws a second low answer from below the floor.
2. **Beyond the Gate.** The tide carries the swimmer away from the enclosure. Call in open water. A second orca answers and moves to the far side of the herring.
3. **The Returning Fish.** Surge headfirst through the turning school. One fish is taken. The companion goes to the orange float and draws up the net. Missing the first pass leaves the hunt available.
4. **The Broken Coast.** Follow the hull lights down, climb over a ridge for air, then dive beneath the second wreck. The adverse current pulses. Echoes indicate the next opening. The companion stays behind.
5. **The Whale Fall.** Catch a breath before diving into the canyon. Echolocate near the skeleton and wait for the return. The sound from the pen recurs. Call close to the skull, then follow the light under the cliff.
6. **The Hollow Sea.** The dark passage fills with light. The player can remain below the ceiling and hear changes in the soundscape. Echoes part two curtains at different heights. Breath recovers gradually here and starts depleting again on the far side of the crossing.
7. **The Ancient Waters.** An armored hunter commits to the line of a call and can also attack on its own. Lure it close to the amber barrier and change depth during the wind-up. A hit knocks you back and the animal circles for another pass.
8. **The Far Shoal and The Great Departure.** Call among the passing animals to draw out the immense whale. Swim east and up with the returning procession.
9. **Under the Ice.** Trace the calf's calls to a narrow patch of ice. A gentle ascent stops against it. Dive and build enough vertical speed to break it with your head. Let the calf breathe, then call.
10. **Two Shadows and Homecoming.** Lead the calf east under the last shelf. Wait together at the surface in the open bay. The reunion leaves control with the player. Try breaching again.

![Reunion](pair.jpg)

## Engineering and verification

Blood advances at 120 Hz. Movement, contact resolution, shoal and sound are in `sea.blood`. Passage geometry, the hunter, calf, milestones and restore logic are in `journey.blood`. The shared buffer grew from 108 to 144 doubles. The original movement and fish slots are stable. TypeScript reads events, paints layered scenery, generates effects, and persists only a milestone number. Blood reconstructs safe starting positions. A resume trades exact position and creature timing for a known entry point. The renderer samples the same bed and roof that constrain the hull. Some landmarks still share hand-authored coordinates between engine and display.

- The baseline HTML and module matched the archived digests. All eight original checks and browser input checks passed before changes. The previous deep restoration fixture moved with the crossing. The western pen movement and breach checks remain in the suite.
- All 14 current checks passed, including slow versus fast ice contacts, hunter knockback, delayed skull response, breath across the return, and restore checks on 12 milestones. The restore check caught closed curtains behind later checkpoints. Restoring their state fixed the failure.
- A controller trace ran from reset to the paired leap in 88.9 simulated seconds using steering, surge, brake, ping and call. It knew the route and used no warps or state writes. The same sequence replayed through keyboard events in the standalone HTML in headless Chromium. Pause, reload, Continue and New journey passed. The images linked here are gameplay captures. The browser replay uses a synthetic clock.
- A short landscape touch check found a noninteractive bar covering Begin. After correction, emulated touch and gamepad each passed the gate and paused. Physical devices and audible mix quality still need hands-on evaluation.
- A separate real-time headless Chromium sample on the Ryzen 7 5700U averaged 46 fps at 1280×720 and 60 fps at 960×540 low detail, with 95th percentile frame intervals of 33 and 17 ms. This measured the first 4.6 seconds at each setting, not the whole game or guaranteed GPU performance.
- Repeat builds on this machine produced the same SHA-256 values. HTML `bc6814238248289589f318429c2372eb8428a6a47930e32b65e1f84d3c39fe03`. Wasm `8d5d21afc523c86964730dc3b0f4a40069843a1f15baed1a81b2c80c7172ed39`. Commands are in the [README](../README.md).

## Critical review

The paired leap and the ice strike give the opening's upward surge two later meanings. The whale fall connects a familiar sound to a new place. The current route is short and mostly eastbound. Its milestones are encounter beats, not full-length levels. The hunt has one catch and a scripted net response. The two curtains repeat the same solution. The hunter has one attack. The final pod mirrors movement with limited pathfinding. The calf has no independent air budget. Crossing back over long distances can leave guidance pointing to an already visited landmark.

The silhouette, parallax and painted environments carry much of the presentation. Repeated wreck panels, ice facets, fin clipping, abrupt turns and flat creature profiles are still visible. The giant is a staged apparition. There are no recorded calls, score, full campaign narrative or final production assets. Before adding another region, observe first-time players finding the shoal, judging the hunter's wind-up, and waiting for the calf. The known-route replay cannot establish pacing, intuitive discovery or enjoyment.
