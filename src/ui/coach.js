/* ============================================================
   Coach
   ============================================================ */
import { S } from "../state.js";
import { lessonMoves, noteAt } from "./lesson.js";
import { esc, escMoves, moveLabel } from "../util.js";
export function setCoach(lbl, txt, kind, sub, acts, why, phase) {
  const c = document.getElementById("coach");
  c.className = "coach" + (kind ? " " + kind : "");
  document.getElementById("coachLbl").innerHTML = escMoves(lbl); // set in capitals: keep moves in their own case
  document.getElementById("coachPhase").textContent = phase || "";
  document.getElementById("coachTxt").innerHTML = txt;
  const s = c.querySelector(".sub");
  if (s) s.remove();
  if (sub) {
    const d = document.createElement("div");
    d.className = "sub";
    d.textContent = sub;
    c.insertBefore(d, document.getElementById("coachActs"));
  }
  document.getElementById("coachActs").innerHTML = acts || "";
  document.getElementById("whyBox").innerHTML = why || "";
}
export let prevAt = 0;
export let prevQueued = null;
export function setPrev(html) {
  const e = document.getElementById("coachPrev");
  if (prevQueued) {
    clearTimeout(prevQueued);
    prevQueued = null;
  }
  if (!e) return;
  e.innerHTML = html || "";
  e.style.display = html ? "block" : "none";
  prevAt = Date.now();
}
export const PREV_MIN_MS = 1200;
export function pushPrev(i) {
  // an annotated move supersedes the strip; a quiet move leaves the last
  // explanation on screen, so nothing is lost to a fast click. An annotation
  // also cannot be replaced before it has been readable for PREV_MIN_MS.
  if (!(i >= 0 && i < S.path.length && noteAt(i))) return;
  const html = prevFor(i),
    waitFor = PREV_MIN_MS - (Date.now() - prevAt),
    g = S.gen;
  if (prevQueued) {
    clearTimeout(prevQueued);
    prevQueued = null;
  }
  if (waitFor <= 0) {
    setPrev(html);
    return;
  }
  prevQueued = setTimeout(function () {
    prevQueued = null;
    if (g === S.gen) setPrev(html);
  }, waitFor);
}
export function prevFor(i) {
  if (i < 0 || i >= S.path.length) return "";
  const note = noteAt(i);
  return "<b>" + moveLabel(i) + " " + esc(S.path[i].san) + "</b>" + (note ? esc(note) : "");
}
export function phaseLabel() {
  if (S.mode !== "course" || !S.lesson) return "";
  if (S.phase === "side") return "SIDELINE \u00b7 " + (S.drillIdx + 1) + "/" + S.drills.length;
  return (
    (S.phase === "learn" ? "LEARN" : "TEST") +
    " \u00b7 " +
    (S.path.length < lessonMoves().length ? "move " + (Math.floor(S.path.length / 2) + 1) : "end")
  );
}
