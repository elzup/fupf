import { describe, expect, it } from 'vitest'
import { identiconCodeSample, quoteLiteral } from './identiconSample'

describe('quoteLiteral', () => {
  it('escapes quotes, backslashes and newlines', () => {
    expect(quoteLiteral("it's a\\b\nc")).toBe("'it\\'s a\\\\b\\nc'")
  })
})

describe('identiconCodeSample', () => {
  it('omits options that match the defaults', () => {
    expect(identiconCodeSample('alice', 'nested', true)).toBe(
      [
        "import { renderIdenticon } from 'fupf-glyph'",
        '',
        "const { svg } = renderIdenticon('alice')",
      ].join('\n')
    )
  })

  it('writes the mode and colored options when they differ', () => {
    expect(identiconCodeSample('bob', 'edges', false)).toContain(
      "renderIdenticon('bob', { mode: 'edges', colored: false })"
    )
  })
})
