/* Board constants and square helpers shared by the engine. */

export const EMPTY = 0,
  PAWN = 1,
  KNIGHT = 2,
  BISHOP = 3,
  ROOK = 4,
  QUEEN = 5,
  KING = 6;
export const WHITE = 8,
  BLACK = 16;

export const KNIGHT_OFF = [-18, -33, -31, -14, 18, 33, 31, 14];
export const BISHOP_OFF = [-17, -15, 17, 15];
export const ROOK_OFF = [-16, -1, 1, 16];
export const KING_OFF = [-17, -16, -15, -1, 1, 15, 16, 17];

export const CASTLE_WK = 1,
  CASTLE_WQ = 2,
  CASTLE_BK = 4,
  CASTLE_BQ = 8;

export const FILES = "abcdefgh";
export const SYM = { 1: "p", 2: "n", 3: "b", 4: "r", 5: "q", 6: "k" };
export const LETTER = { p: PAWN, n: KNIGHT, b: BISHOP, r: ROOK, q: QUEEN, k: KING };

export function type(p) {
  return p & 7;
}
export function color(p) {
  return p & 24;
}
export function other(c) {
  return c === WHITE ? BLACK : WHITE;
}
export function off(i) {
  return (i & 0x88) !== 0;
}
export function alg(i) {
  return FILES[i & 15] + (8 - (i >> 4));
}
export function fromAlg(s) {
  return FILES.indexOf(s[0]) + 16 * (8 - parseInt(s[1], 10));
}

/* material values in centipawns, by piece type */
export const VAL = { 1: 100, 2: 320, 3: 333, 4: 510, 5: 950, 6: 0 };
