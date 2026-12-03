// Sound effects made with the WebAudio API only — no audio files,
// no network. Every sound is a short synthesized tone or noise burst.
export class SoundFX {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }

  tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() { this.tone(660, 0.07, "sine", 0.12); }
  drop() { this.tone(220, 0.12, "triangle", 0.08, 0, 160); }
  good() {
    this.tone(523, 0.12, "sine", 0.16);
    this.tone(659, 0.12, "sine", 0.16, 0.08);
    this.tone(784, 0.2, "sine", 0.18, 0.16);
  }
  great() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, "triangle", 0.16, i * 0.07));
  }
  bad() { this.tone(180, 0.25, "sawtooth", 0.1, 0, 110); }
  tick() { this.tone(880, 0.05, "square", 0.05); }
  win() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.25, "sine", 0.18, i * 0.11));
  }
  lose() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.3, "triangle", 0.14, i * 0.14));
  }
}
