import React, { useLayoutEffect, useRef } from "react";

import { BRACKETS_AT, CYCLE, DONE_AT, LOGO_PATH, PICK_PATH, logoFrame } from "./logoAnimation";
import { isLoadingScreenUp } from "../LoadingScreen";
import "./styles.css";

/**
 * The logo, which now and then turns into "< >" and gets dented back into the M
 * by the pick. Between plays, and for anyone who asks for reduced motion, it is
 * the plain finished logo.
 */
function LogoMark() {
  const svg = useRef(null);
  const ring = useRef(null);
  const all = useRef(null);
  const left = useRef(null);
  const right = useRef(null);
  const pick = useRef(null);

  useLayoutEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let timer = 0;

    const draw = (t) => {
      const f = logoFrame(t);
      left.current.setAttribute("d", f.left);
      right.current.setAttribute("d", f.right);
      pick.current.setAttribute("transform", `translate(0 ${f.pickY.toFixed(2)})`);
      // squash from the feet up
      all.current.setAttribute(
        "transform",
        `translate(60 111) scale(${(1 + f.squash).toFixed(4)} ${(1 - f.squash).toFixed(4)}) translate(-60 -111)`
      );
      const fade = f.ring > 0 ? 1 - f.ring : 0;
      ring.current.setAttribute("r", (30 + 47 * (1 - fade * fade)).toFixed(2));
      ring.current.setAttribute("stroke-width", (9 * fade).toFixed(2));
      ring.current.setAttribute("opacity", (0.5 * fade).toFixed(3));
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };

    const play = (from) => {
      // nothing to animate while the menu bar hides the logo
      if (!svg.current.getClientRects().length) {
        draw(0);
        timer = setTimeout(() => play(0), CYCLE * 1000);
        return;
      }
      let start = null;
      const tick = (now) => {
        if (start === null) start = now;
        const t = from + (now - start) / 1000;
        draw(t);
        if (t < DONE_AT) raf = requestAnimationFrame(tick);
        else timer = setTimeout(() => play(0), (CYCLE - DONE_AT) * 1000);
      };
      draw(from);
      raf = requestAnimationFrame(tick);
    };

    const begin = () => {
      stop();
      draw(0);
      if (calm.matches) return;
      // the loading screen has just played this and lands on the finished logo
      if (isLoadingScreenUp()) timer = setTimeout(() => play(0), CYCLE * 1000);
      else play(BRACKETS_AT);
    };

    begin();
    calm.addEventListener("change", begin);
    return () => {
      stop();
      calm.removeEventListener("change", begin);
    };
  }, []);

  return (
    <svg ref={svg} className="logoMark" viewBox="0 0 120 120" aria-hidden="true">
      <circle ref={ring} className="logoMark__ring" cx="60" cy="60" r="60" opacity="0" />
      <g ref={all}>
        <path ref={left} d={LOGO_PATH} />
        <path ref={right} />
        <path ref={pick} className="logoMark__pick" d={PICK_PATH} />
      </g>
    </svg>
  );
}

export default LogoMark;
