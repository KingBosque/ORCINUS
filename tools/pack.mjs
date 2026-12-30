import { build } from 'esbuild'
import fs from 'node:fs'
const encoded = (f) => fs.readFileSync(f, 'base64')
const art = (name) => JSON.stringify('data:image/webp;base64,' + encoded('src/' + name + '.webp'))
const js = await build({
  entryPoints: ['src/main.ts'],
  write: false,
  bundle: true,
  minify: true,
  target: 'es2022',
  define: {
    CAUSTICS: JSON.stringify(fs.readFileSync('src/caustics.b64', 'utf8').trim()),
    WASM: JSON.stringify(encoded('build/sea.wasm')),
    REEF: art('reef'),
    SKY: art('sky'),
    VESPER: art('vesper'),
    FOREST: art('forest'),
    SOUND: art('sound'),
    STORM: art('storm'),
    FALL: art('fall'),
    DAWN: art('dawn'),
    ICE: art('ice'),
    POOL_ART: art('art-pool'),
    COAST_ART: art('art-coast'),
    OTHER_ART: art('art-other'),
    ABYSS_ART: art('art-abyss'),
  },
})
fs.writeFileSync(
  'build/ORCINUS.html',
  fs.readFileSync('src/index.html', 'utf8').replace('/*BUNDLE*/', () => js.outputFiles[0].text),
)
