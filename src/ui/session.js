/* Saving and restoring course progress, and the first coach message. */
import { prog } from "../course/progress.js";
import { BOOK } from "../course/repertoire.js";
import { S } from "../state.js";
import { Store } from "../store.js";
import { setCoach } from "./coach.js";
import { startLesson, startOpening } from "./lesson.js";
import { renderRail } from "./rail.js";
import { esc } from "../util.js";

export function persist() {
  Store.save({
    v: 1,
    progress: S.progress,
    drills: S.drillProgress,
    last: S.op ? { op: S.op.id, lesson: S.lesson ? S.lesson.id : null, phase: S.phase } : null,
  });
}
export function restore() {
  Store.load(function (data) {
    if (!data) {
      offerFirstVisit();
      return;
    }
    if (data.progress && typeof data.progress === "object") S.progress = data.progress;
    if (data.drills && typeof data.drills === "object") S.drillProgress = data.drills;
    S.saved = data.last || null;
    renderRail();
    if (S.saved && S.saved.op && !S.op) offerResume();
    else if (!S.saved) offerFirstVisit();
  });
}
export function offerFirstVisit() {
  if (S.op) return;
  let total = 0;
  BOOK.forEach(function (o) {
    total += o.lines.length;
  });
  const flagship = BOOK[0];
  setCoach(
    "New here?",
    "Kibitz teaches one opening at a time: watch a variation played with explanations, reproduce it from memory, " +
      "then punish the mistakes your opponent is likely to make. " +
      total +
      " variations across " +
      BOOK.length +
      " openings, all checked against Stockfish. " +
      "Play on chess.com? The <b>Games</b> tab reads your games: which lines you meet, where you leave them, and where the engine says your openings go wrong.",
    null,
    null,
    '<button class="mini go" id="aTry">Try ' + esc(flagship.name) + "</button>",
  );
  const b = document.getElementById("aTry");
  if (b)
    b.onclick = function () {
      startOpening(flagship.id);
    };
}
export function offerResume() {
  let op = null;
  BOOK.forEach(function (o) {
    if (o.id === S.saved.op) op = o;
  });
  if (!op) return;
  const ln = S.saved.lesson ? op._byId[S.saved.lesson] : null;
  let done = 0;
  op.lines.forEach(function (l) {
    if (prog(l.id).test >= 80) done++;
  });
  setCoach(
    "Welcome back",
    "You were working through <b>" +
      esc(op.name) +
      "</b>" +
      (ln ? " \u2014 <b>" + esc(ln.name) + "</b> (" + (S.saved.phase || "learn") + ")" : "") +
      ". " +
      done +
      " of " +
      op.lines.length +
      " variations passed.",
    "ok",
    null,
    '<button class="mini go" id="aResume">Resume</button> <button class="mini" id="aFresh">Start something else</button>',
  );
  const r = document.getElementById("aResume");
  if (r)
    r.onclick = function () {
      if (ln) startLesson(op.id, ln.id, S.saved.phase || "learn");
      else startOpening(op.id);
    };
  const f = document.getElementById("aFresh");
  if (f)
    f.onclick = function () {
      S.tab = "course";
      renderRail();
      setCoach("Choose an opening", "Pick one on the right to start.");
    };
}
