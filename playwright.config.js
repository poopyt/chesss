import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Two targets, served by the same tiny static server:
//   source - the repository as GitHub Pages serves it (unbundled ES modules)
//   dist   - the single-file build from `npm run build`
// dist is tested only once it has been built, so `npm run test:e2e` works
// straight after a checkout; CI builds first and tests both.
const SOURCE_PORT = 4173;
const DIST_PORT = 4174;
const haveDist = existsSync("dist/index.html");
const ci = !!process.env.CI;

const projects = [
  { name: "source", use: { ...devices["Desktop Chrome"], baseURL: `http://127.0.0.1:${SOURCE_PORT}` } },
];
const webServer = [
  {
    command: `node tests/e2e/server.mjs . ${SOURCE_PORT}`,
    url: `http://127.0.0.1:${SOURCE_PORT}/index.html`,
    reuseExistingServer: !ci,
  },
];
if (haveDist) {
  projects.push({ name: "dist", use: { ...devices["Desktop Chrome"], baseURL: `http://127.0.0.1:${DIST_PORT}` } });
  webServer.push({
    command: `node tests/e2e/server.mjs dist ${DIST_PORT}`,
    url: `http://127.0.0.1:${DIST_PORT}/index.html`,
    reuseExistingServer: !ci,
  });
}

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  workers: ci ? 2 : undefined,
  reporter: ci ? [["github"], ["list"]] : "list",
  use: { trace: "off", screenshot: "only-on-failure" },
  projects,
  webServer,
});
