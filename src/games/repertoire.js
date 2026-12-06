/* ---------- the course as one tree per colour ----------
   Every lesson you play as White goes into one tree, every Black lesson into
   another, so a game is measured against your whole repertoire: 3.Bb5 is not
   "leaving the Italian" when the Ruy López is also in the course. Children
   are keyed by the move itself (UCI), so two spellings of a move meet. */
import * as E from "../engine/index.js";
import { BOOK, toks } from "../course/repertoire.js";
import { gResolve, gUci } from "./moves.js";
export let Rep = null;
export function repNode(parent, san, depth) {
  const n = {
    id: Rep.nodes.length,
    parent: parent,
    san: san,
    depth: depth,
    kids: {},
    order: [],
    ops: [],
    lessons: [],
    ends: [],
    groups: [],
  };
  Rep.nodes.push(n);
  return n;
}
export function repBuild() {
  if (Rep) return Rep;
  Rep = { nodes: [] };
  ["white", "black"].forEach(function (side) {
    const root = repNode(null, null, 0);
    BOOK.forEach(function (op) {
      if ((op.side === "black" ? "black" : "white") !== side) return;
      const add = function (n, l) {
        n.lessons.push({ op: op, line: l });
        if (n.ops.indexOf(op) < 0) n.ops.push(op);
      };
      op.lines.forEach(function (l) {
        const t = toks(l.moves);
        let n = root;
        const pos = new E.Position();
        add(n, l);
        for (let i = 0; i < t.length; i++) {
          const m = gResolve(pos, t[i]);
          if (!m) break;
          const u = gUci(m);
          if (!n.kids[u]) {
            n.kids[u] = repNode(n, t[i], i + 1);
            n.order.push(u);
          }
          n = n.kids[u];
          add(n, l);
          pos.make(m);
        }
        n.ends.push({ op: op, line: l });
      });
      (op._groups || []).forEach(function (g) {
        let n = root;
        const pos = new E.Position();
        for (let i = 0; i < g.at.length && n; i++) {
          const m = gResolve(pos, g.at[i]);
          n = m ? n.kids[gUci(m)] : null;
          if (m) pos.make(m);
        }
        if (n) n.groups.push({ op: op, g: g });
      });
    });
    Rep[side] = root;
  });
  return Rep;
}
export function repPath(n) {
  const out = [];
  while (n && n.parent) {
    out.unshift(n.san);
    n = n.parent;
  }
  return out;
}
export function repBook(n) {
  return n.order.map(function (u) {
    return n.kids[u].san;
  });
}
