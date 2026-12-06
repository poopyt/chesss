// Runs Stockfish 19 (lite, single-threaded) in a worker and answers
// analyse() calls from the Node side of the verifier (stockfish.mjs).
const ENGINE = new URL("./node_modules/stockfish/bin/stockfish-19-lite-single.js", import.meta.url);

let worker;
const listeners = new Set();
const send = (cmd) => worker.postMessage(cmd);

function waitFor(pred) {
  return new Promise((resolve) => {
    const f = (line) => {
      if (pred(line)) {
        listeners.delete(f);
        resolve(line);
      }
    };
    listeners.add(f);
  });
}

window.engineReady = (async () => {
  worker = new Worker(ENGINE);
  worker.onmessage = (e) => {
    const line = typeof e.data === "string" ? e.data : "";
    for (const f of [...listeners]) f(line);
  };
  send("uci");
  const name = await waitFor((l) => l.startsWith("id name "));
  await waitFor((l) => l === "uciok");
  send("setoption name Threads value 1");
  send("setoption name Hash value 64");
  send("isready");
  await waitFor((l) => l === "readyok");
  return name.slice(8);
})();

/** Scores are from the side to move, as UCI gives them. */
window.analyse = async (fen, { depth = 18, multipv = 3 } = {}) => {
  await window.engineReady;
  send("setoption name MultiPV value " + multipv);
  send("ucinewgame");
  send("isready");
  await waitFor((l) => l === "readyok");
  const lines = new Map();
  const collect = (line) => {
    if (!line.startsWith("info ") || / (lower|upper)bound /.test(line)) return;
    const m = / depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+).*? pv (.+)$/.exec(line);
    if (!m) return;
    lines.set(+m[2], {
      k: +m[2],
      depth: +m[1],
      cp: m[3] === "cp" ? +m[4] : null,
      mate: m[3] === "mate" ? +m[4] : null,
      pv: m[5].trim().split(/\s+/),
    });
  };
  listeners.add(collect);
  send("position fen " + fen);
  send("go depth " + depth);
  const done = await waitFor((l) => l.startsWith("bestmove"));
  listeners.delete(collect);
  return { best: done.split(" ")[1], lines: [...lines.values()].sort((a, b) => a.k - b.k) };
};
