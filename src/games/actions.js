/* ---------- acting on a finding ---------- */
import * as E from "../engine/index.js";
import { prog } from "../course/progress.js";
import { BOOK } from "../course/repertoire.js";
import { repBook } from "./repertoire.js";
import { S } from "../state.js";
import { doMove, exitReview, renderBoard, updateEval } from "../ui/board.js";
import { setCoach, setPrev } from "../ui/coach.js";
import { setModeButtons } from "../ui/controls.js";
import { cancelDiagnosis } from "../ui/diagnosis.js";
import { beginDrill } from "../ui/drills.js";
import { userMove } from "../ui/interaction.js";
import { focusBoard, startLesson } from "../ui/lesson.js";
import { renderRail } from "../ui/rail.js";
import { esc, moveLabel } from "../util.js";
export function gOpenLesson(opId, lineId, phase) {
  let op = null;
  BOOK.forEach(function (o) {
    if (o.id === opId) op = o;
  });
  if (!op || !op._byId[lineId]) return;
  if (!phase) {
    const p = prog(lineId);
    phase = !p.learn ? "learn" : "test";
  }
  S.tab = "course";
  startLesson(opId, lineId, phase);
}
export function gOpenDrill(opId, lineId, idx) {
  gOpenLesson(opId, lineId, "side");
  if (idx > 0 && S.drills.length > idx) {
    S.gen++;
    S.drillIdx = idx;
    beginDrill();
  }
}
/* Put a position from your games on the board in Explore, with the moves the
   course knows from there in the Line tab. */
export function gShowPosition(d) {
  const op = d.lesson ? d.lesson.op : d.node.ops[0];
  if (!op) return;
  S.gen++;
  if (S.timer) {
    clearTimeout(S.timer);
    S.timer = null;
  }
  S.busy = false;
  cancelDiagnosis();
  exitReview();
  S.op = op;
  S.mode = "explore";
  setModeButtons();
  setPrev("");
  S.pos = new E.Position();
  S.path = [];
  S.node = op._tree;
  S.last = null;
  d.path.forEach(function (s) {
    const m = S.pos.moveFromSan(s);
    if (m) doMove(m);
  });
  S.orient = d.side === "w" ? "white" : "black";
  S.sel = -1;
  S.legal = [];
  S.hint = 0;
  S.arrow = null;
  const mv = S.pos.moveFromSan(d.san);
  if (mv) S.arrow = { from: mv.from, to: mv.to };
  S.tab = "line";
  renderBoard();
  renderRail();
  updateEval();
  focusBoard();
  const book = repBook(d.node);
  setCoach(
    (d.me ? "You played " : "Your opponents played ") + moveLabel(d.ply) + d.san,
    "In <b>" +
      d.n +
      "</b> of your games " +
      (d.me ? "you" : "your opponent") +
      " played <b>" +
      esc(d.san) +
      "</b> here (arrow). " +
      "The course knows <b>" +
      esc(book.join(", ")) +
      "</b>. Make any move to explore; the engine checks moves the course does not have.",
    d.me ? "err" : null,
    null,
    '<button class="mini go" id="aGPlay">Play ' + esc(d.san) + "</button>",
    null,
    "",
  );
  const b = document.getElementById("aGPlay");
  if (b)
    b.onclick = function () {
      const m = S.pos.moveFromSan(d.san);
      if (m) userMove(m);
    };
}
