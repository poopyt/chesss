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
  for (let i = 0; i < ply; i++) {
    const m = p.moveFromSan(S.path[i].san);
    if (!m) break;
    p.make(m);
  }
  S.review = ply;
  S.reviewPos = p;
  S.sel = -1;
  S.legal = [];
  S.hint = 0;
  S.arrow = null;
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
export function arrowSvg() {
  if (!S.arrow) return "";
  const f = S.arrow.from,
    t = S.arrow.to;
  function cx(sq) {
    const fl = sq & 15;
    return (S.orient === "white" ? fl : 7 - fl) + 0.5;
  }
  function cy(sq) {
    const r = sq >> 4;
    return (S.orient === "white" ? r : 7 - r) + 0.5;
  }
  const x1 = cx(f),
    y1 = cy(f),
    x2 = cx(t),
    y2 = cy(t);
  const dx = x2 - x1,
    dy = y2 - y1,
    L = Math.sqrt(dx * dx + dy * dy) || 1,
    ux = dx / L,
    uy = dy / L;
  const head = 0.36,
    w = 0.18;
  const sx = x1 + ux * 0.3,
    sy = y1 + uy * 0.3,
    ex = x2 - ux * head,
    ey = y2 - uy * head;
  const px = -uy,
    py = ux;
  return (
    '<svg class="arrows" viewBox="0 0 8 8" xmlns="http://www.w3.org/2000/svg">' +
    '<line x1="' +
    sx +
    '" y1="' +
    sy +
    '" x2="' +
    ex +
    '" y2="' +
    ey +
    '" stroke="#5EA8A1" stroke-width="0.155" stroke-linecap="round" opacity="0.92"/>' +
    '<polygon points="' +
    x2 +
    "," +
    y2 +
    " " +
    (ex + px * w) +
    "," +
    (ey + py * w) +
    " " +
    (ex - px * w) +
    "," +
    (ey - py * w) +
    '" fill="#5EA8A1" opacity="0.92"/></svg>'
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
  renderBoard();
  renderRail();
  updateEval();
  return san;
}
export function resetTo(n) {
  cancelDiagnosis();
  exitReview();
  const keep = S.path.slice(0, n);
  S.pos = new E.Position();
  S.node = S.op ? S.op._tree : null;
  S.path = [];
  S.last = null;
  keep.forEach(function (t) {
    const m = S.pos.moveFromSan(t.san);
    if (m) doMove(m);
  });
  S.sel = -1;
  S.legal = [];
  S.hint = 0;
  S.badSq = -1;
}
