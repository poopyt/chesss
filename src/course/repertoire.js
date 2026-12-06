/* ============================================================
   Repertoire indexing. The raw lesson data is merged and indexed
   once, when this module is first imported: every opening gets a
   move tree, its traps keyed by position, its drillable sidelines,
   and its lessons filed into groups. Pure data work, no DOM.
   ============================================================ */
import * as E from "../engine/index.js";
import { BOOK } from "../data/book.js";
import { MORE } from "../data/more.js";
import { SIDELINES } from "../data/sidelines.js";
import { GROUPS } from "../data/groups.js";
import { S } from "../state.js";
import { esc, moveLabel } from "../util.js";

export { BOOK };

BOOK.forEach(function (op) {
  if (MORE[op.id]) op.lines = op.lines.concat(MORE[op.id]);
});
export function fenKey(p) {
  const f = p.fen().split(" ");
  return f[0] + " " + f[1] + " " + f[2] + " " + f[3];
}
export function buildTree(op) {
  const root = { kids: {}, order: [], lines: [], depth: 0 };
  op.lines.forEach(function (ln) {
    const toks = ln.moves.trim().split(/\s+/);
    let n = root;
    for (let i = 0; i < toks.length; i++) {
      const san = toks[i];
      if (!n.kids[san]) {
        n.kids[san] = { san: san, kids: {}, order: [], lines: [], depth: i + 1 };
        n.order.push(san);
      }
      n = n.kids[san];
      if (n.lines.indexOf(ln.id) < 0) n.lines.push(ln.id);
      if (ln.notes && ln.notes[i] != null && n.note == null) n.note = ln.notes[i];
    }
    n.terminal = ln.id;
  });
  return root;
}
BOOK.forEach(function (op) {
  if (SIDELINES[op.id]) op.traps = (op.traps || []).concat(SIDELINES[op.id]);
});
BOOK.forEach(function (op) {
  op._tree = buildTree(op);
  op._byId = {};
  op.lines.forEach(function (l) {
    op._byId[l.id] = l;
  });
  op._traps = {};
  (op.traps || []).forEach(function (t) {
    const p = new E.Position();
    let ok = true;
    t.pre
      .trim()
      .split(/\s+/)
      .forEach(function (s) {
        const m = p.moveFromSan(s);
        if (!m) {
          ok = false;
          return;
        }
        p.make(m);
      });
    if (ok) {
      const k = fenKey(p);
      (op._traps[k] = op._traps[k] || []).push(t);
    }
    // who blunders here? if it is the opponent, this is a drillable sideline
    const plies = t.pre.trim().split(/\s+/).length;
    const moverIsWhite = plies % 2 === 0;
    const studentIsWhite = op.side !== "black";
    t._opponentErrs = moverIsWhite !== studentIsWhite;
  });
  // a drill is only useful if some lesson actually reaches its position
  op._sides = (op.traps || []).filter(function (t) {
    if (!t._opponentErrs) return false;
    const pre = t.pre.trim();
    return op.lines.some(function (l) {
      const mv = l.moves.trim();
      return mv === pre || mv.indexOf(pre + " ") === 0;
    });
  });
});
/** The drillable opponent mistakes a lesson passes through, deepest first.
    The data never changes after loading, so each lesson's list is kept. */
const sidelineCache = new WeakMap();
export function sidelinesFor(op, lesson) {
  if (!op._sides || !lesson) return [];
  let list = sidelineCache.get(lesson);
  if (!list) {
    list = findSidelines(op, lesson);
    sidelineCache.set(lesson, list);
  }
  return list;
}
function findSidelines(op, lesson) {
  const mv = lesson.moves.trim();
  return op._sides
    .filter(function (t) {
      const pre = t.pre.trim();
      return mv === pre || mv.indexOf(pre + " ") === 0;
    })
    .sort(function (a, b) {
      // deepest first, so the drill that belongs to this variation comes before
      // the general move-four blunders that match every lesson in the opening
      return b.pre.trim().split(/\s+/).length - a.pre.trim().split(/\s+/).length;
    });
}

/* ============================================================
   Lesson groups. GROUPS says which move splits an opening (for the
   Italian, Black's third); everything else is worked out from the
   moves, so a lesson added later files itself.
   ============================================================ */
export function toks(s) {
  return s.trim().split(/\s+/);
}
// "4.c3 Nf6 5.d3", or "4...Nf6 5.d3" for a run that starts on Black's move
export function fmtRun(t, from) {
  return t
    .map(function (s, k) {
      const i = from + k;
      return i % 2 === 0 ? i / 2 + 1 + "." + s : k === 0 ? moveLabel(i) + s : s;
    })
    .join(" ");
}
export const PATH_MAX = 10; // a longer path keeps its first and last four moves
export function fmtPath(t, from) {
  if (t.length <= PATH_MAX) return fmtRun(t, from);
  return fmtRun(t.slice(0, 4), from) + " … " + fmtRun(t.slice(-4), from + t.length - 4);
}
export function buildGroups(op, cfg) {
  let groups = cfg.groups.map(function (d) {
    const at = toks(d.at);
    return {
      key: d.at,
      at: at,
      name: d.name,
      label: d.label || moveLabel(at.length - 1) + at[at.length - 1],
      fam: d.fam || "",
      gist: d.gist || "",
      next: d.next || null,
      lessons: [],
    };
  });
  let rest = null;
  op.lines.forEach(function (l) {
    const t = toks(l.moves);
    let best = null;
    groups.forEach(function (g) {
      if (g.at.length > t.length) return;
      for (let i = 0; i < g.at.length; i++) if (g.at[i] !== t[i]) return;
      if (!best || g.at.length > best.at.length) best = g;
    });
    // a lesson no group claims is still listed, never lost
    if (!best) {
      if (!rest)
        rest = { key: "*", at: [], name: "Other lines", label: "—", fam: "", gist: "", next: null, lessons: [] };
      best = rest;
    }
    best.lessons.push(l);
  });
  if (rest) groups.push(rest);
  groups = groups.filter(function (g) {
    return g.lessons.length > 0;
  });
  groups.forEach(sortGroup);
  return groups;
}
/* Sort a group as a move tree — lines that share moves sit together, each
   branch in the order its first lesson is written unless `next` says
   otherwise — and give every lesson the moves that tell it apart. */
export function sortGroup(g) {
  const d0 = g.at.length,
    root = { kids: {}, order: [], ends: [], n: 0 };
  g.lessons.forEach(function (l) {
    const t = toks(l.moves);
    let n = root;
    root.n++;
    for (let i = d0; i < t.length; i++) {
      if (!n.kids[t[i]]) {
        n.kids[t[i]] = { kids: {}, order: [], ends: [], n: 0 };
        n.order.push(t[i]);
      }
      n = n.kids[t[i]];
      n.n++;
    }
    n.ends.push(l);
  });
  if (g.next) {
    const written = root.order.slice();
    const rank = function (s) {
      const r = g.next.indexOf(s);
      return r < 0 ? g.next.length + written.indexOf(s) : r;
    };
    root.order.sort(function (a, b) {
      return rank(a) - rank(b);
    });
  }
  const sorted = [];
  (function walk(n) {
    n.ends.forEach(function (l) {
      sorted.push(l);
    });
    n.order.forEach(function (s) {
      walk(n.kids[s]);
    });
  })(root);
  g.lessons = sorted;
  sorted.forEach(function (l) {
    const t = toks(l.moves);
    let n = root;
    let end = t.length - 1;
    for (let i = d0; i < t.length; i++) {
      n = n.kids[t[i]];
      if (n.n === 1) {
        end = i;
        break;
      }
    }
    // from the group's own move to where this lesson leaves the others; the
    // only lesson in a group gets a short preview of its first moves instead
    l._path = fmtPath(g.lessons.length === 1 ? t.slice(d0, d0 + 4) : t.slice(d0, end + 1), d0);
    l._group = g;
  });
}
BOOK.forEach(function (op) {
  const cfg = GROUPS[op.id];
  op._groups = cfg ? buildGroups(op, cfg) : null;
  op._groupBy = cfg ? cfg.by : "";
  // the course runs through the lessons in the order they are listed
  op._order = op._groups
    ? [].concat.apply(
        [],
        op._groups.map(function (g) {
          return g.lessons;
        }),
      )
    : op.lines;
});
/* Openings with more lessons than this show only the group you are working
   in until another is opened; smaller ones show every group. */
export const FOLD_OVER = 14;
/** The lessons of an opening in course order. */
export function lessonList(op) {
  return op._order || op.lines;
}
export function groupKey(op, g) {
  return op.id + "|" + g.key;
}
export function groupIsOpen(op, g) {
  const k = groupKey(op, g);
  if (Object.prototype.hasOwnProperty.call(S.groupOpen, k)) return S.groupOpen[k];
  return op._order.length <= FOLD_OVER || !!(S.lesson && S.lesson._group === g);
}
/* When the next lesson starts a new group the student is moving on to a
   different reply, not just another variation — so say so. */
export function newGroupNote(nxt) {
  const g = nxt && nxt._group;
  if (!g || !S.lesson || !S.lesson._group || S.lesson._group === g) return "";
  return "Next up is a new group — <b>" + esc(g.label) + "</b>: " + esc(g.name) + ".";
}
