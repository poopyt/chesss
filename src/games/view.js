/* The Games tab: Overview (what to work on), Games (every game, each one
   playable on the board) and Openings (what you play and how it goes). */
import { Analyzer } from "../analyzer.js";
import { fmtPath } from "../course/repertoire.js";
import { prog } from "../course/progress.js";
import { pane } from "../dom.js";
import { esc, gN, gPct, moveLabel } from "../util.js";
import { renderRail } from "../ui/rail.js";
import { matches, recommendations, trapDrill } from "./aggregate.js";
import {
  gameDate,
  isUrl,
  openDrill,
  openGame,
  openLesson,
  showDeviation,
  showGames,
  showGap,
  showMistake,
} from "./actions.js";
import { bookMoves } from "./repertoire.js";
import { classify, OPENING_END, SYMBOL } from "./review.js";
import { fetchPlayer, forget, refreshStats, reviewTodo, startReview, stopFetch, stopReview } from "./run.js";
import { CAP, G, PAGE } from "./state.js";
import { SIDE, addLine, addName, addText, addVars, addWhy } from "./toadd.js";
import { personalDrill } from "./drills.js";
import { startDrills } from "../ui/drills.js";

/** "a|b|c" -> ["a|b", "c"]: game ids are URLs and may hold the separator. */
const splitLast = (s) => {
  const i = s.lastIndexOf("|");
  return [s.slice(0, i), s.slice(i + 1)];
};

const BATCH = 20; // games per engine review

const fmtEval = (cp) => (cp > 0 ? "+" : cp < 0 ? "−" : "") + (Math.abs(cp) / 100).toFixed(1);
const pathTxt = (d) => (d.path.length ? fmtPath(d.path, 0) : "the start");
const avgEval = (o) => (o.evn ? fmtEval(Math.round(o.ev / o.evn)) : null);

function ago(ms) {
  const s = Math.max(0, (Date.now() - ms) / 1000);
  if (s < 90) return "just now";
  if (s < 5400) return Math.round(s / 60) + " min ago";
  if (s < 129600) return Math.round(s / 3600) + " h ago";
  return Math.round(s / 86400) + " days ago";
}

/* ---------- the counters on the Course tab ---------- */

export function gCountTip(id) {
  const c = G.stats && G.stats.lines[id];
  if (!c) return "None of your fetched games reached this line.";
  let t = "Reached in " + c.n + " of your games, scored " + gPct(c.pts, c.n) + ".";
  if (c.full) t += " Played to the end: " + c.full + ".";
  if (c.me) {
    t += " You left it: " + c.me;
    if (c.top)
      t +=
        " (most often " +
        moveLabel(c.top.dev.ply) +
        c.top.dev.san +
        ", the course plays " +
        bookMoves(c.top.dev.node).join(" or ") +
        ")";
    t += ".";
  }
  if (c.opp) t += " Opponents left it: " + c.opp + ".";
  return t;
}
export function gCount(n, tip, hot) {
  return (
    '<span class="gct' +
    (n ? (hot ? " hot" : "") : " zero") +
    '" data-tip="' +
    esc(tip) +
    '" data-tiptitle="From your games">×' +
    n +
    "</span>"
  );
}

/* ---------- rows ---------- */

function verdict(cost) {
  if (cost == null) return "";
  if (cost < 40) return '<span class="vd ok">engine: fine, just not the course move</span>';
  if (cost < 120) return '<span class="vd">engine: inaccuracy, −' + (cost / 100).toFixed(1) + "</span>";
  if (cost < 250) return '<span class="vd bad">engine: mistake, −' + (cost / 100).toFixed(1) + "</span>";
  return '<span class="vd bad">engine: blunder' + (cost >= 2000 ? "" : ", −" + (cost / 100).toFixed(1)) + "</span>";
}

function punishText(d) {
  if (!d.replied) return "drill the punishment";
  return "you punished it " + d.punished + " of " + d.replied;
}

function row(cls, attr, title, small, lines) {
  return (
    '<button class="rev ' +
    cls +
    '" ' +
    attr +
    '><span class="t">' +
    title +
    "<small>" +
    small +
    "</small></span>" +
    lines.map((l) => '<span class="w">' + l + "</span>").join("") +
    "</button>"
  );
}

function rowHtml(r) {
  const st = G.stats;
  if (r.kind === "missed") {
    const x = r.x;
    const t = x.g.m.split(" ");
    return row(
      "k-mis",
      'data-gmissed="' + esc(x.g.id) + "|" + x.ply + '"',
      "Their " + esc(moveLabel(x.ply) + t[x.ply]) + "? went unpunished",
      "vs " +
        esc(x.g.on || "?") +
        " \u00b7 " +
        gameDate(x.g) +
        " \u00b7 you played " +
        esc(moveLabel(x.ply + 1) + (t[x.ply + 1] || "")),
      ["they threw away " + x.theirs + "% \u00b7 you gave back " + x.back + "% \u00b7 find the punishment"],
    );
  }
  if (r.kind === "mistake") {
    const m = r.m;
    const avg = Math.round(m.pct / m.n);
    const kind = classify(avg) || "inaccuracy";
    return row(
      "k-mis",
      'data-gmis="' + esc(m.key) + '"',
      "You play " + esc(moveLabel(m.ply) + m.san) + SYMBOL[kind],
      "found by the engine in your games",
      [gN(m.n) + " · " + kind + ", about −" + avg + "% winning chances each time"],
    );
  }
  if (r.kind === "learn") {
    const p = prog(r.line.id);
    return row("k-learn", 'data-glesson="' + r.op.id + "|" + r.line.id + '"', esc(r.line.name), esc(r.op.name), [
      "reached in " +
        gN(r.c.n) +
        " · scored " +
        gPct(r.c.pts, r.c.n) +
        " · " +
        (p.last != null ? "last test " + p.last + "%" : p.learn ? "never tested" : "not learned yet"),
    ]);
  }
  if (r.kind === "add") return addRow(r.t);
  const d = r.d;
  const where = d.lesson ? (Object.keys(d.lc).length ? d.lesson.line.name : d.lesson.op.name) + " · " : "";
  const after = esc(where) + "after " + esc(pathTxt(d));
  if (r.kind === "me") {
    const lines = [
      gN(d.n) + " · scored " + gPct(d.pts, d.n) + " · the course plays " + esc(bookMoves(d.node).join(" or ")),
    ];
    if (st.eng[d.ek] != null) lines.push(verdict(st.eng[d.ek]));
    return row("k-me", 'data-gdev="' + esc(d.key) + '"', "You play " + esc(moveLabel(d.ply) + d.san), after, lines);
  }
  if (d.trap) {
    const drill = trapDrill(d);
    const attr = drill ? 'data-gdrill="' + esc(drill.id) + '"' : 'data-gdev="' + esc(d.key) + '"';
    return row(
      "k-trap",
      attr,
      "Opponents play " + esc(moveLabel(d.ply) + d.san),
      esc(d.trap.t.name) + " · after " + esc(pathTxt(d)),
      [gN(d.n) + " · you scored " + gPct(d.pts, d.n) + " · " + punishText(d)],
    );
  }
  return row("k-opp", 'data-gdev="' + esc(d.key) + '"', "Not covered: " + esc(moveLabel(d.ply) + d.san), after, [
    gN(d.n) + " · you scored " + gPct(d.pts, d.n) + " · the course expects " + esc(bookMoves(d.node).join(" or ")),
  ]);
}

function rows(list, first) {
  if (!list.length) return '<div class="empty">Nothing here.</div>';
  let h = list.slice(0, first).map(rowHtml).join("");
  if (list.length > first)
    h +=
      '<details class="gmore"><summary>' +
      (list.length - first) +
      " more</summary>" +
      list.slice(first).map(rowHtml).join("") +
      "</details>";
  return h;
}

/* ---------- openings to add to the course ---------- */

function addRow(t) {
  const lines = [
    gN(t.n) + " · scored " + gPct(t.pts, t.n) + (t.evn ? " · after move " + OPENING_END / 2 + " " + avgEval(t) : ""),
  ];
  const vars = addVars(t);
  if (vars.length) lines.push("went into " + esc(vars.join(" · ")));
  return row(
    "k-gap",
    'data-gadd="' + esc(t.key) + '"',
    esc(addName(t)),
    esc(addLine(t)) + " · " + esc(addWhy(t)),
    lines,
  );
}

function addSection(st) {
  let h = '<div class="h" id="gAdd">Add to your course</div>';
  if (!st.toAdd.length)
    return (
      h +
      '<div class="empty">The course has a move for you everywhere these games went: nothing to add. ' +
      "Fetch more games to be sure.</div>"
    );
  h +=
    '<p class="gnote gadd-sum">In <b>' +
    st.uncovered +
    " of " +
    gN(st.n) +
    "</b> (" +
    gPct(st.uncovered, st.n) +
    ") the course had nothing for you to play: your opponent made a move no lesson answers, or you opened " +
    "with a move it does not teach. These are the openings to add, the most played first.</p>";
  for (const c of ["w", "b"]) {
    const list = st.toAdd.filter((t) => t.side === c);
    if (!list.length) continue;
    const n = list.reduce((s, t) => s + t.n, 0);
    h += '<div class="gsubh">As ' + SIDE[c] + " · " + gN(n) + "</div>";
    h += rows(
      list.map((t) => ({ kind: "add", t })),
      5,
    );
  }
  h +=
    '<div class="gacts gadd-acts"><button class="mini" id="gCopyAdd">Copy the list</button></div>' +
    '<p class="gnote">Where you play a move of your own and the course has another, that is under “Where you ' +
    "leave the course” below: the course already covers the position. A drilled mistake by your opponent is " +
    "covered too.</p>";
  return h;
}

async function copyAdd(btn) {
  const text = addText(G.stats, { user: G.user, filter: G.filter });
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = "Copied";
    setTimeout(() => {
      btn.textContent = "Copy the list";
    }, 2000);
  } catch {
    // no clipboard (an embedded preview, say): show the text to copy by hand
    let ta = document.getElementById("gAddText");
    if (!ta) {
      ta = document.createElement("textarea");
      ta.id = "gAddText";
      ta.className = "gadd-text";
      ta.readOnly = true;
      ta.rows = 8;
      btn.parentNode.after(ta);
    }
    ta.value = text;
    ta.focus();
    ta.select();
  }
}

/* ---------- pieces of the tab ---------- */

function form() {
  return (
    '<form class="gform" id="gForm" autocomplete="off">' +
    '<label class="glbl" for="gUser">chess.com username</label>' +
    '<div class="grow"><input id="gUser" class="ginp" type="text" autocapitalize="off" spellcheck="false" ' +
    'placeholder="your username" value="' +
    esc(G.user || "") +
    '">' +
    '<select id="gPeriod" class="sel-lvl" aria-label="How far back">' +
    '<option value="1">last month</option><option value="3" selected>last 3 months</option>' +
    '<option value="6">last 6 months</option><option value="12">last 12 months</option>' +
    '<option value="all">all time</option></select></div>' +
    '<button class="mini go" type="submit">Fetch my games</button>' +
    (G.games.length ? ' <button class="mini" type="button" id="gCancelForm">Cancel</button>' : "") +
    '<p class="gnote">Reads your public game archive from chess.com\'s open API: no login, and only the username ' +
    "is sent. Standard chess only, up to the " +
    CAP.toLocaleString("en") +
    " most recent games. " +
    (G.games.length ? "Fetching another player replaces " + esc(G.user) + "'s games." : "") +
    "</p></form>"
  );
}

function seg(attr, items, current, label) {
  return (
    '<div class="gseg" role="group" aria-label="' +
    label +
    '">' +
    items
      .map(
        ([v, text]) =>
          "<button " + attr + '="' + v + '" aria-pressed="' + (current === v) + '">' + esc(text) + "</button>",
      )
      .join("") +
    "</div>"
  );
}

function filters(st) {
  const f = G.filter;
  const tcs = ["bullet", "blitz", "rapid", "daily"].filter((t) => st.all.tc[t]);
  let h = "";
  if (tcs.length > 1)
    h += seg(
      "data-gf",
      [["all", "all " + G.games.length]].concat(tcs.map((t) => [t, t + " " + st.all.tc[t]])),
      f.tc,
      "Time control",
    );
  h += '<div class="gfrow">';
  h += seg(
    "data-gc",
    [
      ["all", "both"],
      ["w", "White " + st.all.color.w],
      ["b", "Black " + st.all.color.b],
    ],
    f.color,
    "Colour",
  );
  if (st.all.rated && st.all.rated < G.games.length)
    h +=
      '<label class="gchk"><input type="checkbox" id="gRated"' +
      (f.rated ? " checked" : "") +
      "> rated only (" +
      st.all.rated +
      ")</label>";
  return h + "</div>";
}

function enginePanel(st) {
  const run = G.run;
  if (run) {
    const what = run.game
      ? "reviewing your game against " + esc(run.game.on || "?") + ", move " + (Math.floor(run.ply / 2) + 1)
      : "checking the moves you play instead of the course's";
    return (
      '<div class="geng"><span>Engine: ' +
      Math.min(run.done + 1, run.total) +
      " of " +
      run.total +
      " · " +
      what +
      '…</span> <button class="mini" id="gEngStop">Stop</button></div>'
    );
  }
  const { devs, games } = reviewTodo();
  if (!devs.length && !games.length)
    return '<p class="gnote">The engine has reviewed all ' + gN(st.n) + " shown here.</p>";
  const n = Math.min(games.length, BATCH);
  const what = [];
  if (n) what.push(gN(n));
  if (devs.length) what.push(devs.length + " course departure" + (devs.length === 1 ? "" : "s"));
  return (
    '<div class="geng"><button class="mini go" id="gEng">Review ' +
    what.join(" and ") +
    " with the engine</button>" +
    '<span class="gnote">Finds the moves that cost you in the opening, in lines the course does not cover too, ' +
    "and how you stand after move " +
    OPENING_END / 2 +
    ". " +
    st.reviewed +
    " of " +
    gN(st.n) +
    " reviewed." +
    (Analyzer.isSF() ? "" : " Stockfish is not loaded, so the small built-in engine judges: its verdicts are rough.") +
    "</span></div>"
  );
}

function tile(big, small) {
  return "<div><b>" + big + "</b><span>" + small + "</span></div>";
}

function overview(st) {
  let h = '<div class="gsum">';
  h += tile(st.col.w.n, "as White · " + gPct(st.col.w.pts, st.col.w.n));
  h += tile(st.col.b.n, "as Black · " + gPct(st.col.b.pts, st.col.b.n));
  h += tile(gPct(st.covered, st.n), "reached the course");
  h += tile(gPct(st.named, st.n), "opening named");
  for (const c of ["w", "b"]) {
    const e = avgEval(st.col[c]);
    if (e)
      h += tile(
        e,
        "after move " + OPENING_END / 2 + " as " + (c === "w" ? "White" : "Black") + " (" + st.col[c].evn + ")",
      );
  }
  h += "</div>";
  const recs = recommendations(st);
  h += '<div class="h">Work on these</div>';
  h += recs.length
    ? rows(recs, 6)
    : '<div class="empty">Nothing stands out yet. Fetch more games, review them with the engine, or keep playing the course lines.</div>';
  h += enginePanel(st);
  h += '<div class="h">Punishments you missed</div>';
  if (!st.reviewed)
    h += '<p class="gnote">The engine review also finds the mistakes your opponents made that you let go.</p>';
  else if (!st.missed.length)
    h +=
      '<div class="empty">' +
      (st.oppMistakes
        ? "None: you punished all " + st.oppMistakes + " mistakes your opponents made in the reviewed games."
        : "Your opponents made no clear mistakes in the reviewed openings.") +
      "</div>";
  else {
    h +=
      '<p class="gnote">' +
      st.missed.length +
      " of the " +
      st.oppMistakes +
      " mistakes your opponents made went unpunished. Each is a drill from your own game.</p>" +
      '<button class="mini go" id="gMissedPractise">Practise them (' +
      Math.min(st.missed.length, 10) +
      ")</button>";
    h += rows(
      st.missed.map((x) => ({ kind: "missed", x })),
      4,
    );
  }
  h += addSection(st);
  h += '<div class="h">Where you leave the course</div>';
  h += rows(
    st.devMe.map((d) => ({ kind: "me", d })),
    5,
  );
  h += '<div class="h">Where opponents leave it</div>';
  h += rows(
    st.devOpp.map((d) => ({ kind: "opp", d })),
    5,
  );
  h +=
    '<p class="gnote">The counters beside each lesson on the Course tab count the games that reached that line: ' +
    "they followed it at least as far as the move that sets it apart from the other lessons. A game that reaches " +
    "a course position by another move order counts as being in the course.</p>";
  return h;
}

/* ---------- the games list ---------- */

function listed() {
  const l = G.list;
  const ids = l && l.ids ? new Set(l.ids) : null;
  return G.games.filter((g) => {
    if (!g._a || !matches(g, G.filter)) return false;
    if (!l) return true;
    if (ids) return ids.has(g.id);
    return g.c === l.c && (g._a.eco ? g._a.eco.fam : "Unnamed") === l.fam;
  });
}

function status(g) {
  const a = g._a;
  const d = a.dev;
  if (d && d.me)
    return "You left the course at " + moveLabel(d.ply) + d.san + " (it plays " + bookMoves(d.node).join(", ") + ")";
  if (d) {
    let s = "Your opponent left the course at " + moveLabel(d.ply) + d.san;
    if (d.trap) s += ": " + d.trap.t.name + (d.punished ? ", punished" : d.punished === false ? ", not punished" : "");
    return s;
  }
  if (a.full && a.lesson) return "Followed " + a.lesson.line.name + " to its end";
  if (a.lesson) return "In the course: " + a.lesson.line.name;
  if (a.op) return "In the course: " + a.op.name;
  return "Outside the course";
}

function reviewBadge(g) {
  if (!g.rv) return "";
  const out = g.rv.e != null ? " · after move " + OPENING_END / 2 + ": " + fmtEval(g.rv.e) : "";
  if (!g.rv.m.length) return '<span class="vd ok">engine: no opening mistakes' + out + "</span>";
  const [ply, pct] = g.rv.m[0];
  const kind = classify(pct);
  return (
    '<span class="vd' +
    (kind === "inaccuracy" ? "" : " bad") +
    '">first ' +
    kind +
    ": " +
    esc(moveLabel(ply) + g.m.split(" ")[ply]) +
    SYMBOL[kind] +
    out +
    "</span>"
  );
}

const RESULT_CHIP = { 1: ["w", "W", "won"], 0.5: ["d", "D", "drew"], 0: ["l", "L", "lost"] };
function gameRow(g) {
  const a = g._a;
  const [cls, letter, word] = RESULT_CHIP[g.r] || ["d", "?", ""];
  return (
    '<div class="gg">' +
    '<button class="gg-main" data-ggame="' +
    esc(g.id) +
    '" title="Step through this game on the board">' +
    '<span class="gres r-' +
    cls +
    '" aria-label="' +
    word +
    '">' +
    letter +
    "</span>" +
    '<span class="gbody"><span class="g1"><span class="gcol c-' +
    g.c +
    '" title="you played ' +
    (g.c === "w" ? "White" : "Black") +
    '"></span>' +
    esc(g.on || "?") +
    (g.or ? " (" + g.or + ")" : "") +
    " · " +
    esc(g.tc) +
    " · " +
    gameDate(g) +
    "</span>" +
    '<span class="g2">' +
    esc(a.eco ? a.eco.name : "Unnamed opening") +
    "</span>" +
    '<span class="g3">' +
    esc(status(g)) +
    "</span>" +
    reviewBadge(g) +
    "</span></button>" +
    (isUrl(g.id)
      ? '<a class="glink" href="' +
        esc(g.id) +
        '" target="_blank" rel="noopener" title="Open on chess.com" aria-label="Open on chess.com">↗</a>'
      : "") +
    "</div>"
  );
}

function gamesList() {
  const list = listed();
  let h = "";
  if (G.list)
    h +=
      '<div class="gchip">Showing: <b>' +
      esc(G.list.label || G.list.fam) +
      '</b> <button class="mini" data-gclear="1">All games</button></div>';
  if (!list.length) return h + '<div class="empty">No games match.</div>';
  h += '<p class="gnote gcount">' + gN(list.length) + ", newest first. Pick one to step through it on the board.</p>";
  h += list.slice(0, G.shown).map(gameRow).join("");
  if (list.length > G.shown)
    h += '<button class="mini" data-gmore="1">Show ' + Math.min(PAGE, list.length - G.shown) + " more</button>";
  return h;
}

/* ---------- openings ---------- */

function families(c) {
  const fams = Object.values(G.stats.fams[c]).sort((a, b) => b.n - a.n);
  if (!fams.length) return '<div class="empty">No games.</div>';
  return fams
    .map((f) => {
      const tag =
        f.cov / f.n >= 0.5
          ? '<span class="gtag in">course</span>'
          : f.cov
            ? '<span class="gtag part">partly</span>'
            : "";
      const ev = avgEval(f);
      let h =
        '<details class="gfam"><summary><span class="gfn">' +
        esc(f.name) +
        "</span>" +
        tag +
        '<span class="gfc">' +
        f.n +
        '</span><span class="gfs">' +
        gPct(f.pts, f.n) +
        '</span><span class="gfe" title="average score after move ' +
        OPENING_END / 2 +
        ' in reviewed games, from your side">' +
        (ev || "") +
        "</span></summary>";
      for (const v of Object.values(f.vars).sort((a, b) => b.n - a.n)) {
        const nm = v.name.indexOf(f.name) === 0 ? v.name.slice(f.name.length).replace(/^[:,]\s*/, "") : v.name;
        h +=
          '<div class="gvar"><span class="gve">' +
          esc(v.eco) +
          '</span><span class="gvn">' +
          esc(nm || "main line") +
          '</span><span class="gfc">' +
          v.n +
          '</span><span class="gfs">' +
          gPct(v.pts, v.n) +
          "</span></div>";
      }
      return (
        h +
        '<button class="mini gfam-games" data-gfam="' +
        c +
        "|" +
        esc(f.name) +
        '">Show these ' +
        gN(f.n) +
        "</button></details>"
      );
    })
    .join("");
}

function openings(st) {
  let h = "";
  if (G.filter.color !== "b") h += '<div class="h">As White</div>' + families("w");
  if (G.filter.color !== "w") h += '<div class="h">As Black</div>' + families("b");
  if (st.toAdd.length)
    h +=
      '<p class="gnote">Openings tagged neither “course” nor “partly” are not taught yet. The Overview lists ' +
      'where the course runs out, to add to it. <button class="mini" data-gview="overview" data-gjump="gAdd">Openings to add</button></p>';
  if (!st.reviewed)
    h +=
      '<p class="gnote">Review games with the engine (Overview) to see how you stand after move 10 in each opening.</p>';
  return h;
}

/* ---------- the tab ---------- */

const VIEWS = [
  ["overview", "Overview"],
  ["games", "Games"],
  ["openings", "Openings"],
];

export function renderGames() {
  let h = '<div class="h">Your chess.com games</div>';
  if (G.err) h += '<div class="card warn"><p style="color:var(--ink)">' + esc(G.err) + "</p></div>";
  if (G.busy || (G.msg && !G.stats))
    h +=
      '<div class="gbusy"><span>' +
      esc(G.msg || "Working…") +
      "</span>" +
      (G.busy ? '<button class="mini" id="gStop">Stop</button>' : "") +
      "</div>";
  if (!G.busy && (!G.games.length || G.form)) h += form();
  const st = G.stats;
  if (G.games.length && st && !G.form) {
    h +=
      '<div class="gtop"><div><b>' +
      esc(G.user) +
      "</b> · " +
      G.games.length.toLocaleString("en") +
      " games · fetched " +
      ago(G.fetched) +
      "</div>" +
      '<div class="gacts"><button class="mini" id="gUpdate"' +
      (G.busy ? " disabled" : "") +
      ">Get new games</button> " +
      '<button class="mini" id="gOther"' +
      (G.busy ? " disabled" : "") +
      ">Another player</button></div></div>";
    if (G.unsaved)
      h +=
        '<p class="gnote" style="margin:-4px 0 10px">This browser would not store this many games, so they will need fetching again next visit.</p>';
    h +=
      '<div class="gnav" role="group" aria-label="Games views">' +
      VIEWS.map(
        ([v, t]) => '<button data-gview="' + v + '" aria-pressed="' + (G.view === v) + '">' + t + "</button>",
      ).join("") +
      "</div>";
    h += filters(st);
    if (!st.n) h += '<div class="empty">No games match these filters.</div>';
    else if (G.view === "games") h += gamesList();
    else if (G.view === "openings") h += openings(st);
    else h += overview(st);
    h += '<div style="margin-top:14px"><button class="mini" id="gForget">Forget these games</button></div>';
  }
  pane.innerHTML = h;
  bind();
}

function bind() {
  const on = (id, ev, f) => {
    const el = document.getElementById(id);
    if (el) el[ev] = f;
  };
  on("gForm", "onsubmit", (ev) => {
    ev.preventDefault();
    fetchPlayer(document.getElementById("gUser").value, document.getElementById("gPeriod").value);
  });
  on("gCancelForm", "onclick", () => {
    G.form = false;
    G.err = "";
    renderRail();
  });
  on("gStop", "onclick", () => {
    G.msg = "Stopping…";
    stopFetch();
    renderRail();
  });
  on("gUpdate", "onclick", () => fetchPlayer(G.user));
  on("gOther", "onclick", () => {
    G.form = true;
    G.err = "";
    renderRail();
    const u = document.getElementById("gUser");
    if (u) {
      u.value = "";
      u.focus();
    }
  });
  on("gEng", "onclick", () => startReview(BATCH));
  on("gMissedPractise", "onclick", () => {
    const list = G.stats.missed.slice(0, 10).map(personalDrill).filter(Boolean);
    startDrills(list, { origin: "game", title: "Your missed punishments" });
  });
  on("gCopyAdd", "onclick", (ev) => copyAdd(ev.currentTarget));
  on("gEngStop", "onclick", stopReview);
  on("gRated", "onchange", (ev) => setFilter({ rated: ev.target.checked }));
  const forgetBtn = document.getElementById("gForget");
  if (forgetBtn)
    forgetBtn.onclick = () => {
      if (forgetBtn.getAttribute("data-armed") !== "1") {
        forgetBtn.setAttribute("data-armed", "1");
        forgetBtn.textContent = "Tap again to forget " + G.games.length + " games";
        forgetBtn.classList.add("danger");
        setTimeout(() => {
          forgetBtn.removeAttribute("data-armed");
          forgetBtn.textContent = "Forget these games";
          forgetBtn.classList.remove("danger");
        }, 4000);
        return;
      }
      forget();
    };
}

function setFilter(change) {
  Object.assign(G.filter, change);
  G.shown = PAGE;
  refreshStats();
  renderRail();
}

const CLICKABLE =
  "[data-gmissed],[data-gf],[data-gc],[data-gview],[data-glesson],[data-gdrill],[data-gdev],[data-gadd],[data-gmis],[data-ggame],[data-gfam],[data-gclear],[data-gmore]";

/** Clicks on the Games tab; returns true when the click was one of ours. */
export function gClick(ev) {
  const t = ev.target.closest(CLICKABLE);
  if (!t) return false;
  const st = G.stats;
  const val = (k) => t.getAttribute(k);
  if (t.hasAttribute("data-gmissed")) {
    const [gid, ply] = splitLast(val("data-gmissed"));
    const x = st && st.missed.find((m) => m.g.id === gid && m.ply === +ply);
    const d = x && personalDrill(x);
    if (d) startDrills([d], { origin: "game", title: "From your games" });
  } else if (t.hasAttribute("data-gf")) setFilter({ tc: val("data-gf") });
  else if (t.hasAttribute("data-gc")) setFilter({ color: val("data-gc") });
  else if (t.hasAttribute("data-gview")) {
    G.view = val("data-gview");
    renderRail();
    const to = t.hasAttribute("data-gjump") && document.getElementById(val("data-gjump"));
    if (to) to.scrollIntoView({ block: "start" });
  } else if (t.hasAttribute("data-glesson")) {
    const [op, line] = val("data-glesson").split("|");
    openLesson(op, line);
  } else if (t.hasAttribute("data-gdrill")) {
    openDrill(val("data-gdrill"));
  } else if (t.hasAttribute("data-gdev")) {
    const d = st && st.devs[val("data-gdev")];
    if (d) showDeviation(d);
  } else if (t.hasAttribute("data-gadd")) {
    const a = st && st.adds[val("data-gadd")];
    if (a) showGap(a);
  } else if (t.hasAttribute("data-gmis")) {
    const m = st && st.mistakes[val("data-gmis")];
    if (m) showMistake(m);
  } else if (t.hasAttribute("data-ggame")) {
    const g = G.games.find((x) => x.id === val("data-ggame"));
    if (g) openGame(g);
  } else if (t.hasAttribute("data-gfam")) {
    const [c, ...rest] = val("data-gfam").split("|");
    const fam = rest.join("|");
    showGames({ c, fam, label: fam + " as " + (c === "w" ? "White" : "Black") });
  } else if (t.hasAttribute("data-gclear")) {
    G.list = null;
    G.shown = PAGE;
    renderRail();
  } else if (t.hasAttribute("data-gmore")) {
    G.shown += PAGE;
    renderRail();
  }
  return true;
}
