# The hidden passages

Homecoming is preserved at [425ce82](https://github.com/KingBosque/ORCINUS/tree/checkpoint/homecoming). The opening, whale fall, amber predator and ice finale carry forward. This pass changes four stretches in the continuous campaign. The old campaign notes describe the checkpoint.

## Route spoilers

- **Returning Fish.** Surge through the herring after answering the wild orca. When the red salmon breaks away, call again. Your companion turns toward the net and the salmon doubles back into shallow water. Intercept it at speed. Give yourself room to accelerate if you miss.
- **Broken Coast.** At the end of the first hull, rise through the gap to cross the ridge and breathe, or dive into the trench below. Strike the orange snare near the seal with a running start. The lower current runs east under the shelf. Stay below the submerged beam and climb beyond it. Both paths meet before the canyon.
- **Hollow Sea.** The upper passage overlooks a flooded nursery. Try either shaft. Brake beside the blue ray for two seconds. Ping close to the pink ray. Dive through the west opening below the second shelf and call beside the golden ray. You can meet them in any order. Take all three back up and ping the high curtain. The second opening is low.
- **Far Shoal.** Swim around the eastern tip of the overhang, dive, then turn west beneath it. Call beside the glowing singer. Move east in short stages, calling from within 32 metres. Wait for it to catch up. Rise east of the overhang and call it up before addressing the pod again.

[Salmon](salmon.jpg) · [Seal](seal.jpg) · [Nursery](nursery.jpg) · [Singer](singer.jpg)

## Production notes

Blood owns the new shelf collisions, the countercurrent, the turn and capture, ray responses, and the singer's last heard position. TypeScript draws the bodies, offers contextual clues and plays responses. The single-file build and controls are unchanged in format. Chapter saves remain compatible. A retry reconstructs a chapter entrance, so individual rescues and partial ray progress within that chapter can reset.

All 15 simulation checks passed. The lower-route input replay took 144.4 simulated seconds from the pen through the paired breach, compared with 88.9 in Homecoming. The separate upper-route check crosses the wreck without releasing the seal. Headless Chromium replayed the lower route in the standalone file, then exercised pause, reload, Continue and New journey. Run npm test and npm run inspect as described in the README.

These are scripted routes with known turns. They establish reachability, not first-play pacing. The salmon turn is scripted. Ray followers can overlap rock as they trail the orca. The singer steers toward the last call with a simple shelf constraint and can lose contact if you swim too far ahead. The seal rescue changes the route locally without a later story consequence. The next useful playtest is whether the two shafts and the singer's hearing range are readable without guidance.

## The great spiral

[Hidden Passages](https://github.com/KingBosque/ORCINUS/tree/checkpoint/hidden-passages) preserves the version above. The Pool remains the owner-validated experience. This pass treats Homecoming as a short introductory adventure and keeps its ending.

- **Stand your ground.** Call near the amber, wait about a second into the wind-up, then surge left along the charge line. A glancing or slow approach risks knockback. Dodging still works. A counter scatters the hunter and wakes the [giant ammonite](spiral.jpg) to the west.
- **Drive it.** Get within about ten metres on its left and ping. Catch up and repeat. A pulse on the wrong side sends it west. A slow collision makes it rebound from the amber. Follow it through the breach.
- **Make a passage.** Wait above the spiral over the reef and ping again. Dive through the [new shaft](shaft.jpg). Call beside the singer, then call from halfway up and again above the reef. Answer the pod to the east. The longer eastern rescue route remains available.
- **A familiar face.** The [seal](scout.jpg) scouts the ice ahead of you. Call under the first shelf near the calf. After the seal taps the crack, even an ordinary upward swim can open it. Without help the original surge works.

The first version dropped the spiral at the wall. Keeping it through the next encounter made the same directional ping a way to change geography. The horizontal drive and vertical dive are authored separately. The shell moves on fixed axes, can overlap the player and only reacts to nearby pulse emission. The counter favors a level westward run. The seal can be hard to see against bright ice. Followers still use simple constraints. First-time readability needs human playtesting.

Blood now uses 152 doubles. Slots 144–149 hold shell position and speed, seal position and tap, and shaft age. Retry reconstructs entrances. The seal rescue, shell crossing and broken reef are stored alongside the chapter when local storage works. Partial drives and singer progress reset. Old chapter-only saves select the original route.

Verification included 18 simulation tests with both full paths and incorrect pulse directions, standalone Chromium keyboard replay, pause, saved flags, reload, Continue and New journey. Gamepad and touch emulation reached the gate. One headless opening sample measured 45 fps at 1280×720 and 60 at 960×540. These checks establish reachability and local performance only.

## The returning bluefin

The shallow shoal still leads to the salmon. To try the alternative, answer the wild orca and dive into the western kelp under the shoal. Call below 22 m and wait about five seconds at the depth of the striped bluefin. Your partner has to reach the eastern edge before the fish does. Surge east through the fish as it turns. If it dives under you, circle west and try again. Surface and follow the other whale to the net.

Below the second shelf of the Hollow Sea, meet the golden ray. A [striped apparition](apparition.jpg) appears here only after a successful deep hunt. Echo directly below it and launch upward a second later. Its passage briefly lets a fast strike [open the shelf](chimney.jpg) beneath the pink ray. Missing the timing restores the apparition. The original western route always works.

Both hunts rejoin the same wreck and continue through Homecoming. A chapter save remembers the catch. Retry rebuilds the shelf and resets partial hunts. The visual benchmarks remain separate. The prior GitHub build is preserved at checkpoint/great-spiral.

Blood owns the basin, pursuit, turn, impact and shelf collision. The 160-double interface reserves 150–155 for this encounter. Match split shelf spans in passage and coves. The existing floor sampler draws the new basin directly. The fish follows a fixed lane and dives on a missed ambush. An earlier instant reset concealed the escape. Kelp marks the approach and the slow approach suppresses flight west of the lane. Individual fronds have no collision. The return is an authored apparition, not a simulated ecosystem.

Verification covers three complete input routes, an unsupported chase, a premature upward strike and browser replay with saved catch and reload. Assess whether a new player discovers the deep lane and times the second strike without reading these notes.
