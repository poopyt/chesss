/* The course as one tree per colour. Every lesson you play as White goes into
   one tree, every Black lesson into another, so a game is measured against
   the whole repertoire: 3.Bb5 is not "leaving the Italian" when the Ruy
   Lopez is also in the course. Children are keyed by the move itself (UCI),
   so two spellings of a move meet, and every node is also indexed by its
   position, so a game that reaches a course position by another move order
   is recognised as being in the course. */
import * as E from "../engine/index.js";
import { BOOK, toks } from "../course/repertoire.js";
import { moveUci, positionKey, resolveSan } from "./moves.js";

function node(rep, parent, san, depth, key) {
  const n = {
    id: rep.nodes.length,
    parent,
    san,
    depth,
    key,
    kids: {},
    order: [],
    ops: [],
    lessons: [],
    ends: [],
    groups: [],
  };
  rep.nodes.push(n);
  if (!rep.byKey[key]) rep.byKey[key] = n; // the shortest route to a position wins
  return n;
}

/** Builds { white, black, nodes, byKey: { white: {}, black: {} } } from the book. */
export function buildRepertoire(book = BOOK) {
  const rep = { nodes: [], byKey: { white: {}, black: {} } };
  for (const side of ["white", "black"]) {
    const ctx = { nodes: rep.nodes, byKey: rep.byKey[side] };
    const root = node(ctx, null, null, 0, positionKey(new E.Position()));
    for (const op of book) {
      if ((op.side === "black" ? "black" : "white") !== side) continue;
      const add = (n, l) => {
        n.lessons.push({ op, line: l });
        if (n.ops.indexOf(op) < 0) n.ops.push(op);
      };
      for (const l of op.lines) {
        const t = toks(l.moves);
        const pos = new E.Position();
        let n = root;
        add(n, l);
        for (let i = 0; i < t.length; i++) {
          const m = resolveSan(pos, t[i]);
          if (!m) break;
          const u = moveUci(m);
          pos.make(m);
          if (!n.kids[u]) {
            n.kids[u] = node(ctx, n, t[i], i + 1, positionKey(pos));
            n.order.push(u);
          }
          n = n.kids[u];
          add(n, l);
        }
        n.ends.push({ op, line: l });
      }
      for (const g of op._groups || []) {
        const pos = new E.Position();
        let n = root;
        for (let i = 0; i < g.at.length && n; i++) {
          const m = resolveSan(pos, g.at[i]);
          n = m ? n.kids[moveUci(m)] : null;
          if (m) pos.make(m);
        }
        if (n) n.groups.push({ op, g });
      }
    }
    rep[side] = root;
  }
  return rep;
}

let cached = null;
export function repertoire() {
  return cached || (cached = buildRepertoire());
}

/** The moves from the start to a node, in SAN. */
export function nodePath(n) {
  const out = [];
  while (n && n.parent) {
    out.unshift(n.san);
    n = n.parent;
  }
  return out;
}
/** The course's moves from a node, in SAN. */
export function bookMoves(n) {
  return n.order.map((u) => n.kids[u].san);
}
