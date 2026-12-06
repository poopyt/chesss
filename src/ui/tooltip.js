/* Hover tips for elements with data-tip (and an optional data-tiptitle).
   Touch devices fire no hover events, so a tap toggles the tip instead. */
import { tip, pane } from "../dom.js";
import { esc } from "../util.js";

let pinned = null;

function showFor(t) {
  const title = t.getAttribute("data-tiptitle");
  tip.innerHTML = (title ? "<b>" + esc(title) + "</b>" : "") + esc(t.getAttribute("data-tip"));
  tip.classList.add("on");
  const r = t.getBoundingClientRect();
  tip.style.left = Math.min(window.innerWidth - 300, Math.max(8, r.left)) + "px";
  tip.style.top = Math.max(8, r.top - 8 - tip.getBoundingClientRect().height) + "px";
}

/* A tip is placed against its row when it opens, so once the page or the rail
   scrolls it points at nothing; and starting a lesson takes a phone to the
   board, where a tip left open would cover the pieces. */
export function hideTip() {
  tip.classList.remove("on");
  pinned = null;
}

export function initTooltips() {
  document.addEventListener("mouseover", (e) => {
    const t = e.target.closest("[data-tip]");
    if (t) showFor(t);
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest("[data-tip]")) tip.classList.remove("on");
  });
  document.addEventListener(
    "touchstart",
    (e) => {
      const t = e.target.closest("[data-tip]");
      if (!t || pinned === t) {
        if (pinned || t) hideTip();
        return;
      }
      showFor(t);
      pinned = t;
    },
    { passive: true },
  );
  window.addEventListener("scroll", hideTip, { passive: true });
  pane.addEventListener("scroll", hideTip, { passive: true });
}
