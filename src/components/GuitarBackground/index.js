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
const MAX_DPR = 1.5;
const FRAME_INTERVAL = 1000 / 60;
const TILT = -0.07; // radians
const GRID = 34; // dot grid spacing, px
const RIPPLE_SPEED = 420; // px/s
const RIPPLE_LIFE = 2.6; // s
const MONO = 'ui-monospace, "SFMono-Regular", Consolas, "Courier New", monospace';

// top -> bottom in tab order (high e first).
// Sim steps per frame scale with each string's real pitch, so they keep true
// frequency ratios (high e vibrates 4x faster than low E). Fretting shortens
// the vibrating length, which raises the visual frequency the same way.
const STRINGS = [
  { gauge: 1.0, freq: 329.63 },
  { gauge: 1.2, freq: 246.94 },
  { gauge: 1.5, freq: 196.0 },
  { gauge: 1.8, freq: 146.83 },
  { gauge: 2.1, freq: 110.0 },
  { gauge: 2.5, freq: 82.41 },
].map((s) => {
  const steps = Math.round(18 * (s.freq / 82.41));
  // Visible sustain: bass strings ring longer than treble ones. Convert a
  // half-life in seconds into a per-sim-step damping factor (at 60fps).
  const halfLife = 0.85 * Math.sqrt(82.41 / s.freq);
  return {
    ...s,
    steps,
    damp: Math.pow(0.5, 1 / (halfLife * 60 * steps)),
    dampMuted: Math.pow(0.5, 1 / (0.04 * 60 * steps)), // fretting-hand mute
  };
});
// Real strings only swing a millimetre or two: plucks displace the drawn
// string by a fraction of the strum force (which still drives glow and audio).
const VISUAL_AMP = 0.22;

const OPEN = [
  ["E4", 329.63],
  ["B3", 246.94],
  ["G3", 196.0],
  ["D3", 146.83],
  ["A2", 110.0],
  ["E2", 82.41],
];

// Real voicings, high e -> low E. frets: fret held (0 = open, null = muted).
const PROGRESSION = [
  {
    name: "Am", // x02210
    frets: [0, 1, 2, 2, 0, null],
    notes: [["E4", 329.63], ["C4", 261.63], ["A3", 220.0], ["E3", 164.81], ["A2", 110.0], null],
  },
  {
    name: "F", // 133211
    frets: [1, 1, 2, 3, 3, 1],
    notes: [["F4", 349.23], ["C4", 261.63], ["A3", 220.0], ["F3", 174.61], ["C3", 130.81], ["F2", 87.31]],
  },
  {
    name: "C", // x32010
    frets: [0, 1, 0, 2, 3, null],
    notes: [["E4", 329.63], ["C4", 261.63], ["G3", 196.0], ["E3", 164.81], ["C3", 130.81], null],
  },
  {
    name: "G", // 320003
    frets: [3, 0, 0, 0, 2, 3],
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
    let lastPointerTime = 0;

    const strings = STRINGS.map((s) => ({
      ...s,
      y: new Float32Array(N),
      prev: new Float32Array(N),
      next: new Float32Array(N),
      lo: new Float32Array(N), // per-frame motion-blur envelope
      hi: new Float32Array(N),
      stop: 0, // sim index the string is held at (0 = open)
      muted: false,
      energy: 0,
    }));
    const pluckQueue = []; // { at, k, u, amp, sound }
    const floaters = []; // rising note/chord labels
    const ripples = []; // { x, y, age, strength }
    let tokens = [];

    const currentChord = () =>
      chordIndex < 0 ? null : PROGRESSION[chordIndex % PROGRESSION.length];
    const noteFor = (k) => {
      const chord = currentChord();
      return chord ? chord.notes[k] : OPEN[k];
    };
    const uToIndex = (u) => Math.round(((u + L / 2) / L) * (N - 1));

    // Hold each string at its fret for the current chord: only the part from
    // the fret to the body vibrates, and muted strings are damped.
    const applyChord = (chord) => {
      strings.forEach((s, k) => {
        const fret = chord ? chord.frets[k] : 0;
        s.muted = fret === null;
        s.stop = fret ? Math.max(0, Math.min(N - 8, uToIndex(frets[fret]))) : 0;
        for (let i = 0; i <= s.stop; i++) {
          s.y[i] = 0;
          s.prev[i] = 0;
        }
      });
    };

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
      cy = H * (mobile ? 0.76 : 0.8);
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

      applyChord(currentChord());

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

    // delay (seconds) lets the audio keep sub-frame timing between strings
    const pluck = (k, u, amp, delay = 0) => {
      const s = strings[k];
      const start = s.stop;
      const end = N - 1;
      const pos = Math.max(start + 3, Math.min(end - 3, uToIndex(u)));
      const a = (s.muted ? amp * 0.35 : amp) * VISUAL_AMP;
      for (let i = start + 1; i < end; i++) {
        const tri = i < pos ? (i - start) / (pos - start) : (end - i) / (end - pos);
        s.y[i] += a * tri;
        s.prev[i] += a * tri;
      }
      const note = noteFor(k);
      if (note && !s.muted && soundOnRef.current && audioRef.current) {
        const p = toScreen(u, stringV(k));
        audioRef.current.pluck(
          k,
          note[1],
          Math.min(1, Math.abs(amp) / 12) * 0.8,
          (p.x / W) * 1.4 - 0.7,
          delay,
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
      applyChord(chord);
      const u = L * 0.22 + rand(-40, 40);
      const label = toScreen(u, stringV(0) - spacing * 1.5);
      spawnFloater(label.x, label.y, chord.name, PINK, 18);
      if (!strum) return;

      // a real strum sweeps all six strings; muted ones just thud
      const order = strumDown ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5];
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
        const { lo, hi } = s;
        const damp = s.muted ? s.dampMuted : s.damp;
        lo.set(y);
        hi.set(y);
        for (let step = 0; step < s.steps; step++) {
          for (let i = s.stop + 1; i < N - 1; i++) {
            const v =
              y[i] +
              (y[i] - prev[i]) * damp +
              C2 * (y[i - 1] - 2 * y[i] + y[i + 1]);
            next[i] = v;
            if (v < lo[i]) lo[i] = v;
            else if (v > hi[i]) hi[i] = v;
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
          const a = Math.max(Math.abs(lo[i]), Math.abs(hi[i]));
          if (a > e) e = a;
        }
        // normalised to strum force so the glow is as bright as before
        s.energy = e / VISUAL_AMP;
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
          // motion blur: the band the string swept through this frame
          ctx.beginPath();
          ctx.moveTo(-L / 2, v0 + s.hi[0]);
          for (let i = 1; i < N; i++) ctx.lineTo(-L / 2 + i * du, v0 + s.hi[i]);
          for (let i = N - 1; i >= 0; i--) ctx.lineTo(-L / 2 + i * du, v0 + s.lo[i]);
          ctx.closePath();
          ctx.fillStyle = rgba(color, 0.22 * glow);
          ctx.fill();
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
        // time between this event and the last, so a fast swipe across several
        // strings is heard as a quick strum in crossing order, not a block chord
        const span = Math.min(0.05, (now - lastPointerTime) / 1000);
        const hits = [];
        strings.forEach((s, k) => {
          const v0 = stringV(k);
          if ((pointer.v - v0) * (p.v - v0) < 0) {
            const t = (v0 - pointer.v) / dv; // 0..1 along the movement
            hits.push({ k, t, u: pointer.u + t * (p.u - pointer.u) });
          }
        });
        hits.sort((a, b) => a.t - b.t);
        const amp = Math.sign(dv) * Math.min(14, Math.max(4, Math.abs(dv) * 0.5));
        for (const h of hits) {
          const s = strings[h.k];
          // the first string crossed sounds now, later ones a few ms after
          pluck(h.k, h.u, amp, (h.t - hits[0].t) * span);
          lastPointerMove = now;
          const hit = toScreen(h.u, stringV(h.k));
          addRipple(hit.x, hit.y, Math.min(1, Math.abs(amp) / 10) * (s.muted ? 0.4 : 1));
          if (!s.muted && Math.random() < 0.7) {
            spawnFloater(
              hit.x + rand(-10, 10),
              hit.y - 18,
              Math.random() < 0.25 ? pick(["♪", "♫"]) : noteFor(h.k)[0],
              h.k % 2 ? CYAN : PINK,
            );
          }
        }
      }
      pointer = p;
      lastPointerTime = now;
    };
    // the loading screen asks for a chord as it opens up the page
    const onStrum = () => {
      nextChordAt = performance.now();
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
    window.addEventListener("strum", onStrum);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("strum", onStrum);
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
