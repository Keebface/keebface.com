# Keebface brand files

The logo is two split-keyboard halves with their displays. The pair also reads as two eyes.
It is one colour: black or white. **No accent colour is defined**; the displays are filled in
the same ink as the outline.

The brand sheet [`index.html`](index.html) shows everything on one page: open it in a browser.

These files are not under the MIT licence of this repository; see the main `README.md`.

## Which file

Each file exists in black (for light backgrounds) and with `-white` (for dark backgrounds).

| File | Use | Minimum width |
|---|---|---|
| `mark-primary.svg` | The mark: outlined halves, filled displays. Default. | 48 px |
| `mark-solid.svg` | Filled halves, displays cut out. For small sizes and stickers. | 24 px |
| `favicon.svg` | One solid half in a square. Black in light browser themes, white in dark ones. | 16 px |
| `wordmark.svg` | "keebface" alone. | 80 px (estimate) |
| `lockup-horizontal.svg` | Mark and wordmark side by side. Headers. | 120 px |
| `lockup-stacked.svg` | Mark above wordmark. Square spaces. | 96 px (estimate) |
| `lockup-studio.svg` | "keebface studio", for the product. | 200 px (estimate) |

Keep clear space of three stroke widths (24 units of the mark, about a tenth of its width)
around the mark. The minimum widths marked as estimates, and all print sizes, are untested.

## Mood is the tilt

Each half is turned about its own centre. The angle is the only expressive element: do not
add pupils, brows, a mouth or other character parts.

- Neutral, and the only angle for the static logo: 8 degrees inward (inner ends down).
- Other angles are for motion and illustration only, for example one half higher than the
  other (curious) or both nearly level (relaxed). The landing page hero shows this.
- Both halves stay the same shape and size, and the displays stay on the inner edge.

## Construction

`build.mjs` writes every file in this folder and needs only Node.js: `node brand/build.mjs`.
It holds the geometry: the half is the polygon (0,0) (100,0) (100,74) (53,69) (47,50) (0,50)
with corner radius 10 and stroke 8; the display is 14 x 32 at (74,12).

