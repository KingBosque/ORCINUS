// Serve only the standalone distribution. A stable origin preserves browser saves.
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync(new URL('../build/ORCINUS.html', import.meta.url))
const port = Number(process.env.PORT ?? 4173)
const server = createServer((req, res) => {
  if (req.url !== '/' && req.url !== '/ORCINUS.html') {
    res.writeHead(404)
    res.end()
    return
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(html)
})
server.listen(port, '127.0.0.1', () =>
  console.log('ORCINUS at http://127.0.0.1:' + server.address().port + '/'),
)
