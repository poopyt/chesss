/* Surprise mistakes. Once you have learned to punish a mistake, a later test
   of a lesson that passes its position sometimes has the opponent play it
   instead of the book move. Nothing says so: noticing it is the point, as
   it is over the board. The test resumes from the book position afterwards
   and its score is not touched; the drill's own progress is. */
import { drillProg, judgeMove, learned, mainLine, plyInLesson, recordDrill } from "../course/drills.js";
import { prog } from "../course/progress.js";
import { S } from "../state.js";
import { esc, moveLabel } from "../util.js";
import { doMove, loadLine, renderBoard, updateEval } from "./board.js";
import { phaseLabel, setCoach } from "./coach.js";
import { cancelDiagnosis, diagnose } from "./diagnosis.js";
import { lessonDrills } from "./drills.js";
import { lessonMoves, step } from "./lesson.js";
import { renderRail } from "./rail.js";
import { persist } from "./session.js";

/** The chance that a test which can have a surprise gets one. */
export const SURPRISE_CHANCE = 0.3;
const ACCEPT_COST = 60;

/**
 * Decides, as a test starts, whether it will have a surprise and which.
 * Only from a lesson's second test on, and only with punish drills already
 * learned whose position the lesson reaches on the opponent's move. The one
 * most in need of practice is picked.
 */
export function rollSurprise(op, line, rnd = Math.random) {
  if (prog(line.id).last == null) return null; // never in a lesson's first test
  const n = lessonMoves().length;
  const options = lessonDrills(op, line)
    .filter((d) => d.type === "punish")
    .map((d) => ({ d, ply: plyInLesson(d, line), p: drillProg(S.drillProgress, d.id) }))
    .filter((x) => x.ply >= 0 && x.ply < n && learned(x.p) && x.ply % 2 === (op.side === "black" ? 0 : 1));
  if (!options.length || rnd() >= SURPRISE_CHANCE) return null;
  options.sort((a, b) => a.p.streak - b.p.streak || a.p.due - b.p.due);
  return { d: options[0].d, ply: options[0].ply, state: "pending" };
}

/** At the opponent's move: is this where the surprise comes? */
export function surpriseDue() {
  const s = S.surprise;
  return !!s && s.state === "pending" && S.path.length === s.ply;
}

/** The opponent plays the mistake, and the board waits for you. */
export function playSurprise() {
  const s = S.surprise;
  const m = S.pos.moveFromSan(s.d.bad);
  if (!m) {
    s.state = "done";
    step();
    return;
  }
  doMove(m);
  s.state = "live";
  s.clean = true;
  setCoach(
    "Your move",
    "Your opponent played <b>" + esc(s.d.bad) + "</b>.",
    null,
    null,
    '<button class="mini" id="aSurpriseShow">I don’t know</button>',
    null,
    phaseLabel(),
  );
  const b = document.getElementById("aSurpriseShow");
  if (b) b.onclick = () => finish(false, null);
}

export function surpriseLive() {
  return !!S.surprise && S.surprise.state === "live";
}
/** A surprise is on the board: being answered, checked, or explained. */
export function surpriseActive() {
  return !!S.surprise && ["live", "checking", "over"].includes(S.surprise.state);
}

/** Your answer to the surprise. */
export function surpriseMove(m, san) {
  const s = S.surprise;
  if (judgeMove(s.d, [], san)) {
    finish(true, { m, san });
    return;
  }
  const before = S.pos.clone();
  s.state = "checking";
  setCoach("Checking " + san + "…", "", null, null, "", null, phaseLabel());
  diagnose(before, m, san, (verdict) => {
    s.state = "live";
    finish(!verdict.mate && verdict.cost <= ACCEPT_COST, { m, san });
  });
}

function finish(spotted, played) {
  const s = S.surprise;
  const d = s.d;
  s.state = "over";
  cancelDiagnosis();
  S.drillProgress[d.id] = recordDrill(drillProg(S.drillProgress, d.id), spotted);
  persist();
  const answer = mainLine(d.tree)[0];
  let txt;
  if (spotted) {
    doMove(played.m);
    txt =
      "<b>" +
      esc(d.bad) +
      "</b> was a mistake — " +
      esc(d.name) +
      " — and <b>" +
      esc(played.san) +
      "</b> punishes it. " +
      esc(d.why);
  } else {
    const m = S.pos.moveFromSan(answer);
    if (m) {
      S.arrow = { from: m.from, to: m.to };
      renderBoard();
    }
    txt =
      "<b>" +
      esc(d.bad) +
      "</b> was a mistake — " +
      esc(d.name) +
      ". <b>" +
      esc(moveLabel(S.path.length) + answer) +
      "</b> wins" +
      (played ? "; <b>" + esc(played.san) + "</b> lets it go" : "") +
      ". " +
      esc(d.why);
  }
  setCoach(
    spotted ? "Spotted it!" : "A chance missed",
    txt,
    spotted ? "ok" : "err",
    "Your opponent left the book here. The test goes on from the book move; this does not change its score.",
    '<button class="mini go" id="aSurpriseBack">Back to the lesson</button>',
    null,
    phaseLabel(),
  );
  const b = document.getElementById("aSurpriseBack");
  if (b) b.onclick = backToLesson;
}

function backToLesson() {
  const s = S.surprise;
  s.state = "done";
  S.gen++;
  loadLine(lessonMoves().slice(0, s.ply));
  renderBoard();
  renderRail();
  updateEval();
  step();
}
