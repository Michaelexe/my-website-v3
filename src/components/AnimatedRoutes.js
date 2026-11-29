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

function AnimatedRoutes() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const scrollPositionsRef = useRef({});

  useLayoutEffect(() => {
    const root = document.getElementById("root");
    if (!root) return undefined;
    const scrollPositions = scrollPositionsRef.current;

    const savedScrollTop = scrollPositions[location.key];
    if (navigationType === "POP" && typeof savedScrollTop === "number") {
      root.scrollTop = savedScrollTop;
    } else {
      root.scrollTop = 0;
    }

    return () => {
      scrollPositions[location.key] = root.scrollTop;
    };
  }, [location, navigationType]);

  return (
    <AnimatePresence mode="sync">
      <Routes location={location} key={location.key}>
        <Route path="/" element={<MainPage />} />
        <Route path="/guitar/:name" element={<GuitarPage />} />
        <Route path="/project/:name" element={<ProjectPage />} />
      </Routes>
    </AnimatePresence>
  );
}

export default AnimatedRoutes;
