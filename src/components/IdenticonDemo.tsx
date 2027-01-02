import { useState } from 'react'
import {
  IDENTICON_MODES,
  renderIdenticon,
  type IdenticonMode,
} from 'fupf-glyph'
import { useMessages } from '../i18n'
import {
  DEFAULT_IDENTICON_MODE,
  identiconCodeSample,
} from '../lib/identiconSample'
import { CodeSample } from './CodeSample'
import { IdenticonLayout } from './IdenticonLayout'

const DEFAULT_INPUT = 'fupf'
// 同じ入力を大きさ違いで並べ、アバターの実寸 (24〜48px) でも形が読めるかを見せる
const PREVIEW_SIZES = [96, 48, 32, 24]
const SAMPLE_SIZE = 48
const SAMPLE_NAMES = [
  'alice',
  'bob',
  'carol',
  'dave',
  'erin',
  'frank',
  'grace',
  'heidi',
  'ivan',
  'judy',
  'mallory',
  'trent',
]

const toHex = (bytes: number[]) =>
  bytes.map((byte) => byte.toString(16).padStart(2, '0')).join(' ')

function Identicon({
  input,
  size,
  mode,
}: {
  input: string
  size: number
  mode: IdenticonMode
}) {
  const { svg } = renderIdenticon(input, { size, mode })
  return (
    <span
      className="identicon"
      aria-hidden="true"
      // svg はハッシュの byte から組み立てたもので、入力の文字列は含まない
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

export function IdenticonDemo() {
  const m = useMessages()
  const [input, setInput] = useState(DEFAULT_INPUT)
  const [mode, setMode] = useState<IdenticonMode>(DEFAULT_IDENTICON_MODE)
  const { bytes } = renderIdenticon(input)

  return (
    <section className="identicon-demo" aria-labelledby="identicon-heading">
      <h2 id="identicon-heading">{m.identicon.heading}</h2>
      <p className="desc">{m.identicon.description}</p>
      <div className="identicon-controls">
        <input
          type="text"
          className="identicon-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          aria-label={m.identicon.inputLabel}
        />
        <label>
          {m.identicon.modeLabel}{' '}
          <select
            value={mode}
            onChange={(event) => setMode(event.target.value as IdenticonMode)}
          >
            {IDENTICON_MODES.map((value) => (
              <option key={value} value={value}>
                {m.modes[value]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="identicon-main">
        <div className="identicon-sizes">
          {PREVIEW_SIZES.map((size) => (
            <Identicon key={size} input={input} size={size} mode={mode} />
          ))}
        </div>
        <div className="identicon-bytes">
          {m.identicon.bytes}: <code>{toHex(bytes)}</code>
        </div>
        <IdenticonLayout bytes={bytes} mode={mode} />
        <CodeSample code={identiconCodeSample(input, mode)} />
      </div>
      <h3>{m.identicon.samples}</h3>
      <ul className="identicon-samples">
        {SAMPLE_NAMES.map((name) => (
          <li key={name}>
            <Identicon input={name} size={SAMPLE_SIZE} mode={mode} />
            <span>{name}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
