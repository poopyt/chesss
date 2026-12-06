/* ============================================================
   Drill sessions. Two kinds of drill:
     punish  your opponent has just made a mistake that hands you a
             big advantage, but only if you find the right moves
     avoid   a natural move here walks into a trap: find a safe one
   The first time a drill comes up it is shown (watch), then you find
   it yourself (find). Moves in the drill's tree carry on along it;
   moves Stockfish verified as winning too are accepted; anything
   else is judged by the engine. A drill passes only if it was found
   first time, without hints.
   ============================================================ */
import * as E from "../engine/index.js";
import { fmtCp } from "../analyzer.js";
import {
  courseDrills,
  drillProg,
  drillQueue,
  drillsForLesson,
  judgeMove,
  learned,
  mainLine,
  nodeAt,
  pickReply,
  recordDrill,
} from "../course/drills.js";
import { boardEl } from "../dom.js";
import { S } from "../state.js";
import { esc, moveLabel } from "../util.js";
import { doMove, exitReview, loadLine, renderBoard, updateEval } from "./board.js";
import { setCoach, setPrev } from "./coach.js";
import { setModeButtons } from "./controls.js";
import { cancelDiagnosis, diagnose } from "./diagnosis.js";
import { focusBoard, nextLesson, startLesson } from "./lesson.js";
import { engineMove } from "./play.js";
import { renderRail } from "./rail.js";
import { persist } from "./session.js";

const bare = (san) => String(san).replace(/[+#!?]+$/, "");
const ACCEPT_COST = 60; // a move the engine finds this close to the best is as good
const WATCH_MS = 1100;
const REPLY_MS = 650;

/* ---------- which drills ---------- */

/** The verified drills of a lesson, deepest first. */
export function lessonDrills(op, line) {
  return op && line ? drillsForLesson(op, line) : [];
}
/** Every drill of a lesson has been passed at its last try. */
export function lessonDrillsDone(op, line) {
  return lessonDrills(op, line).every((d) => learned(drillProg(S.drillProgress, d.id)));
}
/** A lesson's drills that want doing: never passed, failed, or due. */
export function lessonDrillsTodo(op, line) {
  return drillQueue(lessonDrills(op, line), S.drillProgress)
    .filter((x) => x.why !== "later")
    .map((x) => x.d);
}
/** Drills to practise for an opening (or every opening), failed and due first. */
export function practiceList(op, limit = 10) {
  const all = courseDrills().filter((d) => !op || d.op === op);
  return drillQueue(all, S.drillProgress).slice(0, limit);
}
/** Drills that are failed or due, across the course, for the review queue. */
export function dueDrills() {
  return drillQueue(courseDrills(), S.drillProgress).filter((x) => x.why === "failed" || x.why === "due");
}

/* ---------- a session ---------- */

const sideToMoveAt = (pre) => (pre.length % 2 === 0 ? "white" : "black");
/** The colour the student plays in a drill. */
export function studentSide(d) {
  const mover = sideToMoveAt(d.pre);
  if (d.type === "avoid") return mover;
  return mover === "white" ? "black" : "white";
}

/**
 * Starts a session of drills.
 * opts: { origin: "lesson" | "practice" | "review" | "game", lesson, op, title }
 */
export function startDrills(list, opts = {}) {
  S.gen++;
  if (S.timer) {
    clearTimeout(S.timer);
    S.timer = null;
  }
  S.busy = false;
  cancelDiagnosis();
  exitReview();
  S.game = null;
  S.mode = "course";
  S.phase = "side";
  S.finished = false;
  if (opts.lesson) S.lesson = opts.lesson;
  else if (opts.origin !== "lesson") S.lesson = null;
  if (opts.op) S.op = opts.op;
  else if (list[0] && list[0].op) S.op = list[0].op;
  S.drill = { list, idx: 0, origin: opts.origin || "practice", title: opts.title || "", results: [] };
  if (S.tab !== "course" && S.tab !== "line") S.tab = "line";
  setModeButtons();
  if (!list.length) {
    setCoach("No drills here", "There is nothing to drill in this line yet.", null, null, "", null, "");
    renderRail();
    return;
  }
  beginDrill();
}

function current() {
  return S.drill && S.drill.d;
}

function beginDrill(forceFind) {
  const s = S.drill;
  if (s.idx >= s.list.length) {
    finishSession();
    return;
  }
  S.gen++;
  cancelDiagnosis();
  const d = s.list[s.idx];
  const p = drillProg(S.drillProgress, d.id);
  Object.assign(s, {
    d,
    path: [],
    node: d.tree,
    clean: true,
    shown: false,
    awaiting: false,
    over: false,
    alt: null,
    mode: forceFind || p.n > 0 ? "find" : "watch",
  });
  S.student = studentSide(d);
  S.orient = S.student;
  S.finished = false;
  loadLine(d.pre);
  setPrev("");
  renderBoard();
  updateEval();
  renderRail();
  focusBoard();
  const title = drillTitle(d);
  if (d.type === "punish") {
    setCoach(title, "Your opponent is about to go wrong…", null, null, "", null, drillPhase());
    later(900, () => {
      playSan(d.bad);
      setPrev("<b>" + moveLabel(S.path.length - 1) + " " + esc(d.bad) + "</b>");
      if (s.mode === "watch") watch();
      else promptFind();
    });
  } else if (s.mode === "watch") {
    setCoach(
      title,
      "Here the natural <b>" + esc(d.bad) + "</b> walks into a trap. Watch what happens…",
      "err",
      null,
      "",
      null,
      drillPhase(),
    );
    later(1200, () => {
      playSan(d.bad);
      watch();
    });
  } else promptFind();
}

function drillTitle(d) {
  const s = S.drill;
  const n = s.list.length > 1 ? " · " + (s.idx + 1) + " of " + s.list.length : "";
  return (d.type === "punish" ? "Punish it" : "Avoid the trap") + n;
}

/** The phase shown in the coach's corner. */
export function drillPhase() {
  const s = S.drill;
  if (!s || !s.d) return "";
  return "DRILL · " + (s.idx + 1) + "/" + s.list.length;
}

function later(ms, f) {
  const g = S.gen;
  S.timer = setTimeout(() => {
    if (g === S.gen) f();
  }, ms);
}

function playSan(san) {
  const m = S.pos.moveFromSan(san);
  if (m) doMove(m);
  return m;
}

/* ---------- watch ---------- */

function watch() {
  const s = S.drill;
  const d = s.d;
  const line = mainLine(d.tree);
  let i = 0;
  const tick = () => {
    if (i >= line.length) {
      const what = d.type === "punish" ? "That is the punishment." : "That is the trap.";
      const next = d.type === "punish" ? "Now find it yourself." : "Now find a safe move instead.";
      setCoach(
        what,
        esc(d.why) + "<br><br>" + next,
        d.type === "punish" ? "ok" : "err",
        null,
        '<button class="mini go" id="aDrillFind">' +
          (d.type === "punish" ? "Now find it" : "Find a safe move") +
          '</button> <button class="mini" id="aDrillSkip">Skip</button>',
        null,
        drillPhase(),
      );
      on("aDrillFind", () => beginDrill(true));
      on("aDrillSkip", nextDrill);
      return;
    }
    const san = line[i];
    playSan(san);
    const note = d.notes[i];
    setPrev("<b>" + moveLabel(S.path.length - 1) + " " + esc(san) + "</b>" + (note ? esc(note) : ""));
    setCoach(drillTitle(d), "Watch…", null, null, "", null, drillPhase());
    i++;
    later(WATCH_MS, tick);
  };
  later(WATCH_MS, tick);
}

/* ---------- find ---------- */

function promptFind() {
  const s = S.drill;
  const d = s.d;
  s.awaiting = true;
  S.hint = 0;
  S.arrow = null;
  renderBoard();
  let txt;
  if (d.type === "avoid") txt = "One natural move here walks into a trap. Find a safe one.";
  else if (!s.path.length)
    txt = "Your opponent has just played <b>" + esc(d.bad) + "</b>. How do you take advantage of it?";
  else txt = "They answered <b>" + esc(s.path[s.path.length - 1]) + "</b>. Keep going.";
  setCoach(
    drillTitle(d),
    txt,
    null,
    null,
    '<button class="mini" id="aDrillHint">Hint</button> <button class="mini" id="aDrillShow">Show me</button>',
    null,
    drillPhase(),
  );
  on("aDrillHint", hint);
  on("aDrillShow", drillShowMe);
}

/** The move the drill wants now: the main line's next move, or for an
    avoid drill the recommended safe move. */
function wanted() {
  const s = S.drill;
  if (s.d.type === "avoid") return s.d.best || (s.d.ev.safe && s.d.ev.safe[0]) || null;
  return s.node.kids.length ? s.node.kids[0].san : null;
}

function hint() {
  const s = S.drill;
  const san = wanted();
  const m = san && S.pos.moveFromSan(san);
  if (!m || !s.awaiting) return;
  s.clean = false;
  S.arrow = null;
  S.hint = 1;
  S.hintFrom = m.from;
  S.hintTo = m.to;
  renderBoard();
  setCoach(
    "Hint",
    "The piece to move is highlighted — now find the square.",
    null,
    null,
    '<button class="mini" id="aDrillShow">Show me the move</button>',
    null,
    drillPhase(),
  );
  on("aDrillShow", drillShowMe);
}

/** "Show me": the move is marked; the student still plays it. */
export function drillShowMe() {
  const s = S.drill;
  if (!s || !s.awaiting) return;
  const san = wanted();
  const m = san && S.pos.moveFromSan(san);
  if (!m) return;
  s.clean = false;
  s.shown = true;
  S.arrow = { from: m.from, to: m.to };
  S.hint = 2;
  S.hintFrom = m.from;
  S.hintTo = m.to;
  renderBoard();
  setCoach(
    "The move is " + san,
    "It is marked on the board. Play it yourself — the move sticks better than the answer.",
    null,
    null,
    '<button class="mini" id="aDrillPlay">Play it for me</button>',
    null,
    drillPhase(),
  );
  on("aDrillPlay", drillForward);
}

/** Forward during a drill: the wanted move is played for you (a miss). */
export function drillForward() {
  const s = S.drill;
  if (!s || !s.awaiting) return;
  const san = wanted();
  const m = san && S.pos.moveFromSan(san);
  if (!m) return;
  s.clean = false;
  s.shown = true;
  drillUserMove(m, S.pos.san(m));
}

/** May the student move? */
export function drillCanMove() {
  return !!(S.drill && S.drill.awaiting);
}

/** A move made on the board during a drill. */
export function drillUserMove(m, san) {
  const s = S.drill;
  if (!s || !s.awaiting) return;
  s.awaiting = false;
  if (S.timer) {
    clearTimeout(S.timer);
    S.timer = null;
  }
  const d = s.d;
  if (d.type === "avoid") {
    avoidMove(m, san);
    return;
  }
  const verdict = judgeMove(d, s.path, san);
  if (verdict === "line") {
    doMove(m);
    s.path.push(san);
    s.node = nodeAt(d.tree, s.path);
    if (!s.node.kids.length) {
      done();
      return;
    }
    setCoach(s.shown ? "Shown: " + san : "Correct — " + san, "", s.shown ? null : "ok", null, "", null, drillPhase());
    s.shown = false;
    later(REPLY_MS, () => {
      const reply = pickReply(s.node);
      playSan(reply.san);
      s.path.push(reply.san);
      s.node = reply;
      if (!reply.kids.length) done();
      else promptFind();
    });
    return;
  }
  if (verdict === "also") {
    doMove(m);
    s.alt = san;
    done();
    return;
  }
  engineJudge(m, san, () => {
    doMove(m);
    s.alt = san;
    done();
  });
}

function avoidMove(m, san) {
  const s = S.drill;
  const d = s.d;
  if (bare(san) === bare(d.bad)) {
    // walked into it: show the refutation, then it counts as a miss
    s.clean = false;
    doMove(m);
    setCoach("That is the trap", "Watch what follows…", "err", null, "", null, drillPhase());
    const line = mainLine(d.tree);
    let i = 0;
    const tick = () => {
      if (i >= line.length) {
        done({ trapped: true });
        return;
      }
      playSan(line[i++]);
      later(WATCH_MS, tick);
    };
    later(WATCH_MS, tick);
    return;
  }
  const safe = (d.ev.safe || []).concat(d.best ? [d.best] : []);
  if (safe.some((x) => bare(x) === bare(san))) {
    doMove(m);
    done();
    return;
  }
  engineJudge(m, san, () => {
    doMove(m);
    s.alt = san;
    done();
  });
}

/** A move outside the drill: the engine decides whether it is as good. */
function engineJudge(m, san, accept) {
  const s = S.drill;
  const before = S.pos.clone();
  setCoach("Checking " + san + "…", "Asking the engine whether that works too.", null, null, "", null, drillPhase());
  diagnose(before, m, san, (verdict) => {
    if (!verdict.mate && verdict.cost <= ACCEPT_COST) {
      accept();
      return;
    }
    s.clean = false;
    S.badSq = m.to;
    boardEl.classList.add("shake");
    setTimeout(() => {
      boardEl.classList.remove("shake");
      S.badSq = -1;
      renderBoard();
    }, 420);
    renderBoard();
    const what =
      s.d.type === "punish"
        ? "<b>" + esc(san) + "</b> lets them off the hook."
        : "<b>" + esc(san) + "</b> gives ground: there are safer moves.";
    setCoach(
      "Not quite",
      what + (verdict.reasons.length ? " " + verdict.reasons[0] : ""),
      "err",
      verdict.costLabel,
      '<button class="mini go" id="aDrillRetry">Try again</button> <button class="mini" id="aDrillShow">Show me</button>',
      null,
      drillPhase(),
    );
    on("aDrillRetry", promptFind);
    on("aDrillShow", () => {
      promptFind();
      drillShowMe();
    });
  });
}

/* ---------- the end of a drill ---------- */

function fmtEval(cp) {
  if (cp >= 19000) return "a forced mate";
  if (cp <= -19000) return "getting mated";
  return fmtCp(cp);
}

function done(opts = {}) {
  const s = S.drill;
  const d = s.d;
  s.over = true;
  s.awaiting = false;
  S.finished = true;
  const passed = s.clean && !opts.trapped;
  S.drillProgress[d.id] = recordDrill(drillProg(S.drillProgress, d.id), passed);
  persist();
  s.results.push({ id: d.id, passed });
  const parts = [esc(d.why)];
  if (s.alt) {
    const line = mainLine(d.tree);
    const taught = d.type === "punish" ? line[s.path.length] : d.best;
    parts.push(
      "You played <b>" +
        esc(s.alt) +
        "</b>, which works as well" +
        (taught ? "; the move taught here is <b>" + esc(taught) + "</b>." : "."),
    );
  }
  if (d.type === "punish" && d.ev && d.ev.book != null)
    parts.push(
      "Stockfish: " +
        fmtEval(d.ev.book) +
        " before the mistake, " +
        fmtEval(d.ev.end) +
        " at the end of the line, from your side.",
    );
  if (d.type === "avoid" && d.ev && !opts.trapped)
    parts.push("The trap would have cost " + ((d.ev.book - d.ev.after) / 100).toFixed(1) + " pawns.");
  if (d.caveat) parts.push('<span class="drill-caveat">' + esc(d.caveat) + "</span>");
  const more = s.idx + 1 < s.list.length;
  const title =
    d.type === "punish"
      ? passed
        ? "Punished"
        : "Done — with help"
      : opts.trapped
        ? "Caught in the trap"
        : passed
          ? "Trap avoided"
          : "Safe — with help";
  const sub =
    d.type === "punish" && d.best
      ? "They should have played " + d.best + (d.bestWhy ? ": " + d.bestWhy : ".")
      : d.type === "avoid" && d.best
        ? "The safe move is " + d.best + "."
        : null;
  setCoach(
    title,
    parts.join(" "),
    passed ? "ok" : "err",
    sub,
    '<button class="mini go" id="aDrillNext">' +
      (more ? "Next drill" : "Finish") +
      '</button> <button class="mini" id="aDrillAgain">Try it again</button>' +
      (d.type === "punish" && !opts.trapped
        ? ' <button class="mini" id="aDrillPlayOut">Play it out vs the engine</button>'
        : ""),
    null,
    drillPhase(),
  );
  on("aDrillNext", nextDrill);
  on("aDrillAgain", () => beginDrill(true));
  on("aDrillPlayOut", playItOut);
  renderRail();
}

function nextDrill() {
  S.drill.idx++;
  beginDrill();
}

function finishSession() {
  const s = S.drill;
  const right = s.results.filter((r) => r.passed).length;
  const lesson = s.origin === "lesson" ? S.lesson : null;
  const nxt = lesson ? nextLesson() : null;
  S.finished = true;
  setCoach(
    "Drills done",
    right +
      " of " +
      s.results.length +
      " right first time." +
      (right < s.results.length ? " The ones you missed come back sooner." : "") +
      (lesson ? " That completes <b>" + esc(lesson.name) + "</b>." : ""),
    right === s.results.length ? "ok" : null,
    null,
    (nxt ? '<button class="mini go" id="aDrillNextLesson">Next: ' + esc(nxt.name) + "</button> " : "") +
      '<button class="mini" id="aDrillRepeat">Run them again</button>',
    null,
    "",
  );
  on("aDrillNextLesson", () => startLesson(S.op.id, nxt.id, "learn"));
  on("aDrillRepeat", () => startDrills(s.list, { origin: s.origin, lesson, op: S.op }));
  renderRail();
}

/** Converting the advantage: the engine takes the other side from here. */
function playItOut() {
  S.gen++;
  S.mode = "play";
  S.phase = "learn";
  S.drill = null;
  S.playSide = S.student;
  S.orient = S.student;
  setModeButtons();
  S.tab = "line";
  renderRail();
  renderBoard();
  setCoach(
    "Play it out",
    "You are " + S.playSide + ". Convert the advantage against the engine.",
    "ok",
    null,
    "",
    null,
    "",
  );
  const mine = S.pos.turn === (S.playSide === "white" ? E.WHITE : E.BLACK);
  if (!mine) engineMove();
}

/** Back at the live position after stepping back. */
export function drillResume() {
  const s = S.drill;
  if (!s || !s.d) return;
  if (s.over) {
    setCoach("End of the drill", "You are back at the final position.", "ok", null, "", null, drillPhase());
    return;
  }
  if (s.awaiting || (s.mode === "find" && !S.timer)) promptFind();
}

/* ---------- the Line tab ---------- */

export function drillPanel() {
  const s = S.drill;
  if (!s || !s.d) return "";
  const d = s.d;
  let h = '<div class="h">' + esc(d.name) + "</div>";
  h += '<p class="xnote">' + (d.type === "punish" ? "Their mistake: " : "The trap: ") + "<b>" + esc(d.bad) + "</b></p>";
  if (s.mode === "find" && !s.over) return h + '<div class="empty">The answer is hidden until the drill is done.</div>';
  const line = mainLine(d.tree);
  h += '<div class="score">' + line.map((m) => '<span class="mv2">' + esc(m) + "</span>").join(" ") + "</div>";
  const alts = [];
  (function walk(n, path) {
    n.kids.forEach((k, i) => {
      if (i > 0) alts.push(path.concat(k.san).join(" "));
      walk(k, path.concat(k.san));
    });
  })(d.tree, []);
  if (alts.length)
    h += '<div class="h">Other lines</div>' + alts.map((a) => '<p class="xnote">' + esc(a) + "</p>").join("");
  if (d.best && d.type === "punish")
    h += '<p class="xnote">Instead of ' + esc(d.bad) + ": <b>" + esc(d.best) + "</b></p>";
  return h;
}

function on(id, f) {
  const b = document.getElementById(id);
  if (b) b.onclick = f;
}

export { current as currentDrill };
