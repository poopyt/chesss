/* Opening names. The lichess opening table (src/data/eco.js) is unpacked
   into a map from position to name, so a game is named by the position it
   reaches, whatever the move order. */
import * as E from "../engine/index.js";
import { moveUci, positionKey, resolveSan } from "./moves.js";

export function ecoName(parts, colon) {
  if (colon === 0 || parts.length <= colon) return parts.join(", ");
  return parts.slice(0, colon).join(", ") + ": " + parts.slice(colon).join(", ");
}

/**
 * Unpacks the table. It is written relative to the entry before it (see
 * tools/build-eco.py), so walking it in order needs one board, stepped back
 * to the moves two neighbours share and forward through the rest.
 * Returns { byKey, tree, n, failed }:
 *   byKey  positionKey -> { eco, name, fam, ply } for every named position
 *   tree   positionKey -> { n, via, kids } for every position on a named
 *          line: n named lines pass through it, `via` is the most general
 *          of them (the shortest), and kids maps each move that stays in
 *          the table (UCI) to { san, key }
 */
export function buildEcoDb(text) {
  const db = { byKey: Object.create(null), tree: Object.create(null), n: 0, failed: 0 };
  const pos = new E.Position();
  const made = [];
  const keys = [positionKey(pos)]; // keys[i]: the position after i moves of `made`
  const treeNode = (k) => db.tree[k] || (db.tree[k] = { n: 0, via: null, kids: Object.create(null) });
  let dic = [];
  let pm = [];
  let pn = [];
  let pe = "";
  for (const ln of text.split("\n")) {
    if (!ln.trim()) continue;
    if (ln.charAt(0) === "@") {
      dic = ln.slice(1).split("\t");
      continue;
    }
    const f = ln.split("|");
    if (f.length < 5) continue;
    const jm = /^(\d+)(n|c(\d+))?$/.exec(f[1]);
    if (!jm) continue;
    const eco = f[0] || pe;
    const colon = jm[2] === "n" ? 0 : jm[3] ? +jm[3] : 1;
    const parts = pn
      .slice(0, +jm[1])
      .concat(f[2] ? f[2].split(",").map((x) => (x.charAt(0) === "~" ? dic[parseInt(x.slice(1), 36)] : x)) : []);
    const full = pm.slice(0, +f[3]).concat(f[4] ? f[4].split(" ") : []);
    let c = 0;
    while (c < made.length && c < full.length && made[c] === full[c]) c++;
    while (made.length > c) {
      pos.unmake();
      made.pop();
      keys.pop();
    }
    let ok = true;
    for (let a = c; a < full.length; a++) {
      const m = resolveSan(pos, full[a]);
      if (!m) {
        ok = false;
        break;
      }
      const san = pos.san(m);
      const uci = moveUci(m);
      pos.make(m);
      made.push(full[a]);
      const k = positionKey(pos);
      const parent = treeNode(keys[keys.length - 1]);
      if (!parent.kids[uci]) parent.kids[uci] = { san, key: k };
      keys.push(k);
    }
    pm = full;
    pn = parts;
    pe = eco;
    if (!ok || !full.length) {
      db.failed++;
      continue;
    }
    const k = positionKey(pos);
    const entry = { eco, name: ecoName(parts, colon), fam: parts[0], ply: full.length };
    if (!db.byKey[k]) {
      db.byKey[k] = entry;
      db.n++;
    }
    for (const pk of keys) {
      const node = treeNode(pk);
      node.n++;
      if (!node.via || entry.ply < node.via.ply) node.via = entry;
    }
  }
  return db;
}

/**
 * The opening a line of play is in: the deepest named position along it.
 * `keys` are the position keys from the start, the current one last.
 * Returns { named, at, inTable }: the name and the ply it was reached at,
 * and whether the current position is still on a named line.
 */
export function openingOf(db, keys) {
  let named = null;
  let at = -1;
  keys.forEach((k, i) => {
    if (db.byKey[k]) {
      named = db.byKey[k];
      at = i;
    }
  });
  const last = keys[keys.length - 1];
  return { named, at, inTable: !!db.tree[last] };
}

/** The moves from a position that continue into named theory, most
    travelled first, each with the name it leads to and how many named
    lines lie beyond it. */
export function ecoContinuations(db, key) {
  const node = db.tree[key];
  if (!node) return [];
  return Object.entries(node.kids)
    .map(([uci, kid]) => {
      const t = db.tree[kid.key];
      const here = db.byKey[kid.key];
      const to = here || (t && t.via);
      return { uci, san: kid.san, n: t ? t.n : 0, name: to ? to.name : "", eco: to ? to.eco : "", named: !!here };
    })
    .sort((a, b) => b.n - a.n);
}

let cached = null;
/** The table, loaded on first use: it is only needed once games are read. */
export async function loadEco() {
  if (!cached) {
    const { default: text } = await import("../data/eco.js");
    cached = buildEcoDb(text);
  }
  return cached;
}
