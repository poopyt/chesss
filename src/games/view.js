/* ---------- the Games tab ---------- */
import { prog } from "../course/progress.js";
import { fmtPath } from "../course/repertoire.js";
import { pane } from "../dom.js";
import { gOpenDrill, gOpenLesson, gShowPosition } from "./actions.js";
import { gAggregate, gRecs, gTrapDrill } from "./aggregate.js";
import { gEngineCheck, gEngineStop, gEngineTodo, gVerdict } from "./engine-check.js";
import { repBook } from "./repertoire.js";
import { gFetch } from "./run.js";
import { G, GKEY, G_CAP } from "./state.js";
import { S } from "../state.js";
import { Store } from "../store.js";
import { renderRail, showTrapSetup } from "../ui/rail.js";
import { esc, moveLabel } from "../util.js";
export function gPct(pts, n) {
  return n ? Math.round((100 * pts) / n) + "%" : "—";
}
export function gN(n) {
  return n + (n === 1 ? " game" : " games");
}
export function gAgo(ms) {
  const s = Math.max(0, (Date.now() - ms) / 1000);
  if (s < 90) return "just now";
  if (s < 5400) return Math.round(s / 60) + " min ago";
  if (s < 129600) return Math.round(s / 3600) + " h ago";
  return Math.round(s / 86400) + " days ago";
}
export function gPathTxt(d) {
  return d.path.length ? fmtPath(d.path, 0) : "the start";
}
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
        repBook(c.top.dev.node).join(" or ") +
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
export function gRow(r) {
  const d = r.d;
  let h;
  const cls = "rev k-" + r.kind;
  let attr = "";
  if (r.kind === "me") {
    const ls = d.lesson;
    if (ls) attr = ' data-glesson="' + ls.op.id + "|" + ls.line.id + '"';
    // name the lesson when the games had got that far, else the course
    const where = ls ? (Object.keys(d.lc).length ? ls.line.name : ls.op.name) : "";
    h =
      '<span class="t">You play ' +
      esc(moveLabel(d.ply) + d.san) +
      "<small>" +
      (where ? esc(where) + " · " : "") +
      "after " +
      esc(gPathTxt(d)) +
      "</small></span>" +
      '<span class="w">' +
      gN(d.n) +
      " · scored " +
      gPct(d.pts, d.n) +
      " · the course plays " +
      esc(repBook(d.node).join(" or ")) +
      (d.trap && !d.trap.t._opponentErrs ? " · known trap: " + esc(d.trap.t.name) : "") +
      "</span>" +
      (G.eng[d.ek] != null ? '<span class="w">' + gVerdict(G.eng[d.ek]) + "</span>" : "");
  } else if (r.kind === "learn") {
    attr = ' data-glesson="' + r.op.id + "|" + r.line.id + '"';
    const p = prog(r.line.id);
    h =
      '<span class="t">' +
      esc(r.line.name) +
      "<small>" +
      esc(r.op.name) +
      "</small></span>" +
      '<span class="w">reached in ' +
      gN(r.c.n) +
      " · scored " +
      gPct(r.c.pts, r.c.n) +
      " · " +
      (p.last != null ? "last test " + p.last + "%" : p.learn ? "never tested" : "not learned yet") +
      "</span>";
  } else if (r.kind === "trap") {
    const dr = gTrapDrill(d);
    attr = dr
      ? ' data-gdrill="' + dr.op.id + "|" + dr.line.id + "|" + dr.idx + '"'
      : ' data-gtrap="' + esc(d.key) + '"';
    h =
      '<span class="t">Opponents play ' +
      esc(moveLabel(d.ply) + d.san) +
      "<small>" +
      esc(d.trap.t.name) +
      " · after " +
      esc(gPathTxt(d)) +
      "</small></span>" +
      '<span class="w">' +
      gN(d.n) +
      " · you scored " +
      gPct(d.pts, d.n) +
      " · drill the punishment</span>";
  } else if (r.kind === "opp") {
    attr = ' data-gpos="' + esc(d.key) + '"';
    h =
      '<span class="t">Not covered: ' +
      esc(moveLabel(d.ply) + d.san) +
      "<small>after " +
      esc(gPathTxt(d)) +
      "</small></span>" +
      '<span class="w">' +
      gN(d.n) +
      " · you scored " +
      gPct(d.pts, d.n) +
      " · the course expects " +
      esc(repBook(d.node).join(" or ")) +
      "</span>";
  } else {
    const f = r.f;
    return (
      '<div class="rev k-gap static"><span class="t">' +
      esc(f.name) +
      "<small>as " +
      (f.c === "w" ? "White" : "Black") +
      " · Kibitz has no lessons for it yet</small></span>" +
      '<span class="w">' +
      gN(f.un) +
      " outside the course · scored " +
      gPct(f.pts, f.n) +
      "</span></div>"
    );
  }
  return '<button class="' + cls + '"' + attr + ">" + h + "</button>";
}
export function gList(rows, first) {
  if (!rows.length) return '<div class="empty">Nothing here.</div>';
  let h = "";
  rows.slice(0, first).forEach(function (r) {
    h += gRow(r);
  });
  if (rows.length > first) {
    h += '<details class="gmore"><summary>' + (rows.length - first) + " more</summary>";
    rows.slice(first).forEach(function (r) {
      h += gRow(r);
    });
    h += "</details>";
  }
  return h;
}
export function gFamilies(c) {
  const st = G.stats,
    fams = Object.keys(st.fams[c])
      .map(function (k) {
        return st.fams[c][k];
      })
      .sort(function (a, b) {
        return b.n - a.n;
      });
  if (!fams.length) return '<div class="empty">No games.</div>';
  let h = "";
  fams.forEach(function (f) {
    const tag =
      f.cov / f.n >= 0.5 ? '<span class="gtag in">course</span>' : f.cov ? '<span class="gtag part">partly</span>' : "";
    h +=
      '<details class="gfam"><summary><span class="gfn">' +
      esc(f.name) +
      "</span>" +
      tag +
      '<span class="gfc">' +
      f.n +
      '</span><span class="gfs">' +
      gPct(f.pts, f.n) +
      "</span></summary>";
    Object.keys(f.vars)
      .map(function (k) {
        return f.vars[k];
      })
      .sort(function (a, b) {
        return b.n - a.n;
      })
      .forEach(function (v) {
        const nm = v.name.indexOf(f.name) === 0 ? v.name.slice(f.name.length).replace(/^[:,]\s*/, "") : v.name;
        h +=
          '<div class="gvar"><span class="gve">' +
          esc(v.eco) +
          '</span><span class="gvn">' +
          esc(nm || "main line") +
          "</span>" +
          '<span class="gfc">' +
          v.n +
          '</span><span class="gfs">' +
          gPct(v.pts, v.n) +
          "</span></div>";
      });
    h += "</details>";
  });
  return h;
}
export function gForm() {
  const h =
    '<form class="gform" id="gForm" autocomplete="off">' +
    '<label class="glbl" for="gUser">chess.com username</label>' +
    '<div class="grow"><input id="gUser" class="ginp" type="text" autocapitalize="off" spellcheck="false" placeholder="your username" value="' +
    esc(G.user || "") +
    '">' +
    '<select id="gPeriod" class="sel-lvl" aria-label="How far back">' +
    '<option value="1">last month</option><option value="3" selected>last 3 months</option>' +
    '<option value="6">last 6 months</option><option value="12">last 12 months</option><option value="all">all time</option></select></div>' +
    '<button class="mini go" type="submit">Fetch my games</button>' +
    (G.games.length ? ' <button class="mini" type="button" id="gCancelForm">Cancel</button>' : "") +
    '<p class="gnote">Reads your public game archive from chess.com\'s open API: no login, and only the username is sent. ' +
    "Standard chess only, up to the " +
    G_CAP.toLocaleString("en") +
    " most recent games. " +
    (G.games.length ? "Fetching another player replaces " + esc(G.user) + "'s games." : "") +
    "</p></form>";
  return h;
}
export function renderGames() {
  let h = '<div class="h">Your chess.com games</div>';
  if (G.err) h += '<div class="card warn"><p style="color:var(--ink)">' + esc(G.err) + "</p></div>";
  if (G.busy || (G.msg && !G.stats)) {
    h +=
      '<div class="gbusy"><span>' +
      esc(G.msg || "Working…") +
      "</span>" +
      (G.busy ? '<button class="mini" id="gStop">Stop</button>' : "") +
      "</div>";
  }
  if (!G.busy && (!G.games.length || G.form)) h += gForm();
  const st = G.stats;
  if (G.games.length && st && !G.form) {
    h +=
      '<div class="gtop"><div><b>' +
      esc(G.user) +
      "</b> · " +
      G.games.length.toLocaleString("en") +
      " games · fetched " +
      gAgo(G.fetched) +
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
    const tcs = ["bullet", "blitz", "rapid", "daily"].filter(function (t) {
      return st.tc[t];
    });
    if (tcs.length > 1) {
      h +=
        '<div class="gseg" role="group" aria-label="Time control">' +
        '<button data-gf="all" aria-pressed="' +
        (G.filter === "all") +
        '">all ' +
        G.games.length +
        "</button>";
      tcs.forEach(function (t) {
        h += '<button data-gf="' + t + '" aria-pressed="' + (G.filter === t) + '">' + t + " " + st.tc[t] + "</button>";
      });
      h += "</div>";
    }
    if (!st.n) {
      pane.innerHTML = h + '<div class="empty">No games with this time control.</div>';
      gBind();
      return;
    }
    h +=
      '<div class="gsum">' +
      "<div><b>" +
      st.col.w.n +
      "</b><span>as White · " +
      gPct(st.col.w.pts, st.col.w.n) +
      "</span></div>" +
      "<div><b>" +
      st.col.b.n +
      "</b><span>as Black · " +
      gPct(st.col.b.pts, st.col.b.n) +
      "</span></div>" +
      "<div><b>" +
      gPct(st.covered, st.n) +
      "</b><span>reached the course</span></div>" +
      "<div><b>" +
      gPct(st.named, st.n) +
      "</b><span>opening named</span></div></div>";
    const recs = gRecs(st);
    h += '<div class="h">Work on these</div>';
    h += recs.length
      ? gList(recs, 6)
      : '<div class="empty">Nothing stands out yet. Fetch more games, or keep playing the course lines.</div>';
    const todo = gEngineTodo(),
      run = G.engRun;
    if (run || todo.length) {
      h +=
        '<div class="geng">' +
        (run
          ? "<span>Engine: checking your move " +
            (run.i + 1) +
            " of " +
            run.n +
            '…</span> <button class="mini" id="gEngStop">Stop</button>'
          : '<button class="mini go" id="gEng">Check ' +
            todo.length +
            " of your own deviations with the engine</button>" +
            '<span class="gnote">Says whether each move you play instead of the course move actually loses anything.</span>') +
        "</div>";
    }
    h += '<div class="h">Where you leave the course</div>';
    h += gList(
      st.devMe.map(function (d) {
        return { kind: "me", d: d };
      }),
      5,
    );
    h += '<div class="h">Where opponents leave it</div>';
    h += gList(
      st.devOpp.map(function (d) {
        return { kind: d.trap ? "trap" : "opp", d: d };
      }),
      5,
    );
    h += '<div class="h">Openings Kibitz does not teach yet</div>';
    h += gList(
      st.gaps
        .filter(function (f) {
          return f.name !== "Unnamed";
        })
        .map(function (f) {
          return { kind: "gap", f: f };
        }),
      5,
    );
    h += '<div class="h">All your openings · as White</div>' + gFamilies("w");
    h += '<div class="h">All your openings · as Black</div>' + gFamilies("b");
    h +=
      '<p class="gnote">The counters beside each lesson on the Course tab count the games that reached that line: ' +
      "they followed it at least as far as the move that sets it apart from the other lessons.</p>";
    h += '<div style="margin-top:12px"><button class="mini" id="gForget">Forget these games</button></div>';
  }
  pane.innerHTML = h;
  gBind();
}
export function gBind() {
  const f = document.getElementById("gForm");
  if (f)
    f.onsubmit = function (ev) {
      ev.preventDefault();
      gFetch(document.getElementById("gUser").value, document.getElementById("gPeriod").value);
    };
  let b;
  if ((b = document.getElementById("gCancelForm")))
    b.onclick = function () {
      G.form = false;
      G.err = "";
      renderRail();
    };
  if ((b = document.getElementById("gStop")))
    b.onclick = function () {
      G.stop = true;
      G.msg = "Stopping…";
      renderRail();
    };
  if ((b = document.getElementById("gUpdate")))
    b.onclick = function () {
      gFetch(G.user);
    };
  if ((b = document.getElementById("gOther")))
    b.onclick = function () {
      G.form = true;
      G.err = "";
      renderRail();
      const u = document.getElementById("gUser");
      if (u) {
        u.value = "";
        u.focus();
      }
    };
  if ((b = document.getElementById("gEng"))) b.onclick = gEngineCheck;
  if ((b = document.getElementById("gEngStop"))) b.onclick = gEngineStop;
  if ((b = document.getElementById("gForget")))
    b.onclick = function () {
      if (b.getAttribute("data-armed") !== "1") {
        b.setAttribute("data-armed", "1");
        b.textContent = "Tap again to forget " + G.games.length + " games";
        b.style.borderColor = "var(--rose)";
        b.style.color = "var(--rose)";
        setTimeout(function () {
          if (b) {
            b.removeAttribute("data-armed");
            b.textContent = "Forget these games";
            b.style.borderColor = "";
            b.style.color = "";
          }
        }, 4000);
        return;
      }
      gEngineStop();
      G.user = null;
      G.games = [];
      G.eng = {};
      G.stats = null;
      G.last = "";
      G.fetched = 0;
      G.err = "";
      G.form = false;
      G.filter = "all";
      Store.clear(GKEY);
      renderRail();
    };
}
/* clicks on findings; returns true when the click was one */
export function gClick(ev) {
  let t;
  if ((t = ev.target.closest("[data-gf]"))) {
    G.filter = t.getAttribute("data-gf");
    gAggregate();
    renderRail();
    return true;
  }
  if ((t = ev.target.closest("[data-glesson]"))) {
    const p = t.getAttribute("data-glesson").split("|");
    gOpenLesson(p[0], p[1]);
    return true;
  }
  if ((t = ev.target.closest("[data-gdrill]"))) {
    const q = t.getAttribute("data-gdrill").split("|");
    gOpenDrill(q[0], q[1], +q[2]);
    return true;
  }
  if ((t = ev.target.closest("[data-gpos]"))) {
    const d = G.stats && G.stats.devs[t.getAttribute("data-gpos")];
    if (d) gShowPosition(d);
    return true;
  }
  if ((t = ev.target.closest("[data-gtrap]"))) {
    const d2 = G.stats && G.stats.devs[t.getAttribute("data-gtrap")];
    if (d2 && d2.trap) {
      S.op = d2.trap.op;
      showTrapSetup(d2.trap.t);
    }
    return true;
  }
  return false;
}
