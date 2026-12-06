/* ---------- running it ---------- */
import { gAggregate } from "./aggregate.js";
import { gAnalyse } from "./analyse.js";
import { CC_API, ccGet, ccMonth, ccRecord, ccSince } from "./chesscom.js";
import { ecoLoad } from "./eco.js";
import { repBuild } from "./repertoire.js";
import { G, GKEY, G_CAP } from "./state.js";
import { S } from "../state.js";
import { Store } from "../store.js";
import { renderRail } from "../ui/rail.js";
export function gRun(cb) {
  repBuild();
  ecoLoad();
  const list = G.games;
  let i = 0;
  (function chunk() {
    const t0 = Date.now();
    while (i < list.length && Date.now() - t0 < 40) {
      gAnalyse(list[i]);
      i++;
    }
    if (i < list.length) {
      G.msg = "Naming openings… " + i + " of " + list.length;
      gShow();
      setTimeout(chunk, 0);
      return;
    }
    gAggregate();
    if (cb) cb();
  })();
}
export function gSave() {
  G.unsaved = !Store.save(
    {
      v: 1,
      user: G.user,
      fetched: G.fetched,
      last: G.last,
      eng: G.eng,
      games: G.games.map(function (g) {
        return { id: g.id, c: g.c, r: g.r, tc: g.tc, t: g.t, rt: g.rt, me: g.me, or: g.or, on: g.on, m: g.m };
      }),
    },
    GKEY,
  );
}
export function gRestore() {
  Store.load(function (d) {
    if (!d || !Array.isArray(d.games) || !d.user) return;
    G.user = d.user;
    G.fetched = d.fetched || 0;
    G.last = d.last || "";
    G.eng = d.eng && typeof d.eng === "object" ? d.eng : {};
    G.games = d.games.filter(function (g) {
      return g && g.id && (g.c === "w" || g.c === "b");
    });
    gRun(function () {
      G.msg = "";
      renderRail();
    });
  }, GKEY);
}
export function gShow() {
  if (S.tab === "games") renderRail();
}

export function gFetch(user, period) {
  if (G.busy) return;
  user = String(user || "")
    .trim()
    .toLowerCase();
  if (!/^[a-z0-9_-]{2,40}$/.test(user)) {
    G.err = "That does not look like a chess.com username.";
    gShow();
    return;
  }
  const same = G.user === user && G.games.length > 0;
  // a period picked in the form is honoured (games already held are kept);
  // "Get new games" passes none and starts from the last month fetched
  const since = period ? ccSince(period) : same && G.last ? G.last : ccSince("3");
  G.busy = true;
  G.stop = false;
  G.err = "";
  G.msg = "Looking up " + user + "…";
  gShow();
  const fail = function (txt) {
    G.busy = false;
    G.msg = "";
    G.err = txt;
    gShow();
  };
  ccGet(CC_API + encodeURIComponent(user) + "/games/archives", function (err, j) {
    if (G.stop) {
      G.busy = false;
      G.msg = "";
      gShow();
      return;
    }
    if (err)
      return fail(
        err.code === 404
          ? "chess.com has no player called “" + user + "”."
          : err.code === 0
            ? "Could not reach chess.com. Check your connection. If this page is open inside a preview or sandbox that blocks outside requests, download it and open it in your browser instead."
            : "chess.com answered with an error (" + err.code + "). Try again in a minute.",
      );
    const urls = ((j && j.archives) || [])
      .filter(function (u) {
        return ccMonth(u) >= since;
      })
      .reverse(); // newest first
    if (!urls.length) {
      if (same) {
        G.busy = false;
        G.msg = "";
        G.fetched = Date.now();
        gSave();
        gShow();
        return;
      }
      return fail("No games found for " + user + " in that period.");
    }
    const got = [];
    let i = 0;
    const newest = ccMonth(urls[0]);
    (function next() {
      if (G.stop || i >= urls.length || got.length >= G_CAP) {
        finish();
        return;
      }
      const u = urls[i];
      G.msg = "Fetching " + ccMonth(u) + " (" + (i + 1) + " of " + urls.length + ") · " + got.length + " games";
      gShow();
      ccGet(u, function (e2, j2) {
        if (e2) {
          // keep what arrived rather than throwing it all away
          if (got.length) {
            G.err = "Stopped at " + ccMonth(u) + ": chess.com did not answer. Showing the games fetched so far.";
            finish();
          } else fail("Could not fetch " + ccMonth(u) + " from chess.com. Try again in a minute.");
          return;
        }
        ((j2 && j2.games) || []).forEach(function (x) {
          const r = ccRecord(x, user);
          if (r) got.push(r);
        });
        i++;
        next();
      });
    })();
    function finish() {
      const keep = same ? G.games.slice() : [],
        seen = {};
      got.concat(keep).forEach(function (g) {
        if (!seen[g.id]) seen[g.id] = g;
      }); // fresh copies win
      const all = Object.keys(seen).map(function (k) {
        return seen[k];
      });
      all.sort(function (a, b) {
        return b.t - a.t;
      });
      if (!same) G.eng = {};
      G.user = user;
      G.games = all.slice(0, G_CAP);
      G.fetched = Date.now();
      if (!G.last || newest > G.last || !same) G.last = newest;
      G.busy = false;
      G.stop = false;
      G.form = false;
      gSave();
      gRun(function () {
        G.msg = "";
        renderRail();
      });
    }
  });
}
