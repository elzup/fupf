import { useEffect, useState } from 'react'

function readStored<T extends string>(
  key: string,
  choices: readonly T[]
): T | undefined {
  try {
    const raw = localStorage.getItem(key)
    return choices.find((choice) => choice === raw)
  } catch {
    // localStorage 不可の環境では保存無しとして既定値を使う
    return undefined
  }
}

/**
 * 選択肢の 1 つを localStorage に覚えておく。保存が無い・壊れているときは fallback。
 * identicon のページはグリフのページと別のキーを使い、ブラウザの言語設定にも従わない
 * (awesome-identicons など英語圏から来る人向けに、英語・ライトを既定にするため)
 */
export function useStoredChoice<T extends string>(
  key: string,
  choices: readonly T[],
  fallback: T
): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(
    () => readStored(key, choices) ?? fallback
  )

  useEffect(() => {
    try {
      localStorage.setItem(key, value)
    } catch {
      // 保存できなくても表示は続ける
    }
  }, [key, value])

  return [value, setValue]
}
