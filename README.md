# Kibitz

A chess opening trainer that runs entirely in the browser. It teaches one opening at a time (watch a variation played with explanations, reproduce it from memory, then punish the mistakes opponents typically make) and measures your chess.com games against what you have learned.

- **Course**: 160 variations across eight openings (Italian, Ruy Lopez, Vienna as White; Sicilian, King's Indian, 1...d6 against 1.d4, the Italian and other 1.e4 e5 answers as Black), each taught, tested and scheduled for spaced review.
- **Drills**: the mistakes opponents make within your lines that hand you a big advantage, but only if you find the right moves, and the traps you must not fall into yourself. Each is shown once, then found from memory, and comes back on a spaced schedule. Once learned, a mistake can turn up unannounced in a later test. Every drill is checked with Stockfish.
- **Explore, Play and Board**: browse the repertoire as a move tree, play any position out against Stockfish, or use the Board, a free board for both sides that names the opening of any position, lists the named lines that continue from it, and shows where your course and your games have been there.
- **Games**: reads your public chess.com archive and shows which lessons you reach, where you and your opponents leave the course, which openings to add to it, whether you punish the mistakes the course drills, and, with an engine review, where your openings actually go wrong and which of your opponents' mistakes you let go. Those become drills of their own. Every game can be stepped through on the board, and the Line tab shows what you have played from any position.

Analysis uses [Stockfish](https://github.com/niklasf/stockfish.js) (GPL v3), loaded at runtime from a CDN. When it cannot be loaded, a small built-in engine takes over.

## Running it

The repository needs no build to run. `index.html` loads native ES modules, so any static file server works, and so does GitHub Pages serving the repository as it is:

```sh
npm install        # once, for the dev tools
npm run dev        # http://localhost:5173 with live reload
```

`npm run build` writes `dist/index.html`: one self-contained file (about 400 KB) with every script, style and data table inlined. It opens straight from disk, can be shared as a single download, and runs inside a Claude artifact (where it saves progress through the host's storage API).

## Development

| Command                           | What it does                                                            |
| --------------------------------- | ----------------------------------------------------------------------- |
| `npm run dev`                     | Vite dev server                                                         |
| `npm test`                        | unit and data-integrity tests (Vitest)                                  |
| `npm run test:e2e`                | browser tests (Playwright), against the source and, once built, `dist/` |
| `npm run lint` / `npm run format` | ESLint / Prettier                                                       |
| `npm run build`                   | the single-file build in `dist/`                                        |
| `npm run check`                   | everything CI runs, in order                                            |

Node 22 (see `.nvmrc`). CI runs `npm run check` on every push and pull request and keeps the single-file build as a downloadable artifact.

The end-to-end tests block the Stockfish CDN, so they run against the built-in engine, and serve chess.com from fixtures (`tests/fixtures/chesscom.js`), so they need no network.

## Layout

```
index.html              markup only; loads src/styles/app.css and src/main.js
src/
  main.js               entry point: wires up the page, in order
  engine/               board, move generation, SAN, search, draw rules (no DOM)
  analyzer.js           Stockfish in a worker + built-in fallback, one job at a time
  data/                 the course: BOOK, MORE, SIDELINES, GROUPS, and the opening-name table
  course/               indexing the course: move trees, traps, groups; progress and review
  games/                chess.com: client, analysis, statistics, engine review, the Games tab
  ui/                   board, coach, lessons, drills, rail tabs, controls
  state.js, store.js    UI state; storage (localStorage, Claude host storage, or memory)
tests/
  unit/                 engine, analyzer, store, games, and the integrity of every lesson
  e2e/                  user flows in Chromium
tools/build-eco.py      regenerates src/data/eco.js from the lichess opening table
```

Importing a module never touches the page; `main.js` calls each module's `init*` function. The pure modules (`engine/`, `course/`, and most of `games/`) run under Node and are unit-tested directly.

## Drills and their verification

A drill comes from an entry in `src/data/sidelines.js` (or `traps` in `src/data/book.js`): the moves to the position (`pre`), the mistake (`bad`), and the line that follows (`pun`, plus optional `lines` with other defences and other winning moves, merged into one tree). Whose mistake it is follows from the parity of `pre`: the opponent's is a **punish** drill, yours an **avoid** drill. `kind` is `forced` for a drill; `inaccuracy` (a small edge), `practical` (a dangerous but unsound try) and `easy` (a big mistake several moves punish) are shown in the Ideas tab and never drilled.

A drill is only used once Stockfish has verified it for the moves it has now, against the definition in `src/course/drills.js` (`LIMITS`):

- **Punish:** the mistake must swing the game by at least 1.5 pawns against the book move. Every line must end at least 2 pawns up, or mate. And at some move of the line, the other moves must keep at most half of that gain, so the advantage really does need the right moves. Each of your moves must keep the win. The opponent may defend in any way; a defence that is not the best is reported but allowed.
- **Avoid:** your tempting move must cost at least 1.5 pawns, and every refutation line must show it.

```sh
npm run verify:install            # once: Stockfish 19 (160 MB) into tools/verify
npm run verify:sidelines -- --write                  # check everything, record the verdicts
npm run verify:sidelines -- --only "fork trick" --write
node tools/verify/suggest-line.mjs --only "<name>"   # Stockfish's line for an entry
node tools/verify/scan-lessons.mjs --op vienna       # look for new drills along the lessons
```

The verdicts go to `src/data/drill-evals.js`, with a hash of each entry's moves. `npm test` fails if a `forced` entry has no current, passing verdict, so an edited line has to be verified again. The verifier runs Stockfish inside Playwright's Chromium, since the engine is a browser build.

## Adding to the course

Lessons are plain data in `src/data/`. Each line's `moves` must be written exactly as the engine writes SAN, because the trainer compares the student's move with the lesson text: check marks included, disambiguation only where a move needs it. `npm test` replays every lesson, trap, drill and group and fails on anything illegal or mis-written, and on duplicate ids or notes pointing past the end of a line. See the comments at the top of each data file for its fields.

To refresh opening names, download `a.tsv` to `e.tsv` from [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) and run `python3 tools/build-eco.py <folder> > src/data/eco.js`.

## The Games tab

Only the username is sent to chess.com's [public API](https://www.chess.com/news/view/published-data-api), one request at a time. Games are kept in the browser, up to the 4,000 most recent. "Get new games" re-reads only the months that can still change, plus any an interrupted fetch left behind.

For each game, Kibitz:

- names the opening by the position reached, whatever the move order, from the lichess table;
- follows the game through the whole repertoire for that colour. A game that reaches a course position by another move order counts as in the course;
- records where it left the course for good, who left, whether that was a mistake the course drills, and whether you answered with the drilled punishment.

**Add to your course** (on the Overview) sums up what the course is missing: every place your games left it because it had nothing for you to play. That is an opponent's move no lesson answers (1.e4 c5 when you play White, 2.Bf4 against your 1...Nf6), or your own first move when the course starts differently (1.d4 as White). Games that reach the same position are counted together, whatever the move order. Each entry is named by the opening at that point, shows how many games went that way, your score and what the games went on to, and opens the position on the board. "Copy the list" gives it as plain text for a course plan. A move of your own where the course has another is not listed there, since the course already covers the position: it is under "Where you leave the course". Nor is a drilled mistake, or a move played after a lesson's last.

The **engine review** grades your moves from where the game leaves named theory or the course, up to move 15. A move's grade is the share of winning chances it gives away (inaccuracy 10%, mistake 20%, blunder 30%), the measure lichess uses, so a lost position's slips weigh little. Mistakes you repeat across games head the recommendations, and every opening shows your average standing after move 10. Scores are cached by position and saved, so a position shared by many games is only searched once.

## Deployment

GitHub Pages can serve the branch as it is. To serve the optimised single file instead, set **Settings → Pages → Source** to **GitHub Actions** and run the **Deploy to Pages** workflow.
