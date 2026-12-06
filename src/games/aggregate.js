/* ---------- all games ---------- */
import * as E from "../engine/index.js";
import { opOfLesson, prog } from "../course/progress.js";
import { BOOK, fenKey, groupKey, sidelinesFor } from "../course/repertoire.js";
import { G } from "./state.js";
import { lessonList } from "../ui/lesson.js";
export function gFiltered() {
  return G.filter === "all"
    ? G.games
    : G.games.filter(function (g) {
        return g.tc === G.filter;
      });
}
export function gAggregate() {
  const st = {
    n: 0,
    pts: 0,
    col: { w: { n: 0, pts: 0 }, b: { n: 0, pts: 0 } },
    named: 0,
    covered: 0,
    lines: {},
    groups: {},
    ops: {},
    devs: {},
    fams: { w: {}, b: {} },
    tc: {},
  };
  G.games.forEach(function (g) {
    st.tc[g.tc] = (st.tc[g.tc] || 0) + 1;
  });
  gFiltered().forEach(function (g) {
    const a = g._a;
    if (!a) return;
    const r = g.r;
    st.n++;
    st.pts += r;
    st.col[g.c].n++;
    st.col[g.c].pts += r;
    if (a.eco) st.named++;
    if (a.op) {
      st.covered++;
      const o = (st.ops[a.op.id] = st.ops[a.op.id] || { n: 0, pts: 0 });
      o.n++;
      o.pts += r;
    }
    if (a.group) {
      const gk = groupKey(a.group.op, a.group.g),
        gs = (st.groups[gk] = st.groups[gk] || { n: 0, pts: 0 });
      gs.n++;
      gs.pts += r;
    }
    if (a.lesson) {
      const id = a.lesson.line.id,
        ls = (st.lines[id] = st.lines[id] || { n: 0, pts: 0, full: 0, me: 0, opp: 0, at: {} });
      ls.n++;
      ls.pts += r;
      if (a.full) ls.full++;
      if (a.dev) {
        if (a.dev.me) ls.me++;
        else ls.opp++;
        if (a.dev.me) {
          const ak = a.dev.node.id + "|" + a.dev.uci,
            at = (ls.at[ak] = ls.at[ak] || { n: 0, dev: a.dev });
          at.n++;
        }
      }
    }
    if (a.dev) {
      const d = a.dev,
        dk = g.c + d.node.id + "|" + d.uci;
      const it = (st.devs[dk] = st.devs[dk] || {
        key: dk,
        side: g.c,
        node: d.node,
        me: d.me,
        ply: d.ply,
        san: d.san,
        uci: d.uci,
        fen: d.fen,
        path: d.path,
        trap: d.trap,
        n: 0,
        pts: 0,
        lc: {},
        ek: fenKey(new E.Position(d.fen)) + " " + d.uci,
      });
      it.n++;
      it.pts += r;
      if (a.lesson) it.lc[a.lesson.line.id] = (it.lc[a.lesson.line.id] || 0) + 1;
    }
    const fname = a.eco ? a.eco.fam : "Unnamed",
      fam = (st.fams[g.c][fname] = st.fams[g.c][fname] || { name: fname, c: g.c, n: 0, pts: 0, cov: 0, vars: {} });
    fam.n++;
    fam.pts += r;
    if (a.op) fam.cov++;
    const vname = a.eco ? a.eco.name : "Unnamed",
      v = (fam.vars[vname] = fam.vars[vname] || { name: vname, eco: a.eco ? a.eco.eco : "", n: 0, pts: 0 });
    v.n++;
    v.pts += r;
  });
  // the deviation each lesson is most often left by, for its counter
  Object.keys(st.lines).forEach(function (id) {
    const ls = st.lines[id];
    let top = null;
    Object.keys(ls.at).forEach(function (k) {
      if (!top || ls.at[k].n > top.n) top = ls.at[k];
    });
    ls.top = top;
    delete ls.at;
  });
  const devs = Object.keys(st.devs).map(function (k) {
    return st.devs[k];
  });
  devs.forEach(function (d) {
    d.lesson = gDevLesson(d);
  });
  const byN = function (a, b) {
    return b.n - a.n || a.pts / a.n - b.pts / b.n;
  };
  st.devMe = devs
    .filter(function (d) {
      return d.me;
    })
    .sort(byN);
  st.devOpp = devs
    .filter(function (d) {
      return !d.me;
    })
    .sort(byN);
  const gaps = [];
  ["w", "b"].forEach(function (c) {
    Object.keys(st.fams[c]).forEach(function (k) {
      const f = st.fams[c][k];
      f.un = f.n - f.cov;
      if (f.un > 0 && f.cov / f.n < 0.5) gaps.push(f);
    });
  });
  st.gaps = gaps.sort(function (a, b) {
    return b.un - a.un;
  });
  G.stats = st;
  return st;
}
/* The lesson to practise for a deviation: the one most of those games had
   reached, or else the first lesson in course order that passes through. */
export function gDevLesson(d) {
  let best = null;
  let bn = 0;
  Object.keys(d.lc).forEach(function (id) {
    if (d.lc[id] > bn) {
      bn = d.lc[id];
      best = id;
    }
  });
  if (best) {
    const op = opOfLesson(best);
    if (op) return { op: op, line: op._byId[best] };
  }
  let pick = null;
  let pi = 1e9;
  d.node.lessons.forEach(function (x) {
    if (
      d.node.ends.some(function (e) {
        return e.line === x.line;
      })
    )
      return;
    const i = lessonList(x.op).indexOf(x.line);
    if (i >= 0 && i < pi) {
      pi = i;
      pick = x;
    }
  });
  return pick || d.node.lessons[0] || null;
}
/* Where a drilled mistake is practised: the sideline drills of a lesson that
   reaches it, or failing that the trap shown on the board in Explore. */
export function gTrapDrill(d) {
  if (!d.trap) return null;
  let found = null;
  d.node.lessons.forEach(function (x) {
    if (found || x.op !== d.trap.op) return;
    const i = sidelinesFor(x.op, x.line).indexOf(d.trap.t);
    if (i >= 0) found = { op: x.op, line: x.line, idx: i };
  });
  return found;
}
/* What to work on, most useful first. */
export function gRecs(st) {
  const out = [];
  st.devMe.forEach(function (d) {
    if (d.n < 2) return;
    const cost = G.eng[d.ek],
      w = cost == null ? 1 : cost < 40 ? 0.35 : cost < 120 ? 1 : 1.6;
    out.push({ kind: "me", pri: d.n * (1.5 - d.pts / d.n) * w, d: d });
  });
  BOOK.forEach(function (op) {
    op.lines.forEach(function (l) {
      const c = st.lines[l.id];
      if (!c || c.n < 3 || prog(l.id).test >= 80) return;
      out.push({ kind: "learn", pri: c.n * 0.7 * (1.5 - c.pts / c.n), op: op, line: l, c: c });
    });
  });
  st.devOpp.forEach(function (d) {
    if (d.n < 2) return;
    if (d.trap) out.push({ kind: "trap", pri: d.n * 1.1, d: d });
    else if (d.n >= 3) out.push({ kind: "opp", pri: d.n * (1.5 - d.pts / d.n) * 0.8, d: d });
  });
  st.gaps.forEach(function (f) {
    if (f.un >= 5 && f.name !== "Unnamed") out.push({ kind: "gap", pri: f.un * 0.4 * (1.5 - f.pts / f.n), f: f });
  });
  return out.sort(function (a, b) {
    return b.pri - a.pri;
  });
}
