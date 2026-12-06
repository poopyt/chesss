/* ============================================================
   Your games. Fetch a player's archive from chess.com's public
   API, put a name on every opening (the lichess opening table in
   #eco-data), and measure each game against the course: which
   lesson it reached, and who left the line first.
   ============================================================ */
export const GKEY = "kibitz.games.v1";
export const G_MAXPLY = 40; // the deepest named opening is 36 plies, the longest lesson 30
export const G_CAP = 4000; // most recent games kept
export const G_DRAWS = ["agreed", "repetition", "stalemate", "insufficient", "50move", "timevsinsufficient"];
export const G = {
  user: null,
  fetched: 0,
  last: "", // last archive month fetched, "YYYY/MM"
  games: [], // newest first
  eng: {}, // engine verdicts: "fenKey uci" -> centipawns lost
  // this session only
  busy: false,
  msg: "",
  err: "",
  stop: false,
  form: false,
  filter: "all",
  stats: null,
  engRun: null,
};
