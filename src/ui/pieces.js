/* Board pieces, drawn from the <symbol> set in index.html. */

export const PNAME = { 1: "pawn", 2: "knight", 3: "bishop", 4: "rook", 5: "queen", 6: "king" };
/* Pieces come from the <symbol> set at the top of the document rather than
   from Unicode chess characters: mobile browsers hand U+265F and friends to
   the colour emoji font, which paints them black whatever the CSS says. */
export function pieceSvg(type, white) {
  return (
    '<svg class="pc ' +
    (white ? "w" : "b") +
    '" viewBox="0 0 45 45" role="img" aria-label="' +
    (white ? "white " : "black ") +
    PNAME[type] +
    '"><use href="#pc' +
    type +
    '"/></svg>'
  );
}
