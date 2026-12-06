// Suggests a drill's lines with Stockfish: from the position after the
// mistake, the best moves for both sides until the gain is concrete
// (material won, or mate), with a branch for every defence nearly as good
// as the best one. The output is ready to paste into the data, and still
// has to pass `npm run verify:sidelines`.
//
//   node tools/verify/suggest-line.mjs --only "<name or id>" [--depth 18] [--plies 9]
import * as E from "../../src/engine/index.js";
import { uciToMove } from "../../src/analyzer.js";
import { allDrillEntries } from "../../src/course/drills.js";
import { openEngine } from "./stockfish.mjs";

const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf("--" + k);
  return i < 0 ? d : args[i + 1];
};
const DEPTH = +opt("depth", 18);
const MAX_PLIES = +opt("plies", 9);
const ONLY = opt("only", "").toLowerCase();
const DEFENCE_MARGIN = 50;
const score = (l) => (l.cp != null ? l.cp : l.mate > 0 ? 20000 - l.mate : -20000 - l.mate);
const toks = (s) => (s || "").trim().split(/\s+/).filter(Boolean);

function material(pos, side) {
  const them = side === E.WHITE ? E.BLACK : E.WHITE;
  return E.materialCount(pos, side) - E.materialCount(pos, them);
}

async function top(sf, pos, n) {
  if (!pos.moves().length) return [];
  const r = await sf.analyse(pos.fen(), { depth: DEPTH, multipv: n });
  return r.lines.map((l) => {
    const m = uciToMove(pos, l.pv[0]);
    return { san: pos.san(m), m, s: score(l) };
  });
}

/** Best play from here, for the student (`me`), until the gain is concrete. */
async function line(sf, pos, me, base, plies, branches) {
  const out = [];
  for (let i = 0; i < plies; i++) {
    const mine = pos.turn === me;
    const moves = await top(sf, pos, mine ? 1 : 3);
    if (!moves.length) break;
    const pick = moves[0];
    if (!mine && branches) {
      // defences nearly as good as the best: each becomes its own line
      const best = moves[0].s; // from their side
      for (const alt of moves.slice(1)) {
        if (best - alt.s > DEFENCE_MARGIN) continue;
        pos.make(alt.m);
        const rest = await line(sf, pos, me, base, plies - i - 1, false);
        pos.unmake();
        branches.push({ at: out.slice(), moves: [alt.san, ...rest] });
      }
    }
    out.push(pick.san);
    pos.make(pick.m);
    // after one of our moves: stop at mate, or once we are two pawns up and
    // their best reply does not win it straight back
    if (mine) {
      if (!pos.moves().length) break;
      if (material(pos, me) - base >= 200) {
        const reply = (await top(sf, pos, 1))[0];
        pos.make(reply.m);
        const kept = material(pos, me) - base >= 200;
        pos.unmake();
        if (kept) break;
      }
    }
  }
  for (let i = out.length; i > 0; i--) pos.unmake();
  return out;
}

const sf = await openEngine();
for (const x of allDrillEntries().filter((e) => (e.t.name + " " + e.id).toLowerCase().includes(ONLY))) {
  const pos = new E.Position();
  for (const s of toks(x.t.pre)) pos.make(pos.moveFromSan(s));
  const me = x.type === "punish" ? (pos.turn === E.WHITE ? E.BLACK : E.WHITE) : pos.turn;
  const base = material(pos, me);
  pos.make(pos.moveFromSan(x.t.bad));
  const branches = [];
  const main = await line(sf, pos, me, base, MAX_PLIES, branches);
  const after = await top(sf, pos, 1);
  console.log(
    "\n" + x.id + "  (" + x.type + ")  after the mistake: " + (after[0] ? after[0].s : "?") + " for the side to move",
  );
  console.log('  pun: "' + main.join(" ") + '",');
  if (branches.length)
    console.log("  lines: [" + branches.map((b) => '"' + b.at.concat(b.moves).join(" ") + '"').join(", ") + "],");
}
await sf.close();
