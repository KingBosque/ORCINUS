# ORCINUS
### The Whale of the Underworld

[**Download the playable build**](https://github.com/KingBosque/ORCINUS/raw/refs/heads/main/build/ORCINUS.html)

Save the HTML file and open it in a modern browser. The whole game runs offline. If you have the repository, double-click `build/ORCINUS.html`. Chromium on Ubuntu is the tested target.

![A breach over the coastal enclosure](docs/breach.jpg)

This is a short, open-ended movement prototype. You begin in a coastal rehabilitation pen. Try nudging the orange float, then hit it at speed. Dive and surge upward for a running start on a breach. Follow the lifting gate to the right. Once outside, call and watch how the other orca responds. Beyond the shoal, follow the sloping bottom into deeper water.

There is no mission timer, save game or ending. You have about 100 seconds of air in ordinary water. Surface to breathe. Exhaustion returns you to the surface near the pen.

| Action | Keyboard | Standard gamepad |
| --- | --- | --- |
| Begin | Enter | A |
| Swim | WASD / arrows | Left stick |
| Surge | Hold Shift while steering | RT |
| Precision / brake | Hold Space | LT |
| Glide | Release movement keys | Release stick |
| Echolocate | E | X |
| Call | Q | Y |
| Pause / resume | Esc | Menu |
| Mute | M | Pause settings via pointer |

Touch devices get a stick and four buttons. Pause for a steady camera, lower graphics detail, sound and breath display. A low breath warning remains visible when the gauge is hidden. Keyboard users can tab through settings.

[Pen](docs/pen.jpg) · [Release](docs/gate.jpg) · [Coast](docs/coast.jpg) · [Depths (spoiler)](docs/deep.jpg) · [Development record](docs/DISCOVERY.md)

## Build from source

The checked-in HTML includes the compiled Blood engine, both WebP backgrounds and the TypeScript bundle. The following setup is only for development.

Use Node 22 with npm, [Anomaly Blood v0.0.25](https://github.com/anomalyco/blood/releases/tag/v0.0.25), Clang 18 and a WebAssembly linker. Keep the Blood binary with its extracted standard library. Add the extracted directory to PATH. For a system with a versioned linker, set `BLOOD_WASM_LD` to its absolute path. For example, on Ubuntu with lld-18 installed, use `export BLOOD_WASM_LD=/usr/bin/wasm-ld-18`. This build used the wasm-ld wrapper from an installed LLVM 23 Rust toolchain. No Rust code is involved.

```sh
npm ci
npm run build
npm test
```

`npm run engine` builds `engine/sea.blood` into `build/sea.wasm`. `npm run display` checks TypeScript and repacks the existing module into the standalone HTML. Use the latter for art and interface edits.

## Repeat the experiments

```sh
node tools/compare.mjs
npx playwright install chromium
npm run inspect
node tools/input.mjs
node tools/performance.mjs
```

The comparison builds three temporary controller variants. Inspection replays a keyboard route, **refreshing the six JPEG captures** in `docs/`. Input checks emulate a gamepad and touchscreen. The frame sampler runs both detail settings in headless Chromium.

The simulation source is in [engine](engine). The adapter and named state slots are in [src/sim.ts](src/sim.ts). Presentation is split across [animal](src/orca.ts), [scene](src/scene.ts), [audio](src/audio.ts) and [input and menus](src/main.ts). All art is original to this prototype. The two backdrop paintings were generated with OpenAI image generation. The animals, logo, kelp, light, particles and sound effects are procedural.
