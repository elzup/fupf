// 文字列から identicon 用の byte 列を作る。他言語へ移植しても同じ結果になるよう、
// 文字列は UTF-8 の byte 列にしてからハッシュする (UTF-16 のコード単位は使わない)

const REPLACEMENT_CHARACTER = 0xfffd

function isLoneSurrogate(code: number): boolean {
  return code >= 0xd800 && code <= 0xdfff
}

function encodeCodePoint(code: number): number[] {
  if (code < 0x80) return [code]
  if (code < 0x800) return [0xc0 | (code >> 6), 0x80 | (code & 0x3f)]
  if (code < 0x10000) {
    return [
      0xe0 | (code >> 12),
      0x80 | ((code >> 6) & 0x3f),
      0x80 | (code & 0x3f),
    ]
  }
  return [
    0xf0 | (code >> 18),
    0x80 | ((code >> 12) & 0x3f),
    0x80 | ((code >> 6) & 0x3f),
    0x80 | (code & 0x3f),
  ]
}

/**
 * TextEncoder と同じ UTF-8 の byte 列 (対になっていないサロゲートは U+FFFD にする)。
 * ライブラリは DOM / Node の型に依存しないので TextEncoder を使わず自前で変換する
 */
export function utf8Bytes(text: string): number[] {
  return Array.from(text).flatMap((char) => {
    const code = char.codePointAt(0) ?? REPLACEMENT_CHARACTER
    return encodeCodePoint(isLoneSurrogate(code) ? REPLACEMENT_CHARACTER : code)
  })
}

/**
 * cyrb53 (bryc, public domain) を byte 列に適用し、53bit の結果の下位 40bit を
 * little endian の 5 byte で返す。暗号学的な強さは無い (identicon の見た目を散らす用途)
 */
export function cyrb53Bytes(bytes: readonly number[]): number[] {
  // 以下の定数はすべて cyrb53 の原典どおり
  const mixed = bytes.reduce(
    ([h1, h2], byte) => [
      Math.imul(h1 ^ byte, 2654435761),
      Math.imul(h2 ^ byte, 1597334677),
    ],
    [0xdeadbeef, 0x41c6ce57]
  )
  const first =
    Math.imul(mixed[0] ^ (mixed[0] >>> 16), 2246822507) ^
    Math.imul(mixed[1] ^ (mixed[1] >>> 13), 3266489909)
  const second =
    Math.imul(mixed[1] ^ (mixed[1] >>> 16), 2246822507) ^
    Math.imul(first ^ (first >>> 13), 3266489909)
  return [
    first & 0xff,
    (first >>> 8) & 0xff,
    (first >>> 16) & 0xff,
    (first >>> 24) & 0xff,
    second & 0xff,
  ]
}
