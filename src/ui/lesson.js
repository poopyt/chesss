import * as E from "../engine/index.js";
import { prog, scheduleNext } from "../course/progress.js";
import { BOOK, fenKey, groupKey, lessonList, newGroupNote } from "../course/repertoire.js";
import { boardEl, pane } from "../dom.js";
import { S } from "../state.js";
import { doMove, exitReview, renderBoard, updateEval } from "./board.js";
import { phaseLabel, pushPrev, setCoach, setPrev } from "./coach.js";
import { setModeButtons } from "./controls.js";
import { cancelDiagnosis, diagnose, showRefutation, whyHtml } from "./diagnosis.js";
import { lessonDrills, lessonDrillsTodo, startDrills } from "./drills.js";
import { playSurprise, rollSurprise, surpriseDue } from "./surprise.js";
import { engineMove } from "./play.js";
import { renderRail } from "./rail.js";
import { persist } from "./session.js";
import { hideTip } from "./tooltip.js";
import { esc, moveLabel } from "../util.js";

export function lessonMoves() {
  return S.lesson ? S.lesson.moves.trim().split(/\s+/) : [];
}

export function studentToMove() {
  return S.pos.turn === (S.student === "white" ? E.WHITE : E.BLACK);
}

export function noteAt(i) {
  return S.lesson && S.lesson.notes ? S.lesson.notes[i] : null;
}

/* ============================================================
   Course flow: main line first, then one variation at a time,
   each taught (learn) and then examined (test).
   ============================================================ */
export function startOpening(opId) {
  let op = null;
  BOOK.forEach(function (o) {
    if (o.id === opId) op = o;
  });
  if (!op) return;
  S.op = op;
  S.student = op.side === "black" ? "black" : "white";
  const list = lessonList(op);
  let pick = list[0];
  let ph = "learn";
  for (let i = 0; i < list.length; i++) {
    const p = prog(list[i].id);
    if (!p.learn) {
      pick = list[i];
      ph = "learn";
      break;
    }
    if (p.test < 80) {
      pick = list[i];
      ph = "test";
      break;
    }
    if (i === list.length - 1) {
      pick = list[i];
      ph = "test";
    }
  }
  startLesson(op.id, pick.id, ph);
}
export function startLesson(opId, lineId, phase) {
  let op = null;
  BOOK.forEach(function (o) {
    if (o.id === opId) op = o;
  });
  if (!op) return;
  S.game = null;
  S.gen++;
  if (S.timer) {
    clearTimeout(S.timer);
    S.timer = null;
  }
  S.busy = false;
  cancelDiagnosis();
  exitReview();
  S.op = op;
  S.lesson = op._byId[lineId];
  S.phase = phase || "learn";
  // a lesson that starts is shown, even in a group folded away earlier
  if (S.lesson && S.lesson._group) delete S.groupOpen[groupKey(op, S.lesson._group)];
  S.student = op.side === "black" ? "black" : "white";
  S.orient = S.student;
  S.pos = new E.Position();
  S.path = [];
  S.node = op._tree;
  S.sel = -1;
  S.legal = [];
  S.last = null;
  S.hint = 0;
  S.badSq = -1;
  S.right = 0;
  S.wrong = 0;
  S.mistakes = [];
  S.finished = false;
  S.missPly = -1;
  S.missCount = 0;
  S.drill = null;
  S.surprise = null;
  S.mode = "course";
  setModeButtons();
  setPrev("");
  if (S.tab === "course" || S.tab === "line") {
    /*keep*/
  } else S.tab = "course";
  renderBoard();
  updateEval();
  renderRail();
  revealLesson();
  hideTip();
  persist();
  focusBoard();
  if (S.phase === "test") S.surprise = rollSurprise(op, S.lesson);
  if (S.phase === "side") {
    // the lesson's drills: the ones wanting work, or all of them again
    const todo = lessonDrillsTodo(op, S.lesson);
    startDrills(todo.length ? todo : lessonDrills(op, S.lesson), { origin: "lesson", lesson: S.lesson, op });
    return;
  }
  step();
}
/* Keep the lesson that just started in sight in the rail's own scroll box:
   folding the group you left can shrink the list above it. On a phone the
   pane does not scroll, and focusBoard() looks after the page. */
export function revealLesson() {
  if (S.tab !== "course") return;
  const row = pane.querySelector('.lesson[aria-current="true"]');
  if (!row || pane.scrollHeight <= pane.clientHeight) return;
  const pr = pane.getBoundingClientRect(),
    rr = row.getBoundingClientRect();
  if (rr.top < pr.top || rr.bottom > pr.bottom) pane.scrollTop += rr.top - pr.top - Math.round(pr.height / 3);
}
/* On a phone the lesson list sits a screenful below the board, so starting a
   lesson from it used to look as if nothing had happened. Bring the board back
   into view whenever it is off screen; on a wide layout this does nothing. */
export function focusBoard() {
  try {
    if (window.matchMedia && window.matchMedia("(min-width:961px)").matches) return;
    const r = boardEl.getBoundingClientRect();
    if (r.top >= 0 && r.top < window.innerHeight * 0.5) return;
    const y = window.scrollY + r.top - 10;
    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  } catch {
    // scrolling is a nicety; an old browser without smooth scroll options is fine
  }
}

/* advance the position: play opponent moves automatically, prompt on ours */
export function step() {
  if (S.mode !== "course" || !S.lesson) return;
  const mv = lessonMoves();
  if (S.path.length >= mv.length) {
    finishLesson();
    return;
  }
  if (studentToMove()) {
    promptStudent();
    return;
  }
  // opponent move
  S.busy = true;
  const g = S.gen;
  S.timer = setTimeout(
    function () {
      if (g !== S.gen) return;
      if (surpriseDue()) {
        S.busy = false;
        playSurprise();
        return;
      }
      const san = mv[S.path.length];
      if (!san) {
        S.busy = false;
        finishLesson();
        return;
      }
      const m = S.pos.moveFromSan(san);
      if (!m) {
        S.busy = false;
        return;
      }
      doMove(m);
      S.busy = false;
      const note = noteAt(S.path.length - 1);
      if (S.phase === "learn") {
        // the annotation goes in the persistent strip so the next prompt cannot wipe it
        pushPrev(S.path.length - 1);
        setCoach("Opponent plays " + san, "", null, null, "", null, phaseLabel());
        const g2 = S.gen;
        S.timer = setTimeout(
          function () {
            if (g2 === S.gen) step();
          },
          note ? 900 : 500,
        );
      } else {
        setCoach("Opponent plays " + san, "", null, null, "", null, phaseLabel());
        const g3 = S.gen;
        S.timer = setTimeout(function () {
          if (g3 === S.gen) step();
        }, 450);
      }
    },
    S.path.length === 0 ? 250 : 500,
  );
}
export function promptStudent() {
  cancelDiagnosis(); // "Try again" puts the question back: no late verdict on top of it
  const mv = lessonMoves(),
    want = mv[S.path.length],
    note = noteAt(S.path.length);
  if (!want) {
    finishLesson();
    return;
  }
  if (S.phase === "learn") {
    setCoach(
      "Your move: " + want,
      note ? esc(note) : "Play <b>" + esc(want) + "</b> to continue the line.",
      null,
      null,
      '<button class="mini go" id="aShow">Play it for me</button>',
      null,
      phaseLabel(),
    );
    const a = document.getElementById("aShow");
    if (a)
      a.onclick = function () {
        playStudentMove(S.pos.moveFromSan(want), want, true);
      };
  } else {
    setCoach(
      "Your move",
      "What does the line play here? " +
        (S.right + S.wrong
          ? '<span style="color:var(--ink3)">' + S.right + "/" + (S.right + S.wrong) + " so far</span>"
          : ""),
      null,
      null,
      '<button class="mini" id="aHint">Hint</button>',
      null,
      phaseLabel(),
    );
    const h = document.getElementById("aHint");
    if (h) h.onclick = doHint;
  }
}
export function playStudentMove(m, san, shown) {
  if (!m) return;
  const ply = S.path.length,
    helped = shown || S.hint > 0; // doMove clears the hint
  doMove(m);
  if (S.phase === "learn") {
    const note = noteAt(S.path.length - 1);
    pushPrev(S.path.length - 1);
    setCoach(
      (shown ? "Shown: " : "Good \u2014 ") + san,
      note ? "" : "Correct.",
      shown ? null : "ok",
      null,
      "",
      null,
      phaseLabel(),
    );
    const g = S.gen;
    S.timer = setTimeout(
      function () {
        if (g === S.gen) step();
      },
      note ? 1100 : 700,
    );
  } else {
    // A test scores every move once: remembered first time, or missed. A move
    // that was shown or hinted was not remembered, and one already missed
    // (wrongMove counted it) does not score again when it is finally played.
    if (S.missPly !== ply) {
      if (helped) {
        S.wrong++;
        S.mistakes.push({ ply: ply, played: null, want: san });
      } else S.right++;
    }
    setCoach(
      helped ? "Shown: " + san : "Correct \u2014 " + san,
      helped ? "Counted as a miss, so this line comes back for review sooner." : "",
      helped ? null : "ok",
      null,
      "",
      null,
      phaseLabel(),
    );
    const g2 = S.gen;
    S.timer = setTimeout(
      function () {
        if (g2 === S.gen) step();
      },
      helped ? 1100 : 450,
    );
  }
}
export function wrongMove(m, san) {
  const mv = lessonMoves(),
    want = mv[S.path.length];
  if (!want) {
    finishLesson();
    return;
  }
  const before = S.pos.clone(),
    ply = S.path.length;
  S.badSq = m.to;
  boardEl.classList.add("shake");
  setTimeout(function () {
    boardEl.classList.remove("shake");
    S.badSq = -1;
    renderBoard();
  }, 420);
  renderBoard();
  // count a ply wrong once, however many tries it takes
  if (S.missPly !== ply) {
    S.missPly = ply;
    S.missCount = 0;
  }
  S.missCount++;
  if (S.phase === "test" && S.missCount === 1) {
    S.wrong++;
    S.mistakes.push({ ply: ply, played: san, want: want });
  }
  // a test that hands over the answer on the first miss is not a test: give the
  // move away only once the student has had a second go at it
  const reveal = S.phase !== "test" || S.missCount >= 2;
  let trap = null;
  (S.op._traps[fenKey(before)] || []).forEach(function (t) {
    if (t.bad === san) trap = t;
  });
  setCoach(
    "Not this line",
    "Checking <b>" + esc(san) + "</b> with the engine\u2026",
    "err",
    null,
    "",
    null,
    phaseLabel(),
  );
  diagnose(before, m, san, function (d) {
    const acts =
      '<button class="mini go" id="aRetry">Try again</button>' +
      (reveal ? "" : ' <button class="mini" id="aMissHint">Hint</button>') +
      (trap ? ' <button class="mini" id="aTrap">Show the refutation</button>' : "");
    setCoach(
      "Not this line",
      reveal
        ? "<b>" +
            esc(san) +
            "</b> is not the move here. The line plays <b>" +
            esc(want) +
            "</b>" +
            (noteAt(ply) ? ": " + esc(noteAt(ply)) : ".")
        : "<b>" +
            esc(san) +
            "</b> is not the move here. Have another look \u2014 the answer comes after your next try.",
      "err",
      d.costLabel,
      acts,
      whyHtml(d, trap),
      phaseLabel(),
    );
    const r = document.getElementById("aRetry");
    if (r)
      r.onclick = function () {
        promptStudent();
      };
    const h = document.getElementById("aMissHint");
    if (h) h.onclick = doHint;
    const t = document.getElementById("aTrap");
    if (t && trap)
      t.onclick = function () {
        showRefutation(trap, san);
      };
  });
}
/* An opening is only useful if you can play the position it produces, so a
   finished lesson can hand straight over to the engine from the final
   position — still playing your own colour. */
export function playOnFromHere() {
  const side = S.student;
  S.game = null;
  S.gen++;
  if (S.timer) {
    clearTimeout(S.timer);
    S.timer = null;
  }
  S.busy = false;
  cancelDiagnosis();
  exitReview();
  S.mode = "play";
  setModeButtons();
  setPrev("");
  S.finished = false;
  S.orient = side;
  S.playSide = side;
  S.sel = -1;
  S.legal = [];
  S.hint = 0;
  S.arrow = null;
  S.tab = "line";
  renderRail();
  renderBoard();
  updateEval();
  focusBoard();
  const mine = S.pos.turn === (side === "white" ? E.WHITE : E.BLACK);
  setCoach(
    mine ? "Your move" : "Engine to move",
    "Playing on from the end of <b>" +
      esc(S.lesson ? S.lesson.name : "the line") +
      "</b>. " +
      "You are " +
      side +
      "; set the engine's strength at the top right.",
    "ok",
    null,
    "",
    null,
    "",
  );
  if (!mine) engineMove();
}
export function finishLesson() {
  if (S.finished) return; // step() and promptStudent() can both reach here; score it once
  S.finished = true;
  const id = S.lesson.id,
    p = prog(id);
  if (S.phase === "learn") {
    p.learn = true;
    S.progress[id] = p;
    persist();
    setCoach(
      "Lesson complete",
      "You have walked through <b>" + esc(S.lesson.name) + "</b> with help. " + "Now try it from memory.",
      "ok",
      null,
      '<button class="mini go" id="aTest">Test me on this line</button> <button class="mini" id="aAgain">Walk it again</button> <button class="mini" id="aPlayOn">Play on vs engine</button>',
      null,
      phaseLabel(),
    );
    document.getElementById("aTest").onclick = function () {
      startLesson(S.op.id, id, "test");
    };
    document.getElementById("aAgain").onclick = function () {
      startLesson(S.op.id, id, "learn");
    };
    document.getElementById("aPlayOn").onclick = playOnFromHere;
  } else {
    const total = S.right + S.wrong,
      pct = total ? Math.round((100 * S.right) / total) : 100;
    p.test = Math.max(p.test, pct);
    p.last = pct; // the score that drives review
    p.miss = S.mistakes.slice(-6).map(function (x) {
      return { ply: x.ply, want: x.want, played: x.played };
    });
    scheduleNext(p, pct >= 80);
    S.progress[id] = p;
    persist();
    const pass = pct >= 80;
    const nxt = nextLesson();
    let acts =
      '<button class="mini" id="aAgain2">Test again</button> <button class="mini" id="aPlayOn2">Play on vs engine</button>';
    if (!pass) acts = '<button class="mini go" id="aRelearn">Walk it again with help</button> ' + acts;
    const sl = lessonDrillsTodo(S.op, S.lesson);
    if (pass && sl.length)
      acts = '<button class="mini go" id="aSide">Drill the traps in this line (' + sl.length + ")</button> " + acts;
    else if (pass && nxt) acts = '<button class="mini go" id="aNext">Next: ' + esc(nxt.name) + "</button> " + acts;
    setCoach(
      pass ? "Passed \u2014 " + pct + "%" : "Not yet \u2014 " + pct + "%",
      pass
        ? "You reproduced <b>" +
            esc(S.lesson.name) +
            "</b> from memory." +
            (nxt
              ? " " + (newGroupNote(nxt) || "Ready for the next variation.")
              : " That was the last variation in this opening.")
        : "You missed " +
            S.wrong +
            " move" +
            (S.wrong === 1 ? "" : "s") +
            ": " +
            S.mistakes
              .map(function (x) {
                return moveLabel(x.ply) + " " + x.want + (x.played ? " (you played " + x.played + ")" : " (shown)");
              })
              .join(", ") +
            ".",
      pass ? "ok" : "err",
      null,
      acts,
      null,
      phaseLabel(),
    );
    let a;
    if ((a = document.getElementById("aNext")))
      a.onclick = function () {
        startLesson(S.op.id, nxt.id, "learn");
      };
    if ((a = document.getElementById("aSide")))
      a.onclick = function () {
        startLesson(S.op.id, id, "side");
      };
    if ((a = document.getElementById("aAgain2")))
      a.onclick = function () {
        startLesson(S.op.id, id, "test");
      };
    if ((a = document.getElementById("aRelearn")))
      a.onclick = function () {
        startLesson(S.op.id, id, "learn");
      };
    if ((a = document.getElementById("aPlayOn2"))) a.onclick = playOnFromHere;
  }
  renderRail();
}
export function nextLesson() {
  const list = lessonList(S.op),
    i = list.indexOf(S.lesson);
  return i >= 0 && i + 1 < list.length ? list[i + 1] : null;
}
export function doHint() {
  const want = lessonMoves()[S.path.length];
  if (!want) return;
  const m = S.pos.moveFromSan(want);
  if (!m) return;
  S.hint++;
  S.hintFrom = m.from;
  S.hintTo = m.to;
  renderBoard();
  if (S.hint === 1)
    setCoach(
      "Hint",
      "The piece to move is highlighted. A hinted move counts as a miss.",
      null,
      null,
      '<button class="mini" id="aHint2">Show the square too</button>',
      null,
      phaseLabel(),
    );
  else setCoach("Hint", "The move is <b>" + esc(want) + "</b>.", null, null, "", null, phaseLabel());
  const h = document.getElementById("aHint2");
  if (h) h.onclick = doHint;
}
