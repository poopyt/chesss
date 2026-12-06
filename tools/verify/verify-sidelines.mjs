// Checks every trap and sideline against the definition of a drill, with
// Stockfish 19:
//
//   punish  the opponent's mistake hands you a big advantage (a swing of at
//           least SWING centipawns against the book move, ending at END or
//           better), but only with specific moves: at some move of yours the
//           natural alternatives keep less than half of the gain
//   avoid   your tempting move loses at least SWING; a safe move exists
//
// It also lists, for each of your moves, the alternatives that win just as
// well, and for each reply, the defences as good as the one in the line.
//
//   npm run verify:sidelines [-- --depth 18] [-- --only "fork trick"] [-- --write]
//
// Writes tools/verify/out/report.json; with --write, src/data/drill-evals.js.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as E from "../../src/engine/index.js";
import { uciToMove, winPct } from "../../src/analyzer.js";
import { allDrillEntries, drillVerdict, lineHash, LIMITS } from "../../src/course/drills.js";
import { openEngine } from "./stockfish.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf("--" + k);
  return i < 0 ? d : args[i + 1];
};
const DEPTH = +opt("depth", 18);
const ONLY = opt("only", "").toLowerCase();
const WRITE = args.includes("--write");

/** A UCI score as centipawns; mates become ±(20000 - plies to mate). */
const score = (l) => (l.cp != null ? l.cp : l.mate > 0 ? 20000 - l.mate : -20000 - l.mate);
const toks = (s) => (s || "").trim().split(/\s+/).filter(Boolean);
const sanOf = (pos, uci) => {
  const m = uciToMove(pos, uci);
  return m ? pos.san(m) : uci;
};

function play(pos, san) {
  const m = pos.moveFromSan(san);
  if (!m) throw new Error("illegal " + san + " in " + pos.fen());
  pos.make(m);
  return m;
}

async function step(sf, pos, mine) {
  // a finished game has no moves to search: score it here
  const over = E.outcome(pos);
  if (over && pos.moves().length === 0) {
    const sideToMoveScore = over.reason === "checkmate" ? -20000 : 0;
    return [{ uci: "", san: "", s: mine ? sideToMoveScore : -sideToMoveScore, pv: [] }];
  }
  const r = await sf.analyse(pos.fen(), { depth: DEPTH, multipv: 3 });
  // scores from the student's side
  const lines = r.lines.map((l) => ({
    uci: l.pv[0],
    san: sanOf(pos, l.pv[0]),
    s: mine ? score(l) : -score(l),
    pv: l.pv,
  }));
  return lines;
}

async function verifyEntry(sf, x) {
  const pos = new E.Position();
  for (const s of toks(x.t.pre)) play(pos, s);
  const out = { id: x.id, op: x.op.id, name: x.t.name, kind: x.t.kind, type: x.type, steps: [] };
  if (x.type === "punish") {
    // the book: the opponent's best move here, from the student's side
    const book = await step(sf, pos, false);
    out.book = book.reduce((m, l) => Math.min(m, l.s), Infinity); // they pick what is worst for us
    out.bookMove = book.find((l) => l.s === out.book).san;
    if (x.t.best) {
      const b = book.find((l) => l.san.replace(/[+#]/, "") === x.t.best.replace(/[+#]/, ""));
      out.bestFieldOk = !!b && b.s - out.book <= 60;
    }
    play(pos, x.t.bad);
  } else {
    // avoid: the student's best here, and what the tempting move costs
    const here = await step(sf, pos, true);
    out.book = here[0].s;
    out.bookMove = here[0].san;
    out.safe = here.filter((l) => l.s >= out.book - 60).map((l) => l.san);
    if (x.t.best) out.bestFieldOk = out.safe.some((s) => s.replace(/[+#]/, "") === x.t.best.replace(/[+#]/, ""));
    play(pos, x.t.bad);
  }
  const line = toks(x.t.pun);
  // the punishment starts with the student's move (punish) or the opponent's (avoid)
  let mine = x.type === "punish";
  for (let i = 0; i <= line.length; i++) {
    const lines = await step(sf, pos, mine);
    const best = mine ? lines[0].s : Math.min(...lines.map((l) => l.s));
    if (i === 0) out.after = best;
    if (i === line.length) {
      out.end = best;
      break;
    }
    const played = line[i];
    const hit = lines.find((l) => l.san.replace(/[+#]/, "") === played.replace(/[+#]/, ""));
    const st = { ply: i, mover: mine ? "me" : "them", played, best: mine ? lines[0].san : null };
    if (mine) {
      const ok = lines.filter((l) => l.s >= Math.max(LIMITS.end, best - 80));
      st.accepted = ok.map((l) => l.san);
      st.playedOk = !!hit && ok.includes(hit);
      const rest = lines.filter((l) => !ok.includes(l));
      st.gap = rest.length ? best - rest[0].s : null; // null: three or more moves win
    } else {
      const theirBest = Math.min(...lines.map((l) => l.s));
      st.defences = lines.filter((l) => l.s <= theirBest + 50).map((l) => l.san);
      st.playedOk = !!hit && hit.s <= theirBest + 50;
      st.theirBest = lines.find((l) => l.s === theirBest).san;
    }
    out.steps.push(st);
    play(pos, played);
    mine = !mine;
  }
  out.swing = out.after - out.book;
  out.winGain = Math.round(winPct(out.after) - winPct(out.book));
  out.hash = lineHash(x.t);
  out.verdict = drillVerdict(out);
  return out;
}

const sf = await openEngine();
console.log(sf.name + ", depth " + DEPTH);
const entries = allDrillEntries().filter((x) => !ONLY || (x.t.name + " " + x.id).toLowerCase().includes(ONLY));
const report = [];
for (const [i, x] of entries.entries()) {
  const t0 = Date.now();
  const r = await verifyEntry(sf, x);
  report.push(r);
  const fmt = (cp) => (cp >= 19000 ? "+M" : cp <= -19000 ? "-M" : (cp > 0 ? "+" : "") + (cp / 100).toFixed(1));
  console.log(
    String(i + 1).padStart(2) +
      "/" +
      entries.length +
      " " +
      (r.verdict.ok ? "ok  " : "FAIL") +
      " " +
      r.type.padEnd(6) +
      " " +
      (fmt(r.book) + "→" + fmt(r.after) + "→" + fmt(r.end)).padEnd(17) +
      " " +
      r.name +
      (r.verdict.ok ? "" : "  [" + r.verdict.problems.join("; ") + "]") +
      "  (" +
      Math.round((Date.now() - t0) / 1000) +
      "s)",
  );
}
await sf.close();
mkdirSync(resolve(here, "out"), { recursive: true });
writeFileSync(resolve(here, "out/report.json"), JSON.stringify({ engine: sf.name, depth: DEPTH, report }, null, 1));
console.log("\nreport: tools/verify/out/report.json");
if (WRITE) {
  const { writeEvals } = await import("./write-evals.mjs");
  writeEvals(report, { engine: sf.name, depth: DEPTH, merge: !!ONLY });
}
