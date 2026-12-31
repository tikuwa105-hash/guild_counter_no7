const SAVE_KEY = "guild_counter_no7_v12_4_save";
const DEFAULT_SAVE = { unlockedEndings: [], maxRank: 1, clearedOps: [], totalClears: 0 };

export function safeLoadSave() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return { ...DEFAULT_SAVE };
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const p = JSON.parse(raw);
    return {
      unlockedEndings: Array.isArray(p.unlockedEndings) ? p.unlockedEndings : [],
      maxRank: typeof p.maxRank === "number" ? Math.max(1, Math.min(5, p.maxRank)) : 1,
      clearedOps: Array.isArray(p.clearedOps) ? p.clearedOps : [],
      totalClears: typeof p.totalClears === "number" ? p.totalClears : 0,
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function safeWriteSave(data) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    }
  } catch {
    // ignore storage errors
  }
}

export function safeVibrate(ms) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore
  }
}

export class ProceduralFoley {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  ensure() {
    if (this.muted) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === "suspended") this.ctx.resume();
      return this.ctx;
    } catch {
      return null;
    }
  }
  tone(freq, dur, type = "sine", vol = 0.08, endFreq = null, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    try {
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch {
      // ignore
    }
  }
  noise(dur, vol = 0.05, hp = 900, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    try {
      const t = ctx.currentTime + delay;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const flt = ctx.createBiquadFilter();
      flt.type = "highpass";
      flt.frequency.value = hp;
      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt);
      flt.connect(g);
      g.connect(ctx.destination);
      src.start(t);
    } catch {
      // ignore
    }
  }
  paperFlip() { this.noise(0.055, 0.04, 1700); this.tone(360, 0.04, "triangle", 0.028, 240); }
  quillScratch() { this.noise(0.09, 0.04, 2400); this.tone(680, 0.06, "triangle", 0.03, 520, 0.02); }
  stampThud() { this.tone(125, 0.14, "sine", 0.16, 44); this.noise(0.05, 0.08, 420); safeVibrate(22); }
  waxPress() { this.tone(175, 0.16, "triangle", 0.12, 85); this.tone(520, 0.12, "sine", 0.05, 680, 0.06); safeVibrate(18); }
  apChime() { this.tone(740, 0.1, "sine", 0.07, 980); this.tone(1110, 0.12, "triangle", 0.045, 1320, 0.04); }
  pencilCircle() {
    this.noise(0.11, 0.044, 2100);
    this.noise(0.085, 0.036, 2800, 0.09);
    this.tone(480, 0.1, "triangle", 0.018, 760, 0.01);
  }
  spotHit(chain = 1) {
    const step = Math.min(8, Math.max(0, (chain || 1) - 1));
    const mult = Math.pow(2, step / 12);
    this.pencilCircle();
    this.tone(660 * mult, 0.1, "sine", 0.082, null, 0.02);
    this.tone(990 * mult, 0.15, "triangle", 0.082, null, 0.075);
    if (chain >= 5) {
      this.tone(1320 * mult, 0.2, "sine", 0.07, null, 0.13);
    }
    safeVibrate(chain >= 5 ? [14, 20, 18] : 15);
  }
  cleanApprove(chain = 1) {
    const step = Math.min(8, Math.max(0, (chain || 1) - 1));
    const mult = Math.pow(2, step / 12);
    this.stampThud();
    this.tone(587 * mult, 0.09, "sine", 0.075, null, 0.04);
    this.tone(880 * mult, 0.13, "triangle", 0.078, null, 0.095);
    if (chain >= 5) {
      this.tone(1174 * mult, 0.2, "sine", 0.07, null, 0.15);
    }
    safeVibrate(18);
  }
  baitReveal(chain = 1) {
    const step = Math.min(6, Math.max(0, (chain || 1) - 1));
    const mult = Math.pow(2, step / 12);
    this.pencilCircle();
    this.tone(440 * mult, 0.08, "triangle", 0.09);
    this.tone(660 * mult, 0.1, "sine", 0.09, null, 0.06);
    this.tone(880 * mult, 0.18, "triangle", 0.08, 760 * mult, 0.12);
    safeVibrate([20, 30, 20]);
  }
  contradictionDing(chain = 1) {
    const step = Math.min(6, Math.max(0, (chain || 1) - 1));
    const mult = Math.pow(2, step / 12);
    this.pencilCircle();
    this.tone(587 * mult, 0.09, "triangle", 0.09);
    this.tone(880 * mult, 0.12, "sine", 0.09, null, 0.06);
    this.tone(1174 * mult, 0.18, "sine", 0.08, null, 0.12);
    safeVibrate([15, 25, 20]);
  }
  spotMiss() { this.tone(240, 0.13, "sawtooth", 0.055, 150); safeVibrate(25); }
  slash() { this.noise(0.1, 0.065, 1800); this.tone(520, 0.09, "sawtooth", 0.045, 180); }
  assignPop(n = 1) { this.tone(380 + n * 70, 0.08, "triangle", 0.065, 480 + n * 70); }
  matchChime() { this.tone(523, 0.09, "sine", 0.07); this.tone(659, 0.11, "sine", 0.07, null, 0.06); this.tone(784, 0.14, "sine", 0.06, null, 0.12); }
  coinClink() { this.tone(1240, 0.07, "sine", 0.055); this.tone(1660, 0.1, "sine", 0.05, null, 0.05); }
  potionFizz() { this.noise(0.16, 0.045, 2600); this.tone(420, 0.16, "sine", 0.06, 840); }
  whistle() { this.tone(1380, 0.14, "sine", 0.055, 1540); }
  crackGlass() { this.noise(0.14, 0.09, 2800); this.tone(310, 0.18, "sawtooth", 0.065, 90); safeVibrate([25, 35, 30]); }
  fanfare() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.18, "triangle", 0.08, null, i * 0.07)); }
  eyePulse(up) { this.tone(up ? 210 : 410, 0.18, "triangle", 0.07, up ? 320 : 280); }
}

export const foley = new ProceduralFoley();
