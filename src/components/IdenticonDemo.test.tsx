import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { IdenticonDemo } from './IdenticonDemo'

const PREVIEW_COUNT = 4
const SAMPLE_COUNT = 12

describe('IdenticonDemo', () => {
  it('renders the default input at several sizes and the sample names', () => {
    const { container } = render(<IdenticonDemo />)
    expect(screen.getByLabelText('Identicon にする文字列')).toHaveValue('fupf')
    expect(container.querySelectorAll('.identicon > svg')).toHaveLength(
      PREVIEW_COUNT + SAMPLE_COUNT
    )
    expect(screen.getByText('alice')).toBeInTheDocument()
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
      "renderIdenticon('alice')"
    )
  })

  it('writes non-default options into the code sample', () => {
    const { container } = render(<IdenticonDemo />)
    fireEvent.change(screen.getByLabelText('モード'), {
      target: { value: 'triSplit' },
    })
    fireEvent.click(screen.getByLabelText('色'))
    expect(container.querySelector('.code-sample code')?.textContent).toContain(
      "renderIdenticon('fupf', { mode: 'triSplit', colored: false })"
    )
  })
})
