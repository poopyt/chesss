/* Drills: mistakes your opponent makes that you can punish, and traps you
   must not fall into. Pure: no DOM, no state.

   A drill comes from a trap or sideline entry (src/data/sidelines.js and
   `traps` in src/data/book.js):
     pre    the moves to the position
     bad    the mistake: the opponent's (a "punish" drill) or the tempting
            move you must not play (an "avoid" drill), told apart by parity
     pun    the main line after `bad`: your punishment, or their refutation
     lines  more lines after `bad`: the opponent's other defences and your
            other winning moves; merged with `pun` into one tree
     kind   "forced" for a real drill; "inaccuracy" (a small edge),
            "practical" (a dangerous but unsound try) and "easy" (a big
            mistake that several moves punish, so nothing to train) are
            shown in the Ideas tab and never drilled
   Only entries Stockfish has verified (src/data/drill-evals.js, written by
   tools/verify) are drilled, and only while their moves are unchanged. */
import * as E from "../engine/index.js";
import { DRILL_EVALS } from "../data/drill-evals.js";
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

const toks = (s) => (s || "").trim().split(/\s+/).filter(Boolean);
const bare = (san) => String(san).replace(/[+#!?]+$/, "");
const slug = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/* ---------- entries and verification ---------- */

/** Every trap and sideline, with its id and type: "punish" when the
    opponent errs, "avoid" when the student would. */
export function allDrillEntries(book = BOOK) {
  const out = [];
  for (const op of book) {
    for (const t of op.traps || []) {
      out.push({
        id: op.id + ":" + (t.id || slug(t.name)),
        op,
        t,
        type: t._opponentErrs ? "punish" : "avoid",
      });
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

/**
 * Judges a verifier result (see tools/verify/verify-sidelines.mjs).
 * A drill trains the student's moves, so the opponent may defend in any way,
 * natural or best, as long as every line ends won: a weak defence is a
 * warning, not a failure. So is a `best` field that is not quite the best.
 */
export function drillVerdict(r) {
  const problems = [];
  const warnings = [];
  for (const s of r.steps) {
    if (s.mover === "them" && !s.playedOk && s.main)
      warnings.push("main line: " + s.played + " is not the best defence (" + s.theirBest + ")");
  }
  if (r.bestFieldOk === false) warnings.push("`best` is not the best move");
  if (r.type === "punish") {
    if (r.swing < LIMITS.swing) problems.push("swing only " + r.swing);
    if (r.worstEnd < LIMITS.end) problems.push("a line ends at " + r.worstEnd);
    const precise = r.steps.some(
      (s) => s.mover === "me" && s.gap != null && s.gap >= LIMITS.keepShare * Math.max(r.swing, 1),
    );
    if (!precise) problems.push("no move needs precision");
    for (const s of r.steps)
      if (s.mover === "me" && !s.playedOk)
        problems.push((s.path ? s.path + " " : "") + s.played + " does not keep the win");
  } else {
    if (-r.swing < LIMITS.swing) problems.push("the trap costs only " + -r.swing);
    if (r.worstEnd > r.book - LIMITS.swing / 2) problems.push("a refutation line ends at only " + r.worstEnd);
  }
  return { ok: problems.length === 0, problems, warnings };
}

/** Stockfish's record for an entry, or null if it was never verified or its
    moves have changed since. */
export function evalFor(id, t, evals = DRILL_EVALS) {
  const ev = evals[id];
  return ev && ev.h === lineHash(t) ? ev : null;
}

/* ---------- the tree of a drill ---------- */

/**
 * The main line and the extra lines, merged. A node is
 *   { san, kids: [node], main } where `main` marks the main line, whose
 * child is always first. Moves are compared without check marks.
 */
export function drillTree(t) {
  const root = { san: null, kids: [], main: true };
  const add = (line, main) => {
    let n = root;
    for (const san of toks(line)) {
      let kid = n.kids.find((k) => bare(k.san) === bare(san));
      if (!kid) {
        kid = { san, kids: [], main: main && n.main };
        if (kid.main) n.kids.unshift(kid);
        else n.kids.push(kid);
      }
      n = kid;
    }
  };
  add(t.pun, true);
  for (const l of t.lines || []) add(l, false);
  return root;
}

/** The node reached by `sans` from the root, or null. */
export function nodeAt(tree, sans) {
  let n = tree;
  for (const s of sans) {
    n = n.kids.find((k) => bare(k.san) === bare(s));
    if (!n) return null;
  }
  return n;
}

/** The main line through a node, from the root: the moves to show. */
export function mainLine(tree) {
  const out = [];
  for (let n = tree; n.kids.length; n = n.kids[0]) out.push(n.kids[0].san);
  return out;
}

/** The opponent's reply from a node: the main defence more often than not,
    the others so that a repeated drill is not always the same game. */
export function pickReply(node, rnd = Math.random) {
  if (!node.kids.length) return null;
  if (node.kids.length === 1) return node.kids[0];
  const r = rnd();
  if (r < 0.55) return node.kids[0];
  const rest = node.kids.slice(1);
  return rest[Math.min(rest.length - 1, Math.floor(((r - 0.55) / 0.45) * rest.length))];
}

/**
 * Whether `san`, played after the punishment moves `path`, is right:
 *   "line"  it is in the drill's tree: carry on along it
 *   "also"  Stockfish found it wins as well (a verified alternative)
 *   null    neither: the engine has to judge it
 */
export function judgeMove(drill, path, san) {
  const node = nodeAt(drill.tree, path);
  if (node && node.kids.some((k) => bare(k.san) === bare(san))) return "line";
  const also = drill.ev && drill.ev.also && drill.ev.also[path.join(" ")];
  if (also && also.some((s) => bare(s) === bare(san))) return "also";
  return null;
}

/* ---------- drills ---------- */

function makeDrill(x, ev) {
  const t = x.t;
  return {
    id: x.id,
    source: "course",
    op: x.op,
    type: x.type,
    name: t.name,
    pre: toks(t.pre),
    bad: t.bad,
    why: t.why,
    best: t.best || "",
    bestWhy: t.bestWhy || "",
    caveat: t.caveat || "",
    notes: t.notes || {},
    tree: drillTree(t),
    ev,
    t,
  };
}

let cache = null;
/** Every verified drill in the course, punish and avoid. */
export function courseDrills(evals = DRILL_EVALS) {
  if (cache && evals === DRILL_EVALS) return cache;
  const out = [];
  for (const x of allDrillEntries()) {
    if ((x.t.kind || "forced") !== "forced") continue;
    const ev = evalFor(x.id, x.t, evals);
    if (!ev || !ev.ok) continue;
    out.push(makeDrill(x, ev));
  }
  if (evals === DRILL_EVALS) cache = out;
  return out;
}

/** A drill made from one of your own games (see games/drills.js): the same
    shape, with its record inline. */
export function gameDrill(rec) {
  return {
    id: rec.id,
    source: "game",
    op: null,
    type: "punish",
    name: rec.name,
    pre: toks(rec.pre),
    bad: rec.bad,
    why: rec.why,
    best: rec.best || "",
    bestWhy: "",
    caveat: "",
    notes: {},
    tree: drillTree({ pun: rec.pun }),
    ev: { book: rec.book, after: rec.after, end: rec.end, also: rec.also || {} },
    rec,
  };
}

/** The position before the mistake, as a key: drills attach to the
    lessons that reach it, whatever the move order. */
const keyCache = new WeakMap();
export function preKey(drill) {
  let k = keyCache.get(drill);
  if (!k) {
    const p = new E.Position();
    for (const s of drill.pre) p.make(p.moveFromSan(s));
    k = E.positionKey(p);
    keyCache.set(drill, k);
  }
  return k;
}

const lessonKeys = new WeakMap();
function keysOf(line) {
  let ks = lessonKeys.get(line);
  if (!ks) {
    ks = new Map(); // position key -> ply at which the lesson stands there
    const p = new E.Position();
    ks.set(E.positionKey(p), 0);
    toks(line.moves).forEach((s, i) => {
      const m = p.moveFromSan(s);
      if (!m) return;
      p.make(m);
      if (!ks.has(E.positionKey(p))) ks.set(E.positionKey(p), i + 1);
    });
    lessonKeys.set(line, ks);
  }
  return ks;
}

/** The ply at which a lesson reaches a drill's position, or -1. */
export function plyInLesson(drill, line) {
  const ply = keysOf(line).get(preKey(drill));
  return ply === undefined ? -1 : ply;
}

/** The drills of a lesson, the deepest first: punishments for the mistakes
    the opponent can make along it, and traps along it to avoid. Only
    positions where the lesson goes on matter (at its last move there is
    nothing left to teach). */
export function drillsForLesson(op, line, drills = courseDrills()) {
  const n = toks(line.moves).length;
  return drills
    .filter((d) => d.op === op)
    .map((d) => ({ d, ply: plyInLesson(d, line) }))
    .filter((x) => x.ply >= 0 && x.ply < n)
    .sort((a, b) => b.ply - a.ply)
    .map((x) => x.d);
}

/* ---------- progress ---------- */

export const DAY = 86400000;
export const DRILL_STEPS = [2, 6, 14, 30, 60]; // days between reviews of a drill passed in a row

/** A drill's progress: { seen, last (1 passed, 0 failed), streak, due, n }. */
export function drillProg(store, id) {
  const p = store && store[id];
  return {
    seen: (p && p.seen) || 0,
    last: p && typeof p.last === "number" ? p.last : null,
    streak: (p && p.streak) || 0,
    due: (p && p.due) || 0,
    n: (p && p.n) || 0,
  };
}

/** Records an attempt: passed means right first time, unaided. */
export function recordDrill(p, passed, now = Date.now()) {
  const streak = passed ? p.streak + 1 : 0;
  return {
    seen: now,
    last: passed ? 1 : 0,
    streak,
    n: p.n + 1,
    due: passed ? now + DRILL_STEPS[Math.min(streak - 1, DRILL_STEPS.length - 1)] * DAY : now,
  };
}

/** A drill is learned once it has been passed; mastered with a streak of two. */
export const learned = (p) => p.n > 0 && p.streak > 0;
export const mastered = (p) => p.streak >= 2;

/**
 * The order to practise drills in: failed last time, then due, then never
 * tried, then the rest by how soon they fall due. Each entry is
 * { d, p, why } with `why` "failed" | "due" | "new" | "later".
 */
export function drillQueue(drills, store, now = Date.now()) {
  const rank = { failed: 0, due: 1, new: 2, later: 3 };
  return drills
    .map((d) => {
      const p = drillProg(store, d.id);
      const why = p.n === 0 ? "new" : p.last === 0 ? "failed" : p.due <= now ? "due" : "later";
      return { d, p, why };
    })
    .sort((a, b) => rank[a.why] - rank[b.why] || a.p.due - b.p.due);
}
