/* Opening names. The lichess opening table (src/data/eco.js) is unpacked
   into a map from position to name, so a game is named by the position it
   reaches, whatever the move order. */
import * as E from "../engine/index.js";
import { positionKey, resolveSan } from "./moves.js";

export function ecoName(parts, colon) {
  if (colon === 0 || parts.length <= colon) return parts.join(", ");
  return parts.slice(0, colon).join(", ") + ": " + parts.slice(colon).join(", ");
}

/**
 * Unpacks the table. It is written relative to the entry before it (see
 * tools/build-eco.py), so walking it in order needs one board, stepped back
 * to the moves two neighbours share and forward through the rest.
 * Returns { byKey: { positionKey: { eco, name, fam, ply } }, n, failed }.
 */
export function buildEcoDb(text) {
  const db = { byKey: Object.create(null), n: 0, failed: 0 };
  const pos = new E.Position();
  const made = [];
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
    }
    let ok = true;
    for (let a = c; a < full.length; a++) {
      const m = resolveSan(pos, full[a]);
      if (!m) {
        ok = false;
        break;
      }
      pos.make(m);
      made.push(full[a]);
    }
    pm = full;
    pn = parts;
    pe = eco;
    if (!ok || !full.length) {
      db.failed++;
      continue;
    }
    const k = positionKey(pos);
    if (!db.byKey[k]) {
      db.byKey[k] = { eco, name: ecoName(parts, colon), fam: parts[0], ply: full.length };
      db.n++;
    }
  }
  return db;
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
