import React, { useEffect, useRef } from "react";
import { BrowserRouter } from "react-router-dom";
import Navbar from "./components/Navbar";
import AnimatedRoutes from "./components/AnimatedRoutes.js";
import GuitarBackground from "./components/GuitarBackground";
import BookingModal from "./components/BookingModal";
import LoadingScreen from "./components/LoadingScreen";

function App() {
  const navbarRef = useRef();

  useEffect(() => {
    const root = document.querySelector("#root");
    if (!root) return undefined;

    let scrolled = null;
    let navHidden = false;
    let lastTop = root.scrollTop;
    const handleScroll = () => {
      const top = root.scrollTop;

      const next = top > 200;
      // only touch the DOM when the state actually flips
      if (next !== scrolled) {
        scrolled = next;
        document.body.classList.toggle("scrolled", next);
      }

      // hide the navbar when scrolling down, show it when scrolling up.
      // small threshold so tiny trackpad jitters don't make it flicker
      const delta = top - lastTop;
      if (Math.abs(delta) < 6 && top > 80) return;
      const hide = top > 80 && delta > 0;
      if (hide !== navHidden) {
        navHidden = hide;
        document.body.classList.toggle("nav-hidden", hide);
      }
      lastTop = top;
    };

    root.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      root.removeEventListener("scroll", handleScroll);
      document.body.classList.remove("scrolled", "nav-hidden");
    };
  }, []);

  return (
    <BrowserRouter>
      <GuitarBackground />
      <Navbar navbarRef={navbarRef} />
      <div id="blur-wrapper">
        <AnimatedRoutes />
      </div>
      <BookingModal />
      <LoadingScreen />
    </BrowserRouter>
  );
}

export default App;
