/* The Board: a free board where you move both sides and nothing plays by
   itself. It names the opening of the position on screen, lists the named
   lines that continue from it, and says where your course and your games
   have been there. */
import * as E from "../engine/index.js";
import { lessonList } from "../course/repertoire.js";
import { ecoContinuations, loadEco, openingOf } from "../games/eco.js";
import { positionKey } from "../games/moves.js";
import { bookMoves, repertoire } from "../games/repertoire.js";
import { S } from "../state.js";
import { esc, moveLabel } from "../util.js";
import { boardPos, reviewing } from "./board.js";
import { setCoach } from "./coach.js";

let eco = null;
let loading = null;
/** The opening table, loaded once; `then` runs when it arrives. */
export function withEco(then) {
  if (eco) return eco;
  if (!loading)
    loading = loadEco().then((db) => {
      eco = db;
      then();
    });
  return null;
}

const shownPly = () => (reviewing() ? S.review : S.path.length);

/** Position keys from the start to the position on screen. */
function keysToShown() {
  const p = new E.Position();
  const keys = [positionKey(p)];
  const n = shownPly();
  for (let i = 0; i < n; i++) {
    p.make(S.path[i].move);
    keys.push(positionKey(p));
  }
  return keys;
}

/** The course's lessons through a position, for each colour. */
function courseAt(key) {
  const rep = repertoire();
  const out = [];
  for (const side of ["white", "black"]) {
    const n = rep.byKey[side][key];
    if (!n || !n.lessons.length) continue;
    const seen = new Set();
    const lessons = n.lessons
      .filter((x) => !seen.has(x.line.id) && seen.add(x.line.id))
      .sort((a, b) => lessonList(a.op).indexOf(a.line) - lessonList(b.op).indexOf(b.line));
    out.push({ side, node: n, lessons });
  }
  return out;
}

/** What the coach says about the position on screen. */
export function boardCoach() {
  const db = withEco(boardCoach);
  const k = shownPly();
  const last = k > 0 ? S.path[k - 1] : null;
  let txt;
  if (!db) txt = "Loading the opening names…";
  else {
    const o = openingOf(db, keysToShown());
    if (!o.named) txt = k ? "No named opening yet." : "The starting position. Make a move for either side.";
    else {
      txt = "<b>" + esc(o.named.name) + "</b> (" + esc(o.named.eco) + ")";
      if (o.at < k) txt += o.inTable ? ", still on named lines." : ", left the opening table after that.";
      else txt += ".";
    }
    const course = courseAt(positionKey(boardPos()));
    if (course.length)
      txt +=
        " In your course " +
        course
          .map((c) => "as " + (c.side === "white" ? "White" : "Black") + " (" + c.lessons.length + " lessons)")
          .join(" and ") +
        ".";
  }
  setCoach(
    last ? moveLabel(k - 1) + " " + last.san : "Board",
    txt,
    null,
    "Move either side; nothing plays by itself. Back and Forward step through; a move from an earlier position starts a new line.",
    '<button class="mini" id="aBoardReset">Start position</button>',
    null,
    "",
  );
  const b = document.getElementById("aBoardReset");
  if (b) b.onclick = () => document.dispatchEvent(new CustomEvent("kibitz:board-reset"));
}

/** The Board's part of the Line tab, for the position on screen. */
export function boardPanel(P) {
  const db = withEco(() => document.dispatchEvent(new CustomEvent("kibitz:rerender")));
  if (!db) return '<div class="empty">Loading the opening names…</div>';
  const key = positionKey(P);
  const k = shownPly();
  const o = openingOf(db, keysToShown());
  let h = '<div class="h">Opening</div>';
  if (o.named) {
    h +=
      '<div class="bo-name">' +
      esc(o.named.name) +
      ' <span class="bo-eco">' +
      esc(o.named.eco) +
      "</span></div>" +
      '<p class="xnote">' +
      (o.at === k
        ? "This position has the name."
        : "Named at " +
          moveLabel(o.at - 1) +
          esc(S.path[o.at - 1].san) +
          (o.inTable ? "; named lines continue from here." : "; the moves since are not in the opening table.")) +
      "</p>";
  } else h += '<div class="empty">' + (k ? "No named opening yet." : "The starting position.") + "</div>";

  const conts = ecoContinuations(db, key);
  if (conts.length) {
    h += '<div class="h">Named continuations</div>';
    for (const c of conts.slice(0, 12)) {
      h +=
        '<button class="xrow" data-xmove="' +
        c.uci +
        '" title="Play it"><span class="xsan">' +
        esc(moveLabel(k) + c.san) +
        '</span><span class="bo-to">' +
        esc(c.name) +
        '</span><span class="xn" title="named lines beyond">' +
        c.n +
        "</span></button>";
    }
    if (conts.length > 12) h += '<p class="xnote">and ' + (conts.length - 12) + " rarer moves.</p>";
  }

  const course = courseAt(key);
  if (course.length) {
    h += '<div class="h">In your course</div>';
    for (const c of course) {
      const book = bookMoves(c.node);
      h +=
        '<p class="xnote">As ' +
        (c.side === "white" ? "White" : "Black") +
        ": " +
        c.lessons.length +
        " lesson" +
        (c.lessons.length === 1 ? "" : "s") +
        " pass" +
        (c.lessons.length === 1 ? "es" : "") +
        " through here" +
        (book.length ? "; the course plays <b>" + esc(book.join(", ")) + "</b>" : "; a lesson ends here") +
        ".</p>";
      for (const x of c.lessons.slice(0, 4))
        h +=
          '<button class="br" data-open-lesson="' +
          x.op.id +
          "|" +
          x.line.id +
          '"><span class="san">' +
          esc(x.line.eco) +
          '</span><span><span class="nmx">' +
          esc(x.line.name) +
          '</span><span class="sub">' +
          esc(x.op.name) +
          "</span></span></button>";
      if (c.lessons.length > 4) h += '<p class="xnote">and ' + (c.lessons.length - 4) + " more.</p>";
    }
  }
  return h;
}
