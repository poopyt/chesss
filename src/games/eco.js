/* ---------- opening names ---------- */
import * as E from "../engine/index.js";
import { gKey, gResolve } from "./moves.js";
export let EcoDB = null;
export function ecoName(parts, colon) {
  if (colon === 0 || parts.length <= colon) return parts.join(", ");
  return parts.slice(0, colon).join(", ") + ": " + parts.slice(colon).join(", ");
}
/* The table is written relative to the entry before it (see tools/build-eco.py),
   so walking it in order needs one board, stepped back to the moves two
   neighbours share and forward through the rest. */
export function ecoLoad() {
  if (EcoDB) return EcoDB;
  EcoDB = { byKey: {}, n: 0 };
  const el = document.getElementById("eco-data");
  if (!el) return EcoDB;
  const lines = el.textContent.split("\n");
  let dic = [];
  let pm = [];
  let pn = [];
  let pe = "";
  const pos = new E.Position();
  const made = [];
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    if (!ln.trim()) continue;
    if (ln.charAt(0) === "@") {
      dic = ln.slice(1).split("\t");
      continue;
    }
    const f = ln.split("|");
    if (f.length < 5) continue;
    const jm = /^(\d+)(n|c(\d+))?$/.exec(f[1]);
    if (!jm) continue;
    const eco = f[0] || pe,
      colon = jm[2] === "n" ? 0 : jm[3] ? +jm[3] : 1;
    const parts = pn.slice(0, +jm[1]).concat(
      f[2]
        ? f[2].split(",").map(function (x) {
            return x.charAt(0) === "~" ? dic[parseInt(x.slice(1), 36)] : x;
          })
        : [],
    );
    const full = pm.slice(0, +f[3]).concat(f[4] ? f[4].split(" ") : []);
    let c = 0;
    while (c < made.length && c < full.length && made[c] === full[c]) c++;
    while (made.length > c) {
      pos.unmake();
      made.pop();
    }
    let ok = true;
    for (let a = c; a < full.length; a++) {
      const m = gResolve(pos, full[a]);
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
    if (!ok || !full.length) continue;
    const k = gKey(pos);
    if (!EcoDB.byKey[k]) {
      EcoDB.byKey[k] = { eco: eco, name: ecoName(parts, colon), fam: parts[0], ply: full.length };
      EcoDB.n++;
    }
  }
  return EcoDB;
}
