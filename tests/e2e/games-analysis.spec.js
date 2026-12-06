import { test, expect } from "@playwright/test";
import { open, mockChessCom, coachLabel, coachText, square } from "./helpers.js";
import { API, SPECS, USER, buildArchive } from "../fixtures/chesscom.js";

const WHITE = SPECS.filter((s) => s[0] === "w").length;
const BLACK = SPECS.filter((s) => s[0] === "b").length;

async function fetchGames(page) {
  await page.locator("#tGames").click();
  await page.locator("#gUser").fill(USER);
  await page.locator("#gForm button[type=submit]").click();
  await expect(page.locator(".gsum")).toBeVisible({ timeout: 30_000 });
}

test.describe("analysing chess.com games", () => {
  test("names every opening and filters by colour", async ({ page }) => {
    await mockChessCom(page);
    await open(page);
    await fetchGames(page);
    await expect(page.locator(".gsum")).toContainText("100%opening named");
    await page.locator('[data-gc="b"]').click();
    await expect(page.locator(".gsum")).toContainText("0as White");
    await expect(page.locator(".gsum")).toContainText(`${BLACK}as Black`);
    await page.locator('[data-gview="games"]').click();
    await expect(page.locator(".gg")).toHaveCount(BLACK);
  });

  test("the games list opens a game on the board and steps through it", async ({ page }) => {
    await mockChessCom(page);
    await open(page);
    await fetchGames(page);
    await page.locator('[data-gview="games"]').click();
    await expect(page.locator(".gcount")).toContainText(`${SPECS.length} games`);
    await expect(page.locator(".gg .glink").first()).toHaveAttribute("href", /chess\.com\/game\/live\//);
    // the newest game: a Black game in the King's Indian reached from the English
    const row = page.locator(".gg-main", { hasText: "In the course" }).first();
    await row.click();
    await expect(page.locator("#mExplore")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#tLine")).toHaveAttribute("aria-selected", "true");
    await expect(coachLabel(page)).toContainText("Your game");
    await expect(page.locator("#pane")).toContainText("Your game");
    await page.locator('#pane .mv2[data-ply="1"]').click();
    await expect(coachLabel(page)).toContainText("1.");
    await page.keyboard.press("ArrowRight");
    await expect(coachLabel(page)).toContainText("1...");
    await page.locator("#aGBack").click();
    await expect(page.locator("#tGames")).toHaveAttribute("aria-selected", "true");
  });

  test("a course departure is shown on the board with what the course plays", async ({ page }) => {
    await mockChessCom(page);
    await open(page);
    await fetchGames(page);
    await page.locator(".rev.k-me", { hasText: "You play 4.a3" }).first().click();
    await expect(coachLabel(page)).toHaveText("You played 4.a3");
    await expect(coachText(page)).toContainText("The course plays");
    await expect(page.locator("#board svg.arrows polygon")).toHaveCount(2);
    await page.locator("#aGList").click();
    await expect(page.locator(".gchip")).toContainText("4.a3");
    await expect(page.locator(".gg")).toHaveCount(3);
  });

  test("drilled mistakes report how often you punished them", async ({ page }) => {
    await mockChessCom(page);
    await open(page);
    await fetchGames(page);
    await expect(page.locator("#pane")).toContainText("you punished it 2 of 3");
    await expect(page.locator("#pane")).toContainText("you punished it 1 of 2");
  });

  test("the Overview lists the openings to add to the course", async ({ page }) => {
    // no clipboard here, so the list is shown to copy by hand
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: () => Promise.reject(new Error("blocked")) },
      });
    });
    await mockChessCom(page);
    await open(page);
    await fetchGames(page);
    await expect(page.locator(".gadd-sum")).toContainText(`10 of ${SPECS.length} games`);
    const sicilian = page.locator(".rev.k-gap", { hasText: "Sicilian Defense" });
    await expect(sicilian).toContainText("1.e4 c5 · your opponents' move");
    await expect(sicilian).toContainText("5 games · scored 30%");
    const qp = page.locator(".rev.k-gap", { hasText: "Queen's Pawn Game" });
    await expect(qp).toContainText("your move: the course starts 1...Nf6");
    await expect(qp).toContainText("went into Queen's Gambit Declined (4) · Semi-Slav Defense (1)");

    await page.locator("#gCopyAdd").click();
    await expect(page.locator("#gAddText")).toHaveValue(/As White:\n- Sicilian Defense \(1\.e4 c5\): 5 games/);

    await sicilian.click();
    await expect(coachLabel(page)).toContainText("Sicilian Defense");
    await expect(coachText(page)).toContainText("no lesson answers it");
    await expect(page.locator("#board svg.arrows polygon")).toHaveCount(1);
    await page.locator("#aGList").click();
    await expect(page.locator(".gchip")).toContainText("Sicilian Defense");
    await expect(page.locator(".gg")).toHaveCount(5);
  });

  test("the Openings view lists families and leads to their games", async ({ page }) => {
    await mockChessCom(page);
    await open(page);
    await fetchGames(page);
    await page.locator('[data-gview="openings"]').click();
    const sicilian = page.locator("details.gfam", { hasText: "Sicilian Defense" }).first();
    await sicilian.locator("summary").click();
    await sicilian.locator(".gfam-games").click();
    await expect(page.locator(".gchip")).toContainText("Sicilian Defense");
    await expect(page.locator(".gg").first()).toBeVisible();
    await page.locator('[data-gview="openings"]').click();
    await page.locator('[data-gjump="gAdd"]').click();
    await expect(page.locator("#gAdd")).toBeInViewport();
  });

  test("the Line tab shows what you played from the position on the board", async ({ page }) => {
    await mockChessCom(page);
    await open(page);
    await fetchGames(page);
    await page.locator("#mExplore").click();
    await expect(page.locator("#pane")).toContainText(`In your games as White · ${WHITE}`);
    await page.locator('.xrow[data-xmove="e2e4"]').first().click();
    await expect(square(page, "e4").locator("svg.pc.w")).toHaveCount(1);
    // after 1.e4 the replies of your White opponents, and your own Black replies
    await expect(page.locator('.xrow[data-xmove="e7e5"]').first()).toBeVisible();
    await expect(page.locator('.xrow[data-xmove="c7c5"]').first()).toBeVisible();
  });

  test("the engine reviews openings and its verdicts are kept", async ({ page }) => {
    await mockChessCom(page);
    await open(page);
    await fetchGames(page);
    await page.locator('[data-gf="bullet"]').click();
    await page.locator("#gEng").click();
    await expect(page.locator("#pane")).toContainText("The engine has reviewed all 5 games", { timeout: 60_000 });
    await page.locator('[data-gview="games"]').click();
    await expect(page.locator(".gg .vd")).toHaveCount(5);
    await page.reload();
    await page.locator("#tGames").click();
    await page.locator('[data-gview="games"]').click();
    await page.locator('[data-gf="bullet"]').click();
    await expect(page.locator(".gg .vd")).toHaveCount(5);
  });

  test("a month that failed is fetched by the next update", async ({ page }) => {
    const routes = buildArchive();
    const months = routes[API + USER.toLowerCase() + "/games/archives"].archives;
    const broken = { ...routes };
    delete broken[months[0]]; // the older month answers 404
    let current = broken;
    await page.route("https://api.chess.com/**", (route) => {
      const body = current[route.request().url()];
      return body ? route.fulfill({ json: body }) : route.fulfill({ status: 404, json: {} });
    });
    await open(page);
    await fetchGames(page);
    await expect(page.locator(".card.warn")).toContainText("Stopped at");
    const partial = await page.locator(".gtop").textContent();
    expect(partial).not.toContain(`${SPECS.length} games`);
    current = routes;
    await page.locator("#gUpdate").click();
    await expect(page.locator(".gtop")).toContainText(`${SPECS.length} games`);
    await expect(page.locator(".card.warn")).toHaveCount(0);
  });

  test("Stop ends a fetch that hangs", async ({ page }) => {
    const routes = buildArchive();
    await page.route("https://api.chess.com/**", (route) => {
      const url = route.request().url();
      if (url.endsWith("/archives")) return route.fulfill({ json: routes[url] });
      return new Promise(() => {}); // never answers
    });
    await open(page);
    await page.locator("#tGames").click();
    await page.locator("#gUser").fill(USER);
    await page.locator("#gForm button[type=submit]").click();
    await expect(page.locator("#gStop")).toBeVisible();
    await page.locator("#gStop").click();
    await expect(page.locator("#gStop")).toHaveCount(0);
    await expect(page.locator("#gForm")).toBeVisible();
  });

  test("games saved by the previous version are kept", async ({ page }) => {
    await page.addInitScript(() => {
      if (sessionStorage.getItem("__seeded")) return;
      sessionStorage.setItem("__seeded", "1");
      localStorage.setItem(
        "kibitz.games.v1",
        JSON.stringify({
          v: 1,
          user: "olduser",
          fetched: Date.now(),
          last: "2026/11",
          eng: {},
          games: [
            {
              id: "a",
              c: "w",
              r: 1,
              tc: "blitz",
              t: 1764000000,
              rt: 1,
              me: 1500,
              or: 1500,
              on: "x",
              m: "e4 e5 Nf3 Nc6 Bc4",
            },
            {
              id: "b",
              c: "b",
              r: 0,
              tc: "blitz",
              t: 1764000100,
              rt: 1,
              me: 1500,
              or: 1500,
              on: "y",
              m: "d4 Nf6 c4 g6",
            },
          ],
        }),
      );
    });
    await open(page);
    await page.locator("#tGames").click();
    await expect(page.locator(".gtop")).toContainText("olduser");
    await expect(page.locator(".gtop")).toContainText("2 games");
    const keys = await page.evaluate(() => Object.keys(localStorage));
    expect(keys).toContain("kibitz.games.v2");
    expect(keys).not.toContain("kibitz.games.v1");
  });
});
