import { useState } from 'react'
import { renderIdenticon, type IdenticonMode } from 'fupf-glyph'
import { useMessages } from '../i18n'
import { identiconCodeSample } from '../lib/identiconSample'
import { CodeSample } from './CodeSample'
import { IdenticonLayout } from './IdenticonLayout'

const DEFAULT_INPUT = 'fupf'
// 同じ入力を大きさ違いで並べ、アバターの実寸 (24〜48px) でも形が読めるかを見せる
const PREVIEW_SIZES = [96, 48, 32, 24]
const SAMPLE_SIZE = 48
// デモは pos16 を看板にする (掲載画像と同じ)。API の既定 (nested) とは別に決める
const DEMO_MODES: readonly IdenticonMode[] = ['pos16', 'nested', 'aster']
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
  const [mode, setMode] = useState<IdenticonMode>(DEMO_MODES[0])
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
        <div
          className="radio-group segment"
          role="radiogroup"
          aria-label={m.identicon.modeLabel}
        >
          {DEMO_MODES.map((value) => (
            <span key={value}>
              <input
                type="radio"
                name="identicon-mode"
                id={`identicon-mode-${value}`}
                value={value}
                checked={mode === value}
                onChange={() => setMode(value)}
              />
              <label htmlFor={`identicon-mode-${value}`}>{value}</label>
            </span>
          ))}
        </div>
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
      {DEMO_MODES.map((value) => (
        <div key={value} className="identicon-sample-row">
          <code className="identicon-sample-mode">{value}</code>
          <ul className="identicon-samples">
            {SAMPLE_NAMES.map((name) => (
              <li key={name}>
                <Identicon input={name} size={SAMPLE_SIZE} mode={value} />
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
