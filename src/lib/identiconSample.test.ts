import { describe, expect, it } from 'vitest'
import { identiconCodeSample, quoteLiteral } from './identiconSample'

describe('quoteLiteral', () => {
  it('escapes quotes, backslashes and newlines', () => {
    expect(quoteLiteral("it's a\\b\nc")).toBe("'it\\'s a\\\\b\\nc'")
  })
})

describe('identiconCodeSample', () => {
  it('omits options that match the defaults', () => {
    expect(identiconCodeSample('alice', 'nested')).toBe(
      [
        "import { renderIdenticon } from 'fupf-glyph'",
        '',
        "const { svg } = renderIdenticon('alice')",
      ].join('\n')
    )
  })

  it('writes the mode when it differs', () => {
    expect(identiconCodeSample('bob', 'aster')).toContain(
      "renderIdenticon('bob', { mode: 'aster' })"
    )
  })
})
