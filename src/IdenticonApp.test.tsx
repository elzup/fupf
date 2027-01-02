import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import IdenticonApp from './IdenticonApp'
import { STORAGE_KEY } from './lib/constants'

describe('IdenticonApp', () => {
  beforeEach(() => {
    localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  it('starts in English and light, whatever the glyph page stored', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ lang: 'ja' }))
    render(<IdenticonApp />)
    expect(screen.getByRole('link', { name: '← All glyphs' })).toHaveAttribute(
      'href',
      './'
    )
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('switches the language and the theme and keeps them for this page only', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ currentMode: 'pos16' }))
    render(<IdenticonApp />)
    fireEvent.click(screen.getByLabelText('日本語'))
    fireEvent.click(screen.getByLabelText('ダーク'))
    expect(
      screen.getByRole('link', { name: '← グリフの一覧' })
    ).toBeInTheDocument()
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('fupf-identicon-lang')).toBe('ja')
    expect(localStorage.getItem('fupf-identicon-theme')).toBe('dark')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toEqual({
      currentMode: 'pos16',
    })
    expect(window.location.search).toBe('')
  })
})
