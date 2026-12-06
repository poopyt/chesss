/* Engine review of a game's opening: which of the player's moves cost them,
   what was better, and how they came out of the opening. Planning and
   judging are pure; run.js feeds the positions to the engine.

   A move is judged by the winning chances it gives away (see moveLoss),
   the measure lichess uses: dropping two pawns matters in a level position
   and hardly at all in a lost one. */
import * as E from "../engine/index.js";
import { moveLoss, uciToMove } from "../analyzer.js";
import { moveUci, positionKey, resolveSan } from "./moves.js";

export const REVIEW_PLIES = 30; // moves are judged up to move 15
export const OPENING_END = 20; // "out of the opening" is the position after move 10
export const DECIDED_CP = 600; // once a side is this far ahead, the opening is over
export const LIMITS = { inaccuracy: 10, mistake: 20, blunder: 30 }; // winning chances lost
export const SYMBOL = { inaccuracy: "?!", mistake: "?", blunder: "??" };
const MAX_MARKS = 6;

export function classify(pct) {
  if (pct >= LIMITS.blunder) return "blunder";
  if (pct >= LIMITS.mistake) return "mistake";
  if (pct >= LIMITS.inaccuracy) return "inaccuracy";
  return null;
}

/**
 * The positions a review evaluates, in order. Moves that stay in the course
 * (checked with Stockfish when the lessons were written) or in named opening
 * theory are not graded: a weak engine second-guessing the Slav would only
 * teach distrust. So the review starts where the game leaves both and runs
 * to REVIEW_PLIES; the position after move 10 is always included, for the
 * "out of the opening" score, which still shows a dubious named line up. Returns { steps: [{ ply, fen, key }], judged: [ply], end }, where
 * ply n is the position before move n, `judged` lists the player's own moves
 * to grade, and `end` the ply whose score is the game's opening result.
 */
export function reviewPlan(g, a, rep) {
  const side = g.c === "w" ? "white" : "black";
  const course = rep.byKey[side];
  const t = g.m ? g.m.split(" ") : [];
  const stop = Math.min(a.plies, REVIEW_PLIES);
  const end = Math.min(a.plies, OPENING_END);
  const leaves = a.exit == null ? end : Math.max(a.exit, a.bookPly);
  const start = Math.min(leaves, end);
  const steps = [];
  const judged = [];
  const opp = [];
  const pos = new E.Position();
  for (let i = 0; i <= Math.max(stop, end); i++) {
    if (i >= start) steps.push({ ply: i, fen: pos.fen(), key: positionKey(pos) });
    if (i >= t.length || i >= a.plies) break;
    const m = resolveSan(pos, t[i]);
    if (!m) break;
    const mine = (i % 2 === 0) === (g.c === "w");
    pos.make(m);
    if (i >= start && i < stop && !course[positionKey(pos)]) (mine ? judged : opp).push(i);
  }
  return { steps, judged, opp, end };
}

/**
 * Grades a game from the scores of its planned positions.
 * evals: Map ply -> { cp, best }, cp from White's point of view; a review
 * stopped early (the game was decided) simply has fewer entries.
 * Returns the record kept with the game:
 *   { v: 1, s: first ply reviewed, to: last ply scored,
 *     e: score at the end of the opening from the player's side (cp, ±1000),
 *     m: [[ply, winning chances lost, centipawns lost, engine's move], ...],
 *     o: [[ply, chances they threw away, chances your reply gave back,
 *          the engine's reply], ...]  the opponent's mistakes }
 */
export function judgeReview(g, plan, evals) {
  const white = g.c === "w";
  const marks = [];
  for (const ply of plan.judged) {
    const b = evals.get(ply);
    const a = evals.get(ply + 1);
    if (!b || !a) continue;
    const loss = moveLoss(b.cp, a.cp, white);
    const pct = loss.mate === "allows" ? Math.max(loss.pct, LIMITS.blunder) : loss.pct;
    if (classify(pct)) marks.push([ply, Math.round(pct), loss.cp, b.best || ""]);
  }
  // the opponent's mistakes, and what your reply made of each
  const opp = [];
  for (const ply of plan.opp || []) {
    const b = evals.get(ply);
    const a = evals.get(ply + 1);
    const c = evals.get(ply + 2);
    if (!b || !a || !c) continue;
    const theirs = moveLoss(b.cp, a.cp, !white);
    const theirPct = theirs.mate === "allows" ? Math.max(theirs.pct, LIMITS.blunder) : theirs.pct;
    if (theirPct < LIMITS.mistake) continue;
    const mine = moveLoss(a.cp, c.cp, white);
    const back = mine.mate === "misses" ? Math.max(mine.pct, theirPct) : mine.pct;
    opp.push([ply, Math.round(theirPct), Math.round(back), a.best || ""]);
  }
  const scored = [...evals.keys()].sort((x, y) => x - y);
  const to = scored.length ? scored[scored.length - 1] : plan.end;
  const at = evals.get(plan.end) || evals.get(to);
  const mineCp = at ? (white ? at.cp : -at.cp) : 0;
  return {
    v: 1,
    s: plan.steps.length ? plan.steps[0].ply : plan.end,
    to,
    e: Math.max(-1000, Math.min(1000, Math.round(mineCp))),
    m: marks.slice(0, MAX_MARKS),
    o: opp.slice(0, MAX_MARKS),
  };
}

/** True once a score means the opening is over: one side is clearly winning. */
/** An opponent's mistake you did not cash in: your reply gave back at least
    half of what it threw away, and at least an inaccuracy's worth. */
export function missedPunishment(o) {
  const [, theirs, back] = o;
  return back >= Math.max(LIMITS.inaccuracy, theirs / 2);
}

export function decided(cp) {
  return Math.abs(cp) >= DECIDED_CP;
}

/** A graded move of a reviewed game, ready to show: kind, SAN of the move
    played and of the engine's choice. */
export function describeMark(g, mark) {
  const [ply, pct, cp, best] = mark;
  const t = g.m.split(" ");
  const pos = new E.Position();
  for (let i = 0; i < ply; i++) {
    const m = resolveSan(pos, t[i]);
    if (!m) return null;
    pos.make(m);
  }
  const played = resolveSan(pos, t[ply]);
  let bestSan = "";
  if (best && played && moveUci(played) !== best) {
    const bm = uciToMove(pos, best);
    if (bm) bestSan = pos.san(bm);
  }
  return { ply, pct, cp, kind: classify(pct), san: t[ply], best: bestSan, fen: pos.fen() };
}
