// Writes the Keebface brand files and the brand sheet (index.html) in this folder. Standalone: `node brand/build.mjs`.
// The geometry is the chosen logo; change it here, not in the SVG files.
// The logo is one colour: black or white. No accent colour is defined.
import fs from 'node:fs'
import path from 'node:path'

const n = v => String(Math.round(v * 100) / 100)

// One keyboard half: outline with a thumb cluster, and its display. The right half is mirrored.
const HALF = 'M0 10Q0 0 10 0L90 0Q100 0 100 10L100 64Q100 74 90.06 72.94L62.91 70.05Q53 69 50 59.5L50 59.5Q47 50 37.04 50L10 50Q0 50 0 40Z'
const DISPLAY = 'M74 15Q74 12 77 12L85 12Q88 12 88 15L88 41Q88 44 85 44L77 44Q74 44 74 41Z'
const DISPLAY_SMALL = 'M71 16Q71 13 74 13L85 13Q88 13 88 16L88 44Q88 47 85 47L74 47Q71 47 71 44Z' // favicon cut
const TILT = 8 // degrees inward about (50, 37): the neutral mood

// The primary mark is 247.97 x 103.2, the solid mark 231.97 x 95.2 (no stroke, so less margin).
const MARK = {primary: {w: 247.97, h: 103.2, x: 9.32, y: 14.6}, solid: {w: 231.97, h: 95.2, x: 5.32, y: 10.6}}
function mark(style, ink) {
  const {w, x, y} = MARK[style]
  const half = style === 'solid'
    ? `<path fill-rule="evenodd" fill="${ink}" d="${HALF}${DISPLAY}"/>`
    : `<path fill="none" stroke="${ink}" stroke-width="8" stroke-linejoin="round" d="${HALF}"/><path fill="${ink}" d="${DISPLAY}"/>`
  const placed = `<g transform="translate(${x} ${y}) rotate(${TILT} 50 37)">${half}</g>`
  return `${placed}<g transform="translate(${w} 0) scale(-1 1)">${placed}</g>`
}

// "keebface": x-height 100 (y 45 to 145), stem 30, bowls are rings 100/40. 834 x 145.
// Every letter is ONE path (the union of its parts, worked out by hand), so no letter can show
// a seam where parts meet. Counters are holes of the same path (fill-rule evenodd).
const E = 'M99 107V85.05A50 50 0 1 0 89.4 125.78L66 107ZM34 83A20 20 0 0 1 66 83ZM34 107A20 20 0 0 0 66 107Z'
const COUNTER = 'M30 95a20 20 0 1 0 40 0a20 20 0 1 0 -40 0z'
const KEEBFACE = [
  [0, 'M0 0H30V75.78L60.79 45H103.21L62.84 85.38L101.94 145H66.06L41.17 107.05L30 118.22V145H0Z'],
  [110, E], [224, E],
  [338, 'M0 0H30V49.17A50 50 0 1 1 30 140.83V145H0Z' + COUNTER],
  [452, 'M58 0H49A37 37 0 0 0 12 37V45H0V69H12V145H42V69H56V45H42V37A7 7 0 0 1 49 30H58Z'],
  [516, 'M100 45H70V49.17A50 50 0 1 0 70 140.83V145H100Z' + COUNTER],
  [630, 'M85.97 60.27A50 50 0 1 0 85.97 129.73L64.39 108.89A20 20 0 1 1 64.39 81.11Z'],
  [734, E]
]
const WORD = {w: 834, h: 145}
const wordmark = ink => `<g fill="${ink}" fill-rule="evenodd">${KEEBFACE.map(([x, d]) => `<path transform="translate(${x} 0)" d="${d}"/>`).join('')}</g>`

// "studio": the light companion in the same construction (same x-height, ascender and bowl
// diameter), drawn as 14-unit strokes instead of 30-unit stems. 489 x 145.
const STUDIO = [
  [0, '<path d="M46.11 61.17A21.5 21.5 0 1 0 28.5 95A21.5 21.5 0 1 1 10.89 128.83"/>'],
  [71, '<path d="M18 15V145M0 52H42"/>'],
  [129, '<path d="M7 45V102A36 36 0 0 0 79 102M79 45V145"/>'],
  [235, '<path d="M93 95A43 43 0 1 0 7 95A43 43 0 1 0 93 95M93 0V145"/>'],
  [355, '<path d="M7 45V145"/><circle cx="7" cy="14" r="9.5" stroke="none" fill="INK"/>'],
  [389, '<path d="M93 95A43 43 0 1 0 7 95A43 43 0 1 0 93 95"/>']
]
const STUDIO_W = 489
const studio = ink => `<g fill="none" stroke="${ink}" stroke-width="14">${STUDIO.map(([x, d]) => `<g transform="translate(${x} 0)">${d.replace('INK', ink)}</g>`).join('')}</g>`

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(w)} ${n(h)}">${body}</svg>\n`

function horizontal(ink, withStudio) {
  const {h} = MARK.primary, k = 0.41, x = 278.93, y = 12.38
  const gap = 61 * k, end = x + WORD.w * k
  const extra = withStudio ? `<g transform="translate(${n(end + gap)} ${y}) scale(${k})">${studio(ink)}</g>` : ''
  const width = withStudio ? end + gap + STUDIO_W * k + 2 : end + 2
  return svg(width, h, `${mark('primary', ink)}<g transform="translate(${x} ${y}) scale(${k})">${wordmark(ink)}</g>${extra}`)
}
function stacked(ink) {
  const {w} = MARK.primary, k = 0.3
  return svg(w, 160.31, `${mark('primary', ink)}<g transform="translate(${n((w - WORD.w * k) / 2)} 117.2) scale(${k})">${wordmark(ink)}</g>`)
}
// One solid half in a square. Black in light tabs, white in dark tabs.
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><style>path{fill:#000}@media (prefers-color-scheme:dark){path{fill:#fff}}</style><g transform="translate(0 8.7) scale(0.93)"><g transform="translate(2.32 7.6) rotate(${TILT} 50 37)"><path fill-rule="evenodd" d="${HALF}${DISPLAY_SMALL}"/></g></g></svg>\n`

const files = {'favicon.svg': favicon}
for (const [suffix, ink] of [['', '#000'], ['-white', '#fff']]) {
  const p = MARK.primary, s = MARK.solid
  files[`mark-primary${suffix}.svg`] = svg(p.w, p.h, mark('primary', ink))
  files[`mark-solid${suffix}.svg`] = svg(s.w, s.h, mark('solid', ink))
  files[`wordmark${suffix}.svg`] = svg(WORD.w, WORD.h, wordmark(ink))
  files[`lockup-horizontal${suffix}.svg`] = horizontal(ink, false)
  files[`lockup-stacked${suffix}.svg`] = stacked(ink)
  files[`lockup-studio${suffix}.svg`] = horizontal(ink, true)
}
// ---------------------------------------------------------------------------------------------
// The brand sheet, index.html: one self-contained page that records the decision.

// The mark with a free tilt per half (degrees inward). The gap stays 12 at the closest point.
const CORNERS = [[0, 0], [100, 0], [100, 74], [53, 69], [47, 50], [0, 50]]
function tilted(ink, left = TILT, right = left, extra = '', display = ink) {
  const place = angle => {
    const r = angle * Math.PI / 180
    const reach = Math.max(...CORNERS.map(([x, y]) => 50 + (x - 50) * Math.cos(r) - (y - 37) * Math.sin(r)))
    return `translate(${n(135 - 6 - 4 - reach)} 25) rotate(${angle} 50 37)`
  }
  const half = `<path fill="none" stroke="${ink}" stroke-width="8" stroke-linejoin="round" d="${HALF}"/><path fill="${display}" d="${DISPLAY}"/>`
  return `<svg viewBox="0 0 270 124" aria-hidden="true"><g transform="${place(left)}">${half}</g><g transform="translate(270 0) scale(-1 1) ${place(right)}">${half}</g>${extra}</svg>`
}
const half = ink => `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(0 8.7) scale(0.93)"><g transform="translate(2.32 7.6) rotate(${TILT} 50 37)"><path fill-rule="evenodd" fill="${ink}" d="${HALF}${DISPLAY_SMALL}"/></g></g></svg>`
const on = (ground, body, caption = '', cls = '') => `<figure class="sw ${ground} ${cls}"><div>${body}</div>${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`
const img = (name, width, alt = '') => `<img src="${name}.svg" width="${width}" alt="${alt}">`
const both = (name, width, caption) => on('black', img(name + '-white', width), caption + ', white on black') + on('white', img(name, width), caption + ', black on white')
const tab = (ground, ink) => `<div class="tab ${ground}"><span class="fav">${half(ink)}</span><span>Keebface Studio</span><span class="x">×</span></div>`
const moods = [
  ['Neutral', 8, 8, 'Both halves 8° inward. The only angle of the static logo.'],
  ['Curious', 15, 0, 'Left 15°, right 0°. One half up, one level.'],
  ['Relaxed', 2, 2, 'Both halves 2° inward. Nearly level.'],
  ['Determined', 18, 18, 'Both halves 18° inward.'],
  ['Worried', -10, -10, 'Both halves 10° outward.']
]
const dont = (body, text) => `<figure class="sw black rule no"><div>${body}</div><figcaption><b>Do not</b> ${text}</figcaption></figure>`
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Keebface brand sheet</title>
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<!-- Generated by build.mjs: change the generator, not this file. -->
<style>
:root { color-scheme: dark; --bg: #0b0b0c; --panel: #151516; --line: #2e2e30; --ink: #f4f4ef; --dim: #b4b4ac;
  --sans: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 17px/1.6 var(--sans); }
main { width: min(1120px, 100% - 40px); margin: 0 auto; padding: 56px 0 96px; }
h1 { font: 700 clamp(28px, 4vw, 40px)/1.15 var(--sans); letter-spacing: -.01em; margin: 0 0 12px; }
h2 { font: 700 20px/1.2 var(--mono); letter-spacing: .06em; text-transform: uppercase; margin: 72px 0 8px; padding-top: 28px; border-top: 1px solid var(--line); }
p, li { color: var(--dim); max-width: 46em; }
p { margin: 0 0 20px; }
b, strong { color: var(--ink); }
.kicker { font: 13px/1.4 var(--mono); letter-spacing: .1em; text-transform: uppercase; color: var(--dim); margin: 0 0 16px; }
.grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); margin-top: 24px; }
.grid.two { grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr)); }
.grid.small { grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); }
.sw { margin: 0; border: 1px solid var(--line); display: flex; flex-direction: column; }
.sw > div { flex: 1; display: flex; align-items: center; justify-content: center; gap: 28px; flex-wrap: wrap; padding: 36px 24px; min-height: 150px; }
.sw.black > div { background: #000; color: #fff; }
.sw.white > div { background: #fff; color: #000; }
.sw figcaption { font: 12px/1.5 var(--mono); color: var(--dim); padding: 10px 12px; border-top: 1px solid var(--line); background: var(--panel); }
.sw img, .sw svg { display: block; max-width: 100%; height: auto; }
.sw svg { width: 190px; }
.rule svg { width: 150px; }
.rule.no > div { position: relative; }
.rule.no > div::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top right, transparent calc(50% - 1.5px), #fff calc(50% - 1.5px), #fff calc(50% + 1.5px), transparent calc(50% + 1.5px)); opacity: .55; }
.sizes svg { width: auto; }
.tab { display: flex; align-items: center; gap: 8px; width: 210px; padding: 8px 10px; border-radius: 8px 8px 0 0; font: 12px/1 var(--sans); }
.tab.black { background: #2b2b2e; color: #e8e8e8; }
.tab.white { background: #e9e9ec; color: #1c1c1c; }
.tab .fav, .tab .fav svg { width: 16px; height: 16px; }
.tab .x { margin-left: auto; opacity: .6; }
table { border-collapse: collapse; margin-top: 20px; width: 100%; max-width: 46em; }
th, td { text-align: left; padding: 10px 16px 10px 0; border-bottom: 1px solid var(--line); }
th { font: 12px/1.5 var(--mono); letter-spacing: .1em; text-transform: uppercase; color: var(--dim); }
td { color: var(--ink); }
code { font-family: var(--mono); font-size: .9em; }
</style>
</head>
<body>
<main>
<p class="kicker">Decision record · 31 December 2026</p>
<h1>Keebface brand sheet</h1>
<p>The logo is two split-keyboard halves with their displays. The pair also reads as two eyes, and nothing is added to make it a character. The tilt of the halves is the mood. The logo is one colour.</p>
<p>All files are in this folder; <code>build.mjs</code> writes them and this page.</p>

<h2>The mark</h2>
<p><b>Primary:</b> outlined halves with filled displays, each half turned 8° inward. <b>Solid:</b> filled halves with the displays cut out, for small sizes and stickers.</p>
<div class="grid two">${both('mark-primary', 300, 'Primary mark')}${both('mark-solid', 300, 'Solid mark')}</div>

<h2>The wordmark</h2>
<p>Drawn letters, not a font: a geometric construction close to Futura Bold. Each letter is one closed shape.</p>
<div class="grid">${both('wordmark', 340, 'Wordmark')}</div>

<h2>Lockups</h2>
<div class="grid two">${both('lockup-horizontal', 360, 'Horizontal lockup')}${both('lockup-stacked', 200, 'Stacked lockup')}${both('lockup-studio', 400, 'Product lockup "keebface studio"')}</div>

<h2>Favicon</h2>
<p>One solid half in a square. <code>favicon.svg</code> is black in a light browser theme and white in a dark one.</p>
<div class="grid two">
${on('black', [16, 32, 64].map(s => `<span style="width:${s}px">${half('#fff')}</span>`).join(''), '16, 32 and 64 px, white on black', 'sizes')}
${on('white', [16, 32, 64].map(s => `<span style="width:${s}px">${half('#000')}</span>`).join(''), '16, 32 and 64 px, black on white', 'sizes')}
${on('black', tab('black', '#fff'), 'In a browser tab, dark theme (drawn mock-up)')}
${on('white', tab('white', '#000'), 'In a browser tab, light theme (drawn mock-up)')}
</div>

<h2>Minimum sizes and clear space</h2>
<table>
<tr><th>Version</th><th>Minimum width</th></tr>
<tr><td>Primary mark</td><td>48 px</td></tr>
<tr><td>Solid mark</td><td>24 px</td></tr>
<tr><td>Favicon half</td><td>16 px</td></tr>
<tr><td>Horizontal lockup</td><td>120 px</td></tr>
<tr><td>Wordmark, stacked lockup, product lockup</td><td>80, 96 and 200 px (estimates)</td></tr>
</table>
<div class="grid">
${on('black', img('mark-primary-white', 48) + img('mark-solid-white', 24) + img('lockup-horizontal-white', 120), 'At minimum width: primary 48 px, solid 24 px, horizontal lockup 120 px')}
${on('white', `<svg viewBox="-24 -24 295.97 151.2" style="width:260px" aria-hidden="true"><rect x="-23" y="-23" width="293.97" height="149.2" fill="none" stroke="#000" stroke-width="1" stroke-dasharray="5 4"/><rect x="0.5" y="0.5" width="246.97" height="102.2" fill="none" stroke="#000" stroke-width=".6"/>${mark('primary', '#000')}</svg>`, 'Clear space: three stroke widths (24 units, about a tenth of the width) on every side')}
</div>

<h2>Mood is the tilt</h2>
<p>Each half turns about its own centre. The angle is the only expressive element. The static logo is always neutral; the other moods are for motion and illustration. Positive angles turn the inner end of a half down.</p>
<div class="grid small">${moods.map(([name, l, r, text]) => on('black', tilted('#fff', l, r), `<b>${name}.</b> ${text}`)).join('')}</div>

<h2>One colour</h2>
<p>The logo is black or white, nothing else. The displays have the same ink as the outline. <b>No accent colour is defined.</b></p>
<div class="grid small">
<figure class="sw black rule"><div>${tilted('#fff')}</div><figcaption><b>Do</b> use one ink on a plain ground, at the neutral tilt.</figcaption></figure>
${dont(tilted('#fff', TILT, TILT, '', '#8a8a8a'), 'give the displays a second colour or tone.')}
${dont(tilted('#fff', TILT, TILT, '<circle cx="81" cy="52" r="3" fill="#000"/><circle cx="189" cy="52" r="3" fill="#000"/><path d="M115 108Q135 122 155 108" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'), 'add pupils, brows, a mouth or other character parts.')}
${dont(tilted('#fff').replace('<svg ', '<svg preserveAspectRatio="none" style="width:170px;height:46px" '), 'stretch, squeeze or skew the mark.')}
${dont(tilted('#fff', -10, 18), 'use another tilt for the static logo.')}
</div>

</main>
</body>
</html>
`
files['index.html'] = html

for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(import.meta.dirname, name), text)
console.log(Object.keys(files).length + ' files written')
