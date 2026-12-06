// Builds a fake chess.com public-API archive for one player, shaped like the
// real responses (https://www.chess.com/news/view/published-data-api):
//
//   GET /pub/player/{user}/games/archives  -> { archives: [monthUrl, ...] }
//   GET /pub/player/{user}/games/YYYY/MM   -> { games: [game, ...] }
//
// The games are chosen to exercise the analysis: lessons followed to the end,
// deviations by both sides, a drilled trap punished and not punished, games
// that reach a course line by transposition, openings the course does not
// teach, and games that must be ignored (Chess960, a custom start position).

export const USER = "TestPlayer";
export const API = "https://api.chess.com/pub/player/";

// [colour I play, moves, my result, time class]
export const SPECS = [
  // Italian, followed to the end of the Giuoco Pianissimo lesson
  ["w", "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 h3 h6 Nbd2 Re8 Nf1 Be6", "win", "blitz"],
  ["w", "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 h3 h6 Nbd2 Re8 Nf1 Be6", "draw", "blitz"],
  ["w", "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 h3 h6 Nbd2 Re8 Nf1 Be6", "loss", "blitz"],
  // I leave the course with 4.a3 (the course plays c3, d3, b4, d4, O-O or Nc3)
  ["w", "e4 e5 Nf3 Nc6 Bc4 Bc5 a3 Nf6 d3 d6", "loss", "rapid"],
  ["w", "e4 e5 Nf3 Nc6 Bc4 Bc5 a3 Nf6 d3 d6", "loss", "rapid"],
  ["w", "e4 e5 Nf3 Nc6 Bc4 Bc5 a3 Nf6 d3 O-O", "win", "rapid"],
  // the opponent grabs e4 in the Two Knights, a drilled mistake
  ["w", "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Nxe4 Bxf7+ Ke7 d4", "win", "blitz"],
  ["w", "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Nxe4 Bxf7+ Ke7 d4", "win", "blitz"],
  ["w", "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Nxe4 Nxe4 d5 Bxd5 Qxd5", "loss", "blitz"],
  // the Italian reached by another move order
  ["w", "e4 e5 Bc4 Nc6 Nf3 Bc5 c3 Nf6 d3 d6", "win", "blitz"],
  ["w", "e4 e5 Bc4 Nc6 Nf3 Bc5 c3 Nf6 d3 d6", "win", "blitz"],
  // 1...c5 against my 1.e4: not in the course
  ["w", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6", "win", "bullet"],
  ["w", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6", "loss", "bullet"],
  ["w", "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5", "loss", "bullet"],
  ["w", "e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Nf6", "draw", "bullet"],
  ["w", "e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 Bg4", "loss", "bullet"],
  // Najdorf, English Attack, as Black
  ["b", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7", "win", "blitz"],
  ["b", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7", "draw", "blitz"],
  // I leave the Sicilian with 5...e5
  ["b", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Bb5+ Bd7", "loss", "blitz"],
  ["b", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Bb5+ Bd7", "loss", "blitz"],
  // the opponent plays 5.c3?, a drilled mistake: punished once, missed once
  ["b", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 c3 Nxe4 Bb5+ Bd7", "win", "rapid"],
  ["b", "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 c3 Nc6 Bd3 e5", "draw", "rapid"],
  // King's Indian, main line
  ["b", "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5", "draw", "rapid"],
  ["b", "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5", "win", "rapid"],
  // the King's Indian reached from the English
  ["b", "c4 g6 d4 Nf6 Nc3 Bg7 e4 d6 Nf3 O-O", "win", "rapid"],
  // 1...d5 against 1.d4: not in the course
  ["b", "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7", "loss", "blitz"],
  ["b", "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7", "loss", "blitz"],
  ["b", "d4 d5 c4 e6 Nc3 Nf6 Nf3 Be7", "draw", "blitz"],
  ["b", "d4 d5 c4 e6 Nf3 Nf6 Nc3 Be7", "win", "blitz"],
  ["b", "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6", "loss", "blitz"],
];

// games the analysis must skip
export const IGNORED = [
  { rules: "chess960", moves: "e4 e5 Nf3 Nc6" },
  { rules: "chess", moves: "e4 e5", setup: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1" },
];

const RESULT = {
  win: ["win", "resigned"],
  loss: ["resigned", "win"],
  draw: ["agreed", "agreed"],
};

function monthKey(d) {
  return d.getUTCFullYear() + "/" + String(d.getUTCMonth() + 1).padStart(2, "0");
}

function pgn(moves, white, black, header) {
  const toks = moves.split(" ");
  let body = "";
  toks.forEach((san, i) => {
    const n = Math.floor(i / 2) + 1;
    // chess.com writes every move with its number and a clock comment
    body += (i % 2 === 0 ? n + ". " : n + "... ") + san + " {[%clk 0:02:5" + (i % 10) + ".9]} ";
  });
  return (
    '[Event "Live Chess"]\n[Site "Chess.com"]\n[White "' +
    white +
    '"]\n[Black "' +
    black +
    '"]\n[Result "' +
    header +
    '"]\n[TimeControl "180"]\n\n' +
    body +
    header +
    "\n"
  );
}

export function makeGame(i, [colour, moves, result, timeClass], when, extra = {}) {
  const me = { username: USER, rating: 1500 + i, result: RESULT[result][0] };
  const them = { username: "opponent" + i, rating: 1480 + 3 * i, result: RESULT[result][1] };
  const white = colour === "w" ? me : them;
  const black = colour === "w" ? them : me;
  const header = white.result === "win" ? "1-0" : black.result === "win" ? "0-1" : "1/2-1/2";
  return {
    url: "https://www.chess.com/game/live/" + (1000 + i),
    pgn: pgn(moves, white.username, black.username, header),
    time_control: "180",
    end_time: Math.floor(when / 1000),
    rated: i % 5 !== 0,
    uuid: "uuid-" + i,
    initial_setup: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    fen: "irrelevant",
    time_class: timeClass,
    rules: "chess",
    white,
    black,
    eco: "https://www.chess.com/openings/Some-Opening",
    ...extra,
  };
}

/** Every URL the app may request, mapped to its JSON body. */
export function buildArchive(now = new Date()) {
  const thisMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const lastMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const base = API + USER.toLowerCase() + "/games/";
  const months = [lastMonth, thisMonth];
  const byMonth = { [monthKey(lastMonth)]: [], [monthKey(thisMonth)]: [] };
  SPECS.forEach((spec, i) => {
    const m = months[i % 2];
    const when = m.getTime() + (i + 1) * 3600 * 1000;
    byMonth[monthKey(m)].push(makeGame(i, spec, when));
  });
  IGNORED.forEach((x, k) => {
    const g = makeGame(100 + k, ["w", x.moves, "win", "blitz"], thisMonth.getTime() + k * 1000, {
      rules: x.rules,
    });
    if (x.setup) g.initial_setup = x.setup;
    byMonth[monthKey(thisMonth)].push(g);
  });
  const routes = {
    [base + "archives"]: { archives: months.map((m) => base + monthKey(m)) },
  };
  months.forEach((m) => {
    routes[base + monthKey(m)] = { games: byMonth[monthKey(m)] };
  });
  return routes;
}
