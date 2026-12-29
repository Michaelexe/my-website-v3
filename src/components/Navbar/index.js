import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import SocialLinks from "../SocialLinks/index.js";
import JumpLinks from "../JumpLinks/index.js";
import LogoMark from "../LogoMark";
import useJumpTo from "../../hooks/useJumpTo";
import useMediaQuery from "../../hooks/useMediaQuery";
import { BOOKING_URL, openBooking } from "../BookingModal";

import "./styles.css";

const MENU_LINKS = [
  { id: "firstPage", label: "Intro" },
  { id: "secondPage", label: "Work" },
  { id: "thirdPage", label: "Projects" },
  { id: "guitar", label: "Guitar" },
];

// the strings under the links get thicker on the way down
const row = (index) => ({
  "--row": index + 1,
  "--string": `${1.5 + index * 0.5}px`,
});

function Navbar({ navbarRef }) {
  const [menu, setMenu] = useState(false);
  const small = useMediaQuery("(max-width: 900px)");
  const open = menu && small;
  const buttonRef = useRef(null);
  const location = useLocation();
  const jumpTo = useJumpTo();

  // e.g. the phone's back gesture while the menu is open
  useEffect(() => setMenu(false), [location.key, small]);

  useEffect(() => {
    if (!open) return undefined;
    const root = document.getElementById("root");
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      buttonRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    // the page scrolls inside #root: hold it still behind the menu
    root.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      root.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <div className="navbar flex" ref={navbarRef}>
        <a
          href="/"
          className="navbar__home"
          aria-label="Home"
          onClick={(e) => {
            setMenu(false);
            jumpTo(e, "firstPage");
          }}
        >
          <LogoMark />
        </a>
        <button
          type="button"
          className="menuButton"
          ref={buttonRef}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="phoneMenu"
          onClick={() => setMenu(!menu)}
        >
          <span />
          <span />
          <span />
        </button>
        <JumpLinks />
        <SocialLinks className="socialLinksDiv" />
      </div>
      <div id="phoneMenu" className={`phoneMenu ${open ? "open" : ""}`}>
        <nav aria-label="Menu">
          {MENU_LINKS.map(({ id, label }, index) => (
            <a
              key={id}
              href={`/#${id}`}
              style={row(index)}
              onClick={(e) => {
                setMenu(false);
                jumpTo(e, id);
              }}
            >
              {label}
            </a>
          ))}
          <a
            href={BOOKING_URL}
            style={row(MENU_LINKS.length)}
            onClick={(e) => {
              setMenu(false);
              openBooking(e);
            }}
          >
            Contact
          </a>
        </nav>
        <SocialLinks className="phoneMenu__socials" />
      </div>
    </>
  );
}

export default Navbar;
