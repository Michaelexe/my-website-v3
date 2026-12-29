// Scrolls the page (#root) to an element.
//
// The browser's own smooth scroll is easily cut short, above all on phones: by
// another scroll starting, or by the page changing size. This one looks up
// where the element is on every frame, so it always ends there. It only stops
// early when the visitor scrolls or taps.

const USER_EVENTS = ["wheel", "touchstart", "pointerdown", "keydown"];
// stay on the element for a moment, in case the page is still settling
const SETTLE = 300;

let stop = () => {};

/**
 * What to scroll to for a home-page section: its opening tag, since the section
 * itself starts with a tall gap. The intro is the top of the page.
 */
export function findSection(id) {
  const section = document.getElementById(id);
  if (!section || id === "firstPage") return section;
  return section.querySelector(".HTMLTags") || section;
}

export function getElementTop(element, root) {
  const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  const top =
    element.getBoundingClientRect().top -
    root.getBoundingClientRect().top +
    root.scrollTop -
    margin;
  return Math.max(0, Math.min(top, root.scrollHeight - root.clientHeight));
}

export default function scrollToElement(element) {
  stop();
  const root = document.getElementById("root");
  if (!root || !element) return;

  const from = root.scrollTop;
  const distance = Math.abs(getElementTop(element, root) - from);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const duration = calm ? 0 : Math.min(900, 300 + distance * 0.25);

  let frame = 0;
  let start;
  const end = () => {
    cancelAnimationFrame(frame);
    USER_EVENTS.forEach((type) => window.removeEventListener(type, end));
    stop = () => {};
  };
  const step = (now) => {
    start ??= now;
    // the page was left while scrolling
    if (!element.isConnected) return end();
    const t = duration ? Math.min(1, (now - start) / duration) : 1;
    const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
    const top = from + (getElementTop(element, root) - from) * eased;
    if (Math.abs(root.scrollTop - top) >= 1) root.scrollTop = top;
    if (now - start > duration + SETTLE) return end();
    frame = requestAnimationFrame(step);
  };

  stop = end;
  USER_EVENTS.forEach((type) =>
    window.addEventListener(type, end, { passive: true }),
  );
  frame = requestAnimationFrame(step);
}

/** Drop a scroll in progress, e.g. because another page is opening. */
export function stopScrolling() {
  stop();
}
