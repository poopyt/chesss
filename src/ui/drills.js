/* ---------------- sideline drills ---------------- */
import * as E from "../engine/index.js";
import { prog } from "../course/progress.js";
import { newGroupNote } from "../course/repertoire.js";
import { boardEl } from "../dom.js";
import { S } from "../state.js";
import { doMove, exitReview, renderBoard } from "./board.js";
import { phaseLabel, setCoach, setPrev } from "./coach.js";
import { cancelDiagnosis, diagnose, whyHtml } from "./diagnosis.js";
import { nextLesson, startLesson } from "./lesson.js";
import { renderRail } from "./rail.js";
import { persist } from "./session.js";
import { esc, moveLabel } from "../util.js";
export function beginDrill() {
  cancelDiagnosis();
  exitReview();
  if (!S.drills.length) {
    setCoach(
      "No sidelines here",
      "This variation has no drilled opponent mistakes yet. Try another lesson.",
      null,
      null,
      "",
      null,
      "",
    );
    return;
  }
  if (S.drillIdx >= S.drills.length) {
    finishDrills();
    return;
  }
  const e = S.drills[S.drillIdx];
  S.pos = new E.Position();
  S.path = [];
  S.node = S.op._tree;
  e.pre
    .trim()
    .split(/\s+/)
    .forEach(function (sn) {
      const m = S.pos.moveFromSan(sn);
      if (m) doMove(m);
    });
  S.drillSeq = e.pun.trim().split(/\s+/);
  S.drillStep = 0;
  S.sel = -1;
  S.legal = [];
  S.hint = 0;
  S.badSq = -1;
  S.finished = false;
  S.arrow = null;
  setPrev("");
  renderBoard();
  setCoach(
    "Sideline " + (S.drillIdx + 1) + " of " + S.drills.length,
    "Your opponent is about to go wrong. Watch…",
    null,
    null,
    "",
    null,
    phaseLabel(),
  );
  const g = S.gen;
  S.timer = setTimeout(function () {
    if (g !== S.gen) return;
    const m = S.pos.moveFromSan(e.bad);
    if (m) {
      doMove(m);
      setPrev("<b>" + moveLabel(S.path.length - 1) + " " + esc(e.bad) + "</b>");
    }
    promptDrill();
  }, 900);
}
export function revealMove(san, label) {
  const m = S.pos.moveFromSan(san);
  if (!m) return null;
  S.arrow = { from: m.from, to: m.to };
  S.hint = 2;
  S.hintFrom = m.from;
  S.hintTo = m.to;
  renderBoard();
  return m;
}
export function promptDrill() {
  cancelDiagnosis(); // "Try again" puts the question back: no late verdict on top of it
  const e = S.drills[S.drillIdx];
  setCoach(
    "Punish it",
    "Your opponent has just played <b>" + esc(e.bad) + "</b>. What is the strongest answer?",
    null,
    null,
    '<button class="mini" id="aDrillHint">Hint</button> <button class="mini" id="aDrillSkip">Show me</button>',
    null,
    phaseLabel(),
  );
  const h = document.getElementById("aDrillHint");
  if (h)
    h.onclick = function () {
      const m = S.pos.moveFromSan(S.drillSeq[S.drillStep]);
      if (!m) return;
      S.arrow = null;
      S.hint = 1;
      S.hintFrom = m.from;
      S.hintTo = m.to;
      renderBoard();
      setCoach(
        "Hint",
        "The piece to move is highlighted \u2014 now find the square.",
        null,
        null,
        '<button class="mini" id="aDrillSkip2">Show me the move</button>',
        null,
        phaseLabel(),
      );
      const k2 = document.getElementById("aDrillSkip2");
      if (k2) k2.onclick = showDrillMove;
    };
  const k = document.getElementById("aDrillSkip");
  if (k) k.onclick = showDrillMove;
}
export function showDrillMove() {
  const san = S.drillSeq[S.drillStep];
  if (!revealMove(san)) return;
  setCoach(
    "The move is " + san,
    "It is marked on the board. Play it yourself to continue \u2014 the move sticks better than the answer.",
    null,
    null,
    '<button class="mini" id="aDrillPlay">Play it for me</button>',
    null,
    phaseLabel(),
  );
  const b = document.getElementById("aDrillPlay");
  if (b)
    b.onclick = function () {
      const m = S.pos.moveFromSan(san);
      if (m) drillCorrect(m, san, true);
    };
}
export function drillCorrect(m, san, shown) {
  doMove(m);
  S.drillStep++;
  if (S.drillStep >= S.drillSeq.length) {
    drillDone(shown);
    return;
  }
  setCoach(shown ? "Shown: " + san : "Correct \u2014 " + san, "", shown ? null : "ok", null, "", null, phaseLabel());
  const g = S.gen;
  S.timer = setTimeout(function () {
    if (g !== S.gen) return;
    const r = S.pos.moveFromSan(S.drillSeq[S.drillStep]);
    if (r) {
      doMove(r);
      S.drillStep++;
    }
    if (S.drillStep >= S.drillSeq.length) drillDone(shown);
    else promptDrill();
  }, 700);
}
export function drillDone(shown) {
  const e = S.drills[S.drillIdx];
  const more = S.drillIdx + 1 < S.drills.length;
  setCoach(
    shown ? "Sideline shown" : "Punished",
    esc(e.why),
    shown ? null : "ok",
    e.bestWhy ? "They should have played " + e.best : null,
    (more
      ? '<button class="mini go" id="aDrillNext">Next sideline</button> '
      : '<button class="mini go" id="aDrillNext">Finish</button> ') +
      '<button class="mini" id="aDrillAgain">Try this one again</button>',
    null,
    phaseLabel(),
  );
  const n = document.getElementById("aDrillNext");
  if (n)
    n.onclick = function () {
      S.drillIdx++;
      S.gen++;
      beginDrill();
    };
  const a = document.getElementById("aDrillAgain");
  if (a)
    a.onclick = function () {
      S.gen++;
      beginDrill();
    };
}
export function drillWrong(m, san) {
  const before = S.pos.clone();
  S.drillWrong++;
  S.badSq = m.to;
  boardEl.classList.add("shake");
  setTimeout(function () {
    boardEl.classList.remove("shake");
    S.badSq = -1;
    renderBoard();
  }, 420);
  renderBoard();
  setCoach("Not the punishment", "Checking <b>" + esc(san) + "</b>\u2026", "err", null, "", null, phaseLabel());
  diagnose(before, m, san, function (d) {
    setCoach(
      "Not the punishment",
      "<b>" + esc(san) + "</b> is playable, but there is something stronger here.",
      "err",
      d.costLabel,
      '<button class="mini go" id="aDW">Try again</button> <button class="mini" id="aDS">Show me</button>',
      whyHtml(d, null),
      phaseLabel(),
    );
    const r = document.getElementById("aDW");
    if (r) r.onclick = promptDrill;
    const k = document.getElementById("aDS");
    if (k) k.onclick = showDrillMove;
  });
}
export function finishDrills() {
  S.finished = true;
  const id = S.lesson.id,
    p = prog(id);
  p.side = true;
  S.progress[id] = p;
  persist();
  const nxt = nextLesson();
  setCoach(
    "Sidelines complete",
    "You have punished every drilled mistake in <b>" +
      esc(S.lesson.name) +
      "</b>." +
      (nxt
        ? " That completes this variation." + (newGroupNote(nxt) ? " " + newGroupNote(nxt) : "")
        : " That was the last variation."),
    "ok",
    null,
    (nxt ? '<button class="mini go" id="aNext3">Next: ' + esc(nxt.name) + "</button> " : "") +
      '<button class="mini" id="aAgain3">Run the sidelines again</button>',
    null,
    "",
  );
  const n = document.getElementById("aNext3");
  if (n)
    n.onclick = function () {
      startLesson(S.op.id, nxt.id, "learn");
    };
  const a = document.getElementById("aAgain3");
  if (a)
    a.onclick = function () {
      startLesson(S.op.id, id, "side");
    };
  renderRail();
}
