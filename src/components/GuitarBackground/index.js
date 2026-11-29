import { useEffect, useRef, useState } from "react";
import { createGuitarAudio } from "./guitarAudio";
import "./styles.css";

/**
 * Code + guitar animated background.
 *
 *  - Soft "stage lights" (CSS, GPU-composited) drift and pulse on each chord.
 *  - A dot grid with a slow travelling wave; every pluck sends a sound-wave
 *    ripple through it.
 *  - A guitar neck crosses the screen: six strings, frets spaced with the
 *    real 12-TET formula, inlay dots on 3/5/7/9/12/15.
 *  - Each string is a damped 1D wave-equation sim, so plucks actually ripple
 *    and decay. Thicker strings vibrate slower.
 *  - Moving the cursor across the strings strums them; the note floats up.
 *  - When idle, it strums an Am - F - C - G progression by itself.
 *  - Faint code/music snippets drift upward.
 *  - Optional sound (off by default): Karplus-Strong synth, see guitarAudio.js.
 *
 * prefers-reduced-motion: slower drift and no auto-strum; the strings still
 * respond to the visitor's own cursor.
 */

const N = 64; // simulation points per string
const C2 = 0.5; // wave speed^2 (must be <= 1 for stability)
const DAMP = 0.9982;
const MAX_DPR = 1.5;
const FRAME_INTERVAL = 1000 / 60;
const TILT = -0.07; // radians
const GRID = 34; // dot grid spacing, px
const RIPPLE_SPEED = 420; // px/s
const RIPPLE_LIFE = 2.6; // s
const MONO = 'ui-monospace, "SFMono-Regular", Consolas, "Courier New", monospace';

// top -> bottom in tab order (high e first)
const STRINGS = [
  { gauge: 1.0, steps: 22 },
  { gauge: 1.2, steps: 19 },
  { gauge: 1.5, steps: 16 },
  { gauge: 1.8, steps: 13 },
  { gauge: 2.1, steps: 11 },
  { gauge: 2.5, steps: 9 },
];

const OPEN = [
  ["E4", 329.63],
  ["B3", 246.94],
  ["G3", 196.0],
  ["D3", 146.83],
  ["A2", 110.0],
  ["E2", 82.41],
];

// Real voicings, high e -> low E. null = muted string.
const PROGRESSION = [
  {
    name: "Am", // x02210
    notes: [["E4", 329.63], ["C4", 261.63], ["A3", 220.0], ["E3", 164.81], ["A2", 110.0], null],
  },
  {
    name: "F", // 133211
    notes: [["F4", 349.23], ["C4", 261.63], ["A3", 220.0], ["F3", 174.61], ["C3", 130.81], ["F2", 87.31]],
  },
  {
    name: "C", // x32010
    notes: [["E4", 329.63], ["C4", 261.63], ["G3", 196.0], ["E3", 164.81], ["C3", 130.81], null],
  },
  {
    name: "G", // 320003
    notes: [["G4", 392.0], ["B3", 246.94], ["G3", 196.0], ["D3", 146.83], ["B2", 123.47], ["G2", 98.0]],
  },
];

const SNIPPETS = [
  "const bpm = 120;",
  'strum("Am")',
  "while (alive) jam();",
  "</>",
  "{ }",
  "=>",
  "♪",
  "♫",
  'git commit -m "riff"',
  "capo = 2",
  "tuning: E A D G B E",
  "async play()",
  "npm run solo",
  "4/4",
  "if (bored) pickUpGuitar();",
  "return music;",
  "0x1F3B8",
  "for (const note of riff)",
  "Am F C G",
  "fn rock() {}",
  "await practice();",
  "λ",
  "chord.resolve()",
  "<guitar />",
];

const CYAN = [161, 228, 241];
const PINK = [247, 37, 133];
const BLUE = [62, 121, 204];

const rgba = (c, a) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
const lerpColor = (a, b, t) => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
];
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function GuitarBackground() {
  const canvasRef = useRef(null);
  const lightsRef = useRef(null);
  const audioRef = useRef(null);
  const soundOnRef = useRef(false);
  const [soundOn, setSoundOn] = useState(false);

  const toggleSound = async () => {
    const next = !soundOnRef.current;
    if (next && !audioRef.current) audioRef.current = createGuitarAudio();
    const audio = audioRef.current;
    if (!audio) return; // Web Audio unsupported
    if (next) await audio.resume();
    else await audio.suspend();
    soundOnRef.current = next;
    setSoundOn(next);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const driftScale = calm ? 0.4 : 1;

    const cos = Math.cos(TILT);
    const sin = Math.sin(TILT);

    let W = 0;
    let H = 0;
    let dpr = 1;
    let cx = 0; // neck center on screen
    let cy = 0;
    let L = 0; // neck length along the strings
    let spacing = 20;
    let frets = []; // u positions
    let rafId = 0;
    let lastFrame = 0;
    let time = 0;
    let lastPointerMove = -Infinity;
    let nextChordAt = performance.now() + 1200;
    let chordIndex = -1;
    let strumDown = true;
    let pointer = null; // last pointer in neck-local coords

    const strings = STRINGS.map((s) => ({
      ...s,
      y: new Float32Array(N),
      prev: new Float32Array(N),
      next: new Float32Array(N),
      energy: 0,
    }));
    const pluckQueue = []; // { at, k, u, amp, sound }
    const floaters = []; // rising note/chord labels
    const ripples = []; // { x, y, age, strength }
    let tokens = [];

    const currentChord = () =>
      chordIndex < 0 ? null : PROGRESSION[chordIndex % PROGRESSION.length];
    const noteFor = (k) => currentChord()?.notes[k] ?? OPEN[k];

    const stringV = (k) => (k - (STRINGS.length - 1) / 2) * spacing;
    const toLocal = (x, y) => {
      const dx = x - cx;
      const dy = y - cy;
      return { u: dx * cos + dy * sin, v: -dx * sin + dy * cos };
    };
    const toScreen = (u, v) => ({
      x: u * cos - v * sin + cx,
      y: u * sin + v * cos + cy,
    });

    const makeToken = (y) => ({
      text: pick(SNIPPETS),
      x: rand(0, W),
      y: y ?? rand(0, H),
      speed: rand(8, 18),
      sway: rand(0, Math.PI * 2),
      size: Math.round(rand(11, 16)),
      alpha: rand(0.08, 0.16),
      color: Math.random() < 0.2 ? PINK : CYAN,
    });

    const layout = () => {
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      const mobile = W < 800;
      cx = W / 2;
      cy = H * (mobile ? 0.86 : 0.8);
      spacing = Math.max(13, Math.min(26, H * 0.028));
      L = W / cos + 120;

      // nut near the left edge, 12-TET fret spacing
      const nut = -L / 2 + 50;
      const visibleFrets = mobile ? 12 : 19;
      const scale = (L / 2 - nut) / (1 - Math.pow(2, -visibleFrets / 12));
      frets = [];
      for (let n = 0; n <= visibleFrets; n++) {
        frets.push(nut + scale * (1 - Math.pow(2, -n / 12)));
      }

      const count = Math.round(Math.max(10, Math.min(28, (W * H) / 60000)));
      tokens = Array.from({ length: count }, () => makeToken());
    };

    const addRipple = (x, y, strength) => {
      const last = ripples[ripples.length - 1];
      if (last && last.age < 0.15 && Math.hypot(last.x - x, last.y - y) < 90) {
        last.strength = Math.min(1, last.strength + strength * 0.3);
        return;
      }
      ripples.push({ x, y, age: 0, strength });
      if (ripples.length > 8) ripples.shift();
    };

    const pulseLights = (strength) => {
      lightsRef.current?.animate(
        [{ transform: `scale(${1 + 0.06 * strength})` }, { transform: "scale(1)" }],
        { duration: 1400, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" },
      );
    };

    const pluck = (k, u, amp, sound = true) => {
      const s = strings[k];
      const pos = Math.max(
        3,
        Math.min(N - 4, Math.round(((u + L / 2) / L) * (N - 1))),
      );
      for (let i = 1; i < N - 1; i++) {
        const tri = i < pos ? i / pos : (N - 1 - i) / (N - 1 - pos);
        s.y[i] += amp * tri;
        s.prev[i] += amp * tri;
      }
      if (sound && soundOnRef.current && audioRef.current) {
        const p = toScreen(u, stringV(k));
        audioRef.current.pluck(
          k,
          noteFor(k)[1],
          Math.min(1, Math.abs(amp) / 12) * 0.8,
          (p.x / W) * 1.4 - 0.7,
        );
      }
    };

    const spawnFloater = (x, y, text, color, size = 15) => {
      floaters.push({ x, y, text, color, size, life: 0, drift: rand(-12, 12) });
      if (floaters.length > 40) floaters.shift();
    };

    const nextChord = (now, strum) => {
      chordIndex++;
      const chord = currentChord();
      const u = L * 0.22 + rand(-40, 40);
      const label = toScreen(u, stringV(0) - spacing * 1.5);
      spawnFloater(label.x, label.y, chord.name, PINK, 18);
      if (!strum) return;

      const ringing = chord.notes
        .map((note, k) => (note ? k : -1))
        .filter((k) => k >= 0);
      const order = strumDown
        ? ringing.sort((a, b) => b - a) // low -> high
        : ringing.sort((a, b) => a - b);
      const dir = strumDown ? 1 : -1;
      order.forEach((k, i) => {
        pluckQueue.push({ at: now + i * 32, k, u, amp: dir * rand(5, 8) });
      });
      strumDown = !strumDown;
      const center = toScreen(u, 0);
      addRipple(center.x, center.y, 0.8);
      pulseLights(1);
    };

    const stepStrings = () => {
      for (const s of strings) {
        let { y, prev, next } = s;
        for (let step = 0; step < s.steps; step++) {
          for (let i = 1; i < N - 1; i++) {
            next[i] =
              y[i] +
              (y[i] - prev[i]) * DAMP +
              C2 * (y[i - 1] - 2 * y[i] + y[i + 1]);
          }
          const t = prev;
          prev = y;
          y = next;
          next = t;
        }
        s.y = y;
        s.prev = prev;
        s.next = next;
        let e = 0;
        for (let i = 0; i < N; i++) {
          const a = Math.abs(y[i]);
          if (a > e) e = a;
        }
        s.energy = e;
      }
    };

    const update = (now, dt) => {
      time += dt * driftScale;

      // the progression keeps moving even while the visitor strums, so their
      // strums follow the chords; it only strums by itself when idle
      if (now >= nextChordAt) {
        nextChord(now, !calm && now - lastPointerMove > 2500);
        nextChordAt = now + rand(2600, 3600);
      }
      for (let i = pluckQueue.length - 1; i >= 0; i--) {
        const p = pluckQueue[i];
        if (now >= p.at) {
          pluck(p.k, p.u, p.amp);
          pluckQueue.splice(i, 1);
        }
      }
      stepStrings();

      for (const t of tokens) {
        t.y -= t.speed * driftScale * dt;
        t.sway += dt * 0.6;
        if (t.y < -30) Object.assign(t, makeToken(H + 20));
      }
      for (let i = floaters.length - 1; i >= 0; i--) {
        const f = floaters[i];
        f.life += dt;
        f.y -= 28 * dt;
        f.x += f.drift * dt;
        if (f.life > 2.4) floaters.splice(i, 1);
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].age += dt;
        if (ripples[i].age > RIPPLE_LIFE) ripples.splice(i, 1);
      }
    };

    // dots are batched into brightness buckets => one fill() per bucket
    const BUCKETS = 12;
    const dotBuckets = Array.from({ length: BUCKETS }, () => []);

    const drawGrid = () => {
      for (const b of dotBuckets) b.length = 0;
      const offset = GRID / 2;
      for (let gy = offset; gy < H + GRID; gy += GRID) {
        for (let gx = offset; gx < W + GRID; gx += GRID) {
          let b =
            0.08 +
            0.07 * (0.5 + 0.5 * Math.sin(gx * 0.007 + gy * 0.005 - time * 0.9));
          let x = gx;
          let y = gy;
          for (const r of ripples) {
            const dx = gx - r.x;
            const dy = gy - r.y;
            const d = Math.sqrt(dx * dx + dy * dy) || 1;
            const k = (d - r.age * RIPPLE_SPEED) / 55;
            if (k > -3 && k < 3) {
              const c = r.strength * Math.exp(-k * k) * (1 - r.age / RIPPLE_LIFE);
              b += c * 0.45;
              x += (dx / d) * c * 5;
              y += (dy / d) * c * 5;
            }
          }
          const bucket = Math.min(BUCKETS - 1, Math.floor(b * BUCKETS * 1.6));
          dotBuckets[bucket].push(x, y);
        }
      }
      for (let i = 0; i < BUCKETS; i++) {
        const pts = dotBuckets[i];
        if (!pts.length) continue;
        const size = 1.6 + i * 0.13;
        ctx.fillStyle = rgba(CYAN, (i + 1) / (BUCKETS * 1.6));
        ctx.beginPath();
        for (let p = 0; p < pts.length; p += 2) {
          ctx.rect(pts[p] - size / 2, pts[p + 1] - size / 2, size, size);
        }
        ctx.fill();
      }
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      drawGrid();

      // drifting code snippets
      ctx.textBaseline = "middle";
      for (const t of tokens) {
        ctx.font = `${t.size}px ${MONO}`;
        ctx.fillStyle = rgba(t.color, t.alpha);
        ctx.fillText(t.text, t.x + Math.sin(t.sway) * 8, t.y);
      }

      // neck, in local (u, v) space
      ctx.setTransform(
        dpr * cos,
        dpr * sin,
        -dpr * sin,
        dpr * cos,
        dpr * cx,
        dpr * cy,
      );
      const half = spacing * 3;

      const board = ctx.createLinearGradient(0, -half, 0, half);
      board.addColorStop(0, "rgba(17, 34, 64, 0)");
      board.addColorStop(0.5, "rgba(17, 34, 64, 0.55)");
      board.addColorStop(1, "rgba(17, 34, 64, 0)");
      ctx.fillStyle = board;
      ctx.fillRect(-L / 2, -half * 1.2, L, half * 2.4);

      ctx.strokeStyle = rgba(CYAN, 0.07);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let n = 1; n < frets.length; n++) {
        ctx.moveTo(frets[n], -half);
        ctx.lineTo(frets[n], half);
      }
      ctx.stroke();
      ctx.strokeStyle = rgba(CYAN, 0.16);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(frets[0], -half);
      ctx.lineTo(frets[0], half);
      ctx.stroke();

      ctx.fillStyle = rgba(CYAN, 0.07);
      ctx.beginPath();
      const r = spacing * 0.22;
      for (const n of [3, 5, 7, 9, 12, 15, 17]) {
        if (n >= frets.length) continue;
        const u = (frets[n - 1] + frets[n]) / 2;
        const vs = n === 12 ? [-spacing * 1.5, spacing * 1.5] : [0];
        for (const v of vs) {
          ctx.moveTo(u + r, v);
          ctx.arc(u, v, r, 0, Math.PI * 2);
        }
      }
      ctx.fill();

      // strings
      const du = L / (N - 1);
      strings.forEach((s, k) => {
        const v0 = stringV(k);
        const glow = Math.min(1, s.energy / 9);
        const color = lerpColor(CYAN, PINK, Math.min(1, glow * 1.3) * 0.75);

        const trace = () => {
          ctx.beginPath();
          ctx.moveTo(-L / 2, v0 + s.y[0]);
          for (let i = 1; i < N; i++) ctx.lineTo(-L / 2 + i * du, v0 + s.y[i]);
        };

        if (glow > 0.04) {
          trace();
          ctx.strokeStyle = rgba(color, 0.18 * glow);
          ctx.lineWidth = s.gauge + 6;
          ctx.stroke();
        }
        trace();
        ctx.strokeStyle = rgba(glow > 0.04 ? color : BLUE, 0.38 + 0.55 * glow);
        ctx.lineWidth = s.gauge;
        ctx.stroke();
      });

      // floating note / chord labels
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.textAlign = "center";
      for (const f of floaters) {
        const a = Math.min(1, f.life * 4) * Math.max(0, 1 - f.life / 2.4);
        ctx.font = `600 ${f.size}px ${MONO}`;
        ctx.fillStyle = rgba(f.color, 0.75 * a);
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.textAlign = "start";
    };

    const loop = (now) => {
      rafId = requestAnimationFrame(loop);
      const elapsed = now - lastFrame;
      if (elapsed < FRAME_INTERVAL - 1) return;
      update(now, Math.min(elapsed, 50) / 1000);
      lastFrame = now;
      draw();
    };

    const onPointerMove = (e) => {
      const p = toLocal(e.clientX, e.clientY);
      const now = performance.now();
      if (pointer && Math.abs(p.u) < L / 2) {
        const dv = p.v - pointer.v;
        strings.forEach((s, k) => {
          const v0 = stringV(k);
          if ((pointer.v - v0) * (p.v - v0) < 0) {
            const amp =
              Math.sign(dv) * Math.min(14, Math.max(4, Math.abs(dv) * 0.5));
            pluck(k, p.u, amp);
            lastPointerMove = now;
            const hit = toScreen(p.u, v0);
            addRipple(hit.x, hit.y, Math.min(1, Math.abs(amp) / 10));
            if (Math.random() < 0.7) {
              spawnFloater(
                e.clientX + rand(-10, 10),
                e.clientY - 18,
                Math.random() < 0.25 ? pick(["♪", "♫"]) : noteFor(k)[0],
                k % 2 ? CYAN : PINK,
              );
            }
          }
        });
      }
      pointer = p;
    };
    const onPointerLeave = () => {
      pointer = null;
    };

    let resizeTimer;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        layout();
        draw();
      }, 150);
    };

    layout();
    draw();
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <>
      <div className="stage-lights" ref={lightsRef} aria-hidden="true" />
      <canvas ref={canvasRef} className="guitar-bg" aria-hidden="true" />
      <button
        type="button"
        className={`sound-toggle ${soundOn ? "on" : ""}`}
        onClick={toggleSound}
        aria-pressed={soundOn}
        title={
          soundOn
            ? "Mute the guitar"
            : "Turn on sound, then strum the strings with your cursor"
        }
      >
        <span className="sound-toggle__icon" aria-hidden="true">
          {soundOn ? "♫" : "♪"}
        </span>
        {soundOn ? "Sound on" : "Sound off"}
        {soundOn && (
          <span className="sound-toggle__bars" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        )}
      </button>
    </>
  );
}

export default GuitarBackground;
