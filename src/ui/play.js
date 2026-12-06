/* ============================================================
   Play vs engine
   ============================================================ */
import * as E from "../engine/index.js";
import { Analyzer, uciToMove, whiteCp } from "../analyzer.js";
import { S } from "../state.js";
import { doMove } from "./board.js";
import { setCoach } from "./coach.js";
import { esc } from "../util.js";
export function engineMove() {
  if (S.busy) return;
  S.busy = true;
  const g = S.gen,
    skill = +document.getElementById("level").value;
  setCoach("Engine", "Thinking\u2026", null, null, "", null, "");
  Analyzer.go(
    S.pos.fen(),
    { skill: skill, movetime: Analyzer.isSF() ? 400 + skill * 60 : 700, depth: Analyzer.isSF() ? null : 4 },
    function (res) {
      if (g !== S.gen) {
        S.busy = false;
        return;
      }
      S.busy = false;
      const m = res.best ? uciToMove(S.pos, res.best) : null;
      if (!m) {
        checkEnd();
        return;
      }
      S.engineInfo = { san: S.pos.san(m), depth: res.depth, cp: whiteCp(res, S.pos.turn) };
      const san = doMove(m);
      if (!checkEnd()) setCoach("Your move", "Engine played <b>" + esc(san) + "</b>.", null, null, "", null, "");
    },
  );
}
/** The game's result if it is over, from the moves played since the start. */
export function playOutcome() {
  const p = new E.Position();
  const keys = [E.positionKey(p)];
  for (const t of S.path) {
    p.make(t.move);
    keys.push(E.positionKey(p));
  }
  return E.outcome(S.pos, keys);
}
const END_TITLE = { checkmate: "Checkmate", stalemate: "Stalemate" };
/** Announces the end of the game, if it has ended. */
export function checkEnd() {
  const o = playOutcome();
  if (!o) return false;
  const winner = o.result === "1-0" ? "White" : o.result === "0-1" ? "Black" : null;
  setCoach(
    END_TITLE[o.reason] || "Draw",
    winner ? winner + " wins." : "Drawn by " + o.reason + ".",
    "ok",
    null,
    "",
    null,
    "",
  );
  return true;
}
