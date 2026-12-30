import type { GlyphMode } from 'fupf-glyph'
import { PACKAGE_NAME } from './codeSample'

export const DEFAULT_IDENTICON_MODE: GlyphMode = 'nested'

/** 入力をそのまま貼れる JS の文字列リテラルにする (コード例はシングルクォートで統一) */
export function quoteLiteral(text: string): string {
  const escaped = text
    .replaceAll('\\', '\\\\')
    .replaceAll("'", "\\'")
    .replaceAll('\n', '\\n')
  return `'${escaped}'`
}

/** 既定値と同じオプションは書かない (コード例を最短にする) */
export function identiconCodeSample(
  input: string,
  mode: GlyphMode,
  isColored: boolean
): string {
  const entries = [
    mode === DEFAULT_IDENTICON_MODE ? undefined : `mode: '${mode}'`,
    isColored ? undefined : 'colored: false',
  ].filter((entry) => entry !== undefined)
  const options = entries.length > 0 ? `, { ${entries.join(', ')} }` : ''
  return [
    `import { renderIdenticon } from '${PACKAGE_NAME}'`,
    '',
    `const { svg } = renderIdenticon(${quoteLiteral(input)}${options})`,
  ].join('\n')
}
