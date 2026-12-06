/* Static helpers the move diagnosis uses: attackers, loose pieces, material. */
import {
  PAWN,
  KNIGHT,
  BISHOP,
  ROOK,
  QUEEN,
  KING,
  WHITE,
  BLACK,
  KNIGHT_OFF,
  BISHOP_OFF,
  ROOK_OFF,
  KING_OFF,
  VAL,
  type,
  color,
  other,
  off,
} from "./core.js";

/* ---------------- Analysis helpers for move diagnosis ---------------- */

// Every piece of `by` that attacks `sq`, as piece types.
export function attackerTypes(pos, sq, by) {
  const b = pos.board;
  const out = [];
  let i;
  let s;
  let t;
  if (by === WHITE) {
    if (!off(sq + 15) && b[sq + 15] === (PAWN | WHITE)) out.push(PAWN);
    if (!off(sq + 17) && b[sq + 17] === (PAWN | WHITE)) out.push(PAWN);
  } else {
    if (!off(sq - 15) && b[sq - 15] === (PAWN | BLACK)) out.push(PAWN);
    if (!off(sq - 17) && b[sq - 17] === (PAWN | BLACK)) out.push(PAWN);
  }
  for (i = 0; i < 8; i++) {
    s = sq + KNIGHT_OFF[i];
    if (!off(s) && b[s] === (KNIGHT | by)) out.push(KNIGHT);
    s = sq + KING_OFF[i];
    if (!off(s) && b[s] === (KING | by)) out.push(KING);
  }
  for (i = 0; i < 4; i++) {
    s = sq + BISHOP_OFF[i];
    while (!off(s)) {
      if (b[s]) {
        t = type(b[s]);
        if (color(b[s]) === by && (t === BISHOP || t === QUEEN)) out.push(t);
        break;
      }
      s += BISHOP_OFF[i];
    }
    s = sq + ROOK_OFF[i];
    while (!off(s)) {
      if (b[s]) {
        t = type(b[s]);
        if (color(b[s]) === by && (t === ROOK || t === QUEEN)) out.push(t);
        break;
      }
      s += ROOK_OFF[i];
    }
  }
  return out;
}

// Is the piece on `sq` loose? Returns null or {piece, cheapest}
export function looseAt(pos, sq) {
  const pc = pos.board[sq];
  if (!pc) return null;
  const us = color(pc),
    them = other(us);
  const att = attackerTypes(pos, sq, them);
  if (!att.length) return null;
  const def = attackerTypes(pos, sq, us);
  const cheapest = att.reduce(function (a, t) {
    return Math.min(a, VAL[t] || 0);
  }, 99999);
  if (!def.length) return { piece: type(pc), cheapest: cheapest, undefended: true };
  if (cheapest < VAL[type(pc)]) return { piece: type(pc), cheapest: cheapest, undefended: false };
  return null;
}

// All of `side`'s pieces that are currently loose, worst first.
export function loosePieces(pos, side) {
  const out = [];
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      const i = r * 16 + f,
        pc = pos.board[i];
      if (!pc || color(pc) !== side) continue;
      const l = looseAt(pos, i);
      if (l) out.push({ sq: i, type: type(pc), info: l });
    }
  out.sort(function (a, b) {
    return (VAL[b.type] || 0) - (VAL[a.type] || 0);
  });
  return out;
}

export function pieceName(t) {
  return { 1: "pawn", 2: "knight", 3: "bishop", 4: "rook", 5: "queen", 6: "king" }[t];
}

export function materialCount(pos, side) {
  let n = 0;
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      const pc = pos.board[r * 16 + f];
      if (pc && color(pc) === side) n += VAL[type(pc)] || 0;
    }
  return n;
}
