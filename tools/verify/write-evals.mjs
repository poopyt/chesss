// Writes the verifier's results to src/data/drill-evals.js, which the app
// reads: only drills recorded there (with unchanged moves) are drilled.
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DRILL_EVALS } from "../../src/data/drill-evals.js";

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(here, "../../src/data/drill-evals.js");
const clamp = (cp) => Math.max(-20000, Math.min(20000, Math.round(cp)));

export function writeEvals(report, { engine, depth, merge }) {
  const out = merge ? { ...DRILL_EVALS } : {};
  for (const r of report) {
    const rec = {
      h: r.hash,
      type: r.type,
      ok: r.verdict.ok,
      book: clamp(r.book),
      after: clamp(r.after),
      end: clamp(r.end),
    };
    if (Object.keys(r.also).length) rec.also = r.also;
    if (r.safe) rec.safe = r.safe;
    if (!r.verdict.ok) rec.problems = r.verdict.problems;
    out[r.id] = rec;
  }
  const ids = Object.keys(out).sort();
  const body = ids.map((id) => "  " + JSON.stringify(id) + ": " + JSON.stringify(out[id]) + ",").join("\n");
  writeFileSync(
    target,
    "/* Stockfish's verdicts on the drills, written by `npm run verify:sidelines -- --write`\n" +
      "   (" +
      engine +
      ", depth " +
      depth +
      "). Scores are centipawns from the student's side, mates as\n" +
      "   ±(20000 - plies). Generated: do not edit by hand. */\n" +
      "export const DRILL_EVALS = {\n" +
      body +
      "\n};\n",
  );
  console.log("wrote " + ids.length + " records to src/data/drill-evals.js");
}
