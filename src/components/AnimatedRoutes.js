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

// How long to keep re-applying a restored scroll position while the page
// finishes laying out (images, swiper, etc.) and can't scroll that far yet.
const RESTORE_TIMEOUT = 700;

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
    const target =
      navigationType === "POP" && typeof saved === "number" ? saved : 0;
    root.scrollTop = target;

    // While the page settles (swiper grid initialising, images loading) its
    // height can briefly change and clamp the scroll. Keep re-applying the
    // target for a short window, and stop as soon as the user scrolls.
    let rafId = 0;
    let cancelled = false;
    const userEvents = ["wheel", "touchstart", "keydown", "pointerdown"];
    const cancel = () => {
      cancelled = true;
    };
    if (target > 0) {
      const start = performance.now();
      const hold = () => {
        if (cancelled) return;
        if (Math.abs(root.scrollTop - target) > 1) root.scrollTop = target;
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
