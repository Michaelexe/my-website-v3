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
    const period = Math.max(2, Math.round(sr / freq));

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
    for (let n = 0; n < len; n++) {
      const a = ring[idx];
      const next = idx + 1 === period ? 0 : idx + 1;
      ring[idx] = (a + ring[next]) * 0.5 * 0.9966;
      out[n] = a;
      if (Math.abs(a) > peak) peak = Math.abs(a);
      idx = next;
    }

    const norm = peak > 0 ? 0.8 / peak : 1;
    const fade = Math.floor(sr * 0.08);
    for (let n = 0; n < len; n++) {
      out[n] *= norm * (n > len - fade ? (len - n) / fade : 1);
    }
    return buffer;
  };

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
