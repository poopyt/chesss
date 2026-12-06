import { test, expect } from "@playwright/test";
import { open, move, coachLabel, coachText, square } from "./helpers.js";

test.describe("the Board", () => {
  test("moves both sides, plays nothing by itself and names the opening", async ({ page }) => {
    await open(page);
    await page.locator("#mBoard").click();
    await expect(page.locator("#mBoard")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#tLine")).toHaveAttribute("aria-selected", "true");
    await move(page, "e2", "e4");
    await move(page, "c7", "c5");
    await expect(coachText(page)).toContainText("Sicilian Defense");
    await expect(page.locator(".bo-name")).toContainText("Sicilian Defense");
    // nothing replied: it is still White to move with two moves on the board
    await page.waitForTimeout(800);
    await expect(page.locator("#pane .mv2")).toHaveCount(2);
    // named continuations play from the panel
    await page.locator('.xrow[data-xmove="g1f3"]').click();
    await expect(square(page, "f3").locator("svg.pc.w")).toHaveCount(1);
    await page.locator('.xrow[data-xmove="d7d6"]').click();
    await expect(page.locator(".bo-name")).toContainText("Sicilian Defense");
  });

  test("names a transposition and shows the course lessons through it", async ({ page }) => {
    await open(page);
    await page.locator("#mBoard").click();
    for (const [a, b] of [
      ["e2", "e4"],
      ["e7", "e5"],
      ["f1", "c4"],
      ["b8", "c6"],
      ["g1", "f3"],
    ])
      await move(page, a, b);
    await expect(page.locator(".bo-name")).toContainText("Italian Game");
    await expect(page.locator("#pane")).toContainText("In your course");
    await expect(page.locator("[data-open-lesson]").first()).toBeVisible();
  });

  test("steps back without losing the line, and branches from there", async ({ page }) => {
    await open(page);
    await page.locator("#mBoard").click();
    await move(page, "d2", "d4");
    await move(page, "g8", "f6");
    await move(page, "c2", "c4");
    await page.keyboard.press("ArrowLeft");
    await expect(coachLabel(page)).toHaveText("1... Nf6");
    await expect(page.locator(".bo-name")).toContainText("Indian");
    await move(page, "g1", "f3");
    await expect(page.locator("#pane .mv2")).toHaveCount(3);
    await expect(square(page, "c4").locator("svg.pc")).toHaveCount(0);
    await page.locator("#aBoardReset").click();
    await expect(page.locator("#pane .mv2")).toHaveCount(0);
  });
});
