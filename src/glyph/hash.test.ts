import { describe, expect, it } from 'vitest'
import { cyrb53Bytes, utf8Bytes } from './hash'

// 原典の cyrb53 (文字列の charCodeAt を混ぜる版)。ASCII なら byte 列版と結果が一致するはず
function referenceCyrb53(text: string): number {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index)
    h1 = Math.imul(h1 ^ code, 2654435761)
    h2 = Math.imul(h2 ^ code, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507)
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507)
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return 4294967296 * (2097151 & h2) + (h1 >>> 0)
}

const lowBytes = (value: number) =>
  [0, 1, 2, 3, 4].map((index) => Math.floor(value / 256 ** index) % 256)

describe('utf8Bytes', () => {
  it.each(['', 'alice', 'Zoë', '山田太郎', '👩‍💻', 'a\uD800b', '\uDC00'])(
    'matches TextEncoder for %j',
    (text) => {
      expect(utf8Bytes(text)).toEqual([...new TextEncoder().encode(text)])
    }
  )
})

describe('cyrb53Bytes', () => {
  it.each(['', 'alice', 'bob', 'elzup', 'zoe@example.com'])(
    'returns the low 40 bits of cyrb53 for %j',
    (text) => {
      expect(cyrb53Bytes(utf8Bytes(text))).toEqual(
        lowBytes(referenceCyrb53(text))
      )
    }
  )
})
