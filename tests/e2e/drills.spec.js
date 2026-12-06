import { test, expect } from "@playwright/test";
import { open, move, coachLabel, coachText, seedProgress, square } from "./helpers.js";

const POLERIO = "it-2kn-polerio";
const GRAB = "italian:grabbing-the-e4-pawn";

/** Drill progress kept in the saved state. */
const savedDrills = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("kibitz.progress.v1") || "{}").drills || {});

test.describe("drills", () => {
  test("a lesson's drills: watched first, then found, and remembered", async ({ page }) => {
    await seedProgress(
      page,
      { [POLERIO]: { learn: true, test: 100, last: 100 } },
      { op: "italian", lesson: POLERIO, phase: "side" },
    );
    await open(page);
    await page.locator("#aResume").click();
    await expect(coachLabel(page)).toContainText("Punish it");
    await expect(page.locator("#coachPhase")).toContainText("DRILL");
    // the first time, the punishment is shown
    await expect(coachLabel(page)).toHaveText("That is the punishment.", { timeout: 20_000 });
    await page.locator("#aDrillFind").click();
    await expect(coachText(page)).toContainText("How do you take advantage", { timeout: 10_000 });
    await page.locator("#tLine").click();
    await expect(page.locator("#pane")).toContainText("hidden until the drill is done");
    await move(page, "c4", "f7");
    await expect(coachText(page)).toContainText("Keep going", { timeout: 10_000 });
    await move(page, "d2", "d4");
    await expect(coachLabel(page)).toHaveText("Punished");
    const saved = await savedDrills(page);
    expect(saved[GRAB]).toMatchObject({ last: 1, streak: 1, n: 1 });
    await page.locator("#aDrillNext").click();
    await expect(coachLabel(page)).toContainText("2 of");
  });

  test("an avoid drill: walking into the trap shows the refutation", async ({ page }) => {
    await open(page);
    await page.locator('.pick[data-op="italian"]').click();
    await page.locator("#tCourse").click();
    await page.locator('[data-practise="italian"]').click();
    await expect(coachLabel(page)).toContainText("Avoid the trap");
    await expect(coachLabel(page)).toHaveText("That is the trap.", { timeout: 30_000 });
    await page.locator("#aDrillFind").click();
    await expect(coachText(page)).toContainText("walks into a trap");
    // take the f7 pawn after all: the refutation plays itself out
    await move(page, "e5", "f7");
    await expect(coachLabel(page)).toHaveText("Caught in the trap", { timeout: 30_000 });
    const saved = await savedDrills(page);
    expect(Object.values(saved)[0]).toMatchObject({ last: 0, streak: 0 });
  });

  test("a learned mistake can turn up in a later test, unannounced", async ({ page }) => {
    await page.addInitScript(() => {
      Math.random = () => 0.01; // always take the surprise, always the main defence
    });
    await seedProgress(
      page,
      { [POLERIO]: { learn: true, test: 100, last: 100 } },
      { op: "italian", lesson: POLERIO, phase: "test" },
    );
    await page.addInitScript(
      ([id]) => {
        const raw = JSON.parse(localStorage.getItem("kibitz.progress.v1"));
        if (raw && !raw.drills) {
          raw.drills = { [id]: { seen: 1, last: 1, streak: 1, n: 1, due: Date.now() + 864e5 } };
          localStorage.setItem("kibitz.progress.v1", JSON.stringify(raw));
        }
      },
      [GRAB],
    );
    await open(page);
    await page.locator("#aResume").click();
    await expect(page.locator("#coachPhase")).toContainText("TEST");
    for (const [a, b] of [
      ["e2", "e4"],
      ["g1", "f3"],
      ["f1", "c4"],
      ["f3", "g5"],
    ]) {
      await expect(coachLabel(page)).toHaveText("Your move", { timeout: 15_000 });
      await move(page, a, b);
    }
    // instead of the book's 4...d5, the opponent grabs e4
    await expect(coachText(page)).toContainText("Your opponent played Nxe4", { timeout: 15_000 });
    await move(page, "c4", "f7");
    await expect(coachLabel(page)).toHaveText("Spotted it!");
    await page.locator("#aSurpriseBack").click();
    // back in the lesson: the book move follows, and the test goes on
    await expect(coachLabel(page)).toHaveText("Your move", { timeout: 15_000 });
    await expect(square(page, "d5").locator("svg.pc.b")).toHaveCount(1);
    await expect(square(page, "e4").locator("svg.pc.w")).toHaveCount(1);
  });
});
