/* How each opening's lessons are filed: under the move that splits the
   opening, so a student can find every lesson for the reply in front of them.
     by    : what the split is, shown above the list
     at    : the moves that define the group; a lesson goes to the group
             whose `at` is the longest prefix of its moves
     next  : optional order for the move straight after `at` (otherwise the
             order the lessons are written in)
     label : optional heading; defaults to the last move of `at`, numbered
     fam   : optional divider for runs of related groups
   Inside a group the lessons are sorted as a move tree, so lines that share
   moves sit together. Openings missing here keep a flat list. */
export const GROUPS = {
  italian: {
    by: "Black's third move",
    groups: [
      {
        at: "e4 e5 Nf3 Nc6 Bc4 Bc5",
        name: "Giuoco Piano",
        next: ["c3", "d3", "b4", "d4", "O-O", "Nc3"],
        gist: "Black mirrors the bishop and covers d4. White builds slowly with c3 and d3, strikes at once with 5.d4, or gambits a pawn with 4.b4.",
      },
      {
        at: "e4 e5 Nf3 Nc6 Bc4 Nf6",
        name: "Two Knights Defence",
        gist: "Black counterattacks e4 instead of guarding f7. 4.Ng5 goes straight for f7, 4.d3 keeps the game quiet, and 4.d4 opens the centre.",
      },
      {
        at: "e4 e5 Nf3 Nc6 Bc4 d6",
        name: "Semi-Italian",
        gist: "Black props up e5 before developing. Solid but passive — White takes the centre with d4 and keeps more space.",
      },
      {
        at: "e4 e5 Nf3 Nc6 Bc4 Be7",
        name: "Hungarian Defence",
        gist: "3...Be7 rules out every tactic on f7 at the cost of a passive bishop. White grabs the centre with 4.d4.",
      },
      {
        at: "e4 e5 Nf3 Nc6 Bc4 Nd4",
        name: "Blackburne Shilling Gambit",
        gist: "More trap than defence: 4.Nxe5 Qg5 is exactly the fight Black wants. Trade on d4 instead and White is simply better.",
      },
    ],
  },
  ruy: {
    by: "Black's third move",
    groups: [
      {
        at: "e4 e5 Nf3 Nc6 Bb5 a6",
        name: "Morphy Defence",
        gist: "The main line by far. Black puts the question to the bishop at once: after 4.Ba4 come the Closed, Marshall, Open and Modern Steinitz systems, and 4.Bxc6 is the Exchange.",
      },
      {
        at: "e4 e5 Nf3 Nc6 Bb5 Nf6",
        name: "Berlin Defence",
        gist: "Black counterattacks e4 instead of asking the bishop. White chooses between the famous queenless endgame and the slower 4.d3.",
      },
      {
        at: "e4 e5 Nf3 Nc6 Bb5 Bc5",
        name: "Classical Defence",
        gist: "Black develops actively and dares White to build the c3–d4 centre with gain of time.",
      },
      {
        at: "e4 e5 Nf3 Nc6 Bb5 f5",
        name: "Schliemann Defence",
        gist: "A King's Gambit in reverse: objectively suspect and dangerous in practice. 4.Nc3 is the critical test.",
      },
      {
        at: "e4 e5 Nf3 Nc6 Bb5 d6",
        name: "Steinitz Defence",
        gist: "Black holds e5 at once and accepts a cramped game. White takes the centre, and the Tarrasch Trap waits for a careless ...O-O.",
      },
      {
        at: "e4 e5 Nf3 Nc6 Bb5 Nd4",
        name: "Bird's Defence",
        gist: "Black swaps knights at once and gets a doubled pawn on d4 that cramps White's queenside more than it weakens Black.",
      },
    ],
  },
  vienna: {
    by: "Black's second move",
    groups: [
      {
        at: "e4 e5 Nc3 Nf6",
        name: "Falkbeer Variation",
        gist: "The main reply. White chooses the game on move three: the 3.f4 gambit, 3.Bc4 and the Frankenstein–Dracula, or a quiet 3.g3.",
      },
      {
        at: "e4 e5 Nc3 Bc5",
        name: "Anderssen Defence",
        gist: "Black develops the bishop first, Italian-style, and waits to see where White's pieces go before committing a knight.",
      },
    ],
  },
  kid: {
    by: "White's system",
    groups: [
      {
        at: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3",
        name: "Classical System",
        gist: "White develops naturally with Nf3 and Be2, or h3. After ...e5 everything turns on how White settles the centre: d5, dxe5, Be3, or castling first.",
      },
      {
        at: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3",
        name: "Sämisch Variation",
        gist: "f3 props up e4 so that White can castle long and attack. Black strikes first, with ...e5 or with ...Nc6 and ...a6.",
      },
      {
        at: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4",
        name: "Four Pawns Attack",
        gist: "Four pawns abreast look terrifying. Hit the base of the chain with ...c5 before White finishes developing.",
      },
      {
        at: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2",
        name: "Averbakh Variation",
        gist: "6.Bg5 makes ...e5 tactically awkward, so Black breaks with ...c5 instead.",
      },
      {
        at: "d4 Nf6 c4 g6 Nc3 Bg7 Nf3 d6 g3",
        name: "Fianchetto Variation",
        gist: "With no king to attack, Black plays on the queenside with the Panno, or for the centre with ...Nbd7 and ...e5.",
      },
    ],
  },
  d6: {
    by: "White's second move, then your system",
    groups: [
      {
        fam: "2.c4",
        at: "d4 d6 c4 e5",
        name: "English Rat",
        next: ["Nf3", "dxe5", "d5", "Nc3", "e4", "e3"],
        gist: "Hit d4 at once and make White decide. Against 3.Nf3 push ...e4 and hold it with ...f5; against 3.dxe5 the queenless middlegame is fine for Black; against 3.d5 play ...f5 straight away.",
      },
      {
        fam: "2.c4",
        at: "d4 d6 c4 Nf6",
        name: "Old Indian & King's Indian",
        gist: "Keep both Indians in hand. 3.Nc3 e5 is the Old Indian; 3...g6 and 4.e4 Bg7 is the King's Indian, where the King's Indian course takes over.",
      },
      {
        fam: "2.Nf3",
        at: "d4 d6 Nf3 Nf6",
        name: "2...Nf6",
        next: ["c4", "Bg5", "g3"],
        gist: "Not 2...e5?, which drops a pawn. 2...Nf6 gives the Old Indian after 3.c4, and King's Indian set-ups against the Torre and the fianchetto.",
      },
      {
        fam: "2.Nf3",
        at: "d4 d6 Nf3 Bg4",
        name: "Wade Defence",
        gist: "Pin first. Against c4 play an Old Indian with ...Nd7 and ...e5; against e4 a French with ...e6 and ...d5. A surprise weapon: Stockfish gives White a little more here than in the main lines.",
      },
      {
        fam: "2.e4",
        at: "d4 d6 e4",
        name: "Pirc Defence",
        next: ["Nf6"],
        gist: "The one second move 1...d6 allows that 1...Nf6 does not. Play the Pirc: the King's Indian bishop and the same breaks, ...e5 and ...c5.",
      },
      {
        fam: "White's other second moves",
        at: "d4 d6 Nc3",
        name: "2.Nc3",
        gist: "3.e4 g6 is a Pirc. Against the 3.Bg5 pin, ...Nbd7 and a Philidor centre with ...e5.",
      },
      {
        fam: "White's other second moves",
        at: "d4 d6 Bf4",
        name: "London System",
        gist: "Not 2...e5?: the bishop hits e5. Play the King's Indian set-up, then ...c5 and ...Qb6 against the b2 pawn the bishop left behind.",
      },
      {
        fam: "White's other second moves",
        at: "d4 d6 Bg5",
        name: "2.Bg5",
        gist: "There is nothing to pin. Kick the bishop with ...h6 and ...g5 and trade it off with ...Nh5.",
      },
      {
        fam: "White's other second moves",
        at: "d4 d6 g3",
        name: "2.g3",
        gist: "The Rat works again: 2...e5, and against 3.Nf3 push ...e4 and back it with ...d5.",
      },
    ],
  },
  "italian-black": {
    by: "White's fourth move",
    groups: [
      {
        at: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3",
        name: "Giuoco Piano",
        gist: "White prepares d4. Answer 4...Nf6: against 5.d3 set up with ...a6, ...Ba7 and later ...d5; against 5.d4 take and check on b4.",
      },
      {
        at: "e4 e5 Nf3 Nc6 Bc4 Bc5 d3",
        name: "Giuoco Pianissimo",
        gist: "The quiet move order. Your set-up does not change: ...Nf6, ...d6, ...a6 and ...Ba7.",
      },
      {
        at: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4",
        name: "Evans Gambit",
        gist: "Take the pawn, drop the bishop back to a5 and return the pawn when it suits you — or decline with 4...Bb6 and know the a4–a5 trick.",
      },
      {
        at: "e4 e5 Nf3 Nc6 Bc4 Bc5 d4",
        name: "Italian & Scotch Gambits",
        next: ["Bxd4", "exd4"],
        gist: "d4 a move early. Take it: with the bishop for simplicity, or with the pawn, meeting 5.O-O with ...d6 rather than walking into the Max Lange.",
      },
      {
        at: "e4 e5 Nf3 Nc6 Bc4 Bc5 O-O",
        name: "Castling first",
        gist: "White invites the Max Lange. After 4...Nf6 5.d4 take with the bishop, and the attack never starts.",
      },
      {
        at: "e4 e5 Nf3 Nc6 Bc4 Bc5 Nc3",
        name: "Italian Four Knights",
        gist: "White develops instead of pushing a pawn. Mirror with ...Nf6 and ...d6 and fight for d4 and d5.",
      },
    ],
  },
  "e5-answers": {
    by: "White's second and third moves",
    groups: [
      {
        fam: "After 2.Nf3 Nc6",
        at: "e4 e5 Nf3 Nc6 Bb5",
        name: "Ruy López",
        gist: "3...a6 first, always — you decide when the bishop trade happens. Then the classical ...Nf6, ...Be7 and ...b5.",
      },
      {
        fam: "After 2.Nf3 Nc6",
        at: "e4 e5 Nf3 Nc6 d4",
        name: "Scotch Game",
        gist: "Take on d4 and hit the knight with ...Bc5; after that every move develops with a threat.",
      },
      {
        fam: "After 2.Nf3 Nc6",
        at: "e4 e5 Nf3 Nc6 Nc3",
        name: "Four Knights Game",
        gist: "Copy White until the pin on f6 asks a question, then break the symmetry with ...Bxc3 and ...Qe7.",
      },
      {
        fam: "After 2.Nf3 Nc6",
        at: "e4 e5 Nf3 Nc6 c3",
        name: "Ponziani Opening",
        gist: "3.c3 does nothing for development, so strike at once with 3...d5.",
      },
      {
        fam: "White's other second moves",
        at: "e4 e5 f4",
        name: "King's Gambit",
        gist: "Decline with 2...Bc5: the bishop stops White castling comfortably, and 3.fxe5 loses to ...Qh4+.",
      },
      {
        fam: "White's other second moves",
        at: "e4 e5 Nc3",
        name: "Vienna Game",
        gist: "2...Nf6, and meet 3.f4 with the central strike 3...d5.",
      },
      {
        fam: "White's other second moves",
        at: "e4 e5 Bc4",
        name: "Bishop's Opening",
        gist: "Hit e4 with 2...Nf6, then prepare ...d5 with ...c6, just as in the Italian.",
      },
      {
        fam: "White's other second moves",
        at: "e4 e5 d4",
        name: "Centre Game",
        gist: "The queen recaptures and gets chased: develop with tempo and Black is soon the one pressing.",
      },
    ],
  },
  sicilian: {
    by: "second move, then variation",
    groups: [
      {
        fam: "After 2.Nf3 d6",
        at: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6",
        name: "Najdorf",
        gist: "5...a6 rules out Bb5 and Nb5 for good and prepares ...e5 or ...b5. White's sixth move sets the character of the game.",
      },
      {
        fam: "After 2.Nf3 d6",
        at: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6",
        name: "Dragon",
        gist: "The bishop on g7 is Black's best piece. Against the Yugoslav Attack it is a pure race; quieter systems are lighter on theory but give the bishop less to aim at.",
      },
      {
        fam: "After 2.Nf3 d6",
        at: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6",
        name: "Classical",
        gist: "Black develops naturally and keeps every structure available. White's sharpest answers are the Richter–Rauzer and the Sozin.",
      },
      {
        fam: "After 2.Nf3 d6",
        at: "e4 c5 Nf3 d6 Bb5+",
        name: "Moscow Variation",
        gist: "White sidesteps the Open Sicilian with a check. Block with the bishop or the knight and play a solid positional game.",
      },
      {
        fam: "After 2.Nf3 Nc6",
        at: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5",
        name: "Sveshnikov",
        gist: "Black accepts a hole on d5 and a backward d-pawn in return for space and fierce piece activity.",
      },
      {
        fam: "After 2.Nf3 Nc6",
        at: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6",
        name: "Accelerated Dragon",
        gist: "Black fianchettoes before ...d6, hoping for ...d5 in one go. The Maróczy Bind with 5.c4 is White's critical test.",
      },
      {
        fam: "After 2.Nf3 Nc6",
        at: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e5",
        name: "Kalashnikov",
        gist: "The Sveshnikov's cousin: ...e5 before ...Nf6, conceding d5 at once to gain time on the knight.",
      },
      {
        fam: "After 2.Nf3 Nc6",
        at: "e4 c5 Nf3 Nc6 Bb5",
        name: "Rossolimo",
        gist: "White avoids the Open Sicilian and eyes the knight on c6. Black chooses the structure: ...g6, ...e6 or ...d6.",
      },
      {
        fam: "After 2.Nf3 e6",
        at: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6",
        name: "Taimanov",
        gist: "Flexible development with ...Nc6 and ...Qc7, keeping both ...d5 and ...d6 in reserve.",
      },
      {
        fam: "After 2.Nf3 e6",
        at: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6",
        name: "Kan",
        gist: "...a6 first and everything else later: the most flexible Sicilian, and one of the lightest on theory.",
      },
      {
        fam: "After 2.Nf3 e6",
        at: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 d6",
        name: "Scheveningen",
        gist: "The small centre with pawns on d6 and e6: resilient, as long as Black knows how to meet the Keres Attack.",
      },
      {
        fam: "After 2.Nf3 e6",
        at: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6",
        name: "Four Knights",
        gist: "All four knights come out, then 6.Ndb5 forces Black to show the point of ...Bb4.",
      },
      {
        fam: "After 2.Nf3 e6",
        at: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Bb4",
        name: "Pin Variation",
        gist: "Black pins the knight that guards d5 and e4 at once. Ambitious, slightly loose, and genuinely dangerous.",
      },
      {
        fam: "Other second moves",
        at: "e4 c5 Nf3 a6",
        name: "O'Kelly Variation",
        gist: "A move-order trick: 3.d4 cxd4 4.Nxd4 e5 is comfortable for Black, so White usually steers into an Alapin.",
      },
      {
        fam: "Other second moves",
        at: "e4 c5 Nf3 Nf6",
        name: "Nimzowitsch Variation",
        gist: "Black provokes e5, Alekhine-style. Rare, sharp and outside most players' preparation.",
      },
      {
        fam: "White avoids 2.Nf3",
        at: "e4 c5 c3",
        name: "Alapin",
        gist: "White prepares d4 to keep two centre pawns. Hit back at once with 2...Nf6 or 2...d5.",
      },
      {
        fam: "White avoids 2.Nf3",
        at: "e4 c5 Nc3",
        name: "Closed & Grand Prix",
        gist: "3.f4 is the Grand Prix Attack and 3.g3 the slow Closed Sicilian. Black fianchettoes against both.",
      },
      {
        fam: "White avoids 2.Nf3",
        at: "e4 c5 d4",
        name: "Smith–Morra Gambit",
        gist: "White gives a pawn for open files and fast development. Take it and defend carefully, or decline with ...Nf6 or ...d3.",
      },
    ],
  },
};
