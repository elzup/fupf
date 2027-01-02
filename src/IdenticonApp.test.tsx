import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import IdenticonApp from './IdenticonApp'
import { STORAGE_KEY } from './lib/constants'

describe('IdenticonApp', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('links back to the glyph page', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ lang: 'ja' }))
    render(<IdenticonApp />)
    expect(
      screen.getByRole('link', { name: '← グリフの一覧' })
    ).toHaveAttribute('href', './')
  })

  it('switches the language and keeps the other stored settings', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ lang: 'ja', currentMode: 'pos16' })
    )
    render(<IdenticonApp />)
    fireEvent.click(screen.getByLabelText('English'))
    expect(
      screen.getByRole('link', { name: '← All glyphs' })
    ).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toEqual({
      lang: 'en',
      currentMode: 'pos16',
    })
    expect(window.location.search).toBe('')
  })
})
