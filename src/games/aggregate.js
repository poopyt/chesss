/* Statistics over many analysed games: what you reach, where you and your
   opponents leave the course, what the engine found, and what to work on.
   Pure: the input is the games, each with ._a from analyseGame, and a filter. */
import { opOfLesson, prog } from "../course/progress.js";
import { BOOK, groupKey, lessonList } from "../course/repertoire.js";
import { courseDrills } from "../course/drills.js";
import { LIMITS, missedPunishment } from "./review.js";

export const DEFAULT_FILTER = Object.freeze({ tc: "all", color: "all", rated: false });

export function matches(g, f) {
  if (f.tc !== "all" && g.tc !== f.tc) return false;
  if (f.color !== "all" && g.c !== f.color) return false;
  if (f.rated && !g.rt) return false;
  return true;
}

const bump = (o, k, init) => o[k] || (o[k] = init());

/**
 * Everything the Games tab and the course counters show, for the games that
 * pass `filter`. `eng` holds engine verdicts on course deviations
 * ("fenKey uci" -> centipawns lost).
 */
export function aggregate(games, filter = DEFAULT_FILTER, { eng = {} } = {}) {
  const st = {
    n: 0,
    pts: 0,
    col: { w: { n: 0, pts: 0, ev: 0, evn: 0 }, b: { n: 0, pts: 0, ev: 0, evn: 0 } },
    named: 0,
    covered: 0,
    reviewed: 0,
    lines: {},
    groups: {},
    ops: {},
    devs: {},
    fams: { w: {}, b: {} },
    mistakes: {},
    oppMistakes: 0, // opponent mistakes the engine review found
    missed: [], // ...that you did not punish: { g, ply, theirs, back, best }
    adds: {},
    explorer: new Map(),
    // totals over every game, so the filter buttons can show what each holds
    all: { tc: {}, color: { w: 0, b: 0 }, rated: 0 },
  };
  for (const g of games) {
    st.all.tc[g.tc] = (st.all.tc[g.tc] || 0) + 1;
    st.all.color[g.c]++;
    if (g.rt) st.all.rated++;
  }
  for (const g of games) {
    const a = g._a;
    if (!a || !matches(g, filter)) continue;
    const r = g.r;
    st.n++;
    st.pts += r;
    const col = st.col[g.c];
    col.n++;
    col.pts += r;
    if (a.eco) st.named++;
    if (a.op) {
      st.covered++;
      const o = bump(st.ops, a.op.id, () => ({ n: 0, pts: 0 }));
      o.n++;
      o.pts += r;
    }
    if (a.group) {
      const gs = bump(st.groups, groupKey(a.group.op, a.group.g), () => ({ n: 0, pts: 0 }));
      gs.n++;
      gs.pts += r;
    }
    if (a.lesson) {
      const id = a.lesson.line.id;
      const ls = bump(st.lines, id, () => ({ n: 0, pts: 0, full: 0, me: 0, opp: 0, at: {} }));
      ls.n++;
      ls.pts += r;
      if (a.full) ls.full++;
      if (a.dev) {
        if (a.dev.me) {
          ls.me++;
          const at = bump(ls.at, a.dev.node.id + "|" + a.dev.uci, () => ({ n: 0, dev: a.dev }));
          at.n++;
        } else ls.opp++;
      }
    }
    if (a.dev) {
      const d = a.dev;
      const key = g.c + d.node.id + "|" + d.uci;
      const it = bump(st.devs, key, () => ({
        key,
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
        games: [],
        replied: 0,
        punished: 0,
        ek: d.fen.split(" ").slice(0, 4).join(" ") + " " + d.uci,
      }));
      it.n++;
      it.pts += r;
      it.games.push(g.id);
      if (a.lesson) it.lc[a.lesson.line.id] = (it.lc[a.lesson.line.id] || 0) + 1;
      // a reviewed game has the engine's verdict on the reply, which beats
      // comparing it with the drill's moves
      let punished = d.punished;
      if (g.rv && g.rv.o && d.reply) {
        const o = g.rv.o.find((x) => x[0] === d.ply);
        if (o) punished = !missedPunishment(o);
        else if (g.rv.m.some((x) => x[0] === d.ply + 1)) punished = false;
      }
      if (punished != null) {
        it.replied++;
        if (punished) it.punished++;
      }
    }
    const gap = courseGap(a);
    if (gap) {
      const key = g.c + " " + gap.fen.split(" ").slice(0, 4).join(" ") + " " + gap.uci;
      const it = bump(st.adds, key, () => ({
        key,
        side: g.c,
        me: gap.me,
        ply: gap.ply,
        san: gap.san,
        uci: gap.uci,
        fen: gap.fen,
        path: gap.path,
        node: gap.node,
        name: null,
        fam: null,
        named: false,
        names: {},
        n: 0,
        pts: 0,
        ev: 0,
        evn: 0,
        vars: {},
        games: [],
      }));
      it.n++;
      it.pts += r;
      it.games.push(g.id);
      // the same position can be named or not depending on the route there
      if (gap.eco) {
        const nm = bump(it.names, gap.named + gap.eco.name, () => ({ eco: gap.eco, named: gap.named, n: 0 }));
        nm.n++;
      }
      // what the games went on to: the opening if it is another one (1.d4 d5
      // into the Slav), else the variation (the Najdorf of the Sicilian)
      if (a.eco) {
        const v = gap.eco && a.eco.fam === gap.eco.fam ? a.eco.name : a.eco.fam;
        if (!gap.eco || v !== gap.eco.name) it.vars[v] = (it.vars[v] || 0) + 1;
      }
      if (g.rv && g.rv.e != null) {
        it.ev += g.rv.e;
        it.evn++;
      }
    }
    const fname = a.eco ? a.eco.fam : "Unnamed";
    const fam = bump(st.fams[g.c], fname, () => ({
      name: fname,
      c: g.c,
      n: 0,
      pts: 0,
      cov: 0,
      ev: 0,
      evn: 0,
      vars: {},
    }));
    fam.n++;
    fam.pts += r;
    if (a.op) fam.cov++;
    const vname = a.eco ? a.eco.name : "Unnamed";
    const v = bump(fam.vars, vname, () => ({ name: vname, eco: a.eco ? a.eco.eco : "", n: 0, pts: 0 }));
    v.n++;
    v.pts += r;
    if (g.rv) {
      st.reviewed++;
      for (const o of g.rv.o || []) {
        st.oppMistakes++;
        if (missedPunishment(o)) st.missed.push({ g, ply: o[0], theirs: o[1], back: o[2], best: o[3] });
      }
      fam.ev += g.rv.e;
      fam.evn++;
      col.ev += g.rv.e;
      col.evn++;
      for (const [ply, pct, cp, best] of g.rv.m) {
        const step = a.trail[ply];
        if (!step) continue;
        const key = g.c + "|" + step[0] + "|" + step[1];
        const it = bump(st.mistakes, key, () => ({
          key,
          side: g.c,
          ply,
          san: step[2],
          best,
          n: 0,
          pct: 0,
          cp: 0,
          games: [],
        }));
        it.n++;
        it.pct += pct;
        it.cp += cp;
        it.games.push(g.id);
      }
    }
    for (const [pid, uci, san] of a.trail) {
      let at = st.explorer.get(pid);
      if (!at) st.explorer.set(pid, (at = { w: new Map(), b: new Map() }));
      let mv = at[g.c].get(uci);
      if (!mv) at[g.c].set(uci, (mv = { san, n: 0, pts: 0 }));
      mv.n++;
      mv.pts += r;
    }
  }
  // the departure each lesson is most often left by, for its counter
  for (const ls of Object.values(st.lines)) {
    let top = null;
    for (const at of Object.values(ls.at)) if (!top || at.n > top.n) top = at;
    ls.top = top;
    delete ls.at;
  }
  const devs = Object.values(st.devs);
  for (const d of devs) d.lesson = devLesson(d);
  const byN = (a, b) => b.n - a.n || a.pts / a.n - b.pts / b.n;
  st.devMe = devs.filter((d) => d.me).sort(byN);
  st.devOpp = devs.filter((d) => !d.me).sort(byN);
  st.mistakeList = Object.values(st.mistakes).sort((a, b) => b.n - a.n || b.pct - a.pct);
  st.missed.sort((a, b) => b.theirs - a.theirs);
  st.toAdd = Object.values(st.adds);
  for (const t of st.toAdd) {
    let best = null;
    for (const nm of Object.values(t.names)) if (!best || nm.n > best.n) best = nm;
    t.name = best ? best.eco.name : null;
    t.fam = best ? best.eco.fam : null;
    t.named = best ? best.named : false; // the name is the position's own
    t.varList = Object.entries(t.vars)
      .map(([name, n]) => ({ name, n }))
      .sort((a, b) => b.n - a.n || (a.name < b.name ? -1 : 1));
    delete t.names;
    delete t.vars;
  }
  st.toAdd.sort(byN);
  st.uncovered = st.toAdd.reduce((s, t) => s + t.n, 0);
  st.eng = eng;
  return st;
}

/**
 * Where a game shows the course is missing something, or null: the move the
 * game left the course by for good, when the course had nothing for you to
 * play there. That is a move of your opponent's the course has no answer to
 * (a drilled mistake does not count: the course answers it), or your own
 * first move when the course starts differently, so 1.d4 is an opening of
 * yours it does not teach. A later move of your own is not a gap: the course
 * has its move there, and the departure is listed as yours to learn. Nor is
 * a move played after the end of a lesson: the line was taught to its end.
 */
export function courseGap(a) {
  const o = a.out;
  if (!o || o.trap || o.node.ends.length) return null;
  if (o.me && o.ply >= 2) return null;
  return o;
}

/** The lesson to practise for a departure: the one most of those games had
    reached, or else the first lesson in course order that passes through. */
export function devLesson(d) {
  let best = null;
  let bn = 0;
  for (const [id, n] of Object.entries(d.lc)) {
    if (n > bn) {
      bn = n;
      best = id;
    }
  }
  if (best) {
    const op = opOfLesson(best);
    if (op) return { op, line: op._byId[best] };
  }
  let pick = null;
  let pi = Infinity;
  for (const x of d.node.lessons) {
    if (d.node.ends.some((e) => e.line === x.line)) continue;
    const i = lessonList(x.op).indexOf(x.line);
    if (i >= 0 && i < pi) {
      pi = i;
      pick = x;
    }
  }
  return pick || d.node.lessons[0] || null;
}

/** The course drill for a drilled mistake found in a game, or null. */
export function trapDrill(d) {
  if (!d.trap) return null;
  return courseDrills().find((x) => x.t === d.trap.t) || null;
}

/** Engine verdict weight: a departure the engine calls fine matters less. */
function costWeight(cost) {
  if (cost == null) return 1;
  return cost < 40 ? 0.35 : cost < 120 ? 1 : 1.6;
}

/** What to work on in the course you have, most useful first. What the
    course lacks is listed apart, in st.toAdd. */
export function recommendations(st) {
  const out = [];
  for (const m of st.mistakeList) {
    if (m.n < 2) continue;
    const avg = m.pct / m.n;
    out.push({ kind: "mistake", pri: m.n * (avg / LIMITS.inaccuracy), m });
  }
  for (const d of st.devMe) {
    if (d.n < 2) continue;
    out.push({ kind: "me", pri: d.n * (1.5 - d.pts / d.n) * costWeight(st.eng[d.ek]), d });
  }
  for (const op of BOOK) {
    for (const l of op.lines) {
      const c = st.lines[l.id];
      if (!c || c.n < 3 || prog(l.id).test >= 80) continue;
      out.push({ kind: "learn", pri: c.n * 0.7 * (1.5 - c.pts / c.n), op, line: l, c });
    }
  }
  for (const d of st.devOpp) {
    if (d.n < 2) continue;
    if (d.trap) {
      // a punishment you keep missing is worth more than one you find
      const missed = d.replied ? d.replied - d.punished : d.n;
      if (missed > 0 || !d.replied) out.push({ kind: "trap", pri: 0.4 * d.n + 1.1 * missed, d });
    } else if (d.n >= 3) out.push({ kind: "opp", pri: d.n * (1.5 - d.pts / d.n) * 0.8, d });
  }
  return out.sort((a, b) => b.pri - a.pri);
}
