import { cyrb53Bytes, utf8Bytes } from './hash.js'
import type { Paint } from './palette.js'
import { renderGlyph, type GlyphOptions } from './render.js'

/** 文字列 (UTF-8 にしてハッシュする) か、用意済みのハッシュの byte 列 (先頭 5 byte を使う) */
export type IdenticonInput = string | ArrayLike<number>

/** identicon に使えるグリフのモード */
export type IdenticonMode = 'nested' | 'aster' | 'pos16'

export const IDENTICON_MODES: readonly IdenticonMode[] = [
  'nested',
  'aster',
  'pos16',
]

export interface IdenticonOptions {
  /** グリフのモード */
  mode: IdenticonMode
  /** 出力する SVG の width / height (px) */
  size: number
}

export interface IdenticonResult {
  svg: string
  /** 使った 5 byte。byte 0 が形 (グリフ)、byte 1-4 が色 */
  bytes: number[]
}

/** 濃淡の段: 0 = 薄い、1 = そのまま、2 = 濃い */
export type IdenticonTone = 0 | 1 | 2

/** byte 1-4 を読み解いた色の指定 */
export interface IdenticonSpec {
  /** 形 (グリフの byte) */
  shape: number
  /** 主の 3 色の色相 (0-15、互いに違う) */
  hues: readonly [number, number, number]
  /** 鍵の 3 部品が 8 部品の環のどこから始まるか (0-7)。pos16 では使わない */
  keyStart: number
  /** 鍵の 3 部品それぞれの濃淡 */
  tones: readonly [IdenticonTone, IdenticonTone, IdenticonTone]
}

const BYTE_LENGTH = 5
const VIEW = 40
const DEFAULT_SIZE = 64
const HUE_COUNT = 16
const KEY_COUNT = 3
const RING_LENGTH = 8
const TONE_COUNT = 3
const NEUTRAL_TONE: IdenticonTone = 1
/** 16 色相から互いに違う 3 色を順序つきで選ぶ通り数 (16 × 15 × 14) */
const PALETTE_COUNT = HUE_COUNT * (HUE_COUNT - 1) * (HUE_COUNT - 2)

/**
 * 16 色相 (OKLCH で 25° から 22.5° 刻み) ごとの [薄い, そのまま, 濃い]。
 * OKLCH から実行時に計算すると JS エンジンの浮動小数の差で hex が変わりうるので、計算済みの値を持つ。
 * L0.78 / 0.64 / 0.50、C0.15 (sRGB に入るまで C を下げた値)。どの段も白い地と暗い地の両方で見える明るさ
 */
export const IDENTICON_PALETTE: readonly (readonly [string, string, string])[] =
  [
    ['#fd968f', '#d8625c', '#a83634'],
    ['#fd9b68', '#d36b2e', '#9e4505'],
    ['#f4a437', '#bf7b0f', '#895709'],
    ['#d9b427', '#a88905', '#776107'],
    ['#b5c242', '#8a9500', '#626a09'],
    ['#87cd6b', '#5ca03e', '#327506'],
    ['#4ad496', '#16a56e', '#0b764d'],
    ['#1fd3bf', '#18a292', '#117367'],
    ['#1acfdf', '#199eaa', '#02717a'],
    ['#32c8fd', '#169ac5', '#086d8d'],
    ['#7dbdfe', '#3690e3', '#0465af'],
    ['#9fb3fe', '#6e83e6', '#4858b7'],
    ['#bda7ff', '#9477dd', '#6b4cae'],
    ['#de97f6', '#b16cc7', '#85429a'],
    ['#f68fd5', '#c664a8', '#98397e'],
    ['#fe91b0', '#d46084', '#a4345c'],
  ]

/**
 * 8 部品を環に並べた順 (部品の番号)。nested は辺ごとに外と内を並べる (外上・内上・外右・内右 …)。
 * 外だけを先に並べると、鍵の 3 色が外側に集まる。aster は扇形を上から時計回り
 */
const RINGS: Record<Exclude<IdenticonMode, 'pos16'>, readonly number[]> = {
  nested: [0, 4, 1, 5, 2, 6, 3, 7],
  aster: [0, 1, 2, 3, 4, 5, 6, 7],
}

function isByte(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= 255
}

/** identicon に使う 5 byte を返す。文字列は cyrb53 (UTF-8) でハッシュし、byte 列はそのまま使う */
export function identiconBytes(input: IdenticonInput): number[] {
  if (typeof input === 'string') {
    return cyrb53Bytes(utf8Bytes(input)).slice(0, BYTE_LENGTH)
  }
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

/** 0 から PALETTE_COUNT-1 の番号を、互いに違う 3 色相にする */
function huesOf(paletteIndex: number): [number, number, number] {
  const picks = [
    paletteIndex % HUE_COUNT,
    Math.floor(paletteIndex / HUE_COUNT) % (HUE_COUNT - 1),
    Math.floor(paletteIndex / (HUE_COUNT * (HUE_COUNT - 1))) % (HUE_COUNT - 2),
  ]
  const hues = picks.reduce<number[]>((picked, pick) => {
    const rest = Array.from({ length: HUE_COUNT }, (_, hue) => hue).filter(
      (hue) => !picked.includes(hue)
    )
    return [...picked, rest[pick]]
  }, [])
  return [hues[0], hues[1], hues[2]]
}

/**
 * byte 1-4 を 32bit の数として読み、配色 (3360 通り)・鍵の開始位置 (8 通り)・鍵の濃淡 (27 通り) を順に取り出す。
 * 2^32 は 3360 × 8 × 27 で割り切れないが、余りによる偏りは 1 通りあたり 1/5917 以下で見た目には出ない
 */
export function identiconSpec(bytes: readonly number[]): IdenticonSpec {
  const color =
    ((bytes[1] << 24) | (bytes[2] << 16) | (bytes[3] << 8) | bytes[4]) >>> 0
  const afterPalette = Math.floor(color / PALETTE_COUNT)
  const toneIndex =
    Math.floor(afterPalette / RING_LENGTH) % TONE_COUNT ** KEY_COUNT
  const toneAt = (key: number) =>
    (Math.floor(toneIndex / TONE_COUNT ** key) % TONE_COUNT) as IdenticonTone
  return {
    shape: bytes[0],
    hues: huesOf(color % PALETTE_COUNT),
    keyStart: afterPalette % RING_LENGTH,
    tones: [toneAt(0), toneAt(1), toneAt(2)],
  }
}

const paintOf = (hue: number, tone: IdenticonTone): Paint => ({
  color: IDENTICON_PALETTE[hue][tone],
})

/**
 * 環の位置ごとの色。鍵 (開始位置から 3 つ) は主の 3 色を 1 つずつ鍵の濃淡で、
 * 残りの 5 つは 3 色を順に繰り返して濃淡はそのまま
 */
function ringPaints(spec: IdenticonSpec): Paint[] {
  return Array.from({ length: RING_LENGTH }, (_, position) => {
    const offset = (position - spec.keyStart + RING_LENGTH) % RING_LENGTH
    if (offset < KEY_COUNT) {
      return paintOf(spec.hues[offset], spec.tones[offset])
    }
    return paintOf(spec.hues[(offset - KEY_COUNT) % KEY_COUNT], NEUTRAL_TONE)
  })
}

function glyphOptionsOf(
  mode: IdenticonMode,
  spec: IdenticonSpec
): GlyphOptions {
  const base = { size: VIEW, palette: { guide: { color: 'none' } } }
  if (mode === 'pos16') {
    const [start, end, line] = [0, 1, 2].map((key) =>
      paintOf(spec.hues[key], spec.tones[key])
    )
    const dots = paintOf(spec.hues[0], NEUTRAL_TONE)
    return { ...base, mode, partPaints: { start, end, line, dots } }
  }
  const ring = RINGS[mode]
  const paints = ringPaints(spec)
  const piecePaints = Array.from(
    { length: RING_LENGTH },
    (_, piece) => paints[ring.indexOf(piece)]
  )
  const edgePieces = Array.from(
    { length: KEY_COUNT },
    (_, key) => ring[(spec.keyStart + key) % RING_LENGTH]
  )
  return { ...base, mode, piecePaints, edgePieces }
}

/** 隠したガイド線 (線を none にした補助線・枠) は描いても見えないので出力から除く */
const HIDDEN_ELEMENT = /<(?:line|polygon|rect)\b[^>]*\bstroke="none"[^>]*\/>/g

/**
 * 入力から identicon を SVG 文字列で描く。地は塗らない (透明)。
 * 主の 3 色はグリフの鍵の 3 部品に 1 つずつ置き、部品が無いときはその色で外周の線を描くので、
 * どの形でも 3 色とも見える
 */
export function renderIdenticon(
  input: IdenticonInput,
  options: Partial<IdenticonOptions> = {}
): IdenticonResult {
  const { mode = 'nested', size = DEFAULT_SIZE } = options
  // 型の効かない JS から 0.2.0 までのモード (edges など) を渡されたとき、描画の途中で分かりにくく落ちないようにする
  if (!IDENTICON_MODES.includes(mode)) {
    throw new RangeError(
      `identicon mode must be one of ${IDENTICON_MODES.join(', ')}, got ${String(mode)}`
    )
  }
  const bytes = identiconBytes(input)
  const spec = identiconSpec(bytes)
  const glyph = renderGlyph(spec.shape, glyphOptionsOf(mode, spec)).svg
  const inner = glyph
    .replace(/^<svg[^>]*>/, '')
    .replace(/<\/svg>$/, '')
    .replace(HIDDEN_ELEMENT, '')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW} ${VIEW}" width="${size}" height="${size}">${inner}</svg>`
  return { svg, bytes }
}
