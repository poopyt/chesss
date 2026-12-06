import { test, expect } from "@playwright/test";
import { open, move, coachLabel, coachText, seedProgress, square } from "./helpers.js";

test.describe("boot", () => {
  test("falls back to the built-in engine and draws the starting position", async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await open(page);
    await expect(page.locator("#board .sq")).toHaveCount(64);
    await expect(page.locator("#board svg.pc")).toHaveCount(32);
    await expect(coachLabel(page)).toHaveText("New here?");
    expect(errors).toEqual([]);
  });
});

test.describe("course", () => {
  test("learn: walks the first Italian lesson to the end", async ({ page }) => {
    await open(page);
    await page.locator("#aTry").click();
    await expect(coachLabel(page)).toHaveText("Your move: e4");
    await move(page, "e2", "e4");
    await expect(coachLabel(page)).toHaveText("Your move: Nf3");
    await move(page, "g1", "f3");
    await expect(coachLabel(page)).toHaveText("Your move: Bc4");
    // let the lesson play the rest for us
    const deadline = Date.now() + 60_000;
    while ((await coachLabel(page).textContent()) !== "Lesson complete" && Date.now() < deadline) {
      const show = page.locator("#aShow");
      if (await show.isVisible()) await show.click();
      await page.waitForTimeout(200);
    }
    await expect(coachLabel(page)).toHaveText("Lesson complete");
    await expect(page.locator('.lesson[aria-current="true"] .pip.done')).toHaveCount(1);
  });

  test("test: a wrong move is flagged, the answer withheld, and a retry allowed", async ({ page }) => {
    await seedProgress(page, { "it-pianissimo": { learn: true } });
    await open(page);
    await page.locator('.pick[data-op="italian"]').click();
    await expect(page.locator("#coachPhase")).toContainText("TEST");
    await move(page, "d2", "d4");
    await expect(coachLabel(page)).toHaveText("Not this line");
    await expect(page.locator("#aRetry")).toBeVisible({ timeout: 20_000 });
    await expect(coachText(page)).toContainText("Have another look");
    await page.locator("#aRetry").click();
    await expect(coachLabel(page)).toHaveText("Your move");
    await move(page, "e2", "e4");
    await expect(coachLabel(page)).toHaveText("Correct — e4");
  });

  test("progress survives a reload", async ({ page }) => {
    await open(page);
    await page.locator('.pick[data-op="ruy"]').click();
    await expect(coachLabel(page)).toHaveText("Your move: e4");
    await page.reload();
    await expect(coachLabel(page)).toHaveText("Welcome back");
    await expect(coachText(page)).toContainText("Ruy");
  });
});

test.describe("explore and play", () => {
  test("explore: the Line tab lists book moves and follows them", async ({ page }) => {
    await open(page);
    await page.locator('.pick[data-op="italian"]').click();
    await page.locator("#mExplore").click();
    await expect(page.locator("#tLine")).toHaveAttribute("aria-selected", "true");
    await page.locator('.br[data-go="e4"]').click();
    await expect(page.locator('.br[data-go="e5"]')).toBeVisible();
    await page.locator('.br[data-go="e5"]').click();
    await expect(square(page, "e5").locator("svg.pc.b")).toHaveCount(1);
  });

  test("play: the engine answers a move", async ({ page }) => {
    await open(page);
    await page.locator("#mPlay").click();
    await expect(coachLabel(page)).toHaveText("Play from here");
    await move(page, "e2", "e4");
    await expect(coachText(page)).toContainText("Engine played", { timeout: 20_000 });
  });

  test("back and forward look at earlier positions without taking moves back", async ({ page }) => {
    await open(page);
    await page.locator('.pick[data-op="italian"]').click();
    await page.locator("#mExplore").click();
    await page.locator('.br[data-go="e4"]').click();
    await page.locator('.br[data-go="e5"]').click();
    await page.keyboard.press("ArrowLeft");
    await expect(coachLabel(page)).toContainText("Looking back");
    await expect(square(page, "e5").locator("svg.pc")).toHaveCount(0);
    await page.keyboard.press("ArrowRight");
    await expect(square(page, "e5").locator("svg.pc.b")).toHaveCount(1);
  });
});

test.describe("fixes", () => {
  test("play: flipping the board does not change whose move it is", async ({ page }) => {
    await open(page);
    await page.locator("#mPlay").click();
    await page.locator("#bFlip").click();
    await move(page, "e2", "e4");
    await expect(coachText(page)).toContainText("Engine played", { timeout: 20_000 });
    await move(page, "d2", "d4");
    await expect(square(page, "d4").locator("svg.pc.w")).toHaveCount(1);
  });

  test("a promotion can be called off", async ({ page }) => {
    await open(page);
    await page.locator("#mExplore").click();
    for (const [a, b] of [
      ["h2", "h4"],
      ["g7", "g5"],
      ["h4", "g5"],
      ["g8", "f6"],
      ["g5", "f6"],
      ["h7", "h5"],
      ["f6", "e7"],
      ["a7", "a6"],
    ]) {
      await move(page, a, b);
    }
    await move(page, "e7", "f8");
    await expect(page.locator("#promo")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#promo")).toBeHidden();
    await expect(square(page, "e7").locator("svg.pc.w")).toHaveCount(1);
    await move(page, "e7", "f8");
    await page.locator('#promo button[aria-label="Promote to knight"]').click();
    await expect(square(page, "f8").locator('svg[aria-label="white knight"]')).toHaveCount(1);
  });

  test("the Engine tab does not give a test away", async ({ page }) => {
    await seedProgress(page, { "it-pianissimo": { learn: true } });
    await open(page);
    await page.locator('.pick[data-op="italian"]').click();
    await expect(page.locator("#coachPhase")).toContainText("TEST");
    await page.locator("#tEng").click();
    await expect(page.locator("#pane")).toContainText("hidden during a test");
    await expect(page.locator("#bAnalyse")).toHaveCount(0);
  });

  test("the tab strip works from the keyboard", async ({ page }) => {
    await open(page);
    await page.locator("#tCourse").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#tLine")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#tLine")).toBeFocused();
    await page.keyboard.press("End");
    await expect(page.locator("#tGames")).toHaveAttribute("aria-selected", "true");
  });
});
