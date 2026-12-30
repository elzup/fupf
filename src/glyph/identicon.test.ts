import { describe, expect, it } from 'vitest'
import { IDENTICON_HUES, identiconBytes, renderIdenticon } from '.'

const countOf = (text: string, part: string) => text.split(part).length - 1

describe('identiconBytes', () => {
  // 公開後に値が変わると全員の identicon が変わる。ハッシュを変えるなら major を上げる
  it('keeps the published hash of strings stable', () => {
    expect(identiconBytes('alice')).toEqual([34, 190, 7, 133, 20])
    expect(identiconBytes('山田太郎')).toEqual([23, 147, 131, 125, 26])
  })

  it('uses the first 5 bytes of a byte array as is', () => {
    const digest = new Uint8Array([1, 2, 3, 4, 5, 6, 7])
    expect(identiconBytes(digest)).toEqual([1, 2, 3, 4, 5])
  })

  it('rejects byte arrays shorter than 5', () => {
    expect(() => identiconBytes([1, 2, 3, 4])).toThrow(RangeError)
  })

  it.each([[[1, 2, 3, 4, 256]], [[1, 2, 3, 4, -1]], [[1, 2, 3, 4, 0.5]]])(
    'rejects values that are not bytes: %j',
    (bytes) => {
      expect(() => identiconBytes(bytes)).toThrow(RangeError)
    }
  )
})

describe('renderIdenticon', () => {
  it('returns a standalone svg of the given size', () => {
    const { svg, bytes } = renderIdenticon('alice', { size: 48 })
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true)
    expect(svg).toContain('width="48" height="48"')
    expect(bytes).toEqual(identiconBytes('alice'))
  })

  it('places four glyph cells on a 2x2 grid', () => {
    const { svg } = renderIdenticon([0xff, 0xff, 0xff, 0xff, 0])
    for (const position of ['x="0" y="0"', 'x="40" y="0"', 'x="0" y="40"']) {
      expect(svg).toContain(position)
    }
    expect(svg).toContain('x="40" y="40"')
  })

  it('picks the hue from the upper 4 bits of the color byte', () => {
    const { svg } = renderIdenticon([0, 0, 0, 0, 0x30])
    expect(svg).toContain(`<g color="${IDENTICON_HUES[3]}">`)
  })

  it('knocks out the cells set in the lower 4 bits of the color byte', () => {
    expect(countOf(renderIdenticon([1, 2, 3, 4, 0x00]).svg, '<mask ')).toBe(0)
    expect(countOf(renderIdenticon([1, 2, 3, 4, 0x05]).svg, '<mask ')).toBe(2)
    expect(countOf(renderIdenticon([1, 2, 3, 4, 0x0f]).svg, '<mask ')).toBe(4)
  })

  it('names masks by mode and glyph byte so repeated identicons stay valid', () => {
    const { svg } = renderIdenticon([0xa5, 0xa5, 0, 0, 0x0c])
    expect(countOf(svg, 'id="fupf-ko-nested-a5"')).toBe(2)
  })

  it('draws with currentColor only when colored is false', () => {
    const { svg } = renderIdenticon('alice', { colored: false })
    expect(svg).toContain('<g>')
    expect(IDENTICON_HUES.some((hue) => svg.includes(hue))).toBe(false)
  })

  it('renders other glyph modes', () => {
    const nested = renderIdenticon('alice').svg
    const triSplit = renderIdenticon('alice', { mode: 'triSplit' }).svg
    expect(triSplit).not.toBe(nested)
    expect(triSplit).toContain('fupf-ko-triSplit-')
  })

  it('does not put the input text into the svg', () => {
    const { svg } = renderIdenticon('zoe@example.com')
    expect(svg).not.toContain('zoe')
  })
})
