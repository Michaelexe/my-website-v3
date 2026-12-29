import { CLOSE, DONE_AT, HIT, PICK_PATH, logoFrame } from "../LogoMark/logoAnimation";

/**
 * Plays the loading screen into the site, on a canvas laid over the page.
 *
 *  - The "< >" being typed in index.html close up while a guitar pick spins in.
 *  - The pick slams down and dents them into the M. The strings behind it ring.
 *  - The sound wave from the hit opens up the page, and the M flies to its
 *    place in the menu bar.
 *
 * Any key, click, tap or scroll goes straight to the site.
 */

const NAVY = "#011627";
const CYAN = "161, 228, 241";
const PINK = "247, 37, 133";

// seconds
const TYPED = 0.5; // let the brackets finish typing
const LONGEST_WAIT = 0.9; // for the photo and font at the top of the page
const PICK_IN = 0.02;
const SQUEEZE = 0.24;
const SLAM = 0.5;
const STRIKE = 0.66;
const HOLD = 0.05; // everything stops for a moment on the hit
const LAUNCH = 1.2;
const LAND = 1.95;

const TILT = -0.07; // same as the guitar neck behind the page
const STRINGS = [1, 1.2, 1.5, 1.8, 2.1, 2.5];
const TIP = 71; // the pick's tip, and the brackets' top edge, in logo units
const EDGE = 11;

const clamp = (x) => Math.min(1, Math.max(0, x));
const part = (t, from, to) => clamp((t - from) / (to - from));
const mix = (a, b, k) => a + (b - a) * k;
const easeIn = (x) => x * x * x;
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

const SPARKS = Array.from({ length: 30 }, (_, i) => {
  const angle = -Math.PI / 2 + (i / 29 - 0.5) * Math.PI * 1.5 + (Math.random() - 0.5) * 0.2;
  const speed = 2.2 + Math.random() * 4.2; // logo widths a second
  return {
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 0.35 + Math.random() * 0.4,
    width: 0.014 + Math.random() * 0.016,
    color: i % 3 ? CYAN : PINK,
  };
});

export default function playIntro(screen) {
  const root = document.documentElement;
  const typed = screen.querySelector("svg");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const pickPath = new Path2D(PICK_PATH);
  const shownAt = Number(screen.dataset.shownAt) || 0;
  let raf = 0;
  let start = null;
  let strummed = false;
  let over = false;
  let W = 0;
  let H = 0;
  let dpr = 1;

  const fit = () => {
    if (W === screen.clientWidth && H === screen.clientHeight) return;
    W = screen.clientWidth;
    H = screen.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, W > 800 ? 2 : 3);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  };

  const cleanUp = () => {
    over = true;
    cancelAnimationFrame(raf);
    SKIPS.forEach((type) => window.removeEventListener(type, skip, true));
  };

  // the real logo shows in the same frame the drawn one goes
  const finish = () => {
    cleanUp();
    root.classList.remove("loading");
    screen.remove();
  };

  const skip = () => {
    if (over) return;
    cleanUp();
    root.classList.remove("loading");
    // still covers the page, so the click that skips doesn't also press a link
    screen.classList.add("leaving");
    setTimeout(() => screen.remove(), 200);
  };
  const SKIPS = ["pointerdown", "keydown", "wheel", "touchmove"];

  const drawStrings = (t, cx, cy, size) => {
    const reach = Math.hypot(W, H) / 2 + 20;
    const drawnIn = easeOut(part(t, 0, 0.45));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(TILT);
    STRINGS.forEach((gauge, k) => {
      const v = (k - 2.5) * size * 0.19;
      const s = t - STRIKE - k * 0.012;
      const ring = s > 0 ? Math.exp(-3.4 * s) : 0;
      const swing = size * 0.085 * ring * (k % 2 ? -1 : 1);
      // the wave runs out along the string from where it was hit
      const front = s > 0 ? s * 3400 : 0;
      ctx.beginPath();
      for (let x = -reach * drawnIn; x <= reach * drawnIn; x += 8) {
        const near = clamp((front - Math.abs(x)) / 160);
        const y =
          swing * near * Math.cos(s * (150 - k * 13)) * Math.cos((x / size) * (2.1 + k * 0.17));
        ctx.lineTo(x, v + y);
      }
      ctx.lineWidth = gauge;
      ctx.strokeStyle = `rgba(${CYAN}, ${0.2 + 0.5 * ring})`;
      ctx.stroke();
      if (ring > 0.05) {
        ctx.lineWidth = gauge + 7;
        ctx.strokeStyle = `rgba(${PINK}, ${0.22 * ring})`;
        ctx.stroke();
      }
    });
    ctx.restore();
  };

  const drawWaves = (s, cx, cy, size) => {
    [0, 0.09, 0.2].forEach((delay, i) => {
      const k = part(s, delay, delay + 0.6);
      if (k <= 0 || k >= 1) return;
      ctx.beginPath();
      ctx.arc(cx, cy, size * (0.4 + 1.9 * easeOut(k)), 0, Math.PI * 2);
      ctx.lineWidth = size * 0.05 * (1 - k);
      ctx.strokeStyle = `rgba(${i % 2 ? CYAN : PINK}, ${0.6 * (1 - k)})`;
      ctx.stroke();
    });
  };

  const drawSparks = (s, cx, cy, size) => {
    ctx.lineCap = "round";
    for (const p of SPARKS) {
      if (s <= 0 || s >= p.life) continue;
      const at = (q) => {
        const far = (1 - Math.exp(-3.5 * q)) / 3.5;
        return [cx + p.vx * far * size, cy + (p.vy * far + 1.6 * q * q) * size];
      };
      ctx.beginPath();
      ctx.moveTo(...at(Math.max(0, s - 0.05)));
      ctx.lineTo(...at(s));
      ctx.lineWidth = p.width * size * (1 - s / p.life);
      ctx.strokeStyle = `rgb(${p.color})`;
      ctx.stroke();
    }
    ctx.lineCap = "butt";
  };

  // the logo, `size` wide, centred on x, y
  const drawLogo = (f, x, y, size, turn, pick, alpha = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.scale(size / 120, size / 120);
    ctx.translate(0, 51);
    ctx.scale(1 + f.squash, 1 - f.squash);
    ctx.translate(-60, -111);
    ctx.fillStyle = `rgb(${CYAN})`;
    ctx.fill(new Path2D(f.left));
    ctx.fill(new Path2D(f.right));
    if (pick) {
      // turns around its own middle
      ctx.translate(60 + pick.x, 36 + pick.y);
      ctx.rotate(pick.turn);
      ctx.scale(1, pick.stretch);
      ctx.translate(-60, -36);
      ctx.fillStyle = `rgb(${PINK})`;
      ctx.globalAlpha = alpha * pick.alpha;
      ctx.fill(pickPath);
    }
    ctx.restore();
  };

  // spins in from the top right, hangs over the brackets, slams down
  const pickAt = (t) => {
    const come = easeOut(part(t, PICK_IN, SLAM - 0.04));
    const slam = easeIn(part(t, SLAM, STRIKE));
    const hang = EDGE - TIP - 40 - 14 * part(t, SLAM - 0.12, SLAM);
    return {
      x: mix(230, 0, come),
      y: mix(mix(-330, hang, come), EDGE - TIP, slam),
      turn: mix(Math.PI * 4, 0, come),
      stretch: 1 + 0.25 * Math.sin(Math.PI * slam),
      alpha: 1,
    };
  };

  const draw = (t) => {
    fit();
    const box = typed.getBoundingClientRect();
    const size = box.width;
    const cx = box.left + size / 2;
    const cy = box.top + size / 2;
    const s = t - STRIKE;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 0, W, H);

    const shake = s > 0 ? size * 0.075 * Math.exp(-9 * s) : 0;
    ctx.translate(shake * 0.5 * Math.sin(s * 95), shake * Math.cos(s * 78));
    drawStrings(t, cx, cy, size);
    if (s > 0) drawWaves(s, cx, cy, size);

    // the page opens up behind a sound wave
    const open = part(t, LAUNCH, LAND);
    if (open > 0) {
      const radius = easeInOut(0.12 + 0.88 * open) * (Math.hypot(W, H) / 2 + size * 0.4);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "#000";
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      ctx.lineWidth = size * mix(0.12, 0.03, open);
      ctx.strokeStyle = `rgb(${PINK})`;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, radius + size * 0.16, 0, Math.PI * 2);
      ctx.lineWidth = size * 0.02;
      ctx.strokeStyle = `rgba(${CYAN}, 0.7)`;
      ctx.stroke();
    }
    if (s > 0) drawSparks(s, cx, cy + ((EDGE - 60) / 120) * size, size);

    if (s < 0) {
      // borrow the menu logo's own closing of the brackets
      const f = logoFrame(CLOSE + 0.3 * part(t, SQUEEZE, SLAM));
      for (let i = 3; i > 0; i--) {
        const ghost = pickAt(t - i * 0.022);
        drawLogo({ left: "", right: "", squash: 0 }, cx, cy, size, 0, { ...ghost, alpha: 0.13 * (4 - i) });
      }
      drawLogo(f, cx, cy, size, 0, pickAt(t));
      return;
    }

    const f = logoFrame(Math.min(DONE_AT, HIT + 0.001 + Math.max(0, s - HOLD)));
    f.squash *= 1.8;
    const pick = { x: 0, y: f.pickY, turn: 0, stretch: 1, alpha: 1 };
    if (!open) {
      drawLogo(f, cx, cy, size, 0, pick);
      return;
    }

    // up and over to the menu bar
    const home = document.querySelector(".navbar .logoMark").getBoundingClientRect();
    const hx = home.left + home.width / 2;
    const hy = home.top + home.height / 2;
    const flight = (k) => {
      const e = easeInOut(clamp(k));
      const bx = mix(cx, hx, 0.25);
      const by = Math.min(cy - H * 0.3, mix(cy, hy, 0.8));
      return [
        mix(mix(cx, bx, e), mix(bx, hx, e), e),
        mix(mix(cy, by, e), mix(by, hy, e), e),
        mix(size, home.width, e),
        -0.5 * Math.sin(Math.PI * e),
      ];
    };
    for (let i = 4; i > 0; i--) {
      if (open < 1) drawLogo(f, ...flight(open - i * 0.035), pick, 0.07 * (5 - i) * Math.sin(Math.PI * open));
    }
    drawLogo(f, ...flight(open), pick);
  };

  const tick = (now) => {
    if (start === null) {
      start = now;
      typed.style.visibility = "hidden";
      screen.appendChild(canvas);
      // the canvas paints its own navy, and opens it up to show the page
      screen.style.backgroundColor = "transparent";
    }
    const t = (now - start) / 1000;
    if (!strummed && t >= LAUNCH) {
      strummed = true;
      window.dispatchEvent(new Event("strum"));
      // the site is open for use while the logo is still on its way
      screen.style.pointerEvents = "none";
    }
    if (t >= LAND) {
      finish();
      return;
    }
    draw(t);
    raf = requestAnimationFrame(tick);
  };

  SKIPS.forEach((type) => window.addEventListener(type, skip, { capture: true, passive: true }));

  // Start once what the page opens on is there, so it doesn't pop in later.
  const wait = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));
  const photo = document.querySelector("#introContainer img");
  Promise.all([
    wait(TYPED - (performance.now() - shownAt) / 1000),
    Promise.race([
      Promise.all([photo?.decode().catch(() => {}), document.fonts?.ready]),
      wait(LONGEST_WAIT),
    ]),
  ]).then(() => {
    if (!over) raf = requestAnimationFrame(tick);
  });

  return cleanUp;
}
