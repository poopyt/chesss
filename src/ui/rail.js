/* ============================================================
   Rail
   ============================================================ */
import * as E from "../engine/index.js";
import { Analyzer, fmtCp, uciLineToSan, uciToMove, whiteCp } from "../analyzer.js";
import { opOfLesson, prog, reviewQueue } from "../course/progress.js";
import { BOOK, fenKey, groupIsOpen, groupKey, lessonList } from "../course/repertoire.js";
import { pane } from "../dom.js";
import { G } from "../games/state.js";
import { gClick, gCount, gCountTip, renderGames } from "../games/view.js";
import { positionKey } from "../games/moves.js";
import { SYMBOL } from "../games/review.js";
import { S } from "../state.js";
import { Store } from "../store.js";
import { boardPos, loadLine, renderBoard, reviewing } from "./board.js";
import { setCoach } from "./coach.js";
import { reviewAt, setMode } from "./controls.js";
import { showRefutation, whyHtml } from "./diagnosis.js";
import { canMoveNow, userMove } from "./interaction.js";
import { boardPanel } from "./explorer.js";
import { courseDrills } from "../course/drills.js";
import { dueDrills, drillPanel, lessonDrills, lessonDrillsDone, practiceList, startDrills } from "./drills.js";
import { focusBoard, lessonMoves, noteAt, startLesson, startOpening } from "./lesson.js";
import { persist } from "./session.js";
import { esc, escMoves, gPct, moveLabel } from "../util.js";
const TAB_IDS = { course: "tCourse", line: "tLine", ideas: "tIdeas", eng: "tEng", games: "tGames" };
export function renderRail() {
  for (const [tab, id] of Object.entries(TAB_IDS)) {
    const el = document.getElementById(id);
    el.setAttribute("aria-selected", S.tab === tab ? "true" : "false");
    el.tabIndex = S.tab === tab ? 0 : -1; // one tab stop for the strip; arrows move within it
  }
  pane.setAttribute("aria-labelledby", TAB_IDS[S.tab]);
  if (S.tab === "course") renderCourse();
  else if (S.tab === "line") renderLine();
  else if (S.tab === "ideas") renderIdeas();
  else if (S.tab === "games") renderGames();
  else renderEngine();
}
export function lessonRow(op, l, num, path) {
  const p = prog(l.id),
    cur = S.lesson && S.lesson.id === l.id;
  return (
    '<button class="lesson" data-lesson="' +
    l.id +
    '"' +
    (cur ? ' aria-current="true"' : "") +
    ' data-tip="' +
    esc(l.gist) +
    '" data-tiptitle="' +
    esc(l.name) +
    '">' +
    '<span class="n">' +
    num +
    "</span>" +
    '<span class="t">' +
    esc(l.name) +
    "<small>" +
    (path
      ? '<span class="pth">' + esc(path) + "</span> · " + esc(l.eco) + " " + esc(l.v)
      : esc(l.eco) + " · " + esc(l.v)) +
    "</small></span>" +
    (G.stats
      ? gCount(
          G.stats.lines[l.id] ? G.stats.lines[l.id].n : 0,
          gCountTip(l.id),
          G.stats.lines[l.id] && G.stats.lines[l.id].n >= 5,
        )
      : "") +
    '<span class="pips"><span class="pip ' +
    (p.learn ? "done" : cur && S.phase === "learn" ? "now" : "") +
    '">L</span>' +
    '<span class="pip ' +
    (p.test >= 80 ? "done" : cur && S.phase === "test" ? "now" : "") +
    '">T</span>' +
    (lessonDrills(op, l).length
      ? '<span class="pip ' +
        (lessonDrillsDone(op, l) ? "done" : cur && S.phase === "side" ? "now" : "") +
        '" title="drills: the mistakes to punish and the traps to avoid in this line">D</span>'
      : "") +
    "</span></button>"
  );
}
export function renderCourse() {
  let h = "";
  let totalLessons = 0;
  let totalDone = 0;
  BOOK.forEach(function (op) {
    op.lines.forEach(function (l) {
      totalLessons++;
      if (prog(l.id).test >= 80) totalDone++;
    });
  });
  if (totalLessons) {
    const pct = Math.round((100 * totalDone) / totalLessons);
    h +=
      '<div class="overall"><span class="n">' +
      totalDone +
      '</span> <span style="color:var(--ink3)">/ ' +
      totalLessons +
      "</span>" +
      '<div class="l">variations mastered across ' +
      BOOK.length +
      " openings</div>" +
      '<div class="barwrap"><i style="width:' +
      pct +
      '%"></i></div></div>';
  }
  // what to work on now, before the catalogue of everything
  const q = reviewQueue(6);
  const dd = dueDrills();
  if (q.length || dd.length) {
    const n = q.length + dd.length;
    h += '<div class="h">Review — ' + n + (q.length === 6 ? "+" : "") + " waiting</div>";
    if (dd.length)
      h +=
        '<button class="rev k-drill" data-drills-due="1"><span class="t">' +
        dd.length +
        " drill" +
        (dd.length === 1 ? "" : "s") +
        " to practise<small>" +
        esc(
          dd
            .slice(0, 3)
            .map((x) => x.d.name)
            .join(" \u00b7 "),
        ) +
        '</small></span><span class="w">' +
        dd.filter((x) => x.why === "failed").length +
        " missed last time \u00b7 " +
        dd.filter((x) => x.why === "due").length +
        " due</span></button>";
    q.forEach(function (r) {
      const missTxt = r.p.miss.length
        ? "missed " +
          r.p.miss
            .slice(0, 2)
            .map(function (m) {
              return esc(m.want);
            })
            .join(", ")
        : "";
      h +=
        '<button class="rev" data-review="' +
        r.line.id +
        '">' +
        '<span class="t">' +
        esc(r.line.name) +
        "<small>" +
        esc(r.op.name) +
        (r.line._group ? " · " + esc(r.line._group.label) : "") +
        "</small></span>" +
        '<span class="w">' +
        esc(r.why) +
        (missTxt ? " · " + missTxt : "") +
        "</span></button>";
    });
  }
  // the opening being studied comes before the catalogue: on a wide screen the
  // list of seven openings used to push its lessons below the bottom of the rail
  if (S.op) {
    const op = S.op;
    const list = lessonList(op);
    let done = 0;
    list.forEach(function (l) {
      if (prog(l.id).test >= 80) done++;
    });
    h += '<div class="h">' + escMoves(op.name) + " \u2014 lessons</div>";
    h += '<div class="progwrap"><i style="width:' + Math.round((100 * done) / list.length) + '%"></i></div>';
    const drills = practiceList(op, Infinity);
    if (drills.length) {
      const learnedN = drills.filter((x) => x.p.streak > 0).length;
      const waiting = drills.filter((x) => x.why !== "later").length;
      h +=
        '<button class="rev k-drill" data-practise="' +
        op.id +
        '"><span class="t">Drills: punish their mistakes, avoid the traps<small>' +
        drills.length +
        " in this opening \u00b7 " +
        learnedN +
        " learned</small></span>" +
        '<span class="w">' +
        (waiting ? "practise " + Math.min(waiting, 10) + " now" : "all learned \u00b7 practise again") +
        "</span></button>";
    }
    if (op._groups) {
      h += '<div class="split">Grouped by ' + escMoves(op._groupBy) + "</div>";
      let fam = null;
      op._groups.forEach(function (g, gi) {
        if (g.fam && g.fam !== fam) {
          fam = g.fam;
          h += '<div class="fam"><span>' + escMoves(fam) + "</span></div>";
        }
        let gdone = 0;
        g.lessons.forEach(function (l) {
          if (prog(l.id).test >= 80) gdone++;
        });
        const open = groupIsOpen(op, g),
          bid = "grp-" + op.id + "-" + gi;
        h +=
          '<button class="grp' +
          (S.lesson && S.lesson._group === g ? " cur" : "") +
          '" data-group="' +
          gi +
          '"' +
          ' aria-expanded="' +
          open +
          '" aria-controls="' +
          bid +
          '">' +
          '<span class="chev" aria-hidden="true"></span>' +
          '<span class="gm">' +
          esc(g.label) +
          '</span><span class="gn">' +
          esc(g.name) +
          "</span>" +
          (G.stats
            ? (function (c) {
                return gCount(
                  c ? c.n : 0,
                  c
                    ? c.n + " of your games reached " + g.name + ", scored " + gPct(c.pts, c.n) + "."
                    : "None of your fetched games reached " + g.name + ".",
                  false,
                );
              })(G.stats.groups[groupKey(op, g)])
            : "") +
          '<span class="gc' +
          (gdone === g.lessons.length ? " all" : "") +
          '" title="' +
          gdone +
          " of " +
          g.lessons.length +
          ' passed">' +
          gdone +
          "/" +
          g.lessons.length +
          "</span></button>";
        h +=
          '<div class="grp-body" id="' +
          bid +
          '"' +
          (open ? "" : " hidden") +
          ">" +
          (g.gist ? '<p class="gist">' + esc(g.gist) + "</p>" : "");
        g.lessons.forEach(function (l, i) {
          h += lessonRow(op, l, String(i + 1), l._path);
        });
        h += "</div>";
      });
    } else
      list.forEach(function (l, i) {
        h += lessonRow(op, l, i === 0 ? "MAIN" : String(i + 1), null);
      });
  }
  h += '<div class="h">' + (S.op ? "Switch opening" : "Choose an opening") + "</div>";
  BOOK.forEach(function (o) {
    const ol = lessonList(o);
    let od = 0;
    ol.forEach(function (l) {
      if (prog(l.id).test >= 80) od++;
    });
    const pct2 = ol.length ? Math.round((100 * od) / ol.length) : 0;
    h +=
      '<button class="pick" data-op="' +
      o.id +
      '"' +
      (S.op && S.op.id === o.id ? ' aria-current="true"' : "") +
      ">" +
      '<div class="nm">' +
      esc(o.name) +
      '</div><div class="mv">' +
      esc(o.opener) +
      "</div>" +
      '<div class="st">you play ' +
      (o.side === "black" ? "Black" : "White") +
      " · " +
      ol.length +
      " lessons · " +
      od +
      " passed" +
      (G.stats ? " · in " + (G.stats.ops[o.id] ? G.stats.ops[o.id].n : 0) + " of your games" : "") +
      "</div>" +
      '<div class="barwrap"><i style="width:' +
      pct2 +
      '%"></i></div></button>';
  });
  h +=
    '<div style="font-family:var(--mono);font-size:9.5px;letter-spacing:.06em;color:var(--ink3);margin:4px 0 2px">' +
    "progress " +
    Store.label() +
    "</div>";
  if (S.op) h += '<div style="margin-top:14px"><button class="mini" id="aReset">Reset all progress</button></div>';
  pane.innerHTML = h;
  const rb = document.getElementById("aReset");
  if (rb)
    rb.onclick = function () {
      if (rb.getAttribute("data-armed") !== "1") {
        rb.setAttribute("data-armed", "1");
        rb.textContent = "Tap again to erase everything";
        rb.className = "mini";
        rb.style.borderColor = "var(--rose)";
        rb.style.color = "var(--rose)";
        setTimeout(function () {
          if (rb) {
            rb.removeAttribute("data-armed");
            rb.textContent = "Reset all progress";
            rb.style.borderColor = "";
            rb.style.color = "";
          }
        }, 4000);
        return;
      }
      S.progress = {};
      S.saved = null;
      Store.clear();
      persist();
      renderRail();
      setCoach("Progress cleared", "Every lesson is back to the start.", "ok");
    };
}
/** The book node for the position on screen: the live one, or where the
    line had got to at the move being looked at. */
function lineNode() {
  if (!reviewing()) return S.node;
  let n = S.op ? S.op._tree : null;
  for (let i = 0; i < S.review && n; i++) n = n.kids[S.path[i].san] || null;
  return n;
}
/** Plies from the start to the position on screen. */
const shownPly = () => (reviewing() ? S.review : S.path.length);

function trapCards(P) {
  if (!S.op || S.mode === "course") return "";
  return (S.op._traps[fenKey(P)] || [])
    .map(
      (t) =>
        '<div class="card warn"><h3>' +
        esc(t.name) +
        "</h3><p>" +
        esc(t.why) +
        '</p><div class="movesx">' +
        esc(t.bad) +
        (t.pun ? " " + esc(t.pun) : "") +
        "</div></div>",
    )
    .join("");
}

function movesSoFar() {
  let h = '<div class="h">' + (S.game ? "Your game" : "Moves so far") + '</div><div class="score">';
  if (!S.path.length) h += '<span class="empty">Starting position.</span>';
  const shown = shownPly() - 1;
  const game = S.game;
  for (let i = 0; i < S.path.length; i++) {
    if (i % 2 === 0) h += '<span class="mn">' + (i / 2 + 1) + ".</span>";
    const mark = game && game.marks.get(i);
    const dev = game && game.a.dev && game.a.dev.ply === i;
    let cls = "mv2";
    let title = "";
    if (mark) {
      cls += " m-" + mark.kind;
      title = mark.kind + (mark.best ? ", the engine prefers " + mark.best : "");
    }
    if (dev) {
      cls += " m-dev";
      title = (title ? title + "; " : "") + "left the course here";
    }
    h +=
      '<button class="' +
      cls +
      '" data-ply="' +
      (i + 1) +
      '"' +
      (i === shown ? ' aria-current="true"' : "") +
      (title ? ' title="' + esc(title) + '"' : "") +
      ">" +
      esc(S.path[i].san) +
      (mark ? SYMBOL[mark.kind] : "") +
      "</button> ";
  }
  h += "</div>";
  if (game)
    h +=
      '<p class="gnote">Pick a move to see the position after it. A move of your own on the board leaves the game and explores from there.</p>';
  return h;
}

function lessonScore(hide) {
  const mv = lessonMoves();
  let h = '<div class="h">' + escMoves(S.lesson.name) + "</div>";
  if (hide) return h + '<div class="empty">Hidden during the test.</div>';
  h += '<div class="score">';
  for (let j = 0; j < mv.length; j++) {
    if (j % 2 === 0) h += '<span class="mn">' + (j / 2 + 1) + ".</span>";
    h += '<span class="mv2' + (j < S.path.length ? "" : " masked") + '">' + esc(mv[j]) + "</span> ";
    const n = noteAt(j);
    if (n && j < S.path.length)
      h += '<span class="note"><b>' + moveLabel(j) + " " + esc(mv[j]) + "</b>" + esc(n) + "</span>";
  }
  return h + "</div>";
}

function continuations() {
  const cur = lineNode();
  const kids = cur ? cur.order : [];
  let h = '<div class="h">Continuations from here</div>';
  if (!cur) return h + '<div class="empty">Off book.</div>';
  if (!kids.length) return h + '<div class="empty">End of the line.</div>';
  for (const san of kids) {
    const k = cur.kids[san];
    const names = k.lines.map((id) => S.op._byId[id].name);
    h +=
      '<button class="br" data-go="' +
      esc(san) +
      '"><span class="san">' +
      esc(san) +
      "</span>" +
      '<span><span class="nmx">' +
      esc(k.lines.length === 1 ? names[0] : k.lines.length + " variations") +
      "</span>" +
      '<span class="sub">' +
      esc(k.lines.length === 1 ? S.op._byId[k.lines[0]].gist : names.slice(0, 3).join(" \u00b7 ")) +
      "</span></span></button>";
  }
  return h;
}

/* What you, and your opponents, played from the position on screen in your
   fetched games (with the Games tab's filters), and how it went. */
function yourGames(P) {
  const key = positionKey(P);
  const id = G.ctx.intern.get(key);
  const at = id === undefined ? null : G.stats.explorer.get(id);
  const filtered = G.filter.tc !== "all" || G.filter.color !== "all" || G.filter.rated;
  const note = filtered ? ' <span class="xf">(filtered on the Games tab)</span>' : "";
  if (!at)
    return (
      '<div class="h">In your games</div><div class="empty">None of your games reached this position.' + note + "</div>"
    );
  const ply = shownPly();
  const playable = S.mode === "explore" || S.mode === "board";
  let h = "";
  for (const c of ["w", "b"]) {
    const moves = [...at[c].entries()].sort((x, y) => y[1].n - x[1].n);
    if (!moves.length) continue;
    const total = moves.reduce((t, [, mv]) => t + mv.n, 0);
    const mine = (P.turn === E.WHITE) === (c === "w");
    const course = G.ctx.rep.byKey[c === "w" ? "white" : "black"][key];
    h +=
      '<div class="h">In your games as ' +
      (c === "w" ? "White" : "Black") +
      " \u00b7 " +
      total +
      '</div><p class="xnote">' +
      (mine ? "What you played here" : "What your opponents played here") +
      ", and how you scored" +
      note +
      "</p>";
    for (const [uci, mv] of moves.slice(0, 8)) {
      const tag = course && course.kids[uci] ? '<span class="gtag in">course</span>' : "";
      const inner =
        '<span class="xsan">' +
        esc(moveLabel(ply) + mv.san) +
        '</span><span class="xbar"><i style="width:' +
        Math.round((100 * mv.n) / total) +
        '%"></i></span><span class="xn">' +
        mv.n +
        '</span><span class="xs">' +
        gPct(mv.pts, mv.n) +
        "</span>" +
        tag;
      h += playable
        ? '<button class="xrow" data-xmove="' + uci + '" title="Play it on the board">' + inner + "</button>"
        : '<div class="xrow">' + inner + "</div>";
    }
  }
  return h;
}

export function renderLine() {
  const hide = S.mode === "course" && S.phase === "test" && !S.finished;
  const P = boardPos();
  let h = trapCards(P) + movesSoFar();
  if (S.mode === "board") h += boardPanel(P);
  else if (S.mode === "course" && S.phase === "side" && S.drill) h += drillPanel();
  else if (S.mode === "course" && S.lesson) h += lessonScore(hide);
  else if (S.op) h += continuations();
  else if (!G.stats)
    h +=
      '<div class="empty">Pick an opening on the Course tab for its book moves, or fetch your games on the Games tab to see what you play.</div>';
  if (G.stats && G.ctx && !hide) h += yourGames(P);
  pane.innerHTML = h;
}
export function renderIdeas() {
  if (!S.op) {
    pane.innerHTML = '<div class="empty">Pick an opening on the Course tab.</div>';
    return;
  }
  const o = S.op;
  let h = "";
  h += '<div class="h">The opening</div><p style="font-family:var(--serif);font-size:15px">' + esc(o.summary) + "</p>";
  const lg = S.lesson && S.lesson._group;
  if (lg && lg.gist)
    h +=
      '<div class="h">' +
      escMoves(lg.label + " · " + lg.name) +
      '</div><p style="font-size:13px;color:var(--ink2)">' +
      esc(lg.gist) +
      "</p>";
  if (S.lesson)
    h +=
      '<div class="h">' +
      escMoves(S.lesson.name) +
      ' <span style="color:var(--ink3)">' +
      esc(S.lesson.eco) +
      " " +
      S.lesson.v +
      '</span></div><p style="font-size:13px;color:var(--ink2)">' +
      esc(S.lesson.gist) +
      "</p>";
  h += '<div class="h">Key ideas</div><ul class="ideas">';
  o.ideas.forEach(function (x) {
    h += "<li>" + esc(x) + "</li>";
  });
  h += "</ul>";
  h +=
    '<div class="h">Plans</div><dl class="kv"><dt>Structure</dt><dd>' +
    esc(o.structure) +
    "</dd>" +
    "<dt>White</dt><dd>" +
    esc(o.plans.white) +
    "</dd><dt>Black</dt><dd>" +
    esc(o.plans.black) +
    "</dd></dl>";
  h +=
    '<div class="h">Common mistake</div><div class="card warn"><p style="color:var(--ink)">' +
    esc(o.pitfall) +
    "</p></div>";
  // the drills first, then what is worth knowing but not drilled
  const drillIds = new Set(
    courseDrills()
      .filter((d) => d.op === o)
      .map((d) => d.t),
  );
  const sections = [
    ["Drills: their mistakes and your traps", (t) => drillIds.has(t)],
    ["Easy wins: several moves punish these", (t) => t.kind === "easy"],
    ["Inaccuracies to exploit", (t) => t.kind === "inaccuracy"],
    ["Practical tries", (t) => t.kind === "practical"],
    ["Awaiting verification", (t) => !drillIds.has(t) && (t.kind || "forced") === "forced"],
  ];
  for (const [title, test] of sections) {
    const list = (o.traps || []).filter(test);
    if (!list.length) continue;
    h += '<div class="h">' + title + "</div>";
    for (const t of list) {
      h +=
        '<div class="cite"><div class="w">' +
        esc(t.name) +
        '</div><div class="a">' +
        (t.pre.split(" ").length % 2 === 0 ? "White" : "Black") +
        " errs with " +
        esc(t.bad) +
        "</div>" +
        '<div class="n">' +
        esc(t.why) +
        (t.caveat ? '<span class="drill-caveat">' + esc(t.caveat) + "</span>" : "") +
        "</div>" +
        '<button class="mini" data-setup="' +
        esc(t.name) +
        '" style="margin-top:6px">Show me</button></div>';
    }
  }
  h += '<div class="h">Sources</div>';
  o.reading.forEach(function (r) {
    h +=
      '<div class="cite"><div class="w">' +
      esc(r.work) +
      '</div><div class="a">' +
      esc(r.author) +
      '</div><div class="n">' +
      esc(r.note) +
      "</div></div>";
  });
  pane.innerHTML = h;
}
export let analyseJob = null;
export function renderEngine() {
  // a re-render means the position (or the tab) moved on: the deep search
  // running for the old one would only block the queue behind it
  Analyzer.cancel(analyseJob);
  analyseJob = null;
  // everything here is about the position on screen, which may be one the
  // student has stepped back to
  const P = boardPos();
  const ply = reviewing() ? S.review : S.path.length;
  const testing = S.mode === "course" && S.phase === "test" && !S.finished;
  let h = '<div class="h">Engine</div>';
  h +=
    '<div class="eng-row"><span class="k">Backend</span><span class="v">' +
    (Analyzer.isSF() ? "Stockfish 10 (wasm/asm)" : "built-in fallback") +
    "</span></div>";
  h +=
    '<div class="eng-row"><span class="k">Status</span><span class="v">' +
    (Analyzer.ready() ? "ready" : "loading\u2026") +
    "</span></div>";
  h += '<div class="eng-row"><span class="k">Eval (White)</span><span class="v">' + fmtCp(S.lastEval) + "</span></div>";
  h +=
    '<div class="eng-row"><span class="k">Side to move</span><span class="v">' +
    (P.turn === E.WHITE ? "White" : "Black") +
    "</span></div>";
  h += '<div class="pv" style="font-size:10.5px">' + esc(P.fen()) + "</div>";
  h += testing
    ? '<p class="empty">Analysis is hidden during a test: it would give the answer away.</p>'
    : '<div style="margin-top:14px"><button class="btn" id="bAnalyse">Analyse (depth 18)</button></div><div id="analysis"></div>';
  pane.innerHTML = h;
  const b = document.getElementById("bAnalyse");
  if (b)
    b.onclick = function () {
      const out = document.getElementById("analysis");
      out.innerHTML = '<div class="pv">calculating\u2026</div>';
      const fen = P.fen(),
        turn = P.turn;
      Analyzer.cancel(analyseJob);
      analyseJob = Analyzer.go(fen, { depth: Analyzer.isSF() ? 18 : 5 }, function (res) {
        const san = uciLineToSan(fen, res.pv && res.pv.length ? res.pv : [res.best], 10);
        const start = ply;
        let txt = "";
        san.forEach(function (s, i) {
          const idx = start + i;
          if (idx % 2 === 0) txt += Math.floor(idx / 2) + 1 + ". ";
          else if (i === 0) txt += Math.floor(idx / 2) + 1 + "... ";
          txt += s + " ";
        });
        out.innerHTML =
          '<div class="eng-row"><span class="k">Best</span><span class="v">' +
          esc(san[0] || "\u2014") +
          "</span></div>" +
          '<div class="eng-row"><span class="k">Score</span><span class="v">' +
          fmtCp(whiteCp(res, turn)) +
          " (White)</span></div>" +
          '<div class="eng-row"><span class="k">Depth</span><span class="v">' +
          res.depth +
          "</span></div>" +
          '<div class="pv">' +
          esc(txt.trim()) +
          "</div>";
      });
    };
}
function onRailClick(ev) {
  if (gClick(ev)) return;
  if (ev.target.closest("[data-drills-due]")) {
    startDrills(
      dueDrills().map((x) => x.d),
      { origin: "review", title: "Drills due" },
    );
    return;
  }
  const pr = ev.target.closest("[data-practise]");
  if (pr) {
    const op = BOOK.find((o) => o.id === pr.getAttribute("data-practise"));
    startDrills(
      practiceList(op).map((x) => x.d),
      { origin: "practice", op },
    );
    return;
  }
  const rv = ev.target.closest("[data-review]");
  if (rv) {
    const rid = rv.getAttribute("data-review"),
      rop = opOfLesson(rid);
    if (rop) startLesson(rop.id, rid, "test");
    return;
  }
  const p = ev.target.closest("[data-op]");
  if (p) {
    startOpening(p.getAttribute("data-op"));
    return;
  }
  const gb = ev.target.closest("[data-group]");
  if (gb) {
    const grp = S.op && S.op._groups && S.op._groups[+gb.getAttribute("data-group")];
    if (!grp) return;
    // folded in place, without a re-render, so the list does not jump
    const open = gb.getAttribute("aria-expanded") !== "true";
    S.groupOpen[groupKey(S.op, grp)] = open;
    gb.setAttribute("aria-expanded", open ? "true" : "false");
    const body = document.getElementById(gb.getAttribute("aria-controls"));
    if (body) body.hidden = !open;
    return;
  }
  const l = ev.target.closest("[data-lesson]");
  if (l) {
    const id = l.getAttribute("data-lesson"),
      pr = prog(id);
    const ph = !pr.learn
      ? "learn"
      : pr.test < 80
        ? "test"
        : lessonDrills(S.op, S.op._byId[id]).length && !lessonDrillsDone(S.op, S.op._byId[id])
          ? "side"
          : "learn";
    startLesson(S.op.id, id, ph);
    return;
  }
  const g = ev.target.closest("[data-go],[data-xmove]");
  if (g) {
    const P = boardPos();
    const m = g.hasAttribute("data-go")
      ? P.moveFromSan(g.getAttribute("data-go"))
      : uciToMove(P, g.getAttribute("data-xmove"));
    if (m && (S.mode === "explore" || S.mode === "board" || (S.mode === "play" && canMoveNow()))) userMove(m);
    return;
  }
  const ol = ev.target.closest("[data-open-lesson]");
  if (ol) {
    const [opId, lineId] = ol.getAttribute("data-open-lesson").split("|");
    const pr = prog(lineId);
    S.tab = "course";
    startLesson(opId, lineId, pr.learn ? "test" : "learn");
    return;
  }
  const pl = ev.target.closest("[data-ply]");
  // clicking a move in the list steps the board back to it, in any mode —
  // non-destructive, so Forward (or the panel button) returns to the game
  if (pl) {
    reviewAt(+pl.getAttribute("data-ply"));
    focusBoard();
    return;
  }
  const su = ev.target.closest("[data-setup]");
  if (su) {
    const nm = su.getAttribute("data-setup");
    let tr = null;
    (S.op.traps || []).forEach(function (x) {
      if (x.name === nm) tr = x;
    });
    if (tr) showTrapSetup(tr);
  }
}
export function initRail() {
  pane.addEventListener("click", onRailClick);
}
/* A drilled mistake set up on the board in Explore, about to be played. */
export function showTrapSetup(tr) {
  setMode("explore");
  loadLine(tr.pre.trim().split(/\s+/));
  S.orient = tr.pre.trim().split(/\s+/).length % 2 === 0 ? "white" : "black";
  renderBoard();
  S.tab = "line";
  renderRail();
  const verb =
    { positional: "is the inaccuracy", practical: "is the tempting mistake" }[tr.kind] || "is the losing try";
  setCoach(
    tr.name,
    "It is " + (S.pos.turn === E.WHITE ? "White" : "Black") + " to move. <b>" + esc(tr.bad) + "</b> " + verb + ".",
    "err",
    null,
    '<button class="mini go" id="aPlayTrap">Play the refutation</button>',
    whyHtml(null, tr),
    "",
  );
  const b = document.getElementById("aPlayTrap");
  if (b)
    b.onclick = function () {
      showRefutation(tr, tr.bad);
    };
}
