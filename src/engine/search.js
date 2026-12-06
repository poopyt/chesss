/* Evaluation and alpha-beta search for the built-in engine, used when
   Stockfish cannot be loaded. */
import { PAWN, BISHOP, ROOK, QUEEN, KING, WHITE, BLACK, VAL, type, color } from "./core.js";

/* ---------------- Evaluation ---------------- */

export const PST = {
  1: [
    0, 0, 0, 0, 0, 0, 0, 0, 98, 134, 61, 95, 68, 126, 34, -11, -6, 7, 26, 31, 65, 56, 25, -20, -14, 13, 6, 21, 23, 12,
    17, -23, -27, -2, -5, 12, 17, 6, 10, -25, -26, -4, -4, -10, 3, 3, 33, -12, -35, -1, -20, -23, -15, 24, 38, -22, 0,
    0, 0, 0, 0, 0, 0, 0,
  ],
  2: [
    -167, -89, -34, -49, 61, -97, -15, -107, -73, -41, 72, 36, 23, 62, 7, -17, -47, 60, 37, 65, 84, 129, 73, 44, -9, 17,
    19, 53, 37, 69, 18, 22, -13, 4, 16, 13, 28, 19, 21, -8, -23, -9, 12, 10, 19, 17, 25, -16, -29, -53, -12, -3, -1, 18,
    -14, -19, -105, -21, -58, -33, -17, -28, -19, -23,
  ],
  3: [
    -29, 4, -82, -37, -25, -42, 7, -8, -26, 16, -18, -13, 30, 59, 18, -47, -16, 37, 43, 40, 35, 50, 37, -2, -4, 5, 19,
    50, 37, 37, 7, -2, -6, 13, 13, 26, 34, 12, 10, 4, 0, 15, 15, 15, 14, 27, 18, 10, 4, 15, 16, 0, 7, 21, 33, 1, -33,
    -3, -14, -21, -13, -12, -39, -21,
  ],
  4: [
    32, 42, 32, 51, 63, 9, 31, 43, 27, 32, 58, 62, 80, 67, 26, 44, -5, 19, 26, 36, 17, 45, 61, 16, -24, -11, 7, 26, 24,
    35, -8, -20, -36, -26, -12, -1, 9, -7, 6, -23, -45, -25, -16, -17, 3, 0, -5, -33, -44, -16, -20, -9, -1, 11, -6,
    -71, -19, -13, 1, 17, 16, 7, -37, -26,
  ],
  5: [
    -28, 0, 29, 12, 59, 44, 43, 45, -24, -39, -5, 1, -16, 57, 28, 54, -13, -17, 7, 8, 29, 56, 47, 57, -27, -27, -16,
    -16, -1, 17, -2, 1, -9, -26, -9, -10, -2, -4, 3, -3, -14, 2, -11, -2, -5, 2, 14, 5, -35, -8, 11, 2, 8, 15, -3, 1,
    -1, -18, -9, 10, -15, -25, -31, -50,
  ],
  6: [
    -65, 23, 16, -15, -56, -34, 2, 13, 29, -1, -20, -7, -8, -4, -38, -29, -9, 24, 2, -16, -20, 6, 22, -22, -17, -20,
    -12, -27, -30, -25, -14, -36, -49, -1, -27, -39, -46, -44, -33, -51, -14, -14, -22, -46, -44, -30, -15, -27, 1, 7,
    -8, -64, -43, -16, 9, 8, -15, 36, 12, -54, 8, -28, 24, 14,
  ],
};
export const KING_END = [
  -74, -35, -18, -18, -11, 15, 4, -17, -12, 17, 14, 17, 17, 38, 23, 11, 10, 17, 23, 15, 20, 45, 44, 13, -8, 22, 24, 27,
  26, 33, 26, 3, -18, -4, 21, 24, 27, 23, 9, -11, -19, -3, 11, 21, 23, 16, 7, -9, -27, -11, 4, 13, 14, 4, -5, -17, -53,
  -34, -21, -11, -28, -14, -24, -43,
];

export function pstIndex(sq, c) {
  let r = sq >> 4;
  const f = sq & 15;
  if (c === BLACK) r = 7 - r;
  return r * 8 + f;
}

// Static evaluation from the side to move's point of view, in centipawns.
export function evaluate(pos) {
  const b = pos.board;
  let score = 0;
  let phase = 0;
  let i;
  let pc;
  let t;
  let c;
  let v;
  const counts = { 8: {}, 16: {} };
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      i = r * 16 + f;
      pc = b[i];
      if (!pc) continue;
      t = type(pc);
      c = color(pc);
      counts[c][t] = (counts[c][t] || 0) + 1;
      if (t !== PAWN && t !== KING) phase += t === QUEEN ? 4 : t === ROOK ? 2 : 1;
      v = VAL[t] + PST[t][pstIndex(i, c)];
      score += c === WHITE ? v : -v;
    }
  }
  // bishop pair
  if ((counts[8][BISHOP] || 0) >= 2) score += 30;
  if ((counts[16][BISHOP] || 0) >= 2) score -= 30;
  // endgame king safety blend
  if (phase <= 6) {
    const wk = pos.kings[8],
      bk = pos.kings[16];
    score += (KING_END[pstIndex(wk, WHITE)] - PST[6][pstIndex(wk, WHITE)]) * 0.7;
    score -= (KING_END[pstIndex(bk, BLACK)] - PST[6][pstIndex(bk, BLACK)]) * 0.7;
  }
  return pos.turn === WHITE ? score : -score;
}

/* ---------------- Search ---------------- */

export const MATE = 100000;

export function Searcher() {
  this.nodes = 0;
  this.stop = false;
  this.deadline = 0;
  this.killers = [];
}

Searcher.prototype.order = function (pos, moves, ttMove, ply) {
  const k1 = this.killers[ply] && this.killers[ply][0];
  const k2 = this.killers[ply] && this.killers[ply][1];
  for (let i = 0; i < moves.length; i++) {
    const m = moves[i];
    let s = 0;
    if (ttMove && m.from === ttMove.from && m.to === ttMove.to && m.promo === ttMove.promo) s = 1000000;
    else if (m.captured) s = 100000 + VAL[type(m.captured)] * 10 - VAL[type(m.piece)];
    else if (m.promo) s = 90000 + VAL[m.promo];
    else if (k1 && m.from === k1.from && m.to === k1.to) s = 80000;
    else if (k2 && m.from === k2.from && m.to === k2.to) s = 79000;
    m._s = s;
  }
  moves.sort(function (a, b) {
    return b._s - a._s;
  });
  return moves;
};

Searcher.prototype.quiesce = function (pos, alpha, beta) {
  this.nodes++;
  const stand = evaluate(pos);
  if (stand >= beta) return beta;
  if (stand > alpha) alpha = stand;
  const caps = pos.moves(true);
  this.order(pos, caps, null, 0);
  for (let i = 0; i < caps.length; i++) {
    pos.make(caps[i]);
    const sc = -this.quiesce(pos, -beta, -alpha);
    pos.unmake();
    if (sc >= beta) return beta;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
};

Searcher.prototype.search = function (pos, depth, alpha, beta, ply) {
  if ((this.nodes & 1023) === 0 && Date.now() > this.deadline) {
    this.stop = true;
  }
  if (this.stop) return alpha;
  this.nodes++;
  const inCheck = pos.inCheck();
  if (inCheck) depth++;
  if (depth <= 0) return this.quiesce(pos, alpha, beta);
  const moves = pos.moves();
  if (moves.length === 0) return inCheck ? -MATE + ply : 0;
  if (pos.half >= 100) return 0;
  this.order(pos, moves, null, ply);
  let best = -Infinity;
  let bestMove = null;
  for (let i = 0; i < moves.length; i++) {
    pos.make(moves[i]);
    let sc;
    if (i === 0) sc = -this.search(pos, depth - 1, -beta, -alpha, ply + 1);
    else {
      sc = -this.search(pos, depth - 1, -alpha - 1, -alpha, ply + 1);
      if (sc > alpha && sc < beta) sc = -this.search(pos, depth - 1, -beta, -alpha, ply + 1);
    }
    pos.unmake();
    if (this.stop) return best > -Infinity ? best : alpha;
    if (sc > best) {
      best = sc;
      bestMove = moves[i];
    }
    if (sc > alpha) alpha = sc;
    if (alpha >= beta) {
      if (!moves[i].captured) {
        if (!this.killers[ply]) this.killers[ply] = [];
        this.killers[ply][1] = this.killers[ply][0];
        this.killers[ply][0] = moves[i];
      }
      break;
    }
  }
  if (ply === 0) this.rootMove = bestMove;
  return best;
};

// Returns {move, san, score, depth, pv}
export function think(pos, opts) {
  opts = opts || {};
  const maxDepth = opts.depth || 4;
  const ms = opts.time || 700;
  const s = new Searcher();
  s.deadline = Date.now() + ms;
  const work = pos.clone();
  const legal = work.moves();
  if (!legal.length) return null;
  let best = legal[0];
  let score = 0;
  let reached = 1;
  for (let d = 1; d <= maxDepth; d++) {
    s.rootMove = null;
    const sc = s.search(work, d, -Infinity, Infinity, 0);
    if (s.stop && d > 1) break;
    if (s.rootMove) {
      best = s.rootMove;
      score = sc;
      reached = d;
    }
    if (Math.abs(sc) > MATE - 100) break;
  }
  // blunder-prone play for lower levels
  if (opts.randomness) {
    const w2 = pos.clone();
    const ml = w2.moves();
    const sc2 = [];
    for (let i = 0; i < ml.length; i++) {
      w2.make(ml[i]);
      const e = -shallow(w2, opts.randomness.depth || 1);
      w2.unmake();
      sc2.push({ m: ml[i], e: e });
    }
    sc2.sort(function (a, b) {
      return b.e - a.e;
    });
    const span = opts.randomness.span || 3;
    const top = sc2.slice(0, Math.min(span, sc2.length)).filter(function (x) {
      return x.e > sc2[0].e - (opts.randomness.window || 120);
    });
    const pick = top[Math.floor(Math.random() * top.length)];
    if (pick) {
      best = pick.m;
      score = pick.e;
      reached = opts.randomness.depth || 1;
    }
  }
  const w = pos.clone();
  const sanStr = w.san(best);
  return { move: best, san: sanStr, score: score, depth: reached, nodes: s.nodes };
}

export function shallow(pos, depth) {
  const s = new Searcher();
  s.deadline = Date.now() + 400;
  return s.search(pos, depth, -Infinity, Infinity, 0);
}

// Static evaluation from White's point of view, in centipawns
export function evalCp(pos, opts) {
  opts = opts || {};
  const s = new Searcher();
  s.deadline = Date.now() + (opts.time || 300);
  const work = pos.clone();
  let score = 0;
  for (let d = 1; d <= (opts.depth || 4); d++) {
    const sc = s.search(work, d, -Infinity, Infinity, 0);
    if (s.stop && d > 1) break;
    score = sc;
  }
  return pos.turn === WHITE ? score : -score;
}

export function perft(pos, depth) {
  if (depth === 0) return 1;
  const moves = pos.moves();
  let n = 0;
  for (let i = 0; i < moves.length; i++) {
    pos.make(moves[i]);
    n += perft(pos, depth - 1);
    pos.unmake();
  }
  return n;
}
