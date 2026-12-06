/* chess.com's public API (https://www.chess.com/news/view/published-data-api).
   No key and no login: only the username is sent. Requests go one at a time,
   as chess.com asks of clients, and every one has a timeout and can be
   aborted, so Stop works even while a request hangs. */
import { normSan, pgnMoves } from "./moves.js";

export const API = "https://api.chess.com/pub/player/";
/** Plies kept per game. The deepest named opening is 36, the longest lesson 30. */
export const MAX_PLY = 40;
const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
const DRAWS = new Set(["agreed", "repetition", "stalemate", "insufficient", "50move", "timevsinsufficient"]);

/** A failed request. status: the HTTP status, 0 for a network failure or
    timeout, -1 when the caller aborted. */
export class ApiError extends Error {
  constructor(status, message) {
    super(message || "chess.com request failed (" + status + ")");
    this.name = "ApiError";
    this.status = status;
  }
}

const aborted = () => new ApiError(-1, "aborted");

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal && signal.aborted) return reject(aborted());
    const t = setTimeout(resolve, ms);
    if (signal)
      signal.addEventListener(
        "abort",
        () => {
          clearTimeout(t);
          reject(aborted());
        },
        { once: true },
      );
  });
}

/**
 * GET a JSON document. Rate limiting (429), server errors and network
 * failures are retried with backoff; each attempt gives up after timeoutMs.
 */
export async function getJson(url, { signal, timeoutMs = 20000, retries = 3, fetchImpl, backoffMs = 1500 } = {}) {
  const doFetch = fetchImpl || ((u, o) => fetch(u, o));
  for (let attempt = 0; ; attempt++) {
    if (signal && signal.aborted) throw aborted();
    const ctl = new AbortController();
    const onAbort = () => ctl.abort();
    if (signal) signal.addEventListener("abort", onAbort, { once: true });
    const timer = setTimeout(() => ctl.abort(), timeoutMs);
    let res;
    try {
      res = await doFetch(url, { signal: ctl.signal, headers: { accept: "application/json" } });
    } catch {
      res = null; // network failure or timeout
    } finally {
      clearTimeout(timer);
      if (signal) signal.removeEventListener("abort", onAbort);
    }
    if (signal && signal.aborted) throw aborted();
    const retryable = !res || res.status === 429 || res.status >= 500;
    if (retryable && attempt < retries) {
      await wait(backoffMs * (attempt + 1), signal);
      continue;
    }
    if (!res) throw new ApiError(0);
    if (!res.ok) throw new ApiError(res.status);
    try {
      return await res.json();
    } catch {
      throw new ApiError(0, "chess.com sent something that is not JSON");
    }
  }
}

/* ---------- months ---------- */

/** "YYYY/MM" of an archive URL, or "". */
export function monthOf(url) {
  const m = /(\d{4})\/(\d{2})\/?$/.exec(url);
  return m ? m[1] + "/" + m[2] : "";
}
function fmtMonth(d) {
  return d.getUTCFullYear() + "/" + String(d.getUTCMonth() + 1).padStart(2, "0");
}
/** The month in progress, by UTC, which is how chess.com files its archives. */
export function currentMonth(now = new Date()) {
  return fmtMonth(now);
}
/** The first month of a period: "1", "3", "6", "12" months back, or "all". */
export function firstMonth(period, now = new Date()) {
  if (period === "all") return "0000/00";
  const n = Math.max(1, parseInt(period, 10) || 3);
  return fmtMonth(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (n - 1), 1)));
}

/* ---------- games ---------- */

export function normaliseUsername(u) {
  return String(u || "")
    .trim()
    .toLowerCase();
}
export function isValidUsername(u) {
  return /^[a-z0-9_-]{2,50}$/.test(u);
}

const round1 = (x) => Math.round(x * 10) / 10;

/**
 * One game from the API as a compact record, or null for games the analysis
 * cannot use (variants, custom start positions, or not this player's game).
 *   id   the game's chess.com URL      c    colour played, "w" | "b"
 *   r    my score, 1 / 0.5 / 0         tc   time class: bullet, blitz...
 *   tcs  time control, e.g. "180+2"     t    end time, Unix seconds
 *   rt   rated, 1 | 0                   me / or  my / opponent's rating
 *   on   opponent's username           n    length of the game in plies
 *   end  how it ended: "checkmated", "resigned", "timeout", "agreed"...
 *   acc  [mine, theirs] accuracy, when chess.com has reviewed the game
 *   m    the first MAX_PLY moves, SAN without check marks
 */
export function parseGame(x, user) {
  if (!x || x.rules !== "chess" || !x.pgn) return null;
  if (x.initial_setup && x.initial_setup.split(" ")[0] !== START) return null;
  const w = x.white || {};
  const b = x.black || {};
  let c;
  if (String(w.username || "").toLowerCase() === user) c = "w";
  else if (String(b.username || "").toLowerCase() === user) c = "b";
  else return null;
  const my = c === "w" ? w : b;
  const their = c === "w" ? b : w;
  const moves = pgnMoves(x.pgn);
  const rec = {
    id: x.url || x.uuid || x.end_time + ":" + their.username,
    c,
    r: my.result === "win" ? 1 : DRAWS.has(my.result) ? 0.5 : 0,
    tc: x.time_class || "",
    tcs: x.time_control || "",
    t: x.end_time || 0,
    rt: x.rated ? 1 : 0,
    me: my.rating || 0,
    or: their.rating || 0,
    on: their.username || "",
    n: moves.length,
    end: DRAWS.has(my.result) ? my.result : (my.result === "win" ? their.result : my.result) || "",
    m: moves.slice(0, MAX_PLY).map(normSan).join(" "),
  };
  const acc = x.accuracies;
  if (acc && typeof acc.white === "number" && typeof acc.black === "number") {
    rec.acc = c === "w" ? [round1(acc.white), round1(acc.black)] : [round1(acc.black), round1(acc.white)];
  }
  return rec;
}

/**
 * Fetches a player's games, newest month first.
 *   user        username, lowercased
 *   since       first month wanted, "YYYY/MM"
 *   skip        months already held in full (an object used as a set)
 *   cap         stop once this many games have arrived
 *   onProgress  ({ month, index, total, count })
 *   signal      an AbortSignal, for Stop
 * Resolves { games, complete, newest, stopped, error }: `complete` lists the
 * months fetched in full that have ended (their games can no longer change),
 * and a failure part-way keeps what arrived, with `error` set. Rejects only
 * when nothing could be fetched at all.
 */
export async function fetchGames({ user, since, skip = {}, cap = Infinity, onProgress, signal, now, ...http }) {
  const index = await getJson(API + encodeURIComponent(user) + "/games/archives", { signal, ...http });
  const months = ((index && index.archives) || []).filter((u) => monthOf(u) >= since && !skip[monthOf(u)]).reverse();
  const out = { games: [], complete: [], newest: months.length ? monthOf(months[0]) : "", stopped: false, error: null };
  const thisMonth = currentMonth(now);
  for (let i = 0; i < months.length; i++) {
    if (out.games.length >= cap) break;
    const month = monthOf(months[i]);
    if (onProgress) onProgress({ month, index: i, total: months.length, count: out.games.length });
    let data;
    try {
      data = await getJson(months[i], { signal, ...http });
    } catch (e) {
      if (e.status === -1) out.stopped = true;
      else if (!out.games.length && !out.complete.length) throw e;
      else out.error = { month, status: e.status };
      break;
    }
    for (const x of (data && data.games) || []) {
      const g = parseGame(x, user);
      if (g) out.games.push(g);
    }
    if (month < thisMonth) out.complete.push(month);
  }
  return out;
}
