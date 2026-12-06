// Integrity of the lesson data. The trainer compares the move a student plays
// with the lesson text as strings, and files moves into trees by their text,
// so every token must be exactly the SAN the engine writes: legal, with the
// right check mark and disambiguation. These tests let anyone add lessons
// without having to play each one through by hand.
import { describe, expect, it } from "vitest";
import * as E from "../../src/engine/index.js";
import { BOOK, lessonList } from "../../src/course/repertoire.js";
import { allDrillEntries, courseDrills, drillsForLesson, evalFor } from "../../src/course/drills.js";
import { BOOK as RAW_BOOK } from "../../src/data/book.js";
import { MORE } from "../../src/data/more.js";
import { SIDELINES } from "../../src/data/sidelines.js";
import { GROUPS } from "../../src/data/groups.js";

const toks = (s) => s.trim().split(/\s+/).filter(Boolean);

/** Replays moves from `pos`; returns the first problem, or null. */
function replay(moves, pos = new E.Position()) {
  for (let i = 0; i < moves.length; i++) {
    const m = pos.moveFromSan(moves[i]);
    if (!m) return { i, problem: `illegal move ${moves[i]}` };
    const san = pos.san(m);
    if (san !== moves[i]) return { i, problem: `${moves[i]} should be written ${san}` };
    pos.make(m);
  }
  return null;
}

const allLessons = BOOK.flatMap((op) => op.lines.map((l) => ({ op, l })));

describe("openings", () => {
  it.each(BOOK.map((op) => [op.id, op]))("%s has every field the app reads", (_, op) => {
    for (const k of ["id", "name", "eco", "opener", "side", "summary", "structure", "pitfall"]) {
      expect(typeof op[k], k).toBe("string");
    }
    expect(["white", "black"]).toContain(op.side);
    expect(op.ideas.length).toBeGreaterThan(0);
    expect(typeof op.plans.white).toBe("string");
    expect(typeof op.plans.black).toBe("string");
    expect(Array.isArray(op.reading)).toBe(true);
  });

  it("MORE, SIDELINES and GROUPS only name openings that exist", () => {
    const ids = new Set(RAW_BOOK.map((o) => o.id));
    for (const k of [...Object.keys(MORE), ...Object.keys(SIDELINES), ...Object.keys(GROUPS)]) {
      expect(ids.has(k), k).toBe(true);
    }
  });
});

describe("lessons", () => {
  it("ids are unique across the whole course", () => {
    const seen = new Map();
    for (const { op, l } of allLessons) {
      expect(seen.has(l.id), `${l.id} in ${op.id} and ${seen.get(l.id)}`).toBe(false);
      seen.set(l.id, op.id);
    }
  });

  it.each(allLessons.map(({ op, l }) => [l.id, op, l]))(
    "%s is legal and written as the engine writes it",
    (_, op, l) => {
      for (const k of ["id", "name", "eco", "v", "gist", "moves"]) expect(typeof l[k], k).toBe("string");
      const moves = toks(l.moves);
      expect(replay(moves)).toBeNull();
      // the student plays their own colour, so a lesson must start with the
      // opening's common moves and end on a move the student can see answered
      expect(moves.length).toBeGreaterThanOrEqual(4);
      for (const k of Object.keys(l.notes || {})) {
        const i = Number(k);
        expect(Number.isInteger(i) && i >= 0 && i < moves.length, `note at ply ${k}`).toBe(true);
      }
    },
  );

  it("every lesson starts with its opening's defining moves", () => {
    for (const op of BOOK) {
      // "1.e4 e5 2.Nf3 Nc6 3.Bc4" -> e4 e5 Nf3 Nc6 Bc4; descriptive openers are skipped
      const opener = toks(op.opener.replace(/\d+\.(\.\.)?/g, " "));
      if (opener.some((t) => !/^[KQRBNa-hO]/.test(t))) continue;
      for (const l of op.lines) {
        expect(toks(l.moves).slice(0, opener.length), `${l.id} vs ${op.opener}`).toEqual(opener);
      }
    }
  });

  it("the course order lists every lesson exactly once", () => {
    for (const op of BOOK) {
      const order = lessonList(op).map((l) => l.id);
      expect(new Set(order).size).toBe(order.length);
      expect([...order].sort()).toEqual(op.lines.map((l) => l.id).sort());
    }
  });
});

describe("traps and sidelines", () => {
  const traps = BOOK.flatMap((op) => (op.traps || []).map((t) => ({ op, t })));

  it.each(traps.map(({ op, t }) => [`${op.id}: ${t.name}`, op, t]))("%s replays legally", (_, op, t) => {
    for (const k of ["name", "pre", "bad", "why"]) expect(typeof t[k], k).toBe("string");
    const pos = new E.Position();
    expect(replay(toks(t.pre), pos)).toBeNull();
    expect(replay([t.bad], pos), "the mistake").toBeNull();
    if (t.pun) expect(replay(toks(t.pun), pos), "the punishment").toBeNull();
    if (t.best) {
      const before = new E.Position();
      replay(toks(t.pre), before);
      expect(replay([t.best], before), "the better move").toBeNull();
    }
  });

  // Drills whose position lies one move off the course's lines: they are
  // practised from the opening's drill sessions, not met in a lesson. A new
  // drill that no lesson reaches has to be added here on purpose.
  const PRACTICE_ONLY = [
    "italian:blackburne-shilling-gambit",
    "ruy:noah-s-ark-trap",
    "sicilian:magnus-smith-trap",
    "sicilian:najdorf-the-truly-poisoned-pawn",
    "sicilian:siberian-trap",
    "sicilian:alapin-recapturing-before-trading",
    "e5-answers:mate-in-one-in-the-vienna",
  ];
  it("every verified drill is reached by a lesson, or is known to be practice-only", () => {
    for (const d of courseDrills()) {
      const reached = d.op.lines.some((l) => drillsForLesson(d.op, l).includes(d));
      expect(reached || PRACTICE_ONLY.includes(d.id), d.id).toBe(true);
    }
  });

  it("extra drill lines start from the mistake and are legal", () => {
    for (const op of BOOK) {
      for (const t of op.traps || []) {
        for (const line of t.lines || []) {
          const pos = new E.Position();
          replay(toks(t.pre), pos);
          replay([t.bad], pos);
          expect(replay(toks(line), pos), t.name + ": " + line).toBeNull();
        }
      }
    }
  });

  it("every drill entry is verified by Stockfish for the moves it has now", () => {
    // `npm run verify:sidelines -- --write` refreshes src/data/drill-evals.js
    for (const x of allDrillEntries()) {
      if ((x.t.kind || "forced") !== "forced") continue;
      const ev = evalFor(x.id, x.t);
      expect(ev, x.id + " has no current verification").toBeTruthy();
      expect(ev.ok, x.id + ": " + (ev.problems || []).join("; ")).toBe(true);
    }
  });

  it("uses only the kinds the app knows", () => {
    for (const x of allDrillEntries())
      expect(["forced", "inaccuracy", "practical", "easy"]).toContain(x.t.kind || "forced");
  });
});

describe("groups", () => {
  it.each(Object.entries(GROUPS))("%s: every group is legal and claims a lesson", (id, cfg) => {
    const op = BOOK.find((o) => o.id === id);
    expect(typeof cfg.by).toBe("string");
    for (const g of cfg.groups) {
      expect(replay(toks(g.at)), g.at).toBeNull();
      const claimed = op._groups.find((x) => x.key === g.at);
      expect(claimed && claimed.lessons.length, `group ${g.at} has no lessons`).toBeGreaterThan(0);
      for (const n of g.next || []) {
        const pos = new E.Position();
        replay(toks(g.at), pos);
        expect(pos.moveFromSan(n), `${g.at} then ${n}`).toBeTruthy();
      }
    }
  });

  it("no lesson falls through to the catch-all group", () => {
    for (const op of BOOK) {
      if (!op._groups) continue;
      const rest = op._groups.find((g) => g.key === "*");
      expect(rest ? rest.lessons.map((l) => l.id) : [], op.id).toEqual([]);
    }
  });
});
