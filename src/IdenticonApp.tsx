import { useEffect } from 'react'
import { IdenticonDemo } from './components/IdenticonDemo'
import { LangSwitch } from './components/LangSwitch'
import { THEMES, ThemeSwitch, type Theme } from './components/ThemeSwitch'
import { useStoredChoice } from './hooks/useStoredChoice'
import { getMessages, LANGS, MessagesContext, type Lang } from './i18n'

const LANG_KEY = 'fupf-identicon-lang'
const THEME_KEY = 'fupf-identicon-theme'
const THEME_COLORS: Record<Theme, string> = {
  light: '#ffffff',
  dark: '#0f0f11',
}

/** identicon だけのページ (identicon.html)。英語・ライトが既定で、どちらも切り替えられる */
export default function IdenticonApp() {
  const [lang, setLang] = useStoredChoice<Lang>(LANG_KEY, LANGS, 'en')
  const [theme, setTheme] = useStoredChoice<Theme>(THEME_KEY, THEMES, 'light')
  const m = getMessages(lang)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLORS[theme])
  }, [theme])

  return (
    <MessagesContext.Provider value={m}>
      <header className="identicon-header">
        <div>
          <h1>{m.identicon.pageTitle}</h1>
          <a href="./">{m.identicon.backLink}</a>
        </div>
        <div className="identicon-switches">
          <ThemeSwitch theme={theme} onChange={setTheme} />
          <LangSwitch lang={lang} onChange={setLang} />
        </div>
      </header>
      <IdenticonDemo />
    </MessagesContext.Provider>
  )
}
