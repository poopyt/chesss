/* One game measured against the course, and named. Pure: no DOM, no state. */
import * as E from "../engine/index.js";
import { fenKey } from "../course/repertoire.js";
import { courseDrills, judgeMove } from "../course/drills.js";
import { MAX_PLY } from "./chesscom.js";
import { moveUci, normSan, positionKey, resolveSan } from "./moves.js";

/** Position keys as small integers. A few thousand games share most of their
    positions, and the explorer and the mistake list index them by id. */
export function createInterner() {
  const ids = new Map();
  return {
    id(k) {
      let i = ids.get(k);
      if (i === undefined) {
        i = ids.size;
        ids.set(k, i);
      }
      return i;
    },
    get: (k) => ids.get(k),
    get size() {
      return ids.size;
    },
  };
}

/** A drilled mistake, if that is what `uci` plays in this position. */
function findTrap(node, pos, uci) {
  const fk = fenKey(pos);
  for (const op of node.ops) {
    for (const t of op._traps[fk] || []) {
      const m = resolveSan(pos, t.bad);
      if (m && moveUci(m) === uci) return { op, t };
    }
  }
  return null;
}

function noteNode(a, n) {
  if (n.lessons.length === 1)
    a.lesson = n.lessons[0]; // only one lesson goes this way
  else if (n.ends.length) a.lesson = n.ends[0]; // or a whole lesson was played
  if (n.groups.length) a.group = n.groups[n.groups.length - 1];
  if (n.depth > 0 && n.order.length === 0) a.full = true; // reached a lesson's last move
}

/**
 * Measures game `g` (a record from chesscom.parseGame) against the course.
 * ctx: { rep, eco, intern } from repertoire.js, eco.js and createInterner().
 * Returns:
 *   eco        the deepest named position: { eco, name, fam, ply }
 *   bookPly    plies up to the deepest named or course position reached: the
 *              table names a position only where a name begins, so the
 *              moves between two named positions count as theory too
 *   exit       the ply of the first move out of the course (null if none)
 *   lesson     { op, line } the game reached; group { op, g }; op
 *   full       the game reached the last move of a lesson
 *   transposed it came back to the course by another move order
 *   out        where it left the course for good, or null:
 *              { node, ply, me, san, uci, fen, path, trap, eco, named,
 *                reply, punished }
 *              me: I left (else my opponent did); trap: a drilled mistake;
 *              eco: the opening's name just after that move, the position's
 *              own if `named`, else the last one before it; reply / punished: my
 *              answer to an opponent's departure, and whether it was the
 *              drilled punishment. Each side's first move counts here
 *   dev        the same, except that a first move is not a departure: it
 *              picks the opening (so 1.e4 c5 leaves no lesson, it just is
 *              not one the course teaches)
 *   trail      [positionId, uci, san] for every move: the explorer's input
 *   node       the last course node the game was at
 *   plies      moves replayed
 */
export function analyseGame(g, { rep, eco, intern }) {
  const side = g.c === "w" ? "white" : "black";
  const mine = g.c === "w" ? E.WHITE : E.BLACK;
  const byKey = rep.byKey[side];
  const t = g.m ? g.m.split(" ") : [];
  const pos = new E.Position();
  const a = {
    eco: null,
    bookPly: 0,
    exit: null,
    lesson: null,
    group: null,
    op: null,
    full: false,
    transposed: false,
    out: null,
    dev: null,
    trail: [],
    node: null,
    plies: 0,
  };
  let node = rep[side]; // where the game is in the course; null outside it
  let last = node;
  let pending = null; // a departure a later transposition may still undo
  for (let i = 0; i < t.length && i < MAX_PLY; i++) {
    const m = resolveSan(pos, t[i]);
    if (!m) break;
    const u = moveUci(m);
    const san = normSan(t[i]);
    a.trail.push([intern.id(positionKey(pos)), u, san]);
    // my answer to the opponent's departure: did I find the punishment?
    if (pending && !pending.me && pending.ply === i - 1) {
      pending.reply = { san, uci: u };
      if (pending.trap && pending.trap.t._opponentErrs && pending.trap.t.pun) {
        // the drilled answer, or any move Stockfish verified as winning too
        const drill = courseDrills().find((x) => x.t === pending.trap.t);
        if (drill) pending.punished = judgeMove(drill, [], san) !== null;
        else {
          const first = resolveSan(pos, pending.trap.t.pun.trim().split(/\s+/)[0]);
          pending.punished = !!first && moveUci(first) === u;
        }
      }
    }
    let next = node ? node.kids[u] : null;
    let leaving = null;
    if (node && !next && node.order.length) {
      // past the end of a lesson there is nothing to leave; otherwise this
      // may be where the game leaves the course
      leaving = {
        node,
        ply: i,
        me: pos.turn === mine,
        san,
        uci: u,
        fen: pos.fen(),
        path: t.slice(0, i).map(normSan),
        trap: findTrap(node, pos, u),
        eco: null,
        named: false,
        reply: null,
        punished: null,
      };
    }
    pos.make(m);
    const key = positionKey(pos);
    const e = eco.byKey[key];
    if (!next && byKey[key]) {
      next = byKey[key]; // a course position by another move order
      a.transposed = true;
      pending = null;
      leaving = null;
    }
    if (node && !next && a.exit === null) a.exit = i;
    if (leaving && !pending) {
      leaving.eco = e || a.eco;
      leaving.named = !!e;
      pending = leaving;
    }
    node = next;
    if (node) {
      last = node;
      noteNode(a, node);
    }
    if (e) a.eco = e;
    if (e || node) a.bookPly = i + 1;
    a.plies = i + 1;
  }
  a.out = pending;
  a.dev = pending && pending.ply >= 2 ? pending : null;
  a.node = last;
  a.op = a.lesson ? a.lesson.op : a.group ? a.group.op : last.depth >= 2 && last.ops.length === 1 ? last.ops[0] : null;
  return a;
}

/** The position before ply `ply` of a game, with the moves that led there. */
export function positionAt(g, ply) {
  const t = g.m ? g.m.split(" ") : [];
  const pos = new E.Position();
  const path = [];
  for (let i = 0; i < ply && i < t.length; i++) {
    const m = resolveSan(pos, t[i]);
    if (!m) break;
    path.push(normSan(t[i]));
    pos.make(m);
  }
  return { pos, path };
}
