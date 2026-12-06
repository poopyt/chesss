// Checks every trap and sideline against the definition of a drill, with
// Stockfish 19 (see LIMITS in src/course/drills.js):
//
//   punish  the opponent's mistake hands you a big advantage (a swing of at
//           least LIMITS.swing against the book move, every line ending at
//           LIMITS.end or better), but only with specific moves: at some
//           move of yours the alternatives keep at most LIMITS.keepShare of
//           the gain
//   avoid   your tempting move costs at least LIMITS.swing; safe moves exist
//
// Every line of the drill's tree is walked. For each of your moves it records
// the other moves that win as well (the app accepts them without asking an
// engine), and for each reply it checks the defence is a real one.
//
//   npm run verify:sidelines [-- --depth 18] [-- --only "fork trick|vienna:"] [-- --write]
//
// Writes tools/verify/out/report.json; with --write, src/data/drill-evals.js.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as E from "../../src/engine/index.js";
import { uciToMove, winPct } from "../../src/analyzer.js";
import { allDrillEntries, drillTree, drillVerdict, lineHash, LIMITS } from "../../src/course/drills.js";
import { openEngine } from "./stockfish.mjs";
import { writeEvals } from "./write-evals.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf("--" + k);
  return i < 0 ? d : args[i + 1];
};
const DEPTH = +opt("depth", 18);
const ONLY = opt("only", "").toLowerCase();
const WRITE = args.includes("--write");
const WIN_MARGIN = 80; // a move of yours within this of the best, and still winning, is as good
const DEFENCE_MARGIN = 50; // the main line's defence must be this close to their best
const SIDE_DEFENCE_MARGIN = 150; // other lines may show a natural, slightly worse defence

/** A UCI score as centipawns; mates become ±(20000 - plies to mate). */
const score = (l) => (l.cp != null ? l.cp : l.mate > 0 ? 20000 - l.mate : -20000 - l.mate);
const toks = (s) => (s || "").trim().split(/\s+/).filter(Boolean);
const bare = (s) => String(s).replace(/[+#!?]+$/, "");
const sanOf = (pos, uci) => {
  const m = uciToMove(pos, uci);
  return m ? pos.san(m) : uci;
};
function play(pos, san) {
  const m = pos.moveFromSan(san);
  if (!m) throw new Error("illegal " + san + " in " + pos.fen());
  pos.make(m);
}

/** The top three moves, scored from the student's side. */
async function analyse(sf, pos, mine) {
  if (pos.moves().length === 0) {
    const s = pos.inCheck() ? -20000 : 0; // for the side to move
    return [{ san: "", s: mine ? s : -s }];
  }
  const r = await sf.analyse(pos.fen(), { depth: DEPTH, multipv: 3 });
  return r.lines.map((l) => ({ san: sanOf(pos, l.pv[0]), s: mine ? score(l) : -score(l) }));
}

async function verifyEntry(sf, x) {
  const t = x.t;
  const punish = x.type === "punish";
  const pos = new E.Position();
  for (const s of toks(t.pre)) play(pos, s);
  const out = { id: x.id, op: x.op.id, name: t.name, kind: t.kind || "forced", type: x.type, steps: [], also: {} };

  // the position before the mistake
  const before = await analyse(sf, pos, !punish);
  if (punish) {
    out.book = Math.min(...before.map((l) => l.s)); // they would pick what is worst for us
    out.bookMove = before.find((l) => l.s === out.book).san;
    if (t.best) {
      const b = before.find((l) => bare(l.san) === bare(t.best));
      out.bestFieldOk = !!b && b.s - out.book <= 60;
    }
  } else {
    out.book = before[0].s;
    out.bookMove = before[0].san;
    out.safe = before.filter((l) => l.s >= out.book - 60).map((l) => l.san);
    // the recommended move need only be sound: the course's own main line may
    // be a little below the engine's first choice
    if (t.best) {
      const b = before.find((l) => bare(l.san) === bare(t.best));
      out.bestFieldOk = !b ? null : out.book - b.s <= 120;
    }
  }
  play(pos, t.bad);

  // every line of the tree
  const tree = drillTree(t);
  const leaves = [];
  async function walk(node, path, mine, onMain) {
    const lines = await analyse(sf, pos, mine);
    const best = mine ? lines[0].s : Math.min(...lines.map((l) => l.s));
    if (!path.length) out.after = best;
    if (!node.kids.length) {
      leaves.push({ path: path.join(" "), s: best, main: onMain });
      return;
    }
    const key = path.join(" ");
    if (mine) {
      const wins = lines.filter((l) => l.s >= Math.max(LIMITS.end, best - WIN_MARGIN));
      const others = lines.filter((l) => !wins.includes(l));
      const extra = wins.filter((l) => !node.kids.some((k) => bare(k.san) === bare(l.san))).map((l) => l.san);
      if (extra.length) out.also[key] = extra;
      for (const kid of node.kids) {
        const hit = lines.find((l) => bare(l.san) === bare(kid.san));
        out.steps.push({
          path: key,
          ply: path.length,
          mover: "me",
          played: kid.san,
          main: onMain && kid.main,
          best: lines[0].san,
          playedOk: !!hit && wins.includes(hit),
          gap: others.length ? best - others[0].s : null,
        });
      }
    } else {
      const theirs = Math.min(...lines.map((l) => l.s));
      for (const kid of node.kids) {
        const hit = lines.find((l) => bare(l.san) === bare(kid.san));
        const margin = onMain && kid.main ? DEFENCE_MARGIN : SIDE_DEFENCE_MARGIN;
        out.steps.push({
          path: key,
          ply: path.length,
          mover: "them",
          played: kid.san,
          main: onMain && kid.main,
          theirBest: lines.find((l) => l.s === theirs).san,
          playedOk: !!hit && hit.s <= theirs + margin,
        });
      }
    }
    for (const kid of node.kids) {
      pos.make(pos.moveFromSan(kid.san));
      await walk(kid, path.concat(kid.san), !mine, onMain && kid.main);
      pos.unmake();
    }
  }
  await walk(tree, [], punish, true);
  const mainLeaf = leaves.find((l) => l.main) || leaves[0];
  out.end = mainLeaf.s;
  out.worstEnd = punish ? Math.min(...leaves.map((l) => l.s)) : Math.max(...leaves.map((l) => l.s));
  out.swing = out.after - out.book;
  out.winGain = Math.round(winPct(out.after) - winPct(out.book));
  out.hash = lineHash(t);
  out.verdict = drillVerdict(out);
  return out;
}

const fmt = (cp) => (cp >= 19000 ? "+M" : cp <= -19000 ? "-M" : (cp > 0 ? "+" : "") + (cp / 100).toFixed(1));
const sf = await openEngine();
console.log(sf.name + ", depth " + DEPTH);
// --only takes one name or id fragment, or several separated by "|"
const wanted = ONLY ? ONLY.split("|").map((s) => s.trim()) : [];
const entries = allDrillEntries().filter(
  (x) => !wanted.length || wanted.some((w) => (x.t.name + " " + x.id).toLowerCase().includes(w)),
);
const report = [];
for (const [i, x] of entries.entries()) {
  const t0 = Date.now();
  const r = await verifyEntry(sf, x);
  report.push(r);
  console.log(
    String(i + 1).padStart(2) +
      "/" +
      entries.length +
      " " +
      (r.verdict.ok ? "ok  " : "FAIL") +
      " " +
      r.type.padEnd(6) +
      " " +
      r.kind.padEnd(10) +
      " " +
      (fmt(r.book) + "→" + fmt(r.after) + "→" + fmt(r.end)).padEnd(17) +
      " " +
      r.id +
      (r.verdict.ok ? "" : "  [" + r.verdict.problems.join("; ") + "]") +
      (r.verdict.warnings.length ? "  (warn: " + r.verdict.warnings.join("; ") + ")" : "") +
      "  (" +
      Math.round((Date.now() - t0) / 1000) +
      "s)",
  );
}
await sf.close();
mkdirSync(resolve(here, "out"), { recursive: true });
writeFileSync(resolve(here, "out/report.json"), JSON.stringify({ engine: sf.name, depth: DEPTH, report }, null, 1));
console.log("\nreport: tools/verify/out/report.json");
if (WRITE) writeEvals(report, { engine: sf.name, depth: DEPTH, merge: !!ONLY });
