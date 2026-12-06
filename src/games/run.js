/* The Games tab's controller: fetching, analysing, saving, and the engine
   review. Everything slow is chunked or awaited so the page stays live. */
import * as E from "../engine/index.js";
import { Analyzer, moveLoss, uciToMove, whiteCp } from "../analyzer.js";
import { Store } from "../store.js";
import { S } from "../state.js";
import { renderRail } from "../ui/rail.js";
import { aggregate, DEFAULT_FILTER, matches } from "./aggregate.js";
import { analyseGame, createInterner } from "./analyse.js";
import { ApiError, fetchGames, firstMonth, isValidUsername, normaliseUsername } from "./chesscom.js";
import { loadEco } from "./eco.js";
import { positionKey } from "./moves.js";
import { repertoire } from "./repertoire.js";
import { decided, judgeReview, reviewPlan } from "./review.js";
import { CAP, EVAL_CACHE_MAX, G, GAMES_KEY, LEGACY_KEY, PAGE, deserialize, serialize } from "./state.js";

/** Redraw the Games tab if it is showing. */
export function gShow() {
  if (S.tab === "games") renderRail();
}

const nextFrame = () => new Promise((r) => setTimeout(r, 0));

/* ---------- saving ---------- */

export function save() {
  G.unsaved = !Store.save(serialize(G), GAMES_KEY);
}

function apply(s) {
  Object.assign(G, s);
  G.stats = null;
}

function analyseSaved() {
  analyseAll()
    .catch((e) => {
      G.err = errorText(e, G.user);
    })
    .then(() => renderRail());
}

/** Load saved games (migrating the old format) and analyse them. */
export function gRestore() {
  Store.load((d) => {
    const s = deserialize(d);
    if (s) {
      apply(s);
      analyseSaved();
      return;
    }
    Store.load((old) => {
      const m = deserialize(old);
      if (!m) return;
      apply(m);
      save();
      if (!G.unsaved) Store.clear(LEGACY_KEY);
      analyseSaved();
    }, LEGACY_KEY);
  }, GAMES_KEY);
}

export function forget() {
  stopReview();
  stopFetch();
  Object.assign(G, {
    user: null,
    fetched: 0,
    since: "",
    done: {},
    games: [],
    eng: {},
    evals: new Map(),
    stats: null,
    err: "",
    form: false,
    list: null,
    view: "overview",
    shown: PAGE,
    filter: { ...DEFAULT_FILTER },
  });
  Store.clear(GAMES_KEY);
  renderRail();
}

/* ---------- analysis ---------- */

async function context() {
  if (!G.ctx) {
    const eco = await loadEco();
    G.ctx = { rep: repertoire(), eco, intern: createInterner() };
  }
  return G.ctx;
}

/** Analyse every game not yet analysed, in slices, then recount. */
export async function analyseAll() {
  const ctx = await context();
  const list = G.games;
  let i = 0;
  while (i < list.length) {
    const t0 = Date.now();
    while (i < list.length && Date.now() - t0 < 40) {
      const g = list[i++];
      if (!g._a) g._a = analyseGame(g, ctx);
    }
    if (i < list.length) {
      G.msg = "Naming openings… " + i + " of " + list.length;
      gShow();
      await nextFrame();
    }
  }
  G.msg = "";
  refreshStats();
}

export function refreshStats() {
  G.stats = aggregate(G.games, G.filter, { eng: G.eng });
}

/* ---------- fetching ---------- */

function errorText(e, user) {
  if (!(e instanceof ApiError)) {
    console.error(e);
    return "Something went wrong while reading the games (" + ((e && e.message) || e) + "). Try reloading the page.";
  }
  switch (e.status) {
    case 404:
      return "chess.com has no player called “" + user + "”.";
    case 410:
      return "The chess.com account “" + user + "” has been closed.";
    case 429:
      return "chess.com is limiting requests right now. Try again in a minute.";
    case 0:
      return (
        "Could not reach chess.com. Check your connection. If this page is open inside a preview that blocks " +
        "outside requests, open the single-file build in your browser instead."
      );
    default:
      return "chess.com answered with an error (" + (e && e.status) + "). Try again in a minute.";
  }
}

/**
 * Fetch a player's games. `period` ("1", "3", "6", "12", "all") comes from
 * the form; without it this is "Get new games", which re-reads only the
 * months that can still change and any an interrupted fetch left behind.
 */
export async function fetchPlayer(rawUser, period) {
  if (G.busy) return;
  const user = normaliseUsername(rawUser);
  if (!isValidUsername(user)) {
    G.err = "That does not look like a chess.com username.";
    gShow();
    return;
  }
  const same = G.user === user && G.games.length > 0;
  const since = period ? firstMonth(period) : (same && G.since) || firstMonth("3");
  G.busy = true;
  G.err = "";
  G.msg = "Looking up " + user + "…";
  G.abort = new AbortController();
  gShow();
  try {
    const res = await fetchGames({
      user,
      since,
      skip: same ? G.done : {},
      cap: CAP,
      signal: G.abort.signal,
      onProgress: (p) => {
        G.msg = "Fetching " + p.month + " (" + (p.index + 1) + " of " + p.total + ") · " + p.count + " games";
        gShow();
      },
    });
    if (!same) {
      stopReview();
      G.eng = {};
      G.evals = new Map();
      G.done = {};
      G.list = null;
      G.view = "overview";
      G.filter = { ...DEFAULT_FILTER };
    }
    // fresh copies win, but keep what was learned about a game already held
    const old = new Map((same ? G.games : []).map((g) => [g.id, g]));
    for (const g of res.games) {
      const prev = old.get(g.id);
      if (prev && prev.m === g.m) {
        if (prev.rv) g.rv = prev.rv;
        if (prev._a) g._a = prev._a;
      }
      old.set(g.id, g);
    }
    G.games = [...old.values()].sort((a, b) => b.t - a.t).slice(0, CAP);
    G.user = user;
    G.fetched = Date.now();
    G.since = same && G.since && G.since < since ? G.since : since;
    for (const m of res.complete) G.done[m] = 1;
    G.form = false;
    G.shown = PAGE;
    if (res.error)
      G.err =
        "Stopped at " +
        res.error.month +
        ": chess.com did not answer. Showing the games fetched so far; “Get new games” fetches the rest.";
    else if (!G.games.length && !res.stopped) G.err = "No standard chess games found for " + user + " in that period.";
    save();
    G.busy = false;
    await analyseAll();
  } catch (e) {
    G.err = errorText(e, user);
  } finally {
    G.busy = false;
    G.abort = null;
    G.msg = "";
    gShow();
  }
}

export function stopFetch() {
  if (G.abort) G.abort.abort();
}

/* ---------- the engine ----------
   One queue for everything the engine is asked about your games: verdicts
   on the moves you play instead of the course move, then opening reviews.
   Scores are cached by position, so one shared by many games is searched
   once, and the cache is saved with the games. */

const searchOpts = () => (Analyzer.isSF() ? { movetime: 250 } : { depth: 3, movetime: 150 });
const engineKind = () => (Analyzer.isSF() ? "sf" : "b");

class Cancelled extends Error {}

function trimCache() {
  while (G.evals.size > EVAL_CACHE_MAX * 1.25) G.evals.delete(G.evals.keys().next().value);
}

function evaluate(fen, key, run) {
  const hit = G.evals.get(key);
  // a Stockfish score serves either engine; a built-in one only the built-in
  if (hit && (hit[2] === "sf" || hit[2] === engineKind())) {
    G.evals.delete(key);
    G.evals.set(key, hit); // most recently used last
    return Promise.resolve({ cp: hit[0], best: hit[1] });
  }
  const turn = fen.split(" ")[1] === "w" ? E.WHITE : E.BLACK;
  return new Promise((resolve, reject) => {
    if (run.stop) return reject(new Cancelled());
    run.reject = reject;
    run.job = Analyzer.go(fen, searchOpts(), (res) => {
      run.job = null;
      run.reject = null;
      const cp = whiteCp(res, turn);
      G.evals.set(key, [cp, res.best || "", engineKind()]);
      trimCache();
      resolve({ cp, best: res.best || "" });
    });
  });
}

async function departureCost(d, run) {
  const pos = new E.Position(d.fen);
  const m = uciToMove(pos, d.uci);
  if (!m) return 0;
  const white = pos.turn === E.WHITE;
  const before = await evaluate(d.fen, positionKey(pos), run);
  if (before.best === d.uci) return 0; // the engine's own choice
  pos.make(m);
  const after = await evaluate(pos.fen(), positionKey(pos), run);
  return moveLoss(before.cp, after.cp, white).cp;
}

async function reviewGame(g, run) {
  const plan = reviewPlan(g, g._a, G.ctx.rep);
  const evals = new Map();
  let prev = null;
  for (const step of plan.steps) {
    run.ply = step.ply;
    const r = await evaluate(step.fen, step.key, run);
    evals.set(step.ply, r);
    // stop once the game stays decided across a move: a position that is
    // winning before a move and level after it is a missed win, worth grading
    if (prev && decided(prev.cp) && decided(r.cp) && Math.sign(prev.cp) === Math.sign(r.cp)) break;
    prev = r;
  }
  return { ...judgeReview(g, plan, evals), k: engineKind() };
}

/** What a review would cover now: unchecked departures and unreviewed games
    (newest first, within the current filter). */
export function reviewTodo() {
  const devs = G.stats ? G.stats.devMe.filter((d) => !(d.ek in G.eng)).slice(0, 30) : [];
  const games = G.games.filter((g) => g._a && !g.rv && matches(g, G.filter));
  return { devs, games };
}

export async function startReview(count) {
  if (G.run || !G.ctx) return;
  const { devs, games } = reviewTodo();
  const batch = games.slice(0, count);
  const run = { stop: false, job: null, reject: null, total: devs.length + batch.length, done: 0, game: null, ply: 0 };
  G.run = run;
  gShow();
  let unsavedGames = 0;
  try {
    for (const d of devs) {
      if (run.stop) break;
      run.game = null;
      G.eng[d.ek] = await departureCost(d, run);
      run.done++;
      gShow();
    }
    if (devs.length) refreshStats();
    for (const g of batch) {
      if (run.stop) break;
      run.game = g;
      g.rv = await reviewGame(g, run);
      run.done++;
      if (++unsavedGames >= 5) {
        save();
        unsavedGames = 0;
      }
      refreshStats();
      gShow();
    }
  } catch (e) {
    if (!(e instanceof Cancelled)) console.error("engine review failed", e);
  } finally {
    G.run = null;
    save();
    refreshStats();
    gShow();
  }
}

export function stopReview() {
  const run = G.run;
  if (!run) return;
  run.stop = true;
  Analyzer.cancel(run.job);
  if (run.reject) run.reject(new Cancelled());
}
