# First playable study

The confirmed direction is a captive orca returning to a wild sea, with physical swimming and an eventual break from the ordinary rules of respiration. Blood owns the game, TypeScript presents it. The rehabilitation pen, automatic release, companion, luminous basin, duration of a breath and tuning below are provisional choices for a single continuous study.

## What informed the design

[SEGA's original Ecco manual](https://www.sega.jp/genesismini2/assets/manual/pdf/US_Ecco-the-Dolphin.pdf) separates cruising, a short charge and a directional song. The [sonar map archive](https://www.eccoonline.net/sonar-maps/) traces a progression from sheltered water to alien machinery. [Player commentary](https://www.buzzsprout.com/1726646/episodes/8789938-ecco-the-dolphin-with-sparky-lurkdragon) describes the combination of musical beauty, air pressure and punishing difficulty. Here the gate changes what a pulse can reach. A held surge powers a leap or a physical strike. The route to air stays open. No levels, assets or music were taken from the reference game. This was desk research, with no direct playthrough or frame analysis of footage.

[Fish and colleagues on phased cetacean motion](https://www-dr.wcupa.edu/sciences-mathematics/biology/fFish/documents/2003MMS-Stabilization.pdf) informed the quiet head and more active peduncle. [NOAA Fisheries on orcas](https://www.fisheries.noaa.gov/species/killer-whale) informed the distinction between clicks and social calls, and the choice to let another animal affect the shoal. The sound effects are invented. The encounter in the basin is fictional and makes no claim to represent a specific cultural tradition.

## Controller comparison

The same input trace ran against three compiled Blood variants. Each speed is measured after 0.5 seconds from rest. Reversal measures time to change the sign of horizontal velocity after cruising. Glide measures speed retained 0.5 seconds after releasing a surge.

| Variant | Cruise m/s | Reverse ms | Surge m/s | Glide |
| --- | ---: | ---: | ---: | ---: |
| Nimble | 6.34 | 133 | 16.56 | 24% |
| Heavy | 3.59 | 383 | 4.75 | 93% |
| Shipped | 5.63 | 300 | 13.14 | 66% |

The heavy variant couldn't launch after this short run-up. The nimble variant shed most speed before a glide could carry the player far. The selected version uses speed-dependent steering, a capped acceleration and deliberate braking. A launch requires more than 7 m/s upward at the surface. Airborne input has no steering authority. Only a player can judge whether the reversal and the long arc feel right.

## Integration and evidence

The [Blood FFI guide](https://github.com/anomalyco/blood/blob/v0.0.25/docs/guide/ffi.md) describes native shared libraries and wasm32 exports. The Linux x86-64 release archive matched its published SHA-256. A small probe wrote 7.5 into host-readable memory. The game uses the verified WebAssembly path. No native game binary was built.

The module exports reset, step and floor_at alongside its runtime. One 108-double buffer holds state, including ten six-value fish records from slot 48. Each Blood step advances 1/120 second. TypeScript schedules whole steps, reads events at each tick and draws a layered Canvas scene. A browser stall beyond 125 ms drops excess elapsed time. The app pauses when it loses focus. Decorative fish and particles have no collision authority.

- Eight Node checks passed against the Wasm module, including matching state at 30 and 144 Hz, 60,000 changing-input ticks, body contacts, breath, delayed responses, fish impulse and breach physics.
- The packaged file ran locally in Chromium. A scripted swim covered the pen, leap, gate, shoal, call and deep water, then paused and restarted without page errors. Representative frames were inspected. Revisions removed a rope behind the title, varied the kelp, added airborne droplets and corrected a contour across the large animal.
- Simulated gamepad and touch input each reached the gate and paused. Physical controller feel, actual touch hardware and audible mix quality remain unverified.
- On the Ryzen 7 5700U under Ubuntu, a 4.6 second headless Chromium swim averaged 42 fps at 1280×720 and 60 fps at 960×540 low detail. The 95th percentile frame intervals were 33 and 17 ms. This measures browser frame delivery over a short route. GPU acceleration and sustained desktop performance were not established.
- Consecutive local builds matched byte for byte. SHA-256 for the standalone file was `cfe31415da6af524297ef1aa06b6dd76285de5fc188dcef881d731123988ca6d`. The engine was `07b8391dcdec992e8facde5fb97cfe0da39d48795b012de3d4261b1a24e94adb`.

## What needs another pass

The side silhouette reads more clearly than the brief head-on turn. Deformed contours and layered fins approximate volume. A stronger turn needs more intermediate poses and better occlusion. Three circles protect the trunk, so flukes can clip rock. A fast approach can stop against the gate while it lifts. The backdrop covers a long stretch and repeated features can weaken the sense of distance.

The shoal scatters and can be struck, but there is no feeding loop. The second animal is a simple guide. A pulse highlights one selected return, with no occlusion solver. The luminous crossing is reversible and restores breath locally. The giant is a visual and acoustic apparition. The western and eastern ends of the world are hard boundaries. There is no campaign, remapping interface or recorded soundtrack.

The next useful playtest is to watch someone discover a breach without prompting, reverse into a small target, and follow the answer below the sill. Then use the existing fish and companion to teach a coordinated hunt through imitation.
