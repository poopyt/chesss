#!/usr/bin/env python3
"""Build the opening-name table the Games tab uses, src/data/eco.js.

Source: the lichess opening names (https://github.com/lichess-org/chess-openings),
public domain / CC0. Download a.tsv .. e.tsv from that repository into one
folder, then run

    python3 tools/build-eco.py path/to/folder > src/data/eco.js

The output is an ES module whose default export is the packed table, and
`npm test` checks that every entry in it still replays to a legal position.

The table is only used to put a name on a game, so the format is compact
rather than readable. Entries are sorted by their moves, and each one is
written relative to the entry before it:

    first line   @seg<TAB>seg<TAB>...   name parts used more than once
    every entry  ECO|j|parts|k|moves

  ECO    the ECO code, empty when it is the same as the previous entry's
  j      how many leading name parts are shared with the previous entry,
         then where the colon goes: nothing when it follows the first part
         (nearly every name), "n" when there is none ("London System, with
         Bd3"), "c2" when it follows the second part ("Vienna Gambit, with
         Max Lange Defense: ...")
  parts  the remaining name parts, comma-separated; "~" plus a base-36
         number means that part of the dictionary line
  k      how many leading moves are shared with the previous entry
  moves  the remaining moves in SAN, space-separated

A name's parts are the pieces between its ": " and ", " separators -
"Sicilian Defense: Najdorf Variation, English Attack" is three parts. The
first part is the family that games are grouped under.
"""
import collections
import glob
import os
import re
import sys

DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz"

HEADER = """/* Opening names for the Games tab, from the lichess opening table
   (github.com/lichess-org/chess-openings, public domain / CC0), packed by
   tools/build-eco.py, which explains the format. Generated: do not edit by
   hand; rebuild it with that script. */
"""


def b36(n):
    s = ""
    while True:
        s = DIGITS[n % 36] + s
        n //= 36
        if n == 0:
            return s


def main(folder):
    rows = []
    for path in sorted(glob.glob(os.path.join(folder, "[a-e].tsv"))):
        with open(path, encoding="utf-8") as fh:
            for i, line in enumerate(fh):
                if i == 0:
                    continue
                eco, name, pgn = line.rstrip("\n").split("\t")
                moves = [t for t in pgn.split() if not re.match(r"^\d+\.", t)]
                # split on both separators and remember after which part the
                # colon came: one for nearly every name, none for "London
                # System, with Bd3", two for "Vienna Gambit, with Max Lange
                # Defense: ..."
                head, _, tail = name.partition(": ")
                parts = head.split(", ") + (tail.split(", ") if tail else [])
                colon = len(head.split(", ")) if tail else 0
                for p in parts:
                    if any(c in p for c in ",|~\t\n") or p.startswith("@"):
                        raise SystemExit("name part would break the format: %r" % p)
                rows.append((eco, parts, moves, colon))
    if not rows:
        raise SystemExit("no a.tsv .. e.tsv found in " + folder)
    rows.sort(key=lambda r: r[2])

    uses = collections.Counter(p for _, parts, _, _ in rows for p in parts)
    dic = [p for p, c in uses.most_common() if c >= 2]
    index = {p: i for i, p in enumerate(dic)}

    out = ["@" + "\t".join(dic)]
    pm, pn, pe = [], [], ""
    for eco, parts, moves, colon in rows:
        k = 0
        while k < len(pm) and k < len(moves) and pm[k] == moves[k]:
            k += 1
        j = 0
        while j < len(pn) and j < len(parts) and pn[j] == parts[j]:
            j += 1
        segs = [("~" + b36(index[p])) if p in index else p for p in parts[j:]]
        mark = "" if colon == 1 else ("n" if colon == 0 else "c%d" % colon)
        out.append("%s|%d%s|%s|%d|%s" % ("" if eco == pe else eco, j, mark,
                                         ",".join(segs), k, " ".join(moves[k:])))
        pm, pn, pe = moves, parts, eco
    table = "\n".join(out)
    if "`" in table or "${" in table or "\\" in table:
        raise SystemExit("the table would break the template literal it is written into")
    sys.stdout.write(HEADER + "export default `" + table + "\n`;\n")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
