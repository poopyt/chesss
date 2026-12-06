// Finds candidate drills: positions in the lessons where the opponent is to
// move and a plausible move (a capture, a check, a developing move, a central
// pawn move, castling) hands the student a big advantage that only a
// specific move cashes in. Candidates are screened quickly, then checked at
// full depth against LIMITS (src/course/drills.js). The output is a list to
// curate into src/data/sidelines.js; it still has to pass the verifier.
//
//   node tools/verify/scan-lessons.mjs --op vienna [--maxply 14] [--depth 18]
import * as E from "../../src/engine/index.js";
import { uciToMove } from "../../src/analyzer.js";
import { BOOK, toks } from "../../src/course/repertoire.js";
import { LIMITS, allDrillEntries } from "../../src/course/drills.js";
import { openEngine } from "./stockfish.mjs";

const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf("--" + k);
  return i < 0 ? d : args[i + 1];
};
const OP = opt("op", "");
const MAX_PLY = +opt("maxply", 14);
const DEPTH = +opt("depth", 18);
const SCREEN = 11;
const score = (l) => (l.cp != null ? l.cp : l.mate > 0 ? 20000 - l.mate : -20000 - l.mate);

function plausible(pos, m) {
  const t = E.type(m.piece);
  if (m.captured || m.flag === 4 || m.flag === 5) return true;
  pos.make(m);
  const check = pos.inCheck();
  pos.unmake();
  if (check) return true;
  const fromRank = m.from >> 4;
  const back = pos.turn === E.WHITE ? 7 : 0;
  if ((t === E.KNIGHT || t === E.BISHOP) && fromRank === back) return true; // developing
  if (t === E.PAWN && [2, 3, 4, 5].includes(m.from & 15)) return true; // central pawns
  return false;
}

const sf = await openEngine();
const known = new Set(allDrillEntries().map((x) => x.t.pre.trim() + "|" + x.t.bad));
const seen = new Set();
const found = [];
for (const op of BOOK.filter((o) => !OP || o.id === OP)) {
  const studentWhite = op.side !== "black";
  for (const line of op.lines) {
    const t = toks(line.moves);
    const pos = new E.Position();
    for (let i = 0; i < Math.min(t.length, MAX_PLY); i++) {
      const theirMove = (i % 2 === 0) !== studentWhite;
      const key = E.positionKey(pos);
      if (theirMove && !seen.has(key)) {
        seen.add(key);
        // the book: their best, from our side
        const book = await sf.analyse(pos.fen(), { depth: SCREEN, multipv: 1 });
        const bookS = -score(book.lines[0]);
        for (const m of pos.moves()) {
          if (!plausible(pos, m)) continue;
          const san = pos.san(m);
          if (known.has(t.slice(0, i).join(" ") + "|" + san) || san === t[i]) continue;
          pos.make(m);
          const quick = pos.moves().length ? await sf.analyse(pos.fen(), { depth: SCREEN, multipv: 1 }) : null;
          const qs = quick ? score(quick.lines[0]) : 0;
          if (quick && qs - bookS >= LIMITS.swing + 50) {
            // a real candidate: check precision at full depth
            const deep = await sf.analyse(pos.fen(), { depth: DEPTH, multipv: 3 });
            const ls = deep.lines.map(score);
            const swing = ls[0] - bookS;
            const gap = ls.length > 1 ? ls[0] - ls[1] : 9999;
            if (swing >= LIMITS.swing && ls[0] >= LIMITS.end && gap >= LIMITS.keepShare * swing) {
              const best = uciToMove(pos, deep.lines[0].pv[0]);
              const pv = [];
              const p2 = pos.clone();
              for (const u of deep.lines[0].pv.slice(0, 5)) {
                const mm = uciToMove(p2, u);
                if (!mm) break;
                pv.push(p2.san(mm));
                p2.make(mm);
              }
              found.push({
                op: op.id,
                lesson: line.id,
                pre: t.slice(0, i).join(" "),
                bad: san,
                best: pos.san(best),
                swing,
                gap,
                after: ls[0],
                pv: pv.join(" "),
              });
              console.log(
                op.id +
                  " " +
                  line.id +
                  " | " +
                  t.slice(0, i).join(" ") +
                  " | " +
                  san +
                  "? " +
                  pos.san(best) +
                  "! swing " +
                  swing +
                  " gap " +
                  gap +
                  " | pv " +
                  pv.join(" "),
              );
            }
          }
          pos.unmake();
        }
      }
      const mv = pos.moveFromSan(t[i]);
      if (!mv) break;
      pos.make(mv);
    }
  }
}
await sf.close();
console.log("\n" + found.length + " candidates");
