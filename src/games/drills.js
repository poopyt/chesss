/* Personal drills: the mistakes your opponents made in your own games that
   you did not punish. The engine review finds them (see review.js); each
   becomes a drill from the position after the mistake, with the engine's
   move as the punishment. They are worked out from the reviewed games each
   time, so nothing extra is stored but your progress on them. */
import * as E from "../engine/index.js";
import { uciToMove } from "../analyzer.js";
import { gameDrill } from "../course/drills.js";
import { esc, moveLabel } from "../util.js";
import { resolveSan } from "./moves.js";
import { missedPunishment } from "./review.js";

/** The opponent mistakes you let go in these games, the costliest first:
    [{ g, ply, theirs, back, best }]. */
export function missedPunishments(games) {
  const out = [];
  for (const g of games) {
    if (!g.rv || !g.rv.o) continue;
    for (const o of g.rv.o) {
      if (!missedPunishment(o) || !o[3]) continue;
      out.push({ g, ply: o[0], theirs: o[1], back: o[2], best: o[3] });
    }
  }
  return out.sort((a, b) => b.theirs - a.theirs);
}

/** A missed punishment as a drill, or null if its moves no longer replay. */
export function personalDrill(x) {
  const t = x.g.m.split(" ");
  const pos = new E.Position();
  const pre = [];
  for (let i = 0; i < x.ply; i++) {
    const m = resolveSan(pos, t[i]);
    if (!m) return null;
    pre.push(pos.san(m));
    pos.make(m);
  }
  const bad = resolveSan(pos, t[x.ply]);
  if (!bad) return null;
  const badSan = pos.san(bad);
  pos.make(bad);
  const best = uciToMove(pos, x.best);
  if (!best) return null;
  const bestSan = pos.san(best);
  const played = t[x.ply + 1] || "";
  const g = x.g;
  return gameDrill({
    id: "game:" + g.id + ":" + x.ply,
    name: "Your game against " + (g.on || "?") + ": " + moveLabel(x.ply) + badSan,
    pre: pre.join(" "),
    bad: badSan,
    pun: bestSan,
    why:
      "In your game against " +
      esc(g.on || "?") +
      ", " +
      moveLabel(x.ply) +
      badSan +
      " threw away " +
      x.theirs +
      "% of their winning chances. You played " +
      (played ? moveLabel(x.ply + 1) + played : "something else") +
      " and gave back " +
      x.back +
      "%; the engine's move was " +
      bestSan +
      ".",
    gid: g.id,
    ply: x.ply,
    theirs: x.theirs,
  });
}

/** Every missed punishment in these games, as drills. */
export function personalDrills(games) {
  return missedPunishments(games).map(personalDrill).filter(Boolean);
}
