import { describe, expect, it } from "vitest";
import { BOOK } from "../../src/course/repertoire.js";
import {
  DAY,
  DRILL_STEPS,
  allDrillEntries,
  drillProg,
  drillQueue,
  drillTree,
  drillVerdict,
  drillsForLesson,
  evalFor,
  judgeMove,
  learned,
  lineHash,
  mainLine,
  nodeAt,
  pickReply,
  plyInLesson,
  recordDrill,
} from "../../src/course/drills.js";

const t = {
  name: "test",
  pre: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5",
  bad: "Nxe4",
  pun: "Bxf7+ Ke7 d4",
  lines: ["Bxf7+ Ke7 Nc3", "Nxe4 d5"],
};

describe("the tree of a drill", () => {
  it("merges the lines, main line first", () => {
    const tree = drillTree(t);
    expect(tree.kids.map((k) => k.san)).toEqual(["Bxf7+", "Nxe4"]);
    expect(nodeAt(tree, ["Bxf7", "Ke7"]).kids.map((k) => k.san)).toEqual(["d4", "Nc3"]);
    expect(mainLine(tree)).toEqual(["Bxf7+", "Ke7", "d4"]);
    expect(nodeAt(tree, ["Bxf7+", "Kf8"])).toBeNull();
    expect(tree.kids[1].main).toBe(false);
  });

  it("accepts moves in the tree and verified alternatives", () => {
    const drill = { tree: drillTree(t), ev: { also: { "": ["Qe2"], "Bxf7+ Ke7": ["Bb3"] } } };
    expect(judgeMove(drill, [], "Bxf7+")).toBe("line");
    expect(judgeMove(drill, [], "Bxf7")).toBe("line"); // check marks do not matter
    expect(judgeMove(drill, [], "Qe2")).toBe("also");
    expect(judgeMove(drill, ["Bxf7+", "Ke7"], "Bb3")).toBe("also");
    expect(judgeMove(drill, [], "d3")).toBeNull();
  });

  it("varies the defence but prefers the main one", () => {
    const node = { kids: [{ san: "a" }, { san: "b" }, { san: "c" }] };
    expect(pickReply(node, () => 0.1).san).toBe("a");
    expect(pickReply(node, () => 0.6).san).toBe("b");
    expect(pickReply(node, () => 0.99).san).toBe("c");
    expect(pickReply({ kids: [] })).toBeNull();
  });
});

describe("verification", () => {
  it("hashes the moves, so an edited line needs verifying again", () => {
    expect(lineHash(t)).toBe(lineHash({ ...t }));
    expect(lineHash(t)).not.toBe(lineHash({ ...t, pun: "Bxf7+ Ke7 Nc3" }));
    expect(lineHash(t)).not.toBe(lineHash({ ...t, lines: [] }));
    const evals = { x: { h: lineHash(t), ok: true } };
    expect(evalFor("x", t, evals)).toBeTruthy();
    expect(evalFor("x", { ...t, bad: "d6" }, evals)).toBeNull();
  });

  it("applies the definition of a drill", () => {
    const good = {
      type: "punish",
      swing: 300,
      end: 400,
      worstEnd: 400,
      steps: [
        { mover: "me", playedOk: true, gap: 250 },
        { mover: "them", playedOk: true },
      ],
    };
    expect(drillVerdict(good).ok).toBe(true);
    expect(drillVerdict({ ...good, swing: 80 }).problems[0]).toMatch(/swing/);
    expect(drillVerdict({ ...good, worstEnd: 120 }).problems[0]).toMatch(/ends/);
    // a weak defence is a warning: drills may show natural defences
    const weak = {
      ...good,
      steps: [...good.steps, { mover: "them", playedOk: false, main: true, played: "x", theirBest: "y" }],
    };
    expect(drillVerdict(weak).ok).toBe(true);
    expect(drillVerdict(weak).warnings[0]).toMatch(/not the best defence/);
    expect(drillVerdict({ ...good, steps: [{ mover: "me", playedOk: true, gap: null }] }).problems).toContain(
      "no move needs precision",
    );
    const avoid = { type: "avoid", book: 0, swing: -400, worstEnd: -400, steps: [] };
    expect(drillVerdict(avoid).ok).toBe(true);
    expect(drillVerdict({ ...avoid, swing: -60 }).ok).toBe(false);
  });

  it("gives every entry a unique id", () => {
    const ids = allDrillEntries().map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("drills in lessons", () => {
  const italian = BOOK.find((o) => o.id === "italian");
  const grab = { op: italian, pre: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5".split(" "), id: "grab" };

  it("attach by position, whatever the move order", () => {
    const polerio = italian._byId["it-2kn-polerio"];
    expect(plyInLesson(grab, polerio)).toBe(7);
    const transposed = { moves: "e4 e5 Bc4 Nf6 Nf3 Nc6 Ng5 d5" };
    expect(plyInLesson(grab, transposed)).toBe(7);
    expect(plyInLesson(grab, italian._byId["it-pianissimo"])).toBe(-1);
  });

  it("list a lesson's drills, deepest first, not at its last move", () => {
    const deep = { ...grab, id: "deep", pre: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5".split(" ") };
    const line = italian._byId["it-2kn-polerio"];
    expect(drillsForLesson(italian, line, [grab, deep]).map((d) => d.id)).toEqual(["deep", "grab"]);
    const short = { moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5" };
    expect(drillsForLesson(italian, short, [grab])).toEqual([]);
  });
});

describe("progress", () => {
  it("spaces passed drills out and brings failed ones back at once", () => {
    const now = 1_000_000_000_000;
    let p = drillProg({}, "x");
    expect(learned(p)).toBe(false);
    p = recordDrill(p, true, now);
    expect(p).toMatchObject({ streak: 1, last: 1, n: 1, due: now + DRILL_STEPS[0] * DAY });
    expect(learned(p)).toBe(true);
    p = recordDrill(p, true, now);
    expect(p.due).toBe(now + DRILL_STEPS[1] * DAY);
    p = recordDrill(p, false, now);
    expect(p).toMatchObject({ streak: 0, last: 0, due: now });
  });

  it("queues failed, then due, then new, then the rest", () => {
    const now = 1_000_000_000_000;
    const drills = ["new", "later", "due", "failed"].map((id) => ({ id }));
    const store = {
      later: { n: 1, last: 1, streak: 1, due: now + DAY },
      due: { n: 2, last: 1, streak: 2, due: now - 1 },
      failed: { n: 1, last: 0, streak: 0, due: now },
    };
    expect(drillQueue(drills, store, now).map((x) => x.d.id + ":" + x.why)).toEqual([
      "failed:failed",
      "due:due",
      "new:new",
      "later:later",
    ]);
  });
});
