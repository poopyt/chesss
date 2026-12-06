/* ============================================================
   State
   ============================================================ */
import * as E from "./engine/index.js";
export const S = {
  mode: "course",
  tab: "course",
  op: null,
  lesson: null, // line object being taught
  phase: "learn", // learn | test
  pos: new E.Position(),
  path: [],
  node: null,
  student: "white", // side the user plays in the course
  playSide: "white", // side the user plays against the engine (the board can be flipped freely)
  orient: "white",
  sel: -1,
  legal: [],
  last: null,
  hint: 0,
  badSq: -1,
  right: 0,
  wrong: 0,
  mistakes: [],
  finished: false,
  arrow: null, // a move to show: { from, to }
  arrowBad: null, // the move played instead, drawn in red beside it
  missPly: -1,
  missCount: 0, // tries at the current ply, so a test can withhold the answer once
  drill: null, // the drill session under way (see ui/drills.js)
  surprise: null, // a mistake the opponent will make in this test (see ui/surprise.js)
  drillProgress: {}, // drill id -> { seen, last, streak, due, n }
  busy: false,
  gen: 0,
  timer: null,
  progress: {},
  lastEval: 0,
  groupOpen: {}, // lesson groups the student has opened or closed by hand
  // stepping back through the moves played so far. -1 means "at the live
  // position"; otherwise the number of plies the board is showing. The line
  // itself is untouched, so Forward always walks back to where you were.
  review: -1,
  reviewPos: null,
  // a chess.com game shown on the board: { g, a, ... } (see games/viewer.js)
  game: null,
};
