import React from "react";
import { AnimatePresence } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";

import MainPage from "../pages/MainPage/index.js";
import GuitarPage from "../pages/GuitarPage/index.js";
import ProjectPage from "../pages/ProjectPage/index.js";

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="sync">
      <Routes location={location} key={location.pathname.split("/")[1]}>
        <Route path="/" element={<MainPage />} />
        <Route path="/guitar/:name" element={<GuitarPage />} />
        <Route path="/project/:name" element={<ProjectPage />} />
      </Routes>
    </AnimatePresence>
  );
}

export default AnimatedRoutes;
