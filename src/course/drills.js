/* Drills: mistakes your opponent makes that you can punish, and traps you
   must not fall into. Pure: no DOM, no state. */
import { BOOK } from "./repertoire.js";

/**
 * What makes a drill, in centipawns from the student's side:
 *   swing     the mistake must be worth at least this much against the book
 *   end       the punishment must end at least this far ahead (or mate)
 *   keepShare at some move of the punishment, the best move that is not a
 *             winning alternative keeps at most this share of the gain: the
 *             advantage needs specific moves, or there is nothing to train
 */
export const LIMITS = { swing: 150, end: 200, keepShare: 0.5 };

const slug = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Every trap and sideline, with its id and type: "punish" when the
    opponent errs, "avoid" when the student would. */
export function allDrillEntries(book = BOOK) {
  const out = [];
  for (const op of book) {
    for (const t of op.traps || []) {
      out.push({ id: t.id || op.id + ":" + slug(t.name), op, t, type: t._opponentErrs ? "punish" : "avoid" });
    }
  }
  return out;
}

/** A short hash of everything that defines a drill's moves: a verified
    score only stands while the moves it was computed for are unchanged. */
export function lineHash(t) {
  const text = [t.pre, t.bad, t.pun, ...(t.lines || [])].join("|");
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/** Judges a verifier result (see tools/verify/verify-sidelines.mjs). */
export function drillVerdict(r) {
  const problems = [];
  if (r.type === "punish") {
    if (r.swing < LIMITS.swing) problems.push("swing only " + r.swing);
    if (r.end < LIMITS.end) problems.push("ends at " + r.end);
    const precise = r.steps.some(
      (s) => s.mover === "me" && s.gap != null && s.gap >= LIMITS.keepShare * Math.max(r.swing, 1),
    );
    if (!precise) problems.push("no move needs precision");
    for (const s of r.steps) {
      if (s.mover === "me" && !s.playedOk) problems.push("ply " + s.ply + ": " + s.played + " does not keep the win");
      if (s.mover === "them" && !s.playedOk)
        problems.push("ply " + s.ply + ": weak defence " + s.played + " (better " + s.theirBest + ")");
    }
  } else {
    if (-r.swing < LIMITS.swing) problems.push("the trap costs only " + -r.swing);
    if (r.bestFieldOk === false) problems.push("the recommended move is not safe");
    for (const s of r.steps) {
      if (s.mover === "them" && !s.playedOk)
        problems.push("ply " + s.ply + ": the refutation " + s.played + " is not best (" + s.theirBest + ")");
    }
  }
  if (r.type === "punish" && r.bestFieldOk === false) problems.push("`best` is not the opponent's best");
  return { ok: problems.length === 0, problems };
}
