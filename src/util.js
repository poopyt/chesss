/* Small string helpers. */

export function esc(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}
/* Escape text for a heading that CSS sets in capitals, keeping any moves in
   their own case: capitals turn "3...Nf6" into "3...NF6", which is not a move. */
export const SAN_RE =
  /(?:\b\d+\.(?:\.\.)?)?(?:O-O(?:-O)?|[KQRBN][a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?|[a-h](?:x[a-h])?[1-8](?:=[QRBN])?)[+#]?/g;
export function escMoves(s) {
  return esc(s).replace(SAN_RE, function (m) {
    return '<span class="nc">' + m + "</span>";
  });
}

export function moveLabel(i) {
  return Math.floor(i / 2) + 1 + (i % 2 === 0 ? "." : "...");
}
