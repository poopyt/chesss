/* ---------- engine check of your own deviations ---------- */
import * as E from "../engine/index.js";
import { Analyzer, uciToMove, whiteCp } from "../analyzer.js";
import { gSave, gShow } from "./run.js";
import { G } from "./state.js";
export function gEngineTodo() {
  if (!G.stats) return [];
  return G.stats.devMe
    .filter(function (d) {
      return !(d.ek in G.eng);
    })
    .slice(0, 30);
}
export function gEngineCheck() {
  if (G.engRun) return;
  const todo = gEngineTodo();
  if (!todo.length) return;
  const run = { i: 0, n: todo.length, job: null, stop: false };
  G.engRun = run;
  gShow();
  const o = { depth: Analyzer.isSF() ? 14 : 3, movetime: Analyzer.isSF() ? 400 : null, skill: 20 };
  function step2() {
    if (run.stop || run.i >= todo.length) {
      G.engRun = null;
      gSave();
      gShow();
      return;
    }
    const d = todo[run.i],
      pos = new E.Position(d.fen),
      turn = pos.turn,
      sign = turn === E.WHITE ? 1 : -1;
    const m = uciToMove(pos, d.uci);
    if (!m) {
      run.i++;
      step2();
      return;
    }
    const after = pos.clone();
    after.make(m);
    run.job = Analyzer.go(d.fen, o, function (a) {
      if (run.stop) return;
      if (a.best === d.uci) {
        G.eng[d.ek] = 0;
        run.i++;
        gShow();
        step2();
        return;
      } // the engine's own choice
      const before = whiteCp(a, turn);
      run.job = Analyzer.go(after.fen(), o, function (b) {
        if (run.stop) return;
        G.eng[d.ek] = Math.min(2000, Math.max(0, Math.round((before - whiteCp(b, after.turn)) * sign)));
        run.i++;
        gShow();
        step2();
      });
    });
  }
  step2();
}
export function gEngineStop() {
  const run = G.engRun;
  if (!run) return;
  run.stop = true;
  Analyzer.cancel(run.job);
  G.engRun = null;
  gSave();
  gShow();
}
export function gVerdict(cost) {
  if (cost == null) return "";
  if (cost < 40) return '<span class="vd ok">engine: fine, just not the course move</span>';
  if (cost < 120) return '<span class="vd">engine: inaccuracy, −' + (cost / 100).toFixed(1) + "</span>";
  if (cost < 250) return '<span class="vd bad">engine: mistake, −' + (cost / 100).toFixed(1) + "</span>";
  return '<span class="vd bad">engine: blunder' + (cost >= 2000 ? "" : ", −" + (cost / 100).toFixed(1)) + "</span>";
}
