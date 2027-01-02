import { IdenticonDemo } from './components/IdenticonDemo'
import { LangSwitch } from './components/LangSwitch'
import { useStoredLang } from './hooks/useStoredLang'
import { getMessages, MessagesContext } from './i18n'

/** identicon だけのページ (identicon.html)。グリフのページとは言語の設定だけを共有する */
export default function IdenticonApp() {
  const [lang, setLang] = useStoredLang()
  const m = getMessages(lang)

  return (
    <MessagesContext.Provider value={m}>
      <header className="identicon-header">
        <div>
          <h1>{m.identicon.pageTitle}</h1>
          <a href="./">{m.identicon.backLink}</a>
        </div>
        <LangSwitch lang={lang} onChange={setLang} />
      </header>
      <IdenticonDemo />
    </MessagesContext.Provider>
  )
}
