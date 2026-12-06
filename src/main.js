/* Kibitz: entry point. Importing a module never touches the page by itself;
   everything that wires up the DOM happens here, in this order. */
import { Analyzer } from "./analyzer.js";
import { S } from "./state.js";
import { initBoard, renderBoard, updateEval } from "./ui/board.js";
import { initInteraction } from "./ui/interaction.js";
import { initRail, renderRail } from "./ui/rail.js";
import { initControls, setModeButtons } from "./ui/controls.js";
import { initTooltips } from "./ui/tooltip.js";
import { initEngineBadge } from "./ui/engine-badge.js";
import { setCoach } from "./ui/coach.js";
import { restore } from "./ui/session.js";
import { gRestore } from "./games/run.js";
import { G } from "./games/state.js";

initBoard();
initInteraction();
initRail();
initControls();
initTooltips();

setModeButtons();
renderBoard();
renderRail();
// a neutral placeholder until restore() decides between first-visit / resume / nothing-saved
setCoach(
  "Welcome",
  "Pick an opening on the right. Each opening is taught one variation at a time: first the main line with help, then the same line from memory.",
);
restore();
gRestore();

function onEngineReady() {
  updateEval();
  if (S.tab === "eng") renderRail();
}
initEngineBadge(onEngineReady);
Analyzer.start();
Analyzer.onReady(onEngineReady);

// handles for debugging from the console
window.__K = S;
window.__A = Analyzer;
window.__G = G;
