// A minimal static file server for the end-to-end tests and the tools.
//
//   node tests/e2e/server.mjs <root> <port>
//
// The source tree is served as-is, the way GitHub Pages serves the repository,
// so the tests prove the unbundled ES modules work without a build step. The
// same server serves dist/ for the single-file build, and tools/verify uses it
// to load Stockfish into a browser.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
};

/** Serves `root` on 127.0.0.1:`port`; resolves with the http.Server. */
export function startServer(rootDir, port) {
  const root = resolve(rootDir);
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      let path = normalize(decodeURIComponent(url.pathname));
      if (path.endsWith(sep) || path === ".") path = join(path, "index.html");
      const file = resolve(join(root, path));
      if (file !== root && !file.startsWith(root + sep)) {
        res.writeHead(403).end();
        return;
      }
      const info = await stat(file).catch(() => null);
      const target = info && info.isDirectory() ? join(file, "index.html") : file;
      const body = await readFile(target);
      res.writeHead(200, {
        "content-type": TYPES[extname(target)] || "application/octet-stream",
        "cache-control": "no-store",
      });
      res.end(body);
    } catch {
      res.writeHead(404, { "content-type": "text/plain" }).end("not found");
    }
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = process.argv[2] || ".";
  const port = Number(process.argv[3] || 4173);
  startServer(root, port).then(() => console.log(`serving ${resolve(root)} on http://127.0.0.1:${port}`));
}
