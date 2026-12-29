import React, { useLayoutEffect, useRef } from "react";
import { AnimatePresence } from "framer-motion";
import {
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";

import MainPage from "../pages/MainPage/index.js";
import GuitarPage from "../pages/GuitarPage/index.js";
import ProjectPage from "../pages/ProjectPage/index.js";
import { recordPage } from "../hooks/useGoHome";

// How long to keep re-applying the starting scroll position while the page
// finishes laying out (images, swiper, etc.) and can't scroll that far yet.
const RESTORE_TIMEOUT = 700;
// A trackpad keeps sending wheel events for a moment after a swipe. Those left
// over from the last page shouldn't count as scrolling this one.
const WHEEL_GRACE = 300;

// Where the page should start: where it was left, for back/forward; otherwise
// the section a menu link asked for (from a sub-page, or "/#id" in a new tab).
function getStart(location, saved, root) {
  if (typeof saved === "number") return saved;
  const id = location.state?.scrollTo || location.hash.slice(1);
  const section =
    location.pathname === "/" && id ? document.getElementById(id) : null;
  if (!section) return 0;
  return (
    section.getBoundingClientRect().top -
    root.getBoundingClientRect().top +
    root.scrollTop
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const scrollPositionsRef = useRef({});

  useLayoutEffect(() => {
    recordPage(location.pathname);
    const root = document.getElementById("root");
    if (!root) return undefined;
    const scrollPositions = scrollPositionsRef.current;

    // During the transition the outgoing page is still in the DOM. Pop it
    // out of the layout (like framer-motion's "popLayout") so it doesn't
    // push the new page down. Otherwise the restored scroll position lands
    // inside the old page and gets reset once the old page is removed.
    const pages = [...document.querySelectorAll("[data-route-key]")];
    const leaving = pages
      .filter((el) => el.dataset.routeKey !== location.key)
      .map((el) => ({ el, top: el.offsetTop }));
    for (const { el, top } of leaving) {
      el.style.position = "absolute";
      el.style.top = `${top}px`;
      el.style.left = "0";
      el.style.right = "0";
      el.style.zIndex = "0";
      el.style.pointerEvents = "none";
    }

    const saved = scrollPositions[location.key];
    const getTarget = () =>
      getStart(location, navigationType === "POP" ? saved : undefined, root);
    const target = getTarget();
    root.scrollTop = target;

    // While the page settles (swiper grid initialising, images loading) its
    // height can briefly change and clamp the scroll. Keep re-applying the
    // target for a short window, and stop as soon as the user scrolls.
    let rafId = 0;
    let cancelled = false;
    const userEvents = ["wheel", "touchstart", "keydown", "pointerdown"];
    const start = performance.now();
    const cancel = (e) => {
      if (e.type === "wheel" && performance.now() - start < WHEEL_GRACE) return;
      cancelled = true;
    };
    if (target > 0) {
      const hold = () => {
        if (cancelled) return;
        const top = getTarget();
        if (Math.abs(root.scrollTop - top) > 1) root.scrollTop = top;
        if (performance.now() - start < RESTORE_TIMEOUT) {
          rafId = requestAnimationFrame(hold);
        }
      };
      rafId = requestAnimationFrame(hold);
      userEvents.forEach((ev) =>
        window.addEventListener(ev, cancel, { passive: true }),
      );
    }

    return () => {
      cancelAnimationFrame(rafId);
      userEvents.forEach((ev) => window.removeEventListener(ev, cancel));
      scrollPositions[location.key] = root.scrollTop;
    };
  }, [location, navigationType]);

  return (
    <AnimatePresence mode="sync">
      {/* keyed wrapper so each page can be identified while it animates out */}
      <div key={location.key} data-route-key={location.key}>
        <Routes location={location}>
          <Route path="/" element={<MainPage />} />
          <Route path="/guitar/:name" element={<GuitarPage />} />
          <Route path="/project/:name" element={<ProjectPage />} />
        </Routes>
      </div>
    </AnimatePresence>
  );
}

export default AnimatedRoutes;
