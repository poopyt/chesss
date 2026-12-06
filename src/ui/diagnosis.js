/* ============================================================
   Diagnosis (async, engine-backed)
   ============================================================ */
import * as E from "../engine/index.js";
import { Analyzer, moveLoss, uciToMove, whiteCp } from "../analyzer.js";
import { S } from "../state.js";
import { doMove, renderBoard, resetTo } from "./board.js";
import { setCoach } from "./coach.js";
import { promptStudent } from "./lesson.js";
import { esc } from "../util.js";
export function principleFlags(pos, move) {
  const out = [],
    ply = S.path.length,
    t = E.type(move.piece);
  if (ply >= 24) return out;
  const mine = [];
  let i;
  for (i = ply % 2 === 0 ? 0 : 1; i < S.path.length; i += 2) mine.push(S.path[i]);
  if (t === E.QUEEN) {
    let minors = 0;
    mine.forEach(function (x) {
      const tt = E.type(x.move.piece);
      if (tt === E.KNIGHT || tt === E.BISHOP) minors++;
    });
    if (minors < 2 && ply < 14)
      out.push(
        "The queen comes out before the minor pieces. She can be chased with tempo, and every attack on her develops a piece for free.",
      );
  }
  for (i = 0; i < mine.length; i++)
    if (mine[i].move.to === move.from && E.type(mine[i].move.piece) === t && t !== E.PAWN) {
      out.push("This moves the same piece twice in the opening while others are still at home.");
      break;
    }
  if (t === E.KNIGHT && ((move.to & 15) === 0 || (move.to & 15) === 7))
    out.push("A knight on the edge controls half as many squares as one in the centre.");
  if (t === E.PAWN) {
    let pawns = 0;
    mine.forEach(function (x) {
      if (E.type(x.move.piece) === E.PAWN) pawns++;
    });
    if (pawns >= 3 && ply < 16)
      out.push("That is a fourth pawn move in the opening \u2014 each one is a move not spent developing.");
  }
  return out;
}
/* A verdict is only about the move that asked for it, so at most one is ever
   in flight. Anything that moves the student on — another move, a retry, a
   take-back, a new lesson — cancels the engine work and the callback with it;
   without that, a slow answer lands on top of newer feedback and explains a
   move that has already been taken back. */
export const diagJobs = [];
export let diagSeq = 0;
export function cancelDiagnosis() {
  diagSeq++;
  for (let i = 0; i < diagJobs.length; i++) Analyzer.cancel(diagJobs[i]);
  diagJobs.length = 0;
}
export function diagnose(pos, move, san, cb) {
  cancelDiagnosis();
  const my = diagSeq;
  const turn = pos.turn;
  const fenBefore = pos.fen();
  const nx = pos.clone();
  nx.make(move);
  const fenAfter = nx.fen();
  const d = { cost: 0, reasons: [], costLabel: null };
  const deep = Analyzer.isSF() ? 14 : 3;
  diagJobs.push(
    Analyzer.go(fenBefore, { depth: deep }, function (a) {
      if (my !== diagSeq) return;
      const before = whiteCp(a, turn);
      diagJobs.push(
        Analyzer.go(fenAfter, { depth: deep }, function (b) {
          if (my !== diagSeq) return;
          const after = whiteCp(b, nx.turn);
          const loss = moveLoss(before, after, turn === E.WHITE);
          d.cost = loss.cp;
          d.mate = loss.mate;
          if (loss.mate === "allows") d.costLabel = "engine: this allows a forced mate";
          else if (loss.mate === "misses") d.costLabel = "engine: this misses a forced mate";
          else if (d.cost >= 50)
            d.costLabel = "engine: " + (d.cost / 100).toFixed(2) + " pawns worse than the book move";
          const reply = b.best ? uciToMove(nx.clone(), b.best) : null;
          if (reply) {
            const rsan = nx.clone().san(reply);
            if (reply.captured && (E.VAL[E.type(reply.captured)] || 0) >= 300)
              d.reasons.push("The reply <b>" + esc(rsan) + "</b> wins material at once.");
            else if (d.cost >= 60)
              d.reasons.push("The engine answers <b>" + esc(rsan) + "</b> and the position turns against you.");
          }
          const loose = E.loosePieces(nx, turn);
          if (loose.length && E.VAL[loose[0].type] >= 300)
            d.reasons.push(
              "It leaves the " +
                E.pieceName(loose[0].type) +
                " on " +
                E.alg(loose[0].sq) +
                " " +
                (loose[0].info.undefended ? "undefended" : "defended only by a more valuable piece") +
                ".",
            );
          principleFlags(pos, move).forEach(function (r) {
            d.reasons.push(r);
          });
          cb(d);
        }),
      );
    }),
  );
}
export function whyHtml(d, trap) {
  let h = '<div class="why">';
  if (trap) {
    const kl = { practical: "PRACTICAL TRY", inaccuracy: "INACCURACY", easy: "EASY WIN" }[trap.kind];
    h +=
      "<b>" +
      esc(trap.name) +
      "</b> " +
      (kl ? '<span style="color:var(--ink3);font-family:var(--mono);font-size:10px">' + kl + "</span>" : "") +
      "<br>" +
      esc(trap.why);
    if (trap.caveat) h += '<br><span style="color:var(--ink3);font-size:11.5px">' + esc(trap.caveat) + "</span>";
    if (trap.bestWhy) h += "<br><br><b>Instead:</b> " + esc(trap.bestWhy);
  } else if (d) {
    if (d.mate === "allows") h += "<b>That allows a forced mate.</b> ";
    else if (d.mate === "misses") h += "<b>That misses a forced mate.</b> ";
    else if (d.cost >= 150) h += "<b>That is a serious mistake.</b> ";
    else if (d.cost >= 50) h += "<b>That loses about " + (d.cost / 100).toFixed(1) + " pawns.</b> ";
    else h += "<b>Not a blunder \u2014 but not the move this line plays.</b> ";
    if (d.reasons.length) {
      h += "<ul>";
      d.reasons.forEach(function (r) {
        h += "<li>" + r + "</li>";
      });
      h += "</ul>";
    } else h += "It is playable; it simply leaves the variation you are learning.";
  }
  return h + "</div>";
}
export function showRefutation(trap, san) {
  const savePath = S.path.slice(),
    savePhase = S.phase;
  S.gen++;
  cancelDiagnosis();
  const g = S.gen;
  const m = S.pos.moveFromSan(trap.bad);
  if (m) doMove(m);
  const seq = (trap.pun || "").trim().split(/\s+/).filter(Boolean);
  let i = 0;
  function tick() {
    if (g !== S.gen) return;
    if (i >= seq.length) {
      const over = S.pos.moves().length === 0 && S.pos.inCheck();
      setCoach(
        "Refutation",
        (over ? "Checkmate. " : "") + esc(trap.why),
        "err",
        null,
        '<button class="mini go" id="aBack">Back to the lesson</button>',
        null,
        "",
      );
      document.getElementById("aBack").onclick = function () {
        S.gen++;
        S.phase = savePhase;
        resetTo(0);
        savePath.forEach(function (t) {
          const mm = S.pos.moveFromSan(t.san);
          if (mm) doMove(mm);
        });
        renderBoard();
        promptStudent();
      };
      return;
    }
    const mm = S.pos.moveFromSan(seq[i]);
    if (!mm) return;
    doMove(mm);
    i++;
    S.timer = setTimeout(tick, 760);
  }
  setCoach("Refutation", "<b>" + esc(trap.name) + "</b> \u2014 watch what follows.", "err", null, "", null, "");
  S.timer = setTimeout(tick, 700);
}
