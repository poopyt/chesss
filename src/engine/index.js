/* ============================================================
   Kibitz engine: 0x88 board representation, legal move
   generation, SAN parsing/serialisation, alpha-beta search.
   The app imports this module as `E`.
   ============================================================ */
export { Position } from "./position.js";
export { perft, think, evalCp, evaluate } from "./search.js";
export { attackerTypes, looseAt, loosePieces, pieceName, materialCount } from "./tactics.js";
export { positionKey, insufficientMaterial, outcome } from "./rules.js";
export {
  VAL,
  SYM,
  WHITE,
  BLACK,
  PAWN,
  KNIGHT,
  BISHOP,
  ROOK,
  QUEEN,
  KING,
  alg,
  fromAlg,
  type,
  color as colorOf,
} from "./core.js";
