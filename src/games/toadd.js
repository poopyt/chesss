/* Openings to add to the course: the words for the entries aggregate() puts
   in st.toAdd, and the whole list as plain text. Pure: no DOM, no state. */
import { fmtPath } from "../course/repertoire.js";
import { gN, gPct, moveLabel } from "../util.js";
import { bookMoves } from "./repertoire.js";

export const SIDE = { w: "White", b: "Black" };
const VARS_SHOWN = 3;

/** The moves up to and including the one the course has nothing for. */
export const addLine = (t) => fmtPath(t.path.concat(t.san), 0);

/** An entry's name. A position the table does not name goes by the opening
    it came from and the move, so a sideline of the Giuoco Pianissimo does
    not read as the Pianissimo itself; with no name at all, by its moves. */
export function addName(t) {
  if (!t.name) return "After " + addLine(t);
  return t.named ? t.name : t.name + ", " + moveLabel(t.ply) + t.san;
}

/** What the course plays where you played your own first move. */
const courseFirst = (t) =>
  bookMoves(t.node)
    .map((m) => moveLabel(t.ply) + m)
    .join(" or ");

/** Why the course has nothing here, in a few words. */
export function addWhy(t) {
  return t.me ? "your move: the course starts " + courseFirst(t) : "your opponents' move: no lesson answers it";
}

/** What those games went on to, most often first, each with its count when
    there are several games: a variation loses the entry's own family name
    ("Najdorf Variation", not "Sicilian Defense: Najdorf Variation"). */
export function addVars(t, max = VARS_SHOWN) {
  const pre = t.fam ? t.fam + ": " : null;
  const names = t.varList.slice(0, max).map((v) => {
    const nm = pre && v.name.indexOf(pre) === 0 ? v.name.slice(pre.length) : v.name;
    return nm + (t.n > 1 ? " (" + v.n + ")" : "");
  });
  if (t.varList.length > max) names.push("…");
  return names;
}

function filterText(f) {
  if (!f) return "";
  const parts = [];
  if (f.tc && f.tc !== "all") parts.push(f.tc);
  if (f.color && f.color !== "all") parts.push("as " + SIDE[f.color]);
  if (f.rated) parts.push("rated");
  return parts.length ? " (" + parts.join(", ") + ")" : "";
}

/**
 * The list as plain text, to keep or paste into a course plan. Openings met
 * in a single game are counted, not listed: one game is not a pattern.
 * opts: { user, filter } say whose games and which were counted.
 */
export function addText(st, { user = "", filter = null } = {}) {
  const out = [
    "Openings to add to my Kibitz course",
    "From " + gN(st.n) + filterText(filter) + (user ? " of " + user + " on chess.com" : "") + ".",
  ];
  if (!st.toAdd.length) {
    out.push("The course had a move for me everywhere these games went: nothing to add.");
    return out.join("\n");
  }
  out.push("In " + st.uncovered + " of them (" + gPct(st.uncovered, st.n) + ") the course had no move for me to play.");
  for (const c of ["w", "b"]) {
    const list = st.toAdd.filter((t) => t.side === c);
    if (!list.length) continue;
    const kept = list.filter((t) => t.n >= 2);
    out.push("", "As " + SIDE[c] + ":");
    for (const t of kept) {
      let l = "- " + addName(t) + (t.name ? " (" + addLine(t) + ")" : "") + ": " + gN(t.n);
      l += ", scored " + gPct(t.pts, t.n);
      l += t.me ? "; my own move, the course plays " + courseFirst(t) : "; my opponents' choice";
      const vars = addVars(t);
      if (vars.length) l += ". Went into " + vars.join(", ");
      out.push(l + ".");
    }
    const once = list.length - kept.length;
    if (once) out.push((kept.length ? "- And " : "- ") + once + " more met in one game each.");
  }
  return out.join("\n");
}
