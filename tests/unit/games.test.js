import { beforeAll, describe, expect, it } from "vitest";
import * as E from "../../src/engine/index.js";
import { normSan, pgnMoves, positionKey, resolveSan } from "../../src/games/moves.js";
import { buildEcoDb, loadEco } from "../../src/games/eco.js";
import ecoText from "../../src/data/eco.js";
import {
  ApiError,
  currentMonth,
  fetchGames,
  firstMonth,
  getJson,
  isValidUsername,
  monthOf,
  normaliseUsername,
  parseGame,
} from "../../src/games/chesscom.js";
import { bookMoves, buildRepertoire } from "../../src/games/repertoire.js";
import { analyseGame, createInterner } from "../../src/games/analyse.js";
import { aggregate, courseGap, DEFAULT_FILTER, matches, recommendations } from "../../src/games/aggregate.js";
import { addName, addText, addVars } from "../../src/games/toadd.js";
import { describeMark, judgeReview, missedPunishment, reviewPlan, classify } from "../../src/games/review.js";
import { missedPunishments, personalDrill } from "../../src/games/drills.js";
import { mainLine } from "../../src/course/drills.js";
import { deserialize, serialize } from "../../src/games/state.js";
import { API, USER, buildArchive, makeGame, SPECS } from "../fixtures/chesscom.js";

const user = USER.toLowerCase();

/** Fixture games parsed, newest first, as the app holds them. */
function fixtureGames() {
  const routes = buildArchive(new Date(Date.UTC(2026, 11, 6)));
  const out = [];
  for (const [url, body] of Object.entries(routes)) {
    if (url.endsWith("/archives")) continue;
    for (const x of body.games) {
      const g = parseGame(x, user);
      if (g) out.push(g);
    }
  }
  return out.sort((a, b) => b.t - a.t);
}

let ctx;
beforeAll(async () => {
  ctx = { rep: buildRepertoire(), eco: await loadEco(), intern: createInterner() };
});

const gameOf = (moves, c = "w", r = 1, extra = {}) => ({
  id: moves + c,
  c,
  r,
  tc: "blitz",
  rt: 1,
  t: 1,
  m: moves,
  ...extra,
});

describe("PGN and SAN", () => {
  it("strips headers, clocks, comments, variations, NAGs and results", () => {
    const pgn =
      '[Event "Live Chess"]\n[Site "Chess.com"]\n\n1. e4 {[%clk 0:02:59.9]} 1... e5 {[%clk 0:02:58]} 2. Nf3 $1 ' +
      "(2. f4 exf4 (2...d5) 3. Nf3) 2... Nc6 ; a comment\n3. Bb5+ a6 1-0";
    expect(pgnMoves(pgn)).toEqual(["e4", "e5", "Nf3", "Nc6", "Bb5+", "a6"]);
  });

  it("resolves loose SAN quickly", () => {
    const p = new E.Position("r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1");
    expect(resolveSan(p, "0-0").flag).toBe(4);
    expect(resolveSan(p, "O-O-O+").flag).toBe(5);
    const promo = new E.Position("1n6/P7/8/8/8/8/8/k6K w - - 0 1");
    expect(resolveSan(promo, "a8=N").promo).toBe(E.KNIGHT);
    expect(resolveSan(promo, "a8Q").promo).toBe(E.QUEEN);
    expect(resolveSan(promo, "axb8=R").promo).toBe(E.ROOK);
    expect(resolveSan(new E.Position(), "Nf6")).toBeNull();
    expect(resolveSan(new E.Position(), "garbage")).toBeNull();
    expect(normSan("Qxf7#")).toBe("Qxf7");
  });
});

describe("opening names", () => {
  it("unpacks every entry of the table", () => {
    const db = buildEcoDb(ecoText);
    expect(db.failed).toBe(0);
    expect(db.n).toBeGreaterThan(3000);
  });

  it("names positions whatever the move order", () => {
    const at = (moves) => {
      const p = new E.Position();
      for (const s of moves.split(" ")) p.make(resolveSan(p, s));
      return ctx.eco.byKey[positionKey(p)];
    };
    expect(at("e4 e5 Nf3 Nc6 Bc4").name).toBe("Italian Game");
    expect(at("e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6").name).toMatch(/Sicilian Defense: Najdorf Variation/);
    expect(at("d4 Nf6 c4 g6 Nc3 Bg7 e4 d6").fam).toBe("King's Indian Defense");
    expect(at("c4 g6 d4 Nf6 Nc3 Bg7 e4 d6").fam).toBe("King's Indian Defense");
  });
});

describe("chess.com client", () => {
  it("parses a game, from either side", () => {
    const x = makeGame(1, ["b", "e4 e5 Nf3 Nc6", "loss", "rapid"], Date.UTC(2026, 10, 3) + 0);
    x.accuracies = { white: 91.24, black: 73.06 };
    const g = parseGame(x, user);
    expect(g).toMatchObject({ c: "b", r: 0, tc: "rapid", tcs: "180", on: "opponent1", end: "resigned", n: 4 });
    expect(g.m).toBe("e4 e5 Nf3 Nc6");
    expect(g.acc).toEqual([73.1, 91.2]);
  });

  it("scores draws and records how a game ended", () => {
    const draw = makeGame(2, ["w", "e4 e5", "draw", "blitz"], 0);
    draw.white.result = "repetition";
    draw.black.result = "repetition";
    expect(parseGame(draw, user)).toMatchObject({ r: 0.5, end: "repetition" });
    const win = makeGame(3, ["w", "e4 e5", "win", "blitz"], 0);
    win.black.result = "timeout";
    expect(parseGame(win, user)).toMatchObject({ r: 1, end: "timeout" });
  });

  it("skips variants, custom positions and other people's games", () => {
    const g = makeGame(4, ["w", "e4", "win", "blitz"], 0);
    expect(parseGame({ ...g, rules: "chess960" }, user)).toBeNull();
    expect(parseGame({ ...g, initial_setup: "8/8/8/8/8/8/8/K6k w - - 0 1" }, user)).toBeNull();
    expect(parseGame(g, "someone_else")).toBeNull();
  });

  it("checks usernames and months", () => {
    expect(normaliseUsername("  Hikaru ")).toBe("hikaru");
    expect(isValidUsername("hikaru")).toBe(true);
    expect(isValidUsername("bad name")).toBe(false);
    expect(monthOf(API + "x/games/2024/03")).toBe("2024/03");
    const now = new Date(Date.UTC(2026, 0, 15));
    expect(currentMonth(now)).toBe("2026/01");
    expect(firstMonth("3", now)).toBe("2025/11");
    expect(firstMonth("1", now)).toBe("2026/01");
    expect(firstMonth("all", now)).toBe("0000/00");
  });

  const json = (body, status = 200) => ({ ok: status < 300, status, json: async () => body });

  it("retries rate limiting, then gives up with the status", async () => {
    let calls = 0;
    const fetchImpl = async () => (++calls < 3 ? json({}, 429) : json({ ok: 1 }));
    expect(await getJson("u", { fetchImpl, backoffMs: 1 })).toEqual({ ok: 1 });
    expect(calls).toBe(3);
    const always = async () => json({}, 429);
    await expect(getJson("u", { fetchImpl: always, backoffMs: 1, retries: 2 })).rejects.toMatchObject({
      status: 429,
    });
    await expect(getJson("u", { fetchImpl: async () => json({}, 404) })).rejects.toBeInstanceOf(ApiError);
  });

  it("times out a hung request and can be aborted", async () => {
    const hang = (url, { signal }) =>
      new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("aborted"))));
    await expect(getJson("u", { fetchImpl: hang, timeoutMs: 20, retries: 0 })).rejects.toMatchObject({ status: 0 });
    const ctl = new AbortController();
    const p = getJson("u", { fetchImpl: hang, timeoutMs: 10000, signal: ctl.signal });
    ctl.abort();
    await expect(p).rejects.toMatchObject({ status: -1 });
  });

  it("fetches month by month, skipping months already held", async () => {
    const now = new Date(Date.UTC(2026, 11, 6));
    const routes = buildArchive(now);
    const seen = [];
    const fetchImpl = async (url) => {
      seen.push(url);
      return routes[url] ? json(routes[url]) : json({}, 404);
    };
    const all = await fetchGames({ user, since: "2026/01", fetchImpl, now });
    expect(all.games).toHaveLength(SPECS.length);
    expect(all.complete).toEqual(["2026/11"]); // December is still in progress
    expect(seen).toHaveLength(3);
    seen.length = 0;
    const again = await fetchGames({ user, since: "2026/01", skip: { "2026/11": 1 }, fetchImpl, now });
    expect(seen).toHaveLength(2); // the index and December
    expect(again.games.length).toBeLessThan(SPECS.length);
  });

  it("keeps what arrived when a later month fails", async () => {
    const now = new Date(Date.UTC(2026, 11, 6));
    const routes = buildArchive(now);
    const fetchImpl = async (url) => (url.endsWith("2026/11") ? json({}, 500) : json(routes[url]));
    const res = await fetchGames({ user, since: "2026/01", fetchImpl, now, backoffMs: 1, retries: 0 });
    expect(res.error).toMatchObject({ month: "2026/11", status: 500 });
    expect(res.games.length).toBeGreaterThan(0);
  });
});

describe("analysis against the course", () => {
  it("follows a lesson to its end", () => {
    const a = analyseGame(gameOf(SPECS[0][1]), ctx);
    expect(a.lesson.line.id).toBe("it-pianissimo");
    expect(a.full).toBe(true);
    expect(a.dev).toBeNull();
    expect(a.eco.fam).toBe("Italian Game");
  });

  it("finds where I left the course, and what the course plays", () => {
    const a = analyseGame(gameOf("e4 e5 Nf3 Nc6 Bc4 Bc5 a3 Nf6 d3 d6"), ctx);
    expect(a.dev).toMatchObject({ ply: 6, me: true, san: "a3" });
    expect(bookMoves(a.dev.node)).toEqual(expect.arrayContaining(["c3", "d3", "b4"]));
    expect(a.exit).toBe(6);
  });

  it("recognises a drilled mistake and whether it was punished", () => {
    const hit = analyseGame(gameOf("e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Nxe4 Bxf7+ Ke7 d4"), ctx);
    expect(hit.dev).toMatchObject({ me: false, san: "Nxe4", punished: true });
    expect(hit.dev.trap.t.name).toBe("Grabbing the e4 pawn");
    const miss = analyseGame(gameOf("e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Nxe4 Nxe4 d5"), ctx);
    expect(miss.dev).toMatchObject({ punished: false, reply: { san: "Nxe4" } });
  });

  it("does not count a transposition as leaving the course", () => {
    const a = analyseGame(gameOf("e4 e5 Bc4 Nc6 Nf3 Bc5 c3 Nf6 d3 d6"), ctx);
    expect(a.transposed).toBe(true);
    expect(a.dev).toBeNull();
    expect(a.op.id).toBe("italian");
    const kid = analyseGame(gameOf("c4 g6 d4 Nf6 Nc3 Bg7 e4 d6 Nf3 O-O", "b"), ctx);
    expect(kid.transposed).toBe(true);
    expect(kid.op.id).toBe("kid");
  });

  it("leaves openings the course does not teach alone", () => {
    const a = analyseGame(gameOf("e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6"), ctx);
    expect(a.op).toBeNull();
    expect(a.dev).toBeNull(); // each side's first move picks the opening
    expect(a.eco.fam).toBe("Sicilian Defense");
    expect(a.exit).toBe(1);
    // but it is where the course ran out, named by the position reached
    expect(a.out).toMatchObject({ ply: 1, me: false, san: "c5", named: true });
    expect(a.out.eco.name).toBe("Sicilian Defense");
  });

  it("records where the course runs out, whichever side moved", () => {
    const mine = analyseGame(gameOf("d4 d5 c4 e6"), ctx);
    expect(mine.out).toMatchObject({ ply: 0, me: true, san: "d4" });
    expect(mine.dev).toBeNull();
    const later = analyseGame(gameOf("e4 e5 Nf3 Nc6 Bc4 Bc5 a3 Nf6"), ctx);
    expect(later.out).toBe(later.dev); // past the first moves the two agree
    expect(later.out).toMatchObject({ ply: 6, me: true, named: false });
    expect(later.out.eco.name).toBe("Italian Game: Giuoco Piano"); // the last name before it
    expect(analyseGame(gameOf("e4 e5 Bc4 Nc6 Nf3 Bc5 c3 Nf6 d3 d6"), ctx).out).toBeNull();
  });
});

describe("openings to add to the course", () => {
  const gap = (moves, c = "w") => courseGap(analyseGame(gameOf(moves, c), ctx));

  it("counts a move the course has no answer to, and a first move it does not teach", () => {
    expect(gap("e4 e5 Nf3 d6 d4 exd4")).toMatchObject({ san: "d6", me: false });
    expect(gap("d4 Nf6 Bf4 g6 e3 Bg7", "b")).toMatchObject({ san: "Bf4", me: false });
    expect(gap("c4 e5 Nc3 Nf6", "b")).toMatchObject({ ply: 0, san: "c4", me: false });
    expect(gap("e4 e6 d4 d5", "b")).toMatchObject({ ply: 1, san: "e6", me: true });
    expect(gap("d4 d5 c4 e6")).toMatchObject({ ply: 0, san: "d4", me: true });
  });

  it("does not count what the course already covers", () => {
    // my own move where the course has another: a departure to learn from
    expect(gap("e4 e5 Nf3 Nc6 Bc4 Bc5 a3 Nf6")).toBeNull();
    // a drilled mistake: the course answers it
    expect(gap("e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Nxe4 Bxf7+")).toBeNull();
    // back in the course by another move order, or played to a lesson's end
    expect(gap("e4 e5 Bc4 Nc6 Nf3 Bc5 c3 Nf6 d3 d6")).toBeNull();
    expect(gap(SPECS[0][1])).toBeNull();
  });

  it("lists them by colour, most played first, with what the games went into", () => {
    const games = fixtureGames();
    for (const g of games) g._a = analyseGame(g, ctx);
    const st = aggregate(games);
    expect(st.uncovered).toBe(10);
    expect(st.toAdd).toHaveLength(2);
    const sic = st.toAdd.find((t) => t.side === "w");
    expect(sic).toMatchObject({ name: "Sicilian Defense", named: true, me: false, ply: 1, san: "c5", n: 5, pts: 1.5 });
    expect(sic.varList).toHaveLength(5);
    expect(addVars(sic)).toHaveLength(4); // three, then "…"
    expect(addVars(sic, 5)).toContain("Najdorf Variation (1)"); // the family name is dropped
    const qp = st.toAdd.find((t) => t.side === "b");
    expect(qp).toMatchObject({ name: "Queen's Pawn Game", me: true, san: "d5", n: 5 });
    // another opening than the entry's: listed by family
    expect(qp.varList).toEqual([
      { name: "Queen's Gambit Declined", n: 4 },
      { name: "Semi-Slav Defense", n: 1 },
    ]);
    expect(st.adds[qp.key]).toBe(qp);
    expect(aggregate(games, { ...DEFAULT_FILTER, color: "w" }).toAdd.map((t) => t.name)).toEqual(["Sicilian Defense"]);
  });

  it("puts games together that reach the same position, and names sidelines by their move", () => {
    const games = [
      gameOf("e4 e5 Nf3 Nc6 Bc4 Bc5 c3 h6 d4", "w", 1, { id: "a" }),
      gameOf("e4 e5 Bc4 Bc5 Nf3 Nc6 c3 h6 d4", "w", 0, { id: "b" }),
    ];
    for (const g of games) g._a = analyseGame(g, ctx);
    const st = aggregate(games);
    expect(st.toAdd).toHaveLength(1);
    expect(st.toAdd[0]).toMatchObject({ n: 2, pts: 1, games: ["a", "b"] });
    expect(addName(st.toAdd[0])).toMatch(/^Italian Game.*, 4\.\.\.h6$/);
  });

  it("writes the list as text to keep", () => {
    const games = fixtureGames();
    for (const g of games) g._a = analyseGame(g, ctx);
    const extra = gameOf("e4 e6 d4 d5", "b", 0, { id: "french" });
    extra._a = analyseGame(extra, ctx);
    const text = addText(aggregate([...games, extra]), { user: "someone", filter: DEFAULT_FILTER });
    expect(text).toContain("From 31 games of someone on chess.com.");
    expect(text).toContain("In 11 of them (35%) the course had no move for me to play.");
    expect(text).toContain("As White:\n- Sicilian Defense (1.e4 c5): 5 games, scored 30%; my opponents' choice.");
    expect(text).toContain(
      "- Queen's Pawn Game (1.d4 d5): 5 games, scored 30%; my own move, the course plays 1...Nf6 or 1...d6. " +
        "Went into Queen's Gambit Declined (4), Semi-Slav Defense (1).",
    );
    expect(text).not.toContain("French"); // one game is not a pattern
    expect(text).toContain("- And 1 more met in one game each.");
    const covered = aggregate(
      games.filter((g) => !courseGap(g._a)),
      { ...DEFAULT_FILTER, tc: "rapid" },
    );
    expect(addText(covered, { filter: { ...DEFAULT_FILTER, tc: "rapid" } })).toMatch(
      /games \(rapid\)\.\nThe course had a move for me everywhere/,
    );
  });
});

describe("statistics", () => {
  let games;
  beforeAll(() => {
    games = fixtureGames();
    for (const g of games) g._a = analyseGame(g, ctx);
  });

  it("counts games, colours and coverage", () => {
    const st = aggregate(games);
    expect(st.n).toBe(SPECS.length);
    expect(st.col.w.n).toBe(SPECS.filter((s) => s[0] === "w").length);
    expect(st.named).toBe(SPECS.length);
    expect(st.lines["it-pianissimo"].full).toBe(3);
    expect(st.ops.italian.n).toBeGreaterThanOrEqual(11);
  });

  it("filters by time control, colour and rating", () => {
    expect(aggregate(games, { ...DEFAULT_FILTER, tc: "bullet" }).n).toBe(5);
    expect(aggregate(games, { ...DEFAULT_FILTER, color: "b" }).n).toBe(SPECS.filter((s) => s[0] === "b").length);
    const rated = games.filter((g) => g.rt).length;
    expect(aggregate(games, { ...DEFAULT_FILTER, rated: true }).n).toBe(rated);
    expect(matches(games[0], DEFAULT_FILTER)).toBe(true);
  });

  it("tracks punishments of drilled mistakes", () => {
    const st = aggregate(games);
    const trap = st.devOpp.find((d) => d.san === "Nxe4");
    expect(trap).toMatchObject({ n: 3, replied: 3, punished: 2 });
    const c3 = st.devOpp.find((d) => d.san === "c3");
    expect(c3).toMatchObject({ n: 2, punished: 1 });
  });

  it("indexes every position for the explorer", () => {
    const st = aggregate(games);
    const start = st.explorer.get(ctx.intern.get(positionKey(new E.Position())));
    expect(start.w.get("e2e4").n).toBe(16);
    expect(start.b.get("e2e4").n + start.b.get("d2d4").n + start.b.get("c2c4").n).toBe(14);
  });

  it("recommends my repeated departures and missed punishments", () => {
    const kinds = recommendations(aggregate(games)).map((r) => r.kind + ":" + (r.d ? r.d.san : ""));
    expect(kinds).toEqual(expect.arrayContaining(["me:a3", "me:e5", "trap:Nxe4", "trap:c3"]));
    // what the course lacks is listed apart, as openings to add
    expect(kinds.every((k) => /^(me|trap|opp|learn|mistake):/.test(k))).toBe(true);
  });
});

describe("engine review", () => {
  it("plans from where the game left the course, judging only my moves", () => {
    const g = gameOf("e4 e5 Nf3 Nc6 Bc4 Bc5 a3 Nf6 d3 d6 Nc3 O-O");
    g._a = analyseGame(g, ctx);
    const plan = reviewPlan(g, g._a, ctx.rep);
    expect(plan.steps[0].ply).toBe(6);
    expect(plan.judged).toEqual([6, 8, 10]);
    expect(plan.end).toBe(12); // a short game: its last position
    expect(plan.steps.map((s) => s.ply)).toEqual([6, 7, 8, 9, 10, 11, 12]);
  });

  it("grades moves by the winning chances they lose", () => {
    const g = gameOf("e4 e5 Nf3 Nc6 Bc4 Bc5 a3 Nf6 d3 d6 Nc3 O-O");
    g._a = analyseGame(g, ctx);
    const plan = reviewPlan(g, g._a, ctx.rep);
    const cps = { 6: 40, 7: 10, 8: 20, 9: -250, 10: -200, 11: -210, 12: -220 };
    const evals = new Map(Object.entries(cps).map(([k, cp]) => [+k, { cp, best: k === "8" ? "b1c3" : "" }]));
    const rv = judgeReview(g, plan, evals);
    expect(rv.m).toHaveLength(1);
    expect(rv.m[0][0]).toBe(8);
    expect(classify(rv.m[0][1])).toBe("mistake");
    expect(rv.e).toBe(-220);
    const d = describeMark(g, rv.m[0]);
    expect(d).toMatchObject({ san: "d3", best: "Nc3", kind: "mistake" });
  });

  it("collects mistakes repeated across games", () => {
    const g1 = gameOf("e4 e5 Nf3 Nc6 Bc4 Bc5 a3 Nf6 d3 d6", "w", 0, { id: "g1" });
    const g2 = gameOf("e4 e5 Nf3 Nc6 Bc4 Bc5 a3 Nf6 d3 O-O", "w", 0, { id: "g2" });
    for (const g of [g1, g2]) {
      g._a = analyseGame(g, ctx);
      g.rv = { v: 1, s: 6, to: 10, e: -150, m: [[8, 24, 180, "b1c3"]] };
    }
    const st = aggregate([g1, g2]);
    expect(st.mistakeList[0]).toMatchObject({ n: 2, san: "d3", best: "b1c3", games: ["g1", "g2"] });
    expect(recommendations(st)[0].kind).toBe("mistake");
    expect(st.col.w.evn).toBe(2);
  });
});

describe("saving", () => {
  it("round-trips games, months and the engine cache", () => {
    const evals = new Map([["k1", [30, "e2e4", "sf"]]]);
    const s = serialize({
      user: "x",
      fetched: 5,
      since: "2026/01",
      done: { "2026/02": 1 },
      eng: { a: 1 },
      evals,
      games: [{ id: "1", c: "w", m: "e4", r: 1, _a: { big: true }, rv: { e: 1, m: [] } }],
    });
    expect(s.games[0]._a).toBeUndefined();
    const back = deserialize(JSON.parse(JSON.stringify(s)));
    expect(back).toMatchObject({ user: "x", since: "2026/01", done: { "2026/02": 1 } });
    expect(back.evals.get("k1")).toEqual([30, "e2e4", "sf"]);
    expect(back.games[0].rv).toEqual({ e: 1, m: [] });
  });

  it("reads the version 1 format and drops broken records", () => {
    const v1 = {
      v: 1,
      user: "x",
      fetched: 1,
      last: "2026/03",
      eng: { k: 10 },
      games: [
        { id: "a", c: "w", m: "e4", t: Date.UTC(2026, 1, 10) / 1000 },
        { id: "b", c: "z", m: "" },
      ],
    };
    const back = deserialize(v1);
    expect(back.games).toHaveLength(1);
    expect(back.since).toBe("2026/02");
    expect(back.done).toEqual({});
    expect(back.eng).toEqual({ k: 10 });
    expect(deserialize(null)).toBeNull();
  });
});

describe("opponent mistakes and personal drills", () => {
  it("records the opponent's mistakes and what the reply made of them", () => {
    const g = gameOf("e4 e5 Nf3 Nc6 Bc4 Bc5 a3 Nf6 d3 Qe7 Nc3 a6", "w", 1, { id: "pd" });
    g._a = analyseGame(g, ctx);
    const plan = reviewPlan(g, g._a, ctx.rep);
    expect(plan.opp).toEqual([7, 9, 11].filter((p) => p < 12));
    // 5...Qe7 (ply 9) throws the game away; 6.Nc3 (ply 10) gives most of it back
    const cps = { 6: 30, 7: 20, 8: 20, 9: 30, 10: 450, 11: 60, 12: 70 };
    const evals = new Map(Object.entries(cps).map(([k, cp]) => [+k, { cp, best: k === "10" ? "f3g5" : "" }]));
    const rv = judgeReview(g, plan, evals);
    expect(rv.o).toHaveLength(1);
    expect(rv.o[0][0]).toBe(9);
    expect(missedPunishment(rv.o[0])).toBe(true);
    g.rv = rv;
    const missed = missedPunishments([g]);
    expect(missed).toHaveLength(1);
    const d = personalDrill(missed[0]);
    expect(d).toMatchObject({ source: "game", type: "punish", bad: "Qe7", id: "game:pd:9" });
    expect(d.pre).toHaveLength(9);
    expect(mainLine(d.tree)).toEqual(["Ng5"]);
    expect(d.why).toMatch(/gave back/);
  });

  it("does not count a mistake you punished", () => {
    expect(missedPunishment([9, 40, 5, "x"])).toBe(false);
    expect(missedPunishment([9, 40, 25, "x"])).toBe(true);
    expect(missedPunishment([9, 22, 8, "x"])).toBe(false);
  });

  it("collects missed punishments in the statistics", () => {
    const g = gameOf("e4 e5 Nf3 Nc6 Bc4 Bc5 a3 Nf6 d3 Qe7 Nc3 a6", "w", 1, { id: "pd2" });
    g._a = analyseGame(g, ctx);
    g.rv = { v: 1, s: 6, to: 12, e: 40, m: [], o: [[9, 35, 30, "f3g5"]] };
    const st = aggregate([g]);
    expect(st.oppMistakes).toBe(1);
    expect(st.missed).toHaveLength(1);
  });
});
