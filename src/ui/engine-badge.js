/* The engine badge in the header, and its retry button. */
import { Analyzer } from "../analyzer.js";

export function initEngineBadge(onReady) {
  const badge = document.getElementById("eng-badge");
  const retry = document.getElementById("eng-retry");
  Analyzer.onStatus(({ ready, kind, name }) => {
    if (badge) {
      badge.textContent =
        "engine: " + (ready ? (kind === "sf" ? name || "Stockfish" : "built-in (offline)") : "starting…");
      badge.className = ready ? (kind === "sf" ? "ok" : "warn") : "";
    }
    if (retry) retry.style.display = ready && kind !== "sf" ? "inline-block" : "none";
  });
  if (retry)
    retry.onclick = () => {
      retry.style.display = "none";
      Analyzer.retry();
      Analyzer.onReady(onReady);
    };
}
