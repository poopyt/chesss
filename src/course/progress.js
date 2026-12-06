/* Lesson progress and the spaced-review queue. */
import { BOOK } from "./repertoire.js";
import { S } from "../state.js";

export function prog(id) {
  const p = S.progress[id];
  if (!p) return { learn: false, test: 0, side: false, last: null, seen: 0, due: 0, streak: 0, miss: [] };
  return {
    learn: !!p.learn,
    test: p.test || 0,
    side: !!p.side,
    last: typeof p.last === "number" ? p.last : null,
    seen: p.seen || 0,
    due: p.due || 0,
    streak: p.streak || 0,
    miss: Array.isArray(p.miss) ? p.miss : [],
  };
}
/* Spaced review. A best-ever score hides what you have since forgotten, so the
   queue is driven by the LAST score and by how long it has been. */
export const DAY = 86400000,
  REVIEW_STEPS = [1, 3, 7, 16, 35];
export function scheduleNext(p, passed) {
  p.streak = passed ? (p.streak || 0) + 1 : 0;
  p.seen = Date.now();
  p.due = passed ? p.seen + REVIEW_STEPS[Math.min(p.streak - 1, REVIEW_STEPS.length - 1)] * DAY : p.seen;
  return p;
}
export function opOfLesson(id) {
  for (let i = 0; i < BOOK.length; i++) if (BOOK[i]._byId && BOOK[i]._byId[id]) return BOOK[i];
  return null;
}
/* What the student should actually work on next, worst first. */
export function reviewQueue(limit) {
  const now = Date.now(),
    out = [];
  BOOK.forEach(function (op) {
    op.lines.forEach(function (l) {
      const p = prog(l.id);
      if (p.last != null && p.last < 80)
        out.push({ op: op, line: l, p: p, rank: 0, why: "failed last time — " + p.last + "%" });
      else if (p.last != null && p.due && p.due <= now)
        out.push({
          op: op,
          line: l,
          p: p,
          rank: 1,
          why:
            "due for review — last " +
            p.last +
            "%" +
            (p.seen ? ", " + Math.max(1, Math.round((now - p.seen) / DAY)) + "d ago" : ""),
        });
      else if (p.learn && p.last == null)
        out.push({ op: op, line: l, p: p, rank: 2, why: "walked through but never tested" });
    });
  });
  out.sort(function (a, b) {
    if (a.rank !== b.rank) return a.rank - b.rank;
    if (a.rank === 0) return (a.p.last || 0) - (b.p.last || 0);
    return (a.p.due || 0) - (b.p.due || 0);
  });
  return limit ? out.slice(0, limit) : out;
}
