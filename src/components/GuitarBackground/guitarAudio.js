/**
 * Tiny plucked-string synth (Karplus-Strong). No samples, no libraries.
 * Must be created from a user gesture (browser autoplay rules).
 */
export function createGuitarAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;

  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0.35;
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 4200;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 4;
  master.connect(tone);
  tone.connect(comp);
  comp.connect(ctx.destination);

  const cache = new Map();
  const voices = []; // one ringing voice per string, like a real guitar

  const buildBuffer = (freq) => {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * 2.6);
    const buffer = ctx.createBuffer(1, len, sr);
    const out = buffer.getChannelData(0);

    // Exact tuning: the loop delay must equal sr / freq samples. The two-tap
    // averaging filter adds 0.5 samples, the integer delay line adds `period`,
    // and a first-order all-pass supplies the remaining fraction (kept in
    // [0.1, 1.1) where the all-pass is well behaved).
    const loop = sr / freq;
    const period = Math.max(2, Math.floor(loop - 0.5 - 0.1));
    const frac = loop - 0.5 - period;
    const apC = (1 - frac) / (1 + frac);

    // excitation: low-passed noise burst (softer pick attack), no DC
    const ring = new Float32Array(period);
    let lp = 0;
    let mean = 0;
    for (let i = 0; i < period; i++) {
      lp += (Math.random() * 2 - 1 - lp) * 0.55;
      ring[i] = lp;
      mean += lp;
    }
    mean /= period;
    for (let i = 0; i < period; i++) ring[i] -= mean;

    let idx = 0;
    let peak = 0;
    let prevX = 0;
    let apIn = 0;
    let apOut = 0;
    for (let n = 0; n < len; n++) {
      const x = ring[idx];
      out[n] = x;
      if (Math.abs(x) > peak) peak = Math.abs(x);
      // averaging low-pass (string loss) with decay
      const avg = (x + prevX) * 0.5 * 0.9966;
      prevX = x;
      // fractional-delay all-pass: y[n] = C*x[n] + x[n-1] - C*y[n-1]
      const ap = apC * avg + apIn - apC * apOut;
      apIn = avg;
      apOut = ap;
      ring[idx] = ap;
      idx = idx + 1 === period ? 0 : idx + 1;
    }

    const norm = peak > 0 ? 0.8 / peak : 1;
    const fade = Math.floor(sr * 0.08);
    for (let n = 0; n < len; n++) {
      out[n] *= norm * (n > len - fade ? (len - n) / fade : 1);
    }
    return buffer;
  };

  // delay (s) schedules the note slightly later, e.g. later strings in a strum
  const pluck = (string, freq, velocity = 0.7, pan = 0, delay = 0) => {
    if (ctx.state !== "running") return;
    const now = ctx.currentTime + delay;

    const prev = voices[string];
    if (prev) {
      prev.gain.gain.setTargetAtTime(0, now, 0.02);
      prev.src.stop(now + 0.15);
    }

    let buffer = cache.get(freq);
    if (!buffer) {
      buffer = buildBuffer(freq);
      cache.set(freq, buffer);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = velocity;
    src.connect(gain);
    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      gain.connect(panner);
      panner.connect(master);
    } else {
      gain.connect(master);
    }
    src.start(now);
    voices[string] = { src, gain };
    src.onended = () => {
      if (voices[string]?.src === src) voices[string] = null;
    };
  };

  return {
    pluck,
    resume: () => ctx.resume(),
    suspend: () => ctx.suspend(),
  };
}
