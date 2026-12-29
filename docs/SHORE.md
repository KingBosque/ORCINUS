# The Far Shore · development ledger

The [Returning Bluefin checkpoint](https://github.com/KingBosque/ORCINUS/tree/checkpoint/returning-bluefin) ends at Homecoming. This build keeps that journey and turns the reunion into a second departure. The owner evaluated The Pool. The rest is a playable first draft awaiting player feedback.

## Continuous route and spoilers

The pen, coast, two hunts, wreck routes, whale fall, nursery, hunter, singer, ice and calf are covered in [Homecoming](CAMPAIGN.md) and [Passages](PASSAGES.md). The earlier tests and state sizes in those files describe older builds. From Homecoming swim right. Old chapter 12 saves start at the reunion. The dropdown offers separate chapter replays. Choose Campaign to resume your normal game.

| Passage | What to try |
| --- | --- |
| Where Giants Surface | [Dive through the orange line](tether.jpg) to free a great whale. Come back up, take a run from depth and [clear the net](leap.jpg) diagonally, or slip below the bottom weights. Watch the [calf](taken.jpg). |
| The Smoking Strait | Fill your lungs. Dive through the red upwelling and swim east below the long basalt roof. Ride the pale column up before the sill. |
| Graveyard of Songs | Ping between the [two calls](voices.jpg). The long return reveals the Borrower. Call beside the other singer. Wait quietly after the answer, then cruise without surging, or sprint all the way past the pursuing mouth. |
| The Mountain That Swims | The rib openings pulse in opposition. Look ahead to the bright ends. Steer vertically against the changing drift and cross just as the gap reaches you. |
| The Perfect Bay | The pod keeps looping. Swim to the glass, turn west and hit the orange training float at speed. Watch the pod leave the enclosure. |
| The Last Migration | Dive under the first arch, rise over the central reef and dive again. Calling buys three seconds against the tide, six with the rescued whale. A missed turn resets this chase locally. |
| The Eternal Aquarium | Draw the Witness's tracking line across the captive calf at the depth of the golden cage. Once the line locks, dodge vertically. Its own cast splits the prison. Use the same dodge to approach the face. Ping, wait for the returning sound and surge east into the [bright moving seam](heart.jpg). Go back to the broken cage and call. |
| The Passage of Whales and The Far Shore | Swim through the opening with the released animals. Surface to the east. The ending stays playable. You can swim and breach with the calf after the closing caption. |

## Choices and limits

The story treats the Witness as a keeper of vanished seas. A familiar voice, a trapped calf, repeating turns, a training float and glass that spreads into the living world tell the story. The player can undo the prison without killing its maker. The purpose of the Witness and its fear of extinction may still be hard to infer. This is an original fiction. It makes no claim to depict a particular people's cosmology, sacred beings or practices.

I combined the proposed regions and changed their order. Kelp and prehistory occur on the first journey. The second crossing reuses the earlier relationship between deep water, strange sound and respiration. The last migration uses a local rewind to avoid replaying the bay. No health bars or extra attack buttons were added. I retained the 2D collision plane, existing mesh and layered art. New animals and landmarks mix painted backdrops with procedural drawing. Currents, the tide, acoustic timing, the moving gaps and attack phases run in Blood. Scenery animation and companion formations are largely authored. Companions can overlap terrain, the ribs use thin collision planes, and a few puzzles strongly favor knowing the route. The paired calls are scripted. There is no full learned dialect, grapple system, branching finale or independently simulated ecosystem.

First tests failed when charging the exposed face without dodging a second cast. The replay now baits that cast. The first camera crop hid the lower singer, so the view now biases toward the space between both sources. The game uses procedural sound effects. No music file was available for integration.

## Reproduction

- Run the [build commands](../README.md#build-from-source). With Node 22, run `node tools/sim.test.mjs` for individual checks. Three full routes use steering and actions only. Their scripted steering knows positions and timings. The direct salmon route took about 283 simulated seconds. That is a lower-bound example with rehearsed decisions, not a playtime estimate.
- Run `npm run inspect -- --check` to replay a keyboard route in the offline HTML with a stepped clock and exercise pause, reload, Continue and New journey. Add `--low` to exercise the lower-detail renderer. Omit the flags to update the late campaign images. `node tools/chapters.mjs` checks late chapter selection, retry, isolation and a legacy save. `node tools/input.mjs` emulates touch and gamepad in the opening. `node tools/performance.mjs 19` samples the final arena. The hardware target and physical controllers need separate testing.
- The TypeScript adapter allocates 192 doubles. Slot 108 is the chapter. Slots 160–180 are named in [sim.ts](../src/sim.ts) and used in [shore.blood](../engine/shore.blood). When changing a passage, keep landfall, hull, bearing, title and route in sync. Saves reconstruct entrances and carry selected outcomes, including the giant. They do not preserve exact coordinates, pursuit clocks or mid-boss progress. Adding a Blood file also requires copying it to the temporary build in the controller comparison.
- First-play questions include whether players understand the second voice, notice the calf's capture, connect the orange float to the pen, and recognize the lock before the cast. Test on a narrow display as well as widescreen.

## Reference notes

I used [Ed Annunziata's interview](https://gamingfurever.com/editorials/sef-s-interview-with-ed-annunziata-game-designer-of-ecco-the-dolphin), the [sonar map archive](https://www.eccoonline.net/sonar-maps/), [SEGA's sequel manual](https://www.sega.jp/genesismini2/assets/manual/pdf/US_Ecco-The-Tides-of-Time.pdf) and a [longplay description](https://www.youtube.com/watch?v=WcAHjSKcwOs) to compare momentum, changes of scale and the risk of opaque progression. I reviewed written material, including [Spencer Nilsen](https://www.sega-16.com/2008/12/interview-spencer-nilsen/) and [Tim Follin](https://yacinesynapsas.com/interview-tim-follin/) interviews. I did not play through the reference games or review their footage directly. No game assets or soundtrack passages were imported.

[NOAA Fisheries](https://www.fisheries.noaa.gov/species/killer-whale) informed the separation of learned calls and click returns. [Surface behaviors](https://seaworld.org/animals/all-about/killer-whale/behavior/) informed the calf's paired breach. [Playdead's lighting article](https://blog.playdead.com/articles/the_lighting_of_inside/lighting_of_inside.html) informed local pools of light for interactive objects. I retained the pinned Blood compiler after checking its [targets](https://github.com/anomalyco/blood/blob/dev/docs/targets.md) and [Wasm examples](https://github.com/anomalyco/blood/blob/dev/bench/wasm/README.md).

## Performance sample

In headless Chromium, the opening measured 27 fps at 1280×720 and 43 at 960×540. The crowded Witness arena measured 14–15 fps at 1280×720. Moving supporting animals drawn by landmarks to the existing painted renderer on low detail improved the 960×540 arena sample from 18 to 36 fps. The hero keeps the mesh when WebGL is available. These are short samples on this host. They are sensitive to browser configuration, GPU acceleration and competing processes.
