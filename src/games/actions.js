/* Acting on what the Games tab found: open a lesson or a drill, put a
   position from your games on the board, or step through a whole game. */
import * as E from "../engine/index.js";
import { uciToMove } from "../analyzer.js";
import { BOOK } from "../course/repertoire.js";
import { prog } from "../course/progress.js";
import { S } from "../state.js";
import { esc, moveLabel } from "../util.js";
import { boardPos, enterReview, loadLine, renderBoard, reviewing, updateEval } from "../ui/board.js";
import { setCoach, setPrev } from "../ui/coach.js";
import { setModeButtons } from "../ui/controls.js";
import { cancelDiagnosis } from "../ui/diagnosis.js";
import { startDrills } from "../ui/drills.js";
import { courseDrills } from "../course/drills.js";
import { userMove } from "../ui/interaction.js";
import { focusBoard, startLesson } from "../ui/lesson.js";
import { renderRail } from "../ui/rail.js";
import { devLesson, trapDrill } from "./aggregate.js";
import { positionKey } from "./moves.js";
import { bookMoves } from "./repertoire.js";
import { describeMark } from "./review.js";
import { G, PAGE } from "./state.js";

const RESULT = { 1: "won", 0.5: "drew", 0: "lost" };

export function gameDate(g) {
  if (!g.t) return "";
  const d = new Date(g.t * 1000);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: sameYear ? undefined : "numeric" });
}
export const isUrl = (s) => /^https:\/\/(www\.)?chess\.com\//.test(s || "");

export function openLesson(opId, lineId, phase) {
  const op = BOOK.find((o) => o.id === opId);
  if (!op || !op._byId[lineId]) return;
  if (!phase) phase = prog(lineId).learn ? "test" : "learn";
  S.tab = "course";
  startLesson(opId, lineId, phase);
}
/** One drill, on its own. */
export function openDrill(id) {
  const d = courseDrills().find((x) => x.id === id);
  if (d) startDrills([d], { origin: "game", op: d.op });
}

/** The games list, narrowed to some games: { fam, c, label } or { ids, label }. */
export function showGames(list) {
  G.list = list;
  G.view = "games";
  G.shown = PAGE;
  S.tab = "games";
  renderRail();
}

/** Stop whatever the board was doing and take it over in Explore. */
function takeBoard(op) {
  S.gen++;
  if (S.timer) {
    clearTimeout(S.timer);
    S.timer = null;
  }
  S.busy = false;
  cancelDiagnosis();
  S.game = null;
  S.op = op;
  S.mode = "explore";
  setModeButtons();
  setPrev("");
}

const arrowOf = (m) => (m ? { from: m.from, to: m.to } : null);

/** A course departure from your games, on the board, with what to do about it. */
export function showDeviation(d) {
  const op = d.lesson ? d.lesson.op : d.node.ops[0];
  if (!op) return;
  takeBoard(op);
  loadLine(d.path);
  S.orient = d.side === "w" ? "white" : "black";
  const played = S.pos.moveFromSan(d.san);
  const book = bookMoves(d.node);
  if (d.me) {
    S.arrowBad = arrowOf(played);
    S.arrow = arrowOf(book.length ? S.pos.moveFromSan(book[0]) : null);
  } else S.arrow = arrowOf(played);
  S.tab = "line";
  renderBoard();
  renderRail();
  updateEval();
  focusBoard();

  const who = d.me ? "you" : "your opponents";
  let txt =
    "In <b>" +
    d.n +
    "</b> of your games " +
    who +
    " played <b>" +
    esc(d.san) +
    "</b> here" +
    (d.me ? " (red)" : "") +
    ". ";
  txt += "The course plays <b>" + esc(book.join(" or ")) + "</b>" + (d.me ? " (teal)" : "") + ". ";
  const acts = [];
  if (d.me) {
    const cost = G.eng[d.ek];
    if (cost != null)
      txt +=
        cost < 40
          ? "The engine finds your move fine, just not the course's. "
          : "The engine says it costs about " + (cost / 100).toFixed(1) + " pawns. ";
    if (d.lesson)
      acts.push('<button class="mini go" id="aGPractise">Practise ' + esc(d.lesson.line.name) + "</button>");
  } else if (d.trap) {
    const t = d.trap.t;
    txt += "That is <b>" + esc(t.name) + "</b>, a mistake the course drills. ";
    if (d.replied) txt += "You punished it " + d.punished + " of " + d.replied + " times. ";
    const drill = trapDrill(d);
    if (drill) acts.push('<button class="mini go" id="aGDrill">Drill the punishment</button>');
  }
  acts.push('<button class="mini" id="aGPlay">Play ' + esc(d.san) + "</button>");
  acts.push('<button class="mini" id="aGList">Show these games (' + d.n + ")</button>");
  setCoach(
    (d.me ? "You played " : "Your opponents played ") + moveLabel(d.ply) + d.san,
    txt + "Make any move to explore from here; the engine checks moves the course does not have.",
    d.me ? "err" : null,
    null,
    acts.join(" "),
    null,
    "",
  );
  const on = (id, f) => {
    const b = document.getElementById(id);
    if (b) b.onclick = f;
  };
  on("aGPractise", () => openLesson(d.lesson.op.id, d.lesson.line.id));
  on("aGDrill", () => {
    const drill = trapDrill(d);
    if (drill) openDrill(drill.id);
  });
  on("aGPlay", () => {
    const m = S.pos.moveFromSan(d.san);
    if (m) userMove(m);
  });
  on("aGList", () => showGames({ ids: d.games, label: moveLabel(d.ply) + d.san }));
}

/** An opening to add to the course, on the board: the move the course has
    nothing for, and what the games went on to. */
export function showGap(t) {
  takeBoard(t.node.ops[0] || null);
  loadLine(t.path);
  S.orient = t.side === "w" ? "white" : "black";
  const played = S.pos.moveFromSan(t.san);
  const book = bookMoves(t.node);
  if (t.me) {
    S.arrowBad = arrowOf(played);
    S.arrow = arrowOf(book.length ? S.pos.moveFromSan(book[0]) : null);
  } else S.arrow = arrowOf(played);
  S.tab = "line";
  renderBoard();
  renderRail();
  updateEval();
  focusBoard();

  const label = moveLabel(t.ply) + t.san;
  let txt = "In <b>" + t.n + "</b> of your games ";
  if (t.me)
    txt +=
      "you played <b>" +
      esc(label) +
      "</b> (red). The course starts with <b>" +
      esc(book.map((m) => moveLabel(t.ply) + m).join(" or ")) +
      "</b> (teal) and has no lessons after yours. Add it to the course, or learn the course's move. ";
  else
    txt += "your opponent played <b>" + esc(label) + "</b> and no lesson answers it: an opening to add to the course. ";
  txt += "You scored " + Math.round((100 * t.pts) / t.n) + "%. ";
  if (t.varList.length)
    txt +=
      "Most often they went into " +
      t.varList
        .slice(0, 3)
        .map((v) => "<b>" + esc(v.name) + "</b>" + (t.n > 1 ? " (" + v.n + ")" : ""))
        .join(", ") +
      ". ";
  const acts = [
    '<button class="mini" id="aGPlay">Play ' + esc(t.san) + "</button>",
    '<button class="mini" id="aGList">Show these games (' + t.n + ")</button>",
  ];
  setCoach(
    (t.name ? t.name + " · " : "Not in the course · ") + label,
    txt + "Make any move to explore from here; the engine checks moves the course does not have.",
    null,
    null,
    acts.join(" "),
    null,
    "",
  );
  const on = (id, f) => {
    const b = document.getElementById(id);
    if (b) b.onclick = f;
  };
  on("aGPlay", () => {
    const m = S.pos.moveFromSan(t.san);
    if (m) userMove(m);
  });
  on("aGList", () => showGames({ ids: t.games, label: (t.name ? t.name + ", " : "") + label }));
}

/* ---------- a whole game on the board ---------- */

/**
 * Steps through one of your games in Explore. The board starts where the
 * game is most worth a look: the first move the engine faulted, else where
 * it left the course. Back and Forward move through it; any move made on
 * the board branches off and leaves the game.
 */
export function openGame(g, ply, repeat) {
  const a = g._a;
  if (!a) return;
  takeBoard(a.op || (a.node && a.node.ops[0]) || null);
  loadLine(g.m ? g.m.split(" ") : []);
  S.orient = g.c === "w" ? "white" : "black";
  const marks = new Map();
  for (const mk of g.rv ? g.rv.m : []) {
    const d = describeMark(g, mk);
    if (!d) continue;
    const best = mk[3] ? uciToMove(new E.Position(d.fen), mk[3]) : null;
    marks.set(d.ply, { ...d, bestMove: d.best ? arrowOf(best) : null });
  }
  const first = marks.size ? Math.min(...marks.keys()) : null;
  S.game = { g, a, marks, first, repeat: repeat || null };
  const start = ply != null ? ply : first != null ? first : a.dev ? a.dev.ply : (a.exit ?? 0);
  if (start < S.path.length) enterReview(start);
  S.tab = "line";
  renderRail();
  updateEval();
  gameCoach();
  focusBoard();
}

/** A mistake the engine found in several games: the first of them, at that move. */
export function showMistake(m) {
  const g = G.games.find((x) => x.id === m.games[0]);
  if (g) openGame(g, m.ply, m);
}

/** The coach while a game is on the board: what happened at this move. */
export function gameCoach() {
  const v = S.game;
  if (!v) return;
  const { g, a } = v;
  const k = reviewing() ? S.review : S.path.length; // plies on the board
  const next = S.path[k] || null;
  const last = k > 0 ? S.path[k - 1] : null;
  const mark = next ? v.marks.get(k) : null;
  S.arrow = null;
  S.arrowBad = null;
  const leftHere = a.dev && a.dev.ply === k && a.dev.me;
  if (next) {
    if (mark && mark.bestMove) {
      // the move played in red, the engine's choice in teal
      S.arrowBad = arrowOf(next.move);
      S.arrow = mark.bestMove;
    } else if (leftHere) {
      // the move played in red, the course's move in teal
      const course = bookMoves(a.dev.node);
      S.arrowBad = arrowOf(next.move);
      S.arrow = arrowOf(course.length ? boardPos().moveFromSan(course[0]) : null);
    } else S.arrow = arrowOf(next.move);
  }
  renderBoard();

  const parts = [];
  const named = G.ctx && G.ctx.eco.byKey[positionKey(boardPos())];
  if (named) parts.push("Book: <b>" + esc(named.name) + "</b>.");
  if (next) {
    const mine = (k % 2 === 0) === (g.c === "w");
    let s = (mine ? "You" : "Your opponent") + " played <b>" + moveLabel(k) + esc(next.san) + "</b>";
    if (a.dev && a.dev.ply === k) {
      if (a.dev.me)
        s += " (red), leaving the course, which plays <b>" + esc(bookMoves(a.dev.node).join(" or ")) + "</b>";
      else if (a.dev.trap) s += ": <b>" + esc(a.dev.trap.t.name) + "</b>, a mistake the course drills";
      else s += ", leaving the course";
    }
    if (mark) {
      s += ". The engine calls it a <b>" + mark.kind + "</b>, losing " + mark.pct + "% of the winning chances";
      if (mark.best) s += "; it prefers <b>" + esc(mark.best) + "</b> (teal)";
      if (v.repeat && v.repeat.ply === k && v.repeat.n > 1) s += ". You played this in " + v.repeat.n + " games";
    }
    parts.push(s + ".");
  } else {
    const kept = a.plies < (g.n || 0) ? " (the first " + a.plies + " of " + g.n + " plies are kept)" : "";
    parts.push("End of the moves" + kept + ". You " + RESULT[g.r] + (g.end ? " (" + esc(g.end) + ")" : "") + ".");
  }
  const acts = [];
  if (v.first != null && v.first !== k) acts.push('<button class="mini" id="aGFirst">First mistake</button>');
  if (a.dev && a.dev.ply !== k) acts.push('<button class="mini" id="aGDev">Where it left the course</button>');
  // the lesson the game reached, or the first one through where it left
  const lesson = a.lesson || (a.dev ? devLesson({ lc: {}, node: a.dev.node }) : null);
  if (lesson) acts.push('<button class="mini go" id="aGLesson">Practise ' + esc(lesson.line.name) + "</button>");
  if (isUrl(g.id))
    acts.push('<a class="mini" href="' + esc(g.id) + '" target="_blank" rel="noopener">Open on chess.com</a>');
  acts.push('<button class="mini" id="aGBack">Back to your games</button>');
  setCoach(
    "Your game · " + (last ? moveLabel(k - 1) + last.san : "start"),
    parts.join(" "),
    mark ? "err" : null,
    "vs " + (g.on || "?") + (g.or ? " (" + g.or + ")" : "") + " · " + gameDate(g) + " · " + g.tc,
    acts.join(" "),
    null,
    "",
  );
  const jump = (ply) => {
    if (ply >= S.path.length) return;
    enterReview(ply);
    renderRail();
    updateEval();
    gameCoach();
  };
  const on = (id, f) => {
    const b = document.getElementById(id);
    if (b) b.onclick = f;
  };
  on("aGFirst", () => jump(v.first));
  on("aGDev", () => jump(a.dev.ply));
  on("aGLesson", () => openLesson(lesson.op.id, lesson.line.id));
  on("aGBack", () => showGames(G.list));
}
