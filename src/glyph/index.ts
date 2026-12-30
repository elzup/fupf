import { renderAmida, type AmidaOptions } from './modes/amida.js'
import { renderAster, type AsterOptions } from './modes/aster.js'
import { renderBox, type BoxOptions } from './modes/box.js'
import { renderDotLine, type DotLineOptions } from './modes/dotLine.js'
import { renderEdges, type EdgesOptions } from './modes/edges.js'
import { renderNested, type NestedOptions } from './modes/nested.js'
import { renderPath, type PathOptions } from './modes/path.js'
import { renderPos16, type Pos16Options } from './modes/pos16.js'
import { renderSymbols, type SymbolsOptions } from './modes/symbols.js'
import { renderTriSplit, type TriSplitOptions } from './modes/triSplit.js'

export { renderGlyph, type GlyphMode, type GlyphOptions } from './render.js'
export {
  IDENTICON_HUES,
  identiconBytes,
  renderIdenticon,
  type IdenticonInput,
  type IdenticonOptions,
  type IdenticonResult,
} from './identicon.js'
export { renderAmida, renderAster, renderBox, renderDotLine, renderEdges }
export { renderNested, renderPath, renderPos16, renderSymbols, renderTriSplit }
export type {
  AmidaOptions,
  AsterOptions,
  BoxOptions,
  DotLineOptions,
  EdgesOptions,
  NestedOptions,
  PathOptions,
  Pos16Options,
  SymbolsOptions,
  TriSplitOptions,
}
export { stateFromIndex, type PatternState } from './bits.js'
export { traceAmida, type AmidaTrace } from './modes/amida.js'
export { ASTER_COLORS } from './modes/aster.js'
export {
  DEFAULT_PALETTE,
  GLYPH_THEMES,
  MODE_PALETTES,
  resolvePalette,
  type ColorOptions,
  type GlyphPalette,
  type GlyphThemeName,
  type Paint,
} from './palette.js'
export { renderSymbolPreview } from './modes/symbols.js'
export * from './types.js'
