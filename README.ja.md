[![ooparts](https://raw.githubusercontent.com/elzup/ooparts-spec/main/badge.svg)](https://github.com/elzup/ooparts-spec)

# fupf glyph

[English](README.md) | 日本語

256 通り (`4^4`) のパターン図形から作る幾何学的な identicon を、SVG 文字列として描きます。依存ゼロ、フレームワーク非依存です。

![明るい地と暗い地に並べた fupf identicon と、同じ入力を 8 つのグリフモードで描いたもの](docs/fupf-identicons.png)

**デモ:** https://elzup.github.io/fupf/ (好きな文字列を入れると identicon が出ます。各モードの 256 グリフも一覧できます)

## Identicon

```bash
npm install fupf-glyph
```

```ts
import { renderIdenticon } from 'fupf-glyph'

const { svg } = renderIdenticon('alice') // 64px、二重四角のグリフ、色付き
renderIdenticon('alice', { size: 40, mode: 'triSplit', colored: false })
```

`svg` は単体で完結した `<svg>` の文字列です。DOM に入れる、ファイルに保存する、data URI にする、のどれでも使えます。

### 仕組み

入力を 5 byte にし、byte ごとに役割を決めています。

| byte          | 決めるもの                                                                  |
| ------------- | --------------------------------------------------------------------------- |
| 0〜3          | 2×2 に並べるグリフ (左上・右上・左下・右下、各 256 通り)                    |
| 4 の上位 4bit | 色相 (16 色。`IDENTICON_HUES`、明暗どちらの地でも読める Tailwind の 500 段) |
| 4 の下位 4bit | どのセルを反転するか (色で塗り、グリフの形にくり抜く)                       |

- 文字列は UTF-8 にしてから [cyrb53](https://github.com/bryc/code/blob/master/jshash/experimental/cyrb53.js) でハッシュします (暗号学的な強さはありません)。自分で計算したハッシュを使うなら byte 列をそのまま渡せます。`renderIdenticon(new Uint8Array(digest))` は先頭 5 byte を使います。
- 形だけで 32bit あるので、白黒表示や色相を見分けにくい人にも違いが残ります。1 ページに 1,000 人が並んでも、2 人の形が一致する確率は約 0.01% です。
- 反転したセルは SVG の mask でグリフをくり抜くので、どんな背景色の上でも使えます。`colored: false` にするとすべて `currentColor` で描きます。
- 入力した文字列は SVG に含まれません。
- 同じ入力から出る図は API の一部として扱います。変えるときは major バージョンを上げます。

`identiconBytes(input)` で 5 byte を取り出せます。`mode` には下のグリフのモードをどれでも指定できます。既定の二重四角 (`nested`) は、塗りの面が大きくアバターの大きさ (24〜48px) でも形が読めるので選んでいます。

## グリフ

1 つのグリフが 1 byte (`4↑4 = 4^4 = 256` 通り) を表します。サイト内の Clock demo では、現在の HH・MM・SS をそれぞれ 256 パターンからほぼ等間隔にサンプルして表示します。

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

![fupf glyph の 16² pos 表示](docs/fupf-ss.png)

### グリフを 1 つ描く

```ts
import { renderGlyph } from 'fupf-glyph'

const { svg, notation } = renderGlyph(0xa5, { mode: 'pos16', size: 64 })
```

モードごとの関数 (`renderPos16`、`renderAmida` など) も個別に export しています。options は `mode` に応じて型チェックされます。1 モードだけ import した場合のバンドルは gzip 後 0.5〜1.4 kB、全モードで約 6 kB、どのモードでも描ける `renderIdenticon` は約 8 kB です。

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

## ファイル

- `src/` — React + TypeScript のソースコード
  - `glyph/` — npm パッケージの本体。フレームワーク非依存の SVG 生成 (`renderGlyph`、`renderIdenticon`)。モードごとの実装は `glyph/modes/`
  - `lib/` — アプリの状態と、UI の状態から glyph の options への変換
  - `components/` — React コンポーネント
- `scripts/docs-images.ts` — `docs/` の画像を作り直す (`nr docs:images`、`rsvg-convert` が必要)
- `index.html` — Vite エントリーポイント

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
