import { build } from 'esbuild'
import { cp, readFile, writeFile, mkdir, readdir, unlink } from 'node:fs/promises'

await mkdir('dist', { recursive: true })
await cp('public', 'dist', { recursive: true })
const result = await build({
  metafile: true,
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  splitting: true,
  format: 'esm',
  external: ['./assets/*'],
  target: ['es2022', 'safari16.4'],
  outdir: 'dist',
  chunkNames: 'bundle/[name]-[hash]',
  legalComments: 'none',
})
await cp('node_modules/three/LICENSE', 'dist/assets/three-LICENSE.txt')
// Keep the HTML and data independent of the rendering engine.
const html = await readFile('index.html', 'utf8')
const audit = (await readFile('src/architecture.js', 'utf8'))
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
await writeFile(
  'dist/index.html',
  html.replace('<!-- browser-audit -->', () => audit),
)

// A fresh URL per scene revision, without shipping older scene bundles.
for (const name of await readdir('dist/bundle')) {
  const file = 'dist/bundle/' + name
  if (/^scene-[A-Z0-9]+\.js$/.test(name) && !result.metafile.outputs[file]) await unlink(file)
}
