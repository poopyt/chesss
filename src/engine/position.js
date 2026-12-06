/* Position: 0x88 board, legal moves, make/unmake and SAN.
   move: {from,to,piece,captured,promo,flag}
   flag: 0 normal, 1 capture, 2 double push, 3 ep, 4 castle K, 5 castle Q */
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
  CASTLE_WK,
  CASTLE_WQ,
  CASTLE_BK,
  CASTLE_BQ,
  FILES,
  SYM,
  LETTER,
  type,
  color,
  other,
  off,
  alg,
  fromAlg,
} from "./core.js";

/* ---------------- Position ---------------- */

export function Position(fen) {
  this.board = new Uint8Array(128);
  this.turn = WHITE;
  this.castling = 0;
  this.ep = -1;
  this.half = 0;
  this.full = 1;
  this.kings = { 8: -1, 16: -1 };
  this.history = [];
  this.load(fen || "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
}

Position.prototype.load = function (fen) {
  this.board = new Uint8Array(128);
  this.history = [];
  const parts = fen.trim().split(/\s+/);
  const rows = parts[0].split("/");
  for (let r = 0; r < 8; r++) {
    let file = 0;
    for (let k = 0; k < rows[r].length; k++) {
      const ch = rows[r][k];
      if (/[0-9]/.test(ch)) {
        file += parseInt(ch, 10);
        continue;
      }
      const col = ch === ch.toUpperCase() ? WHITE : BLACK;
      const pc = LETTER[ch.toLowerCase()] | col;
      const sq = r * 16 + file;
      this.board[sq] = pc;
      if (type(pc) === KING) this.kings[col] = sq;
      file++;
    }
  }
  this.turn = parts[1] === "b" ? BLACK : WHITE;
  this.castling = 0;
  if (parts[2]) {
    if (parts[2].indexOf("K") >= 0) this.castling |= CASTLE_WK;
    if (parts[2].indexOf("Q") >= 0) this.castling |= CASTLE_WQ;
    if (parts[2].indexOf("k") >= 0) this.castling |= CASTLE_BK;
    if (parts[2].indexOf("q") >= 0) this.castling |= CASTLE_BQ;
  }
  this.ep = parts[3] && parts[3] !== "-" ? fromAlg(parts[3]) : -1;
  this.half = parts[4] ? parseInt(parts[4], 10) : 0;
  this.full = parts[5] ? parseInt(parts[5], 10) : 1;
  return this;
};

Position.prototype.fen = function () {
  let s = "";
  for (let r = 0; r < 8; r++) {
    let empty = 0;
    for (let f = 0; f < 8; f++) {
      const pc = this.board[r * 16 + f];
      if (!pc) {
        empty++;
        continue;
      }
      if (empty) {
        s += empty;
        empty = 0;
      }
      const ch = SYM[type(pc)];
      s += color(pc) === WHITE ? ch.toUpperCase() : ch;
    }
    if (empty) s += empty;
    if (r < 7) s += "/";
  }
  s += this.turn === WHITE ? " w " : " b ";
  let c = "";
  if (this.castling & CASTLE_WK) c += "K";
  if (this.castling & CASTLE_WQ) c += "Q";
  if (this.castling & CASTLE_BK) c += "k";
  if (this.castling & CASTLE_BQ) c += "q";
  s += c || "-";
  s += " " + (this.ep >= 0 ? alg(this.ep) : "-");
  s += " " + this.half + " " + this.full;
  return s;
};

Position.prototype.clone = function () {
  const p = new Position(this.fen());
  return p;
};

/* ---------------- Attacks ---------------- */

Position.prototype.attacked = function (sq, by) {
  const b = this.board;
  let i;
  let t;
  let s;
  // pawns
  if (by === WHITE) {
    if (!off(sq + 15) && b[sq + 15] === (PAWN | WHITE)) return true;
    if (!off(sq + 17) && b[sq + 17] === (PAWN | WHITE)) return true;
  } else {
    if (!off(sq - 15) && b[sq - 15] === (PAWN | BLACK)) return true;
    if (!off(sq - 17) && b[sq - 17] === (PAWN | BLACK)) return true;
  }
  for (i = 0; i < 8; i++) {
    s = sq + KNIGHT_OFF[i];
    if (!off(s) && b[s] === (KNIGHT | by)) return true;
    s = sq + KING_OFF[i];
    if (!off(s) && b[s] === (KING | by)) return true;
  }
  for (i = 0; i < 4; i++) {
    s = sq + BISHOP_OFF[i];
    while (!off(s)) {
      if (b[s]) {
        t = type(b[s]);
        if (color(b[s]) === by && (t === BISHOP || t === QUEEN)) return true;
        break;
      }
      s += BISHOP_OFF[i];
    }
    s = sq + ROOK_OFF[i];
    while (!off(s)) {
      if (b[s]) {
        t = type(b[s]);
        if (color(b[s]) === by && (t === ROOK || t === QUEEN)) return true;
        break;
      }
      s += ROOK_OFF[i];
    }
  }
  return false;
};

Position.prototype.inCheck = function (c) {
  c = c || this.turn;
  return this.attacked(this.kings[c], other(c));
};

/* ---------------- Move generation ---------------- */
// move: {from,to,piece,captured,promo,flag}
// flag: 0 normal, 1 capture, 2 double push, 3 ep, 4 castle K, 5 castle Q

export function mv(from, to, piece, captured, promo, flag) {
  return { from: from, to: to, piece: piece, captured: captured || 0, promo: promo || 0, flag: flag || 0 };
}

Position.prototype.pseudoMoves = function (onlyCaps) {
  const b = this.board,
    us = this.turn,
    them = other(us),
    out = [];
  const dir = us === WHITE ? -16 : 16;
  const startRank = us === WHITE ? 6 : 1;
  const promoRank = us === WHITE ? 0 : 7;
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const from = r * 16 + f,
        pc = b[from];
      if (!pc || color(pc) !== us) continue;
      let i;
      let to;
      let s;
      const t = type(pc);
      if (t === PAWN) {
        to = from + dir;
        if (!off(to) && !b[to] && !onlyCaps) {
          if (to >> 4 === promoRank) {
            out.push(mv(from, to, pc, 0, QUEEN, 0));
            out.push(mv(from, to, pc, 0, ROOK, 0));
            out.push(mv(from, to, pc, 0, BISHOP, 0));
            out.push(mv(from, to, pc, 0, KNIGHT, 0));
          } else {
            out.push(mv(from, to, pc, 0, 0, 0));
            const to2 = from + 2 * dir;
            if (from >> 4 === startRank && !b[to2]) out.push(mv(from, to2, pc, 0, 0, 2));
          }
        }
        const caps = [dir - 1, dir + 1];
        for (i = 0; i < 2; i++) {
          to = from + caps[i];
          if (off(to)) continue;
          if (b[to] && color(b[to]) === them) {
            if (to >> 4 === promoRank) {
              out.push(mv(from, to, pc, b[to], QUEEN, 1));
              out.push(mv(from, to, pc, b[to], ROOK, 1));
              out.push(mv(from, to, pc, b[to], BISHOP, 1));
              out.push(mv(from, to, pc, b[to], KNIGHT, 1));
            } else out.push(mv(from, to, pc, b[to], 0, 1));
          } else if (to === this.ep) {
            out.push(mv(from, to, pc, PAWN | them, 0, 3));
          }
        }
      } else if (t === KNIGHT || t === KING) {
        const offs = t === KNIGHT ? KNIGHT_OFF : KING_OFF;
        for (i = 0; i < 8; i++) {
          to = from + offs[i];
          if (off(to)) continue;
          if (!b[to]) {
            if (!onlyCaps) out.push(mv(from, to, pc, 0, 0, 0));
          } else if (color(b[to]) === them) out.push(mv(from, to, pc, b[to], 0, 1));
        }
      } else {
        const slide = t === BISHOP ? BISHOP_OFF : t === ROOK ? ROOK_OFF : KING_OFF;
        for (i = 0; i < slide.length; i++) {
          s = from + slide[i];
          while (!off(s)) {
            if (!b[s]) {
              if (!onlyCaps) out.push(mv(from, s, pc, 0, 0, 0));
            } else {
              if (color(b[s]) === them) out.push(mv(from, s, pc, b[s], 0, 1));
              break;
            }
            s += slide[i];
          }
        }
      }
    }
  }
  // castling
  if (!onlyCaps) {
    const k = this.kings[us];
    if (k >= 0 && !this.attacked(k, them)) {
      const kSide = us === WHITE ? CASTLE_WK : CASTLE_BK;
      const qSide = us === WHITE ? CASTLE_WQ : CASTLE_BQ;
      if (
        this.castling & kSide &&
        !b[k + 1] &&
        !b[k + 2] &&
        b[k + 3] === (ROOK | us) &&
        !this.attacked(k + 1, them) &&
        !this.attacked(k + 2, them)
      ) {
        out.push(mv(k, k + 2, KING | us, 0, 0, 4));
      }
      if (
        this.castling & qSide &&
        !b[k - 1] &&
        !b[k - 2] &&
        !b[k - 3] &&
        b[k - 4] === (ROOK | us) &&
        !this.attacked(k - 1, them) &&
        !this.attacked(k - 2, them)
      ) {
        out.push(mv(k, k - 2, KING | us, 0, 0, 5));
      }
    }
  }
  return out;
};

Position.prototype.moves = function (onlyCaps) {
  const pseudo = this.pseudoMoves(onlyCaps),
    legal = [];
  for (let i = 0; i < pseudo.length; i++) {
    this.make(pseudo[i]);
    if (!this.attacked(this.kings[other(this.turn)], this.turn)) legal.push(pseudo[i]);
    this.unmake();
  }
  return legal;
};

export const CASTLE_MASK = new Uint8Array(128);
(function () {
  for (let i = 0; i < 128; i++) CASTLE_MASK[i] = 15;
  CASTLE_MASK[fromAlg("a1")] = 15 & ~CASTLE_WQ;
  CASTLE_MASK[fromAlg("h1")] = 15 & ~CASTLE_WK;
  CASTLE_MASK[fromAlg("e1")] = 15 & ~(CASTLE_WK | CASTLE_WQ);
  CASTLE_MASK[fromAlg("a8")] = 15 & ~CASTLE_BQ;
  CASTLE_MASK[fromAlg("h8")] = 15 & ~CASTLE_BK;
  CASTLE_MASK[fromAlg("e8")] = 15 & ~(CASTLE_BK | CASTLE_BQ);
})();

Position.prototype.make = function (m) {
  const b = this.board,
    us = this.turn;
  this.history.push({
    m: m,
    castling: this.castling,
    ep: this.ep,
    half: this.half,
    full: this.full,
    wk: this.kings[8],
    bk: this.kings[16],
  });
  b[m.to] = m.promo ? m.promo | us : m.piece;
  b[m.from] = 0;
  if (m.flag === 3) b[m.to + (us === WHITE ? 16 : -16)] = 0;
  if (m.flag === 4) {
    b[m.to - 1] = b[m.to + 1];
    b[m.to + 1] = 0;
  }
  if (m.flag === 5) {
    b[m.to + 1] = b[m.to - 2];
    b[m.to - 2] = 0;
  }
  if (type(m.piece) === KING) this.kings[us] = m.to;
  this.castling &= CASTLE_MASK[m.from] & CASTLE_MASK[m.to];
  this.ep = m.flag === 2 ? m.from + (us === WHITE ? -16 : 16) : -1;
  this.half = type(m.piece) === PAWN || m.captured ? 0 : this.half + 1;
  if (us === BLACK) this.full++;
  this.turn = other(us);
  return this;
};

Position.prototype.unmake = function () {
  const h = this.history.pop();
  if (!h) return null;
  const m = h.m,
    b = this.board;
  this.turn = other(this.turn);
  const us = this.turn;
  b[m.from] = m.piece;
  b[m.to] = 0;
  if (m.flag === 3) {
    b[m.to + (us === WHITE ? 16 : -16)] = m.captured;
  } else if (m.captured) {
    b[m.to] = m.captured;
  }
  if (m.flag === 4) {
    b[m.to + 1] = b[m.to - 1];
    b[m.to - 1] = 0;
  }
  if (m.flag === 5) {
    b[m.to - 2] = b[m.to + 1];
    b[m.to + 1] = 0;
  }
  this.castling = h.castling;
  this.ep = h.ep;
  this.half = h.half;
  this.full = h.full;
  this.kings[8] = h.wk;
  this.kings[16] = h.bk;
  return m;
};

/* ---------------- SAN ---------------- */

Position.prototype.san = function (m, legalList) {
  let s;
  if (m.flag === 4) s = "O-O";
  else if (m.flag === 5) s = "O-O-O";
  else {
    const t = type(m.piece);
    if (t === PAWN) {
      s = m.captured || m.flag === 3 ? FILES[m.from & 15] + "x" + alg(m.to) : alg(m.to);
      if (m.promo) s += "=" + SYM[m.promo].toUpperCase();
    } else {
      const legal = legalList || this.moves();
      let sameFile = false;
      let sameRank = false;
      let ambiguous = false;
      for (let i = 0; i < legal.length; i++) {
        const o = legal[i];
        if (o.from !== m.from && o.to === m.to && type(o.piece) === t) {
          ambiguous = true;
          if ((o.from & 15) === (m.from & 15)) sameFile = true;
          if (o.from >> 4 === m.from >> 4) sameRank = true;
        }
      }
      let dis = "";
      if (ambiguous) {
        if (!sameFile) dis = FILES[m.from & 15];
        else if (!sameRank) dis = String(8 - (m.from >> 4));
        else dis = alg(m.from);
      }
      s = SYM[t].toUpperCase() + dis + (m.captured ? "x" : "") + alg(m.to);
    }
  }
  this.make(m);
  if (this.inCheck()) s += this.moves().length === 0 ? "#" : "+";
  this.unmake();
  return s;
};

export function normalise(s) {
  return s
    .replace(/[+#!?]+$/, "")
    .replace(/^0-0-0$/, "O-O-O")
    .replace(/^0-0$/, "O-O")
    .replace(/e\.p\.$/, "")
    .trim();
}

Position.prototype.moveFromSan = function (text) {
  const want = normalise(text);
  const legal = this.moves();
  let i;
  for (i = 0; i < legal.length; i++) {
    if (normalise(this.san(legal[i], legal)) === want) return legal[i];
  }
  // tolerate missing promotion piece
  for (i = 0; i < legal.length; i++) {
    const s = normalise(this.san(legal[i], legal)).replace(/=Q/, "");
    if (s === want) return legal[i];
  }
  // tolerate redundant disambiguation, e.g. "Ncb4" where "Nb4" is unambiguous
  const m = /^([KQRBN])([a-h])?([1-8])?x?([a-h][1-8])(?:=([QRBN]))?$/.exec(want);
  if (m) {
    const pt = LETTER[m[1].toLowerCase()],
      ff = m[2],
      fr = m[3];
    const dest = fromAlg(m[4]),
      pr = m[5] ? LETTER[m[5].toLowerCase()] : 0;
    let found = null;
    let count = 0;
    const wantsCapture = want.indexOf("x") >= 0;
    for (i = 0; i < legal.length; i++) {
      const mo = legal[i];
      if (type(mo.piece) !== pt || mo.to !== dest) continue;
      if (ff && FILES[mo.from & 15] !== ff) continue;
      if (fr && String(8 - (mo.from >> 4)) !== fr) continue;
      if (pr && mo.promo !== pr) continue;
      // an 'x' must correspond to an actual capture (incl. en passant);
      // a bare destination must correspond to a genuinely quiet move
      if (wantsCapture !== !!mo.captured) continue;
      found = mo;
      count++;
    }
    if (count === 1) return found;
  }
  return null;
};

Position.prototype.moveFromSquares = function (from, to, promo) {
  const legal = this.moves();
  for (let i = 0; i < legal.length; i++) {
    if (legal[i].from === from && legal[i].to === to) {
      if (legal[i].promo && promo && legal[i].promo !== promo) continue;
      return legal[i];
    }
  }
  return null;
};
