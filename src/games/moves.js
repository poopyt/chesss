/* ---------- moves ---------- */
import * as E from "../engine/index.js";
export const G_PT = { K: E.KING, Q: E.QUEEN, R: E.ROOK, B: E.BISHOP, N: E.KNIGHT };
export function gNorm(s) {
  return String(s).replace(/[+#!?]+$/, "");
}
export function gUci(m) {
  return E.alg(m.from) + E.alg(m.to) + (m.promo ? { 5: "q", 4: "r", 3: "b", 2: "n" }[m.promo] : "");
}
/* SAN to a legal move with one move generation. Position.moveFromSan writes
   out the SAN of every legal move to compare, which is far too slow for
   thousands of games. */
export function gResolve(pos, san) {
  const s = gNorm(san)
    .replace(/^0-0-0$/, "O-O-O")
    .replace(/^0-0$/, "O-O");
  const legal = pos.moves();
  let i;
  let m;
  let pt;
  let to;
  let ff;
  let fr = null;
  let promo = 0;
  if (s === "O-O" || s === "O-O-O") {
    const fl = s === "O-O" ? 4 : 5;
    for (i = 0; i < legal.length; i++) if (legal[i].flag === fl) return legal[i];
    return null;
  }
  if ((m = /^([KQRBN])([a-h])?([1-8])?x?([a-h][1-8])$/.exec(s))) {
    pt = G_PT[m[1]];
    ff = m[2] || null;
    fr = m[3] || null;
    to = E.fromAlg(m[4]);
  } else if ((m = /^([a-h])(?:x([a-h]))?([1-8])(?:=?([QRBN]))?$/.exec(s))) {
    pt = E.PAWN;
    ff = m[1];
    to = E.fromAlg((m[2] || m[1]) + m[3]);
    promo = m[4] ? G_PT[m[4]] : 0;
  } else return null;
  for (i = 0; i < legal.length; i++) {
    const o = legal[i];
    if (o.to !== to || E.type(o.piece) !== pt) continue;
    if (ff && "abcdefgh"[o.from & 15] !== ff) continue;
    if (fr && String(8 - (o.from >> 4)) !== fr) continue;
    if (o.promo && o.promo !== (promo || E.QUEEN)) continue;
    return o;
  }
  return null;
}
/* A position, ignoring move counters, so transpositions meet. The en-passant
   square only counts when a pawn could actually take there: the engine sets
   it after every double push, and 1.d4 d5 2.Nf3 must equal 1.Nf3 d5 2.d4. */
export function gKey(p) {
  const b = p.board;
  let s = "";
  let r;
  let f;
  let pc;
  for (r = 0; r < 8; r++)
    for (f = 0; f < 8; f++) {
      pc = b[r * 16 + f];
      s += pc ? String.fromCharCode(40 + pc) : ".";
    }
  s += (p.turn === E.WHITE ? "w" : "b") + p.castling;
  if (p.ep >= 0) {
    const back = p.turn === E.WHITE ? 16 : -16,
      pawn = E.PAWN | p.turn,
      q1 = p.ep + back - 1,
      q2 = p.ep + back + 1;
    if ((!(q1 & 0x88) && b[q1] === pawn) || (!(q2 & 0x88) && b[q2] === pawn)) s += p.ep;
  }
  return s;
}
export function gPgnMoves(pgn) {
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
  body.split(/\s+/).forEach(function (t) {
    t = t.replace(/^\d+\.+/, "");
    if (!t || /^(1-0|0-1|1\/2-1\/2|\*)$/.test(t)) return;
    out.push(t);
  });
  return out;
}
