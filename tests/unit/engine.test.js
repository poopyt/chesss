import { describe, expect, it } from "vitest";
import * as E from "../../src/engine/index.js";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** Plays SAN moves from a FEN (or the start) and returns the position. */
function play(moves, fen) {
  const p = new E.Position(fen);
  for (const san of moves.split(" ").filter(Boolean)) {
    const m = p.moveFromSan(san);
    if (!m) throw new Error("illegal: " + san + " in " + p.fen());
    p.make(m);
  }
  return p;
}

// Reference node counts from the Chess Programming Wiki's perft results.
describe("move generation (perft)", () => {
  it.each([
    ["start position", START, [20, 400, 8902, 197281]],
    ["kiwipete", "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", [48, 2039, 97862]],
    ["position 3", "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1", [14, 191, 2812, 43238]],
    ["position 4", "r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1", [6, 264, 9467]],
    ["position 5", "rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8", [44, 1486, 62379]],
  ])("%s", (_, fen, counts) => {
    counts.forEach((n, i) => expect(E.perft(new E.Position(fen), i + 1)).toBe(n));
  });
});

describe("FEN", () => {
  it.each([
    START,
    "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1",
    "rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2",
    "8/8/8/3k4/8/8/8/4K3 w - - 12 60",
  ])("round-trips %s", (fen) => {
    expect(new E.Position(fen).fen()).toBe(fen);
  });

  it("tracks castling rights, en passant and the move counters", () => {
    expect(play("e4").fen()).toBe("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1");
    expect(play("e4 e5 Nf3 Nc6 Bc4 Nf6 O-O").fen()).toBe(
      "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 5 4",
    );
    expect(play("a4 h5 Ra3 Rh6").fen()).toContain(" Kq - 2 3");
  });

  it("unmake restores the position exactly", () => {
    const p = new E.Position("r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1");
    const before = p.fen();
    for (const m of p.moves()) {
      p.make(m);
      p.unmake();
      expect(p.fen()).toBe(before);
    }
  });
});

describe("SAN", () => {
  it("writes check, mate, castling and promotion", () => {
    const p = play("f3 e5 g4");
    const mate = p.moveFromSan("Qh4");
    expect(p.san(mate)).toBe("Qh4#");
    expect(play("e4 e5 Nf3 Nc6 Bc4 Nf6").san(play("e4 e5 Nf3 Nc6 Bc4 Nf6").moveFromSan("O-O"))).toBe("O-O");
    const promo = new E.Position("8/P7/8/8/8/8/8/k6K w - - 0 1");
    const sans = promo.moves().map((m) => promo.san(m));
    expect(sans).toEqual(expect.arrayContaining(["a8=Q+", "a8=R+", "a8=B", "a8=N"]));
  });

  it("disambiguates by file, then rank, then square, among legal moves only", () => {
    const files = new E.Position("4k3/8/8/8/8/8/4K3/R6R w - - 0 1");
    expect(files.moves().map((m) => files.san(m))).toEqual(expect.arrayContaining(["Rad1", "Rhd1"]));
    const ranks = new E.Position("4k3/8/8/R7/8/8/8/R3K3 w - - 0 1");
    expect(ranks.moves().map((m) => ranks.san(m))).toEqual(expect.arrayContaining(["R5a3", "R1a3"]));
    // the d5 knight is pinned to the king, so the c6 knight's move needs no file
    const pinned = play("e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3");
    expect(pinned.san(pinned.moveFromSan("Nb4"))).toBe("Nb4");
  });

  it("reads loose spellings: castling with zeros, missing promotion, redundant file", () => {
    const p = play("e4 e5 Nf3 Nc6 Bc4 Nf6");
    expect(p.moveFromSan("0-0")).toBeTruthy();
    expect(new E.Position("8/P7/8/8/8/8/8/k6K w - - 0 1").moveFromSan("a8")).toBeTruthy();
    const pinned = play("e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3");
    expect(pinned.moveFromSan("Ncb4")).toEqual(pinned.moveFromSan("Nb4"));
    expect(p.moveFromSan("Ke2")).toBeTruthy();
    expect(p.moveFromSan("Qh5x")).toBeNull();
  });

  it("handles en passant", () => {
    const p = play("e4 a6 e5 d5");
    const ep = p.moveFromSan("exd6");
    expect(ep).toBeTruthy();
    expect(p.san(ep)).toBe("exd6");
    p.make(ep);
    expect(p.board[E.fromAlg("d5")]).toBe(0);
  });
});

describe("search", () => {
  it("finds mate in one", () => {
    const p = new E.Position("6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1");
    const r = E.think(p, { depth: 3, time: 2000 });
    expect(r.san).toBe("Rd8#");
  });

  it("takes a hanging queen", () => {
    const p = new E.Position("4k3/8/8/3q4/8/8/3R4/4K3 w - - 0 1");
    expect(E.think(p, { depth: 3, time: 2000 }).san).toBe("Rxd5");
  });

  it("evaluates from the side to move, symmetrically", () => {
    const w = new E.Position("4k3/8/8/8/8/8/8/Q3K3 w - - 0 1");
    const b = new E.Position("q3k3/8/8/8/8/8/8/4K3 b - - 0 1");
    expect(E.evaluate(w)).toBeGreaterThan(800);
    expect(E.evaluate(w)).toBe(E.evaluate(b));
  });

  it("returns null when there is no legal move", () => {
    expect(E.think(play("f3 e5 g4 Qh4"), { depth: 2 })).toBeNull();
  });
});

describe("tactics helpers", () => {
  it("finds a loose piece", () => {
    const p = new E.Position("4k3/8/8/3n4/8/8/3R4/4K3 b - - 0 1");
    const loose = E.loosePieces(p, E.BLACK);
    expect(loose).toHaveLength(1);
    expect(E.alg(loose[0].sq)).toBe("d5");
    expect(loose[0].info.undefended).toBe(true);
  });

  it("counts material", () => {
    expect(E.materialCount(new E.Position(START), E.WHITE)).toBe(8 * 100 + 2 * 320 + 2 * 333 + 2 * 510 + 950);
  });
});

describe("rules", () => {
  it("keys transpositions alike and ignores move counters", () => {
    expect(E.positionKey(play("d4 d5 Nf3"))).toBe(E.positionKey(play("Nf3 d5 d4")));
    expect(E.positionKey(play("e4 e5 Nf3 Nc6 Bc4"))).toBe(E.positionKey(play("e4 e5 Bc4 Nc6 Nf3")));
    expect(E.positionKey(play("Nf3 Nf6 Ng1 Ng8"))).toBe(E.positionKey(new E.Position()));
  });

  it("counts an en passant square only when a capture is possible", () => {
    // after 1.e4 nothing can take on e3; after 1.e4 a6 2.e5 d5 exd6 is legal
    const noEp = new E.Position("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1");
    expect(E.positionKey(play("e4"))).toBe(E.positionKey(noEp));
    expect(E.positionKey(play("e4 a6 e5 d5"))).not.toBe(E.positionKey(play("e4 d5 e5 a6")));
  });

  it("tells castling rights apart", () => {
    expect(E.positionKey(play("Nf3 Nf6 Rg1 Ng8 Rh1 Nf6 Ng1 Ng8"))).not.toBe(E.positionKey(new E.Position()));
  });

  it("knows insufficient material", () => {
    expect(E.insufficientMaterial(new E.Position("8/8/4k3/8/8/4K3/8/8 w - - 0 1"))).toBe(true);
    expect(E.insufficientMaterial(new E.Position("8/8/4k3/8/8/4K3/8/5N2 w - - 0 1"))).toBe(true);
    expect(E.insufficientMaterial(new E.Position("8/8/4k3/8/2b5/4K3/8/5B2 w - - 0 1"))).toBe(true); // both light
    expect(E.insufficientMaterial(new E.Position("8/8/4k3/8/3b4/4K3/8/5B2 w - - 0 1"))).toBe(false);
    expect(E.insufficientMaterial(new E.Position("8/8/4k3/8/8/4K3/4P3/8 w - - 0 1"))).toBe(false);
    expect(E.insufficientMaterial(new E.Position("8/8/4k3/8/8/4K3/8/4NN2 w - - 0 1"))).toBe(false);
  });

  it("reports how a game ended", () => {
    expect(E.outcome(play("f3 e5 g4 Qh4"))).toEqual({ result: "0-1", reason: "checkmate" });
    expect(E.outcome(new E.Position("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"))).toEqual({
      result: "1/2-1/2",
      reason: "stalemate",
    });
    expect(E.outcome(new E.Position("8/8/4k3/8/8/4K3/8/8 w - - 0 1")).reason).toBe("insufficient material");
    expect(E.outcome(new E.Position("8/8/4k3/8/8/4K3/4P3/8 w - - 100 80")).reason).toBe("the fifty-move rule");
    expect(E.outcome(new E.Position())).toBeNull();
  });

  it("spots threefold repetition", () => {
    const p = new E.Position();
    const keys = [E.positionKey(p)];
    for (const san of "Nf3 Nf6 Ng1 Ng8 Nf3 Nf6 Ng1 Ng8".split(" ")) {
      p.make(p.moveFromSan(san));
      keys.push(E.positionKey(p));
    }
    expect(E.outcome(p, keys)).toEqual({ result: "1/2-1/2", reason: "threefold repetition" });
    // the start position only twice: not yet a draw
    expect(E.outcome(p, keys.slice(0, 4).concat([keys[8]]))).toBeNull();
  });
});
