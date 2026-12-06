/* The board: what is on screen, drawing it, the eval bar, and making moves. */
import * as E from "../engine/index.js";
import { Analyzer, fmtCp, whiteCp } from "../analyzer.js";
import { boardEl } from "../dom.js";
import { S } from "../state.js";
import { cancelDiagnosis } from "./diagnosis.js";
import { pieceSvg } from "./pieces.js";
import { renderRail } from "./rail.js";

/* The position on the screen, which is the live one unless the moves so far
   are being stepped through. Nothing about the lesson changes while looking
   back, so returning to the live position is always possible. */
export function boardPos() {
  return S.review < 0 ? S.pos : S.reviewPos;
}
export function reviewing() {
  return S.review >= 0;
}
export function enterReview(ply) {
  if (ply < 0 || ply >= S.path.length) {
    exitReview();
    return;
  }
  const p = new E.Position();
  for (let i = 0; i < ply; i++) p.make(S.path[i].move);
  S.review = ply;
  S.reviewPos = p;
  S.sel = -1;
  S.legal = [];
  S.hint = 0;
  S.arrow = null;
  S.arrowBad = null;
  S.badSq = -1;
}
export function exitReview() {
  S.review = -1;
  S.reviewPos = null;
}

/* ============================================================
   Board
   ============================================================ */
export function renderBoard() {
  const order = [];
  let r;
  let f;
  const P = boardPos();
  for (r = 0; r < 8; r++) for (f = 0; f < 8; f++) order.push(r * 16 + f);
  if (S.orient === "black") order.reverse();
  const chk = P.inCheck() ? P.kings[P.turn] : -1;
  let html = "";
  // while stepping back, the highlight follows the move that produced the
  // position on screen rather than the last move of the live line
  const last = reviewing() ? (S.review > 0 ? S.path[S.review - 1].move : null) : S.last;
  for (let i = 0; i < order.length; i++) {
    const sq = order[i],
      pc = P.board[sq],
      file = sq & 15,
      rank = sq >> 4;
    let cls = "sq " + ((file + rank) % 2 === 1 ? "d" : "l");
    if (last && (sq === last.from || sq === last.to)) cls += " last";
    if (sq === S.sel) cls += " sel";
    if (sq === chk) cls += " chk";
    if (S.hint && sq === S.hintFrom) cls += " hintf";
    if (S.hint > 1 && sq === S.hintTo) cls += " hintt";
    if (S.badSq === sq) cls += " bad";
    let inner = "";
    if (S.legal.indexOf(sq) >= 0) inner += pc ? '<span class="ring"></span>' : '<span class="dot"></span>';
    if (pc) inner += pieceSvg(E.type(pc), E.colorOf(pc) === E.WHITE);
    if (S.orient === "white" ? rank === 7 : rank === 0) inner += '<span class="co f">' + "abcdefgh"[file] + "</span>";
    if (S.orient === "white" ? file === 0 : file === 7) inner += '<span class="co r">' + (8 - rank) + "</span>";
    html += '<div class="' + cls + '" data-sq="' + sq + '">' + inner + "</div>";
  }
  html += arrowSvg();
  boardEl.innerHTML = html;
  const b = document.querySelector(".bar"),
    h = boardEl.getBoundingClientRect().height;
  if (b && h > 40) b.style.height = Math.round(h) + "px";
}
const ARROW_COLOUR = { good: "#5EA8A1", bad: "#CB6B6B" };
function arrow(a, colour) {
  const cx = (sq) => (S.orient === "white" ? sq & 15 : 7 - (sq & 15)) + 0.5;
  const cy = (sq) => (S.orient === "white" ? sq >> 4 : 7 - (sq >> 4)) + 0.5;
  const x1 = cx(a.from);
  const y1 = cy(a.from);
  const x2 = cx(a.to);
  const y2 = cy(a.to);
  const L = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / L;
  const uy = (y2 - y1) / L;
  const head = 0.36;
  const w = 0.18;
  const ex = x2 - ux * head;
  const ey = y2 - uy * head;
  const px = -uy;
  const py = ux;
  return (
    `<line x1="${x1 + ux * 0.3}" y1="${y1 + uy * 0.3}" x2="${ex}" y2="${ey}" stroke="${colour}" ` +
    `stroke-width="0.155" stroke-linecap="round" opacity="0.92"/>` +
    `<polygon points="${x2},${y2} ${ex + px * w},${ey + py * w} ${ex - px * w},${ey - py * w}" ` +
    `fill="${colour}" opacity="0.92"/>`
  );
}
/* S.arrow is the move to look at (teal); S.arrowBad, when set, the move that
   was played instead (rose). */
export function arrowSvg() {
  if (!S.arrow && !S.arrowBad) return "";
  return (
    '<svg class="arrows" viewBox="0 0 8 8" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    (S.arrowBad ? arrow(S.arrowBad, ARROW_COLOUR.bad) : "") +
    (S.arrow ? arrow(S.arrow, ARROW_COLOUR.good) : "") +
    "</svg>"
  );
}
export function initBoard() {
  window.addEventListener("resize", renderBoard);
}
export let evalReq = 0;
export let evalJob = null;
export function updateEval() {
  const P = boardPos(),
    fen = P.fen(),
    turn = P.turn,
    my = ++evalReq; // the bar follows what is on screen
  Analyzer.cancel(evalJob); // the bar only ever shows the position on the board
  evalJob = Analyzer.go(
    fen,
    { depth: Analyzer.isSF() ? 12 : 3, movetime: Analyzer.isSF() ? 250 : null },
    function (res) {
      if (my !== evalReq) return;
      const cp = whiteCp(res, turn);
      S.lastEval = cp;
      const pct =
        Math.abs(cp) >= 90000 ? (cp > 0 ? 98 : 2) : Math.max(3, Math.min(97, 100 / (1 + Math.pow(10, -cp / 420))));
      const f = document.getElementById("evalFill");
      if (f) f.style.height = pct + "%";
      const n = document.getElementById("evalNum");
      if (n) n.textContent = fmtCp(cp).replace("+0.00", "0.00");
    },
  );
}

/* ============================================================
   Moving
   ============================================================ */
export function doMove(m) {
  const san = S.pos.san(m);
  S.pos.make(m);
  S.path.push({ san: san, move: m });
  if (S.node && S.node.kids[san]) S.node = S.node.kids[san];
  else S.node = null;
  S.last = { from: m.from, to: m.to };
  S.sel = -1;
  S.legal = [];
  S.hint = 0;
  S.badSq = -1;
  S.arrow = null;
  S.arrowBad = null;
  renderBoard();
  renderRail();
  updateEval();
  return san;
}
/**
 * Sets the live position to `sans` played from the start, without drawing
 * anything: the caller renders once at the end. Follows the current
 * opening's book tree as far as the moves go. Stops at an illegal move and
 * returns how many moves were played.
 */
export function loadLine(sans) {
  exitReview();
  S.pos = new E.Position();
  S.path = [];
  S.node = S.op ? S.op._tree : null;
  S.last = null;
  for (const t of sans) {
    const m = S.pos.moveFromSan(t);
    if (!m) break;
    const san = S.pos.san(m);
    S.pos.make(m);
    S.path.push({ san, move: m });
    S.node = S.node && S.node.kids[san] ? S.node.kids[san] : null;
    S.last = { from: m.from, to: m.to };
  }
  S.sel = -1;
  S.legal = [];
  S.hint = 0;
  S.badSq = -1;
  S.arrow = null;
  S.arrowBad = null;
  return S.path.length;
}
/** Marks a move on the board (arrow and squares) without playing it. */
export function revealMove(san) {
  const m = S.pos.moveFromSan(san);
  if (!m) return null;
  S.arrow = { from: m.from, to: m.to };
  S.hint = 2;
  S.hintFrom = m.from;
  S.hintTo = m.to;
  renderBoard();
  return m;
}
export function resetTo(n) {
  cancelDiagnosis();
  exitReview();
  loadLine(S.path.slice(0, n).map((t) => t.san));
  renderBoard();
  renderRail();
  updateEval();
  S.sel = -1;
  S.legal = [];
  S.hint = 0;
  S.badSq = -1;
}
