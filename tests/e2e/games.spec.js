import { test, expect } from "@playwright/test";
import { open, mockChessCom } from "./helpers.js";
import { SPECS, USER } from "../fixtures/chesscom.js";

const WHITE = SPECS.filter((s) => s[0] === "w").length;
const BLACK = SPECS.filter((s) => s[0] === "b").length;

async function fetchGames(page) {
  await page.locator("#tGames").click();
  await page.locator("#gUser").fill(USER);
  await page.locator("#gForm button[type=submit]").click();
  await expect(page.locator(".gsum")).toBeVisible({ timeout: 30_000 });
}

test.describe("chess.com games", () => {
  test("fetches the archive, skips non-standard games and summarises the rest", async ({ page }) => {
    const log = await mockChessCom(page);
    await open(page);
    await fetchGames(page);
    await expect(page.locator(".gtop")).toContainText(`${SPECS.length} games`);
    await expect(page.locator(".gsum")).toContainText(`${WHITE}as White`);
    await expect(page.locator(".gsum")).toContainText(`${BLACK}as Black`);
    await expect(page.locator("#pane")).toContainText("Work on these");
    await expect(page.locator("#pane")).toContainText("Italian Game");
    // the archive list, then one request per month
    expect(log.filter((u) => u.endsWith("/archives"))).toHaveLength(1);
    expect(log.length).toBe(3);
  });

  test("filters by time control", async ({ page }) => {
    await mockChessCom(page);
    await open(page);
    await fetchGames(page);
    const bullet = SPECS.filter((s) => s[3] === "bullet").length;
    await page.locator('[data-gf="bullet"]').click();
    await expect(page.locator(".gsum")).toContainText(`${bullet}as White`);
  });

  test("lesson counters appear on the Course tab and games survive a reload", async ({ page }) => {
    const log = await mockChessCom(page);
    await open(page);
    await fetchGames(page);
    await page.locator("#tCourse").click();
    await page.locator('.pick[data-op="italian"]').click();
    await expect(page.locator(".gct").first()).toBeVisible();
    const before = log.length;
    await page.reload();
    await page.locator("#tGames").click();
    await expect(page.locator(".gtop")).toContainText(`${SPECS.length} games`);
    expect(log.length).toBe(before);
  });

  test("reports an unknown player", async ({ page }) => {
    await mockChessCom(page, {});
    await open(page);
    await page.locator("#tGames").click();
    await page.locator("#gUser").fill("nobody_here");
    await page.locator("#gForm button[type=submit]").click();
    await expect(page.locator(".card.warn")).toContainText("no player");
  });
});
