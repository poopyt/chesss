/* Opponent mistakes you can punish — "sidelines".
   Same schema as traps; the app decides whether an entry is a warning
   (you err) or a drill (they err) from the parity of `pre`.
   `pun` starts with YOUR move and alternates. Every entry was checked
   with Stockfish: the punishment must actually gain ground. */
export const SIDELINES = {
  italian: [
    {
      name: "Grabbing the e4 pawn",
      kind: "forced",
      pre: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5",
      bad: "Nxe4",
      why: "The most common reply below master level: Black defends f7 by counterattacking. It fails because the check comes first \u2014 the king is dragged out to e7, and with the king standing in front of its own pieces White simply builds the centre with d4 and is close to winning.",
      pun: "Bxf7+ Ke7 d4",
      best: "d5",
      bestWhy: "Black had to play 4...d5, blocking the diagonal with tempo.",
    },

    {
      name: "Ignoring the threat with 4...d6",
      kind: "forced",
      pre: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5",
      bad: "d6",
      why: "A perfectly normal-looking developing move that simply loses. Two pieces are already aimed at f7 and ...d6 adds no defender, so the knight crashes through and collects the rook in the corner. In this position every Black move must deal with f7 or it is not a move at all.",
      pun: "Nxf7 Qe7 Nxh8",
      best: "d5",
      bestWhy: "Only 4...d5! meets the threat, by hitting the bishop that makes it work.",
    },

    {
      name: "Developing straight into Nxf7",
      kind: "forced",
      pre: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5",
      bad: "Be7",
      why: "The same lesson, one move more expensive. Black develops a piece and intends to castle next \u2014 except there is no next. The fork on f7 wins the queen or the rook at once, and this is the single most common way a player loses to the Two Knights.",
      pun: "Nxf7 Na5 Nxd8",
      best: "d5",
      bestWhy: "4...d5 is the move. Against 4.Ng5 you counterattack in the centre; you never simply develop.",
    },

    {
      name: "The premature queen sortie",
      kind: "forced",
      pre: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3",
      bad: "Qf6",
      why: "Defending e5 with the queen looks natural and scores well at club level, but it puts the queen on the square the knight wants and hands White a free tempo. d4 opens the centre, e5 then hits the queen, and every White piece improves while Black shuffles her.",
      pun: "d4 exd4 e5 Nxe5 Qe2",
      best: "Nf6",
      bestWhy: "4...Nf6 develops and hits e4 \u2014 the knight, not the queen, belongs on f6.",
    },

    {
      name: "Castling with a loose bishop",
      kind: "forced",
      pre: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4",
      bad: "O-O",
      why: "Castling is almost always right, which is exactly why this one is so easy to play. But the bishop on c5 is attacked by the d4 pawn and castling does nothing about it. Count what is hanging before you castle.",
      pun: "dxc5 Nxe4 Be3",
      best: "exd4",
      bestWhy: "5...exd4 first, resolving the centre; only then castle.",
    },

    {
      name: "The d4 pawn that is not hanging",
      kind: "forced",
      pre: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4",
      bad: "Nxd4",
      why: "It looks like a free pawn defended only once. It is not: after the knights come off, the bishop that recaptures on d4 is taken by the queen, and Black has given a piece for a pawn. Count the whole sequence, not just the first capture.",
      pun: "Nxd4 Bxd4 Qxd4",
      best: "Bb4+",
      bestWhy: "6...Bb4+ is the move \u2014 check first, and only then decide where the pieces belong.",
    },
  ],
  sicilian: [
    {
      name: "When the fork trick actually works",
      kind: "forced",
      pre: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6",
      bad: "c3",
      why: "This is the mirror image of the trap you must avoid. Against 5.Nc3 the capture on e4 loses a piece; but if White plays a quiet move instead and leaves e4 guarded only once, ...Nxe4 is simply a free pawn. The whole skill is checking whether the c3 knight is actually there.",
      pun: "Nxe4 Bb5+ Bd7",
      best: "Nc3",
      bestWhy: "White has to play 5.Nc3, the one move that defends e4 a second time.",
    },

    {
      name: "Leaving e4 loose with b3",
      kind: "forced",
      pre: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6",
      bad: "b3",
      why: "The same idea again, and worth drilling until it is automatic: any fifth move that is not Nc3 leaves the e4 pawn attacked twice and defended once. Take it, meet the check with a piece, and you are a healthy pawn up.",
      pun: "Nxe4 Bb5+ Nd7",
      best: "Nc3",
      bestWhy: "Only 5.Nc3 holds the pawn.",
    },

    {
      name: "Weakening with 5.f3",
      kind: "positional",
      pre: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6",
      bad: "f3",
      why: "White wants an English Attack set-up but plays f3 a move too early, before Nc3. Without the knight on c3 the centre is soft, so ...e5 hits the d4 knight with tempo and Black takes a full share of the centre for free.",
      pun: "e5 Bb5+ Bd7",
      best: "Nc3",
      bestWhy: "5.Nc3 first; f3 belongs in the position only once the knight defends e4 and covers d5.",
    },

    {
      name: "The Wing Gambit",
      kind: "positional",
      pre: "e4 c5",
      bad: "b4",
      why: "White offers a wing pawn to deflect your c-pawn and build a big centre. Take it \u2014 declining hands over the space for free. When the pawn is chased with a3, the answer is the classical one: meet a flank attack with a strike in the centre.",
      pun: "cxb4 a3 d5",
      best: "Nf3",
      bestWhy: "The sound moves are 2.Nf3, 2.Nc3 and 2.c3; the wing gambit gives away a pawn for too little.",
    },
  ],
  kid: [
    {
      name: "Forgetting the bishop on g5",
      kind: "forced",
      pre: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 d5 a5 Bg5 h6",
      bad: "Nd2",
      why: "White plays the standard manoeuvring move and misses that 8...h6 attacked the bishop. This is the commonest way to lose a piece in the Petrosian: the bishop came to g5 to pin the f6 knight, ...h6 asked it the question, and the answer has to be Bh4, Be3 or Bxf6 — not another developing move. 9.O-O drops the piece in exactly the same way.",
      pun: "hxg5 c5 Nfd7",
      best: "Bh4",
      bestWhy: "9.Bh4 keeps the pin on f6, which is the whole point of the variation.",
    },

    {
      name: "The same bishop, another variation",
      kind: "forced",
      pre: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5 c5 d5 h6",
      bad: "Nf3",
      why: "The Averbakh bishop stands on g5 for the same reason and is just as loose. Once ...h6 hits it, it must move; developing instead hands over a piece. Take it, and when the knight recaptures, ...e5! attacks it again so the material stays won.",
      pun: "hxg5 Nxg5 e5",
      best: "Bf4",
      bestWhy: "8.Bf4 is the main line — the bishop keeps an eye on d6 from a square where nothing attacks it.",
    },

    {
      name: "The sacrifice on g5 that does not work",
      kind: "forced",
      pre: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 Be3 Ng4 Bg5 f6 Bh4 g5",
      bad: "Nxg5",
      why: "It looks like the standard refutation: the g4 knight is loose, the black king is airy, and two white pieces point at the kingside. But 10...fxg5 11.Bxg4 gxh4 leaves Black a piece up, and the bishop that was doing all the work is the one that disappears. 10.Bxg5 and 10.dxe5 lose material the same way.",
      pun: "fxg5 Bxg4 gxh4",
      best: "Bg3",
      bestWhy: "10.Bg3 or 10.h3 — the bishop simply steps back and remains useful on the b8–h2 diagonal.",
    },

    {
      name: "The c4 pawn really is hanging",
      kind: "forced",
      pre: "d4 Nf6 c4 g6 Nc3 Bg7 Nf3 d6 g3 O-O Bg2 Nc6 O-O a6 d5 Na5",
      bad: "Bd2",
      why: "The knight went to a5 for one reason: it attacks c4. Any developing move that does not deal with the pawn simply loses it, and the bishop then has to crawl back to c1 having achieved nothing. 9.Ng5, 9.Qc2, 9.Nd4 and 9.e4 all drop the pawn as well, which is precisely why the main lines are 9.Nd2 and 9.b3.",
      pun: "Nxc4 Bc1 Bd7",
      best: "Nd2",
      bestWhy:
        "9.Nd2 defends c4 and heads for c4 or b3 itself — the main line, and the reason Black's knight so often has to come back.",
    },

    {
      name: "Grabbing e5 in the Bayonet",
      kind: "forced",
      pre: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 b4 Nh5",
      bad: "Nxe5",
      why: "The e5 pawn looks loose because the knight has left f6, but it is defended by the bishop on g7 and White is simply giving away a piece. Recapture with the bishop: 10...dxe5? allows 11.Bxh5 gxh5 12.Qxh5, when White has two pawns and an attack for the piece, while after 10...Bxe5 nothing is hanging and Black is a clean piece up.",
      pun: "Bxe5 Bd2 Nf4",
      best: "c5",
      bestWhy:
        "White should get on with the queenside plan — 10.c5, 10.Re1 or 10.Nd2, all of which leave e5 well alone.",
    },

    {
      name: "Blocking your own defender",
      kind: "forced",
      pre: "d4 Nf6 c4 g6 Nc3 Bg7 Nf3 d6 g3 O-O Bg2 Nbd7 O-O e5 e4 exd4 Nxd4 Re8",
      bad: "Nf3",
      why: "The e4 pawn is defended twice — by the knight on c3 and by the bishop on g2 down the long diagonal. Retreating the knight to f3 stands it in the bishop's way, so e4 is defended once and attacked twice: 10...Nxe4 11.Nxe4 Rxe4 wins a clean pawn, and the rook cannot be chased because White's own knight blocks the diagonal it would be chased down.",
      pun: "Nxe4 Nxe4 Rxe4",
      best: "h3",
      bestWhy:
        "10.h3 is the main line: it stops ...Bg4 and leaves the g2 bishop's diagonal open, so e4 stays defended twice.",
    },
  ],
  "italian-black": [
    {
      name: "4.Ng5 — the move that hangs a knight",
      kind: "forced",
      pre: "e4 e5 Nf3 Nc6 Bc4 Bc5",
      bad: "Ng5",
      why: "Against 3...Nf6 the knight jump to g5 is a real attack. Against 3...Bc5 it is a blunder: nothing defends the knight and the queen simply takes it. This is the single biggest practical reason to answer 3.Bc4 with the bishop — club players reach for Ng5 on autopilot.",
      pun: "Qxg5 O-O Qg6",
      best: "c3",
      bestWhy: "4.c3, 4.d3 and 4.O-O are all normal. Against a bishop on c5, Ng5 is never a threat.",
    },

    {
      name: "The Jerome Gambit (4.Bxf7+)",
      kind: "forced",
      pre: "e4 e5 Nf3 Nc6 Bc4 Bc5",
      bad: "Bxf7+",
      why: "A nineteenth-century joke that is still played in blitz: White throws in a bishop and a knight to drag the king out. Take both. After 4...Kxf7 5.Nxe5+ Nxe5 the king walks back to safety and Black is a piece up for one pawn — the only way to go wrong is to decline.",
      pun: "Kxf7 Nxe5+ Nxe5",
      best: "c3",
      bestWhy: "Anything sensible. The sacrifice is unsound against the simplest defence.",
    },

    {
      name: "4.Nxe5 — e5 is defended twice",
      kind: "forced",
      pre: "e4 e5 Nf3 Nc6 Bc4 Bc5",
      bad: "Nxe5",
      why: "This wins a pawn in many openings because d4 comes next, forking the knight and the bishop. Here it does not: the bishop on c5 already guards d4. After 4...Nxe5 5.d4 Bb4+! Black keeps the piece with check, and the fork never happens.",
      pun: "Nxe5 d4 Bb4+",
      best: "d3",
      bestWhy: "4.d3 or 4.c3 — the e5 pawn cannot be won while a bishop sits on c5.",
    },

    {
      name: "Recapturing on d4 with the knight",
      kind: "forced",
      pre: "e4 e5 Nf3 Nc6 Bc4 Bc5 d4 exd4",
      bad: "Nxd4",
      why: "Two black pieces hit d4: the knight on c6 and the bishop on c5. Recapturing walks into 5...Bxd4, and now 6.Qxd4?? loses the queen to 6...Nxd4. White has to give the pawn back instead, and Black is a clean piece up in the line played here.",
      pun: "Bxd4 e5 Bxe5",
      best: "c3",
      bestWhy:
        "5.c3 (the Italian Gambit) or 5.O-O (the Scotch Gambit) — White must play for development, not for the pawn.",
    },

    {
      name: "Taking on d4 with the queen",
      kind: "forced",
      pre: "e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d4 Bxd4",
      bad: "Qxd4",
      why: "The bishop has just taken on d4 and White recaptures with the queen — forgetting that the e5 pawn is also looking at d4. 6...exd4 wins the queen for a bishop. The knight recapture 6.Nxd4 is the move, and then Black is only slightly better.",
      pun: "exd4 e5 Ne4",
      best: "Nxd4",
      bestWhy: "6.Nxd4 keeps material level; the resulting position is comfortable for Black but perfectly playable.",
    },

    {
      name: "5.Nxe5 in the Giuoco Piano",
      kind: "forced",
      pre: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6",
      bad: "Nxe5",
      why: "The same miscounting one move later, and now with c3 played it looks even more tempting because d4 is supported. It still fails: 5...Nxe5 6.d4 Nxc4! takes the bishop before the fork lands, and the knight on c4 is defended in time.",
      pun: "Nxe5 d4 Nxc4",
      best: "d4",
      bestWhy: "5.d4 straight away is the main line; the pawn on e5 is not available.",
    },
  ],
  "e5-answers": [
    {
      name: "Taking on e5 with a bishop on c5",
      kind: "forced",
      pre: "e4 e5 f4 Bc5",
      bad: "fxe5",
      why: "The reason to decline the King's Gambit with 2...Bc5. White grabs the pawn and the e1–h4 diagonal is open: 3...Qh4+ 4.g3 Qxe4+ picks up the rook on h1 next, and the white king will never castle. Club players take on e5 here without thinking.",
      pun: "Qh4+ g3 Qxe4+",
      best: "Nf3",
      bestWhy: "3.Nf3 stops the check first — the only sensible move once the bishop sits on c5.",
    },

    {
      name: "Grabbing e5 in the Four Knights",
      kind: "forced",
      pre: "e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O",
      bad: "Nxe5",
      why: "The symmetry makes this look safe: White takes a pawn and expects to regain the piece with d4 or Nxc6. Neither works with the bishop on b4 pinning the c3 knight — after 6...Nxe5 Black is simply a piece up for a pawn.",
      pun: "Nxe5 f4 Nc6",
      best: "d3",
      bestWhy: "6.d3 is the main line. In the Four Knights the e5 pawn is never free.",
    },

    {
      name: "Developing into ...Bxd4 in the Scotch",
      kind: "forced",
      pre: "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5",
      bad: "Bc4",
      why: "The most natural developing move in the position loses a piece. The knight on d4 is attacked twice — by the bishop on c5 and the knight on c6 — and defended only by the queen, so 5...Bxd4 wins material whatever White does next. It is the same pattern that punishes 5.Nxd4 in the Italian.",
      pun: "Bxd4 Qh5 Qf6",
      best: "Be3",
      bestWhy: "5.Be3 is the main line: it defends d4 a second time before developing the other bishop.",
    },
  ],
};
