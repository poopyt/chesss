import { expect } from "@playwright/test";
import { buildArchive } from "../fixtures/chesscom.js";

/** Square index in the engine's 0x88 board, as the board's data-sq uses it. */
export function sq(name) {
  const file = "abcdefgh".indexOf(name[0]);
  const rank = Number(name[1]);
  return (8 - rank) * 16 + file;
}

export function square(page, name) {
  return page.locator(`#board [data-sq="${sq(name)}"]`);
}

/** Make a move by clicking the two squares. */
export async function move(page, from, to) {
  await square(page, from).click();
  await square(page, to).click();
}

/**
 * Stockfish comes from a CDN. The tests block it so the built-in engine
 * answers: fast, deterministic, and no network needed.
 */
export async function blockEngineCdn(page) {
  await page.route(/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/, (route) => route.abort());
}

/** Serve the fixture archive in place of chess.com. Returns the request log. */
export async function mockChessCom(page, routes = buildArchive()) {
  const log = [];
  await page.route("https://api.chess.com/**", (route) => {
    const url = route.request().url();
    log.push(url);
    const body = routes[url];
    if (!body) return route.fulfill({ status: 404, json: { message: "not found" } });
    return route.fulfill({ status: 200, json: body, headers: { "access-control-allow-origin": "*" } });
  });
  return log;
}

/** Seed saved progress before the page loads. */
export async function seedProgress(page, progress, last = null) {
  await page.addInitScript(
    ([p, l]) => {
      if (!sessionStorage.getItem("__seeded")) {
        localStorage.setItem("kibitz.progress.v1", JSON.stringify({ v: 1, progress: p, last: l }));
        sessionStorage.setItem("__seeded", "1");
      }
    },
    [progress, last],
  );
}

export async function open(page) {
  await blockEngineCdn(page);
  await page.goto("/");
  await expect(page.locator("#eng-badge")).toContainText("built-in", { timeout: 20_000 });
}

export const coachLabel = (page) => page.locator("#coachLbl");
export const coachText = (page) => page.locator("#coachTxt");
