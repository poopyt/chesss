/* Additional variations, merged into the two focus openings. */
export const MORE = {
  italian: [
    {
      id: "it-4d3-nc3",
      name: "Pianissimo: 4.d3 with Nc3",
      eco: "C50",
      v: "⩲",
      gist: "White develops the queen's knight to c3 instead of playing c3 — less common, but it keeps d4 in reserve and eyes d5.",
      moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 Nc3 d6 Bg5 h6 Bh4 g5 Bg3 Bg4 h3 Bxf3 Qxf3 Nd4",
      notes: {
        6: "The move-order alternative: d3 first, keeping c3 free for a knight.",
        10: "Pinning the knight to fight for d5.",
        13: "Gaining space and driving the bishop back \u2014 committal, since the black king will struggle to find a home.",
        19: "...Nd4 forks the queen's attention and grabs the outpost. Roughly balanced and very unlike the usual quiet Italian.",
      },
    },

    {
      id: "it-4d3-modern",
      name: "Pianissimo: a4 and Nbd2 plan",
      eco: "C50",
      v: "⩲",
      gist: "The elite treatment: restrain ...b5 with a4, tuck the bishop on a2, and manoeuvre the knight to g3.",
      moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 a6 Bb3 Ba7 Nbd2 d6 h3 O-O O-O Ne7 Re1 Ng6 Nf1 c6 Ng3 d5",
      notes: {
        9: "...a6 and ...Ba7 is Black's standard modern scheme, sidestepping any Bxf7 ideas in advance.",
        12: "The knight starts its journey to g3 or e3.",
        17: "Black mirrors: the knight goes to g6 to support ...f5 or ...Nf4.",
        23: "...d5 at last. Everything in the Pianissimo revolves around whether Black achieves this break under good circumstances.",
      },
    },

    {
      id: "it-paris",
      name: "Giuoco Piano: 4...d6 (Paris)",
      eco: "C53",
      v: "⩲",
      gist: "Black props up e5 before developing the knight, avoiding the whole 5.d4 exd4 complex.",
      moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 d6 d4 exd4 cxd4 Bb6 Nc3 Nf6 O-O O-O h3 h6 Re1 Re8",
      notes: {
        7: "Solid. Black declines the sharp lines and keeps a compact structure.",
        11: "The bishop steps back before it is hit by d4\u2013d5.",
        19: "White has the classical centre and a small pull; Black is passive but has no weaknesses at all.",
      },
    },

    {
      id: "it-qe7",
      name: "Giuoco Piano: 4...Qe7",
      eco: "C53",
      v: "=",
      gist: "An old defence: the queen defends e5 so the bishop never has to retreat with tempo.",
      moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Qe7 d4 Bb6 O-O Nf6 Re1 d6 a4 a6 h3 O-O Na3 Nd8",
      notes: {
        7: "...Qe7 supports e5 a second time so that d4 can simply be met by ...Bb6 with no loss of time.",
        9: "The bishop retreats voluntarily and keeps the a7\u2013g1 diagonal.",
        18: "Na3 heads for c4 to challenge the bishop \u2014 the standard regrouping when c3 is occupied by a pawn.",
        19: "...Nd8 looks passive but the knight is heading for e6 to guard the dark squares.",
      },
    },

    {
      id: "it-fourknights",
      name: "Four Knights Italian (4.Nc3)",
      eco: "C50",
      v: "=",
      gist: "Both sides develop everything naturally. Quiet, symmetrical and much less theoretical than 4.c3.",
      moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 Nc3 Nf6 d3 d6 Bg5 h6 Bxf6 Qxf6 Nd5 Qd8 c3 a6 O-O Ba7",
      notes: {
        6: "Developing rather than preparing d4. White gives up on the big centre and plays for piece pressure.",
        10: "The pin, aiming to trade off the defender of d5.",
        14: "The knight occupies the hole immediately. Black must be careful not to let it settle permanently.",
        19: "Balanced. White's outpost on d5 offsets Black's bishop pair.",
      },
    },

    {
      id: "it-scotchgambit",
      name: "Scotch Gambit (4.d4 exd4)",
      eco: "C44",
      v: "∞",
      gist: "White offers the centre pawn for rapid development, aiming at f7 with Ng5 and Bxf7.",
      moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 d4 exd4 Ng5 Nh6 Nxf7 Nxf7 Bxf7+ Kxf7 Qh5+ g6 Qxc5 d6 Qb5 Re8",
      notes: {
        7: "Taking with the pawn transposes to the Scotch Gambit \u2014 sharper than 4...Bxd4.",
        8: "Immediately going after f7 before Black can consolidate.",
        9: "...Nh6 is the resilient defence; ...Ne5 and ...Nh6 are both playable.",
        13: "The king is exposed but the extra material is real.",
        19: "White regains the piece and stands slightly better, but Black's king marches to safety and the game continues.",
      },
    },

    {
      id: "it-2kn-scotchgambit",
      name: "Two Knights: 4.d4 (Scotch Gambit)",
      eco: "C55",
      v: "=",
      gist: "An open, forcing sequence where Black returns the pawn to develop with tempo.",
      moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 O-O Nxe4 Re1 d5 Bxd5 Qxd5 Nc3 Qa5 Nxe4 Be6 Bg5 Bd6",
      notes: {
        6: "d4 rather than Ng5. This is the modern, positional way to meet the Two Knights.",
        8: "Castling and ignoring the pawn \u2014 development is the currency here.",
        11: "The key resource. Black blocks the file and returns material.",
        19: "White has a lead in development for the pawn; Black is solid. Theory calls it equal with accurate play.",
      },
    },

    {
      id: "it-2kn-knorre",
      name: "Two Knights: Knorre Variation",
      eco: "C58",
      v: "=",
      gist: "After 8.Be2 Black hits back with ...e4, gaining space and driving the knight around.",
      moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5 Bd6 d4 exd3 Nxd3 Qc7",
      notes: {
        14: "Be2 rather than Bd3 \u2014 the bishop is passive but out of reach of ...c5\u2013c4 ideas.",
        15: "...h6 first, taking g5 away permanently.",
        17: "The point of Black's whole set-up: space, and the knight is pushed to e5 where it can be challenged.",
        21: "Capturing en passant to open lines for the pieces. Black has full compensation for the pawn.",
      },
    },

    {
      id: "it-2kn-kieseritzky",
      name: "Two Knights: 6.d3 (Kieseritzky)",
      eco: "C58",
      v: "=",
      gist: "White declines to check on b5 and simply defends the bishop, keeping the extra pawn quietly.",
      moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 d3 h6 Nf3 e4 Qe2 Nxc4 dxc4 Be7 Nd4 O-O",
      notes: {
        10: "Modest. White holds the pawn and invites Black to prove the compensation.",
        13: "...e4 gains space and the initiative, exactly as in the Knorre.",
        15: "Trading off White's best piece, at the cost of repairing White's pawn structure.",
        19: "Black has the freer game and the initiative; White has an extra pawn and a solid position.",
      },
    },

    {
      id: "it-traxler-sac",
      name: "Traxler: 5.Nxf7 Bxf2+",
      eco: "C57",
      v: "∞",
      gist: "The line that made the Traxler famous: Black gives everything for an attack on the exposed king.",
      moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Nxf7 Bxf2+ Kxf2 Nxe4+ Kg1 Qh4 g3 Nxg3 hxg3 Qxg3+ Kf1 Rf8",
      notes: {
        8: "Taking the rook. This is the greedy move; 5.Bxf7+ is the safe route to an edge.",
        9: "The counter-sacrifice, and the whole point of the Traxler. Black ignores material entirely.",
        12: "Kg1 is the critical retreat. Kg3?? and Ke3 both lose quickly.",
        19: "Black has given a bishop and a knight and is a rook down, and still has a raging attack. Theory says it should end in a draw \u2014 over the board it rarely does.",
      },
    },

    {
      id: "it-bird",
      name: "Blackburne Shilling as a real line",
      eco: "C50",
      v: "⩲",
      gist: "3...Nd4 is objectively dubious, but if White declines correctly it becomes a playable if slightly worse game.",
      moves: "e4 e5 Nf3 Nc6 Bc4 Nd4 Nxd4 exd4 O-O Ne7 d3 c6 f4 d5 exd5 Nxd5 Bb3 Be7",
      notes: {
        5: "The Shilling. The point is the trap after 4.Nxe5?; the sound answer is to trade or to play c3.",
        6: "Trading immediately is simple and good.",
        12: "White grabs kingside space; Black must complete development quickly.",
        17: "White is comfortably better \u2014 more space, better structure. This is what happens when the trap does not work.",
      },
    },

    {
      id: "it-evans-lasker",
      name: "Evans Gambit: Lasker's Defence",
      eco: "C52",
      v: "=",
      gist: "Lasker's antidote: return the pawn immediately, trade queens, and reach a sound endgame.",
      moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 d6 Qb3 Qd7 dxe5 Bb6 Nbd2 Na5 Qc2 Nxc4 Nxc4 dxe5",
      notes: {
        11: "...d6 rather than ...exd4. Black shores up the centre and prepares to give the pawn back.",
        12: "Qb3 hits f7 and b7 as usual.",
        13: "...Qd7 is Lasker's move \u2014 unattractive but it holds everything.",
        21: "Material is level and the queens will come off. White has no attack, which is exactly why Lasker played it.",
      },
    },

    {
      id: "it-evans-countergambit",
      name: "Evans Countergambit (4...d5)",
      eco: "C51",
      v: "∞",
      gist: "Black refuses the pawn and offers one of his own to blow the centre open.",
      moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 d5 exd5 Nxb4 O-O Nf6 Nxe5 Bd6 Bb5+ Bd7 Nxd7 Nfxd7 d4 O-O c3 Nxd5",
      notes: {
        7: "Meeting a wing attack with a central counter \u2014 the principle applies even in gambits.",
        9: "...Nxb4 grabs the pawn back and threatens the fork on c2.",
        13: "White hits e5 and Black must react precisely.",
        17: "Recapture with the f6 knight, not the b4 one: after 9...Nbxd5?? 10.Nxf6+ is a discovered double check from the b5 bishop, and only the king may move.",
        21: "...Nxd5 recaptures the pawn and centralises; material is level. A genuine fight with both kings safe.",
      },
    },

    {
      id: "it-hungarian-d4",
      name: "Hungarian Defence: main line",
      eco: "C50",
      v: "⩲",
      gist: "Black's most solid decline. White takes the centre; Black plays a Spanish-style regrouping.",
      moves: "e4 e5 Nf3 Nc6 Bc4 Be7 d4 d6 dxe5 dxe5 Qxd8+ Bxd8 Nc3 Nf6 Bg5 Be6 Bxe6 fxe6 O-O-O Ke7",
      notes: {
        5: "The Hungarian. Black avoids the f7 tactics entirely.",
        8: "Trading in the centre and heading straight for an endgame.",
        11: "Queens off by move six \u2014 exactly the game Black is playing for.",
        19: "A dry endgame where White has slightly the better structure. Black's e6 pawn is weak but hard to attack.",
      },
    },
  ],
  sicilian: [
    {
      id: "sic-naj-6g3",
      name: "Najdorf: 6.g3",
      eco: "B90",
      v: "⩲",
      gist: "A modern positional try: the bishop takes the long diagonal and pressures d5 for the whole game.",
      moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 g3 e5 Nde2 Be7 Bg2 O-O O-O b5 h3 Bb7 Nd5 Nbd7",
      notes: {
        10: "g3 aims squarely at the hole on d5 that Black is about to create.",
        11: "Black takes the centre anyway \u2014 that is the Najdorf bargain.",
        12: "Nde2 keeps the knight flexible and heads for g3 or c1\u2013b3.",
        20: "The knight lands on the outpost. Black's whole game is about challenging or tolerating it.",
      },
    },

    {
      id: "sic-naj-6f4",
      name: "Najdorf: 6.f4",
      eco: "B92",
      v: "⇄",
      gist: "White grabs space in the centre and prepares e5 or f5, with the queen coming to f3.",
      moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 f4 e5 Nf3 Nbd7 a4 Be7 Bd3 O-O O-O exf4 Bxf4 Nc5",
      notes: {
        10: "f4 stakes a claim in the centre before developing the bishops.",
        11: "Black strikes at once; leaving White a free hand with f5 would be worse.",
        14: "a4 stops ...b5 \u2014 the same restraining idea as everywhere in the Najdorf.",
        21: "...Nc5 hits e4 and d3 and heads for e6. Black has solved the opening problems.",
      },
    },

    {
      id: "sic-naj-ng4",
      name: "Najdorf: 6.Be3 Ng4",
      eco: "B90",
      v: "⇄",
      gist: "Black chases the bishop immediately rather than playing ...e5. The most forcing answer to the English Attack.",
      moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 Ng4 Bg5 h6 Bh4 g5 Bg3 Bg7 Be2 h5 Bxg4 Bxg4 f3 Bd7",
      notes: {
        11: "Hitting the bishop before White can arrange f3. This is why many players prefer 6.Be2 or 6.h3.",
        12: "Bg5 is the critical square \u2014 the bishop keeps an eye on the kingside.",
        15: "...g5 gains space and traps the bishop on an awkward diagonal, at the cost of king safety.",
        19: "...h5 threatens ...h4 winning the bishop, so White must resolve the tension.",
        23: "Wild and roughly balanced. Both kings will be uncomfortable wherever they go.",
      },
    },

    {
      id: "sic-dragon-levenfish",
      name: "Dragon: Levenfish Attack",
      eco: "B71",
      v: "=",
      gist: "An immediate 6.f4, hoping for a quick e5 push. Black must know the antidote or be crushed.",
      moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 f4 Nc6 Nxc6 bxc6 e5 Nd7 exd6 exd6 Be3 Be7",
      notes: {
        10: "The Levenfish. The threat of e5 is real \u2014 6...Bg7? 7.e5! is exactly what White wants.",
        11: "...Nc6! is the refutation of the crude plan, hitting d4 first.",
        14: "e5 anyway, but now it is not dangerous.",
        19: "Black's structure is damaged but the bishops are strong and the position is level.",
      },
    },

    {
      id: "sic-rauzer-be7",
      name: "Richter\u2013Rauzer: 7...Be7",
      eco: "B67",
      v: "⇄",
      gist: "Black develops modestly and trades on d4 to relieve the pressure before White's attack gathers.",
      moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bg5 e6 Qd2 Be7 O-O-O O-O f4 Nxd4 Qxd4 Qa5 Bc4 Bd7",
      notes: {
        13: "Simple development instead of the sharp ...a6 lines.",
        16: "f4 prepares e5 and opens lines towards the black king.",
        17: "Trading knights to reduce the attackers \u2014 the standard defensive method in the Rauzer.",
        19: "...Qa5 pins nothing but pressures the a-file and supports ...Rfc8. Sharp play on opposite wings.",
      },
    },

    {
      id: "sic-pin",
      name: "Pin Variation",
      eco: "B40",
      v: "∞",
      gist: "Black pins the c3 knight at once. Ambitious and slightly loose, but genuinely dangerous.",
      moves: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nf6 Nc3 Bb4 e5 Nd5 Bd2 Nxc3 bxc3 Be7 Qg4 O-O Bd3 f5 exf6 Bxf6",
      notes: {
        9: "The Pin Variation. Black attacks the knight that guards both d5 and e4.",
        10: "White gains space and kicks the knight before Black consolidates.",
        16: "Qg4 hits g7 immediately and is the reason this line is considered risky.",
        19: "...f5 is the standard answer: block the queen's diagonal with tempo rather than defending g7 passively.",
        21: "Black has doubled pawns but active bishops and a safe king. White must prove the attack is real.",
      },
    },

    {
      id: "sic-dragon-nxd4",
      name: "Dragon: 9.O-O-O Nxd4",
      eco: "B76",
      v: "=",
      gist: "Black trades knights immediately rather than committing to ...d5. Solid and less forcing.",
      moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 O-O-O Nxd4 Bxd4 Be6 Kb1 Qc7 h4 Rfc8",
      notes: {
        17: "Removing a key attacker before White plays h4\u2013h5.",
        19: "...Be6 develops and eyes a2; the bishop is heading for c4 in some lines.",
        20: "Kb1 is standard prophylaxis in every Sicilian with long castling \u2014 it steps off the c-file and the a7\u2013g1 diagonal.",
        23: "Both sides are fully mobilised. The race is on, but Black's is a move faster than in the 9.Bc4 lines.",
      },
    },

    {
      id: "sic-sveshnikov-be7",
      name: "Sveshnikov: 9...Be7",
      eco: "B33",
      v: "=",
      gist: "Instead of the doubled f-pawns, Black keeps the structure clean and accepts the knight on d5.",
      moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Nd5 Be7 Bxf6 Bxf6 c3 O-O Nc2 Bg5",
      notes: {
        16: "Nd5 first, before trading on f6.",
        17: "...Be7 keeps the pawns intact \u2014 the modern preference over allowing ...gxf6.",
        20: "c3 secures d4 and gives the a3 knight a route home via c2.",
        23: "...Bg5 heads for e3 or offers a trade. Black is solid; the whole battle is over the d5 outpost.",
      },
    },

    {
      id: "sic-taimanov-g3",
      name: "Taimanov: Fianchetto (6.g3)",
      eco: "B46",
      v: "⩲",
      gist: "White fianchettoes to fight for d5 from a distance. Quiet, strategic, and hard to play against.",
      moves: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 g3 a6 Bg2 Nf6 O-O Be7 Re1 O-O Nxc6 bxc6 e5 Nd5",
      notes: {
        10: "The fianchetto system, popularised at elite level. The bishop presses on the long diagonal.",
        18: "Trading on c6 to fix Black's structure before advancing.",
        20: "e5 gains space and denies f6 to the knight.",
        21: "...Nd5 blocks and blockades. White retains a small pull but Black is very solid.",
      },
    },

    {
      id: "sic-kan-bc5",
      name: "Kan: 5.Bd3 Bc5",
      eco: "B42",
      v: "=",
      gist: "Black develops the bishop actively to hit d4 and provoke a concession.",
      moves: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Bc5 Nb3 Ba7 Qe2 Nc6 Be3 d6 Nc3 Nf6 O-O O-O Rad1 Qc7",
      notes: {
        9: "...Bc5 immediately, before White can play c4 and clamp down.",
        10: "The knight must move; Nb3 keeps the queenside flexible.",
        11: "...Ba7 preserves the bishop on its best diagonal, as in the Italian.",
        21: "A full Scheveningen-style structure with the bishop outside the pawn chain. Comfortable for Black.",
      },
    },

    {
      id: "sic-okelly",
      name: "O'Kelly Variation",
      eco: "B28",
      v: "=",
      gist: "2...a6 is a clever move-order trick: it makes the Open Sicilian unattractive and steers White into quieter waters.",
      moves: "e4 c5 Nf3 a6 c3 d5 exd5 Qxd5 d4 Nf6 Be2 e6 O-O Nc6 c4 Qd8 d5 exd5 cxd5 Nb4",
      notes: {
        3: "The O'Kelly. The point: 3.d4?! cxd4 4.Nxd4 e5! is already comfortable for Black, so White usually avoids the open lines.",
        4: "So White transposes into an Alapin instead.",
        16: "White gains space with the passed d-pawn.",
        19: "...Nb4 blockades the pawn and eyes d3 and c2. Balanced, with an unusual structure.",
      },
    },

    {
      id: "sic-nimzowitsch",
      name: "Nimzowitsch Variation (2...Nf6)",
      eco: "B29",
      v: "⩲",
      gist: "Provoking e5 in Alekhine style. Rare, sharp, and it takes the opponent straight out of preparation.",
      moves: "e4 c5 Nf3 Nf6 e5 Nd5 Nc3 e6 Nxd5 exd5 d4 Nc6 dxc5 Bxc5 Qxd5 Qb6 Bc4 Bxf2+ Ke2 O-O",
      notes: {
        3: "Attacking e4 immediately and inviting the pawn forward.",
        6: "The critical test \u2014 White challenges the knight at once.",
        14: "Grabbing the pawn. This is the line Black must be ready for.",
        17: "...Bxf2+ is the point: Black gives a piece for a raging attack on the king in the centre. Extremely double-edged.",
      },
    },

    {
      id: "sic-rossolimo-d6",
      name: "Rossolimo: 3...d6",
      eco: "B30",
      v: "⩲",
      gist: "Black keeps a Spanish-style structure. White retreats the bishop and plays a slow build-up.",
      moves: "e4 c5 Nf3 Nc6 Bb5 d6 O-O Bd7 Re1 Nf6 c3 a6 Bf1 Bg4 d3 e6 Nbd2 Be7 h3 Bh5",
      notes: {
        5: "...d6 supports e5 and prepares ...Bd7 without conceding the doubled pawns.",
        10: "c3 and Bf1 \u2014 White treats it exactly like a Ruy L\u00f3pez, aiming for d4 later.",
        12: "Bf1 rather than Bxc6. The bishop returns home to be redeployed on the a2\u2013g8 diagonal.",
        19: "A slow manoeuvring game. White has a nagging space edge and no risk.",
      },
    },

    {
      id: "sic-moscow-nd7",
      name: "Moscow: 3...Nd7",
      eco: "B51",
      v: "⩲",
      gist: "Black keeps the bishop pair by blocking with the knight, at the cost of some flexibility.",
      moves: "e4 c5 Nf3 d6 Bb5+ Nd7 d4 cxd4 Qxd4 a6 Bxd7+ Bxd7 Bg5 e6 Nc3 Ne7 O-O-O Nc6 Qd2 Be7",
      notes: {
        5: "...Nd7 avoids the trade of light-squared bishops but blocks the c8 bishop for a while.",
        8: "Here Qxd4 is good: the black knight on d7 cannot chase the queen with tempo.",
        15: "...Ne7 heads for c6 to hit the queen and gain the tempo back.",
        19: "White is slightly better with the safer structure and easier development.",
      },
    },

    {
      id: "sic-grandprix-bc4",
      name: "Grand Prix: 5.Bc4 and f5",
      eco: "B23",
      v: "∞",
      gist: "The old attacking recipe: bishop to c4, then f5 to rip open the kingside.",
      moves: "e4 c5 Nc3 Nc6 f4 g6 Nf3 Bg7 Bc4 e6 f5 Nge7 fxe6 fxe6 d3 O-O O-O d5 Bb3 Na5",
      notes: {
        8: "Bc4 with f5 to follow is the classic 1980s treatment.",
        10: "The thrust. White opens the f-file at the cost of the centre.",
        13: "After the exchanges Black's e6 pawn is weak but the position is open for the bishops.",
        19: "...Na5 challenges the bishop that makes White's attack work. Sharp and unclear.",
      },
    },

    {
      id: "sic-closed-nge2",
      name: "Closed Sicilian: Nge2 systems",
      eco: "B25",
      v: "=",
      gist: "White develops the king's knight to e2 to keep f4 free and support the d5 push.",
      moves: "e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6 Nge2 e6 O-O Nge7 Be3 O-O Qd2 Rb8 f4 b5",
      notes: {
        10: "Nge2 rather than Nf3, keeping the f-pawn free for the attack.",
        13: "...Nge7 supports d5 and keeps the long diagonal clear.",
        17: "...Rb8 and ...b5 is Black's counterplay \u2014 a queenside pawn storm mirroring White's kingside one.",
        19: "Both sides attack on opposite wings. Understanding beats memory in this structure.",
      },
    },

    {
      id: "sic-alapin-nf3",
      name: "Alapin: 4.Nf3 systems",
      eco: "B22",
      v: "=",
      gist: "White delays d4 and plays Bc4 and Bb3 first, keeping the option of a quieter game.",
      moves: "e4 c5 c3 Nf6 e5 Nd5 Nf3 Nc6 Bc4 Nb6 Bb3 d5 exd6 Qxd6 O-O Be6 Na3 Rd8 Ng5 Bxb3",
      notes: {
        6: "Nf3 first, keeping d4 in reserve.",
        11: "...d5 and the en passant capture frees Black's position completely.",
        16: "Na3 heads for c4 or b5 with tempo on the queen.",
        17: "...Rd8 uses the file the queen vacated; note that ...Be7 is impossible while the e-pawn sits at home.",
        19: "Balanced. Black has resolved the centre and stands comfortably.",
      },
    },

    {
      id: "sic-morra-d3",
      name: "Smith\u2013Morra Declined (3...d3)",
      eco: "B21",
      v: "=",
      gist: "Giving the pawn straight back to kill the gambit's momentum. White gets a small edge and no attack.",
      moves: "e4 c5 d4 cxd4 c3 d3 Bxd3 Nc6 Nf3 d6 O-O Nf6 h3 g6 Bf4 Bg7 Nbd2 O-O Re1 Nh5",
      notes: {
        5: "...d3 returns the pawn immediately. White's bishop reaches d3 in one move but there are no open files.",
        13: "...g6 heads for a Dragon-style set-up without any of the theory.",
        19: "...Nh5 challenges the bishop. Black is completely fine \u2014 which is why this is the practical choice against unprepared Morra players.",
      },
    },

    {
      id: "sic-accel-ng4",
      name: "Accelerated Dragon: the ...Ng4 trick",
      eco: "B36",
      v: "=",
      gist: "Black's standard equalising device against the Maróczy Bind: trade a pair of minor pieces with tempo.",
      moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 c4 Bg7 Be3 Nf6 Nc3 Ng4 Qxg4 Nxd4 Qd1 Ne6 Qd2 d6 Be2 Bd7",
      notes: {
        13: "The trick. Because the bishop on e3 is loose, Black wins a tempo on the queen.",
        14: "Forced \u2014 the alternative loses the bishop pair for nothing.",
        17: "...Ne6 heads for d4 or c5 and eyes the dark squares.",
        21: "Black has relieved the cramp and is close to equal. This is the main reason Maróczy players prefer other move orders.",
      },
    },
  ],
};
