[![ooparts](https://raw.githubusercontent.com/elzup/ooparts-spec/main/badge.svg)](https://github.com/elzup/ooparts-spec)

# fupf glyph

English | [日本語](README.ja.md)

Geometric identicons built from 256 (`4^4`) pattern glyphs, rendered as SVG strings. Zero dependencies, framework-free.

![fupf identicons on light and dark backgrounds, and one input drawn in eight glyph modes](docs/fupf-identicons.png)

**Demo:** https://elzup.github.io/fupf/ (type any text to get its identicon, and browse all 256 glyphs of each mode)

## Identicon

```bash
npm install fupf-glyph
```

```ts
import { renderIdenticon } from 'fupf-glyph'

const { svg } = renderIdenticon('alice') // 64px, Nested square glyphs, colored
renderIdenticon('alice', { size: 40, mode: 'triSplit', colored: false })
```

`svg` is a standalone `<svg>` string: put it in the DOM, save it as a file, or use it as a data URI.

### How it works

The input is turned into 5 bytes, and each byte has one job:

| Byte            | Decides                                                                                      |
| --------------- | -------------------------------------------------------------------------------------------- |
| 0–3             | The glyphs of the 2×2 grid: top-left, top-right, bottom-left, bottom-right (256 shapes each) |
| 4, upper 4 bits | The hue, one of 16 (`IDENTICON_HUES`, Tailwind 500 shades that read on light and dark)       |
| 4, lower 4 bits | Which cells are inverted: filled with the hue, with the glyph cut out                        |

- A string is encoded as UTF-8 and hashed with [cyrb53](https://github.com/bryc/code/blob/master/jshash/experimental/cyrb53.js) (not cryptographic). To use your own hash, pass its bytes instead: `renderIdenticon(new Uint8Array(digest))` uses the first 5 bytes.
- The shape alone carries 32 bits, so the icon still differs in grayscale or for people who cannot tell the hues apart. With 1,000 people on one page, the chance that two of them get the same shape is about 0.01%.
- Inverted cells cut the glyph out with an SVG mask, so the icon works on any background. `colored: false` draws everything in `currentColor`.
- The input text never appears in the SVG.
- The picture for a given input is part of the API: changing it would be a major version.

`identiconBytes(input)` returns the 5 bytes, and `mode` accepts any of the glyph modes below. Nested square (`nested`) is the default because its filled shapes stay readable at avatar sizes (24–48px).

## Glyphs

Each glyph draws one byte (`4↑4 = 4^4 = 256` patterns). The Clock demo on the site samples the current HH, MM, and SS at roughly even intervals from the 256 patterns and displays them.

![Mode cards with sample glyphs and mode ids](docs/fupf-modes.png)

The id on the right of each card (`edges`, `pos16`, ...) is the `mode` value passed to `renderGlyph`.

Labels in parentheses are the names shown in the UI.

- **Border** (ボーダー): line style per side, 4 sides × 2 bits
- **Tile** (タイル): `4^4 map type`
- **Polygon** (ポリゴン): `4^4 map type`
- **Corner path** (4隅パス): `4^4 graph type`
- **Dot + line** (丸点+線): `2^4 * 4^2 type`
- **Aster**: `2^8 type`
- **Dice** (ダイス): `4^4 box type` — a cross shape (a die net with one face missing). For each of the top/right/bottom/left cells, pick one of its four corners and connect them into a closed loop. Edge coloring can be solid / 45° / position / gradient.
- **16² pos**: `16^2 pos type` — pick a start and an end from the 16 positions of a 4×4 grid and draw a directed line. Upper 4 bits = start, lower 4 bits = end.
- **Amida** (あみだ): `4^3 * 4 amida type` — four vertical bars; in each of the top/middle/bottom rows choose "no rung / 1–2 / 2–3 / 3–4", then trace the path from one of four start positions. Rungs not taken are highlighted, and bars touched by neither a rung nor the path can be drawn normally, in another color, or hidden.
- **Nested square** (二重四角): `2^4 * 2^4 nested type` — an outer and an inner square, both cut by the diagonals. Upper 4 bits fill the outer trapezoids, lower 4 bits the inner right isosceles triangles (each top → right → bottom → left); when both are on for a side they merge into one large triangle. Drawn filled or as borders only.

![fupf glyph in 16² pos mode](docs/fupf-ss.png)

### Rendering a glyph

```ts
import { renderGlyph } from 'fupf-glyph'

const { svg, notation } = renderGlyph(0xa5, { mode: 'pos16', size: 64 })
```

Each mode is also exported on its own (`renderPos16`, `renderAmida`, ...). Options depend on `mode` and are type-checked. Importing a single mode bundles to about 0.5–1.4 kB gzip; all modes are about 6 kB, and `renderIdenticon` (which can draw any mode) about 8 kB.

Glyphs are drawn like text: lines and fills use `currentColor`, so they follow the surrounding `color` on dark and light backgrounds alike. Lighter tones and guides are expressed with opacity; color-coded parts (path order, aster directions, ...) use mid-tone accents that read on both. Every mode also accepts:

```ts
renderGlyph(0x5a, { mode: 'triSplit', color: 'currentColor' }) // one color, no color coding
renderGlyph(0x5a, { mode: 'path', color: '#16a34a' }) // pull every tone toward a fixed color
renderGlyph(0x5a, { mode: 'aster', palette: { fg: { color: '#fafafa' } } }) // override part of DEFAULT_PALETTE
renderGlyph(0x5a, { mode: 'box', palette: GLYPH_THEMES.ocean }) // one hue family across modes (ocean / sunset)
renderGlyph(0x5a, {
  mode: 'aster',
  palette: { spectrum: [{ color: '#06b6d4' }, { color: '#ec4899' }] }, // shorter lists repeat over the 8 directions
})
```

Some modes have their own defaults on top of `DEFAULT_PALETTE` (`MODE_PALETTES`: symbols and triSplit in cyan / pink, box in indigo / amber); a `palette` you pass wins over them.

## Files

- `src/` — React + TypeScript source
  - `glyph/` — the npm package: framework-free SVG generation (`renderGlyph`, `renderIdenticon`), one file per mode under `glyph/modes/`
  - `lib/` — app state and the mapping from UI state to glyph options
  - `components/` — React components
- `scripts/docs-images.ts` — regenerates the images in `docs/` (`nr docs:images`, needs `rsvg-convert`)
- `index.html` — Vite entry point

## Development

```bash
ni        # install dependencies
nr dev    # start dev server
nr test   # run tests
nr build  # production build (outputs to dist/)
nr fmt    # format with oxfmt
nr lint   # lint with oxlint
```

`ni` also enables the git pre-commit hook in `.githooks/` (lint, format check, type check, tests).

## Deployment

Published on GitHub Pages: https://elzup.github.io/fupf/

## License

MIT
