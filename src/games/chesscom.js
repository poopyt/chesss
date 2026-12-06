/* ---------- chess.com ---------- */
import { gPgnMoves } from "./moves.js";
import { G_DRAWS, G_MAXPLY } from "./state.js";
export const CC_API = "https://api.chess.com/pub/player/";
export function ccGet(url, cb, tries) {
  tries = tries || 0;
  let done = false;
  const fin = function (e, j) {
    if (done) return;
    done = true;
    cb(e, j);
  };
  try {
    fetch(url)
      .then(function (r) {
        if (r.status === 429 && tries < 3) {
          done = true;
          setTimeout(
            function () {
              ccGet(url, cb, tries + 1);
            },
            1500 * (tries + 1),
          );
          return null;
        }
        if (!r.ok) {
          fin({ code: r.status });
          return null;
        }
        return r.json().then(function (j) {
          fin(null, j);
        });
      })
      .catch(function (e) {
        fin({ code: 0, e: e });
      });
  } catch (e) {
    fin({ code: 0, e: e });
  }
}
export function ccMonth(url) {
  const m = /(\d{4})\/(\d{2})\/?$/.exec(url);
  return m ? m[1] + "/" + m[2] : "";
}
export function ccSince(period) {
  if (period === "all") return "0000/00";
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - (+period - 1));
  return d.getFullYear() + "/" + (d.getMonth() < 9 ? "0" : "") + (d.getMonth() + 1);
}
export function ccRecord(x, user) {
  if (!x || x.rules !== "chess" || !x.pgn) return null;
  if (x.initial_setup && x.initial_setup.split(" ")[0] !== "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR") return null;
  const w = x.white || {};
  const b = x.black || {};
  let c;
  if (String(w.username || "").toLowerCase() === user) c = "w";
  else if (String(b.username || "").toLowerCase() === user) c = "b";
  else return null;
  const my = c === "w" ? w : b,
    their = c === "w" ? b : w;
  return {
    id: x.url || x.uuid || x.end_time + ":" + their.username,
    c: c,
    r: my.result === "win" ? 1 : G_DRAWS.indexOf(my.result) >= 0 ? 0.5 : 0,
    tc: x.time_class || "",
    t: x.end_time || 0,
    rt: x.rated ? 1 : 0,
    me: my.rating || 0,
    or: their.rating || 0,
    on: their.username || "",
    m: gPgnMoves(x.pgn).slice(0, G_MAXPLY).join(" "),
  };
}
