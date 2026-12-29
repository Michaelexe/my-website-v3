// Geometry and timing for the logo animation. No DOM in here.
//
// BRACKET is the left half as a plain "<"; M is the same points once the pick
// has dented it. The right half is the mirror image.

// outer corner, shoulder, then the edge the pick pushes in (cubic curves),
// then centre bottom, inner corner and the two ends of the leg
const BRACKET = [
  [11, 61], [32.56, 39], [35.5, 36], [36.695, 34.781],
  [38.099, 33.348], [39.889, 31.521], [44.617, 26.697], [51.743, 19.425],
  [56.712, 14.355], [57.821, 13.223], [58.937, 12.085], [60, 11],
  [60, 35.288], [34.802, 61], [60, 86.712], [60, 111],
];

const M = [
  [3, 58], [27, 11], [30.31, 11], [28.209, 14.175],
  [27.269, 18.55], [28.587, 24.098], [31.988, 38.773], [40.851, 59.679],
  [51.145, 71.709], [53.441, 74.394], [56.612, 76], [60, 76],
  [60, 106], [30, 66], [41, 111], [15, 111],
];

const EDGE_START = 2;
const EDGE_POINTS = 10;
const CENTRE = EDGE_START + EDGE_POINTS - 1;

// The finished logo, exactly.
export const LOGO_PATH =
  "M3 58L27 11L30.31 11C28.209 14.175 27.269 18.55 28.587 24.098C31.988 38.773 40.851 59.679 51.145 71.709C53.441 74.394 56.612 76 60 76C63.388 76 66.559 74.394 68.855 71.709C79.149 59.679 88.012 38.773 91.413 24.098C92.731 18.55 91.791 14.175 89.69 11L93 11L117 58L105 111L79 111L90 66L60 106L30 66L41 111L15 111Z";
export const PICK_PATH =
  "M60 7C69.101 7 77.697 8.477 82.247 10.841C86.545 13.087 87.809 17.637 86.545 22.956C83.258 37.139 74.663 57.231 65.056 68.459C63.64 70.114 61.82 71 60 71C58.18 71 56.36 70.114 54.944 68.459C45.337 57.231 36.742 37.139 33.455 22.956C32.191 17.637 33.455 13.087 37.753 10.841C42.303 8.477 50.899 7 60 7Z";

const PICK_TIP = 71;
const PICK_GAP = M[CENTRE][1] - PICK_TIP;

export const CYCLE = 16; // seconds from one play to the next
export const BRACKETS_AT = 0.95; // the first play starts here, on the brackets
export const DONE_AT = 3.5; // still from here on

const APART = 21;
const OFF_TOP = -112; // where the pick waits, above the logo

const clamp = (x) => Math.min(1, Math.max(0, x));
const part = (t, from, to) => clamp((t - from) / (to - from));
const mix = (a, b, k) => a + (b - a) * k;
const easeIn = (x) => x * x;
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

const LIFT = 0; // the pick leaves and the M springs back
const SPLIT = 0.42;
export const CLOSE = 2.0;
const DROP = 2.05;
export const HIT = 2.4;
const DEEP = 2.6;

// 0 = brackets, 1 = M
function dentAt(t) {
  if (t < LIFT + 0.1) return 1;
  if (t < SPLIT + 0.1) {
    const x = part(t, LIFT + 0.1, SPLIT + 0.1);
    return 1 - easeInOut(x);
  }
  if (t < HIT) return 0;
  if (t < DEEP) return 1.09 * Math.sin((part(t, HIT, DEEP) * Math.PI) / 2);
  const s = t - DEEP;
  return 1 + 0.09 * Math.exp(-6.5 * s) * Math.cos(15 * s) * (1 - part(t, 3.1, DONE_AT));
}

function halfPath(points, side, shift) {
  const p = points.map(([x, y]) => {
    const px = side < 0 ? x - shift : 120 - x + shift;
    return `${px.toFixed(2)} ${y.toFixed(2)}`;
  });
  let d = `M${p[0]}L${p[1]}L${p[EDGE_START]}`;
  for (let i = EDGE_START + 1; i < CENTRE; i += 3) {
    d += `C${p[i]} ${p[i + 1]} ${p[i + 2]}`;
  }
  return `${d}L${p.slice(CENTRE + 1).join("L")}Z`;
}

// Everything the component needs to draw the logo t seconds into a cycle.
export function logoFrame(t) {
  if (t <= 0 || t >= DONE_AT) {
    return { left: LOGO_PATH, right: "", pickY: 0, squash: 0, ring: 1 };
  }
  const dent = dentAt(t);
  const shift =
    APART * (t < CLOSE ? easeOut(part(t, SPLIT, SPLIT + 0.4)) : 1 - easeIn(part(t, CLOSE, CLOSE + 0.3)));
  // a hair of overlap in the middle, so no line shows where the halves meet
  const points = BRACKET.map(([x, y], i) => {
    const px = mix(x, M[i][0], dent);
    return [px > 59.9 ? px + 0.3 : px, mix(y, M[i][1], dent)];
  });

  // From the hit on, the pick sits on the edge it is pushing in. The gap of the
  // finished logo opens up as it settles.
  const edge = mix(BRACKET[CENTRE][1], M[CENTRE][1], dent);
  const gap = PICK_GAP * easeInOut(part(t, DEEP, DEEP + 0.3));
  let pickY;
  if (t < DROP) pickY = OFF_TOP * easeIn(part(t, LIFT, LIFT + 0.42));
  else if (t < HIT) pickY = mix(OFF_TOP, BRACKET[CENTRE][1] - PICK_TIP, easeIn(part(t, DROP, HIT)));
  else pickY = edge - gap - PICK_TIP;

  const s = t - HIT;
  const settle = 1 - part(t, 3.1, DONE_AT);
  const press = Math.sin((part(t, HIT, DEEP) * Math.PI) / 2);
  const squash = 0.09 * press * Math.exp(-6 * Math.max(0, s)) * Math.cos(13 * Math.max(0, t - DEEP)) * settle;
  return {
    left: halfPath(points, -1, shift),
    right: halfPath(points, 1, shift),
    pickY,
    squash,
    ring: part(t, HIT, HIT + 0.75),
  };
}
