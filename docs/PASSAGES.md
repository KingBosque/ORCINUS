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
