// Regenerates the pixel art in ../index.html and og.html from the real renderers.
// Usage: node _build/build.mjs            (needs the repository's web/wasm build output)
//        node _build/build.mjs --ascii    (prints the two displays as text, changes nothing)
// The hero picture is heroArt() below. The script replaces what is between <!--px:NAME--> and <!--/px:NAME--> markers and copies the
// three WebAssembly files the page animates with. Everything else in index.html is hand-written.
import fs from 'node:fs'
import path from 'node:path'

const here = import.meta.dirname
const site = path.resolve(here, '..')
const web = process.env.WEB || path.resolve(site, '../../../web')
const widgets = JSON.parse(fs.readFileSync(`${web}/wasm/widgets.json`))
const stills = JSON.parse(fs.readFileSync(`${web}/stills.json`))
const instance = name => {
  const api = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(`${web}/wasm/${name}.wasm`))).exports
  api._initialize()
  return api
}

class Bitmap {
  constructor(w, h) { this.w = w; this.h = h; this.px = new Uint8Array(w * h) }
  set(x, y, on = 1) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = on }
  // Like the editor: an item clears its rectangle, then draws its lit pixels.
  blit(src, x, y) { for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) this.set(x + i, y + j, src.px[j * src.w + i]) }
  crop(x, y, w, h) { const b = new Bitmap(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b.px[j * w + i] = this.px[(y + j) * this.w + x + i]; return b }
  path() {
    let d = ''
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (!this.px[y * this.w + x]) continue
      let n = 1
      while (x + n < this.w && this.px[y * this.w + x + n]) n++
      d += `M${x} ${y}h${n}v1h-${n}z`
      x += n
    }
    return `<path d="${d}"/>`
  }
  ascii() { let s = ''; for (let y = 0; y < this.h; y++) { for (let x = 0; x < this.w; x++) s += this.px[y * this.w + x] ? '#' : '.'; s += '\n' } return s }
}

function effect(key, w, h, frame) {
  const api = instance(key), b = new Bitmap(w, h)
  const px = new Uint8Array(api.memory.buffer, api.start(w, h), w * h)
  for (let f = 0; f <= frame; f++) api.render(f)
  b.px.set(px)
  return b
}

const speed = t => Math.round(72 * (.83 + .24 * Math.sin(t / 830) + .16 * Math.sin(t / 297)))
const samples = {battery: 86, link: 1, layer: 2, profile: 1, mods: 3}

function widget(key, {style, time = 10000} = {}) {
  const info = widgets[key], api = instance('widgets')
  const index = info.styles ? Math.max(info.styles.findIndex(s => s.id === style), 0) : 0
  const {w, h} = info.styles ? info.styles[index] : info
  api.style(info.id, index)
  if (key === 'layer') api.layers(4)
  new Uint8Array(api.memory.buffer, api.label(), 24).fill(0).set(new TextEncoder().encode('NAV'))
  const b = new Bitmap(w, h)
  // Step the time like the page does, so the graph has a history.
  for (let t = 0; t <= time; t += 125) {
    const rows = new Uint32Array(api.memory.buffer, api.widget(info.id, samples[key] ?? speed(t), t), h)
    if (t + 125 > time) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) b.px[y * w + x] = (rows[y] >>> x) & 1
  }
  return b
}

function still(id, size) {
  const [w, h] = size.split('x').map(Number), hex = stills.find(s => s.id === id).sizes[size], b = new Bitmap(w, h)
  for (let i = 0; i < w * h; i++) b.px[i] = (parseInt(hex.substr((i >> 3) * 2, 2), 16) >> (7 - (i & 7))) & 1
  return b
}

function art(rows) {
  const b = new Bitmap(Math.max(...rows.map(r => r.length)), rows.length)
  rows.forEach((r, y) => [...r].forEach((c, x) => b.set(x, y, c === '#' ? 1 : 0)))
  return b
}

// HERO ARTWORK. One picture that is only complete with the two displays side by side: a frame
// around the word, cut by the gap. Each half is a 68 x 60 still image, as the Studio would
// place it in the animation slot. Change this function to change the hero.
const word = [
  '#..............#......##..............',
  '#..............#.....#................',
  '#..#..##...##..###..###..##...###..##.',
  '#.#..#..#.#..#.#..#..#.....#.#....#..#',
  '##...####.####.#..#..#...###.#....####',
  '#.#..#....#....#..#..#..#..#.#....#...',
  '#..#..###..###.###...#...###..###..###'
]
function heroArt(n) {
  const b = new Bitmap(68, 60), k = 3
  const letters = art(word.map(r => n ? r.slice(20) : r.slice(0, 19)))
  const x0 = n ? 3 : 68 - letters.w * k - 3
  for (let y = 0; y < letters.h * k; y++) for (let x = 0; x < letters.w * k; x++)
    b.set(x0 + x, 19 + y, letters.px[Math.floor(y / k) * letters.w + Math.floor(x / k)])
  // The frame: open towards the gap, closed with a stepped corner on the outside.
  const mirror = x => n ? x : 67 - x
  for (let x = 0; x < 64; x++) for (const y of [0, 1, 58, 59]) b.set(mirror(x), y)
  for (let y = 2; y < 58; y++) for (const x of [64, 65]) b.set(mirror(x), y)
  return b
}
// Left: the central half with the starter design's widgets. Right: the peripheral half.
const top = [['battery', 33, 4], ['link', 5, 2]]
const sides = [
  [...top, ['graph', 4, 122], ['wpm', 36, 121], ['layer', 3, 145], ['mods', 35, 146]],
  top
]
const [left, right] = sides.map((items, n) => {
  const b = new Bitmap(68, 160)
  b.blit(heroArt(n), 0, 44)
  for (const [key, x, y] of items) b.blit(widget(key), x, y)
  return b
})

if (process.argv.includes('--ascii')) {
  const a = left.ascii().split('\n'), b = right.ascii().split('\n')
  console.log(a.map((r, i) => r + '   ' + b[i]).join('\n'))
  process.exit()
}

const tile = (w, h, parts) => { const b = new Bitmap(w, h); for (const [src, x, y] of parts) b.blit(src, x, y); return b }
const digit = {
  1: ['..##.', '.###.', '..##.', '..##.', '..##.', '..##.', '.####'],
  2: ['.###.', '##.##', '...##', '..##.', '.##..', '##...', '#####'],
  3: ['####.', '...##', '...##', '.###.', '...##', '...##', '####.']
}
const usb = art([
  '......................########....',
  '......................#......#....',
  '.....############.....#.##.#.#####',
  '....##..........##....#......#...#',
  '#####............######......#.#.#',
  '....##..........##....#......#...#',
  '.....############.....#.##.#.#####',
  '......................#......#....',
  '......................########....'
])
const out = {
  left: left.path(),
  right: right.path(),
  'tile-widgets': tile(68, 40, [[widget('battery'), 3, 3], [widget('link'), 53, 2], [widget('layer', {style: 'name'}), 3, 25], [widget('pup'), 36, 14]]).path(),
  'tile-art': tile(68, 40, [[effect('trefoil', 32, 40, 12), 0, 0], [still('rocket', '68x160').crop(34, 60, 34, 40), 34, 0]]).path(),
  'tile-true': tile(68, 40, [[effect('moon', 68, 40, 30), 0, 0]]).path(),
  'tile-live': tile(68, 40, [[usb, 4, 15], [widget('cat'), 38, 8]]).path(),
  ...Object.fromEntries(Object.entries(digit).map(([n, rows]) => ['digit-' + n, art(rows).path()]))
}

for (const file of [path.join(site, 'index.html'), path.join(here, 'og.html')]) {
  if (!fs.existsSync(file)) continue
  const html = fs.readFileSync(file, 'utf8').replace(/<!--px:([\w-]+)-->[\s\S]*?<!--\/px:\1-->/g, (all, name) => {
    if (!out[name]) throw Error('No pixel art named ' + name)
    return `<!--px:${name}-->${out[name]}<!--/px:${name}-->`
  })
  fs.writeFileSync(file, html)
}
for (const name of ['helix', 'saturn', 'widgets']) fs.copyFileSync(`${web}/wasm/${name}.wasm`, `${site}/wasm/${name}.wasm`)
console.log('Pixel art written:', Object.keys(out).join(', '))
