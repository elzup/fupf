import type { Paint } from './palette.js'

/**
 * 部品ごとに色を変える option (aster と nested)。部品の番号はどちらも 0-7:
 * nested は 0-3 が外の台形 (上・右・下・左)、4-7 が内の三角 (上・右・下・左)。
 * aster は i が線 i から線 i+1 への扇形 (線 0 が上、時計回り)
 */
export interface PieceOptions {
  /** 部品ごとの色。指定した部品は fg や色分けの代わりにこの色で描く */
  piecePaints: readonly (Paint | undefined)[]
  /** 部品が無いときに、その部品の外周 (aster は円周、nested は枠の辺) を線で描く部品の番号 */
  edgePieces: readonly number[]
}

/** 外周の線の太さ (グリフの大きさに対する割合) */
export const EDGE_WIDTH_RATIO = 0.035

/** 部品 index の色。指定がなければ fallback */
export function piecePaint(
  pieces: Partial<PieceOptions>,
  index: number,
  fallback: Paint
): Paint {
  return pieces.piecePaints?.[index] ?? fallback
}
