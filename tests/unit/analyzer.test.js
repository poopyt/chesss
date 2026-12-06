import { describe, expect, it } from "vitest";
import * as E from "../../src/engine/index.js";
import {
  builtinSearch,
  moveLoss,
  winPct,
  fmtCp,
  moveToUci,
  parseBestmove,
  parseInfo,
  uciLineToSan,
  uciToMove,
  whiteCp,
} from "../../src/analyzer.js";

describe("UCI parsing", () => {
  it("reads depth, score and principal variation", () => {
    expect(
      parseInfo("info depth 12 seldepth 18 multipv 1 score cp 34 nodes 81234 nps 400000 time 203 pv e2e4 e7e5 g1f3"),
    ).toEqual({ depth: 12, cp: 34, mate: null, pv: ["e2e4", "e7e5", "g1f3"] });
    expect(parseInfo("info depth 9 score mate -3 nodes 100 pv h7h8")).toEqual({
      depth: 9,
      cp: null,
      mate: -3,
      pv: ["h7h8"],
    });
  });

  // Below full strength Stockfish searches four lines and prints them in
  // order; only the first is the evaluation of the position.
  it("ignores every line but the best of a MultiPV search", () => {
    expect(parseInfo("info depth 10 multipv 2 score cp -15 pv d2d4")).toBeNull();
    expect(parseInfo("info depth 10 multipv 4 score cp -80 pv a2a3")).toBeNull();
    expect(parseInfo("info depth 10 multipv 1 score cp 30 pv e2e4").cp).toBe(30);
  });

  it("ignores aspiration bounds and lines without a score", () => {
    expect(parseInfo("info depth 14 score cp 50 lowerbound nodes 10")).toBeNull();
    expect(parseInfo("info depth 14 score cp 50 upperbound nodes 10")).toBeNull();
    expect(parseInfo("info currmove e2e4 currmovenumber 1")).toBeNull();
    expect(parseInfo("info string NNUE disabled")).toBeNull();
    expect(parseInfo("bestmove e2e4")).toBeNull();
  });

  it("reads bestmove", () => {
    expect(parseBestmove("bestmove e2e4 ponder e7e5")).toBe("e2e4");
    expect(parseBestmove("bestmove e7e8q")).toBe("e7e8q");
    expect(parseBestmove("bestmove (none)")).toBeNull();
    expect(parseBestmove("info depth 1")).toBeUndefined();
  });
});

describe("built-in engine", () => {
  it("answers in UCI terms, from the side to move", () => {
    const res = builtinSearch({ fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", depth: 3, movetime: 1500 });
    expect(res.best).toBe("d1d8");
    expect(res.pv[0]).toBe("d1d8");
    expect(res.cp).toBeGreaterThan(90000);
  });

  it("scores a finished game like Stockfish does", () => {
    const mated = builtinSearch({ fen: "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3" });
    expect(mated).toMatchObject({ best: null, mate: 0 });
    const stalemate = builtinSearch({ fen: "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1" });
    expect(stalemate).toMatchObject({ best: null, cp: 0 });
  });

  it("keeps the promotion piece", () => {
    const p = new E.Position("8/P7/8/8/8/8/8/k6K w - - 0 1");
    const knight = p.moves().find((m) => m.promo === E.KNIGHT);
    expect(moveToUci(knight)).toBe("a7a8n");
  });

  it("still plays a legal move when weakened", () => {
    const fen = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
    for (let i = 0; i < 5; i++) {
      const res = builtinSearch({ fen, skill: 3, movetime: 200 });
      expect(uciToMove(new E.Position(fen), res.best)).toBeTruthy();
    }
  });
});

describe("score helpers", () => {
  it("turns side-to-move scores into White's point of view", () => {
    expect(whiteCp({ cp: 50 }, E.WHITE)).toBe(50);
    expect(whiteCp({ cp: 50 }, E.BLACK)).toBe(-50);
    expect(whiteCp({ mate: 2 }, E.BLACK)).toBe(-100000);
    expect(whiteCp({ mate: 0 }, E.WHITE)).toBe(-100000); // White is mated
  });

  it("formats scores", () => {
    expect(fmtCp(34)).toBe("+0.34");
    expect(fmtCp(-120)).toBe("-1.20");
    expect(fmtCp(100000)).toBe("+M");
    expect(fmtCp(-99990)).toBe("-M");
  });

  it("turns a UCI line into SAN", () => {
    expect(uciLineToSan(new E.Position().fen(), ["e2e4", "e7e5", "g1f3", "b8c6", "f1b5"])).toEqual([
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bb5",
    ]);
    expect(uciLineToSan(new E.Position().fen(), ["e2e4", "e2e4"])).toEqual(["e4"]);
  });
});

describe("move loss", () => {
  it("measures centipawns and winning chances from the mover's side", () => {
    const white = moveLoss(50, -150, true);
    expect(white.cp).toBe(200);
    expect(white.pct).toBeGreaterThan(15);
    expect(white.mate).toBeNull();
    const black = moveLoss(-50, 150, false);
    expect(black.cp).toBe(200);
    expect(moveLoss(-50, -80, false).cp).toBe(0); // Black improved
  });

  it("caps mate scores instead of counting a thousand pawns", () => {
    const allows = moveLoss(30, -100000, true);
    expect(allows.mate).toBe("allows");
    expect(allows.cp).toBe(1030);
    const misses = moveLoss(100000, 300, true);
    expect(misses.mate).toBe("misses");
    expect(misses.cp).toBe(700);
    expect(moveLoss(100000, 100000, true)).toMatchObject({ cp: 0, mate: null });
  });

  it("weighs a lost position's errors lightly", () => {
    expect(moveLoss(-900, -1100, true).pct).toBeLessThan(moveLoss(100, -100, true).pct / 5);
  });

  it("has a symmetric win curve", () => {
    expect(winPct(0)).toBe(50);
    expect(winPct(300) + winPct(-300)).toBeCloseTo(100);
    expect(winPct(100000)).toBe(100);
  });
});
