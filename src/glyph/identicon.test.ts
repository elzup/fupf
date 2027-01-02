import { describe, expect, it } from 'vitest'
import {
  IDENTICON_MODES,
  IDENTICON_PALETTE,
  identiconBytes,
  identiconSpec,
  renderIdenticon,
} from '.'

const countOf = (text: string, part: string) => text.split(part).length - 1

/** 外周の線の太さ (40 × 0.035) */
const EDGE_STROKE = 'stroke-width="1.4"'

/** 色の 4 byte を 32bit の数から作る */
const colorBytes = (value: number) => [
  (value >>> 24) & 0xff,
  (value >>> 16) & 0xff,
  (value >>> 8) & 0xff,
  value & 0xff,
]

describe('identiconBytes', () => {
  // 公開後に値が変わると全員の identicon が変わる。ハッシュを変えるなら major を上げる
  it('keeps the published hash of strings stable', () => {
    expect(identiconBytes('alice')).toEqual([34, 190, 7, 133, 20])
    expect(identiconBytes('山田太郎')).toEqual([23, 147, 131, 125, 26])
  })

  it('uses the first 5 bytes of a byte array as is', () => {
    const digest = new Uint8Array([1, 2, 3, 4, 5, 6])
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

describe('identiconSpec', () => {
  it('reads the shape from byte 0', () => {
    expect(identiconSpec([0xa5, 0, 0, 0, 0]).shape).toBe(0xa5)
  })

  it('picks 3 distinct hues in order from the palette number', () => {
    expect(identiconSpec([0, 0, 0, 0, 0]).hues).toEqual([0, 1, 2])
    expect(identiconSpec([0, 0, 0, 0, 1]).hues).toEqual([1, 0, 2])
    // 16 → 1 色目 0、2 色目は残り (1-15) の 2 番目 = 2、3 色目は残りの先頭 = 1
    expect(identiconSpec([0, 0, 0, 0, 16]).hues).toEqual([0, 2, 1])
    expect(identiconSpec([0, ...colorBytes(3359)]).hues).toEqual([15, 14, 13])
  })

  it('reads the key start and the key tones after the palette', () => {
    const spec = identiconSpec([0, ...colorBytes(3360 * (8 * 5 + 3))])
    expect(spec.hues).toEqual([0, 1, 2])
    expect(spec.keyStart).toBe(3)
    // 5 = 2 + 1×3 → 1 つ目が濃い、2 つ目がそのまま、3 つ目が薄い
    expect(spec.tones).toEqual([2, 1, 0])
  })

  it('always picks distinct hues', () => {
    for (let value = 0; value < 2 ** 32; value += 7_919_993) {
      const { hues } = identiconSpec([0, ...colorBytes(value)])
      expect(new Set(hues).size).toBe(3)
    }
  })
})

describe('renderIdenticon', () => {
  it('returns a standalone svg of the given size', () => {
    const { svg, bytes } = renderIdenticon('alice', { size: 48 })
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true)
    expect(svg).toContain('viewBox="0 0 40 40" width="48" height="48"')
    expect(bytes).toEqual(identiconBytes('alice'))
  })

  it('leaves the background transparent and drops the hidden guides', () => {
    for (const mode of IDENTICON_MODES) {
      const { svg } = renderIdenticon('alice', { mode })
      expect(svg).not.toContain('width="40" height="40" fill')
      expect(svg).not.toContain('stroke="none"')
    }
  })

  it.each(IDENTICON_MODES)(
    'shows all 3 key colors for every shape in %s',
    (mode) => {
      const colors = colorBytes(0x1234_5678)
      const { hues, tones } = identiconSpec([0, ...colors])
      const keyColors = hues.map(
        (hue, key) => IDENTICON_PALETTE[hue][tones[key]]
      )
      for (let shape = 0; shape < 256; shape++) {
        const { svg } = renderIdenticon([shape, ...colors], { mode })
        for (const color of keyColors) expect(svg).toContain(color)
      }
    }
  )

  it.each(['nested', 'aster'] as const)(
    'draws at most 3 edges, only where key pieces are missing, in %s',
    (mode) => {
      const colors = colorBytes(0x0bad_cafe)
      const edgesOf = (shape: number) =>
        countOf(renderIdenticon([shape, ...colors], { mode }).svg, EDGE_STROKE)
      for (let shape = 0; shape < 256; shape++) {
        expect(edgesOf(shape)).toBeLessThanOrEqual(3)
      }
      expect(edgesOf(0x00)).toBe(3)
      expect(edgesOf(0xff)).toBe(0)
    }
  )

  it('moves the keys around the ring with the key start', () => {
    // nested の環: 外上・内上・外右・内右・外下・内下・外左・内左。開始位置 2 なら鍵は外右・内右・外下
    const { svg } = renderIdenticon([0x00, ...colorBytes(3360 * 2)])
    // 外右・内右・外下の辺を、両端を 1 ずつ詰めて描く
    expect(svg).toContain('x1="36.8" y1="4.2" x2="36.8" y2="35.8"')
    expect(svg).toContain('x1="28.4" y1="12.6" x2="28.4" y2="27.4"')
    expect(svg).toContain('x1="35.8" y1="36.8" x2="4.2" y2="36.8"')
  })

  it('rejects glyph modes that identicons do not support', () => {
    expect(() =>
      renderIdenticon('alice', { mode: 'edges' as 'nested' })
    ).toThrow(RangeError)
  })

  it('does not put the input text into the svg', () => {
    const { svg } = renderIdenticon('zoe@example.com')
    expect(svg).not.toContain('zoe')
  })
})
