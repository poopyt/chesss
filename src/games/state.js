/* ============================================================
   Your games: state and persistence. Fetch a player's archive from
   chess.com, name every opening, measure each game against the
   course, and review the openings with the engine.
   ============================================================ */
import { DEFAULT_FILTER } from "./aggregate.js";

export const GAMES_KEY = "kibitz.games.v2";
export const LEGACY_KEY = "kibitz.games.v1";
/** Most recent games kept. */
export const CAP = 4000;
/** Engine evaluations kept between visits, most recently used first. */
export const EVAL_CACHE_MAX = 4000;
export const PAGE = 25;

export const G = {
  // saved
  user: null,
  fetched: 0, // when the archive was last read
  since: "", // first month of the window fetched, "YYYY/MM"
  done: {}, // months held in full: past months never change
  games: [], // newest first
  eng: {}, // engine verdicts on course departures: "fenKey uci" -> centipawns lost
  evals: new Map(), // position key -> [cp from White's side, best move, engine]
  // this session only
  busy: false,
  msg: "",
  err: "",
  form: false,
  view: "overview", // overview | games | openings
  filter: { ...DEFAULT_FILTER },
  list: null, // the games list narrowed to { fam, c } or { dev }
  shown: PAGE,
  stats: null,
  ctx: null, // { rep, eco, intern } once the analysis has run
  abort: null, // AbortController of a fetch in progress
  run: null, // the engine review in progress
  unsaved: false,
};

const FIELDS = ["id", "c", "r", "tc", "tcs", "t", "rt", "me", "or", "on", "n", "end", "acc", "m", "rv"];

export function serialize(g = G) {
  const evals = [...g.evals].slice(-EVAL_CACHE_MAX).map(([k, v]) => [k, ...v]);
  return {
    v: 2,
    user: g.user,
    fetched: g.fetched,
    since: g.since,
    done: g.done,
    eng: g.eng,
    evals,
    games: g.games.map((x) => {
      const o = {};
      for (const f of FIELDS) if (x[f] !== undefined) o[f] = x[f];
      return o;
    }),
  };
}

const validGame = (x) => x && typeof x.id === "string" && (x.c === "w" || x.c === "b") && typeof x.m === "string";

/**
 * Saved data back into state fields, or null if there is none worth having.
 * Version 1 (before months were tracked) is read too: its games and
 * verdicts are kept, and the months are fetched again on the next update,
 * which also fills any month an interrupted fetch had skipped.
 */
export function deserialize(d) {
  if (!d || !Array.isArray(d.games) || !d.user) return null;
  const games = d.games.filter(validGame);
  const out = {
    user: d.user,
    fetched: d.fetched || 0,
    since: "",
    done: {},
    eng: d.eng && typeof d.eng === "object" ? d.eng : {},
    evals: new Map(),
    games,
  };
  if (d.v === 2) {
    out.since = typeof d.since === "string" ? d.since : "";
    out.done = d.done && typeof d.done === "object" ? d.done : {};
    if (Array.isArray(d.evals)) for (const [k, cp, best, kind] of d.evals) out.evals.set(k, [cp, best, kind]);
  } else {
    // v1 had no window: start it at the oldest game held
    const oldest = games.reduce((t, g) => (g.t && g.t < t ? g.t : t), Infinity);
    if (oldest !== Infinity) {
      const dt = new Date(oldest * 1000);
      out.since = dt.getUTCFullYear() + "/" + String(dt.getUTCMonth() + 1).padStart(2, "0");
    }
  }
  return out;
}
