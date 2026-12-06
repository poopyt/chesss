/* SAN and PGN handling for imported games: fast enough for thousands. */
import * as E from "../engine/index.js";

const PIECE = { K: E.KING, Q: E.QUEEN, R: E.ROOK, B: E.BISHOP, N: E.KNIGHT };
const PROMO_LETTER = { 5: "q", 4: "r", 3: "b", 2: "n" };

/** Positions equal under the repetition rule share a key (see engine/rules.js). */
export const positionKey = E.positionKey;

/** SAN without check marks or annotation glyphs. */
export function normSan(s) {
  return String(s).replace(/[+#!?]+$/, "");
}

export function moveUci(m) {
  return E.alg(m.from) + E.alg(m.to) + (m.promo ? PROMO_LETTER[m.promo] : "");
}

/**
 * SAN to a legal move with one move generation. Position.moveFromSan writes
 * out the SAN of every legal move to compare, which is far too slow for
 * thousands of games. Accepts 0-0 castling, a missing "=" in promotions and
 * redundant disambiguation. Returns null for anything else.
 */
export function resolveSan(pos, san) {
  const s = normSan(san)
    .replace(/^0-0-0$/, "O-O-O")
    .replace(/^0-0$/, "O-O");
  const legal = pos.moves();
  if (s === "O-O" || s === "O-O-O") {
    const flag = s === "O-O" ? 4 : 5;
    return legal.find((m) => m.flag === flag) || null;
  }
  let m;
  let pt;
  let to;
  let ff;
  let fr = null;
  let promo = 0;
  if ((m = /^([KQRBN])([a-h])?([1-8])?x?([a-h][1-8])$/.exec(s))) {
    pt = PIECE[m[1]];
    ff = m[2] || null;
    fr = m[3] || null;
    to = E.fromAlg(m[4]);
  } else if ((m = /^([a-h])(?:x([a-h]))?([1-8])(?:=?([QRBN]))?$/.exec(s))) {
    pt = E.PAWN;
    ff = m[1];
    to = E.fromAlg((m[2] || m[1]) + m[3]);
    promo = m[4] ? PIECE[m[4]] : 0;
  } else return null;
  for (const o of legal) {
    if (o.to !== to || E.type(o.piece) !== pt) continue;
    if (ff && "abcdefgh"[o.from & 15] !== ff) continue;
    if (fr && String(8 - (o.from >> 4)) !== fr) continue;
    if (o.promo && o.promo !== (promo || E.QUEEN)) continue;
    return o;
  }
  return null;
}

/** The moves of a PGN, in SAN: headers, comments, variations, NAGs, move
    numbers and the result are stripped. */
export function pgnMoves(pgn) {
  let body = String(pgn || "")
    .replace(/^\s*\[[^\n]*\]\s*$/gm, " ")
    .replace(/\{[^}]*\}/g, " ")
    .replace(/;[^\n]*/g, " ")
    .replace(/\$\d+/g, " ");
  let prev;
  do {
    prev = body;
    body = body.replace(/\([^()]*\)/g, " ");
  } while (body !== prev);
  const out = [];
  for (let t of body.split(/\s+/)) {
    t = t.replace(/^\d+\.+/, "");
    if (!t || /^(1-0|0-1|1\/2-1\/2|\*)$/.test(t)) continue;
    out.push(t);
  }
  return out;
}
