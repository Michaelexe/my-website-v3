// Opening the phone menu: six strings shoot across, the pick from the logo is
// dragged down over them, and each string rings and settles after it is hit.
import React, { useEffect } from "react";

import { PICK_PATH } from "../LogoMark/logoAnimation";

const STRINGS = 6;
const SHOOT_GAP = 22; // ms between one string shooting out and the next
const FIRST_STRIKE = 130; // ms after opening
const STRIKE_GAP = 52;
const RING = 1100; // ms until a struck string is still
const PICK_AT = 0.78; // where along the string the pick hits
const POINTS = 24;
const HARMONICS = [1, 2, 3, 4, 5];
const REST = "M0 0.5H100";

export const strikeTime = (index) => FIRST_STRIKE + index * STRIKE_GAP;

const thickness = (index) => 1 + index * 0.5;

export function MenuString({ index }) {
  return (
    <svg
      className="menuString"
      viewBox="0 0 100 1"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{
        "--string": `${thickness(index)}px`,
        "--shoot": `${index * SHOOT_GAP}ms`,
      }}
    >
      {index === 0 && (
        <linearGradient
          id="menuStringColor"
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="100"
        >
          <stop stopColor="#3e79cc" />
          <stop offset="1" stopColor="#3e79cc" stopOpacity="0.3" />
        </linearGradient>
      )}
      <path className="menuString__blur" opacity="0" />
      <path className="menuString__line" d={REST} />
    </svg>
  );
}

export function MenuPick() {
  return (
    <svg className="menuPick" viewBox="33 7 54 64" aria-hidden="true">
      <path d={PICK_PATH} />
    </svg>
  );
}

// A plucked string: pulled into a corner where the pick was, then swinging,
// with the sharper bends dying out first. Thick strings swing wider and slower.
function ringing(index, time) {
  const left = 1 - time / RING;
  const size = (9 + index) * left * left;
  const speed = 0.011 - index * 0.0009; // swings per ms
  const swings = HARMONICS.map(
    (n) =>
      (Math.sin(n * Math.PI * PICK_AT) / (n * n)) *
      Math.exp((-time * (n - 1)) / 160) *
      Math.cos(2 * Math.PI * speed * n * time),
  );

  let line = "";
  let over = "";
  let under = "";
  for (let i = 0; i <= POINTS; i++) {
    const x = i / POINTS;
    const y = HARMONICS.reduce(
      (sum, n, k) => sum + swings[k] * Math.sin(n * Math.PI * x),
      0,
    );
    const reach = size * 0.8 * Math.sin(Math.PI * x);
    const at = (x * 100).toFixed(1);
    line += `${i ? "L" : "M"}${at} ${(0.5 + size * 1.3 * y).toFixed(2)}`;
    over += `${i ? "L" : "M"}${at} ${(0.5 - reach).toFixed(2)}`;
    under = `L${at} ${(0.5 + reach).toFixed(2)}${under}`;
  }
  return { line, blur: `${over}${under}Z`, opacity: 0.32 * left };
}

/** Strum the strings inside `ref` each time `open` turns true. */
export function useStrum(ref, open) {
  useEffect(() => {
    const links = ref.current;
    if (!open || !links) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const strings = [...links.querySelectorAll(".menuString")].map((el) => ({
      line: el.querySelector(".menuString__line"),
      blur: el.querySelector(".menuString__blur"),
    }));
    const pick = links.querySelector(".menuPick");
    const gap = links.clientHeight / (STRINGS - 1);
    let frame = 0;
    let start;

    const rest = ({ line, blur }) => {
      line.setAttribute("d", REST);
      blur.setAttribute("opacity", "0");
    };

    const draw = (now) => {
      start ??= now;
      const time = now - start;

      // the pick passes string n at strikeTime(n), its tip on the string
      const at = (time - FIRST_STRIKE) / STRIKE_GAP;
      const seen = Math.min(1, at + 2, (STRINGS + 0.6 - at) / 1.2);
      pick.style.opacity = Math.max(0, seen);
      pick.style.transform = `translateY(${(at * gap - 20).toFixed(1)}px) rotate(${(
        14 - at * 5
      ).toFixed(1)}deg)`;

      strings.forEach((string, index) => {
        const since = time - strikeTime(index);
        if (since < 0) return;
        if (since >= RING) return rest(string);
        const { line, blur, opacity } = ringing(index, since);
        string.line.setAttribute("d", line);
        string.blur.setAttribute("d", blur);
        string.blur.setAttribute("opacity", opacity.toFixed(3));
      });

      if (time < strikeTime(STRINGS - 1) + RING) {
        frame = requestAnimationFrame(draw);
      }
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      strings.forEach(rest);
      pick.style.opacity = "0";
    };
  }, [ref, open]);
}
