import { useEffect, useState } from 'react'
import { detectLang, type Lang } from '../i18n'
import { STORAGE_KEY } from '../lib/constants'
import { loadState } from '../lib/state'

function readStored(): Record<string, unknown> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? (JSON.parse(raw) as unknown) : null
    return parsed !== null && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>)
      : {}
  } catch {
    // localStorage 不可・壊れた JSON は保存無しとして扱う
    return {}
  }
}

/**
 * グリフのページと同じ保存先から言語だけを読み書きする。
 * usePersistentState は表示設定を URL に書き出すので、identicon のページでは使わない
 */
export function useStoredLang(): [Lang, (lang: Lang) => void] {
  const [lang, setLang] = useState<Lang>(
    () => loadState(readStored()).lang ?? detectLang(navigator.language)
  )

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...readStored(), lang })
      )
    } catch {
      // localStorage 不可の環境では保存しないだけで表示は続ける
    }
  }, [lang])

  return [lang, setLang]
}
