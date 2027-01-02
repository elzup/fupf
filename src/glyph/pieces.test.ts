import { describe, expect, it } from 'vitest'
import { renderAster, renderNested, renderPos16 } from '.'

const countOf = (text: string, part: string) => text.split(part).length - 1
const paints = [
  '#000001',
  '#000002',
  '#000003',
  '#000004',
  '#000005',
  '#000006',
  '#000007',
  '#000008',
].map((color) => ({ color }))

describe('nested piece options', () => {
  it('draws each piece on its own with its paint, even when outer and inner merge', () => {
    const { svg } = renderNested(0b1000_1000, { piecePaints: paints })
    expect(
      countOf(
        svg,
        '<polygon points="3.2,3.2 36.8,3.2 28.4,11.6 11.6,11.6" fill="#000001"'
      )
    ).toBe(1)
    expect(
      countOf(svg, '<polygon points="11.6,11.6 28.4,11.6 20,20" fill="#000005"')
    ).toBe(1)
  })

  it('draws the frame edge of missing edge pieces only', () => {
    const { svg } = renderNested(0b1000_0000, {
      piecePaints: paints,
      edgePieces: [0, 1, 5],
    })
    // 外上はあるので辺を描かない。外右は外枠の辺、内右は内枠の辺
    expect(countOf(svg, 'stroke-width="1.4"')).toBe(2)
    expect(svg).toContain(
      'x1="36.8" y1="4.2" x2="36.8" y2="35.8" stroke="#000002"'
    )
    expect(svg).toContain(
      'x1="28.4" y1="12.6" x2="28.4" y2="27.4" stroke="#000006"'
    )
  })
})

describe('aster piece options', () => {
  it('fills each sector with the paint of its piece', () => {
    const { svg } = renderAster(0b1110_0000, {
      piecePaints: paints,
      cross: false,
    })
    expect(svg).toContain('fill="#000001"')
    expect(svg).toContain('fill="#000002"')
    expect(svg).not.toContain('fill="#000003"')
  })

  it('draws the arc of missing edge pieces only', () => {
    const { svg } = renderAster(0b1100_0000, {
      piecePaints: paints,
      edgePieces: [0, 1, 2],
      cross: false,
    })
    // 扇形 0 はあるので弧を描かない
    expect(countOf(svg, 'stroke-width="1.4"')).toBe(2)
    expect(svg).toContain('fill="none" stroke="#000002" stroke-width="1.4"')
    expect(svg).toContain('fill="none" stroke="#000003" stroke-width="1.4"')
  })
})

describe('pos16 part paints', () => {
  const partPaints = {
    start: { color: '#00000a' },
    end: { color: '#00000b' },
    line: { color: '#00000c' },
    dots: { color: '#00000d' },
  }

  it('paints the start, the end, the line and the dots by role', () => {
    const { svg } = renderPos16(0x0f, { partPaints })
    for (const color of ['#00000a', '#00000b', '#00000c', '#00000d']) {
      expect(svg).toContain(color)
    }
  })

  it('keeps all 3 marker colors when the start and the end are the same', () => {
    const { svg } = renderPos16(0x55, { partPaints })
    for (const color of ['#00000a', '#00000b', '#00000c']) {
      expect(svg).toContain(color)
    }
  })
})
