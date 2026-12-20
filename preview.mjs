import http from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
const dir = resolve('dist')
const headers = Object.fromEntries(
  (await readFile('dist/_headers', 'utf8'))
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => {
      const i = line.indexOf(':')
      return [line.slice(0, i).trim(), line.slice(i + 1).trim()]
    }),
)
const mime = {
  '.json': 'application/json',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
  '.csv': 'text/csv',
}
const port = Number(process.env.PORT || 4909)
http
  .createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1')
      const file = resolve(
        dir,
        '.' + (url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname)),
      )
      if (!file.startsWith(dir + sep) || !(await stat(file)).isFile() || !mime[extname(file)]) throw Error()
      const data = await readFile(file)
      res.writeHead(200, { ...headers, 'Content-Type': mime[extname(file)], 'Cache-Control': 'no-cache' })
      res.end(data)
    } catch {
      res.writeHead(404)
      res.end('Not found')
    }
  })
  .listen(port, '127.0.0.1', () => console.log('Worlds preview at http://127.0.0.1:' + port))
