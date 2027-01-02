import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { IdenticonDemo } from './IdenticonDemo'

const PREVIEW_COUNT = 4
const SAMPLE_COUNT = 12
const MODE_COUNT = 3

describe('IdenticonDemo', () => {
  it('renders the default input at several sizes and the sample names', () => {
    const { container } = render(<IdenticonDemo />)
    expect(screen.getByLabelText('Identicon にする文字列')).toHaveValue('fupf')
    expect(container.querySelectorAll('.identicon > svg')).toHaveLength(
      PREVIEW_COUNT + SAMPLE_COUNT * MODE_COUNT
    )
    expect(screen.getAllByText('alice')).toHaveLength(MODE_COUNT)
  })

  it('redraws the preview, bytes and code when the input changes', () => {
    const { container } = render(<IdenticonDemo />)
    const before = container.querySelector('.identicon-sizes')?.innerHTML
    fireEvent.change(screen.getByLabelText('Identicon にする文字列'), {
      target: { value: 'alice' },
    })
    expect(container.querySelector('.identicon-sizes')?.innerHTML).not.toBe(
      before
    )
    expect(screen.getByText('22 be 07 85 14')).toBeInTheDocument()
    expect(container.querySelector('.code-sample code')?.textContent).toContain(
      "renderIdenticon('alice', { mode: 'pos16' })"
    )
  })

  it('starts on pos16 and omits the default mode from the code sample', () => {
    const { container } = render(<IdenticonDemo />)
    expect(screen.getByLabelText('pos16')).toBeChecked()
    fireEvent.click(screen.getByLabelText('nested'))
    expect(container.querySelector('.code-sample code')?.textContent).toContain(
      "renderIdenticon('fupf')"
    )
  })

  it('shows which bytes of the input go to which field', () => {
    const { container } = render(<IdenticonDemo />)
    fireEvent.click(screen.getByLabelText('nested'))
    fireEvent.change(screen.getByLabelText('Identicon にする文字列'), {
      target: { value: 'alice' },
    })
    // alice = 22 be 07 85 14: 形 0x22、色の数 n = 0xbe078514
    expect(screen.getByText('0x22')).toBeInTheDocument()
    expect(screen.getByText('n = 3188163860')).toBeInTheDocument()
    // 色相 4・1・6、開始位置 2、濃淡は 濃い・そのまま・濃い
    const values = [
      ...container.querySelectorAll('.identicon-layout tbody tr'),
    ].map((row) => row.lastElementChild?.textContent?.trim())
    expect(values).toEqual(['0x22', '4 1 6', '2', '濃い そのまま 濃い', ''])
    expect(screen.getByText('185,794,560 (27.5bit)')).toBeInTheDocument()
  })

  it('drops the key start from the layout for pos16', () => {
    render(<IdenticonDemo />)
    fireEvent.click(screen.getByLabelText('pos16'))
    expect(screen.queryByText(/8 部品の環/)).not.toBeInTheDocument()
    expect(screen.getByText('23,224,320 (24.5bit)')).toBeInTheDocument()
  })
})
