/* Game-state rules beyond move legality: when two positions are the same,
   and when a game is drawn. */
import { PAWN, KNIGHT, BISHOP, KING, WHITE, type } from "./core.js";

/**
 * A key that is equal for equal positions in the sense of the repetition
 * rule: same pieces, side to move, castling rights and en passant chance.
 * Move counters are ignored, so transpositions meet. The en passant square
 * only counts when a pawn could actually take there: the board records it
 * after every double push, yet 1.d4 d5 2.Nf3 is the same position as
 * 1.Nf3 d5 2.d4.
 */
export function positionKey(p) {
  const b = p.board;
  let s = "";
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      const pc = b[r * 16 + f];
      s += pc ? String.fromCharCode(40 + pc) : ".";
    }
  s += (p.turn === WHITE ? "w" : "b") + p.castling;
  if (p.ep >= 0) {
    const back = p.turn === WHITE ? 16 : -16;
    const pawn = PAWN | p.turn;
    const q1 = p.ep + back - 1;
    const q2 = p.ep + back + 1;
    if ((!(q1 & 0x88) && b[q1] === pawn) || (!(q2 & 0x88) && b[q2] === pawn)) s += p.ep;
  }
  return s;
}

/** Neither side can ever mate: K v K, K+minor v K, or bishops all on one colour. */
export function insufficientMaterial(p) {
  const minors = [];
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      const pc = p.board[r * 16 + f];
      if (!pc) continue;
      const t = type(pc);
      if (t === KING) continue;
      if (t !== KNIGHT && t !== BISHOP) return false;
      minors.push({ t, light: (r + f) % 2 === 0 });
    }
  if (minors.length <= 1) return true;
  return minors.every((m) => m.t === BISHOP && m.light === minors[0].light);
}

/**
 * How the game stands: null while it goes on, or { result, reason } where
 * result is "1-0", "0-1" or "1/2-1/2". `keys` is the positionKey of every
 * position so far, the current one included, for the repetition rule.
 */
export function outcome(p, keys = []) {
  if (p.moves().length === 0) {
    if (p.inCheck()) return { result: p.turn === WHITE ? "0-1" : "1-0", reason: "checkmate" };
    return { result: "1/2-1/2", reason: "stalemate" };
  }
  if (insufficientMaterial(p)) return { result: "1/2-1/2", reason: "insufficient material" };
  if (p.half >= 100) return { result: "1/2-1/2", reason: "the fifty-move rule" };
  const now = positionKey(p);
  if (keys.filter((k) => k === now).length >= 3) return { result: "1/2-1/2", reason: "threefold repetition" };
  return null;
}
