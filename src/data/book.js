/* ============================================================
   REPERTOIRE v2
   Lines are stored flat; the app merges common prefixes into a
   branching tree automatically, so every divergence becomes a
   practisable fork.
     v : Informant verdict  = ⩲ ⩱ ± ∓ ∞ ⇄ ?!
     notes : keyed by ply index (0-based)
   traps : curated refutations. `pre` = moves to the position,
     `bad` = the losing move, `why` = the book explanation,
     `pun` = the punishing continuation.
   ============================================================ */
export const BOOK = [
  {
    id: "italian",
    name: "Italian Game",
    aka: "Giuoco Piano / Two Knights",
    eco: "C50–C59",
    opener: "1.e4 e5 2.Nf3 Nc6 3.Bc4",
    side: "white",
    summary:
      "The bishop goes straight for f7, the one square defended only by the king. From move three the Italian splits into a slow strategic manoeuvring game, a 19th-century gambit brawl, or the sharpest tactics in the open games — and the choice is made by move four.",
    ideas: [
      "f7 is the target of every Italian tactic. Ask of each move: does it add an attacker or a defender to f7?",
      "White's central question is how to achieve d4. 4.c3 prepares it with a pawn, 4.d3 postpones it, 4.b4 buys it with a gambit, 4.d4 plays it immediately but slightly too early.",
      "Modern practice prefers the slow d3 build-up: c3, Nbd2, Re1, Bb3–c2, then Nf1–g3, borrowing the Spanish knight tour.",
      "In the Two Knights, Black meets the attack on f7 by counterattacking in the centre with ...d5 — never by passive defence.",
      "Black's equalising resource in every quiet Italian line is a well-timed ...d5. White's whole set-up aims to make that break impossible.",
    ],
    structure:
      "Open-game symmetry until White commits with c3+d4 or d3. After d4 exd4 cxd4 the isolani and the a7–g1 diagonal define the middlegame.",
    plans: {
      white:
        "Build the c3/d4 centre and attack f7 and the kingside; or play d3, manoeuvre the queen's knight to g3, and expand with a4.",
      black: "Neutralise the c4 bishop with ...Na5 or ...Be6, complete development, and free the game with ...d5.",
    },
    pitfall:
      "Grabbing material with an undeveloped position. Most Italian disasters begin with a greedy capture on move eight or nine while the king is still in the centre.",
    reading: [
      {
        work: "The Ideas Behind the Chess Openings",
        author: "Reuben Fine",
        note: "Why the classical centre matters more than a pawn here.",
      },
      {
        work: "Chess Openings for White, Explained",
        author: "Alburt, Dzindzichashvili & Perelshteyn",
        note: "Practical repertoire treatment of the modern d3 systems.",
      },
      {
        work: "Italian Game & Evans Gambit",
        author: "Jan Pinski",
        note: "Standard reference for the 4.c3 main lines and the gambit.",
      },
    ],
    lines: [
      {
        id: "it-pianissimo",
        name: "Giuoco Pianissimo (4.c3 Nf6 5.d3)",
        eco: "C50",
        v: "⩲",
        gist: "The modern main line. Nobody commits, both sides manoeuvre, and the position stays rich for forty moves.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 h3 h6 Nbd2 Re8 Nf1 Be6",
        notes: {
          5: "The Giuoco Piano. Both bishops eye the opponent's weakest square.",
          6: "Preparing d4 and giving the bishop the c2 retreat, exactly as in the Spanish.",
          8: "The modern choice: d3 rather than d4. White keeps the tension and improves the pieces first — Carlsen and Caruana made this the elite main line.",
          13: "Stopping Bxf7 tricks and preparing ...b5. A useful waiting move.",
          15: "The retreat that keeps the bishop alive on the a7–g1 diagonal for the whole game.",
          18: "The Spanish knight tour transplanted: Nbd2–f1–g3 or e3, heading for f5 or d5.",
          21: "Black offers the trade of light-squared bishops to relieve the pressure on f7.",
        },
      },

      {
        id: "it-mainline-d4",
        name: "Main Line 4.c3 Nf6 5.d4",
        eco: "C54",
        v: "=",
        gist: "The classical treatment: White plays d4 in one go and the centre opens immediately.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 Qb3 Nce7 O-O O-O Rfe1 c6",
        notes: {
          8: "The old main line. White gets the ideal pawn duo but Black gets a check on b4 to gain time.",
          11: "The point of Black's play: check first, then decide.",
          12: "The solid answer. 7.Nc3 is the Greco/Møller Attack — a pawn sacrifice for a raging initiative.",
          15: "Black's freeing break. Whenever ...d5 works, the Italian is equal.",
          18: "Hitting d5 and b7 at once, the standard try for an edge.",
          19: "Nce7 defends d5 without blocking anything. This precise square is what makes the whole line hold.",
        },
      },

      {
        id: "it-moller",
        name: "Møller (Greco) Attack",
        eco: "C54",
        v: "∞",
        gist: "White sacrifices a pawn — sometimes two — for a huge lead in development and a bind on the d-file.",
        moves:
          "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Bxc3 d5 Bf6 Re1 Ne7 Rxe4 d6 Bg5 Bxg5 Nxg5 O-O",
        notes: {
          12: "The Greco Attack. White ignores the pawn and develops with tempo.",
          13: "Black must take, or White simply has a free centre.",
          15: "Consistent greed — and the critical test.",
          16: "The point. The pawn goes to d5 with tempo, gaining the c3 square back and shutting out the c6 knight.",
          18: "The rook joins with gain of time; White's pieces flood forward.",
          22: "Black must not grab more. The famous continuation is 12...Bxg5 13.Nxg5 O-O when White has full compensation but no more than that.",
        },
      },

      {
        id: "it-bernstein",
        name: "Bernstein Variation",
        eco: "C54",
        v: "⇄",
        gist: "Black takes on c3 with the knight instead, White recaptures with the pawn and hunts f7 with Qb3.",
        moves:
          "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Nxc3 bxc3 Bxc3 Qb3 d5 Bxd5 O-O Bxf7+ Kh8 Qxc3 Rxf7 Ne5 Nxe5 dxe5",
        notes: {
          15: "Trading first, so that the bishop takes a defended pawn.",
          17: "Very greedy. Every book from Exeter to ECO calls this the moment Black is playing with fire.",
          18: "The double attack on b7 and f7 that justifies the whole sacrifice.",
          19: "The only defence. Blocking the diagonal is forced.",
          25: "Material comes back with interest. The resulting endgame is roughly balanced, but Black has had to find eight only-moves to get there.",
        },
      },

      {
        id: "it-krause",
        name: "Krause Variation (7.Bd2 Nxe4)",
        eco: "C54",
        v: "∞",
        gist: "Black grabs the pawn even after the quiet 7.Bd2, and a forcing sequence drags the black king to f6.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Nxe4 Bxb4 Nxb4 Bxf7+ Kxf7 Qb3+ d5 Ne5+ Kf6 f3",
        notes: {
          13: "Taking the pawn rather than trading bishops. Sharp, and playable only with preparation.",
          16: "The bishop crashes through on f7 because the knight on b4 has left the defence.",
          18: "Check, hitting the loose knight on b4 as well.",
          20: "A second check drives the king onto f6, where it stands in front of its own pieces.",
          22: "White regains material and the game is balanced — but Black's king has been walked into the middle of the board.",
        },
      },

      {
        id: "it-evans-acc",
        name: "Evans Gambit Accepted",
        eco: "C51–C52",
        v: "∞",
        gist: "A pawn for a tempo and a big centre. Morphy's weapon, revived by Kasparov against Anand in 1995.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O dxc3 Qb3 Qf6 e5 Qg6 Nxc3 Nge7 Ba3 O-O Rad1",
        notes: {
          6: "The gambit. The point is not the b-pawn but the tempo on the bishop, which buys c3 and d4.",
          8: "The whole idea in one move: White will follow with d4 and own the centre.",
          12: "Ignoring the c-pawn entirely — development is worth more than a second pawn.",
          14: "The double attack on f7 and b7 that gives the gambit its bite.",
          16: "Kicking the queen and clearing e4.",
          20: "The bishop takes the a3–f8 diagonal and Black's king is permanently uncomfortable. White is a pawn down with total compensation.",
        },
      },

      {
        id: "it-evans-dec",
        name: "Evans Gambit Declined",
        eco: "C51",
        v: "=",
        gist: "Black simply retreats. Safe, and it takes the sting out of the gambit — but White gains queenside space for free.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6 a4 a6 Nc3 Nf6 Nd5 Nxd5 exd5 Nd4 Nxd4 Bxd4 Ra3 O-O",
        notes: {
          7: "Declining. The bishop keeps the diagonal and Black avoids all the theory.",
          8: "a4 gains space and threatens a5 trapping the bishop, so Black must respond.",
          9: "Necessary. Now a5 can always be met by ...Ba7.",
          18: "The rook lift — an unusual but standard idea in this structure, heading for the kingside via g3 or e3.",
        },
      },

      {
        id: "it-maxlange",
        name: "Max Lange Attack",
        eco: "C55",
        v: "∞",
        gist: "One of the most forcing lines in chess: from move seven both sides are playing only-moves.",
        moves:
          "e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d4 exd4 e5 d5 exf6 dxc4 Re1+ Be6 Ng5 Qd5 Nc3 Qf5 Nce4 Bf8 Nxf7 Kxf7 Ng5+ Kg8 g4",
        notes: {
          6: "Castling first keeps every option; if Black plays 4...Nf6 White can go for this.",
          10: "The Max Lange. White gives the bishop to open lines against the king.",
          11: "The only move — Black must return the pawn to survive.",
          14: "Check, forcing the bishop to a square where it will be attacked.",
          22: "A knight sacrifice to expose the king. Every move from here is theory; play it only if you have studied it.",
        },
      },

      {
        id: "it-italiangambit",
        name: "Italian Gambit (4.d4)",
        eco: "C50",
        v: "=",
        gist: "Playing d4 a move early. Correct for Black is to take with the bishop, and the position simplifies.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 d4 Bxd4 Nxd4 Nxd4 O-O d6 f4 Nc6 fxe5 dxe5 Bg5 Nf6 Nc3 O-O",
        notes: {
          6: "Slightly inaccurate: the bishop is undefended, so Black can take with the bishop and untangle.",
          7: "The best answer. Not 4...Nxd4?, which allows 5.Nxe5 with a double attack on f7.",
          12: "White plays for the initiative with f4, hitting the centre and opening the f-file.",
          18: "White has some pressure for the pawn but Black is fundamentally fine.",
        },
      },

      {
        id: "it-hungarian",
        name: "Hungarian Defence",
        eco: "C50",
        v: "⩲",
        gist: "Black declines the whole fight with 3...Be7. Passive but very solid — a useful practical choice.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Be7 d4 exd4 Nxd4 d6 Nc3 Nf6 O-O O-O h3 Re8 Re1 Bf8",
        notes: {
          5: "The Hungarian. Black avoids all the f7 tactics at the cost of a passive bishop.",
          6: "White should take the centre immediately — that is the price Black pays.",
          17: "Black regroups with ...Bf8 and ...g6, a Spanish-style set-up. White has more space and a pleasant game.",
        },
      },

      {
        id: "it-2kn-polerio",
        name: "Two Knights: Polerio (5...Na5)",
        eco: "C58",
        v: "⇄",
        gist: "The main line and the sound one. Black gives a pawn to chase the bishop and gets long-term activity.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Bd3 Nd5 Nf3 Bd6 O-O O-O Re1 Bg4",
        notes: {
          5: "The Two Knights. Black ignores the threat to f7 and develops.",
          6: "Crude but strong — two pieces now hit f7. Tarrasch called it a duffer's move; five World Champions have played it.",
          7: "The only good answer: block and counterattack the bishop at the same time.",
          9: "The point of the whole variation. Black attacks the bishop and accepts a pawn deficit for the initiative.",
          13: "Black opens the b-file and builds a big pawn centre. This is the compensation.",
          19: "Black is a pawn down with far more active pieces and full compensation — the modern assessment is equality.",
        },
      },

      {
        id: "it-2kn-friedliver",
        name: "Two Knights: Fried Liver",
        eco: "C57",
        v: "∞",
        gist: "White sacrifices a knight on f7 to drag the black king to e6. Devastating at club level.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Ncb4 Qe4 c6 a3 Na6 d4 Nac7",
        notes: {
          9: "The critical mistake at club level. Recapturing with the knight walks into everything.",
          10: "The knight sacrifice. The king must take or Black is simply worse for nothing.",
          12: "Check, hitting the pinned knight on d5 and the king together.",
          13: "Forced: the king must step up to hold d5.",
          15: "Black's best practical try — the knight heads for d5 with tempo.",
          21: "Engines say Black survives. Humans with a king on e6 usually do not.",
        },
      },

      {
        id: "it-2kn-lolli",
        name: "Two Knights: Lolli Attack",
        eco: "C57",
        v: "±",
        gist: "The safe way to punish 5...Nxd5 — no sacrifice, just a crushing centre.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 d4 Be6 O-O Be7 Nxe6 fxe6 Qh5+ g6 Qe2 Qd7 dxe5",
        notes: {
          10: "The modern preference. Rather than sacrificing on f7, White simply opens the centre while Black's king is stuck.",
          15: "Black's structure is wrecked and the e6 pawn is a permanent target.",
          16: "A check to provoke a further weakening before regrouping.",
          20: "White has a clear, risk-free advantage. Many strong players consider this a better practical try than the Fried Liver.",
        },
      },

      {
        id: "it-2kn-fritz",
        name: "Two Knights: Fritz Variation",
        eco: "C57",
        v: "∞",
        gist: "5...Nd4 gets the knight out of the firing line and offers wild complications.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nd4 c3 b5 Bf1 Nxd5 Ne4 Qh4 Ng3 Bg4 f3 e4 cxd4 Bd6",
        notes: {
          9: "The Fritz. The knight steps out from under the bishop and eyes f3.",
          11: "Gaining space and driving the bishop to a wretched square.",
          12: "Bf1 looks humiliating but is the best square — the bishop is safe and White is a pawn up.",
          19: "Black gives back material to open lines. The theory here runs deep and both kings end up in trouble.",
        },
      },

      {
        id: "it-2kn-ulvestad",
        name: "Two Knights: Ulvestad Variation",
        eco: "C57",
        v: "∞",
        gist: "5...b5 deflects the bishop before recapturing. Introduced by Olav Ulvestad in 1941 and closely related to the Fritz.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 b5 Bf1 Nd4 c3 Nxd5 Ne4 Qh4 Ng3 Bg4 f3 e4",
        notes: {
          9: "The Ulvestad. Black attacks the bishop before deciding how to recapture on d5.",
          10: "Bf1 again — the awkward-looking retreat is best, since Bb3 allows ...Nd4 with tempo.",
          11: "Transposing into Fritz territory; the two variations share most of their theory.",
          19: "Total chaos, with material and king safety both up for grabs. Not a line to improvise.",
        },
      },

      {
        id: "it-2kn-traxler",
        name: "Traxler Counterattack",
        eco: "C57",
        v: "∞",
        gist: "Black ignores f7 entirely and hits f2. Objectively dubious, practically terrifying.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Bxf7+ Ke7 Bd5 Rf8 Bxc6 bxc6 d3 Qe8 Nc3 Kd8 O-O h6",
        notes: {
          7: "The Traxler, or Wilkes-Barre. Black meets the attack on f7 with an attack on f2 and lets the tactics decide.",
          8: "The recommended answer. 5.Nxf7?! Bxf2+! leads to legendary complications where Black is often material down and winning.",
          9: "The king must go to e7 — this is fine, because the queenside pieces are ready to come out.",
          19: "White is a pawn up with the better structure, but Black has real activity. Play the Traxler only if you have memorised the sacrificial lines.",
        },
      },

      {
        id: "it-2kn-quiet",
        name: "Two Knights: Modern 4.d3",
        eco: "C55",
        v: "⩲",
        gist: "White declines the whole tactical mess and plays a Pianissimo set-up instead. The elite choice.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 c3 d6 O-O O-O Re1 a6 Bb3 Ba7 Nbd2 Ne7 Nf1 Ng6",
        notes: {
          6: "Modest, and the reason 4.Ng5 has declined at top level: White keeps a pull with no risk.",
          16: "The knight tour begins. From d2 the knight goes f1 then g3 or e3.",
          19: "Black mirrors with ...Ne7–g6. A long manoeuvring game in which understanding beats memory.",
        },
      },

      {
        id: "it-semi",
        name: "Semi-Italian (3...d6)",
        eco: "C50",
        v: "⩲",
        gist: "Black shores up e5 first and heads for a Hungarian-style set-up with ...Bg4.",
        moves: "e4 e5 Nf3 Nc6 Bc4 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 O-O O-O h3 Nxd4 Qxd4 c6",
        notes: {
          5: "Solid but slow. Black concedes the centre in return for a position with no weaknesses.",
          6: "White must take the chance to build the big centre.",
          14: "h3 first, taking the ...Bg4 pin away before Black gets it in.",
          17: "A small but stable White edge in space. Black is passive but hard to crack.",
        },
      },
    ],
    traps: [
      {
        name: "Legal's Mate",
        kind: "forced",
        pre: "e4 e5 Nf3 Nc6 Bc4 d6 Nc3",
        bad: "Bg4",
        why: "Pinning the knight looks natural, but the pin is fake: the queen behind it is worth less than the mating net in front of it. White gives up the queen with Nxe5 and finishes with three minor pieces. Sire de Legal played it in Paris around 1750 and it has been catching players ever since \u2014 the root cause is that Black has made two pawn moves and one bishop move while White has three pieces out.",
        pun: "h3 Bh5 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#",
        best: "Nf6",
        bestWhy:
          "Just develop. 4...Nf6 is fine, and if you want the pin later, play it only when Nxe5 does not come with tempo on f7.",
      },
      {
        name: "Blackburne Shilling Gambit",
        kind: "forced",
        pre: "e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5",
        bad: "Nxf7",
        why: "Grabbing e5 is playable, but only if White then keeps his head. The queen sortie hits the knight and g2 at once, and the natural fork on f7 loses to mate in four: the queen infiltrates on g2, the rook is deflected, and the knight on d4 delivers mate on f3. Blackburne is said to have won shillings from London amateurs with exactly this.",
        pun: "Qxg2 Rf1 Qxe4+ Be2 Nf3#",
        best: "Bxf7+",
        bestWhy:
          "5.Bxf7+! is the refutation of the whole gambit: the king is dragged out with check, and although Black can then take the knight on e5, the stranded king pays for it. Better still, decline at move four with 4.c3 or 4.Nxd4.",
      },
      {
        name: "Italian Gambit: taking with the knight",
        kind: "forced",
        pre: "e4 e5 Nf3 Nc6 Bc4 Bc5 d4",
        bad: "Nxd4",
        why: "Recapturing with the knight abandons e5 and leaves f7 attacked twice. White wins the pawn back with a fork on the king and rook available in several lines.",
        pun: "Nxe5 Ne6 Bxe6 fxe6 Qh5+ g6",
        best: "Bxd4",
        bestWhy: "4...Bxd4! is best — Black trades off the attacker of f7 and equalises comfortably after 5.Nxd4 Nxd4.",
      },
      {
        name: "Fried Liver invitation",
        kind: "practical",
        pre: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5",
        bad: "Nxd5",
        why: "The natural recapture is the one move theory rejects. The knight on d5 is pinned against the king by the c4 bishop, which is exactly what makes the sacrifice on f7 work. Lawrence Trent calls it a well-known bad move.",
        pun: "Nxf7 Kxf7 Qf3+ Ke6 Nc3",
        caveat:
          "Engines defend this position for Black and rate him a piece up. It is a practical weapon, not a refutation \u2014 which is why the modern preference is the quiet 6.d4 (the Lolli).",
        best: "Na5",
        bestWhy:
          "5...Na5! is the Polerio Defence and the main line: Black gives the pawn back to chase the bishop off the a2–g8 diagonal, which removes the whole sacrifice.",
      },
      {
        name: "Møller: one greedy move too many",
        kind: "practical",
        pre: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Nxc3 bxc3 Bxc3 Qb3",
        bad: "Bxa1",
        why: "There is a difference between taking a pawn and taking a rook. Once the bishop goes to a1 it is out of play for the rest of the game, and White crashes through on f7 with a winning attack. Black can defend more stubbornly than the classical line below, but he is playing without a bishop and against every piece White owns — the textbook illustration of development over material.",
        pun: "Bxf7+ Kf8 Bg5 Ne7 Ne5 Bxd4 Bg6",
        caveat:
          "Black is a rook up here and a computer would defend it. Over the board, against Bg5, Ne5 and Bg6 with the king on f8, almost nobody does.",
        best: "d5",
        bestWhy:
          "Black must stop grabbing and play 10...d5!, returning material to block the b3–f7 diagonal and complete development.",
      },
    ],
  },
  {
    id: "ruy",
    name: "Ruy López",
    aka: "The Spanish Game",
    eco: "C60–C99",
    opener: "1.e4 e5 2.Nf3 Nc6 3.Bb5",
    side: "white",
    summary:
      "The oldest and deepest of the open games. White's third move does not really threaten to win the e5 pawn — it prepares to. The bishop leans on c6, and every Black defence is an answer to the question of how long that pressure can be tolerated.",
    ideas: [
      "The threat of Bxc6 is positional, not tactical: doubling Black's c-pawns in exchange for the bishop pair.",
      "White's slow build-up — c3, d4, Nbd2–f1–g3 — reroutes the queen's knight to the kingside. Learn the manoeuvre, not the move order.",
      "Black's counterplay almost always comes from ...b5 and ...c5, gaining queenside space while the centre stays locked.",
      "The d5 square is the strategic prize. Whoever controls it usually controls the game.",
      "Every Black third move alternative — Berlin, Schliemann, Classical, Steinitz — is a different answer to the same question: how to handle the pin without ...a6.",
    ],
    structure: "Closed centre with pawns on e4/d4 against e5/d6. Black's c-pawn and White's queenside are the levers.",
    plans: {
      white:
        "Play d4 at the right moment, keep the centre tense, manoeuvre the b1-knight to g3 or f5, then attack on the kingside.",
      black: "Expand with ...b5, ...c5, ...Na5; either hit d4 with the c-pawn or blockade in a Chigorin structure.",
    },
    pitfall:
      "Believing the bishop is trapping something. 3...a6 4.Bxc6 dxc6 5.Nxe5?? loses the pawn back to 5...Qd4 forking e4 and e5.",
    reading: [
      {
        work: "The Ideas Behind the Chess Openings",
        author: "Reuben Fine",
        note: "The classic short explanation of why White plays Bb5 at all.",
      },
      {
        work: "Mastering the Chess Openings, Vol. 1",
        author: "John Watson",
        note: "Modern reassessment of the Closed Spanish and the knight tour.",
      },
      {
        work: "The Modernized Ruy Lopez",
        author: "Dariusz Swiercz",
        note: "Contemporary White repertoire covering every Black third-move alternative.",
      },
    ],
    lines: [
      {
        id: "ruy-closed",
        name: "Closed / Chigorin",
        eco: "C96–C99",
        v: "⩲",
        gist: "The main highway. Both sides castle, both complete development, and the real game begins around move eleven.",
        moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2 c5 d4 Qc7 Nbd2 cxd4 cxd4 Nc6",
        notes: {
          5: "The Morphy Defence. Black asks the bishop to declare itself before committing anything else.",
          10: "Re1 renews the threat on e5 for real: the rook backs the pawn, so Bxc6 and Nxe5 becomes genuine.",
          11: "Forced in effect. Without ...b5 White really does win a pawn.",
          14: "The quiet move that defines the opening: c3 builds the big centre and gives the bishop c2.",
          16: "Prophylaxis before expansion — h3 stops ...Bg4 before d4 arrives.",
          17: "Chigorin's idea. The knight looks offside but it removes White's best bishop or reroutes via c6.",
          20: "The moment White has prepared for since move eight.",
          25: "Black has completed the standard regrouping and the middlegame is balanced and rich.",
        },
      },

      {
        id: "ruy-breyer",
        name: "Breyer Variation",
        eco: "C95",
        v: "=",
        gist: "The knight goes all the way back to b8 to be rebuilt on d7. Bizarre-looking, and one of the soundest systems in chess.",
        moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Nb8 d4 Nbd7 Nbd2 Bb7 Bc2 Re8 Nf1 Bf8",
        notes: {
          17: "The Breyer. Gyula Breyer's idea: the knight was doing nothing on c6, so it returns to be redeployed to d7 where it supports e5 and c5.",
          19: "Now the knight reaches its best square and the bishop can come to b7 without being blocked.",
          21: "The bishop takes the long diagonal, pressing on e4.",
          25: "A model Spanish structure: every black piece has a job. Spassky, Kasparov and Kramnik all made this their main defence.",
        },
      },

      {
        id: "ruy-zaitsev",
        name: "Zaitsev Variation",
        eco: "C92",
        v: "⇄",
        gist: "Black plays ...Bb7 and ...Re8 in the other order, offering White a repetition — and a sharper game if declined.",
        moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Bb7 d4 Re8 Ng5 Rf8 Nf3 Re8 d5 Nb8",
        notes: {
          17: "The Zaitsev, Karpov's long-time weapon. The bishop takes the long diagonal at once.",
          19: "...Re8 pressures e4 and supports the coming ...Bf8.",
          20: "White can force a repetition here with Ng5 — Black must decide whether to accept a draw or deviate with 11...Rf8.",
          24: "Closing the centre. Now the game becomes a slow manoeuvring battle on both wings.",
        },
      },

      {
        id: "ruy-marshall",
        name: "Marshall Attack",
        eco: "C89",
        v: "∞",
        gist: "Black gives a whole pawn for a lasting initiative against h2. A century of analysis has not refuted it.",
        moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6 d4 Bd6 Re1 Qh4",
        notes: {
          13: "Black castles instead of ...d6, keeping the d-pawn free for a double step.",
          15: "The Marshall. Frank Marshall unveiled it against Capablanca in 1918 and lost, but the idea outlived the game.",
          16: "White accepts. 9.d4 or 9.d3 would decline, and an Anti-Marshall on move eight avoids the gambit altogether; taking the pawn is the critical test.",
          25: "The queen arrives and Black has ...Bg4, ...Rae8 and a permanent initiative for the pawn. Many elite players avoid the whole thing with 8.a4 or 8.h3.",
        },
      },

      {
        id: "ruy-antimarshall",
        name: "Anti-Marshall (8.a4)",
        eco: "C88",
        v: "⩲",
        gist: "White sidesteps the Marshall entirely by hitting b5 before Black can play ...d5.",
        moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O a4 Bb7 d3 d6 Nc3 Na5 Ba2 c5 Nd5 Nxd5 exd5",
        notes: {
          14: "a4 immediately. Black must attend to the queenside before dreaming of ...d5.",
          16: "d3 rather than c3 — a modern, flexible treatment aiming at a slow squeeze.",
          18: "Nc3 is possible precisely because c3 is not needed for d4.",
          24: "White has a small structural pull with no risk whatsoever. This is why the Marshall is rarer at elite level than its reputation suggests.",
        },
      },

      {
        id: "ruy-open",
        name: "Open Spanish",
        eco: "C80–C83",
        v: "=",
        gist: "Black grabs e4 and accepts an unbalanced structure for free piece play.",
        moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3 d5 dxe5 Be6 c3 Bc5 Nbd2 O-O Bc2 Nxf2 Rxf2 f6",
        notes: {
          9: "The Open Variation. Black takes the pawn and prepares to hold the knight on e4 with ...d5.",
          10: "The critical reply. White must open the centre before Black consolidates.",
          13: "Now the knight on e4 is a proud outpost and Black has a real share of the centre.",
          21: "The Dilworth Attack — Black gives back the piece for a raging attack. A line where knowing the theory is everything.",
        },
      },

      {
        id: "ruy-berlin",
        name: "Berlin Defence",
        eco: "C65–C67",
        v: "=",
        gist: "The Berlin Wall. Queens come off by move eight and Black's bishop pair balances a wrecked structure.",
        moves: "e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 Nc3 Ke8 h3 h5 Bf4 Be6",
        notes: {
          5: "Instead of asking the bishop, Black counterattacks e4 immediately.",
          7: "The point: e4 is only loosely defended and Re1 is not yet played.",
          11: "Black must recapture towards the centre; ...bxc6 leaves the king stuck.",
          15: "Black loses the right to castle but the queens are gone, so the king walks to e8 and helps in the endgame.",
          19: "...h5 grabs space and stops g4. Kramnik's use of this structure against Kasparov in 2000 changed elite opening theory.",
        },
      },

      {
        id: "ruy-berlin-antiberlin",
        name: "Anti-Berlin (4.d3)",
        eco: "C65",
        v: "⩲",
        gist: "White declines the endgame and keeps queens on with a slow Italian-style build-up.",
        moves: "e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Bc5 c3 O-O O-O d6 Nbd2 a6 Ba4 Ba7 h3 Ne7 Re1 Ng6 Nf1 c6",
        notes: {
          6: "The modern answer to the Berlin: keep the tension and avoid the drawish endgame.",
          12: "The familiar knight tour. This structure is nearly identical to the Italian Pianissimo.",
          17: "Black mirrors the manoeuvre with ...Ne7–g6.",
          21: "A rich middlegame with all the pieces on. This is how Carlsen and Caruana play the Berlin today.",
        },
      },

      {
        id: "ruy-exchange",
        name: "Exchange Variation",
        eco: "C68–C69",
        v: "=",
        gist: "White cashes in immediately: a healthy kingside majority and a long endgame grind.",
        moves: "e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4 exd4 Nxd4 c5 Nb3 Qxd1 Rxd1 Bd7 Bf4 O-O-O",
        notes: {
          6: "Lasker's and later Fischer's choice. White gives up the bishop pair for a structural asset.",
          7: "Recapturing towards the centre. ...bxc6 would be structurally worse.",
          8: "Not 5.Nxe5 — 5...Qd4 wins the pawn back with a good game.",
          9: "Solid and necessary. Black props up e5 and accepts a clumsy kingside.",
          13: "Gaining space and time, but conceding d5 permanently.",
          19: "The famous imbalance: White's clean 4-v-3 kingside majority makes a passer, Black's doubled c-pawn majority cannot. Black's answer is to keep pieces on and use the two bishops.",
        },
      },

      {
        id: "ruy-schliemann",
        name: "Schliemann (Jaenisch Gambit)",
        eco: "C63",
        v: "∞",
        gist: "3...f5 — a King's Gambit in reverse. Objectively suspect, wildly dangerous in practice.",
        moves: "e4 e5 Nf3 Nc6 Bb5 f5 Nc3 fxe4 Nxe4 d5 Nxe5 dxe4 Nxc6 Qg5 Qe2 Nf6 f4 Qxf4 Ne5+ c6 d4 Qh4+ g3 Qh3",
        notes: {
          5: "The Schliemann. Black hits e4 immediately and accepts serious risk for the initiative.",
          6: "The critical test. 4.d3 is the safe positional answer.",
          13: "The queen emerges with tempo and Black's pieces come alive.",
          22: "A famous forcing sequence with the black queen deep in White's camp. Modern theory judges it about balanced — but a single slip either way is fatal.",
        },
      },

      {
        id: "ruy-classical",
        name: "Classical (Cordel) Defence",
        eco: "C64",
        v: "⩲",
        gist: "3...Bc5, one of the oldest replies. Black develops actively and dares White to prove anything.",
        moves: "e4 e5 Nf3 Nc6 Bb5 Bc5 c3 Nf6 O-O O-O d4 Bb6 Re1 d6 h3 Ne7 Bd3 Ng6 Nbd2 c6 Nf1 Re8",
        notes: {
          5: "The Cordel or Classical. Before Morphy popularised 3...a6 this and the Berlin were the standard replies.",
          6: "c3 first, preparing d4 with the bishop already committed to c5.",
          11: "Retreating to keep the bishop's diagonal. Black must not allow d4–d5 with tempo.",
          20: "A comfortable Spanish structure for both. White has a nagging space edge, Black has no weaknesses.",
        },
      },

      {
        id: "ruy-steinitz",
        name: "Steinitz Defence",
        eco: "C62",
        v: "⩲",
        gist: "3...d6, solid and cramped. Steinitz's own defence, largely retired after 1918 for being too passive.",
        moves: "e4 e5 Nf3 Nc6 Bb5 d6 d4 Bd7 Nc3 Nf6 O-O Be7 Re1 exd4 Nxd4 Nxd4 Qxd4 Bxb5 Nxb5 O-O",
        notes: {
          5: "The Old Steinitz. Black defends e5 at once and accepts a passive position.",
          12: "Re1 sets up the Tarrasch Trap: if Black castles now, 8.Bxc6 Bxc6 9.dxe5 wins a pawn because of the pin down the e-file.",
          13: "So Black must release the tension first. This is the concession the whole variation is built around.",
          19: "White has more space and easier development. Playable for Black, but the modern preference is the deferred version with 3...a6 4.Ba4 d6.",
        },
      },

      {
        id: "ruy-bird",
        name: "Bird's Defence",
        eco: "C61",
        v: "⩲",
        gist: "3...Nd4 challenges the bishop immediately and gives Black a doubled d-pawn that is stronger than it looks.",
        moves: "e4 e5 Nf3 Nc6 Bb5 Nd4 Nxd4 exd4 O-O Bc5 d3 c6 Ba4 Ne7 f4 d6 Nd2 O-O Nf3 Bb6",
        notes: {
          5: "Bird's Defence. Rare, but it takes the opponent out of book immediately.",
          7: "Black gets a protected pawn on d4 that cramps White's queenside pieces.",
          13: "The knight goes to e7 rather than f6 to avoid e4–e5 tricks.",
          19: "White has the freer game and the extra central pawn's mobility; Black's d4 wedge gives real counterplay.",
        },
      },

      {
        id: "ruy-modernsteinitz",
        name: "Modern Steinitz (4...d6)",
        eco: "C71–C76",
        v: "=",
        gist: "The deferred version: because ...a6 is in, Black meets d4 with ...b5 and the Noah's Ark motif is available.",
        moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 c3 Bd7 d4 Nf6 O-O Be7 Re1 O-O Nbd2 Re8 Nf1 Bf8 Ng3 g6",
        notes: {
          7: "The Modern or Neo-Steinitz. Far freer than the old version because ...b5 is always available.",
          8: "c3 rather than d4 immediately — White has learned to prepare, since the direct 5.d4 runs into Noah's Ark ideas.",
          16: "The standard Spanish rerouting once more.",
          21: "Black builds the ...Bg7 set-up behind the pawn chain. A tough, flexible structure.",
        },
      },
    ],
    traps: [
      {
        name: "Noah's Ark Trap",
        kind: "forced",
        pre: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4",
        bad: "Qxd4",
        why: "Recapturing on d4 looks like it just regains the pawn, but the queen is exposed to ...c5 with tempo and the bishop on b3 has nowhere to sail — ...c5 and ...c4 build a pawn cage around it. Capablanca won this way against Steiner in 1929; Alekhine had actually recommended the losing move in a tournament book.",
        pun: "c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4",
        best: "c3",
        bestWhy:
          "White should play 5.c3 or 5.O-O rather than the immediate 5.d4, keeping the bishop's retreat available before opening the position.",
      },
      {
        name: "Tarrasch Trap (Steinitz Defence)",
        kind: "forced",
        pre: "e4 e5 Nf3 Nc6 Bb5 d6 d4 Bd7 Nc3 Nf6 O-O Be7 Re1",
        bad: "O-O",
        why: "Castling here loses a pawn to a standard e-file motif: the e5 pawn is defended by pieces that turn out to be overloaded once the bishop on b5 removes the knight. Tarrasch demonstrated it repeatedly around 1900 and it remains the reason the Old Steinitz has a bad reputation.",
        pun: "Bxc6 Bxc6 dxe5 dxe5 Qxd8 Raxd8 Nxe5",
        best: "exd4",
        bestWhy: "Black must release the central tension with 7...exd4 first, and only then complete development.",
      },
      {
        name: "The Exchange pawn-grab",
        kind: "forced",
        pre: "e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6",
        bad: "Nxe5",
        why: "The e5 pawn is only apparently free. Black regains it immediately with a central queen fork hitting the knight on e5 and the pawn on e4, and White has simply given up the bishop pair for nothing.",
        pun: "Qd4 Nf3 Qxe4+",
        best: "O-O",
        bestWhy:
          "5.O-O is the move. White banks the structural advantage of the doubled c-pawns and plays for the long-term endgame.",
      },
    ],
  },
  {
    id: "sicilian",
    name: "Sicilian Defence",
    aka: "The Great Fighting Defence",
    eco: "B20–B99",
    opener: "1.e4 c5",
    side: "black",
    summary:
      "Black declines symmetry from move one. The c-pawn is traded for White's d-pawn, giving Black a central pawn majority and a half-open c-file in exchange for less space and slower development. It is the most-played and most-analysed defence in chess, and it branches at move two.",
    ideas: [
      "The structural bargain: Black swaps a wing pawn for a centre pawn. The half-open c-file is Black's main artery for counterplay.",
      "In the Open Sicilian White usually attacks on the kingside and Black on the queenside. When kings castle on opposite wings, count tempi and not pawns.",
      "The d5 square is the perpetual battleground. Black spends the whole game trying to play ...d5 in one go; White spends it preventing that.",
      "Black's queenside expansion runs ...a6, ...b5, ...b4 to dislodge the c3 knight — the defender of both e4 and d5. Remove it and ...d5 arrives.",
      "White's standard attacking scheme is Be3, f3, Qd2, O-O-O and g4–g5. Recognise it and Black's defensive job becomes concrete rather than vague.",
      "Because it is so heavily analysed, most White players avoid the Open Sicilian entirely. Expect the Alapin, Rossolimo and Grand Prix far more often than the Najdorf.",
    ],
    structure:
      "Black pawns on d6/e6 or d6/e5 against White's e4; half-open c-file for Black, half-open d-file for White.",
    plans: {
      white:
        "Open Sicilian: f3, Be3, Qd2, O-O-O and a pawn storm with g4–g5. Or sidestep with c3, Bb5 or the Closed set-up.",
      black:
        "Pressure the c-file with ...Rc8, hit the c3 knight with ...b5–b4, and break with ...d5 the moment it is playable.",
    },
    pitfall:
      "Playing the Sicilian as a system rather than a set of concrete lines. In sharp variations one move-order slip loses on the spot — and the most common practical error is grabbing a pawn while three pieces are still at home.",
    reading: [
      {
        work: "Mastering the Chess Openings, Vol. 2",
        author: "John Watson",
        note: "The best explanatory chapters on the Sicilian's pawn skeletons.",
      },
      {
        work: "Experts vs. the Sicilian",
        author: "Dearing, Aagaard et al.",
        note: "Anti-Sicilian coverage from the White side, variation by variation.",
      },
      {
        work: "The Sveshnikov Reloaded",
        author: "Dorian Rogozenco",
        note: "Model treatment of the Sveshnikov's voluntary weaknesses.",
      },
      {
        work: "Winning with the Najdorf",
        author: "Daniel King",
        note: "Plan-based rather than variation-based introduction to the main line.",
      },
    ],
    lines: [
      /* ---------- Najdorf ---------- */
      {
        id: "sic-naj-english",
        name: "Najdorf: English Attack",
        eco: "B90",
        v: "⇄",
        gist: "The modern main line. White sets up Be3, f3, Qd2, O-O-O and storms with g4; Black races with ...b5.",
        moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O O-O-O Nbd7 g4 b5 g5 b4",
        notes: {
          5: "Black must challenge the centre or be squeezed. This trade is the Open Sicilian's defining moment.",
          7: "Hitting e4 and forcing White to commit the queen's knight.",
          9: "The Najdorf move. It looks like a beginner's pawn push; it stops Bb5+ and Nb5 forever and prepares ...b5.",
          10: "The English Attack set-up, named for Nunn, Short and Chandler who developed it in the 1980s.",
          11: "Grabbing the centre and kicking the knight, at the cost of the d5 square. This is the Najdorf's permanent bargain.",
          13: "Covering d5 with the bishop, the square Black just weakened.",
          14: "f3 props up e4 and prepares g4 — the whole attacking plan in one modest move.",
          18: "Castling into the coming storm. Now it is a pure race.",
          20: "The storm begins.",
          23: "...b4 hits the knight that guards d5 and e4. If it is driven away, ...d5 follows and Black is fine.",
        },
      },

      {
        id: "sic-naj-poisoned",
        name: "Najdorf: Poisoned Pawn",
        eco: "B97",
        v: "∞",
        gist: "Black snatches b2 with the queen while three pieces sleep. Fischer's speciality and still theoretically sound.",
        moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Qb6 Qd2 Qxb2 Rb1 Qa3 e5 dxe5 fxe5 Nfd7 Ne4",
        notes: {
          10: "The old main line. The pin on f6 is White's most direct way to fight for d5.",
          12: "f4 prepares e5 and gives the queen access to f3.",
          13: "The Poisoned Pawn. Black attacks b2 and d4 at once — and rejects every principle of development.",
          15: "Taking it. Fischer played this repeatedly, including in the 1972 World Championship match.",
          17: "The queen must find a safe square; a3 is the only one.",
          18: "White opens the centre against the uncastled king. This is the compensation.",
          22: "Extremely forcing from here. Both sides are following analysis twenty-five moves deep; the modern verdict is a draw with perfect play.",
        },
      },

      {
        id: "sic-naj-6bg5be7",
        name: "Najdorf: 6.Bg5 Be7 Main Line",
        eco: "B94–B96",
        v: "⇄",
        gist: "The classical treatment: Black declines the poisoned pawn, develops, and White launches g4–g5 and f5.",
        moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Be7 Qf3 Qc7 O-O-O Nbd7 g4 b5 Bxf6 Nxf6 g5 Nd7 f5",
        notes: {
          13: "Solid and sensible. Black completes development instead of raiding b2.",
          14: "Qf3 supports e4 and prepares to castle long — this queen often swings to g3 or h3 later.",
          18: "The bayonet. White has no intention of a quiet game.",
          20: "Removing the defender of d5 before pushing the g-pawn.",
          24: "f5 attacks the base of Black's e6/d6 chain. Meanwhile Black plays ...Bb7, ...b4 and ...Nc5. Sharp, mutual, and decided by preparation.",
        },
      },

      {
        id: "sic-naj-sozin",
        name: "Najdorf: Fischer–Sozin (6.Bc4)",
        eco: "B87",
        v: "⇄",
        gist: "The bishop takes aim at f7 and e6. Fischer's favourite way to meet the Najdorf as White.",
        moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 Bb3 b5 O-O Be7 Qf3 Qc7 Qg3 O-O Bh6 Ne8",
        notes: {
          10: "Bc4 immediately. The bishop eyes the a2–g8 diagonal, which is exactly where Black is weakest.",
          11: "Necessary. Black must blunt the diagonal before doing anything else.",
          12: "Retreating in advance, so that ...b5 never comes with tempo.",
          16: "Qf3 and Qg3 is the standard regrouping, adding a piece to the kingside attack.",
          20: "Bh6 provokes a weakening or wins the dark-squared bishop. Black must defend precisely.",
          21: "...Ne8 is the awkward but correct defence, holding g7.",
        },
      },

      {
        id: "sic-naj-opocensky",
        name: "Najdorf: Opočenský (6.Be2)",
        eco: "B92",
        v: "⩲",
        gist: "The quiet, positional Najdorf. White forgoes the attack and plays against the d5 hole for the next forty moves.",
        moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O O-O Be3 Be6 Qd2 Nbd7 a4 Rc8",
        notes: {
          10: "Modest development. Karpov's preferred handling — no risk, permanent small pressure.",
          11: "Black takes the centre and the d5 hole appears, as always in this structure.",
          18: "Qd2 rather than f3 and g4; White will double on the d-file and manoeuvre Na5 or Nd5.",
          20: "a4 stops ...b5 and takes away Black's main source of counterplay. This single move is the essence of the whole variation.",
        },
      },

      {
        id: "sic-naj-adams",
        name: "Najdorf: Adams Attack (6.h3)",
        eco: "B90",
        v: "⩲",
        gist: "A modern computer-influenced try: h3 first, then g4 in one go without spending a move on f3.",
        moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 h3 e5 Nde2 Be7 g4 b5 Ng3 Bb7 Bg2 Nbd7 O-O Rc8",
        notes: {
          10: "h3 supports g4 without weakening the a7–g1 diagonal the way f3 does.",
          12: "Nde2 rather than Nb3 — the knight heads for g3 to join the kingside play.",
          14: "The point: g4 arrives having cost only one preparatory move.",
          21: "White has a space edge and a natural attack; Black has the usual queenside play. A popular elite choice since roughly 2018.",
        },
      },

      /* ---------- Dragon ---------- */
      {
        id: "sic-dragon-yugo",
        name: "Dragon: Yugoslav Attack (9.Bc4)",
        eco: "B77–B79",
        v: "⇄",
        gist: "The sharpest race in chess, summarised as: castle queenside, push the h-pawn, pry open the h-file, mate.",
        moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5 h4 h5",
        notes: {
          9: "The Dragon fianchetto. The bishop on g7 is the strongest piece on the board and the reason Black survives.",
          12: "f3 is essential — it stops ...Ng4 hitting the bishop and supports the coming g4/h4.",
          16: "Bc4 is the Yugoslav refinement: it stops ...d5 and stares at f7.",
          19: "The Dragon rook lift. Often ...Rxc3 is a positional exchange sacrifice that shatters White's king cover.",
          22: "The h-pawn starts running.",
          23: "...h5 is the standard brake. It costs a tempo but stops h5 and keeps the h-file shut for now.",
        },
      },

      {
        id: "sic-dragon-soltis",
        name: "Dragon: Yugoslav 9.O-O-O d5",
        eco: "B76",
        v: "=",
        gist: "Black gets the central break in immediately. The critical test of White's whole set-up.",
        moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 O-O-O d5 exd5 Nxd5 Nxc6 bxc6 Bd4 e5",
        notes: {
          16: "Castling long without Bc4 — so Black gets the freeing break at once.",
          17: "The move the whole Dragon is played for. Timing is everything: one move earlier or later and it fails.",
          19: "Now White must not allow ...Nxe3 and ...Qxd2 with a comfortable game.",
          22: "Bd4 offers the trade of Black's proudest piece. This is the critical positional moment.",
          23: "...e5 kicks the bishop and keeps the g7 bishop alive. Theory considers the resulting positions balanced.",
        },
      },

      {
        id: "sic-dragon-classical",
        name: "Dragon: Classical (6.Be2)",
        eco: "B70–B74",
        v: "=",
        gist: "White declines the storm and plays a normal game. Much less theory, and Black's Dragon bishop is less useful without a target.",
        moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be2 Bg7 O-O O-O Be3 Nc6 Nb3 Be6 f4 Qc8 Kh1 Rd8",
        notes: {
          10: "Be2 and short castling. White plays for a small edge instead of a knockout.",
          16: "Nb3 prepares f4–f5 and takes the knight out of the way of the g7 bishop.",
          19: "...Qc8 connects the rooks and supports ...Bh3 ideas.",
          20: "Kh1 is standard prophylaxis, stepping off the a7–g1 diagonal before playing f5 or g4.",
        },
      },

      {
        id: "sic-accel-maroczy",
        name: "Accelerated Dragon: Maróczy Bind",
        eco: "B36–B39",
        v: "⩲",
        gist: "Black saves a tempo by omitting ...d6; White answers with the c4/e4 bind and a long positional squeeze.",
        moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 c4 Bg7 Be3 Nf6 Nc3 O-O Be2 d6 O-O Bd7 Qd2 Nxd4 Bxd4 Bc6 f3 a5",
        notes: {
          7: "The accelerated fianchetto. By skipping ...d6 Black hopes for ...d5 in one move.",
          8: "The Maróczy Bind. Pawns on c4 and e4 take d5 and b5 away permanently — this is the price of the acceleration.",
          19: "Trading a pair of knights to relieve the cramp. In bind positions the defender wants exchanges and the attacker avoids them.",
          21: "The bishop reaches its ideal diagonal, pressing on e4.",
          23: "...a5 stops b4 and secures c5 for a knight. Black is solid but must be patient.",
        },
      },

      {
        id: "sic-accel-classical",
        name: "Accelerated Dragon: 5.Nc3",
        eco: "B35",
        v: "=",
        gist: "White declines the bind and plays a normal Dragon set-up — but Black's extra tempo tells.",
        moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nc3 Bg7 Be3 Nf6 Bc4 O-O Bb3 d6 f3 Bd7 Qd2 Rc8 O-O-O Ne5",
        notes: {
          8: "Allowing the Dragon structure. Now Black has not committed the d-pawn, which matters.",
          13: "Black castles first, because the immediate ...Ng4 is answered by Bb5+.",
          21: "A Yugoslav Attack where Black has effectively gained a tempo over the normal Dragon — one reason many White players prefer 5.c4.",
        },
      },

      /* ---------- Classical / Rauzer ---------- */
      {
        id: "sic-rauzer",
        name: "Richter–Rauzer",
        eco: "B60–B69",
        v: "⇄",
        gist: "White pins the f6 knight and castles long. The main line against the Classical Sicilian for eighty years.",
        moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bg5 e6 Qd2 a6 O-O-O Bd7 f4 Be7 Nf3 b5 Bxf6 gxf6 f5 Qb6",
        notes: {
          9: "The Classical Sicilian: Black develops naturally and keeps every structure available.",
          10: "The Rauzer. White prevents the Dragon set-up by pinning the knight before Black can play ...g6.",
          13: "...a6 prepares ...b5 and gives the queen the c7 square.",
          18: "Retreating the knight to keep the f-pawn free — a standard Rauzer regrouping.",
          20: "Trading on f6 wrecks Black's structure but hands over the g-file and the two bishops.",
          22: "f5 pressures e6. Both sides are attacking; Black's doubled f-pawns actually reinforce the centre.",
        },
      },

      {
        id: "sic-sozin-velimirovic",
        name: "Sozin / Velimirović Attack",
        eco: "B87–B89",
        v: "⇄",
        gist: "Bc4, Qe2, O-O-O and a piece storm at e6 and f7. One of the most violent attacking systems in the Sicilian.",
        moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bc4 e6 Be3 Be7 Qe2 O-O O-O-O a6 Bb3 Qc7 g4 Nd7",
        notes: {
          10: "The Sozin. The bishop points at the weakest square in Black's camp.",
          14: "Qe2 and O-O-O is Velimirović's addition — the queen supports the g4 push and the rook comes to d1 or g1.",
          18: "Retreating the bishop before ...b5 arrives with tempo.",
          20: "The storm. White is attacking with every piece; Black must generate queenside play immediately or be mated.",
        },
      },

      {
        id: "sic-boleslavsky",
        name: "Boleslavsky Variation",
        eco: "B58",
        v: "=",
        gist: "Black plays ...e5 and accepts the d5 hole in return for space and a free game — the idea that made the whole Najdorf structure respectable.",
        moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Be2 e5 Nb3 Be7 O-O O-O Be3 Be6 f3 a5 a4 Nb4",
        notes: {
          11: "Boleslavsky's revolutionary idea from the 1940s: the d5 hole is worth less than the space and activity Black gets.",
          19: "...a5 is the key follow-up, gaining queenside space and heading for b4.",
          20: "a4 stops the pawn but concedes b4 permanently.",
          21: "The knight occupies the hole White just created. A model illustration of how holes work both ways.",
        },
      },

      /* ---------- Scheveningen ---------- */
      {
        id: "sic-keres",
        name: "Scheveningen: Keres Attack",
        eco: "B81",
        v: "⇄",
        gist: "g4 on move six, before castling or developing. The reason most players now reach the Scheveningen via the Najdorf move order.",
        moves: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 d6 g4 h6 h4 Nc6 Rg1 d5 Bb5 Bd7 exd5 Nxd5 Nxd5 exd5",
        notes: {
          9: "The Scheveningen 'small centre' with pawns on d6 and e6. Flexible and resilient.",
          10: "The Keres Attack. White attacks before developing at all — the most testing line in the whole variation.",
          11: "Stopping g5. The alternative 6...h5 is also played.",
          14: "Rg1 supports the g-pawn's advance; White may never castle.",
          15: "Black strikes in the centre, the standard answer to a wing attack.",
          21: "An open position where both kings are loose. Sharp and roughly balanced.",
        },
      },

      {
        id: "sic-scheveningen-classical",
        name: "Scheveningen: Classical (6.Be2)",
        eco: "B84–B85",
        v: "⩲",
        gist: "The model 'small centre' game: White expands with f4 and Black waits for ...d5 or ...b5.",
        moves: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 d6 Be2 Be7 O-O O-O f4 Nc6 Be3 Bd7 Nb3 a6 a4 Qc7",
        notes: {
          10: "Quiet development. This is the Scheveningen most players actually face.",
          14: "f4 gains space and prepares e5 or f5.",
          18: "Nb3 unblocks the d-file and prepares a4 and Bf3.",
          20: "a4 again — the standard cure for ...b5. Black's counterplay must now come through ...Rfc8 and ...Na5 or the ...d5 break.",
        },
      },

      /* ---------- Sveshnikov family ---------- */
      {
        id: "sic-sveshnikov",
        name: "Sveshnikov Main Line",
        eco: "B33",
        v: "⇄",
        gist: "Black voluntarily takes a hole on d5 and a doubled f-pawn, and gets ferocious piece activity in return.",
        moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Bxf6 gxf6 Nd5 f5 Bd3 Be6 Qh5 Bg7",
        notes: {
          9: "Once considered simply bad — it hangs d5 and d6. Sveshnikov and the Chelyabinsk analysts proved the activity is worth it.",
          10: "The knight jumps to b5 hitting d6, the immediate justification for White's play.",
          13: "Kicking the knight to the edge. On a3 it is offside for several moves — Black's compensation begins here.",
          15: "...b5 gains the queenside space that defines Black's counterplay.",
          17: "Doubling Black's pawns, but opening the g-file and reinforcing e5.",
          19: "The thematic break. Black plays for ...f4, ...Bg7 and pressure down the g-file. Carlsen used this in the 2018 World Championship match.",
        },
      },

      {
        id: "sic-sveshnikov-novosibirsk",
        name: "Sveshnikov: 9.Bxf6 gxf6 10.Nd5 f5 11.c3",
        eco: "B33",
        v: "=",
        gist: "White plays the modest c3 to secure d5 and prepare Nc2. The main positional test.",
        moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Bxf6 gxf6 Nd5 f5 c3 Bg7 exf5 Bxf5",
        notes: {
          20: "c3 prepares Nc2–e3 and gives the knight on a3 a route back into the game. Slow, solid, and the reason the Sveshnikov requires precision.",
          22: "Trading on f5 to fix Black's structure before Black can play ...f4.",
          23: "Black recaptures with the bishop and retains the pair, with play against d5 and down the g-file.",
        },
      },

      {
        id: "sic-kalashnikov",
        name: "Kalashnikov Variation",
        eco: "B32",
        v: "=",
        gist: "The Sveshnikov's cousin: ...e5 one move earlier, without committing the king's knight.",
        moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e5 Nb5 d6 N1c3 a6 Na3 b5 Nd5 Nge7 c4 Nd4 cxb5 Nxb5",
        notes: {
          7: "...e5 immediately. Black gains time on the knight but concedes d5 without having developed the king's knight yet.",
          10: "N1c3 — the queen's knight must go around because b5 is occupied.",
          13: "The familiar queenside expansion, hitting the knight and gaining space.",
          17: "...Nd4 is the key resource, planting a knight in the middle of the board to offset the d5 outpost.",
        },
      },

      /* ---------- Taimanov / Kan ---------- */
      {
        id: "sic-taimanov",
        name: "Taimanov Variation",
        eco: "B44–B49",
        v: "=",
        gist: "Flexible development with ...Nc6 and ...Qc7, delaying every pawn commitment. Black keeps ...d5 and ...d6 both available.",
        moves: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be3 a6 Qd2 Nf6 O-O-O Bb4 f3 Ne5 Nb3 b5",
        notes: {
          7: "The Taimanov. Black develops the knight before deciding on the pawn structure.",
          9: "...Qc7 eyes the c-file and e5, and keeps the d-pawn's options open.",
          15: "...Bb4 pins the knight that guards d5 and e4 — the standard Taimanov idea.",
          17: "...Ne5 heads for c4 to hit the queen and the bishop.",
          19: "Mutual attacks on opposite wings, with Black a shade faster than in the classical lines.",
        },
      },

      {
        id: "sic-kan",
        name: "Kan (Paulsen) Variation",
        eco: "B41–B43",
        v: "⩲",
        gist: "...a6 first and everything else later. The most flexible Sicilian of all, and the lowest-theory of the main Open lines.",
        moves: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Nf6 O-O Qc7 Qe2 d6 c4 g6 Nc3 Bg7 Rd1 O-O",
        notes: {
          7: "The Kan. Black stops Bb5 and Nb5 and waits to see what White commits to.",
          8: "Bd3 rather than Nc3, keeping the c-pawn free for the bind.",
          14: "The Maróczy-style bind. White takes d5 and b5 away and plays for a positional squeeze.",
          18: "White has more space; Black has a solid, flexible position with ...Nbd7, ...Rb8 and ...b5 to come.",
        },
      },

      {
        id: "sic-fourknights",
        name: "Sicilian Four Knights",
        eco: "B45",
        v: "=",
        gist: "Both sides develop all four knights, then White's Ndb5 forces the issue immediately.",
        moves: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Ndb5 Bb4 a3 Bxc3+ Nxc3 d5 exd5 exd5 Bd3 O-O O-O d4",
        notes: {
          10: "Ndb5 hits d6 and threatens Nd6+. Black must answer immediately.",
          11: "...Bb4 defends d6 by pinning the knight that would support it.",
          15: "Black gets the freeing break in one move — the whole point of this variation.",
          21: "...d4 gains space and kicks the knight. Black has an isolated d-pawn but full activity; theory calls it equal.",
        },
      },

      /* ---------- Anti-Sicilians ---------- */
      {
        id: "sic-alapin-nf6",
        name: "Alapin: 2...Nf6",
        eco: "B22",
        v: "=",
        gist: "White sidesteps the whole Open Sicilian and builds a classical centre. Low theory, real chances.",
        moves: "e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4 Nb6 Bb5 dxe5 Nxe5 Bd7 Nxd7 Qxd7 Nc3 e6",
        notes: {
          2: "Preparing d4 so that after ...cxd4 White recaptures with the c-pawn and keeps two centre pawns.",
          3: "The critical reply, attacking e4 at once.",
          4: "Gaining a tempo — but the knight is comfortable on d5 for now.",
          12: "Bc4 hits the knight and eyes f7.",
          14: "Bb5 pins the knight against the king, preparing to undermine e5's defenders.",
          21: "Balanced, but White has a clear plan and Black has to know a little theory too.",
        },
      },

      {
        id: "sic-alapin-d5",
        name: "Alapin: 2...d5",
        eco: "B22",
        v: "=",
        gist: "The simplest antidote: hit the centre at once and accept a Scandinavian-style position a tempo up on the usual version.",
        moves: "e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 Bg4 Be2 e6 h3 Bh5 O-O Nc6 Be3 cxd4 cxd4 Be7 Nc3 Qd6",
        notes: {
          3: "Striking immediately. Because White has played c3 rather than Nc3, the queen cannot be chased with tempo.",
          5: "Note the difference from the Scandinavian proper: no Nc3 is available, so Black keeps the queen centralised for free.",
          9: "Pinning the knight to increase the pressure on d4 — Black's main target for the rest of the game.",
          21: "An isolated queen's pawn position where Black is comfortably equal and White must play energetically.",
        },
      },

      {
        id: "sic-rossolimo-g6",
        name: "Rossolimo: 3...g6",
        eco: "B31",
        v: "⩲",
        gist: "White trades on c6 and plays against the doubled pawns; Black gets the bishop pair and a solid dark-square grip.",
        moves: "e4 c5 Nf3 Nc6 Bb5 g6 Bxc6 dxc6 d3 Bg7 h3 Nf6 Nc3 O-O Be3 b6 Qd2 e5 O-O Qe7",
        notes: {
          4: "The Rossolimo. Extremely popular at elite level precisely because it avoids the Open Sicilian's theory.",
          6: "Taking immediately, before Black can play ...Bg7 and recapture comfortably.",
          7: "Recapturing towards the centre. ...bxc6 is possible but concedes more.",
          8: "d3 rather than d4 — White keeps the position closed, where Black's bishop pair matters least.",
          10: "h3 stops ...Bg4 and prepares Be3 without allowing ...Ng4.",
          19: "White has a small, durable edge; Black has the two bishops and will look to open the position with ...f5.",
        },
      },

      {
        id: "sic-rossolimo-e6",
        name: "Rossolimo: 3...e6",
        eco: "B30",
        v: "=",
        gist: "Black prepares ...Nge7 to recapture on c6 with a piece and keep a clean structure.",
        moves: "e4 c5 Nf3 Nc6 Bb5 e6 O-O Nge7 Re1 a6 Bf1 d5 exd5 Nxd5 d4 cxd4 Nxd4 Nxd4 Qxd4 Nf6",
        notes: {
          5: "...e6 keeps the structure flexible and prepares ...Nge7.",
          7: "The point: after Bxc6 Black recaptures with the knight and has no doubled pawns.",
          10: "Bf1 retreats rather than trading, a modern idea borrowed from the Spanish.",
          11: "...d5 in one move — Black has fully equalised.",
          19: "Symmetrical and balanced. This is why 3...e6 is the choice of the well-prepared.",
        },
      },

      {
        id: "sic-moscow",
        name: "Moscow Variation (3.Bb5+)",
        eco: "B51–B52",
        v: "⩲",
        gist: "The 2...d6 equivalent of the Rossolimo. White trades off a piece and plays a low-risk positional game.",
        moves: "e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7 c4 Nf6 Nc3 Nc6 d4 cxd4 Nxd4 g6 f3 Bg7 Be3 O-O",
        notes: {
          4: "The Moscow. Black's cleanest answer is ...Bd7; ...Nd7 and ...Nc6 are also playable.",
          7: "Recapturing with the queen keeps the structure intact.",
          8: "The Maróczy Bind again. This is White's main way to fight for an advantage here.",
          19: "A bind position where White has space and Black has a solid, if passive, game. Patience decides it.",
        },
      },

      {
        id: "sic-grandprix",
        name: "Grand Prix Attack",
        eco: "B23",
        v: "=",
        gist: "f4 and a direct kingside attack. Immensely popular at club level and genuinely dangerous if Black is careless.",
        moves: "e4 c5 Nc3 Nc6 f4 g6 Nf3 Bg7 Bb5 Nd4 O-O a6 Bd3 d6 Nxd4 cxd4 Ne2 e5 c3 Ne7",
        notes: {
          4: "The Grand Prix. White plans Bc4 or Bb5, O-O, and then f5 or a queen swing to the kingside.",
          5: "The main defence — Black fianchettoes to blunt the attack along the long diagonal.",
          8: "Bb5 is the modern preference over Bc4, since it removes a defender before f5 arrives.",
          9: "...Nd4 is the standard equaliser, hitting b5 and centralising.",
          19: "Black has met the attack head-on and stands fine. The Grand Prix is much less feared than it was in the 1980s.",
        },
      },

      {
        id: "sic-closed",
        name: "Closed Sicilian",
        eco: "B25–B26",
        v: "=",
        gist: "White fianchettoes and plays a slow kingside build-up. Spassky's weapon: almost no theory, all understanding.",
        moves: "e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 f4 e6 Nf3 Nge7 O-O O-O Be3 Nd4 Qd2 Rb8",
        notes: {
          4: "The Closed. White declines d4 entirely and treats it like a reversed King's Indian.",
          10: "f4 and later f5 or g4 is the plan; the g2 bishop supports the centre.",
          13: "...Nge7 rather than ...Nf6, keeping the long diagonal open and preparing ...Nd4.",
          17: "...Nd4 is Black's standard outpost, blocking the file and daring White to trade.",
          19: "...Rb8 begins the queenside expansion with ...b5. Both sides attack on their own wing; understanding beats memory.",
        },
      },

      {
        id: "sic-smithmorra",
        name: "Smith–Morra Gambit Accepted",
        eco: "B21",
        v: "∞",
        gist: "A pawn for two open files and a huge lead in development. Dangerous below master level, respectable above it.",
        moves: "e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7 Rd1 e5 Be3 O-O",
        notes: {
          2: "The gambit. White offers a pawn to open the c- and d-files.",
          5: "Accepting is critical. Declining with 3...Nf6 or 3...d3 is a legitimate way to duck the whole thing.",
          10: "Bc4 and Qe2 with rooks to c1 and d1 is the standard set-up — memorise the scheme, not the moves.",
          17: "...e5 blunts the pressure on the d-file and secures d4 for a piece.",
          19: "White has real compensation but no more than that. Black's job is to trade pieces and reach an endgame a pawn up.",
        },
      },

      {
        id: "sic-morra-declined",
        name: "Smith–Morra Declined (3...Nf6)",
        eco: "B21",
        v: "=",
        gist: "Refusing the pawn transposes to a favourable Alapin structure where White's c3 is already committed.",
        moves: "e4 c5 d4 cxd4 c3 Nf6 e5 Nd5 cxd4 d6 Nf3 Nc6 Bc4 Nb6 Bb5 dxe5 Nxe5 Bd7 Nxd7 Qxd7",
        notes: {
          5: "Declining. Black transposes into an Alapin where White has spent a move on d4 and cannot avoid the trade.",
          7: "The knight is comfortable on d5 and White has no gambit compensation.",
          19: "A completely sound position for Black — this is why well-prepared opponents rarely take the pawn.",
        },
      },
    ],
    traps: [
      {
        name: "O'Kelly: the automatic 3.d4",
        kind: "positional",
        pre: "e4 c5 Nf3 a6",
        bad: "d4",
        why: "Not a blunder \u2014 an inaccuracy, and a good illustration of why move order matters. The whole point of 2...a6 is that it takes b5 away from the knight, so after the usual trade Black plays ...e5 with tempo and White's knight has no good square. Against 2...a6 the Open Sicilian is simply less attractive than usual.",
        pun: "cxd4 Nxd4 e5 Nb3 Nf6 Nc3 Bb4",
        best: "c3",
        bestWhy:
          "3.c3 or 3.Bc4 is the point. Transpose to an Alapin, where ...a6 is a wasted move rather than a useful one.",
      },
      {
        name: "Magnus Smith Trap",
        kind: "forced",
        pre: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bc4 g6 Nxc6 bxc6 e5",
        bad: "dxe5",
        why: "The whole sequence starts with 6...g6, which is the wrong reaction to a bishop on c4: it does nothing about the a2\u2013g8 diagonal. Once the c6 knight is exchanged and the e-pawn advances, recapturing opens the diagonal with the king still on e8, and the bishop check wins the queen outright. Named after the Canadian champion who demonstrated it around 1900.",
        pun: "Bxf7+ Kxf7 Qxd8",
        best: "Nd7",
        bestWhy:
          "8...Nd7 is forced, and after 9.exd6 exd6 10.O-O White is simply better. The real fix is earlier: play 6...e6 to blunt the diagonal before fianchettoing.",
      },
      {
        name: "Najdorf: the truly poisoned pawn",
        kind: "forced",
        pre: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Qb6 a3",
        bad: "Qxb2",
        why: "Against 8.Qd2 the b2 pawn really is edible. Against 8.a3 it is not: the modest rook's pawn means the knight can swing to a4 and the black queen has no square to run to. The lesson is that the same capture is brilliant or losing depending on one quiet preparatory move.",
        pun: "Na4 Qxa1 Qxa1",
        best: "Be7",
        bestWhy:
          "Against 8.a3 Black should simply develop. The pawn is not going anywhere and the queen belongs back on c7.",
      },
      {
        name: "Siberian Trap",
        kind: "forced",
        pre: "e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4",
        bad: "h3",
        why: "The natural kick loses the queen outright. Black's knight lands on d4 with a discovered attack on the queen and a mate threat on h2 at the same time — the queen and the mate cannot both be answered. Declining the knight does not help either \u2014 White simply loses a piece instead. It has caught players in tournament practice at least three times.",
        pun: "Nd4 Nxd4 Qh2#",
        best: "Nb5",
        bestWhy: "9.Nb5! is the recommended move, hitting the queen and gaining the tempo White needs to defend h2.",
        side: "white",
      },
      {
        name: "Dragon: the premature ...Ng4",
        kind: "forced",
        pre: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3",
        bad: "Ng4",
        why: "Hitting the bishop looks like it wins the pair, but the knight on c6 is not yet developed, so the b5 square is available with check. White wins a piece because the knight on g4 has no defender and the king must respond first.",
        pun: "Bb5+ Bd7 Qxg4",
        best: "Bg7",
        bestWhy: "6...Bg7 first. In the Dragon, ...Ng4 only works once ...Nc6 has taken the b5 square away.",
      },
      {
        name: "Alapin: recapturing before trading",
        kind: "forced",
        pre: "e4 c5 c3 d5 exd5 Qxd5 d4 Nc6 Nf3 Bg4 Be2 cxd4 cxd4 Nxd4 Nxd4",
        bad: "Qxd4",
        why: "Black wins the pawn correctly but takes the pieces back in the wrong order. With a bishop still sitting on g4 unprotected, recapturing on d4 hands White a free tempo to snap it off. Always resolve the loose piece first — this is the most common way club players lose material in an equal position.",
        pun: "Bxg4",
        best: "Bxe2",
        bestWhy:
          "8...Bxe2! first. After 9.Qxe2 Qxd4 the position is completely equal — the same pawn, without giving away a bishop.",
      },
      {
        name: "The fork trick that isn't",
        kind: "forced",
        pre: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3",
        bad: "Nxe4",
        why: "In the Italian and the Four Knights, grabbing on e4 works because ...d5 forks back. Here it fails: after the knights come off, ...d5 is answered by taking on c6, and the pawn that recaptures blocks the fork. Black ends up a clean piece down. The lesson is that a tactical pattern is only valid in the exact structure that supports it.",
        pun: "Nxe4 d5 Nxc6 bxc6 Ng3",
        best: "e5",
        bestWhy:
          "Any normal move keeps the balance \u2014 5...e5 is the Sveshnikov, 5...d6 the Classical, 5...e6 the Four Knights. There is simply no need for a tactic here.",
      },
    ],
  },
  {
    id: "vienna",
    name: "Vienna Game",
    aka: "Vienna Gambit",
    eco: "C25\u2013C29",
    opener: "1.e4 e5 2.Nc3",
    side: "white",
    summary:
      "A quiet-looking developing move that keeps every option open. The knight supports e4 without blocking anything, and White decides only on move three whether this becomes a delayed King's Gambit (3.f4), a sharp Bishop's-Opening-style attack (3.Bc4), or a calm fianchetto (3.g3).",
    ideas: [
      "2.Nc3 makes no threat, so Black must decide what to allow. The main replies are 2...Nf6 (Falkbeer), 2...Nc6 (Max Lange), and 2...Bc5 (Anderssen).",
      "The Vienna Gambit (3.f4) is a King's Gambit with the extra move Nc3 already in \u2014 White's most aggressive try, and the reason the Vienna has a violent reputation.",
      "Against 3.f4, the modern engine-approved answer is 3...d5!, meeting a wing attack with a central counter rather than grabbing the f-pawn.",
      "3.Bc4 invites the Frankenstein\u2013Dracula Variation (3...Nxe4): a queen sortie to h5, a knight sacrifice for the exchange, and a position that stays sharp for twenty moves.",
      "3.g3 declines the fight entirely and heads for a King's-Indian-Attack-style structure \u2014 low theory, low risk, and a perfectly respectable way to meet 1...e5.",
    ],
    structure:
      "Flexible; ranges from open King's-Gambit-style tactics (3.f4) to closed fianchetto structures (3.g3), depending on White's third move.",
    plans: {
      white:
        "Choose the character of the game on move three. In gambit lines, build the initiative fast and do not stop to count pawns. In quiet lines, fianchetto and play a normal middlegame with a small, safe edge.",
      black:
        "Meet 3.f4 with 3...d5, not 3...exf4. Meet 3.Bc4 with 3...Nxe4 only if you know the forcing lines; 3...Bc5 or 3...Bb4 sidestep the complications entirely.",
    },
    pitfall:
      "Playing the gambit lines on autopilot. 3.f4 exf4 4.e5 wins on development if Black misplays it, but White must actually attack \u2014 a slow follow-up just leaves White down a pawn with a slightly better structure and nothing else.",
    reading: [
      {
        work: "The Vienna Game",
        author: "Tim Harding",
        note: "The classic monograph; coined the name Frankenstein\u2013Dracula Variation.",
      },
      {
        work: "The Frankenstein\u2013Dracula Variation in the Vienna Game",
        author: "Eric Schiller",
        note: "A full book on one variation \u2014 a sign of how deep and sharp it is.",
      },
      {
        work: "A Chess Opening Repertoire for Blitz & Rapid",
        author: "Evgeny & Vladimir Sveshnikov",
        note: "Modern repertoire book recommending the Vienna as White's main try against 1...e5.",
      },
    ],
    lines: [
      {
        id: "vi-main",
        name: "Vienna Gambit: Main Line (Paulsen Attack)",
        eco: "C29",
        v: "=",
        gist: "Black's best answer to the gambit. Both sides trade down to an endgame where the extra central pawn roughly balances White's structural edge.",
        moves: "e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Qf3 Nc6 Bb5 Nxc3 dxc3 Qh4+ g3 Qe4+ Qxe4 dxe4",
        notes: {
          4: "The Vienna Gambit. Compare the King's Gambit: here Nc3 is already played, so ...exf4 lines favour White more than usual.",
          5: "The critical, modern reply. Black meets the wing attack with a central counter instead of grabbing the pawn.",
          6: "Forced in practice \u2014 4.exd5 leaves a weak doubled pawn, and 4.d3 hangs the initiative to ...Qxd1+ tricks after the knight recaptures on e4.",
          8: "White develops the queen with tempo, attacking the loose knight on e4 and eyeing f7.",
          10: "Pinning the knight on c6 to the king before it can consolidate.",
          13: "A forcing check that wins back the pawn structure's worth of tempo.",
          14: "White must block rather than move the king \u2014 g3 covers the check and keeps development on track.",
          17: "Queens come off. The resulting endgame is balanced: Black's extra centre pawn on e4 offsets White's healthier queenside majority.",
        },
      },
      {
        id: "vi-accepted",
        name: "Vienna Gambit Accepted",
        eco: "C25",
        v: "\u2a72",
        gist: "Below club level this is what White actually faces. Taking the pawn hands White a vastly improved King's Gambit \u2014 a real, if temporary, lead that a precise defence can eventually neutralise.",
        moves: "e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3 d6 Bc4 dxe5 Qe2 Be7 Nxe5 Nf6 O-O O-O Rxf4 Nc6",
        notes: {
          5: "Accepting looks natural \u2014 an extra pawn with tempo on the knight.",
          6: "The point of playing Nc3 before f4: White already has this central push available with tempo, something a normal King's Gambit does not offer so early.",
          7: "An ugly retreat, but forced \u2014 e5 is defended and the knight has nowhere else to go.",
          10: "Aiming straight at f7, the weak point behind Black's cramped position.",
          12: "The pin down the e-file adds a second attacker to e5 and prepares to castle into safety.",
          15: "The knight finally re-enters the game from g8 \u2014 two tempi later than in a normal opening.",
          17: "Only now can Black castle \u2014 two lost tempi for the knight's round trip.",
          18: "The point of the whole demonstration: the rook was aligned on f1 the entire time, so the extra pawn was only ever borrowed. Engines rate the fully-consolidated position as close to level once Black finishes regrouping \u2014 the real prize was the ten moves of initiative along the way, which is exactly where games are actually decided at the board.",
        },
      },
      {
        id: "vi-fd",
        name: "Frankenstein\u2013Dracula Variation",
        eco: "C27",
        v: "\u221e",
        gist: "The most famous line in the whole opening. White gives up the exchange for a strong attack and a trapped enemy rook. Published engine analysis calls the final position close to level; a quick check here shows a real, if not fully quantified, edge for White \u2014 either way, the side who has actually studied this line scores far better than the assessment suggests.",
        moves: "e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Bb3 Nc6 Nb5 g6 Qf3 f5 Qd5 Qe7 Nxc7+ Kd8 Nxa8 b6",
        notes: {
          6: "The defining move. White cannot simply win the pawn back \u2014 4.Nxe4 d5 forks bishop and knight and is fine for Black \u2014 so the queen comes out to attack instead.",
          7: "Double threat: mate on f7 and the loose knight on e4. This is the only move that meets both.",
          8: "Retreating rather than trading; the knight on d6 blocks its own d-pawn but holds everything together.",
          10: "Threatening Nxd6+: with that knight gone nothing guards f7, and Qxf7 is mate. Black must react at once.",
          11: "Kicking the queen off the h5\u2013f7 diagonal before Nxd6+ can land, and preparing to meet Qf3 with ...f5.",
          14: "The queen renews the attack on f7 and c7 while Black's last move opened the f-file for a future rook.",
          16: "White grabs the exchange. Down the exchange, Black gets the bishop pair, a strong centre, and open lines \u2014 real, if unclear, compensation.",
          18: "The point of the whole line: once the knight takes on a8 it is trapped there, and Black plays ...b6 next intending ...Bb7 to win it back. What happens next \u2014 whether White should simply give the knight back with Nxb6 or try to hang on \u2014 is where the real theoretical debate lives.",
        },
      },
      {
        id: "vi-fd-bxf7",
        name: "Frankenstein\u2013Dracula: 4.Bxf7+!? sideline",
        eco: "C27",
        v: "\u2213",
        gist: "An immediate try to win material back looks tempting but is a real mistake: once Black finds the central strike, White is simply worse for having moved the same two pieces twice.",
        moves: "e4 e5 Nc3 Nf6 Bc4 Nxe4 Bxf7+ Kxf7 Nxe4 d5 Qh5+ g6 Qd1 Nc6",
        notes: {
          6: "Trading the bishop for a pawn and the king's safety in one move \u2014 tempting, but it gives up the attacking piece that made the Frankenstein\u2013Dracula dangerous in the first place.",
          9: "The critical point. Black must find the central counter, not a natural developing move.",
          10: "Hitting the knight and claiming the centre. This is the move the whole line depends on.",
          11: "A check to gain a tempo before retreating.",
          12: "Blocking and attacking the queen at the same time.",
          13: "The queen retreats all the way home. White has no compensation at all for having moved the bishop and knight twice each \u2014 Black stands clearly better, which is exactly why 4.Qh5 rather than 4.Bxf7+ is the critical try.",
        },
      },
      {
        id: "vi-fianchetto",
        name: "Vienna: Fianchetto Variation (3.g3)",
        eco: "C26",
        v: "⩲",
        gist: "White declines the fight entirely. A calm, King's-Indian-Attack-style game with a small, risk-free edge.",
        moves: "e4 e5 Nc3 Nf6 g3 d5 exd5 Nxd5 Bg2 Nb6 Nge2 Nc6 O-O Be7 d3 O-O h3 Be6",
        notes: {
          4: "The fianchetto. No f4, no early tactics \u2014 White simply develops behind a solid pawn structure.",
          5: "Black grabs the centre immediately, since White has made no attempt to contest it directly.",
          8: "The bishop takes the long diagonal, the point of the whole system.",
          10: "Nge2 rather than Nf3, keeping the f-pawn free for a later f4 if White wants it.",
          16: "A restrained approach: h3 stops ...Bg4 before continuing with d4 or Re1. The whole line is low-theory and easy to play from general principles.",
        },
      },
      {
        id: "vi-anderssen",
        name: "Vienna: Anderssen Defence (2...Bc5)",
        eco: "C26",
        v: "\u2a72",
        gist: "Black develops actively before committing to a knight move, mirroring the Italian Game's ideas one tempo later.",
        moves: "e4 e5 Nc3 Bc5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nb3 Bb6 Bg5 O-O Qd2 Nc6 O-O-O Re8",
        notes: {
          3: "The Anderssen Defence. Black takes the a7\u2013g1 diagonal immediately, exactly as in the Italian.",
          5: "Supporting e5 before White can build a big centre.",
          7: "White opens the centre \u2014 with the bishop already on c5, this now transposes into Scotch Game territory with colours and move order shuffled.",
          10: "Nb3 kicks the bishop rather than trading in the centre, the same idea White uses against the Scotch's Classical Variation.",
          12: "Pinning the knight and preparing to castle long for opposite-side attacking chances.",
          17: "A normal middlegame with a small, safe White edge from the extra space; the position could equally have arisen from several other 1.e4 e5 openings, which is typical of the Vienna's transpositional nature.",
        },
      },
    ],
    traps: [
      {
        name: "The Frankenstein trap: 5...Nc6??",
        kind: "forced",
        pre: "e4 e5 Nc3 Nf6 Bc4 Nxe4 Bxf7+ Kxf7 Nxe4",
        bad: "Nc6",
        why: "A natural developing move that loses on the spot. The king on f7 is still exposed, and White has a forced mating attack: the checks never stop until the queen infiltrates on d5. This is exactly the kind of position where 'develop a piece' is the wrong instinct \u2014 king safety comes first.",
        pun: "Qf3+ Kg8 Ng5 Qxg5 Qd5#",
        best: "d5",
        bestWhy:
          "5...d5! is forced \u2014 hit the knight and claim the centre before doing anything else. Only after 6.Nc3 (or 6.Qh5+ g6 7.Qd3) does Black finish development.",
      },
      {
        name: "Grabbing the gambit pawn",
        kind: "forced",
        pre: "e4 e5 Nc3 Nf6 f4",
        bad: "exf4",
        why: "Objectively playable in isolation, but in practice this is the single most common way club players lose to the Vienna Gambit. White gets a King's Gambit where the knight is already on c3 and the e-pawn can advance with tempo \u2014 strictly better for White than the normal King's Gambit, where this tempo does not exist.",
        pun: "e5 Ng8 Nf3",
        best: "d5",
        bestWhy:
          "3...d5! is the modern main line \u2014 hit back in the centre immediately rather than accepting the pawn.",
      },
      {
        name: "Retreating the wrong way",
        kind: "forced",
        pre: "e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5",
        bad: "Ng5",
        why: "The knight looks like it is escaping both threats at once, but it walks into a direct central strike. White wins the pawn back immediately with a clearly better game \u2014 the knight on g5 does nothing to defend e5 or hold back d4.",
        pun: "d4 Ne6 dxe5",
        best: "Nd6",
        bestWhy:
          "4...Nd6! is the only good square \u2014 it defends against Qxe5+ ideas and keeps f7 covered without blocking any other piece.",
      },
    ],
  },
  {
    id: "kid",
    name: "King's Indian Defence",
    aka: "The Fighting Answer to 1.d4",
    eco: "E60–E99",
    opener: "1.d4 Nf6 2.c4 g6 3.Nc3 Bg7",
    side: "black",
    summary:
      "Black hands over the centre on purpose, castles behind the fianchettoed bishop, and only then attacks — usually by closing the position with ...e5 and hurling the f- and g-pawns at White's king. Almost every King's Indian becomes a race: White breaks through on the queenside, Black mates on the kingside, and the player who arrives first wins. It is the least drawish answer to 1.d4 there is.",
    ideas: [
      "Black gives White a big pawn centre and then attacks it. If you are not attacking it, you are just worse — the ...e5, ...c5 and ...b5 breaks are the whole opening.",
      "When White answers ...e5 with d5, the centre locks and the wings decide the game. Pawn chains point the way: White's c4–d5–e4 chain points at the queenside, Black's d6–e5–f7 chain points at the kingside, and each side attacks where their chain aims.",
      "The knight on f6 has to move before ...f5 can be played. That single fact explains ...Nd7, ...Ne8 and ...Nh5 — the move order of the whole defence hangs on it.",
      "Do not defend the queenside. Counting is the skill: in the sharpest lines both sides are simply pushing, and a tempo spent on defence usually loses the race.",
      "The g7 bishop is the long-term point of everything. Keep the a1–h8 diagonal in mind: many King's Indian sacrifices exist purely to open it.",
      "Against the fianchetto and other quiet systems there is no king to attack, so switch wings: ...a6, ...Rb8 and ...b5 is the standard plan, not an automatic ...f5.",
    ],
    structure:
      "After 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 the defining moment is ...e5. White can close with d5 (a locked centre and opposite-wing races), trade with dxe5 (a dry queenless middlegame), or leave the tension. Where the centre is closed, Black plays ...f5–f4 and ...g5–g4; White plays c5 and pushes on the b- and c-files.",
    plans: {
      white:
        "Take the space that is offered, close or clarify the centre, then break with c4–c5 against d6 and invade on the queenside — or trade queens and grind the weakened dark squares.",
      black:
        "Complete the fianchetto, strike with ...e5 (or ...c5 against Bg5 systems), unblock the f-pawn, and storm the king with ...f5, ...f4 and ...g5. Against fianchetto set-ups switch to ...a6, ...Rb8 and ...b5.",
    },
    pitfall:
      "Playing the King's Indian set-up on autopilot and never striking. The moves ...Nf6, ...g6, ...Bg7, ...d6, ...O-O take care of themselves; if the break never comes, White simply has more space everywhere and Black has a bad game with no plan.",
    reading: [
      {
        work: "Kotronias on the King's Indian (5 volumes)",
        author: "Vassilios Kotronias",
        note: "Quality Chess. The deepest modern reference — a complete Black repertoire, analysed to the last detail.",
      },
      {
        work: "Bologan's King's Indian",
        author: "Victor Bologan",
        note: "New in Chess. A lifetime King's Indian player's repertoire, with the ideas explained rather than just listed.",
      },
      {
        work: "King's Indian Warfare",
        author: "Ilya Smirin",
        note: "Quality Chess. Smirin annotates his own games against the world's best; the finest book on how these middlegames actually feel.",
      },
      {
        work: "The King's Indian Defence: Move by Move",
        author: "Sam Collins",
        note: "Everyman Chess, 2017. Question-and-answer format, written for club players.",
      },
      {
        work: "Starting Out: The King's Indian",
        author: "Joe Gallagher",
        note: "Everyman Chess. The standard first book on the opening's ideas and structures.",
      },
    ],
    lines: [
      {
        id: "kid-mdp-ne1",
        name: "Mar del Plata: 9.Ne1",
        eco: "E99",
        v: "∞",
        gist: "The main line of the whole opening, and the purest race in chess: White queues up c5 on the queenside while Black throws the kingside pawns at the king.",
        moves:
          "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1 Nd7 Nd3 f5 Bd2 Nf6 f3 f4 c5 g5 Rc1 Ng6 cxd6 cxd6",
        notes: {
          11: "The King's Indian move. Black has let White build the centre and now hits it — everything from here depends on how White resolves the tension.",
          14: "Closing the centre. Now both sides know exactly where to play: White on the queenside, Black on the kingside.",
          15: "The Mar del Plata, named after Najdorf–Gligorić, Mar del Plata 1953. The knight steps aside so the f-pawn can run.",
          16: "Clearing f3 for the pawn and heading for d3, where the knight supports c5 and covers f4.",
          17: "Gligorić's move, and the one that defined the whole system. Unlike ...Ne8 it also slows White's c-pawn.",
          19: "The point of the entire defence. Every King's Indian plan runs through this pawn.",
          23: "Shutting the centre for good. From here it is ...g5, ...g4 and ...g3 against c5 and an invasion — pure counting.",
          24: "The mirror image of Black's plan. Neither side defends; both push.",
          25: "The storm begins. The g7 bishop simply waits for the long diagonal to open.",
          27: "The standard regrouping: the knight covers f4 and e5 and clears the way for ...Rf7 and ...Bf8.",
          29: "Recapturing towards the centre. Both attacks are now under way and the position is genuinely unclear — which is exactly what Black wanted from move one.",
        },
      },

      {
        id: "kid-mdp-nd2",
        name: "Mar del Plata: 9.Nd2",
        eco: "E97",
        v: "⇄",
        gist: "The same race, entered a little more carefully: the knight goes to d2 rather than e1, keeping b3 and c4 guarded.",
        moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Nd2 a5 Rb1 Nd7 b3 f5 Bb2 Nf6 Re1 Kh8 h3 g5",
        notes: {
          16: "From d2 the knight covers c4 and b3 and supports the c5 break, without shutting in the f1 rook.",
          17: "Before anything else, ...a5 puts a brake on b4. White's whole plan needs that pawn to move.",
          19: "The f6 knight must move before ...f5 — knight first, pawn second, always.",
          21: "Now the storm can start. Note that Black has spent two moves stopping b4 and lost nothing: White's attack is slower here too.",
          25: "Tucking the king off the a2–g8 diagonal so that ...g5 and ...Rg8 come without tactical accidents.",
          27: "...g5, ...g4 and ...f4 follow. The engine calls it balanced; over the board it is far easier to play as Black.",
        },
      },

      {
        id: "kid-bayonet",
        name: "Bayonet Attack (9.b4)",
        eco: "E97",
        v: "⩲",
        gist: "Kramnik's weapon: White starts the queenside attack immediately, without spending a move on the knight. It is the line that drove Kasparov away from the King's Indian.",
        moves:
          "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 b4 Nh5 Re1 f5 Ng5 Nf6 Bf3 c6 Ne6 Bxe6 dxe6 a5 b5 fxe4",
        notes: {
          16: "The Bayonet. Kramnik made it the main line in the 1990s and beat Kasparov with it — after those games Kasparov gave up the defence.",
          17: "Heading for f4 and unblocking the f-pawn in one move. 9...a5 and 9...Nd7 are the main alternatives and score just as well.",
          19: "On schedule. Black's attack does not get faster by waiting.",
          21: "The knight returns now that it has provoked Re1 and Ng5.",
          23: "Shoring up d5 and b5 before White's pawns arrive.",
          24: "The standard idea: the knight lands on e6 and must be taken, giving White a protected passed pawn but handing Black the f-file.",
          27: "Counterattacking on the wing where White has committed pawns. The e6 pawn is a long-term weakness.",
          29: "Opening the f-file and the long diagonal. Sharp and roughly level.",
        },
      },

      {
        id: "kid-petrosian",
        name: "Petrosian System (7.d5)",
        eco: "E92",
        v: "=",
        gist: "White closes the centre at once, before Black has committed the queen's knight. Petrosian's speciality in the 1960s, revived by Kramnik in the 1990s.",
        moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 d5 a5 Bg5 h6 Bh4 Na6 Nd2 Qe8 O-O Nh7 a3 Bd7 b3 h5",
        notes: {
          12: "The Petrosian System. By closing first, White keeps the c6 square away from Black's knight.",
          13: "The main reply. With the centre shut, stopping b4 comes before everything else.",
          14: "The pin. White's whole idea is to tie down the f6 knight — the one piece that has to move for ...f5.",
          17: "c6 is unavailable, so the knight takes the other route: a6 and then c5.",
          19: "Unpinning by hand. The queen steps off the d8–h4 diagonal so that ...Nh7 and ...f5 become legal ideas.",
          21: "The knight steps aside and the f-pawn is free at last.",
          25: "...h5 and ...Bh6 are the standard follow-up. Chances are balanced: White is faster on the queenside, Black's attack is more dangerous.",
        },
      },

      {
        id: "kid-gligoric",
        name: "Gligorić System (7.Be3)",
        eco: "E92",
        v: "⩲",
        gist: "White develops and keeps every option open. Named after Svetozar Gligorić, who contributed as much to King's Indian theory from the white side as from the black.",
        moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 Be3 Ng4 Bg5 f6 Bh4 g5 Bg3 Nh6 h3 Nc6 d5 Ne7 Bh2 Ng6",
        notes: {
          12: "The most flexible move: White waits to see what Black does with the centre before choosing d5, dxe5 or nothing.",
          13: "The principled answer — hit the bishop at once. Sharp, and slightly risky, which is the usual price of principle.",
          15: "Kicking again. Every tempo spent chasing the bishop is a tempo White is not spending on the centre.",
          17: "Committal, but the bishop is running out of squares and Black needs these tempi to bring the knight back.",
          19: "The knight returns via f7. It looks ugly on h6 and it is going somewhere useful.",
          21: "Now the queenside pieces come out and Black is ready for the usual ...f5.",
          25: "A normal King's Indian: White has the space, Black has the plan.",
        },
      },

      {
        id: "kid-exchange",
        name: "Exchange Variation (7.dxe5)",
        eco: "E92",
        v: "=",
        gist: "White trades queens and offers a dry endgame. It is the most common way to be bored into a draw as Black — and the most common way to over-press and lose.",
        moves:
          "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 dxe5 dxe5 Qxd8 Rxd8 Bg5 Re8 Nd5 Nxd5 cxd5 c6 Bc4 cxd5 Bxd5 Nd7",
        notes: {
          12: "The queenless middlegame. White's hope is that the King's Indian bishop has nothing left to attack.",
          15: "Losing the right to castle costs Black nothing here — the king is already housed and the rook has an open file.",
          16: "Pinning nothing in particular, but the bishop eyes e7 and f6.",
          18: "The outpost. If Black leaves the knight on d5 it will sit there all game.",
          19: "So it is traded immediately, before it can settle there.",
          25: "Equal. There is a safe draw here and also a long game: both sides have an open file and a slightly loose structure, and the player who understands that better wins.",
        },
      },

      {
        id: "kid-samisch-e5",
        name: "Sämisch: closing the centre",
        eco: "E89",
        v: "∞",
        gist: "The Sämisch is the critical test of the whole defence: f3 props up e4 so that White can castle long and attack. Black closes the centre and races towards White's new king.",
        moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 d5 Nh5 Qd2 f5 O-O-O Nd7 Bd3 Nc5 Bc2 a6 Nge2 b5",
        notes: {
          8: "The Sämisch, from the 1920s and named after Friedrich Sämisch. f3 supports e4 and prepares Be3, Qd2 and castling long.",
          11: "The usual strike. Because White has spent a move on f3, Black is in time for the ...f5 plan.",
          12: "Closing. White will attack on the queenside — which is now also where the white king is going.",
          13: "The knight clears the f-pawn's path and eyes f4. Against the Sämisch, Black must get ...f5 in.",
          15: "On schedule.",
          16: "Castling into the attack, which is the point of the whole variation: White intends to be faster on the other wing.",
          19: "The knight arrives on c5, hitting the bishop and pointing at b3 and a4.",
          23: "The break. Every King's Indian against a long-castled king comes down to ...b5 and ...a5–a4.",
        },
      },

      {
        id: "kid-samisch-panno",
        name: "Sämisch: Panno (6...Nc6)",
        eco: "E84",
        v: "⩲",
        gist: "Named after Oscar Panno. Instead of the immediate ...e5, Black develops the knight actively and plays on the queenside with ...a6, ...Rb8 and ...b5.",
        moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 Nc6 Nge2 a6 Qd2 Rb8 Nc1 e5 d5 Nd4 Nb3 Nxb3 axb3 c5",
        notes: {
          11: "The Panno. The knight goes to its most active square even though it can be hit by d5.",
          13: "...a6 and ...Rb8 prepare ...b5, hitting the c4 pawn that holds White's centre together.",
          17: "Now the centre, on Black's terms: with a knight on c6 the ...Nd4 outpost appears the moment White plays d5.",
          19: "The point of the system. A knight in front of the d5 pawn cannot be chased away by pawns.",
          23: "...c5 fixes the structure and Black plays on the queenside dark squares. Balanced, and much less theoretical than the ...e5 lines.",
        },
      },

      {
        id: "kid-fourpawns",
        name: "Four Pawns Attack (5.f4)",
        eco: "E76",
        v: "=",
        gist: "White takes everything: four pawns abreast. It looks terrifying, and it is the reason every King's Indian player must know the ...c5 counterstrike.",
        moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 O-O Nf3 c5 d5 e6 Be2 exd5 cxd5 Bg4 O-O Nbd7 Nd2 Bxe2 Qxe2 Re8",
        notes: {
          8: "The Four Pawns Attack. Space is not free — each of those pawn moves is a piece left at home.",
          11: "The right answer to over-extension is a strike at its base. Not ...e5, which simply invites fxe5.",
          13: "Opening the position while White is still developing. This is the move that makes the whole line safe.",
          17: "The modern main line. The older 9...Re8 allows 10.e5, when the complications favour the better-prepared player.",
          19: "Completing development and preparing to trade off White's best defender.",
          23: "Equal, and easier to play as Black: every one of those white pawns needs looking after.",
        },
      },

      {
        id: "kid-averbakh",
        name: "Averbakh Variation (6.Bg5)",
        eco: "E73",
        v: "⩲",
        gist: "Yuri Averbakh's move stops ...e5 by tactical means. Black answers with the other classic King's Indian break instead.",
        moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5 c5 d5 h6 Bf4 e6 dxe6 Bxe6 Bxd6 Re8 Nf3 Nc6",
        notes: {
          10: "The Averbakh. The pin is the point: 6...e5? runs into 7.dxe5 dxe5 8.Qxd8 Rxd8 9.Nd5, hitting f6 and c7 at once.",
          11: "So Black uses the other break. Against Bg5 systems ...c5 is the move, not ...e5.",
          13: "Asking the bishop to declare itself before Black commits in the centre.",
          15: "Undermining the head of the chain. Black is happy to give the d6 pawn for open lines and the bishop pair.",
          19: "The compensation: White's king is still in the middle, the e-file is open, and both black bishops are firing. Roughly balanced.",
        },
      },

      {
        id: "kid-fianch-panno",
        name: "Fianchetto: Panno (6...Nc6)",
        eco: "E63",
        v: "⩲",
        gist: "Against the fianchetto there is no white king to attack, so Black changes wings: ...a6, ...Rb8 and ...b5.",
        moves: "d4 Nf6 c4 g6 Nc3 Bg7 Nf3 d6 g3 O-O Bg2 Nc6 O-O a6 d5 Na5 Nd2 c5 Qc2 Rb8 b3 b5 Bb2 bxc4 bxc4 Ng4",
        notes: {
          8: "The Fianchetto Variation — the safest system against the King's Indian, and the one against which Black scores worst.",
          11: "The Panno, after the Argentine grandmaster Oscar Panno.",
          13: "The plan in one move: ...Rb8 and ...b5 will follow, hitting the pawn that holds the centre.",
          14: "White gains a tempo but commits the centre; the knight is happy on a5 where it stares at c4.",
          19: "The main line. Practically every strong player has played this rook move here.",
          21: "The break, at last. This is Black's counterplay in every fianchetto line.",
          25: "White has a pull, Black has the queenside file and a clear plan — a normal, playable game.",
        },
      },

      {
        id: "kid-fianch-classical",
        name: "Fianchetto: ...Nbd7 and ...e5",
        eco: "E68",
        v: "⩲",
        gist: "The classical answer to the fianchetto: trade in the centre and pile onto the e4 pawn.",
        moves: "d4 Nf6 c4 g6 Nc3 Bg7 Nf3 d6 g3 O-O Bg2 Nbd7 O-O e5 e4 exd4 Nxd4 Re8 h3 Nc5 Re1 a5",
        notes: {
          11: "...Nbd7 keeps c6 free for a pawn and supports the ...e5 break.",
          13: "On time. With White's bishop on g2 rather than e2 there is no attack to build, so Black plays for the centre.",
          15: "Trading before White gets in d5. The point is that e4 becomes a target rather than a spearhead.",
          17: "The rook joins the pressure on e4 immediately.",
          19: "Both knights and the rook now hit e4. White can hold it — but defenders are not attackers, which is the whole idea.",
          21: "...a5 grabs queenside space and rules out b4. A comfortable version of the fianchetto for Black.",
        },
      },

      {
        id: "kid-makogonov",
        name: "Makogonov (6.h3)",
        eco: "E90",
        v: "⩲",
        gist: "The modern anti-King's Indian: h3 first, so that g4 comes next and Black's ...f5 never gets going.",
        moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O h3 e5 d5 a5 Be3 Na6 g4 Nd7 a3 Nac5 Rg1 c6",
        notes: {
          10: "h3 looks slow and is not: it prepares g4, which takes f5 away from Black's entire plan. Tomashevsky and others made it fashionable.",
          11: "Black strikes in the centre before White finishes the set-up.",
          13: "Stopping b4 first, as usual when the centre closes.",
          14: "The modern choice — the bishop goes to e3 so the g-pawn keeps the g5 square.",
          15: "Na6 and then Nc5 is the standard route; do not hurry the knight to c5 before the other pieces are ready.",
          19: "Both knights find squares and Black's position holds together.",
          21: "...c6 is Black's break here, and the moment for it is exactly when White has committed with g4.",
        },
      },
    ],
    traps: [
      {
        name: "The fork trick that isn't",
        kind: "forced",
        pre: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O",
        bad: "Nxe4",
        why: "In the Italian and the Four Knights this capture works, because ...d5 forks back. Here there is no fork, no pin and nothing to recover the piece: after 8.Nxe4 the e5 pawn hangs as well, and Black ends up a piece down for two pawns. The King's Indian is built on letting White have the centre — the one thing you may never do is grab it.",
        pun: "Nxe4 exd4 Nxd4 d5 Nc3",
        best: "Nc6",
        bestWhy:
          "7...Nc6 is the main line: hit d4, and meet 8.d5 with 8...Ne7 and the whole kingside plan. 7...exd4, 7...Nbd7 and 7...Na6 are all playable too.",
      },

      {
        name: "Averbakh: the ...e5 that loses material",
        kind: "practical",
        pre: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5",
        bad: "e5",
        why: "The move that makes every other King's Indian work is the one move that fails here, and this is the entire reason 6.Bg5 exists. After 7.dxe5 dxe5 8.Qxd8 Rxd8 9.Nd5 the knight hits f6 and c7 at once while the bishop on g5 pins the defender.",
        caveat:
          "Engines call 6...e5 an inaccuracy rather than a loss, because 9...Nxd5 holds — but that is the only move. 9...Ne8 10.Bxd8 drops the exchange, and 9...c6, 9...Na6, 9...Kf8, 9...Rd6 and 9...Nxe4 all lose material too.",
        pun: "dxe5 dxe5 Qxd8 Rxd8 Nd5",
        best: "c5",
        bestWhy:
          "Against Bg5 systems the break is 6...c5, not 6...e5 — and after 7.d5 h6 it is White's bishop that has to answer a question.",
      },
    ],
  },
  {
    id: "italian-black",
    name: "Italian Game as Black",
    aka: "Giuoco Piano with 3...Bc5",
    eco: "C50–C54",
    opener: "1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5",
    side: "black",
    summary:
      "The same opening you play as White, seen from the other side of the board. 3...Bc5 answers the bishop on c4 with a bishop of your own: it covers d4 and f2, it keeps the game symmetrical and sound, and — unlike 3...Nf6 — it never allows 4.Ng5 and the whole Fried Liver circus. What you need to know is small and very concrete: one set-up against the quiet lines, one defence against each gambit, and the three ways White can simply lose a piece on move four.",
    ideas: [
      "3...Bc5 and 3...Nf6 are both good, but they lead to different worlds. ...Bc5 keeps you out of 4.Ng5 entirely, and a bishop on c5 guards d4 — which is why half of White's tricks fail.",
      "The bishop on c5 is your best piece and White's main target. Whenever White plays d4, ask first whether the bishop is hanging: the commonest way to lose this opening as Black is to develop while d4xc5 is in the air.",
      "In the quiet lines the move order is ...a6 and ...Ba7 before anything committal. The bishop steps off the b-file in advance, so White's b4 and a4 space-gaining plan loses its point.",
      "...d5 is the freeing move, exactly as it is for White in the mirror image. Prepare it with ...c6 and ...Ne7–g6 and play it when White's pieces cannot punish the opening of the centre.",
      "Against every gambit here — Evans, Scotch, Italian — the answer is the same shape: take what is offered, give the pawn back at the right moment, and finish developing. You are not trying to keep the extra pawn; you are trying to reach a normal position a tempo up in structure.",
      "f2 is White's weak square just as f7 is yours. The tactics that win for Black in this opening nearly all come from the c5 bishop and a knight landing on d4 or g4.",
    ],
    structure:
      "An open game with symmetrical pawns until White commits. If White plays c3 and d4 the centre opens and both sides develop fast; if White plays d3 the game is a slow manoeuvring battle where ...d5 decides whether Black equalises. Against the gambits, Black's structure is healthy and the extra pawn is temporary.",
    plans: {
      white: "Build the c3/d4 centre, or play d3 and manoeuvre Nbd2–f1–g3, aiming at f7 and the kingside.",
      black:
        "Complete development with ...Nf6, ...d6, ...O-O, tuck the bishop on a7, meet d4 with a trade or a check on b4, and free the position with ...d5. Against gambits, return the pawn to finish developing.",
    },
    pitfall:
      "Treating it as a quiet symmetrical opening and developing on autopilot. Three of White's natural-looking fourth moves lose a piece on the spot, and two of Black's natural-looking replies to d4 lose one — the whole opening is decided by whether you check what is hanging before you develop.",
    reading: [
      {
        work: "Italian Game & Evans Gambit",
        author: "Jan Pinski",
        note: "Everyman Chess. The standard modern reference for 4.c3 and the Evans, from both sides.",
      },
      {
        work: "The Ideas Behind the Chess Openings",
        author: "Reuben Fine",
        note: "Why Black concedes nothing by meeting a bishop with a bishop in the open games.",
      },
      {
        work: "Chess Openings for Black, Explained",
        author: "Alburt, Dzindzichashvili & Perelshteyn",
        note: "A practical Black repertoire treatment of the open games.",
      },
      {
        work: "The Evans Gambit: Modern Play",
        author: "Chess.com opening article",
        note: "Summarises where the Evans stands today and why 5...Ba5 remains Black's main line.",
      },
    ],
    lines: [
      {
        id: "ib-pianissimo",
        name: "Pianissimo: the main set-up",
        eco: "C53",
        v: "=",
        gist: "The line you will meet most often. Nobody opens anything, both sides manoeuvre, and Black's job is to get ...a6, ...Ba7 and eventually ...d5 in.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O a6 a4 Ba7 Re1 O-O h3 h6 Nbd2 Be6 Bxe6 fxe6",
        notes: {
          5: "The Giuoco Piano. The bishop covers d4 and f2 and keeps White's knight out of g5 for good.",
          6: "c3 prepares d4 and gives the bishop the c2 square — the same plan you use as White.",
          8: "The modern main line: d3 first, tension kept, pieces improved.",
          11: "...a6 before anything else. It stops Bb5 ideas and prepares the bishop's retreat.",
          13: "The point of ...a6. On a7 the bishop keeps the a7–g1 diagonal and is out of reach of b4 and a4.",
          17: "...h6 is useful, not slow: it takes g5 away from both white pieces before they get there.",
          19: "Offering the trade of light-squared bishops. Black's remaining bishop is the better one.",
          21: "Recapturing towards the centre. Black has the half-open f-file, a solid centre and an easy game — this is full equality.",
        },
      },

      {
        id: "ib-pianissimo-d5",
        name: "Pianissimo: the ...d5 break",
        eco: "C54",
        v: "⩲",
        gist: "The freeing break in slow motion: ...c6, the knight to g6, and only then ...d5. Learn this and the quiet Italian stops being annoying.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 a6 O-O d6 Re1 O-O Nbd2 Ba7 Bb3 Ne7 Nf1 Ng6 Ng3 c6 h3 d5",
        notes: {
          9: "...a6 first, as always in this structure.",
          15: "...Ba7 in advance: the bishop will never have to move again.",
          17: "The knight reroutes to g6, where it covers f4 and e5 and supports ...d5.",
          21: "...c6 is the last preparation — it gives the d5 pawn a second defender.",
          23: "The break. Black has arranged every piece behind it, and the position is level with chances for both sides. Played a move too early, ...d5 just loses a pawn.",
        },
      },

      {
        id: "ib-4d3",
        name: "Quiet 4.d3 without c3",
        eco: "C50",
        v: "⩲",
        gist: "White keeps c3 free for the queen's knight. Black's set-up barely changes — which is the point of learning a scheme rather than a move order.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O d6 c3 a6 Bb3 Ba7 Re1 O-O Nbd2 Ne7 Nf1 Ng6 h3 c6",
        notes: {
          6: "A different move order to the same structures. Do not change your plan.",
          11: "...a6 and ...Ba7 again.",
          17: "...Ne7–g6 again. The scheme is the same whatever White's move order.",
          21: "...c6, preparing ...d5. Black is comfortable.",
        },
      },

      {
        id: "ib-mainline-d4",
        name: "Main line 4.c3 Nf6 5.d4",
        eco: "C54",
        v: "=",
        gist: "White plays the classical d4. Black checks on b4 first, trades into a symmetrical centre and equalises by force.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 Qb3 Nce7 O-O O-O Rfe1 c6",
        notes: {
          9: "Taking is correct. The bishop on c5 is attacked, so this is not optional.",
          11: "The check is the whole point: Black gains the tempo needed to finish developing.",
          12: "7.Nc3 instead is the Møller Attack — a different lesson, and far sharper.",
          15: "...d5 at once. In every Italian line, when ...d5 works Black is equal.",
          18: "Hitting d5 and b7 together, the standard try for an edge.",
          19: "...Nce7 is the precise square: it holds d5 without blocking anything. This single move is what makes the whole line safe.",
          23: "...c6 and Black is solid everywhere. A genuine equaliser.",
        },
      },

      {
        id: "ib-moller",
        name: "Defending the Møller Attack",
        eco: "C54",
        v: "=",
        gist: "White sacrifices a pawn for a huge lead in development. There is one path through it, and this is it — every move is the only move.",
        moves:
          "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Bxc3 d5 Bf6 Re1 Ne7 Rxe4 d6 Bg5 Bxg5 Nxg5 O-O",
        notes: {
          12: "The Møller (or Greco) Attack. White ignores the pawn and plays for the initiative.",
          13: "Take it. Declining leaves White with a free centre and the attack anyway.",
          15: "...Bxc3 — take the knight, not with the knight. Taking with the knight first is the losing version.",
          17: "...Bf6 is the move. The bishop is driven back but stays on the long diagonal where it defends.",
          19: "...Ne7 blocks the e-file and holds the position together.",
          21: "...d6 at last — now the queenside can come out.",
          25: "...O-O and Black has survived with level material and a level position. Castling here, rather than grabbing more, is what the whole defence was for.",
        },
      },

      {
        id: "ib-evans-acc",
        name: "Evans Gambit accepted",
        eco: "C52",
        v: "=",
        gist: "Take the pawn, retreat the bishop to a5, and give the pawn back at the right moment. Black ends up perfectly healthy.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O d6 cxd4 Bb6 Nc3 Na5 Bg5 Ne7 Bd3 O-O",
        notes: {
          6: "The Evans Gambit. White gives a pawn for the tempo on the bishop and the big centre.",
          7: "Accepting is best. Declining hands White the space for nothing.",
          9: "...Ba5 is the main line: the bishop keeps an eye on the a5–e1 diagonal and hits c3.",
          13: "...d6 is the move the whole defence rests on: it holds e5 and opens the queenside.",
          15: "...Bb6 reaches the Normal Position, where Black is a pawn up and White has open lines for it.",
          17: "...Na5 trades off the bishop that points at f7. With that piece gone the attack is usually over.",
          21: "...O-O and Black is simply fine. White has activity, Black has the extra pawn and no weaknesses.",
        },
      },

      {
        id: "ib-evans-lasker",
        name: "Evans: the Lasker treatment",
        eco: "C52",
        v: "⩲",
        gist: "Lasker's practical answer: hand the pawn straight back, trade queens and leave White with nothing to attack.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 d6 Qb3 Qd7 dxe5 Bb6 Nbd2 Na5 Qc2 Nxc4 Nxc4 dxe5",
        notes: {
          11: "...d6 instead of taking again. Black gives back the centre pawn and keeps the structure.",
          12: "The standard try: the queen eyes b7 and f7 at once.",
          13: "...Qd7 defends both. Ugly, solid, and the reason this line is named after Lasker.",
          15: "...Bb6 returns the pawn to free the pieces.",
          17: "...Na5 again — trade the dangerous bishop.",
          21: "Material is level and the attack is gone. Not a win for Black, but exactly what you want against a gambit.",
        },
      },

      {
        id: "ib-evans-dec",
        name: "Evans Gambit declined",
        eco: "C51",
        v: "=",
        gist: "If you would rather not memorise the accepted lines, 4...Bb6 is safe — but know the a4–a5 ideas or the bishop gets trapped.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6 a4 a6 Nc3 Nf6 Nd5 Nxd5 exd5 Nd4 Nxd4 Bxd4 Ra3 O-O",
        notes: {
          7: "Declining. The bishop keeps the diagonal and Black skips all the theory.",
          8: "a4 threatens a5, trapping the bishop — this is the only thing you must know here.",
          9: "...a6 is necessary. Now a5 is always met by ...Ba7.",
          15: "...Nd4 trades into a comfortable game.",
          19: "The rook lift looks odd but is standard. Black is equal and White has nothing concrete.",
        },
      },

      {
        id: "ib-scotch-gambit",
        name: "Scotch Gambit (4.d4 exd4 5.O-O)",
        eco: "C44",
        v: "⩱",
        gist: "White castles and leaves the pawn behind. Answer with ...d6 — not the natural ...Nf6, which walks into the Max Lange.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 d4 exd4 O-O d6 Re1 Bg4 Nbd2 Ne5 Be2 Nf6 h3 Be6",
        notes: {
          7: "Take. The pawn is poisoned only if you go wrong afterwards.",
          9: "...d6 is the move. 5...Nf6 6.e5 is the Max Lange Attack, twenty moves of memory where one slip loses.",
          11: "...Bg4 pins the knight that would recapture on d4 and prepares to trade it off.",
          13: "...Ne5 hits the bishop and heads for the strong square in front of the isolated pawn.",
          17: "...Be6 trades White's best piece. Black is a pawn up with an entirely sound position.",
        },
      },

      {
        id: "ib-4oo-bxd4",
        name: "4.O-O Nf6 5.d4 — take with the bishop",
        eco: "C55",
        v: "⩱",
        gist: "The simplest antidote to the whole Max Lange complex: capture on d4 with the bishop and the attack never starts.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d4 Bxd4 Nxd4 Nxd4 f4 d6 fxe5 dxe5 Bg5 Qe7 Nc3 c6",
        notes: {
          8: "White offers the Max Lange. The move order matters enormously here.",
          9: "...Bxd4 — the quiet refutation. 5...exd4 6.e5 is the Max Lange, and 5...Nxe4 and 5...d6 both drop a piece to 6.dxc5.",
          11: "...Nxd4 recaptures and Black is already comfortable: the engine prefers Black here.",
          15: "...dxe5 keeps the centre and the knight on d4 is a monster.",
          19: "...c6 shores up d5 and Black is at least equal. The whole Max Lange disappeared on move five.",
        },
      },

      {
        id: "ib-italian-gambit",
        name: "Italian Gambit (4.d4)",
        eco: "C50",
        v: "=",
        gist: "d4 a move early. Take with the bishop, trade a pair of knights and Black is already out of trouble.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 d4 Bxd4 Nxd4 Nxd4 Be3 Nc6 Nc3 d6 f4 exf4 Bxf4 Nf6 O-O Be6 Bd5 h6",
        notes: {
          6: "Premature: the d4 pawn is undefended, so Black can simply take it.",
          7: "...Bxd4 is the cleanest. 4...Nxd4 and 4...exd4 are also fine, but after 4...Nf6? 5.dxc5 Black is just a piece down.",
          9: "...Nxd4 and the dust settles. White has nothing for the pawn he has regained.",
          13: "...d6 holds everything and prepares to develop.",
          19: "...Be6 completes development. Equal, and easier to play as Black.",
        },
      },

      {
        id: "ib-four-knights",
        name: "Italian Four Knights (4.Nc3)",
        eco: "C50",
        v: "=",
        gist: "White develops the knight instead of pushing a pawn. Black mirrors, and the game turns on the d4 and d5 squares.",
        moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 Nc3 Nf6 d3 d6 O-O O-O Bg5 h6 Bh4 Nd4 Nxd4 Bxd4 Nd5 g5 c3 Nxd5",
        notes: {
          6: "Quiet and sound. White keeps d4 in reserve and eyes d5.",
          13: "Pinning the knight. Ask the question immediately.",
          15: "...Nd4 is the standard counter: the knight takes the outpost and offers a trade.",
          19: "...g5 is safe here precisely because the pin has been broken first.",
          21: "Black is fine. The bishop pair compensates for the slightly airy kingside.",
        },
      },
    ],
    traps: [
      {
        name: "Developing into d4xc5",
        kind: "forced",
        pre: "e4 e5 Nf3 Nc6 Bc4 Bc5 d4",
        bad: "Nf6",
        why: "The single most common way to lose this opening as Black. ...Nf6 is the move you want to play in almost every other position, and here it simply hangs the bishop: 5.dxc5 and there is no way to recover the piece. 4...d6 and 4...Qe7 lose it in exactly the same way. Whenever White plays d4, the bishop on c5 is the first thing to look at.",
        pun: "dxc5 d5 exd5 e4 dxc6",
        best: "Bxd4",
        bestWhy:
          "4...Bxd4 takes the pawn and saves the bishop in one move. 4...exd4 and 4...Nxd4 are also perfectly good — anything that deals with the attack on c5.",
      },

      {
        name: "The fork trick that costs a piece",
        kind: "forced",
        pre: "e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d4",
        bad: "Nxe4",
        why: "In other openings ...Nxe4 wins the pawn back because ...d5 forks. Here White does not have to cooperate: 6.dxc5! leaves the bishop hanging with check-like force, and after 6...Nxc5 7.Be3 Black has given a piece for a pawn. The same applies to 5...d6? and 5...Bb6? — once White has played d4, the bishop must be dealt with first.",
        pun: "dxc5 Nxc5 Be3",
        best: "Bxd4",
        bestWhy:
          "5...Bxd4! both saves the bishop and takes the pawn, and it sidesteps the Max Lange Attack into the bargain.",
      },

      {
        name: "...d5 one move too early",
        kind: "positional",
        pre: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3",
        bad: "d5",
        why: "...d5 is the move that equalises the Italian — but only once it is prepared. Played immediately it drops a pawn for nothing: 5.exd5 Na5 6.Qa4+ and the fork on a5 and e5 means Black never regains it. The break needs ...c6 and a knight on g6 behind it first.",
        pun: "exd5 Na5 Qa4+",
        best: "Nf6",
        bestWhy: "4...Nf6 develops and keeps the break in reserve for the moment it actually works.",
      },
    ],
  },
  {
    id: "e5-answers",
    name: "Answers to 1.e4 e5",
    aka: "When White avoids the Italian",
    eco: "C20–C89",
    opener: "1.e4 e5 — everything except 3.Bc4",
    side: "black",
    summary:
      "You answer 1.e4 with 1...e5 and hope for the Italian. Most of the time you will not get it: White plays the Ruy López, the Scotch, the Four Knights, a gambit, or one of the sidelines. This is one answer to each, chosen to need as little memory as possible and to lead to the same kind of position you already understand — bishops out early, the centre contested, and no long forced lines to forget.",
    ideas: [
      "You need a reply to every third move White has, not a deep theory of one. Nine answers at eight moves deep beats one answer at twenty-five moves deep, because the game is decided by whether you know the plan on move ten.",
      "Against the gambits — King's Gambit, Danish, Centre Game, Ponziani — the recipe is always the same: decline or accept cleanly, develop, castle, and give the pawn back to finish developing. You are playing for a sound position, not for the extra pawn.",
      "When White's queen comes out early, as in the Centre Game and the Ponziani, develop at her. Every tempo you gain hitting the queen is a piece you get out for free.",
      "In the Ruy López, ...a6 and ...Be7 and the ...Na5 manoeuvre against the b3 bishop is the classical scheme. The point of ...a6 early is the same as in the Italian: you decide when the bishop trade happens, not White.",
      "Two patterns win material again and again in these openings: a bishop on c5 pointing at f2 and d4, and a queen check on h4 once f4 has been played and e1–h4 is open. Both appear in the drills.",
    ],
    structure:
      "Open games throughout. Either White trades on e5 or pushes past it; either the centre opens early and development decides, or it locks and manoeuvring does. In every line here Black's aim is the same: get the bishops out, castle, and strike with ...d5 or ...f5 when the centre allows.",
    plans: {
      white:
        "Pressure e5 with Bb5 and d4, or open the position with an early d4 or f4 gambit and attack before Black finishes developing.",
      black:
        "Develop with tempo wherever White's queen or bishop allows it, complete development before grabbing material, and break with ...d5 once the king is safe.",
    },
    pitfall:
      "Trying to keep every gambit pawn. In the King's Gambit, the Centre Game and the Ponziani a pawn returned at the right moment buys the development that wins the game; a pawn clutched costs the king.",
    reading: [
      {
        work: "The Ideas Behind the Chess Openings",
        author: "Reuben Fine",
        note: "Still the clearest explanation of why the open games are about development, not material.",
      },
      {
        work: "Chess Openings for Black, Explained",
        author: "Alburt, Dzindzichashvili & Perelshteyn",
        note: "A full Black repertoire built on 1...e5, with the sidelines covered.",
      },
      {
        work: "Italian Game & Evans Gambit",
        author: "Jan Pinski",
        note: "Everyman Chess. Useful here too: the Scotch Gambit and Italian move orders cross over constantly.",
      },
    ],
    lines: [
      {
        id: "e5-ruy-closed",
        name: "Ruy López: Closed",
        eco: "C88",
        v: "⩲",
        gist: "The main event. ...a6, ...Be7, ...b5 and the knight tour to a5 — the classical set-up that has been played for a hundred years.",
        moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2 c5 d4 Qc7",
        notes: {
          5: "...a6 first, always. It asks the bishop to decide and gains the option of ...b5 later.",
          9: "...Be7 is the solid main line. 5...Nxe4 is the Open Ruy — sound, but a different and much larger body of theory.",
          11: "Now ...b5, because Re1 has taken the defence off e4 and 7...Nxe4 is in the air.",
          14: "White's standard build-up. The centre will be settled by d4 in a move or two.",
          17: "The Chigorin manoeuvre: the knight heads for a5 and c4 to trade off the bishop aiming at f7.",
          19: "...c5 holds the centre and gives the knight on a5 a job.",
          21: "...Qc7 completes the set-up. Black is a touch worse in engine terms and completely solid in human ones.",
        },
      },

      {
        id: "e5-ruy-exchange",
        name: "Ruy López: Exchange",
        eco: "C68",
        v: "=",
        gist: "White trades on c6 to wreck the structure and head for an endgame. The bishop pair is worth more than the doubled pawn.",
        moves: "e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4 exd4 Nxd4 c5 Ne2 Qxd1 Rxd1 Bd7",
        notes: {
          6: "The Exchange Variation. White's whole idea is a four-against-three majority in an endgame.",
          7: "Recapture towards the centre. The doubled pawn is ugly and it controls d5.",
          9: "...f6 props up e5. Slightly loosening, entirely necessary.",
          13: "...c5 drives the knight back and gains space with the pawn that was doubled anyway.",
          15: "Trading queens suits Black here: the bishop pair tells more as pieces come off.",
          17: "...Bd7 and Black is at least equal. The two bishops compensate for the structure in every line.",
        },
      },

      {
        id: "e5-scotch",
        name: "Scotch Game",
        eco: "C45",
        v: "=",
        gist: "White opens the centre at once. Answer with ...Bc5, hitting the knight on d4, and develop with gain of time.",
        moves: "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4 Ne5 Be2 Qg6 O-O d6",
        notes: {
          4: "The Scotch. White gets a lead in development and gives up the centre tension.",
          7: "...Bc5 is the move that fits everything else you play: it attacks d4 immediately.",
          9: "...Qf6 piles on d4 and dares White to defend it. Note 5.Bc4? here simply loses a piece to ...Bxd4.",
          11: "...Nge7 develops behind the queen and keeps the pressure.",
          13: "...Ne5 hits the bishop and heads for the good square.",
          15: "...Qg6 pressures g2 and e4. Black has developed every piece with a threat.",
          17: "...d6 and Black is equal with an easy game.",
        },
      },

      {
        id: "e5-four-knights",
        name: "Four Knights: Spanish",
        eco: "C48",
        v: "=",
        gist: "The most symmetrical opening there is. Copy White until the position asks a question, then break the symmetry with ...Bxc3 and ...Qe7.",
        moves: "e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6 Bg5 Bxc3 bxc3 Qe7 Re1 Nd8 d4 Ne6",
        notes: {
          7: "...Bb4 mirrors. Symmetry is safe here as long as you stop copying at the right moment.",
          12: "The pin. This is the moment to break the symmetry — 7...Bg4?? copying would lose to 8.Nd5.",
          13: "...Bxc3 doubles White's pawns and removes the knight that eyes d5.",
          15: "...Qe7 unpins and prepares the regrouping.",
          17: "...Nd8 looks backward and is the standard manoeuvre: the knight goes to e6 to hit g5 and d4.",
          19: "...Ne6 and Black is fully equal with a sound structure against the doubled pawns.",
        },
      },

      {
        id: "e5-kings-gambit",
        name: "King's Gambit Declined (2...Bc5)",
        eco: "C30",
        v: "=",
        gist: "Do not take the pawn — put the bishop on c5 instead. It stops White castling comfortably and sets a trap that wins games on the spot.",
        moves: "e4 e5 f4 Bc5 Nf3 d6 Nc3 Nf6 Bc4 Nc6 d3 Bg4 Bb5 exf4 h3 Bxf3 Qxf3 O-O",
        notes: {
          3: "...Bc5 declines. The bishop takes aim at f2 and g1, and White can no longer castle into safety.",
          4: "3.fxe5?? now loses on the spot to 3...Qh4+ — the whole point of the move order.",
          11: "...Bg4 pins the knight that holds e5 together.",
          13: "...exf4 at the right moment: with the knight pinned, the f-pawn cannot be recovered on Black's terms.",
          15: "Trading on f3 before White can untangle.",
          17: "...O-O and Black is equal with the extra pawn still on the board and a safe king — the opposite of what the King's Gambit is supposed to produce.",
        },
      },

      {
        id: "e5-vienna",
        name: "Vienna Game",
        eco: "C29",
        v: "=",
        gist: "White plays Nc3 and f4 in the other order. Hit the centre with ...d5 immediately and the gambit loses its sting.",
        moves: "e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d4 O-O Bd3 f5 exf6 Bxf6 O-O Nc6",
        notes: {
          3: "...Nf6 first. Against 3.Bc4 the sharp 3...Nxe4 is playable but leads to the Frankenstein–Dracula; 3...Nc6 keeps it simple.",
          5: "...d5! The standard answer to f4 in the open games: meet a wing attack with a strike in the centre.",
          7: "...Nxe4 regains the pawn and the knight is secure.",
          13: "...f5 is the key move — Black takes the e-file break first.",
          15: "...Bxf6 develops with the recapture.",
          17: "...Nc6 and Black is equal with the freer game.",
        },
      },

      {
        id: "e5-bishops",
        name: "Bishop's Opening",
        eco: "C24",
        v: "⩲",
        gist: "2.Bc4 before Nf3 — often just a move-order trick to reach the Italian or the Vienna. Answer with ...Nf6 and ...d5.",
        moves: "e4 e5 Bc4 Nf6 d3 c6 Nf3 d5 Bb3 Bd6 Nc3 dxe4 Ng5 O-O Ncxe4 Nxe4 Nxe4 Be7",
        notes: {
          3: "...Nf6 hits e4 and keeps every transposition available.",
          5: "...c6 prepares ...d5 — the same freeing break as in the Italian, and the same preparation.",
          7: "...d5 at the right moment.",
          9: "...Bd6 holds e5 and eyes the kingside.",
          17: "...Be7 and Black is fine. White has a nominal pull and no target.",
        },
      },

      {
        id: "e5-centre-game",
        name: "Centre Game",
        eco: "C22",
        v: "⩱",
        gist: "White grabs the centre and brings the queen out on move three. Develop at her and Black is simply better.",
        moves: "e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6 Nc3 Bb4 Bd2 O-O O-O-O Re8 Qg3 Nxe4 Nxe4 Rxe4",
        notes: {
          4: "The queen recaptures and will be chased for the next five moves.",
          5: "...Nc6 with tempo. Every Black move from here develops and attacks.",
          9: "...Bb4 pins the knight that defends e4.",
          11: "...O-O before the storm: White is going to castle long and attack.",
          13: "...Re8 lines the rook up on the pawn that is about to fall.",
          15: "...Nxe4! The pin on the c3 knight means the pawn cannot be held.",
          17: "...Rxe4 and Black has won a pawn with a better position. This is why the Centre Game is rare.",
        },
      },

      {
        id: "e5-ponziani",
        name: "Ponziani Opening",
        eco: "C44",
        v: "=",
        gist: "3.c3 prepares d4 but neglects development. ...d5 strikes immediately, and after the queen check Black is comfortable.",
        moves: "e4 e5 Nf3 Nc6 c3 d5 Qa4 Nf6 Nxe5 Bd6 Nxc6 bxc6 d3 O-O Be2 Re8",
        notes: {
          4: "The Ponziani. The move does nothing for development, which is the clue to the answer.",
          5: "...d5! Strike at once, before White gets d4 in.",
          6: "The only critical try: White pins the c6 knight to win the e5 pawn.",
          9: "...Bd6 develops and holds the structure together.",
          11: "...bxc6 keeps the pawn mass and opens the b-file.",
          15: "...Re8 and Black has the bishop pair, the open files and easy development for the pawn — more than enough.",
        },
      },
    ],
    traps: [
      {
        name: "Mate in one in the Vienna",
        kind: "forced",
        pre: "e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5",
        bad: "Nf6",
        why: "3...Nxe4 is a real line, but only if you know this position. White's queen hits both e5 and f7, and f7 is defended by the king alone. Retreating the knight blocks nothing: 5.Qxf7 is mate. So is 4...Nxc3?? and so is 4...Nxf2??. Exactly one move holds the position together.",
        pun: "Qxf7#",
        best: "Nd6",
        bestWhy:
          "4...Nd6! is the only move: it blocks the bishop's diagonal and guards f7. After 5.Qxe5+ Qe7 the queens come off and Black is fine. If you cannot remember this, meet 3.Bc4 with 3...Nc6 instead.",
      },
    ],
  },
];
