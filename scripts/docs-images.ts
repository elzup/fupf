// README と awesome-identicons 掲載用の画像を作る
// 実行: nr docs:images (PNG 変換に rsvg-convert が要る: brew install librsvg)
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { renderIdenticon, type GlyphMode } from 'fupf-glyph'

const DOCS = new URL('../docs/', import.meta.url).pathname

interface Panel {
  bg: string
  fg: string
}

const LIGHT: Panel = { bg: '#ffffff', fg: '#27272a' }
const DARK: Panel = { bg: '#0f0f11', fg: '#e4e4e7' }

/** identicon を指定位置に置く (ルートの svg に位置と文字色を足す) */
function place(
  input: string,
  x: number,
  y: number,
  size: number,
  panel: Panel,
  mode?: GlyphMode
): string {
  const { svg } = renderIdenticon(input, { size, mode })
  return `<g color="${panel.fg}">${svg.replace('<svg ', `<svg x="${x}" y="${y}" `)}</g>`
}

function label(
  text: string,
  x: number,
  y: number,
  color: string,
  size: number,
  family: string
): string {
  return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-family="${family}" text-anchor="middle">${text}</text>`
}

function writeSvgAndPng(
  name: string,
  width: number,
  height: number,
  body: string,
  scale: number
): void {
  // SVG は PNG にするための中間物なので docs には置かない
  const svgPath = join(tmpdir(), `${name}.svg`)
  writeFileSync(
    svgPath,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>\n`
  )
  execFileSync('rsvg-convert', [
    '-z',
    String(scale),
    svgPath,
    '-o',
    `${DOCS}${name}.png`,
  ])
}

// awesome-identicons の CONTRIBUTING の型: 490x280、全項目で同じ 8 つの入力を 2 段 x 4 列
function awesomeImage(): void {
  const inputs = [
    '101',
    '102',
    '103',
    '104',
    'momcode',
    'identicon',
    'bitcoin',
    'ethereum',
  ]
  const size = 96
  const pitch = 120
  const left = (490 - pitch * 3 - size) / 2
  const body = inputs
    .map((input, index) => {
      const x = left + (index % 4) * pitch
      const y = 10 + Math.floor(index / 4) * 138
      return (
        place(input, x, y, size, LIGHT) +
        label(
          input,
          x + size / 2,
          y + size + 22,
          '#555555',
          15,
          'Georgia, serif'
        )
      )
    })
    .join('')
  writeSvgAndPng(
    'fupf-identicon_elzup',
    490,
    280,
    `<rect width="490" height="280" fill="#ffffff"/>${body}`,
    1
  )
}

// README の冒頭: 明暗それぞれの地に同じ名前を並べ、下段に同じ入力のモード違いを置く
function readmeImage(): void {
  const names = [
    'alice',
    'bob',
    'carol',
    'dave',
    'erin',
    'frank',
    'grace',
    'heidi',
  ]
  const modes: GlyphMode[] = [
    'nested',
    'triSplit',
    'symbols',
    'edges',
    'aster',
    'box',
    'amida',
    'dotLine',
  ]
  const size = 72
  const pitch = 104
  const width = 32 * 2 + pitch * 7 + size
  const row = (
    y: number,
    panel: Panel,
    items: string[],
    modeOf: (index: number) => GlyphMode | undefined,
    input: (index: number) => string
  ) =>
    `<rect y="${y}" width="${width}" height="${size + 56}" fill="${panel.bg}"/>` +
    items
      .map((text, index) => {
        const x = 32 + index * pitch
        return (
          place(input(index), x, y + 16, size, panel, modeOf(index)) +
          label(
            text,
            x + size / 2,
            y + size + 40,
            panel.fg,
            13,
            'ui-monospace, Menlo, monospace'
          )
        )
      })
      .join('')
  const rowHeight = size + 56
  const body = [
    row(
      0,
      LIGHT,
      names,
      () => undefined,
      (index) => names[index]
    ),
    row(
      rowHeight,
      DARK,
      names,
      () => undefined,
      (index) => names[index]
    ),
    row(
      rowHeight * 2,
      LIGHT,
      modes,
      (index) => modes[index],
      () => 'fupf'
    ),
  ].join('')
  writeSvgAndPng('fupf-identicons', width, rowHeight * 3, body, 2)
}

awesomeImage()
readmeImage()
console.log(`wrote images to ${DOCS}`)
