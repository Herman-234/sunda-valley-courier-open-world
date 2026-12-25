// Tiny WebAudio sound garden: birdsong chirps, a soft gamelan-ish
// pluck on discoveries, bike putter and river hush. Everything is
// synthesised in code; no audio files ship with the game.

export function createAudio() {
  let ctx = null;
  let master = null;
  let birdTimer = 2;

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, dur, type = "sine", gain = 0.5, slideTo = null, delay = 0) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.015);
    env.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(env).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock() {
      if (ensure() && ctx.state === "suspended") ctx.resume();
    },
    pickup() {
      tone(660, 0.16, "triangle", 0.5);
      tone(990, 0.22, "triangle", 0.42, null, 0.07);
    },
    deliver() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, "triangle", 0.4, null, i * 0.09));
    },
    beacon() {
      tone(392, 0.7, "sine", 0.5);
      tone(588, 0.9, "sine", 0.34, null, 0.12);
    },
    goat() {
      tone(740, 0.16, "sawtooth", 0.12, 520);
      tone(740, 0.14, "sawtooth", 0.1, 560, 0.2);
    },
    talk() {
      tone(440 + Math.random() * 160, 0.12, "triangle", 0.28);
    },
    hop() {
      tone(300, 0.16, "sine", 0.25, 560);
    },
    update(dt, onBike, speed) {
      if (!ctx) return;
      birdTimer -= dt;
      if (birdTimer <= 0) {
        birdTimer = 2.4 + Math.random() * 4.5;
        const base = 1900 + Math.random() * 900;
        tone(base, 0.11, "sine", 0.1, base * 1.35);
        tone(base * 1.12, 0.09, "sine", 0.08, base * 0.9, 0.14);
      }
      if (onBike && speed > 40 && Math.random() < dt * 9) {
        tone(72 + speed * 0.11, 0.07, "square", 0.07);
      }
    },
  };
}
