import { cyrb53Bytes, utf8Bytes } from './hash.js'
import { renderGlyph, type GlyphMode, type GlyphOptions } from './render.js'

/** 文字列 (UTF-8 にしてハッシュする) か、用意済みのハッシュの byte 列 (先頭 5 byte を使う) */
export type IdenticonInput = string | ArrayLike<number>

export interface IdenticonOptions {
  /** グリフのモード。2x2 に並べても形が潰れにくい nested が既定 */
  mode: GlyphMode
  /** 出力する SVG の width / height (px) */
  size: number
  /** false で色相を付けず currentColor の単色で描く。反転タイルは残るので形の情報は減らない */
  colored: boolean
}

export interface IdenticonResult {
  svg: string
  /** 使った 5 byte。先頭 4 byte が左上・右上・左下・右下のグリフ、5 byte 目が色 */
  bytes: number[]
}

/** 4 グリフ (32bit) + 色 1 byte */
const BYTE_LENGTH = 5
const CELL = 40
const DEFAULT_SIZE = 64

/**
 * 色 byte の上位 4bit で選ぶ 16 色相。Tailwind 500 段から rose (red と近い) を除いたもの。
 * 500 段は黒地・白地のどちらでも読める明度
 */
export const IDENTICON_HUES: readonly string[] = [
  '#ef4444',
  '#f97316',
  '#f59e0b',
  '#eab308',
  '#84cc16',
  '#22c55e',
  '#10b981',
  '#14b8a6',
  '#06b6d4',
  '#0ea5e9',
  '#3b82f6',
  '#6366f1',
  '#8b5cf6',
  '#a855f7',
  '#d946ef',
  '#ec4899',
]

function isByte(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= 255
}

/** identicon に使う 5 byte を返す。文字列は cyrb53 (UTF-8) でハッシュし、byte 列はそのまま使う */
export function identiconBytes(input: IdenticonInput): number[] {
  if (typeof input === 'string') return cyrb53Bytes(utf8Bytes(input))
  if (input.length < BYTE_LENGTH) {
    throw new RangeError(
      `identicon needs at least ${BYTE_LENGTH} bytes, got ${input.length}`
    )
  }
  const bytes = Array.from({ length: BYTE_LENGTH }, (_, index) => input[index])
  if (!bytes.every(isByte)) {
    throw new RangeError('identicon bytes must be integers from 0 to 255')
  }
  return bytes
}

/** 色 byte の下位 4bit。立っている bit のセルは地を塗り、グリフをくり抜く (左上が最上位 bit) */
function isInverted(colorByte: number, cell: number): boolean {
  return ((colorByte >> (3 - cell)) & 1) === 1
}

/**
 * グリフの形で地をくり抜く。背景色を知らなくても描けるよう、塗りではなく mask で抜く。
 * mask の中身は mode と byte だけで決まるので、id が同じ文書内で重なっても中身は同一で壊れない
 */
function knockout(glyph: string, mode: GlyphMode, glyphByte: number): string {
  const id = `fupf-ko-${mode}-${glyphByte.toString(16).padStart(2, '0')}`
  return `<mask id="${id}"><rect width="${CELL}" height="${CELL}" fill="#fff"/><g color="#000">${glyph}</g></mask><rect width="${CELL}" height="${CELL}" fill="currentColor" mask="url(#${id})"/>`
}

function renderCell(
  glyphByte: number,
  cell: number,
  mode: GlyphMode,
  isTile: boolean
): string {
  const x = (cell % 2) * CELL
  const y = Math.floor(cell / 2) * CELL
  const options = { mode, size: CELL, color: 'currentColor' } as GlyphOptions
  const glyph = renderGlyph(glyphByte, options).svg
  const body = isTile ? knockout(glyph, mode, glyphByte) : glyph
  return `<svg x="${x}" y="${y}" width="${CELL}" height="${CELL}" viewBox="0 0 ${CELL} ${CELL}">${body}</svg>`
}

/**
 * 入力から 2x2 のグリフ identicon を SVG 文字列で描く。
 * 形は 4 byte (32bit)、色 byte は色相 (上位 4bit) と反転するセル (下位 4bit)
 */
export function renderIdenticon(
  input: IdenticonInput,
  options: Partial<IdenticonOptions> = {}
): IdenticonResult {
  const { mode = 'nested', size = DEFAULT_SIZE, colored = true } = options
  const bytes = identiconBytes(input)
  const colorByte = bytes[BYTE_LENGTH - 1]
  const cells = bytes
    .slice(0, 4)
    .map((glyphByte, cell) =>
      renderCell(glyphByte, cell, mode, isInverted(colorByte, cell))
    )
  // 色は内側の g に属性で持たせる: ルートだと利用側の CSS (svg { color }) に負けて消え、
  // style 属性だと style-src の厳しい CSP で無視されるため
  const color = colored ? ` color="${IDENTICON_HUES[colorByte >> 4]}"` : ''
  const viewSize = CELL * 2
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewSize} ${viewSize}" width="${size}" height="${size}"><g${color}>${cells.join('')}</g></svg>`
  return { svg, bytes }
}
