# Plan: improving "Punish their mistakes"

Status: built (December 2026). The decisions below were taken as proposed: the
thresholds as written; inaccuracies and practical tries moved out of the drills;
surprise mistakes on, in about one test in three; Stockfish from npm (kept in
its own package under `tools/verify`, since it is 160 MB); personal drills from
your games; and "avoid the trap" drills for your own mistakes.

What the verification found, and what changed:

- Of the 49 entries, 20 passed as they stood. 13 became `inaccuracy`, 4
  `practical` (Legal's Mate, the Italian Gambit knight capture, the Fried Liver
  invitation and the Frankenstein trap are not mistakes with best defence) and
  3 `easy` (big mistakes that several moves punish). Six lines were corrected
  from Stockfish, the Møller among them (with the right line it is a real win
  after all), and the Alapin entry was rewritten around the actual mistake,
  7...Nxd4.
- A weak defence is allowed in a drill's line (a drill trains your moves, and
  natural defences are worth practising), as long as every line ends won.
- 11 new drills from the scan of the lessons fill the Ruy Lopez and the Vienna,
  which had none left, and the Sicilian. 40 verified drills in all: 28 to
  punish, 12 to avoid.

## What the feature is for

> Within the lines, the opponent plays a move that hands me a big advantage, but only if I follow specific moves.

So an entry belongs in the feature when it passes three tests:

1. **Within the lines.** The mistake is played in a position that a lesson actually reaches.
2. **A big advantage.** After the mistake, the best reply wins clearly. Proposal: the score swings by at least 1.5 pawns, or 20 points of winning chances, against the book move, and the line ends at +2 or better, or mate.
3. **Only with specific moves.** Precision is needed. At the key moment, the natural alternatives keep less than half of that gain. Otherwise there is nothing to train.

## Where it stands

Figures from the current data (`src/data/sidelines.js` plus `traps` in `src/data/book.js`, merged in `src/course/repertoire.js`):

- **49 entries, 33 of them drills.** The other 16 are not drilled:
  - 14 are mistakes _you_ might make, shown only as warnings;
  - 2 are opponent mistakes that no lesson reaches: Legal's Mate and the Siberian Trap.
- **Most drills are short.** 24 of the 33 ask for just two of your moves.
- **Coverage is uneven:**
  - the Ruy Lopez has 1 drill and the Vienna 3;
  - four of the Sicilian's five come at moves 2 to 5;
  - each King's Indian drill is reached by a single lesson.

### Entries that do not fit the definition

A first audit, measuring material won from your side at the end of each punishment line, shows three groups that fail test 2 or 3. Material is only a proxy (the Frankenstein trap ends in mate, and "Grabbing the e4 pawn" wins on attack), so each needs confirming with Stockfish.

| Problem                                 | Entries                                                                                                                                                                                                          |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unsound: the opponent is fine or better | Møller "one greedy move too many" (−5.1), Fried Liver invitation (−3.2). Their own caveats say engines defend them. For the Fried Liver, 6.d4 (the Lolli) may be the real punishment.                            |
| A small edge, not a big advantage       | O'Kelly "automatic 3.d4", "Weakening with 5.f3", the Wing Gambit (labelled `positional`)                                                                                                                         |
| Stops before the gain is banked         | Premature queen sortie (−2, the pinned knight is not yet won), Grabbing the gambit pawn (−1), Italian Gambit "taking with the knight" (−0.1), "Taking on e5 with a bishop on c5" (0), "Grabbing the e4 pawn" (0) |
| Gains only a pawn                       | "When the fork trick actually works", "Leaving e4 loose with b3", "Retreating the wrong way", "The c4 pawn really is hanging", "Blocking your own defender" (+1 each)                                            |

### Problems with the training loop (`src/ui/drills.js`)

1. **Only the scripted move counts.** Any other move is "playable, but there is something stronger", even when it wins just as well.
2. **The opponent's replies are one fixed line.** The usual defensive tries never appear, so every repeat of a drill is identical.
3. **Nothing shows how much you won.** No score, no conversion, and no way to play the won position out against the engine.
4. **Performance is not recorded.** `S.drillWrong` is counted but never read. A lesson's sidelines are marked done (`progress.side = true`) even if every answer was shown. Drills have no spaced review and never enter the review queue.
5. **Drills repeat.** Progress is kept per lesson, and drills attach to every lesson whose moves start with theirs. The Wing Gambit drill runs in all 50 Sicilian lessons; the Italian move-4 drills run in 9.
6. **No standalone practice.** Drills are reached only after passing a lesson's test.
7. **Recognition is never trained.** In lessons the opponent always plays the book move. In a real game, noticing the mistake is half the skill.
8. **The Line tab shows the lesson's moves during a drill** instead of the drill line.
9. **Drills attach by move order, not position.** A lesson that reaches a drill's position by transposition does not get the drill.
10. **The Games tab checks only the first scripted move** when it decides whether you "punished" a mistake.
11. **Nothing checks that a punishment works.** The data file says each entry was checked with Stockfish, but the tests only check legality.

## The plan

### Phase 1: data model and verification (the foundation)

- **Schema v2** for sidelines:
  - `id`, stable, for progress;
  - `kind`: `punish` (meets the definition), `inaccuracy` (small edge) or `practical` (unsound but dangerous);
  - `pun` written as a tree in PGN variation syntax, so it can hold the opponent's main defences and the alternative moves of yours that also win, e.g. `"d4 exd4 (4...Bb6 5.d5) e5"`;
  - `notes` per move, as lessons have;
  - `eval: { book, after, end }`, filled in by the verifier.
- **Static checks in `npm test`** (no engine needed): ids unique, every branch legal, alternatives legal, and every `punish` line ends with at least two pawns won, mate, or an explicit `ends` note backed by `eval.end`.
- **`npm run verify:sidelines`:** Stockfish searches three lines per position (MultiPV 3) at fixed depth. For each entry it records:
  - the score after the book move and after the mistake;
  - for each of your moves in the main line, which moves keep the advantage (these become the accepted alternatives) and the gap to the next one, which measures the precision needed;
  - the final score.

  It writes a report, fails on entries that break the thresholds, and can fill in `eval`. A CI job runs it.

- **Content fixes from the audit:**
  - extend lines that stop early until the gain is concrete;
  - move `inaccuracy` entries out of drills, into lesson notes or an Ideas section, "Inaccuracies to exploit";
  - decide each `practical` entry: replace it with the objectively best punishment, or keep it outside the drills as a "practical try" with its caveat.

### Phase 2: the drill loop

- Move the logic into a pure, tested module, `src/course/drills.js`: walking the tree, accepting moves, scoring. `src/ui/drills.js` keeps only the screen.
- **Watch, then find**, like lessons: the first time, the punishment is played with a note on each move; after that, you find it.
- **Accepting moves:**
  - an alternative listed in the tree is "That wins too", and the main line continues;
  - any other move is checked by the engine. If it keeps the advantage it is accepted; if not, the coach says what it allows ("natural, but after 6...d5 Black is fine") instead of a generic "playable".
- **Varied defences:** the opponent picks among the defences in the tree, weighted towards the best one, so repeats differ.
- **The finish:**
  - shows the score swing from the verified `eval`, so no engine is needed at runtime;
  - says what they should have played, plus any caveat;
  - offers "Play it out against the engine" from the final position, to practise converting.
- **Line tab:** shows the drill tree and its notes during a drill.
- **Scoring:** each of your moves scores once, right first time or not, recorded per drill.

### Phase 3: progress, review and practice

- **Per-drill progress** (`seen`, `last`, `streak`, `due`, keyed by drill id), on the same spaced schedule as lessons. Due drills join the review queue on the Course tab.
- **A lesson runs only its drills not yet mastered, or due.** Shared early drills stop repeating; a lesson's S pip means all its drills are mastered.
- **"Punish practice":** a mixed session of drills, due ones first, for the current opening or all of them.
- **Surprise mistakes in tests:** once a drill is learned, a test that passes its position sometimes has the opponent play the mistake instead of the book move. You have to notice it and punish it. It is scored separately from the line, and never happens in a lesson's first test.

### Phase 4: coverage

- **Attach drills by position** (`positionKey`) instead of by move-string prefix.
- **Authoring helper:** scan every lesson position where the opponent moves, with Stockfish and a plausibility filter (captures, checks, natural developing moves, moves your opponents actually played). It lists candidates that meet the definition, for curating into the data.
- **Personal drills from your chess.com games:** opponent mistakes the engine review flags, that you did not punish, become drills kept with your games, not in the course.
- **Fill the gaps:** the Ruy Lopez and the Vienna; Legal's Mate and the Siberian Trap need a lesson that reaches them, or they go.

### Phase 5: the Games tab

- **"Punished?" is judged by the engine** (did your reply keep the advantage?) and accepts tree alternatives, instead of comparing with the first scripted move.
- **A "Missed punishments" section** links each miss to its drill, or offers to make a personal one.

## Decisions needed

1. **Thresholds:** is "a 1.5-pawn swing, ending at +2 or mate, natural alternatives keeping under half" the right bar?
2. **`inaccuracy` and `practical` entries:** move them out of the drills (proposed), drop them, or keep them with a different label?
3. **Surprise mistakes in tests:** yes or no, and how often?
4. **Stockfish for verification:** the CDN is blocked in this environment.
   - Option (a), recommended: add the `stockfish` npm package as a dev dependency and run it inside Playwright's Chromium, so verification works locally and in CI. It is GPL, like the runtime engine already loaded. It needs your OK, because it runs the engine's code in the test harness.
   - Option (b): run the verifier only in CI, where the CDN is reachable.
5. **Personal drills from games:** part of this work, or later?
6. **Your own mistakes:** the 14 "warning" entries could become a sibling "avoid the trap" drill. In scope or not?

## Suggested order

1. Settle the decisions above.
2. Phase 1: schema v2, static checks, the verifier, and the content fixes the audit already makes clear.
3. Phase 2: the drill loop. This is where most of the user-visible improvement is.
4. Phase 3: per-drill progress and review, then practice sessions and surprise mistakes.
5. Phases 4 and 5 as follow-ups.

Every phase ships with unit tests for the pure logic and e2e tests for the flows, as in the rest of the project.
