import {
  IDENTICON_PALETTE,
  identiconSpec,
  type IdenticonMode,
  type IdenticonTone,
} from 'fupf-glyph'
import { useMessages } from '../i18n'

const SHAPE_COUNT = 256
const PALETTE_COUNT = 3360
const RING_LENGTH = 8
const TONE_COUNTS = 27
const PLAIN_TONE: IdenticonTone = 1

const bitsOf = (count: number) => `${Math.log2(count).toFixed(1)}bit`
const countText = (count: number) =>
  `${count.toLocaleString('en-US')} (${bitsOf(count)})`

function Swatch({ hue, tone }: { hue: number; tone: IdenticonTone }) {
  return (
    <span
      className="identicon-swatch"
      style={{ background: IDENTICON_PALETTE[hue][tone] }}
      aria-hidden="true"
    />
  )
}

interface Row {
  key: string
  field: string
  position: string
  count: number
  value: React.ReactNode
}

/** 5 byte がどの項目になり、この入力でどうなったかの表 */
export function IdenticonLayout({
  bytes,
  mode,
}: {
  bytes: number[]
  mode: IdenticonMode
}) {
  const m = useMessages().identicon.layout
  const spec = identiconSpec(bytes)
  const colorNumber =
    ((bytes[1] << 24) | (bytes[2] << 16) | (bytes[3] << 8) | bytes[4]) >>> 0
  const usesKeyStart = mode !== 'pos16'
  const rows: Row[] = [
    {
      key: 'shape',
      field: m.shape,
      position: 'byte0',
      count: SHAPE_COUNT,
      value: `0x${bytes[0].toString(16).padStart(2, '0')}`,
    },
    {
      key: 'palette',
      field: m.palette,
      position: `n mod ${PALETTE_COUNT}`,
      count: PALETTE_COUNT,
      value: spec.hues.map((hue) => (
        <span key={hue} className="identicon-hue">
          <Swatch hue={hue} tone={PLAIN_TONE} /> {hue}
        </span>
      )),
    },
    ...(usesKeyStart
      ? [
          {
            key: 'keyStart',
            field: m.keyStart,
            position: `⌊n / ${PALETTE_COUNT}⌋ mod ${RING_LENGTH}`,
            count: RING_LENGTH,
            value: spec.keyStart,
          },
        ]
      : []),
    {
      key: 'tones',
      field: m.tones,
      position: `⌊n / ${PALETTE_COUNT * RING_LENGTH}⌋ mod ${TONE_COUNTS}`,
      count: TONE_COUNTS,
      value: spec.tones.map((tone, key) => (
        <span key={key} className="identicon-hue">
          <Swatch hue={spec.hues[key]} tone={tone} /> {m.toneNames[tone]}
        </span>
      )),
    },
  ]
  const total = rows.reduce((product, row) => product * row.count, 1)
  return (
    <div className="identicon-layout">
      <h3>{m.heading}</h3>
      <p>
        {m.colorNumber}: <code>n = {colorNumber}</code>
        {usesKeyStart ? null : <> ({m.keyStartNote})</>}
      </p>
      <table>
        <thead>
          <tr>
            <th>{m.field}</th>
            <th>{m.position}</th>
            <th>{m.count}</th>
            <th>{m.value}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <td>{row.field}</td>
              <td>
                <code>{row.position}</code>
              </td>
              <td className="num">{countText(row.count)}</td>
              <td>{row.value}</td>
            </tr>
          ))}
          <tr>
            <td>{m.total}</td>
            <td />
            <td className="num">{countText(total)}</td>
            <td />
          </tr>
        </tbody>
      </table>
    </div>
  )
}
