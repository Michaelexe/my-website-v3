import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { useLocation } from "react-router-dom";

import IntroSection from "../../components/IntroSection";
import ProjectsSection from "../../components/ProjectsSection/index.js";
import SkillsSection from "../../components/SkillsSection";
import WorkSection from "../../components/WorkSection/index.js";
import GuitarSection from "../../components/GuitarSection/index.js";
import ContactSection from "../../components/ContactSection/index.js";

function MainPage() {
  const location = useLocation();
  const scrollTo = location.state?.scrollTo;

  // Arriving from a sub-page via a nav link: scroll to the requested section
  // once the outgoing page's exit transition (0.2s) has finished.
  useEffect(() => {
    if (!scrollTo) return undefined;
    const timer = setTimeout(() => {
      document.getElementById(scrollTo)?.scrollIntoView({ behavior: "smooth" });
    }, 250);
    return () => clearTimeout(timer);
  }, [scrollTo]);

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
      <ContactSection />
    </motion.div>
  );
}

export default MainPage;
