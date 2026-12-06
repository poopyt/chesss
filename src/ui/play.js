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
export function checkEnd() {
  if (S.pos.moves().length === 0) {
    setCoach(
      S.pos.inCheck() ? "Checkmate" : "Stalemate",
      S.pos.inCheck() ? (S.pos.turn === E.WHITE ? "Black" : "White") + " wins." : "Drawn.",
      "ok",
      null,
      "",
      null,
      "",
    );
    return true;
  }
  return false;
}
