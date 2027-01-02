[![ooparts](https://raw.githubusercontent.com/elzup/ooparts-spec/main/badge.svg)](https://github.com/elzup/ooparts-spec)

# fupf glyph

[English](README.md) | 日本語

`4↑4 = 4^4 = 256` 通りのパターン図形を可視化するプレビューと、それを SVG 文字列として描く依存ゼロのライブラリです。任意の文字列から [identicon](#identicon) も作れます。

![fupf glyph の 16² pos 表示](docs/fupf-ss.png)

**デモ:** https://elzup.github.io/fupf/ ・ **Identicon のデモ:** https://elzup.github.io/fupf/identicon.html

サイト内の Clock demo では、現在の HH・MM・SS をそれぞれ 256 パターンからほぼ等間隔にサンプルして表示します。

## モード

![各モードのサンプルと mode id](docs/fupf-modes.png)

各カード右上の id (`edges`、`pos16` など) が、`renderGlyph` に渡す `mode` の値です。

- **ボーダー**: 4辺 × 2bit の線スタイル
- **タイル**: `4^4 map type`
- **ポリゴン**: `4^4 map type`
- **4隅パス**: `4^4 graph type`
- **丸点+線**: `2^4 * 4^2 type`
- **Aster**: `2^8 type`
- **ダイス**: `4^4 box type`（サイコロ展開図から1枚欠けた十字。上右下左の各マスで四隅から1つ選び閉路に結ぶ。辺の配色は単色/45°/位置/グラデを選択可）
- **16² pos**: `16^2 pos type`（4×4 グリッドの 16 位置から開始・終了を選び、有向な線を引く。上位4bit=開始位置、下位4bit=終了位置）
- **あみだ**: `4^3 * 4 amida type`（4本の縦棒に対し、上・中・下の各段で「横線なし／1–2／2–3／3–4」を選び、開始位置4択から経路を辿る。通らなかった横線を強調し、横線にも経路にも触れない縦棒は通常色／別色／非表示を選択可）
- **二重四角**: `2^4 * 2^4 nested type`（外と内の正方形を対角線で区切る。上位4bit=外側の台形、下位4bit=内側の直角二等辺三角形、どちらも上→右→下→左。同じ向きの外と内が両方 1 なら大きな三角形になる。塗り／ボーダーのみを選択可）

## ライブラリ

SVG の描画部分は npm に `fupf-glyph` として公開しています (依存ゼロ、ESM + CJS、型付き)。

```bash
npm install fupf-glyph
```

### グリフを 1 つ描く

```ts
import { renderGlyph } from 'fupf-glyph'

const { svg, notation } = renderGlyph(0xa5, { mode: 'pos16', size: 64 })
```

モードごとの関数 (`renderPos16`、`renderAmida` など) も個別に export しています。options は `mode` に応じて型チェックされます。1 モードだけ import した場合のバンドルは gzip 後 0.5〜1.4 kB、全モードで約 6 kB です。

グリフは文字と同じ扱いで、線と塗りは `currentColor` を使うので、暗い地でも明るい地でも周りの `color` に従います。淡い部分や補助線は opacity で表し、色分けする部分 (経路の順番、aster の方向など) は両方の地で読める中間の明るさの色を使います。どのモードでも次の指定ができます。

```ts
renderGlyph(0x5a, { mode: 'triSplit', color: 'currentColor' }) // 1 色、色分けなし
renderGlyph(0x5a, { mode: 'path', color: '#16a34a' }) // すべての濃淡を固定色に寄せる
renderGlyph(0x5a, { mode: 'aster', palette: { fg: { color: '#fafafa' } } }) // DEFAULT_PALETTE の一部を差し替える
renderGlyph(0x5a, { mode: 'box', palette: GLYPH_THEMES.ocean }) // モードをまたいで同じ色相系にそろえる (ocean / sunset)
renderGlyph(0x5a, {
  mode: 'aster',
  palette: { spectrum: [{ color: '#06b6d4' }, { color: '#ec4899' }] }, // 8 方向より短い配列は繰り返す
})
```

一部のモードは `DEFAULT_PALETTE` の上に専用の既定色を持っています (`MODE_PALETTES`: symbols と triSplit は cyan / pink、box は indigo / amber)。渡した `palette` はそれより優先されます。

## Identicon

**デモ:** https://elzup.github.io/fupf/identicon.html

![fupf identicon。同じ 8 つの名前を、白地に nested、黒地に aster、白地に pos16 で描いたもの](docs/fupf-identicons.png)

```ts
import { renderIdenticon } from 'fupf-glyph'

const { svg } = renderIdenticon('alice') // 64px、二重四角のグリフ
renderIdenticon('alice', { size: 40, mode: 'pos16' })
```

`svg` は単体で完結した `<svg>` の文字列です。DOM に入れる、ファイルに保存する、data URI にする、のどれでも使えます。地は塗りません (透明)。

### 仕組み

入力を 5 byte にします。形はグリフ 1 つで決め、残りの 4 byte を 32bit の数 `n` として読んで、3 色とその置き場所を決めます。

| 求め方               | 決めるもの                                                           | 通り  |
| -------------------- | -------------------------------------------------------------------- | ----- |
| byte 0               | グリフ                                                               | 256   |
| `n mod 3360`         | 16 色相 (OKLCH で 22.5° 刻み) から互いに違う 3 色 (順序つき)         | 3,360 |
| `⌊n / 3360⌋ mod 8`   | 8 部品の環のどこから 3 つの鍵の部品を始めるか (`pos16` では使わない) | 8     |
| `⌊n / 26880⌋ mod 27` | 鍵の部品ごとの濃淡 (薄い・そのまま・濃い)                            | 27    |

- グリフの 8 部品を環に並べます (`aster` は 8 つの扇形、`nested` は辺ごとに外と内の部品を交互に)。連続する 3 部品が鍵で、1 色ずつ持ちます。形に鍵の部品が無いときは、その色で短い外周の線を代わりに描く (`aster` は弧、`nested` は枠の辺) ので、どの形でも 3 色とも見えます。外周の線が出るのはこの 3 か所だけです。ほかの部品は 3 色を順に繰り返します。`pos16` では始点・終点・線が 3 色を持ちます。
- 3 色が必ず見えるので、組み合わせはすべて違う絵になります。`nested` と `aster` は 256 × 3,360 × 8 × 27 ≈ 1.86 億通り (27.5bit)、`pos16` は 256 × 3,360 × 27 ≈ 2,300 万通り (24.5bit) です。比較として、5×5 の左右対称なドット絵の形は 15bit です。
- 文字列は UTF-8 にしてから [cyrb53](https://github.com/bryc/code/blob/master/jshash/experimental/cyrb53.js) でハッシュします (暗号学的な強さはありません)。自分で計算したハッシュを使うなら byte 列をそのまま渡せます。`renderIdenticon(new Uint8Array(digest))` は先頭 5 byte を使います。
- 色は固定 (`IDENTICON_PALETTE`) で、どの濃淡も白い地と暗い地の両方で見えます。
- 入力した文字列は SVG に含まれません。
- 同じ入力から出る図は API の一部として扱います。変えるときは major バージョンを上げます。

`identiconBytes(input)` で 5 byte を、`identiconSpec(bytes)` でその読み方を取り出せます。`mode` は `nested` (既定)・`aster`・`pos16` のどれかです。identicon は、`renderGlyph` に自分で渡せるグリフの option だけで描いています (`nested` と `aster` の `piecePaints` と `edgePieces`、`pos16` の `partPaints`)。これらを渡さなければ、グリフはこれまでとまったく同じに描かれます。

## ファイル

- `src/` — React + TypeScript のソースコード
  - `glyph/` — npm パッケージの本体。フレームワーク非依存の SVG 生成 (`renderGlyph`、`renderIdenticon`)。モードごとの実装は `glyph/modes/`
  - `lib/` — アプリの状態と、UI の状態から glyph の options への変換
  - `components/` — React コンポーネント
- `scripts/docs-images.ts` — `docs/` の画像を作り直す (`nr docs:images`、`rsvg-convert` が必要)
- `index.html` — グリフのページの Vite エントリーポイント、`identicon.html` — identicon のページ

## 開発

```bash
ni        # 依存関係をインストール
nr dev    # 開発サーバー起動
nr test   # テスト実行
nr build  # 本番ビルド（dist/ に出力）
nr fmt    # oxfmt で整形
nr lint   # oxlint で lint
```

`ni` を実行すると `.githooks/` の pre-commit hook (lint・整形チェック・型チェック・テスト) も有効になります。

## 公開

GitHub Pages で公開しています: https://elzup.github.io/fupf/

## ライセンス

MIT
