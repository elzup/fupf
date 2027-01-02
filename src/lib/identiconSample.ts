import type { IdenticonMode } from 'fupf-glyph'
import { PACKAGE_NAME } from './codeSample'

export const DEFAULT_IDENTICON_MODE: IdenticonMode = 'nested'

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
  mode: IdenticonMode
): string {
  const options = mode === DEFAULT_IDENTICON_MODE ? '' : `, { mode: '${mode}' }`
  return [
    `import { renderIdenticon } from '${PACKAGE_NAME}'`,
    '',
    `const { svg } = renderIdenticon(${quoteLiteral(input)}${options})`,
  ].join('\n')
}
