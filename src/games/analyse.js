/* ---------- one game ---------- */
import * as E from "../engine/index.js";
import { fenKey } from "../course/repertoire.js";
import { EcoDB } from "./eco.js";
import { gKey, gNorm, gResolve, gUci } from "./moves.js";
import { Rep } from "./repertoire.js";
import { G_MAXPLY } from "./state.js";
export function gAnalyse(g) {
  if (g._a) return g._a;
  const side = g.c === "w" ? "white" : "black",
    mine = g.c === "w" ? E.WHITE : E.BLACK;
  const t = g.m ? g.m.split(" ") : [];
  const pos = new E.Position();
  let node = Rep[side];
  let inRep = true;
  const a = { eco: null, lesson: null, group: null, op: null, full: false, dev: null, node: node, plies: 0 };
  for (let i = 0; i < t.length && i < G_MAXPLY; i++) {
    const m = gResolve(pos, t[i]);
    if (!m) break;
    const u = gUci(m);
    if (inRep) {
      const kid = node.kids[u];
      if (kid) {
        node = kid;
        if (kid.lessons.length === 1)
          a.lesson = kid.lessons[0]; // only one lesson goes this way
        else if (kid.ends.length) a.lesson = kid.ends[0]; // or a whole lesson was played
        if (kid.groups.length) a.group = kid.groups[kid.groups.length - 1];
      } else {
        inRep = false;
        // each side's first move picks the opening (the gaps list covers a
        // different one), and past the end of a lesson there is nothing to leave
        if (i >= 2 && node.order.length) {
          a.dev = {
            node: node,
            ply: i,
            me: pos.turn === mine,
            san: gNorm(t[i]),
            uci: u,
            fen: pos.fen(),
            path: t.slice(0, i).map(gNorm),
            trap: gTrap(node, pos, u),
          };
        }
      }
    }
    pos.make(m);
    a.plies = i + 1;
    const e = EcoDB.byKey[gKey(pos)];
    if (e) a.eco = e;
  }
  a.node = node;
  a.full = inRep && node.depth > 0 && node.order.length === 0;
  a.op = a.lesson ? a.lesson.op : a.group ? a.group.op : node.depth >= 2 && node.ops.length === 1 ? node.ops[0] : null;
  g._a = a;
  return a;
}
/* A drilled mistake, if that is what was just played here. */
export function gTrap(node, pos, uci) {
  const fk = fenKey(pos);
  let hit = null;
  node.ops.forEach(function (op) {
    (op._traps[fk] || []).forEach(function (t) {
      if (hit) return;
      const m = gResolve(pos, t.bad);
      if (m && gUci(m) === uci) hit = { op: op, t: t };
    });
  });
  return hit;
}
