/* ============================================================
   Modes & controls
   ============================================================ */
import * as E from "../engine/index.js";
import { gameCoach } from "../games/actions.js";
import { boardCoach } from "./explorer.js";
import { S } from "../state.js";
import { doMove, enterReview, exitReview, loadLine, renderBoard, reviewing, updateEval } from "./board.js";
import { phaseLabel, setCoach, setPrev } from "./coach.js";
import { cancelDiagnosis } from "./diagnosis.js";
import { drillCorrect, promptDrill, revealMove, showDrillMove } from "./drills.js";
import { exploreCoach } from "./interaction.js";
import {
  doHint,
  finishLesson,
  focusBoard,
  lessonMoves,
  noteAt,
  playStudentMove,
  promptStudent,
  startLesson,
  studentToMove,
} from "./lesson.js";
import { renderRail } from "./rail.js";
import { esc, moveLabel } from "../util.js";
export function setModeButtons() {
  document.getElementById("mCourse").setAttribute("aria-pressed", S.mode === "course");
  document.getElementById("mExplore").setAttribute("aria-pressed", S.mode === "explore");
  document.getElementById("mPlay").setAttribute("aria-pressed", S.mode === "play");
  document.getElementById("mBoard").setAttribute("aria-pressed", S.mode === "board");
  document.getElementById("bShow").disabled = S.mode !== "course";
  document.getElementById("bRestart").disabled = S.mode !== "course" || !S.lesson;
}
export function setMode(m) {
  S.gen++;
  if (S.timer) {
    clearTimeout(S.timer);
    S.timer = null;
  }
  S.busy = false;
  S.game = null;
  cancelDiagnosis();
  exitReview();
  S.mode = m;
  setModeButtons();
  setPrev("");
  if (m === "course") {
    if (S.op && S.lesson) startLesson(S.op.id, S.lesson.id, S.phase);
    else {
      S.tab = "course";
      renderRail();
      setCoach("Choose an opening", "Pick one on the right to start the course.");
    }
    return;
  }
  if (m === "explore") {
    S.tab = "line";
    renderRail();
    exploreCoach();
    focusBoard();
    return;
  }
  if (m === "board") {
    S.tab = "line";
    renderBoard();
    renderRail();
    boardCoach();
    focusBoard();
    return;
  }
  if (m === "play") {
    S.playSide = S.pos.turn === E.WHITE ? "white" : "black";
    S.orient = S.playSide;
    renderBoard();
    renderRail();
    focusBoard();
    setCoach(
      "Play from here",
      "You are " + S.playSide + " and it is your move. The engine takes the other side.",
      "ok",
    );
  }
}
/* "Show me": reveal the move the lesson wants, without playing it. */
function showMove() {
  if (reviewing()) return; // the review panel offers the way back to the position
  if (S.mode !== "course" || !S.lesson || S.finished) return;
  if (S.phase === "side") {
    showDrillMove();
    return;
  }
  if (!studentToMove()) return;
  const want = lessonMoves()[S.path.length];
  if (!want) {
    finishLesson();
    return;
  }
  if (S.phase === "test") {
    doHint();
    return;
  }
  if (!revealMove(want)) return;
  setCoach(
    "The move is " + want,
    (noteAt(S.path.length) ? esc(noteAt(S.path.length)) + " " : "") +
      "It is marked on the board \u2014 play it to continue.",
    null,
    null,
    '<button class="mini" id="aPlayIt">Play it for me</button>',
    null,
    phaseLabel(),
  );
  const b = document.getElementById("aPlayIt");
  if (b)
    b.onclick = function () {
      playStudentMove(S.pos.moveFromSan(want), want, true);
    };
}
/* ---- stepping back through the moves already played ----
   Back used to unplay the move, which threw away the position the student was
   working on — in a sideline that meant the drill could not be resumed. It now
   only changes what is on screen, so Forward always walks back to the live
   position and the lesson picks up where it left off. */
export function reviewCoach() {
  if (S.game) {
    gameCoach();
    return;
  }
  if (S.mode === "board") {
    boardCoach();
    return;
  }
  const i = S.review - 1,
    left = S.path.length - S.review;
  const note = S.mode === "course" && S.lesson && S.phase !== "side" ? noteAt(i) : null;
  setCoach(
    i >= 0 ? "Looking back: " + moveLabel(i) + " " + S.path[i].san : "Looking back: the starting position",
    (note ? esc(note) + " " : "") + "Nothing has been taken back. Forward replays the line from here.",
    null,
    left + (left === 1 ? " move" : " moves") + " ahead of you",
    '<button class="mini go" id="aResume">Back to the position</button>',
    null,
    phaseLabel(),
  );
  const b = document.getElementById("aResume");
  if (b) b.onclick = resumeLive;
}
/* Redraw what follows the position on screen: the board, the eval bar, and
   the tabs that describe that position. */
function showPosition() {
  renderBoard();
  updateEval();
  if (S.tab === "line" || S.tab === "eng") renderRail();
}
/** Step the board to `ply` plies into the line, without taking anything back. */
export function reviewAt(ply) {
  if (ply >= S.path.length) {
    resumeLive();
    return;
  }
  enterReview(ply);
  showPosition();
  reviewCoach();
}
export function stepBack() {
  const cur = reviewing() ? S.review : S.path.length;
  if (cur <= 0) return;
  reviewAt(cur - 1);
}
export function stepForward() {
  reviewAt(S.review + 1);
}
export function resumeLive() {
  exitReview();
  S.sel = -1;
  S.legal = [];
  showPosition();
  if (S.game) {
    gameCoach();
    return;
  }
  if (S.mode === "board") {
    boardCoach();
    return;
  }
  if (S.mode === "explore") {
    exploreCoach();
    return;
  }
  if (S.mode === "play") {
    const mine = S.pos.turn === (S.playSide === "white" ? E.WHITE : E.BLACK);
    setCoach(
      mine ? "Your move" : "Engine to move",
      S.path.length ? "Back at the game after <b>" + esc(S.path[S.path.length - 1].san) + "</b>." : "",
      null,
      null,
      "",
      null,
      "",
    );
    return;
  }
  if (!S.lesson) return;
  if (S.finished) {
    setCoach("End of the line", "You are back at the final position.", "ok", null, "", null, phaseLabel());
    return;
  }
  if (S.phase === "side") {
    if (S.drillStep < S.drillSeq.length) promptDrill();
    return;
  }
  if (studentToMove()) {
    promptStudent();
    return;
  }
  // mid-sequence: the lesson is about to play the opponent's move, and the
  // panel must not be left saying we are looking back when we are not
  setCoach(
    S.path.length ? moveLabel(S.path.length - 1) + " " + S.path[S.path.length - 1].san : "Back at the position",
    "Back at the live position.",
    null,
    null,
    "",
    null,
    phaseLabel(),
  );
}
/* Forward: step on through a review, or play the next lesson/book move. */
function forward() {
  if (reviewing()) {
    stepForward();
    return;
  }
  if (S.mode === "course") {
    if (S.phase === "side") {
      const sn = S.drillSeq[S.drillStep],
        mm = sn ? S.pos.moveFromSan(sn) : null;
      if (mm) drillCorrect(mm, sn, true);
      return;
    }
    if (!studentToMove() || S.finished) return;
    const w = lessonMoves()[S.path.length];
    if (w) playStudentMove(S.pos.moveFromSan(w), w, true);
    return;
  }
  if (S.mode === "board") return; // nothing plays by itself on the Board
  if (S.node && S.node.order.length) {
    const m = S.pos.moveFromSan(S.node.order[0]);
    if (m) {
      doMove(m);
      exploreCoach();
    }
  }
}
const TABS = { tCourse: "course", tLine: "line", tIdeas: "ideas", tEng: "eng", tGames: "games" };
export function initControls() {
  document.getElementById("mCourse").onclick = function () {
    setMode("course");
  };
  document.getElementById("mExplore").onclick = function () {
    setMode("explore");
  };
  document.getElementById("mPlay").onclick = function () {
    setMode("play");
  };
  document.getElementById("mBoard").onclick = function () {
    setMode("board");
  };
  // the Board's own buttons live in the coach panel and the rail
  document.addEventListener("kibitz:board-reset", () => {
    loadLine([]);
    S.orient = "white";
    showPosition();
    boardCoach();
  });
  document.addEventListener("kibitz:rerender", () => renderRail());
  Object.keys(TABS).forEach(function (id) {
    document.getElementById(id).onclick = function () {
      S.tab = TABS[id];
      renderRail();
    };
  });
  document.getElementById("bShow").onclick = showMove;
  document.getElementById("bPrev").onclick = stepBack;
  document.getElementById("bNext").onclick = forward;
  document.getElementById("bFlip").onclick = function () {
    S.orient = S.orient === "white" ? "black" : "white";
    renderBoard();
  };
  document.getElementById("bRestart").onclick = function () {
    if (S.lesson) startLesson(S.op.id, S.lesson.id, S.phase);
  };
  // the tab strip follows the ARIA tabs pattern: arrows move between tabs
  document.querySelector('[role="tablist"]').addEventListener("keydown", (e) => {
    const ids = Object.keys(TABS);
    const i = ids.indexOf(e.target.id);
    if (i < 0) return;
    let j = -1;
    if (e.key === "ArrowRight") j = (i + 1) % ids.length;
    else if (e.key === "ArrowLeft") j = (i + ids.length - 1) % ids.length;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = ids.length - 1;
    if (j < 0) return;
    e.preventDefault();
    e.stopPropagation();
    S.tab = TABS[ids[j]];
    renderRail();
    document.getElementById(ids[j]).focus();
  });
  document.addEventListener("keydown", function (e) {
    const t = e.target;
    if (t.tagName === "SELECT" || t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowLeft") {
      document.getElementById("bPrev").click();
      e.preventDefault();
    } else if (e.key === "ArrowRight") {
      document.getElementById("bNext").click();
      e.preventDefault();
    } else if (e.key === "f" || e.key === "F") document.getElementById("bFlip").click();
  });
}
