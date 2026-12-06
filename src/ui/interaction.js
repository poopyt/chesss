/* ============================================================
   Interaction
   ============================================================ */
import * as E from "../engine/index.js";
import { boardEl } from "../dom.js";
import { S } from "../state.js";
import { boardPos, doMove, exitReview, renderBoard, resetTo, reviewing } from "./board.js";
import { setCoach } from "./coach.js";
import { cancelDiagnosis, diagnose, whyHtml } from "./diagnosis.js";
import { drillCanMove, drillUserMove } from "./drills.js";
import { surpriseActive, surpriseLive, surpriseMove } from "./surprise.js";
import { lessonMoves, playStudentMove, studentToMove, wrongMove } from "./lesson.js";
import { PNAME, pieceSvg } from "./pieces.js";
import { checkEnd, engineMove, playOutcome } from "./play.js";
import { boardCoach } from "./explorer.js";
import { esc, moveLabel } from "../util.js";
export function initInteraction() {
  boardEl.addEventListener("click", function (ev) {
    const cell = ev.target.closest("[data-sq]");
    if (!cell || S.busy) return;
    onSquare(+cell.getAttribute("data-sq"));
  });
}
export function canMoveNow() {
  // stepping back is a look, not a take-back: only Explore, where branching off
  // is the whole point, lets you move from a position you have stepped back to
  if (reviewing()) return S.mode === "explore" || S.mode === "board";
  if (S.mode === "explore" || S.mode === "board") return true;
  if (S.mode === "play") return S.pos.turn === (S.playSide === "white" ? E.WHITE : E.BLACK) && !playOutcome();
  if (S.phase === "side") return drillCanMove(); // a drill needs no lesson
  if (surpriseActive()) return surpriseLive();
  if (!S.lesson || S.finished) return false;
  return studentToMove();
}
export function onSquare(sq) {
  const P = boardPos();
  if (S.sel >= 0 && S.legal.indexOf(sq) >= 0) {
    const m = P.moveFromSquares(S.sel, sq);
    if (m && m.promo) {
      askPromo(S.sel, sq);
      return;
    }
    if (m) userMove(m);
    return;
  }
  const pc = P.board[sq];
  if (pc && E.colorOf(pc) === P.turn && canMoveNow()) {
    S.sel = sq;
    S.legal = P.moves()
      .filter(function (m) {
        return m.from === sq;
      })
      .map(function (m) {
        return m.to;
      });
  } else {
    S.sel = -1;
    S.legal = [];
  }
  renderBoard();
}
/* The promotion picker. Clicking outside the four pieces, or Escape, puts
   the pawn back: changing your mind is allowed until a piece is chosen. */
export function askPromo(from, to) {
  const el = document.getElementById("promo");
  const close = () => {
    el.style.display = "none";
    el.onclick = null;
    document.removeEventListener("keydown", onKey);
    S.sel = -1;
    S.legal = [];
    renderBoard();
  };
  const onKey = (e) => {
    if (e.key === "Escape") close();
  };
  el.style.display = "flex";
  el.innerHTML = "";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", "Promote the pawn");
  [5, 4, 3, 2].forEach(function (t) {
    const b = document.createElement("button");
    b.innerHTML = pieceSvg(t, boardPos().turn === E.WHITE);
    b.title = "Promote to " + PNAME[t];
    b.setAttribute("aria-label", "Promote to " + PNAME[t]);
    b.onclick = function (e) {
      e.stopPropagation();
      close();
      const m = boardPos().moveFromSquares(from, to, t);
      if (m) userMove(m);
    };
    el.appendChild(b);
  });
  el.onclick = (e) => {
    if (e.target === el) close();
  };
  document.addEventListener("keydown", onKey);
  el.querySelector("button").focus();
}
export function userMove(m) {
  cancelDiagnosis(); // a new attempt supersedes whatever the engine was asked about
  // moving from a position stepped back to (Explore only) branches off there,
  // which does discard what followed — as taking the move back always did
  if (reviewing()) {
    const at = S.review;
    exitReview();
    resetTo(at);
  }
  S.game = null; // a move of your own leaves a game you were stepping through
  const san = S.pos.san(m);
  if (S.mode === "play") {
    doMove(m);
    if (!checkEnd()) engineMove();
    return;
  }
  if (S.mode === "board") {
    doMove(m); // both sides, nothing replies
    boardCoach();
    return;
  }
  if (S.mode === "explore" && !S.op) {
    doMove(m); // a free board: there is no repertoire to be off
    exploreCoach();
    return;
  }
  if (S.mode === "explore") {
    const wasBook = S.node && S.node.kids[san];
    doMove(m);
    if (wasBook) exploreCoach();
    else {
      const before = new E.Position();
      S.path.slice(0, -1).forEach(function (t) {
        before.make(before.moveFromSan(t.san));
      });
      setCoach("Off book", "Checking <b>" + esc(san) + "</b>\u2026", null, null, "", null, "");
      diagnose(before, m, san, function (d) {
        setCoach(
          "Off book",
          "<b>" + esc(san) + "</b> is not in this repertoire.",
          "",
          d.costLabel,
          '<button class="mini" id="aUndo">Take it back</button>',
          whyHtml(d, null),
          "",
        );
        document.getElementById("aUndo").onclick = function () {
          resetTo(S.path.length - 1);
          renderBoard();
          exploreCoach();
        };
      });
    }
    return;
  }
  // course — cancel any queued step so feedback cannot be overwritten
  if (S.timer) {
    clearTimeout(S.timer);
    S.timer = null;
  }
  if (S.phase === "side") {
    drillUserMove(m, san);
    return;
  }
  if (surpriseLive()) {
    surpriseMove(m, san);
    return;
  }
  const want = lessonMoves()[S.path.length];
  if (san === want) playStudentMove(m, san, false);
  else wrongMove(m, san);
}
export function exploreCoach() {
  if (!S.op) {
    // no opening chosen: a free board, with your games for company
    const last = S.path.length ? S.path[S.path.length - 1] : null;
    setCoach(
      last ? moveLabel(S.path.length - 1) + " " + last.san : "Explore",
      "Move freely for both sides. The Line tab shows what you and your opponents played here in your fetched games.",
    );
    return;
  }
  if (!S.node) {
    setCoach("Off book", "Step back to rejoin the repertoire.", null, null, "", null, "");
    return;
  }
  const kids = S.node.order.length;
  const last = S.path.length ? S.path[S.path.length - 1] : null;
  if (!last) {
    setCoach(
      S.op ? S.op.name : "Explore",
      "Play through any branch. The Line tab lists every book continuation from here.",
    );
    return;
  }
  setCoach(
    moveLabel(S.path.length - 1) + " " + last.san,
    S.node.note
      ? esc(S.node.note)
      : kids
        ? "Branch point: " + kids + " book continuation" + (kids > 1 ? "s" : "") + " from here."
        : "End of the line.",
  );
}
