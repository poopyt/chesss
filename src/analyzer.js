/* ============================================================
   Analyzer: Stockfish in a web worker, with the built-in engine as
   a fallback. Jobs are queued and run one at a time, so a caller
   never sees another job's output.

     Analyzer.start()                 load Stockfish (once)
     Analyzer.go(fen, opts, cb)       queue a search, returns the job
     Analyzer.cancel(job)             drop it; its callback never fires
     Analyzer.onStatus(cb)            ready / engine kind changes

   opts: { depth, movetime, skill }. skill is 0..20 and applies to
   that job only; analysis always runs at full strength.
   cb(result): { best: uci|null, cp, mate, depth, pv: [uci] }, the
   score from the side to move's point of view, as UCI reports it.
   ============================================================ */
import * as E from "./engine/index.js";

export const STOCKFISH_URLS = [
  "https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js",
  "https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/stockfish.js",
];
export const FULL_STRENGTH = 20;
const BOOT_TIMEOUT_MS = 12000;

/* ---------- UCI parsing (pure, unit-tested) ---------- */

/** One `info` line, or null when it carries no usable score: aspiration
    bounds, and the secondary lines of a MultiPV search (Stockfish switches
    MultiPV on by itself below full strength, and its last line per depth is
    then the fourth-best move, not the best). */
export function parseInfo(line) {
  if (!/^info /.test(line)) return null;
  if (/\b(lowerbound|upperbound)\b/.test(line)) return null;
  const mpv = /\bmultipv (\d+)/.exec(line);
  if (mpv && mpv[1] !== "1") return null;
  const m = /\bdepth (\d+)\b.*\bscore (cp|mate) (-?\d+)/.exec(line);
  if (!m) return null;
  const pv = /\bpv (.+)$/.exec(line);
  return {
    depth: +m[1],
    cp: m[2] === "cp" ? +m[3] : null,
    mate: m[2] === "mate" ? +m[3] : null,
    pv: pv ? pv[1].trim().split(/\s+/) : null,
  };
}

/** The move of a `bestmove` line: a UCI string, null for "(none)", or
    undefined when the line is something else. */
export function parseBestmove(line) {
  const m = /^bestmove (\S+)/.exec(line);
  if (!m) return undefined;
  return m[1] === "(none)" ? null : m[1];
}

/* ---------- the built-in engine ---------- */

const PROMO = { 5: "q", 4: "r", 3: "b", 2: "n" };
export function moveToUci(m) {
  return E.alg(m.from) + E.alg(m.to) + (m.promo ? PROMO[m.promo] : "");
}

/* Below full strength the built-in engine picks at random among its better
   moves, as Stockfish's Skill Level does, so the strength menu means
   something offline too. */
function weakening(skill) {
  if (skill == null || skill >= FULL_STRENGTH) return null;
  if (skill <= 3) return { depth: 1, span: 6, window: 300 };
  if (skill <= 8) return { depth: 2, span: 4, window: 150 };
  return { depth: 2, span: 2, window: 60 };
}

export function builtinSearch(job) {
  const pos = new E.Position(job.fen);
  const r = E.think(pos, {
    depth: Math.min(job.depth || 4, 5),
    time: job.movetime || 600,
    randomness: weakening(job.skill),
  });
  if (!r) {
    // no legal move: mate or stalemate, scored like Stockfish does
    return { best: null, cp: pos.inCheck() ? null : 0, mate: pos.inCheck() ? 0 : null, depth: 0, pv: [] };
  }
  const best = moveToUci(r.move);
  return { best, cp: Math.round(r.score), mate: null, depth: r.depth, pv: [best] };
}

/* ---------- the queue ---------- */

export const Analyzer = (function () {
  let worker = null;
  let ready = false;
  let kind = "builtin"; // "sf" once Stockfish has answered "uciok"
  let name = "";
  let srcIdx = 0;
  let started = false;
  let pending = null; // the Stockfish job being searched
  let skillSet = FULL_STRENGTH; // what Stockfish was last told
  let seq = 0;
  const queue = [];
  let readyWaiters = [];
  const statusListeners = [];

  function status() {
    const s = { ready, kind, name };
    statusListeners.forEach((f) => f(s));
  }
  function flushReady() {
    const q = readyWaiters;
    readyWaiters = [];
    q.forEach((f) => f());
  }
  function post(s) {
    if (!worker) return;
    try {
      worker.postMessage(s);
    } catch {
      // a worker that cannot take messages is dealt with by its onerror
    }
  }
  function kill() {
    if (!worker) return;
    try {
      worker.terminate();
    } catch {
      // already gone
    }
    worker = null;
  }

  function useBuiltin() {
    kill();
    kind = "builtin";
    ready = true;
    status();
    flushReady();
    // a search that was running in the dead worker is answered offline
    if (pending) {
      const job = pending.job;
      pending = null;
      queue.unshift(job);
    }
    next();
  }

  function boot() {
    if (srcIdx >= STOCKFISH_URLS.length) {
      useBuiltin();
      return;
    }
    const url = STOCKFISH_URLS[srcIdx++];
    try {
      const blob = new Blob(["importScripts('" + url + "');"], { type: "application/javascript" });
      worker = new Worker(URL.createObjectURL(blob));
    } catch {
      boot();
      return;
    }
    let settled = false;
    const failed = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      kill();
      boot();
    };
    const timer = setTimeout(failed, BOOT_TIMEOUT_MS);
    worker.onerror = (ev) => {
      if (!settled) failed();
      else {
        // Stockfish died after it had started: carry on without it
        if (ev && ev.preventDefault) ev.preventDefault();
        useBuiltin();
      }
    };
    worker.onmessage = (ev) => {
      const line = typeof ev.data === "string" ? ev.data : (ev.data && ev.data.data) || "";
      if (!settled) {
        if (/^id name /.test(line)) name = line.slice(8).split(" ").slice(0, 2).join(" ");
        if (line === "uciok") {
          settled = true;
          clearTimeout(timer);
          kind = "sf";
          ready = true;
          skillSet = FULL_STRENGTH;
          post("setoption name Hash value 32");
          post("setoption name Contempt value 0"); // objective, side-independent scores
          post("ucinewgame");
          status();
          flushReady();
          next();
        }
        return;
      }
      handle(line);
    };
    post("uci");
  }

  function handle(line) {
    if (!pending) return;
    const info = parseInfo(line);
    if (info) {
      pending.depth = info.depth;
      pending.cp = info.cp;
      pending.mate = info.mate;
      if (info.pv) pending.pv = info.pv;
      return;
    }
    const best = parseBestmove(line);
    if (best === undefined) return;
    const p = pending;
    pending = null;
    if (!p.job.dead) p.job.cb({ best, cp: p.cp, mate: p.mate, depth: p.depth, pv: p.pv });
    next();
  }

  function next() {
    if (!ready || pending || !queue.length) return;
    const job = queue.shift();
    if (job.dead) {
      next();
      return;
    }
    if (kind !== "sf") {
      runBuiltin(job);
      return;
    }
    // options only change between searches, and each job gets its own strength
    const skill = job.skill == null ? FULL_STRENGTH : job.skill;
    if (skill !== skillSet) {
      post("setoption name Skill Level value " + skill);
      skillSet = skill;
    }
    pending = { job, cp: 0, mate: null, depth: 0, pv: [] };
    post("position fen " + job.fen);
    post(job.movetime ? "go movetime " + job.movetime : "go depth " + (job.depth || 14));
  }

  function runBuiltin(job) {
    // yield first, so the page can paint between searches on the main thread
    setTimeout(() => {
      if (!job.dead) {
        let res;
        try {
          res = builtinSearch(job);
        } catch (err) {
          console.error("built-in engine failed on", job.fen, err);
          res = { best: null, cp: 0, mate: null, depth: 0, pv: [], error: true };
        }
        if (!job.dead) job.cb(res);
      }
      next();
    }, 10);
  }

  /** Queue a search. Returns the job, for cancel(). */
  function go(fen, opts, cb) {
    opts = opts || {};
    const job = { fen, depth: opts.depth, movetime: opts.movetime, skill: opts.skill, cb, id: ++seq, dead: false };
    queue.push(job);
    next();
    return job;
  }

  /** Abandon a job: skipped if still queued, a running Stockfish search is
      stopped early, and either way its callback never fires. Calling this on
      a finished job does nothing. */
  function cancel(job) {
    if (!job || job.dead) return;
    job.dead = true;
    if (pending && pending.job === job && kind === "sf") post("stop");
  }

  function start() {
    if (started) return;
    started = true;
    status();
    boot();
  }

  function retry() {
    kill();
    ready = false;
    srcIdx = 0;
    kind = "builtin";
    status();
    boot();
  }

  return {
    start,
    go,
    cancel,
    retry,
    isSF: () => kind === "sf",
    ready: () => ready,
    onReady: (f) => (ready ? f() : readyWaiters.push(f)),
    onStatus: (f) => {
      statusListeners.push(f);
      f({ ready, kind, name });
    },
  };
})();

/* ---------- helpers on results ---------- */

/** A result's score from White's point of view, given whose turn it was. */
export function whiteCp(res, turn) {
  if (res.mate != null) return (res.mate > 0 ? 1 : -1) * (turn === E.WHITE ? 1 : -1) * 100000;
  const cp = res.cp || 0;
  return turn === E.WHITE ? cp : -cp;
}
export function fmtCp(cp) {
  if (Math.abs(cp) >= 90000) return cp > 0 ? "+M" : "-M";
  return (cp > 0 ? "+" : "") + (cp / 100).toFixed(2);
}
export function uciToMove(pos, uci) {
  if (!uci || uci.length < 4) return null;
  const promo = uci.length > 4 ? { q: 5, r: 4, b: 3, n: 2 }[uci[4]] : 0;
  return pos.moveFromSquares(E.fromAlg(uci.slice(0, 2)), E.fromAlg(uci.slice(2, 4)), promo);
}
export function uciLineToSan(fen, ucis, max) {
  const p = new E.Position(fen);
  const out = [];
  for (let i = 0; i < ucis.length && i < (max || 8); i++) {
    const m = uciToMove(p, ucis[i]);
    if (!m) break;
    out.push(p.san(m));
    p.make(m);
  }
  return out;
}

const MATE_SCORE = 90000;
const clampCp = (cp) => Math.max(-1000, Math.min(1000, cp));

/** Winning chances, 0..100, for a side whose score is `cp` (the logistic curve
    lichess fits to rated games). Mate scores are 0 or 100. */
export function winPct(cp) {
  if (cp >= MATE_SCORE) return 100;
  if (cp <= -MATE_SCORE) return 0;
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
}

/**
 * What a move cost the player who made it, from the engine's scores (White's
 * point of view) before and after it.
 *   cp    - centipawns lost, with each score capped at ±10 pawns so a mate
 *           does not read as a thousand pawns
 *   pct   - winning chances lost, 0..100: the fair measure across positions
 *           (dropping two pawns matters when level, hardly at all when lost)
 *   mate  - "allows" a forced mate, "misses" one, or null
 */
export function moveLoss(beforeWhite, afterWhite, moverIsWhite) {
  const sign = moverIsWhite ? 1 : -1;
  const b = beforeWhite * sign;
  const a = afterWhite * sign;
  let mate = null;
  if (a <= -MATE_SCORE && b > -MATE_SCORE) mate = "allows";
  else if (b >= MATE_SCORE && a < MATE_SCORE) mate = "misses";
  return {
    cp: Math.max(0, Math.round(clampCp(b) - clampCp(a))),
    pct: Math.max(0, winPct(b) - winPct(a)),
    mate,
  };
}
