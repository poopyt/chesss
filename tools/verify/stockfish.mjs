// Stockfish 19 for Node scripts, run inside Playwright's Chromium (the
// engine is a browser build). Usage:
//   const sf = await openEngine();
//   const { lines } = await sf.analyse(fen, { depth: 18, multipv: 3 });
//   await sf.close();
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { startServer } from "../../tests/e2e/server.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");

export async function openEngine({ port = 0 } = {}) {
  if (!existsSync(resolve(here, "node_modules/stockfish/bin/stockfish-19-lite-single.js")))
    throw new Error("Stockfish is not installed: run `npm --prefix tools/verify ci` first.");
  // port 0: any free port, so several tools can run at once
  const server = await startServer(root, port);
  port = server.address().port;
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error("engine page:", e.message));
  await page.goto(`http://127.0.0.1:${port}/tools/verify/engine.html`);
  const name = await page.evaluate(() => window.engineReady);
  return {
    name,
    analyse: (fen, opts) => page.evaluate(([f, o]) => window.analyse(f, o), [fen, opts || {}]),
    async close() {
      await browser.close();
      server.close();
    },
  };
}
