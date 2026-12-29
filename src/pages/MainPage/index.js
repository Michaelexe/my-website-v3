import React from "react";
import { motion } from "framer-motion";

import IntroSection from "../../components/IntroSection";
import ProjectsSection from "../../components/ProjectsSection/index.js";
import SkillsSection from "../../components/SkillsSection";
import WorkSection from "../../components/WorkSection/index.js";
import GuitarSection from "../../components/GuitarSection/index.js";

function MainPage() {
  return (
    <motion.div
      key="mainpage"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <IntroSection />
      <WorkSection />
      <ProjectsSection />
      <SkillsSection />
      <GuitarSection />
    </motion.div>
  );
}

export default MainPage;
