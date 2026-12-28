import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";

// ============================================================================
// 1. SAFE STORAGE, HAPTICS & PROCEDURAL WEB AUDIO FOLEY
// ============================================================================
const SAVE_KEY = "guild_counter_no7_v12_4_save";
const DEFAULT_SAVE = { unlockedEndings: [], maxRank: 1, clearedOps: [], totalClears: 0 };

function safeLoadSave() {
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

function safeWriteSave(data) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    }
  } catch {
    // ignore storage errors
  }
}

function safeVibrate(ms) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore
  }
}

class ProceduralFoley {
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
  spotHit() { this.tone(660, 0.1, "sine", 0.08); this.tone(990, 0.14, "triangle", 0.08, null, 0.06); safeVibrate(15); }
  baitReveal() { this.tone(440, 0.08, "triangle", 0.09); this.tone(660, 0.1, "sine", 0.09, null, 0.06); this.tone(880, 0.18, "triangle", 0.08, 760, 0.12); safeVibrate([20, 30, 20]); }
  contradictionDing() { this.tone(587, 0.09, "triangle", 0.09); this.tone(880, 0.12, "sine", 0.09, null, 0.06); this.tone(1174, 0.18, "sine", 0.08, null, 0.12); safeVibrate([15, 25, 20]); }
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

const foley = new ProceduralFoley();

// ============================================================================
// 2. GLOBAL STYLES (ZERO DASHED/DOTTED FOCUS OR BORDERS, CALM CHLOE, PARCHMENT)
// ============================================================================
const GLOBAL_STYLES = `
  button:focus, button:focus-visible, button:active { outline: none !important; }
  button::before, button::after { content: none !important; }
  @keyframes chloeIdleBreath {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(0, -1.5px, 0); }
  }
  @keyframes chloeShockOnce {
    0%, 100% { transform: translate3d(0, 0, 0); }
    28% { transform: translate3d(-3px, 0, 0); }
    68% { transform: translate3d(3px, 0, 0); }
  }
  @keyframes microShake {
    0%, 100% { transform: translate3d(0, 0, 0); }
    25% { transform: translate3d(-4px, 2px, 0); }
    50% { transform: translate3d(4px, -2px, 0); }
    75% { transform: translate3d(-2px, 1px, 0); }
  }
  @keyframes stampSlam {
    0% { transform: translate3d(0, -18px, 0) scale(2.6) rotate(-28deg); opacity: 0; }
    62% { transform: translate3d(0, 2px, 0) scale(0.92) rotate(-17deg); opacity: 1; }
    100% { transform: translate3d(0, 0, 0) scale(1) rotate(-19deg); opacity: 1; }
  }
  @keyframes scanSweep {
    0% { transform: translate3d(-120%, 0, 0) skewX(-18deg); opacity: 0; }
    15% { opacity: 1; }
    82% { opacity: 1; }
    100% { transform: translate3d(420%, 0, 0) skewX(-18deg); opacity: 0; }
  }
  @keyframes scanVeil {
    0% { opacity: 0; }
    18% { opacity: 1; }
    72% { opacity: 1; }
    100% { opacity: 0; }
  }
  @keyframes apPop {
    0% { transform: scale(1); opacity: 1; }
    100% { transform: scale(2.1); opacity: 0; }
  }
  @keyframes apPreviewPulse {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.24); opacity: 0.65; }
  }
  @keyframes floatUpFade {
    0% { transform: translateY(0); opacity: 1; }
    100% { transform: translateY(-20px); opacity: 0; }
  }
  @keyframes particleBurst {
    0% { transform: translate(0, 0) scale(1); opacity: 1; }
    100% { transform: translate(var(--dx), var(--dy)) scale(0.2); opacity: 0; }
  }
  @keyframes slashCross {
    0% { transform: scaleX(0) rotate(-6deg); }
    100% { transform: scaleX(1) rotate(-6deg); }
  }
  @keyframes reportDrop {
    0% { transform: translateY(-8px) scale(0.97); opacity: 0; }
    100% { transform: translateY(0) scale(1); opacity: 1; }
  }
  .chloe-calm-idle {
    will-change: transform;
    animation: chloeIdleBreath 6s ease-in-out infinite;
  }
  .chloe-shock-bump {
    will-change: transform;
    animation: chloeShockOnce 240ms ease-out 1;
  }
  .paper-grain {
    background-color: #f5ecd7;
    background-image: linear-gradient(180deg, #f8f1e2 0%, #efe3c6 100%);
  }
  .doc-zone-idle {
    border: 1px solid transparent;
    outline: none !important;
    box-shadow: none !important;
    transition: none !important;
  }
  .doc-zone-clean {
    border: 1px solid transparent;
    outline: none !important;
    box-shadow: none !important;
    transition: background-color 140ms ease;
  }
  @media (hover: hover) and (pointer: fine) {
    .doc-zone-clean:hover {
      border-color: rgba(184, 138, 59, 0.5);
      background-color: rgba(184, 138, 59, 0.08);
    }
  }
  .doc-zone-clean:active {
    background-color: rgba(184, 138, 59, 0.14);
  }
  .doc-zone-clean:focus,
  .doc-zone-clean:focus-visible {
    outline: none !important;
    box-shadow: none !important;
  }
  .doc-zone-found {
    border: 1px solid rgba(142, 42, 43, 0.55);
    border-left: 3px solid #8e2a2b;
    background-color: rgba(142, 42, 43, 0.08);
    outline: none !important;
    box-shadow: none !important;
    transition: none !important;
  }
  .doc-zone-hazard {
    border: 1px solid rgba(30, 74, 80, 0.55);
    border-left: 3px solid #1e4a50;
    background-color: rgba(30, 74, 80, 0.09);
    outline: none !important;
    box-shadow: none !important;
    transition: none !important;
  }
  .seal-well-btn .seal-well-ring {
    stroke: transparent;
    transition: stroke 160ms ease;
  }
  @media (hover: hover) and (pointer: fine) {
    .seal-well-btn:hover .seal-well-ring {
      stroke: rgba(184, 138, 59, 0.65);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    *, .chloe-calm-idle, .chloe-shock-bump {
      animation: none !important;
      transition-duration: 0.01ms !important;
    }
    .particle-burst-layer,
    .scan-beam {
      display: none !important;
    }
  }
`;

// ============================================================================
// 3. INLINE SVGs, SOLID 58x58 WAX SEAL & CALM ANIMATED CHLOE
// ============================================================================
function Icon({ name, className = "w-4 h-4" }) {
  const p = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", className };
  switch (name) {
    case "apDiamond":
      return <svg viewBox="0 0 24 24" className={className} fill="currentColor"><polygon points="12,2 21,12 12,22 3,12" /></svg>;
    case "apDiamondHollow":
      return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2"><polygon points="12,3 20,12 12,21 4,12" /></svg>;
    case "coin":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9.5" />
          <circle cx="12" cy="12" r="6.2" opacity="0.6" />
          <line x1="12" y1="8.2" x2="12" y2="15.8" />
        </svg>
      );
    case "eye":
      return <svg {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>;
    case "seal":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor">
          <circle cx="12" cy="12" r="9.5" />
          <circle cx="12" cy="12" r="6.2" fill="none" stroke="#f5ecd7" strokeWidth="1.4" opacity="0.9" />
          <path d="M12 8.2l2.6 3.8-2.6 3.8-2.6-3.8z" fill="#f5ecd7" opacity="0.92" />
        </svg>
      );
    case "sealBroken":
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M8 7l4 5-2 2 5 4" />
        </svg>
      );
    case "book":
      return <svg {...p}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>;
    case "sound":
      return <svg {...p}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></svg>;
    case "mute":
      return <svg {...p}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M23 9l-6 6M17 9l6 6" /></svg>;
    case "check":
      return <svg {...p}><polyline points="20 6 9 17 4 12" /></svg>;
    case "lock":
      return <svg {...p}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
    case "x":
      return <svg {...p}><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>;
    default:
      return null;
  }
}

const SEAL_ANOMALIES = {
  pos_shift: {
    memo: "封蝋が規定の押印窪みから大きくズレて押されている",
    praise: "よく気づいたわね。規定の位置から大きく外れてるじゃない、急造の偽物よ。",
  },
  tilt: {
    memo: "封蝋のギルド紋が斜めに大きく傾いている",
    praise: "鋭いわね。印章の向きが斜めに傾いてるわ、正規の係の押し方じゃないわね。",
  },
  upside_down: {
    memo: "封蝋のギルド紋が上下逆さまに押されている",
    praise: "よく気づいたわね、紋章が上下逆さまじゃない。慌てて偽造した証拠よ。",
  },
  size_wrong: {
    memo: "封蝋の大きさが本部支給の正規印と一致していない",
    praise: "目が利くじゃない。正規の印より大きさが違うわ、別の印章を使ってるのね。",
  },
  wrong_mark: {
    memo: "封蝋にギルド紋ではなくマルコ商会の菱紋が押されている",
    praise: "お見事！ これ、ギルドの剣盾じゃなくてマルコ商会の菱紋よ。",
  },
  color_wrong: {
    memo: "封蝋の色が本部支給の朱赤ではなく別顔料になっている",
    praise: "よく見抜いたわね。本部支給の朱赤と顔料が違うわ、別所で作られた蝋ね。",
  },
  chipped: {
    memo: "封蝋の縁が大きく欠け、表面にヒビが入っている",
    praise: "細かいところまで見てるわね。一度剥がして貼り直した破損痕よ。",
  },
  double_press: {
    memo: "封蝋の印影がズレて二重に押し直されている",
    praise: "気づいたのね。別の封蝋の上から無理やり押し直した跡が残ってるわ。",
  },
};
const SEAL_ANOMALY_KEYS = Object.keys(SEAL_ANOMALIES);

function DocumentWaxSeal({ variant = "normal", highlighted = false }) {
  const isWrongColor = variant === "color_wrong";
  const colorPalette = isWrongColor
    ? { fill: "#5e2d5a", stroke: "#2c112a", inner: "#dfc4dc" }
    : { fill: "#8e2a2b", stroke: "#5c1111", inner: "#e0b563" };

  let transform = "";
  let radius = 20;
  if (variant === "pos_shift") transform = "translate(7, -6)";
  else if (variant === "tilt") transform = "rotate(40 32 32)";
  else if (variant === "upside_down") transform = "rotate(180 32 32)";
  else if (variant === "size_wrong") radius = 14;

  const renderCrest = () => {
    if (variant === "wrong_mark") {
      return (
        <g>
          <polygon points="32,19 42,32 32,45 22,32" fill="none" stroke={colorPalette.inner} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="3.6" fill="none" stroke={colorPalette.inner} strokeWidth="1.6" />
          <line x1="24" y1="32" x2="40" y2="32" stroke={colorPalette.inner} strokeWidth="1.2" />
        </g>
      );
    }
    const sc = radius / 20;
    return (
      <g transform={`translate(32,32) scale(${sc}) translate(-32,-32)`}>
        <circle cx="32" cy="20" r="1.7" fill={colorPalette.inner} />
        <path d="M25 23.5 L39 23.5 L37.8 35 L32 42.5 L26.2 35 Z" fill="none" stroke={colorPalette.inner} strokeWidth="1.8" strokeLinejoin="round" />
        <line x1="32" y1="22.8" x2="32" y2="41.2" stroke={colorPalette.inner} strokeWidth="1.7" strokeLinecap="round" />
        <line x1="28" y1="30" x2="36" y2="30" stroke={colorPalette.inner} strokeWidth="1.5" strokeLinecap="round" />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 64 64" className="w-[58px] h-[58px] shrink-0 select-none">
      <circle cx="32" cy="32" r="25.5" fill="rgba(122, 92, 58, 0.09)" />
      <path d="M 15 49 A 24.5 24.5 0 0 0 49 15" fill="none" stroke="rgba(255, 250, 238, 0.5)" strokeWidth="1.2" strokeLinecap="round" />
      <circle
        cx="32"
        cy="32"
        r="25"
        fill="none"
        className={highlighted ? undefined : "seal-well-ring"}
        stroke={highlighted ? "rgba(142, 42, 43, 0.85)" : "rgba(116, 86, 52, 0.25)"}
        strokeWidth={highlighted ? "1.8" : "1"}
      />
      <g transform={transform}>
        {variant === "double_press" && (
          <circle cx="36.5" cy="28" r="18.5" fill="#6d1414" stroke="#3c0909" strokeWidth="1.2" opacity="0.55" />
        )}
        {variant === "chipped" ? (
          <path d="M32 12 A20 20 0 0 1 48 21 L42 26 L51.5 31 A20 20 0 1 1 32 12 Z" fill={colorPalette.fill} stroke={colorPalette.stroke} strokeWidth="1.7" />
        ) : (
          <circle cx="32" cy="32" r={radius} fill={colorPalette.fill} stroke={colorPalette.stroke} strokeWidth="1.7" />
        )}
        <circle cx="32" cy="32" r={Math.max(9, radius - 4)} fill="none" stroke={colorPalette.inner} strokeWidth="1.1" opacity="0.9" />
        {renderCrest()}
        {variant === "chipped" && (
          <path d="M21 19 L30 30 L27 36 L41 47" stroke="#220d0d" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </g>
    </svg>
  );
}

// 5エリア別の組合承認印（依頼人欄の横・藍インクの印影。赤の封蝋とは役割を分離）
const STAMP_LABELS = {
  "北坑道": "ツルハシ",
  "港湾": "錨",
  "旧市街": "鍵",
  "教会区": "鐘",
  "王都郊外": "車輪",
  "菱紋運送": "輪車",
  "旧港湾組合": "破錨",
  "王都第八管理室": "欠秤",
  "黒曜商会": "黒菱",
  "東倉庫管理会": "割鍵",
  "灰蝋商社": "灰枠",
};

function ClientApprovalStamp({ variant = "北坑道", size = 26 }) {
  if (variant === "none") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        className="shrink-0 select-none"
        aria-label="承認印なし"
      >
        <circle cx="16" cy="16" r="12.5" fill="rgba(122, 92, 58, 0.05)" stroke="rgba(116, 86, 52, 0.3)" strokeWidth="1" />
        <text x="16" y="19.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="rgba(116, 86, 52, 0.36)">
          印
        </text>
      </svg>
    );
  }

  const isVoid = typeof variant === "string" && variant.startsWith("void_stamp:");
  const isMarco = variant === "marco_stamp";
  const areaKey = isVoid ? variant.slice("void_stamp:".length) : variant;
  const ink = "#2b4560";

  const renderGlyph = () => {
    if (isMarco) {
      return (
        <g>
          <polygon points="16,8.2 23.4,16 16,23.8 8.6,16" fill="none" stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="16" cy="16" r="1.9" fill={ink} />
        </g>
      );
    }
    if (areaKey === "菱紋運送") {
      return (
        <g>
          <polygon points="16,8.4 23.2,16 16,23.6 8.8,16" fill="none" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="16" cy="16" r="4.6" fill="none" stroke={ink} strokeWidth="1.4" />
        </g>
      );
    }
    if (areaKey === "旧港湾組合") {
      return (
        <g>
          <line x1="16" y1="9.2" x2="16" y2="22.8" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M9.8 18.8 Q13.5 23.8 16 21.8" fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M18.2 19.6 Q21.5 21.5 22.6 18.2" fill="none" stroke={ink} strokeWidth="1.5" strokeDasharray="2 2" />
        </g>
      );
    }
    if (areaKey === "王都第八管理室") {
      return (
        <g>
          <line x1="9.5" y1="12.5" x2="22.5" y2="12.5" stroke={ink} strokeWidth="1.7" strokeLinecap="round" />
          <line x1="16" y1="9.5" x2="16" y2="22.8" stroke={ink} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M9.5 12.5 L12.5 18.5 L8.8 18.5 Z" fill="none" stroke={ink} strokeWidth="1.4" />
        </g>
      );
    }
    if (areaKey === "黒曜商会") {
      return (
        <g>
          <polygon points="16,8 23.8,16 16,24 8.2,16" fill={ink} opacity="0.28" stroke={ink} strokeWidth="1.7" />
          <polygon points="16,11.5 20.2,16 16,20.5 11.8,16" fill="#f5ecd7" stroke={ink} strokeWidth="1.3" />
        </g>
      );
    }
    if (areaKey === "東倉庫管理会") {
      return (
        <g>
          <circle cx="11.6" cy="16" r="3.2" fill="none" stroke={ink} strokeWidth="1.7" />
          <line x1="14.8" y1="16" x2="21.2" y2="16" stroke={ink} strokeWidth="1.7" strokeLinecap="round" />
          <line x1="22.8" y1="14.2" x2="24.5" y2="17.8" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );
    }
    if (areaKey === "灰蝋商社") {
      return (
        <g>
          <rect x="10.2" y="10.2" width="11.6" height="11.6" rx="2" fill="none" stroke={ink} strokeWidth="1.7" />
          <line x1="10.2" y1="10.2" x2="21.8" y2="21.8" stroke={ink} strokeWidth="1.4" />
          <line x1="21.8" y1="10.2" x2="10.2" y2="21.8" stroke={ink} strokeWidth="1.4" />
        </g>
      );
    }
    if (areaKey === "北坑道") {
      return (
        <g>
          <line x1="16" y1="10" x2="16" y2="23.2" stroke={ink} strokeWidth="2" strokeLinecap="round" />
          <path d="M8.8 14 Q16 8.4 23.2 14" fill="none" stroke={ink} strokeWidth="2.1" strokeLinecap="round" />
          <line x1="13.6" y1="12.8" x2="18.4" y2="12.8" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );
    }
    if (areaKey === "港湾") {
      return (
        <g>
          <circle cx="16" cy="9.6" r="1.9" fill="none" stroke={ink} strokeWidth="1.5" />
          <line x1="16" y1="11.5" x2="16" y2="22.4" stroke={ink} strokeWidth="1.9" strokeLinecap="round" />
          <line x1="12" y1="14.2" x2="20" y2="14.2" stroke={ink} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M9.6 18.6 Q16 24.8 22.4 18.6" fill="none" stroke={ink} strokeWidth="1.9" strokeLinecap="round" />
        </g>
      );
    }
    if (areaKey === "旧市街") {
      return (
        <g>
          <circle cx="11.8" cy="16" r="3.5" fill="none" stroke={ink} strokeWidth="1.8" />
          <line x1="15.3" y1="16" x2="23.8" y2="16" stroke={ink} strokeWidth="1.9" strokeLinecap="round" />
          <line x1="19.8" y1="16" x2="19.8" y2="20" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="22.8" y1="16" x2="22.8" y2="19.2" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    }
    if (areaKey === "教会区") {
      return (
        <g>
          <circle cx="16" cy="8.9" r="1.2" fill={ink} />
          <path d="M16 10.1 C12.6 10.1 11.2 13 11.2 16.4 L9.4 20.4 L22.6 20.4 L20.8 16.4 C20.8 13 19.4 10.1 16 10.1 Z" fill="none" stroke={ink} strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="16" cy="22.5" r="1.5" fill={ink} />
        </g>
      );
    }
    return (
      <g>
        <circle cx="16" cy="16" r="6.7" fill="none" stroke={ink} strokeWidth="1.8" />
        <circle cx="16" cy="16" r="1.5" fill={ink} />
        <line x1="16" y1="9.3" x2="16" y2="22.7" stroke={ink} strokeWidth="1.2" />
        <line x1="10.2" y1="12.7" x2="21.8" y2="19.3" stroke={ink} strokeWidth="1.2" />
        <line x1="21.8" y1="12.7" x2="10.2" y2="19.3" stroke={ink} strokeWidth="1.2" />
      </g>
    );
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className="shrink-0 select-none"
      style={{ opacity: isVoid ? 0.72 : 0.92 }}
      aria-label={isVoid ? "失効した承認印" : isMarco ? "菱紋の承認印" : `${areaKey}の承認印`}
    >
      <circle cx="16" cy="16" r="13.8" fill="none" stroke={ink} strokeWidth="1.6" />
      <circle cx="16" cy="16" r="11.2" fill="none" stroke={ink} strokeWidth="0.7" opacity="0.8" />
      {renderGlyph()}
      {isVoid && (
        <g stroke="#7a2c2c" strokeWidth="1.3" opacity="0.78" strokeLinecap="round">
          <line x1="5.6" y1="23.8" x2="23.8" y2="5.6" />
          <line x1="8.2" y1="26.4" x2="26.4" y2="8.2" />
        </g>
      )}
    </svg>
  );
}

// Hand-inked Etrian Odyssey-style Cute Calm Chloe Portrait (STRICTLY NO GLASSES)
const AnimatedChloe = React.memo(function AnimatedChloe({ mood = "normal", speaking = false, shockOnce = false, size = "md", onClick }) {
  const [blink, setBlink] = useState(false);
  const [talkOpen, setTalkOpen] = useState(false);

  useEffect(() => {
    let t1, t2;
    const schedule = () => {
      t1 = setTimeout(() => {
        setBlink(true);
        t2 = setTimeout(() => { setBlink(false); schedule(); }, 135);
      }, 4000 + Math.random() * 2000);
    };
    schedule();
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useEffect(() => {
    if (!speaking) { setTalkOpen(false); return; }
    const iv = setInterval(() => setTalkOpen((v) => !v), 140);
    return () => clearInterval(iv);
  }, [speaking]);

  const dim = size === "lg" ? "w-28 h-28" : "w-16 h-16";
  const browL = { normal: "M40 48 Q47 45 53 48", smug: "M40 49 Q47 46 53 48", warn: "M39 46 L53 51", think: "M40 46 Q47 48 53 46", shock: "M39 43 Q46 39 53 44", soft: "M40 49 Q47 46 53 48" }[mood] || "M40 48 Q47 45 53 48";
  const browR = { normal: "M67 48 Q73 45 80 48", smug: "M67 47 Q73 42 81 46", warn: "M67 51 L81 46", think: "M67 46 Q74 44 81 48", shock: "M67 44 Q74 39 81 43", soft: "M67 48 Q73 46 80 49" }[mood] || "M67 48 Q73 45 80 48";
  const mouthPath = { normal: "M54 71 Q60 74 66 71", smug: "M53 72 Q62 74 69 68", warn: "M54 73 Q60 71 66 73", think: "M55 72 Q60 71 64 72.5", soft: "M53 70 Q60 76 67 70" }[mood] || "M54 71 Q60 74 66 71";

  return (
    <div
      onClick={onClick}
      className={`relative ${dim} rounded-2xl overflow-hidden border-2 border-[#b88a3b] bg-gradient-to-b from-[#1e4a50] via-[#2e231c] to-[#1d1815] shadow-md shrink-0 ${
        shockOnce ? "chloe-shock-bump" : "chloe-calm-idle"
      } ${onClick ? "cursor-pointer" : ""}`}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full block">
        <path d="M22 50 C18 22, 38 11, 60 11 C82 11, 102 22, 98 50 L102 89 C91 84, 83 89, 77 92 L43 92 C37 89, 29 84, 18 89 Z" fill="#4f3529" stroke="#2e231c" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M21 120 C21 93, 39 83, 60 83 C81 83, 99 93, 99 120 Z" fill="#4e3a30" stroke="#2e231c" strokeWidth="2.4" />
        <path d="M40 86 L60 84 L80 86 L74 120 L46 120 Z" fill="#1e4a50" stroke="#2e231c" strokeWidth="2" />
        <path d="M47 84 L60 105 L73 84 Z" fill="#f5ecd7" stroke="#2e231c" strokeWidth="1.6" />
        <path d="M51 90 L44 100 L54 98 L60 93 L66 98 L76 100 L69 90 Z" fill="#8e2a2b" stroke="#2e231c" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="60" cy="91" r="4.2" fill="#b88a3b" stroke="#2e231c" strokeWidth="1.4" />
        <g transform="rotate(-14 96 72)">
          <path d="M90 92 L98 48" stroke="#b88a3b" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M98 48 C108 51, 108 69, 94 76 C92 67, 92 56, 98 48 Z" fill="#efe3c6" stroke="#2e231c" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
        <rect x="52" y="74" width="16" height="14" rx="4" fill="#efd2b9" stroke="#2e231c" strokeWidth="2" />
        <path d="M31 48 C31 70, 45 81, 60 81 C75 81, 89 70, 89 48 C89 28, 76 21, 60 21 C44 21, 31 28, 31 48 Z" fill="#f6dec7" stroke="#2e231c" strokeWidth="2.4" />
        <ellipse cx="42" cy="64" rx="6.2" ry="3.4" fill="#d97b72" opacity={mood === "soft" ? 0.38 : 0.16} />
        <ellipse cx="78" cy="64" rx="6.2" ry="3.4" fill="#d97b72" opacity={mood === "soft" ? 0.38 : 0.16} />
        {blink ? (
          <>
            <path d="M40 57 Q47 61 54 57" stroke="#2e231c" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <path d="M66 57 Q73 61 80 57" stroke="#2e231c" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="47" cy="56.5" rx="4.9" ry={mood === "shock" ? 5.6 : mood === "warn" ? 3.8 : 4.8} fill="#1b7d7c" stroke="#2e231c" strokeWidth="1.6" />
            <circle cx="48.6" cy="54.8" r="1.4" fill="#f5ecd7" />
            <ellipse cx="73" cy="56.5" rx="4.9" ry={mood === "shock" ? 5.6 : mood === "warn" ? 3.8 : 4.8} fill="#1b7d7c" stroke="#2e231c" strokeWidth="1.6" />
            <circle cx="74.6" cy="54.8" r="1.4" fill="#f5ecd7" />
            <path d="M39 53 Q47 49.5 54.5 53" stroke="#2e231c" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <path d="M65.5 53 Q73 49.5 81 53" stroke="#2e231c" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          </>
        )}
        <path d={browL} stroke="#3c261d" strokeWidth="2.1" fill="none" strokeLinecap="round" />
        <path d={browR} stroke="#3c261d" strokeWidth="2.1" fill="none" strokeLinecap="round" />
        <path d="M60 62 L59 65" stroke="#b58d70" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        {mood === "shock" || talkOpen ? (
          <ellipse cx="60" cy="72" rx={mood === "shock" ? 3.4 : 2.8} ry={mood === "shock" ? 4 : 2.4} fill="#8a3b34" stroke="#2e231c" strokeWidth="1.2" />
        ) : (
          <path d={mouthPath} stroke="#7d3b32" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        )}
        <path d="M27 46 C31 20, 50 13, 60 13 C73 13, 90 21, 93 46 C83 31, 75 28, 69 41 C63 27, 54 27, 48 43 C42 29, 34 34, 27 46 Z" fill="#614233" stroke="#2e231c" strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    </div>
  );
}););

const CedricPortrait = React.memo(function CedricPortrait({ size = "sm" }) {
  const dim = size === "lg" ? "w-28 h-28" : "w-16 h-16";
  return (
    <div className={`${dim} rounded-2xl overflow-hidden border-2 border-[#2dd4bf] bg-gradient-to-b from-[#1d3b3c] to-[#181310] shrink-0`}>
      <svg viewBox="0 0 120 120" className="w-full h-full block">
        <path d="M18 120 C22 86, 40 78, 60 78 C80 78, 98 86, 102 120 Z" fill="#294344" stroke="#1c1612" strokeWidth="2.2" />
        <path d="M46 80 L60 100 L74 80 Z" fill="#efe3c6" stroke="#1c1612" strokeWidth="1.5" />
        <ellipse cx="60" cy="50" rx="20" ry="23" fill="#eed6c2" stroke="#2e231c" strokeWidth="2.2" />
        <path d="M36 45 C38 19, 82 19, 84 45 C75 29, 62 28, 51 35 C44 29, 39 36, 36 45 Z" fill="#4e3d33" stroke="#2e231c" strokeWidth="2" />
        <path d="M40 47 Q47 45 53 47" stroke="#2e231c" strokeWidth="2" fill="none" />
        <path d="M67 47 Q73 45 80 47" stroke="#2e231c" strokeWidth="2" fill="none" />
        <circle cx="47" cy="53" r="2.7" fill="#1e4a50" />
        <circle cx="73" cy="53" r="2.7" fill="#1e4a50" />
        <path d="M52 67 Q60 69 68 67" stroke="#6f4f42" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function ParticleBurst({ x, y, color = "#8e2a2b", count = 10 }) {
  if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return null;
  }
  return (
    <div className="particle-burst-layer pointer-events-none absolute inset-0 overflow-hidden z-30">
      {Array.from({ length: count }).map((_, i) => {
        const ang = (Math.PI * 2 * i) / count;
        const dist = 22 + (i % 3) * 12;
        return (
          <span
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full opacity-0"
            style={{
              left: x,
              top: y,
              backgroundColor: color,
              "--dx": `${Math.cos(ang) * dist}px`,
              "--dy": `${Math.sin(ang) * dist}px`,
              animation: "particleBurst 0.48s ease-out forwards",
            }}
          />
        );
      })}
    </div>
  );
}

// ============================================================================
// 4. V12.4 DATA POOLS, STANDARDIZED 5G REWARDS, 8 SUBTLE REWARD ANOMALIES
// ============================================================================
const RANKS = ["E", "D", "C", "B", "A"];
const rankVal = (r) => Math.max(1, RANKS.indexOf(r) + 1);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const randStep5 = (lo, hi) => Math.round((lo + Math.random() * (hi - lo)) / 5) * 5;

const RANK_REWARD_RANGES = {
  E: [25, 45],
  D: [40, 65],
  C: [60, 90],
  B: [85, 125],
  A: [120, 175],
};

function rankRewardRange(r) {
  return RANK_REWARD_RANGES[r] || [30, 50];
}

const SKETCHY_NOTES = ["※成功後手渡", "※換金票払", "※着払控除", "※一部現物"];

const DANGER_TAGS = {
  poison: {
    id: "poison",
    label: "毒",
    trait: "毒耐",
    cls: "bg-[#256d49] text-[#f5ecd7]",
    glow: "border-[#48a878] shadow-[0_0_8px_rgba(72,168,120,0.4)]",
    chloeHint: "毒気が流れているみたいね。毒に強い者か、解毒の準備をしてから送り出して。",
    shortFit: "毒への対処が得意な子",
  },
  dark: {
    id: "dark",
    label: "暗闇",
    trait: "暗視",
    cls: "bg-[#364e7a] text-[#f5ecd7]",
    glow: "border-[#6187d4] shadow-[0_0_8px_rgba(97,135,212,0.4)]",
    chloeHint: "足元が見えない現場よ。夜目が利く者か、明かりの扱いに慣れた人を回してちょうだい。",
    shortFit: "暗所慣れした子",
  },
  curse: {
    id: "curse",
    label: "呪い",
    trait: "浄化",
    cls: "bg-[#5f4b8b] text-[#f5ecd7]",
    glow: "border-[#9e86d6] shadow-[0_0_8px_rgba(158,134,214,0.4)]",
    chloeHint: "気味の悪い気配がするわね。呪いやお祓いの心得がある者に任せたほうが安心よ。",
    shortFit: "お祓い慣れした子",
  },
  strong: {
    id: "strong",
    label: "強敵",
    trait: "対強",
    cls: "bg-[#8e2a2b] text-[#f5ecd7]",
    glow: "border-[#e06d7d] shadow-[0_0_8px_rgba(224,109,125,0.4)]",
    chloeHint: "まともにやり合うと骨が折れそうね。腕っ節の強い前衛か、二人組で押し切るのが堅実よ。",
    shortFit: "荒事に強い前衛",
  },
};
const TRAIT_TO_TAG = { "毒耐": "poison", "暗視": "dark", "浄化": "curse", "対強": "strong" };

function buildNaturalHazardHint(tagKeys) {
  if (!tagKeys || tagKeys.length === 0) return "裏を取ったけど、この書類に危険はなさそうね。安心して送り出しなさい。";
  if (tagKeys.length === 1) return DANGER_TAGS[tagKeys[0]].chloeHint;
  const labels = tagKeys.map((t) => DANGER_TAGS[t].label).join("と");
  const fits = tagKeys.map((t) => DANGER_TAGS[t].shortFit).join("、");
  return `${labels}の気配が重なっているわ。${fits}を組ませて備えるのが無難ね。`;
}

const AREAS = [
  {
    id: "北坑道", code: "K",
    subs: ["第3縦坑", "トロッコ軌道", "旧排水路", "崩落跡脇"],
    distinctSubs: ["第3縦坑", "トロッコ軌道", "崩落跡脇"],
    factions: ["採掘組合", "坑道保全部", "鉱石搬出班"],
    notice: "※北坑道・第3縦坑は今朝の落盤で封鎖中（立入不可）。",
    contradictSub: "第3縦坑",
    contradictMemo: "他依頼の公式連絡と矛盾：今朝の落盤で封鎖中の「第3縦坑」が現場になっている",
  },
  {
    id: "港湾", code: "P",
    subs: ["税関裏桟橋", "倉庫街東", "第3埠頭", "旧灯台下"],
    distinctSubs: ["税関裏桟橋", "第3埠頭", "旧灯台下"],
    factions: ["港湾組合", "税関事務局", "荷役組合"],
    notice: "※港湾・第3埠頭は濃霧のため入港・立入全面禁止。",
    contradictSub: "第3埠頭",
    contradictMemo: "他依頼の公式連絡と矛盾：濃霧で全面禁止の「第3埠頭」が現場になっている",
  },
  {
    id: "旧市街", code: "O",
    subs: ["時計塔裏", "古市場跡", "地下水道三区", "廃礼拝堂"],
    distinctSubs: ["時計塔裏", "古市場跡", "地下水道三区"],
    factions: ["旧市街自治会", "王都書記局", "水利管理庁"],
    notice: "※旧市街・地下水道三区は消毒のため本日終日立入禁止。",
    contradictSub: "地下水道三区",
    contradictMemo: "他依頼の公式連絡と矛盾：消毒で終日立入禁止の「地下水道三区」が現場になっている",
  },
  {
    id: "教会区", code: "C",
    subs: ["北納骨堂", "礼拝堂裏回廊", "地下書庫", "鐘楼別棟"],
    distinctSubs: ["北納骨堂", "礼拝堂裏回廊", "鐘楼別棟"],
    factions: ["教会区評議会", "救護院連盟", "聖堂管理部"],
    notice: "※教会区・北納骨堂は儀礼のため聖職者以外立入厳禁。",
    contradictSub: "北納骨堂",
    contradictMemo: "他依頼の公式連絡と矛盾：聖職者以外立入厳禁の「北納骨堂」が現場になっている",
  },
  {
    id: "王都郊外", code: "S",
    subs: ["街道関所", "森の廃屋", "薬草採取林", "東街道石橋"],
    distinctSubs: ["街道関所", "森の廃屋", "薬草採取林", "東街道石橋"],
    factions: ["荷馬車組合", "街道警備隊", "診療所連盟"],
    notice: "※王都郊外・東街道石橋は増水崩落のため本日全面通行止め。",
    contradictSub: "東街道石橋",
    contradictMemo: "他依頼の公式連絡と矛盾：増水崩落で通行止めの「東街道石橋」が現場になっている",
  },
];

const BENIGN_NOTICES = [
  { areaId: "旧市街", text: "※本日は定期市のため旧市街の大通りは混雑見込み（通行可）。" },
  { areaId: "港湾", text: "※港湾倉庫街は荷揚げ時間帯につき馬車の往来に注意。" },
  { areaId: "教会区", text: "※教会区鐘楼は正午に時報の鐘が鳴るが通常通り通行できる。" },
  { areaId: "王都郊外", text: "※王都郊外の街道関所は本日も通常通り検問を実施中。" },
  { areaId: "北坑道", text: "※北坑道の休憩所では本日温かい茶湯を配布している。" },
  { areaId: null, text: "※ギルド本部の定期便は夕刻到着予定（各窓口は通常稼働）。" },
];

function applyDateAreaAnomaly(areaObj, day, subLoc, bodyText) {
  if (Math.random() < 0.5) {
    const badDay = day === 1 ? 2 : Math.random() < 0.5 ? day - 1 : day + 1;
    return {
      dateDisplay: `${badDay}日目`,
      areaDisplay: `${areaObj.id}・${subLoc}`,
      bodyText,
      memo: `日付の不一致：本日は${day}日目なのに「${badDay}日目」の日付になっている`,
    };
  }
  const otherArea = pick(AREAS.filter((a) => a.id !== areaObj.id));
  const otherSub = pick(otherArea.distinctSubs || otherArea.subs);
  const nextBody = bodyText.includes(subLoc) ? bodyText.split(subLoc).join("現地") : bodyText;
  return {
    dateDisplay: `${day}日目`,
    areaDisplay: `${areaObj.id}・${otherSub}`,
    bodyText: nextBody,
    memo: `地名の食い違い：「${otherSub}」は${areaObj.id}ではなく${otherArea.id}の現場だ`,
  };
}

const CLIENT_TITLES = ["書記官", "現場監督", "代理", "会計係", "管理人", "手配役", "世話役", "番頭"];
const genClientForArea = (areaObj) => `${pick(areaObj.factions)}・${pick(CLIENT_TITLES)}`;
const genWrongJurisdictionClient = (areaObj) => {
  const other = pick(AREAS.filter((a) => a.id !== areaObj.id));
  return { client: `${pick(other.factions)}・${pick(CLIENT_TITLES)}`, otherArea: other.id };
};

const WATCHLIST_ORGS = [
  { org: "菱紋運送", role: "手配係", status: "取引停止・関連疑惑", stampType: "org", memo: "要注意名義：取引停止中の菱紋運送（専用印・商会との関連が疑われる）からの持ち込みだ" },
  { org: "旧港湾組合", role: "連絡係", status: "解散済", stampType: "org", memo: "失効名義：二年前に解散した旧港湾組合の専用印が使われている" },
  { org: "王都第八管理室", role: "書記", status: "廃止済", stampType: "org", memo: "失効名義：すでに廃止された王都第八管理室の専用印で出されている" },
  { org: "黒曜商会", role: "代理", status: "取引停止", stampType: "org", memo: "要注意名義：架空口座の疑いで取引停止中の黒曜商会の専用印からの持ち込みだ" },
  { org: "東倉庫管理会", role: "番頭", status: "解散済", stampType: "org", memo: "失効名義：すでに解散済みの東倉庫管理会の専用印が使われている" },
  { org: "灰蝋商社", role: "仲介人", status: "認可取消", stampType: "org", memo: "要注意名義：偽造印の流通疑いで認可を取り消された灰蝋商社の専用印からの持ち込みだ" },
];

const CLIENT_ANOMALY_ANON = [
  { name: "——", memo: "無記名依頼：正規窓口では依頼人の所属・実名と承認印が必須だ" },
  { name: "関係者一同", memo: "名義曖昧：責任者の実名・所属が記されておらず承認印もない" },
  { name: "代理人の代理", memo: "名義曖昧：誰からの依頼なのか辿れない不審な名義だ" },
  { name: "担当", memo: "記載不備：依頼人の氏名と所属組織が抜け落ちている" },
];
const CLIENT_PERSONA_MISMATCH = [
  "追伸、当方は表通りのパン屋の女将だが直接届けに来た。",
  "※差し出しは角の鍛冶屋・親方より（組合には内緒だ）。",
  "なお私は通りがかりの旅商なので、組合へは問い合わせるな。",
  "※実のところ酒場の常連同士で出し合った頼みだ、内密に頼む。",
];

function buildClientAnomaly(areaObj, bodyText, isBait = false) {
  const mode = pick(
    isBait
      ? ["wrong_stamp", "marco_stamp", "wrong_jurisdiction", "shady_org", "missing_stamp"]
      : ["wrong_stamp", "missing_stamp", "marco_stamp", "void_stamp", "wrong_jurisdiction", "anonymous", "shady_org", "persona_mismatch"]
  );
  if (mode === "wrong_stamp") {
    const other = pick(AREAS.filter((a) => a.id !== areaObj.id));
    return {
      client: genClientForArea(areaObj),
      clientStamp: other.id,
      bodyText,
      memo: `承認印違い：${areaObj.id}（${STAMP_LABELS[areaObj.id]}）ではなく、${other.id}（${STAMP_LABELS[other.id]}）の組合印が押されている`,
    };
  }
  if (mode === "missing_stamp") {
    const client = Math.random() < 0.3
      ? `${pick(areaObj.factions)}・見習い`
      : genClientForArea(areaObj);
    return {
      client,
      clientStamp: "none",
      bodyText,
      memo: "承認印なし：依頼人欄に所属組合の承認印が押されていない",
    };
  }
  if (mode === "marco_stamp") {
    return {
      client: genClientForArea(areaObj),
      clientStamp: "marco_stamp",
      bodyText,
      memo: "不審な承認印：組合の紋章ではなく、マルコ商会系の菱紋印が紛れ込んでいる",
    };
  }
  if (mode === "void_stamp") {
    return {
      client: genClientForArea(areaObj),
      clientStamp: `void_stamp:${areaObj.id}`,
      bodyText,
      memo: `失効印：${areaObj.id}の承認印に取り消し線が入っており、無効な旧印が使われている`,
    };
  }
  if (mode === "wrong_jurisdiction") {
    const w = genWrongJurisdictionClient(areaObj);
    return {
      client: w.client,
      clientStamp: w.otherArea,
      bodyText,
      memo: isBait
        ? `管轄違い：${w.otherArea}の組織（${STAMP_LABELS[w.otherArea]}印）が${areaObj.id}へ高報酬で釣ろうとしている`
        : `管轄違い：${w.otherArea}の組織（${STAMP_LABELS[w.otherArea]}印）が${areaObj.id}の案件を承認している`,
    };
  }
  if (mode === "anonymous") {
    const a = pick(CLIENT_ANOMALY_ANON);
    return { client: a.name, clientStamp: "none", bodyText, memo: a.memo };
  }
  if (mode === "shady_org") {
    const s = pick(WATCHLIST_ORGS);
    const spoofOtherArea = Math.random() < 0.45;
    const chosenStamp = spoofOtherArea ? pick(AREAS).id : s.org;
    const memo = spoofOtherArea
      ? `名簿＆印の偽装：要注意団体「${s.org}」なのに、${chosenStamp}（${STAMP_LABELS[chosenStamp]}印）の承認印を騙っている`
      : s.memo;
    return {
      client: `${s.org}・${s.role}`,
      clientStamp: chosenStamp,
      bodyText,
      memo,
    };
  }
  const normalClient = genClientForArea(areaObj);
  const mismatchLine = pick(CLIENT_PERSONA_MISMATCH);
  return {
    client: normalClient,
    clientStamp: areaObj.id,
    bodyText: `${bodyText} ${mismatchLine}`,
    memo: `名義の食い違い：依頼人欄は「${normalClient}」なのに、本文では別人を名乗っている`,
  };
}

const HAZARD_HINT_PARTS = {
  poison: {
    leads: ["先に入った人足が", "下見に向かった者が", "昨日立ち寄った荷運びが", "奥を覗いた見習いが", "作業を切り上げた職人が", "通りかかった巡回員が"],
    symptoms: [
      "喉を押さえて戻ったきり声が出ないらしい。",
      "急に激しく咳き込み、半日ほど寝込んでしまった。",
      "持ち込んだ銀貨が真っ黒に変色していたという。",
      "目がしみる甘い臭いが抜けないと零していた。",
      "濡れ布を口に巻かないと三分と立っていられないそうだ。",
      "持ち歩いた金属の留め具が青く錆びて戻った。",
    ],
    asides: [
      "帰還後のうがい薬はこちらで用意する。",
      "カナリアの籠を一つ借りていくよう言伝てがある。",
      "本人はただの風邪だと言い張っているが念のため。",
      "風下に立たないよう申し送りがある。",
      "",
      "",
    ],
  },
  dark: {
    leads: ["現地は昼間でも", "奥の区画は", "例の現場は", "入口から十歩も入ると", "崩れた天井の先は", "霧が溜まる一帯は"],
    symptoms: [
      "持ち込んだ松明がすぐ落ちてしまうらしい。",
      "油壺をいつもの倍は食うとのことだ。",
      "先遣が方角を見失い、壁伝いに三時間かけて戻った。",
      "提灯の火が心細く、足元すら覚束ないそうだ。",
      "案内綱を絶対に手放すなと前の係から申し送りがある。",
      "歩数を数えながらでないと出口へ戻れないと聞く。",
    ],
    asides: [
      "予備の火打ち石を忘れるなと添え書きがある。",
      "目の利く者を回してくれると助かる。",
      "昼の便でも明かり持ちが必須とのこと。",
      "影が濃くて荷札の字すら読みにくいらしい。",
      "",
      "",
    ],
  },
  curse: {
    leads: ["戻ってきた作業員が", "現場を片付けた者が", "先日入った調査役が", "立ち会った書記が", "奥の棚を触った者が", "見回りを終えた者が"],
    symptoms: [
      "同じうわ言を繰り返し、鏡をひどく怖がっている。",
      "持ち帰った懐中時計だけ逆回りに進み始めたらしい。",
      "誰もいない奥から自分の名を呼ばれたと言い張る。",
      "箱の中身を絶対に数えるなと青ざめて書き残した。",
      "理由もなく寒気が抜けないと言って休んでしまった。",
      "古い札が剥がれてから鈴の音が止まらないと噂している。",
    ],
    asides: [
      "作業前に塩を三つまいてから触れろとのこと。",
      "鏡を背にして動けと奇妙な注意書きがある。",
      "名を呼ばれても返事をするなと申し送りがある。",
      "気休めでもいいのでお守りを持っていってほしい。",
      "",
      "",
    ],
  },
  strong: {
    leads: ["前回の見回りは", "先発の護衛班は", "昨日向かった腕利きは", "現場を覗いた荷役は", "一昨日入った巡察隊は", "様子を見に行った者は"],
    symptoms: [
      "道具だけ残して命からがら退却してきた。",
      "石柱に背丈より高い爪痕を見つけて引き返した。",
      "荷馬車の車輪を丸ごと砕かれて逃げ帰ったらしい。",
      "剣の刃を途中で折られてしまったと報告がある。",
      "鉄格子の歪みを見て一人では無理だと判断した。",
      "奥から響く重い足音に気圧されて近寄れなかった。",
    ],
    asides: [
      "荷車はいらない。代わりに予備の担架だけ頼む。",
      "鉄盾の貸出枠を先に確認しておいてくれ。",
      "逃げ道を一本先に空けておけと申し送りがある。",
      "生半可な腕では止められないと現場が騒いでいる。",
      "",
      "",
    ],
  },
};

function buildHazardClue(tagKey, tier) {
  const pool = HAZARD_HINT_PARTS[tagKey];
  if (!pool) return null;
  if (tier === "weird" && Math.random() < 0.45) {
    const pureAsides = pool.asides.filter(Boolean);
    return pick(pureAsides);
  }
  const lead = pick(pool.leads);
  const sym = pick(pool.symptoms);
  const aside = tier === "easy" ? pick(pool.asides.filter(Boolean)) : pick(pool.asides);
  return aside ? `${lead}${sym}${aside}` : `${lead}${sym}`;
}

const FUN_FLAVOR_LINES = [
  "昨夜の雨で道がぬかるんでいるので、靴だけ気をつけてほしい。",
  "門番の犬が妙に懐きやすいので、弁当は高い所へ置くのが吉だ。",
  "鍵は少し固いが、右へ二度回せば普通に開く。",
  "角の鍛冶屋から煙が流れるが、ただの炭の匂いなので心配無用だ。",
  "管理人は少し耳が遠い、はっきりした声で名乗ってくれ。",
  "昼過ぎは市場が混み合うので、裏通りから回ると早い。",
  "お礼代わりに、近くの焼きたて黒パンをひと斤持たせるつもりだ。",
  "入口に居着いている三毛猫は機嫌がいいと道案内をしてくれるらしい。",
  "腰掛ける場所がないので、休憩は石段になる点だけ容赦してほしい。",
  "前回の担当が置き忘れた革手袋があれば、ついでに持ち帰ってくれ。",
  "管理人は将棋好きだが、長話に付き合う必要はない。",
  "風が強い日は控えの紙が飛びやすいので注意されたし。",
  "作業が終わったら、道具は元の木箱へ戻しておいてくれ。",
  "終わったら表通りの茶屋で一杯、こちらのツケにして構わない。",
  "道中の花屋で赤い旗が出ていたら、その日は市場の安売り日だ。",
  "距離は徒歩十五分ほどだが、帰り道だけ少し上り坂になる。",
  "門番の機嫌が少し悪いので、挨拶だけは丁寧にしておくと通しやすい。",
  "昼の鐘が鳴る頃には人通りが減るので、その時間帯が動きやすい。",
  "軒先の燕が巣を作っているため、頭上だけそっと通ってほしい。",
  "荷台の車輪が少し軋むが、油を差せば問題なく転がるはずだ。",
];

const DAILY_ATMOSPHERE = [
  "朝から小雨が続いており紙端が少し湿っている。",
  "港の霧が市街まで流れ込んでいる日だ。",
  "祭りの準備で通りが賑わい、荷車の音が響く。",
  "査察局の巡回強化により、今日は各窓口がピリピリしている。",
  "風が強く、窓辺の封蝋皿がわずかに冷めやすい。",
];

const BAIT_BOASTS = [
  { noun: "最上級戦力による特別調査", verb: "一番の腕利きを至急送り込んで" },
  { noun: "一流どころ限定の危険区域検分", verb: "最強の切り札をここへ回して" },
  { noun: "主力級のみ参加可の緊急護衛", verb: "熟練の主力陣を最優先で派遣して" },
  { noun: "報奨無制限の大物討伐下見", verb: "命知らずのエース格を今すぐ寄越して" },
];

const QUEST_ACTIONS = [
  { title: "薬草採取と検分", noun: "薬草の生育確認と採取", verb: "薬草の生育を確かめて採取して", areas: null },
  { title: "夜間倉庫の見回り", noun: "倉庫周辺の戸締りと見回り", verb: "倉庫の戸締りを見回って", areas: null },
  { title: "荷馬車の経路護衛", noun: "荷馬車の搬入路の安全確認", verb: "荷馬車の通り道を見届けて", areas: null },
  { title: "異音の出所調査", noun: "夜な夜な響く物音の出所確認", verb: "変な物音の正体を確かめて", areas: null },
  { title: "積荷目録の照合", noun: "積荷と荷札の点数照合", verb: "積荷と荷札の数を照合して", areas: null },
  { title: "遺失物の回収", noun: "置き忘れた測量具の回収", verb: "置き忘れた測量具を取ってきて", areas: null },
  { title: "案内板の掛け直し", noun: "外れかけた案内板の補修", verb: "外れかけた案内板を掛け直して", areas: null },
  { title: "迷い犬の保護", noun: "迷い込んだ飼い犬の捜索", verb: "迷い込んだ飼い犬を捜し出して", areas: null },
  { title: "野良猫被害の片付け", noun: "野良猫に荒らされた棚の整理", verb: "野良猫に荒らされた棚を片付けて", areas: null },
  { title: "雨漏り箇所の点検", noun: "雨漏りしている箇所の応急確認", verb: "雨漏りしている箇所を点検して", areas: null },
  { title: "資材搬入の立ち会い", noun: "資材搬入の立ち会い確認", verb: "資材の搬入に立ち会って", areas: null },
  { title: "境界線の巡察確認", noun: "区画境界の異常有無の確認", verb: "境界線に異常がないか巡察して", areas: null },
  { title: "排水弁の詰まり点検", noun: "詰まりかけた排水弁の点検", verb: "詰まりかけた排水弁を見て", areas: ["北坑道", "旧市街"] },
  { title: "坑道標識の塗り直し", noun: "薄れた坑道標識の書き直し", verb: "かすれた坑道標識を確認して", areas: ["北坑道"] },
  { title: "カモメに奪われた目録捜索", noun: "カモメに持ち去られた荷札の回収", verb: "カモメが運んだ荷札を取り戻して", areas: ["港湾"] },
  { title: "係留鎖の錆び確認", noun: "潮で錆びた係留鎖の点検", verb: "潮で傷んだ係留鎖を点検して", areas: ["港湾"] },
  { title: "鳩の巣の引っ越し手配", noun: "軒下にできた鳩の巣の移設", verb: "軒下の鳩の巣をそっと移して", areas: ["旧市街", "教会区"] },
  { title: "石畳の陥没測量", noun: "沈み始めた石畳の寸法計測", verb: "沈みかけた石畳の広さを測って", areas: ["旧市街"] },
  { title: "行方不明の賛美歌集捜索", noun: "書架から消えた賛美歌集の捜索", verb: "見当たらない賛美歌集を捜して", areas: ["教会区"] },
  { title: "蝋燭倉庫の棚卸し", noun: "儀礼用蝋燭の在庫数え", verb: "儀礼用蝋燭の在庫を数えて", areas: ["教会区"] },
  { title: "道標の苔落とし", noun: "苔むした古い道標の清掃と確認", verb: "古い道標の苔を落として確かめて", areas: ["王都郊外"] },
  { title: "風車小屋の羽根点検", noun: "軋み始めた風車の羽根確認", verb: "軋み始めた風車の羽根を見て", areas: ["王都郊外"] },
];

function composeQuestBody({ styleIdx, subLoc, actionObj, clue, flavor, extraLine }) {
  const locNoun = `${subLoc}での${actionObj.noun}`;
  const locVerb = `${subLoc}で${actionObj.verb}`;
  const parts = [];

  if (styleIdx === 0) {
    parts.push(`一、標記の件。${locNoun}を至急手配ありたし。`);
    if (clue) parts.push(`二、特記：${clue}`);
    if (flavor) parts.push(`備考：${flavor}`);
  } else if (styleIdx === 1) {
    parts.push(`頼む、${locVerb}くれ。こっちは猫の手も借りたいくらい人手が足りねえんだ。`);
    if (clue) parts.push(clue);
    if (flavor) parts.push(flavor);
  } else if (styleIdx === 2) {
    parts.push(`値切りはしない。その代わり、${locVerb}もらいたい。`);
    if (clue) parts.push(clue);
    if (flavor) parts.push(`なお、${flavor}`);
  } else if (styleIdx === 3) {
    parts.push(`${locNoun}を頼む。急ぎだ。`);
    if (clue) parts.push(clue);
    if (flavor && Math.random() < 0.4) parts.push(flavor);
  } else if (styleIdx === 4) {
    parts.push(`どうかお力をお貸しください。${locVerb}いただきたいのです。`);
    if (clue) parts.push(clue);
    if (flavor) parts.push(flavor);
  } else if (styleIdx === 5) {
    parts.push(`昨夜の件の続報。前担当が不在につき第7窓口へ回送する。${locNoun}をお願いしたい。`);
    if (clue) parts.push(`申し送り：${clue}`);
    if (flavor) parts.push(flavor);
  } else if (styleIdx === 6) {
    parts.push(`いつも世話になってるな。今日は${locVerb}くれる人を探してるんだ。`);
    if (clue) parts.push(clue);
    if (flavor) parts.push(flavor);
  } else {
    parts.push(`【作業内容】${locNoun}。`);
    if (clue) parts.push(`【現地情報】${clue}`);
    if (flavor) parts.push(`【補足】${flavor}`);
  }

  if (extraLine) parts.push(extraLine);
  return parts.join(" ");
}

const RARE_DOCS = [
  { id: "r1", cond: (ctx) => ctx.eye >= 3, area: "教会区", title: "地下書庫・封じられた頁", rank: "C", reward: 80, tags: ["curse"], shady: true, text: "二年前と同じインクで書かれた頁が戻された。鏡を背にして作業せよ。名は呼ばれるな。" },
  { id: "r2", cond: (ctx) => ctx.eye >= 2, area: "港湾", title: "深夜桟橋・黒い木箱", rank: "C", reward: 85, tags: ["poison"], shady: true, text: "無記名の荷。カナリアの籠を一つ借りていけ。港湾組合の台帳には載っていない。" },
  { id: "r3", cond: (ctx) => ctx.maxTrust >= 2, area: "王都郊外", title: "街道関所・古い恩返し", rank: "D", reward: 60, tags: [], shady: false, text: "こないだ助けられた御者だ。お礼代わりに、荷の確認を手伝ってくれる腕利きを頼みたい。" },
  { id: "r4", cond: (ctx) => ctx.day >= 5, area: "北坑道", title: "第3縦坑・消えた番号札", rank: "B", reward: 115, tags: ["dark", "strong"], shady: true, text: "二年前の事故現場から番号札が見つかった。油壺を倍持て。予備の担架も用意しろ。" },
  { id: "r5", cond: (ctx) => ctx.totalClears >= 1, area: "旧市街", title: "時計塔裏・二度目の封蝋", rank: "C", reward: 75, tags: ["curse"], shady: true, text: "以前お前が処理したはずの控が、なぜか再び第7へ回ってきた。箱の中身を絶対に数えるな。" },
  { id: "r6", cond: (ctx) => ctx.day >= 3, area: "港湾", title: "旧灯台下・濡れた伝言", rank: "D", reward: 55, tags: ["dark"], shady: false, text: "潮が引く間だけ入れる。昼でも提灯が消えるから気を付けろ。" },
  { id: "r7", cond: (ctx) => ctx.eye >= 3, area: "旧市街", title: "古市場跡・無印の帳簿", rank: "C", reward: 80, tags: [], shady: true, text: "マルコ商会の名前だけ黒く塗り潰された帳簿だ。急げ、見られている。" },
  { id: "r8", cond: (ctx) => ctx.maxTrust >= 2, area: "教会区", title: "救護院・薬草の急配", rank: "E", reward: 40, tags: [], shady: false, text: "いつも丁寧に回してくださり感謝します。今日は静かな運搬ですので、どなたでも。" },
  { id: "r9", cond: (ctx) => ctx.day >= 4, area: "北坑道", title: "旧排水路・銀貨の変色", rank: "C", reward: 70, tags: ["poison"], shady: false, text: "点検に入った者の銀貨が真っ黒になった。帰還後のうがい薬はこちらで用意する。" },
  { id: "r10", cond: (ctx) => ctx.totalClears >= 1, area: "王都郊外", title: "森の廃屋・折れた剣", rank: "B", reward: 105, tags: ["strong"], shady: false, text: "先発隊の剣が途中で折れて戻った。逃げ道を一本先に空けておけ。" },
  { id: "r11", cond: (ctx) => ctx.day >= 5, area: "港湾", title: "税関裏・差戻された控", rank: "D", reward: 60, tags: ["poison"], shady: true, text: "本来は税関が止めたはずの荷。濡れ布を口に巻くよう指示がある。" },
  { id: "r12", cond: (ctx) => ctx.eye >= 4, area: "教会区", title: "礼拝堂裏・匿名の告発", rank: "C", reward: 85, tags: ["curse"], shady: true, text: "査察局の目が光っている。塩を三つまいてから、古い祭壇の下を確かめろ。" },
];

const DESK_RELICS = [
  { id: "magnifier", name: "拡大鏡", desc: "書類検分を見事に的中させるたび報奨金+10G" },
  { id: "inkwell", name: "予備インク壺", desc: "見送った不審・陽動書類ごとに整理手当+15G" },
  { id: "rulebook", name: "ギルド規約集", desc: "二人組で送り出した際の連携力がさらに上がる" },
  { id: "medbox", name: "応急薬箱", desc: "気付け薬湯が20G引き（20G）になる" },
  { id: "rosterbook", name: "控え名簿", desc: "控えを呼ぶと最初から素性が分かり信頼も上がる" },
  { id: "sealbox", name: "真鍮の印箱", desc: "本部の目が2以上の日の危険手当がさらに+15G" },
];

const SUPPLIES = [
  { id: "tonic", name: "気付け薬湯", baseCost: 40, float: "+回復", desc: "負傷・疲労を全快（万全なら本日補強＆疲労予防）" },
  { id: "gear", name: "特注装備", baseCost: 55, float: "+武装", desc: "この依頼の成功率と大成功の見込みを大きく底上げ" },
  { id: "hush", name: "口止め茶菓子", baseCost: 45, float: "+保険", desc: "失敗時の負傷と信用印割れを防止・賠償半減" },
];

const ASSESSMENT_RANKS = [
  { rank: 1, roman: "I", name: "標準査定", stamps: 4, startGold: 95, shady: 0.5, extraTag: 0.25, desc: "4件から最大3件を選ぶ7日間。書類の照合と雇い代のやりくりが鍵。" },
  { rank: 2, roman: "II", name: "実務査定", stamps: 4, startGold: 90, shady: 0.58, extraTag: 0.35, desc: "控番号や報酬金の巧妙な細工が増加。観察眼で手間と資金を守れ。" },
  { rank: 3, roman: "III", name: "厳格査定", stamps: 3, startGold: 85, shady: 0.65, extraTag: 0.45, desc: "信用スタンプ3個開始。重い案件と陽動の見極めが勝敗を分ける。" },
  { rank: 4, roman: "IV", name: "特務査定", stamps: 3, startGold: 80, shady: 0.72, extraTag: 0.55, desc: "巧妙な偽装が増加。固定6名のローテーションと信頼育成が生命線。" },
  { rank: 5, roman: "V", name: "筆頭査定", stamps: 3, startGold: 75, shady: 0.8, extraTag: 0.65, desc: "最高難度。突破で専用の筆頭結末を解放。" },
];

const SPECIAL_OPS = [
  { id: "prequel", title: "外伝：消された名簿", days: 4, stamps: 3, startGold: 95, startEye: 0, goalText: "証拠 3件以上", moleCount: 1, badge: "4日間・セドリック", desc: "二年前の北坑道事故。クロエと元相棒セドリックが追った名簿の闇を辿り、4日間で証拠3件以上を集める。" },
];

const HIDDEN_TRAITS = {
  hidden_ace: { label: "隠れ実力者", kind: "good" },
  local_sense: { label: "現場勘", kind: "good" },
  connected: { label: "顔利き", kind: "good" },
  guardian: { label: "守り手", kind: "good" },
  caring: { label: "相棒思い", kind: "good" },
  thrifty: { label: "倹約家", kind: "good" },
  pro_finisher: { label: "仕事人", kind: "good" },
  late_bloom: { label: "大器晩成", kind: "good" },
  iron_lungs: { label: "タフ", kind: "good" },
  lone_wolf: { label: "一匹狼", kind: "quirk" },
  perfectionist: { label: "神経質", kind: "quirk" },
  fraud: { label: "ランク詐称", kind: "bad" },
  old_wound: { label: "古傷・持病", kind: "bad" },
  sticky: { label: "手癖が悪い", kind: "bad" },
  collusion: { label: "商会の内通", kind: "bad" },
};

const CURATED_ADV_NAMES = [
  "ミユ", "リナ", "セシル", "イリス", "カイン", "バルド", "ガレス", "ドラン",
  "アルト", "フィーネ", "ノア", "レオン", "クララ", "ハルト", "ルカ", "ソフィ",
  "エマ", "ダリウス", "ニナ", "ベック", "リーゼ", "カイル", "アニカ", "ヨハン",
  "ミレイ", "テオ", "エレナ", "バルト", "ユナ", "ロラン", "フリーダ", "グレン",
  "ラナ", "ヘクター", "シルヴィ", "モーリス", "パメラ", "アルヴィン", "ネリー", "ジェイク",
  "コルネ", "ドミニク", "アシュ", "ティナ", "ヴァイン", "ギル", "セオ", "カミーユ",
  "ルーカス", "マルタ", "オスカー", "リディア", "ヴィクトル", "ハンナ", "エリック", "サラ",
  "ブルーノ", "アリス", "フェリクス", "マリア", "サイモン", "ノエル", "エルザ", "ラルフ",
  "シェリー", "クルト", "ベラ", "ヒューゴ", "ミア", "ダンテ", "イヴ", "トビアス",
];
const NPC_BANNED_NAMES = new Set(["クロエ", "セドリック", "ヴァルド", "マルコ", "レオンハルト"]);
const NAME_HEADS = ["ア", "イ", "エ", "オ", "カ", "キ", "ク", "ケ", "コ", "サ", "シ", "ス", "セ", "ソ", "タ", "チ", "テ", "ト", "ナ", "ニ", "ノ", "ハ", "ヒ", "フ", "ヘ", "マ", "ミ", "メ", "モ", "ラ", "リ", "ル", "レ", "ロ", "ヴァ", "ヴィ", "フェ", "フィ", "シェ", "ジュ"];
const NAME_MIDS = ["ル", "リ", "ラ", "レ", "ロ", "ン", "ス", "ト", "ド", "ナ", "ニ", "ネ", "ノ", "マ", "ミ", "カ", "ク", "グ", "バ", "ベ", "シ", "ジ", "テ", "デ"];
const NAME_TAILS = ["ト", "ド", "ル", "ン", "ス", "ア", "ナ", "ラ", "リ", "カ", "ク", "タ", "ダ", "ネ", "ノ", "ミ", "ヤ", "ロ", "ヴ", "フ", "ゼ", "サ"];

function generateUniqueAdvName(usedSet) {
  for (let attempt = 0; attempt < 40; attempt++) {
    let name = "";
    if (Math.random() < 0.58) {
      name = pick(CURATED_ADV_NAMES);
    } else {
      const h = pick(NAME_HEADS);
      const t = pick(NAME_TAILS);
      const useMid = Math.random() < 0.65;
      const m = useMid ? pick(NAME_MIDS) : "";
      name = `${h}${m}${t}`;
      if (name.length < 2 || name.length > 5) continue;
      if (/[ッー]{2}|^ン|ンン/.test(name)) continue;
    }
    if (!NPC_BANNED_NAMES.has(name) && !usedSet.has(name)) {
      usedSet.add(name);
      return name;
    }
  }
  const fallback = `冒険者${usedSet.size + 1}`;
  usedSet.add(fallback);
  return fallback;
}

const ROLE_BY_TRAIT = {
  "対強": ["剣", "盾", "斧", "槍", "騎", "拳"],
  "毒耐": ["薬", "調", "採", "医", "猟"],
  "暗視": ["斥", "弓", "影", "灯", "罠"],
  "浄化": ["祈", "封", "術", "鐘", "詠"],
};

const ADV_VOICE_PACKS = [
  { base: "「盾も刃も整えてある。任せてくれ」", duo: "「この二人なら負ける気がしないな！」" },
  { base: "「そういう現場は慣れてるの。任せて」", duo: "「息はぴったりよ。さっさと片付けましょ」" },
  { base: "「裏道と気配読みなら、俺の庭みたいなもんだ」", duo: "「背中を預けられる相手がいると楽だな」" },
  { base: "「務めは丁寧に果たします。お任せください」", duo: "「お互いに支え合えば、きっと大丈夫です」" },
  { base: "「手強い獲物ほど腕が鳴るってもんだ」", duo: "「へっ、こいつと組むなら大暴れできるぜ！」" },
  { base: "「危ない橋ほど、下調べがモノを言うぞ」", duo: "「相棒と組むときは抜かりなくいくさ」" },
  { base: "「報酬に見合う仕事はきっちりやってみせる」", duo: "「この組み合わせなら報酬以上の成果を出せるな」" },
  { base: "「よし、気合い入れて行ってきます！」", duo: "「一緒なら心強いです！ 頑張りましょう！」" },
];

const PAIR_RELATIONS = ["相棒", "師弟", "腐れ縁", "元同僚"];

const RANK_FEE_RANGE = { E: [5, 7], D: [8, 12], C: [12, 16], B: [18, 23], A: [25, 30] };

function buildCampaignCast(moleCount = 1) {
  const usedNames = new Set();
  const primaryTraits = ["毒耐", "暗視", "浄化", "対強"].sort(() => Math.random() - 0.5);
  const reserveTraits = ["毒耐", "暗視", "浄化", "対強"].sort(() => Math.random() - 0.5).slice(0, 2);
  const allPrimary = [...primaryTraits, ...reserveTraits];

  const coreRankTemplate = pick([
    ["E", "D", "C", "B"],
    ["D", "D", "C", "B"],
    ["E", "C", "C", "B"],
    ["D", "C", "C", "B"],
  ]).sort(() => Math.random() - 0.5);
  const reserveRankTemplate = pick([
    ["C", "A"],
    ["B", "A"],
    ["B", "B"],
  ]).sort(() => Math.random() - 0.5);
  const rankList = [...coreRankTemplate, ...reserveRankTemplate];

  const goods = ["hidden_ace", "local_sense", "connected", "guardian", "caring", "thrifty", "pro_finisher", "late_bloom", "iron_lungs"].sort(() => Math.random() - 0.5);
  const quirks = ["lone_wolf", "perfectionist"].sort(() => Math.random() - 0.5);
  const bads = ["fraud", "old_wound", "sticky"].sort(() => Math.random() - 0.5);
  const moles = Array.from({ length: Math.min(2, moleCount) }, () => "collusion");
  const poolHidden = [
    ...moles,
    goods[0],
    goods[1],
    Math.random() < 0.65 ? quirks[0] : goods[2],
    bads[0],
    Math.random() < 0.5 ? goods[3] : null,
  ].slice(0, 6).sort(() => Math.random() - 0.5);

  const areaIds = AREAS.map((a) => a.id);
  const members = allPrimary.map((pTrait, idx) => {
    const name = generateUniqueAdvName(usedNames);
    const rank = rankList[idx];
    const [fLo, fHi] = RANK_FEE_RANGE[rank];
    const dualChance = idx >= 4 ? 0.65 : rank === "B" ? 0.45 : rank === "C" ? 0.28 : 0.1;
    const traits = [pTrait];
    if (Math.random() < dualChance) {
      const second = pick(["毒耐", "暗視", "浄化", "対強"].filter((t) => t !== pTrait));
      traits.push(second);
    }
    const voice = pick(ADV_VOICE_PACKS);
    return {
      id: `adv_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      role: pick(ROLE_BY_TRAIT[pTrait]),
      rank,
      fee: randInt(fLo, fHi) + (traits.length > 1 ? 2 : 0),
      traits,
      home: pick(areaIds),
      pair: null,
      pairLabel: null,
      line: voice.base,
      duoLine: voice.duo,
      hidden: poolHidden[idx],
      inspected: false,
      status: "fresh",
      trust: 0,
      guardianUsed: false,
      lastOutcome: null,
      treatedByPotion: false,
    };
  });

  const pIdxA = randInt(0, 3);
  const pIdxB = pick([0, 1, 2, 3, 4, 5].filter((i) => i !== pIdxA));
  const rel = pick(PAIR_RELATIONS);
  members[pIdxA].pair = members[pIdxB].id;
  members[pIdxA].pairLabel = rel;
  members[pIdxB].pair = members[pIdxA].id;
  members[pIdxB].pairLabel = rel;

  return { roster: members, coreIds: members.slice(0, 4).map((m) => m.id), reserveIds: members.slice(4, 6).map((m) => m.id) };
}

function getAdvMemoryLine(adv, partner) {
  if (adv.status === "injured") return "「……悪い、まだ傷が痛む。気付け薬湯か、一日休ませてくれ」";
  if (adv.treatedByPotion) return "「あの薬湯、助かった。今日の仕事で借りは返すよ」";
  if (adv.lastOutcome === "injured") return "「……おい、今日は無茶させんなよ。まだ少し疼くんだ」";
  if (adv.lastOutcome === "baited") return "「……ちっ、さっきのは完全に空振りだったな。次は見極めてくれよ」";
  if (partner && adv.pair === partner.id) return adv.duoLine || "「この二人なら負ける気がしないな！」";
  if (adv.trust >= 3) return "「あんたの窓口なら背中を預けられる。思い切りやろうぜ」";
  if (adv.lastOutcome === "great") return "「前回の見立て、見事だったぜ。今日も乗ってやるよ」";
  if (adv.status === "tired") return "「昨日の疲れが少し残ってるが……まあ、やれるさ」";
  return adv.line;
}

function nextUniqueSerial(code, dayNum, usedSerials) {
  for (let i = 0; i < 40; i++) {
    const s = `${code}-${dayNum}${randInt(10, 95)}`;
    if (!usedSerials.has(s)) {
      usedSerials.add(s);
      return s;
    }
  }
  const fallback = `${code}-${dayNum}${10 + (usedSerials.size % 85)}`;
  usedSerials.add(fallback);
  return fallback;
}

function buildReceiptAnomaly(areaObj, day, sharedSerial = null, usedSerials = new Set()) {
  const baseSerial = sharedSerial || nextUniqueSerial(areaObj.code, day, usedSerials);
  const num = Number(baseSerial.slice(-2)) || randInt(10, 95);
  if (sharedSerial) {
    const faintStamp = Math.random() < 0.5 ? pick(["写", "差戻"]) : null;
    return {
      headerStamp: `第7窓口・控-${sharedSerial}`,
      headerAnom: true, serialTamperIdx: -1, statusStamp: faintStamp, kind: "contradiction",
      memo: `他依頼と控番号（${sharedSerial}）が重複している（二重持ち込みの疑い）`,
    };
  }
  const type = pick(["code_mismatch", "window_mismatch", "band_mismatch", "format_typo", "status_stamp", "ink_tamper"]);
  if (type === "code_mismatch") {
    const other = pick(AREAS.filter((a) => a.id !== areaObj.id));
    return {
      headerStamp: `第7窓口・控-${other.code}-${day}${num}`,
      headerAnom: true, serialTamperIdx: -1, statusStamp: null, kind: "shady",
      memo: `エリアコード違い：${areaObj.id}（${areaObj.code}）なのに「${other.code}」になっている`,
    };
  }
  if (type === "window_mismatch") {
    const w = pick([2, 3, 9]);
    return {
      headerStamp: `第${w}窓口・控-${baseSerial}`,
      headerAnom: true, serialTamperIdx: -1, statusStamp: null, kind: "shady",
      memo: `正規の「第7窓口」ではなく「第${w}窓口」の受付印が混入している`,
    };
  }
  if (type === "band_mismatch") {
    const badDay = day <= 3 ? day + 2 : day - 2;
    return {
      headerStamp: `第7窓口・控-${areaObj.code}-${badDay}${num}`,
      headerAnom: true, serialTamperIdx: -1, statusStamp: null, kind: "shady",
      memo: `番号帯ルール違反：${day}日目（${day}00番台）なのに「${badDay}${num}」になっている`,
    };
  }
  if (type === "format_typo") {
    const variants = [
      { str: `第7窓口・仮-${areaObj.code}-${day}${num}`, note: "正規「控」ではなく「仮-」表記の非正規票" },
      { str: `第7窓口・控-${areaObj.code}-${num}`, note: "控番号の桁抜け（正規は3桁）" },
      { str: `第7窓口・控-${areaObj.code}-${day}${num}4`, note: "控番号が4桁に書き足されている" },
      { str: `第7窓口・控-${areaObj.code}-${day}O${num % 10}`, note: "数字の0が英字「O」にすり替えられている" },
    ];
    const v = pick(variants);
    return { headerStamp: v.str, headerAnom: true, serialTamperIdx: -1, statusStamp: null, kind: "shady", memo: `書式・誤字偽造：${v.note}` };
  }
  if (type === "status_stamp") {
    const st = pick(["却下", "差戻", "写", "廃番"]);
    return {
      headerStamp: `第7窓口・控-${baseSerial}`,
      headerAnom: true, serialTamperIdx: -1, statusStamp: st, kind: "shady",
      memo: `受付印の端に「${st}」の薄い裏印が残っている`,
    };
  }
  return {
    headerStamp: `第7窓口・控-${baseSerial}`,
    headerAnom: true, serialTamperIdx: baseSerial.length - 1, statusStamp: null, kind: "shady",
    memo: "控番号の1桁だけインクが濃く傾いており、後から書き直された跡がある",
  };
}

function applySubtleRewardAnomaly(type, rank, baseReward, sharedClient = null) {
  let reward = baseReward;
  let rewardDisplaySuffix = "G";
  let rewardTamperIdx = -1;
  let rewardFootnote = null;
  let bodyExtra = null;
  let memo = "";
  let kind = "shady";

  switch (type) {
    case "overpriced":
      reward = randStep5(85, 135);
      memo = `相場逸脱（高額水増し）：${rank}ランクにしては不自然に高い報酬額（${reward}G）が提示されている`;
      break;
    case "odd_amount":
      reward = pick([43, 67, 78, 92, 114, 53, 62, 84]);
      memo = `不自然な端数：正規の5G刻みではなく「${reward}G」になっている（中抜き・裏上乗せの疑い）`;
      break;
    case "underpriced":
      reward = pick([25, 30, 35]);
      memo = `不当圧縮：${rank}ランクの重い案件なのに「${reward}G」と異常に低く中抜きされている`;
      break;
    case "ink_tamper": {
      const str = String(reward);
      rewardTamperIdx = Math.random() < 0.5 ? 0 : str.length - 1;
      memo = "報酬額の数字1桁だけインクが濃く、後から書き直された跡がある";
      break;
    }
    case "currency_typo": {
      const suf = pick(["g", "Ｇ", "G前後", "G(仮)", "G?"]);
      rewardDisplaySuffix = suf;
      memo = `通貨表記ゆれ：正規「半角G」ではなく「${reward}${suf}」と曖昧な記載になっている`;
      break;
    }
    case "body_mismatch": {
      const bodyAmt = Math.max(20, reward + (Math.random() < 0.5 ? -25 : 25));
      bodyExtra = `（謝礼は${bodyAmt}Gまで用意してある）`;
      memo = `本文の記載額（${bodyAmt}G）と報酬欄（${reward}G）が食い違っている`;
      break;
    }
    case "tab_mismatch":
      reward = Math.max(baseReward + 45, 95);
      kind = "contradiction";
      memo = `同依頼人（${sharedClient || "別票"}）の別案件と比べ、報酬が不自然に食い違っている`;
      break;
    case "sketchy_note":
    default:
      rewardFootnote = pick(SKETCHY_NOTES);
      memo = `支払条件の異常：正規の「前託済」ではなく「${rewardFootnote}」になっている`;
      break;
  }
  return { reward, rewardDisplaySuffix, rewardTamperIdx, rewardFootnote, bodyExtra, memo, kind };
}

function generateDayQuests(day, modeId, rankCfg, currentEye, ctxMeta) {
  const tier = day <= 2 ? "easy" : day <= 4 ? "med" : "weird";
  const contradictionType = pick(["area", "serial", "client", "none_same_area"]);
  const sharedArea = pick(AREAS);
  const sharedSubsShuffled = [...sharedArea.subs].sort(() => Math.random() - 0.5);
  const usedSerials = new Set();
  const sharedSerial = nextUniqueSerial(sharedArea.code, day, usedSerials);
  const sharedClient = genClientForArea(sharedArea);
  const usedTitles = new Set();
  const usedRewardTypes = new Set();
  const benignNoticeSlot = contradictionType === "area"
    ? (Math.random() < 0.35 ? 3 : -1)
    : (Math.random() < 0.65 ? pick([0, 3]) : -1);

  const pickUniqueRewardType = (candidates) => {
    const fresh = candidates.filter((t) => !usedRewardTypes.has(t));
    const chosen = pick(fresh.length ? fresh : candidates);
    usedRewardTypes.add(chosen);
    return chosen;
  };

  const spawnBait = day >= 2 && (modeId !== "main" ? day === 2 || Math.random() < 0.55 : Math.random() < 0.62);
  const rareCandidates = RARE_DOCS.filter((r) => r.cond({ eye: currentEye, maxTrust: ctxMeta.maxTrust, day, totalClears: ctxMeta.totalClears }));
  const chosenRare = rareCandidates.length > 0 && Math.random() < 0.35 ? pick(rareCandidates) : null;
  const pickActionForArea = (areaId) => {
    const matched = QUEST_ACTIONS.filter((a) => (!a.areas || a.areas.includes(areaId)) && !usedTitles.has(a.title));
    const fallback = QUEST_ACTIONS.filter((a) => !a.areas || a.areas.includes(areaId));
    const chosen = pick(matched.length ? matched : fallback);
    usedTitles.add(chosen.title);
    return chosen;
  };

  const rawQuests = [0, 1, 2, 3].map((slot) => {
    const isFinal = modeId === "main" && day === 7 && slot === 2;
    const isBaitSlot = spawnBait && slot === 2 && !isFinal;
    const useRare = chosenRare && slot === 3 && !isFinal;

    const areaObj = isFinal
      ? AREAS.find((a) => a.id === "北坑道") || AREAS[0]
      : useRare
      ? AREAS.find((a) => a.id === chosenRare.area) || pick(AREAS)
      : (slot === 0 || slot === 1 || (slot === 3 && Math.random() < 0.35))
      ? sharedArea
      : pick(AREAS);

    const subLoc = slot === 1 && contradictionType === "area"
      ? areaObj.contradictSub
      : contradictionType === "none_same_area" && areaObj.id === sharedArea.id
      ? (slot === 0 ? sharedSubsShuffled[0] : slot === 1 ? sharedSubsShuffled[1] : sharedSubsShuffled[2] || pick(sharedSubsShuffled))
      : contradictionType === "area" && areaObj.id === sharedArea.id
      ? pick(areaObj.subs.filter((s) => s !== areaObj.contradictSub))
      : pick(areaObj.subs);

    const rank = isFinal ? "A"
      : isBaitSlot ? pick(["B", "C", "A"])
      : useRare ? chosenRare.rank
      : slot === 2 ? (day <= 2 ? "C" : day <= 5 ? "B" : "A")
      : day <= 2 ? pick(["E", "D"]) : day <= 4 ? pick(["D", "C"]) : pick(["C", "B"]);

    const allTagKeys = Object.keys(DANGER_TAGS);
    let tags = [];
    if (isFinal) tags = ["dark", "curse"];
    else if (isBaitSlot) tags = [pick(allTagKeys)];
    else if (useRare) tags = [...chosenRare.tags];
    else if (slot === 2) {
      const t1 = pick(allTagKeys);
      const t2 = pick(allTagKeys.filter((k) => k !== t1));
      tags = [t1, t2];
    } else if (slot === 1) {
      tags = [pick(allTagKeys)];
      if (Math.random() < rankCfg.extraTag) tags.push(pick(allTagKeys.filter((k) => !tags.includes(k))));
    } else if (slot === 3 && Math.random() < 0.6) {
      tags = [pick(allTagKeys)];
    }

    const [lo, hi] = rankRewardRange(rank);
    let reward = isFinal ? 160 : isBaitSlot ? randStep5(95, 130) : useRare ? chosenRare.reward : randStep5(lo, hi);
    let rewardDisplaySuffix = "G";
    let rewardTamperIdx = -1;
    let rewardFootnote = null;
    const trueBaitRank = isBaitSlot ? pick(["E", "D"]) : rank;
    const trueBaitReward = isBaitSlot ? randStep5(15, 25) : reward;

    let headerStamp = `第7窓口・控-${nextUniqueSerial(areaObj.code, day, usedSerials)}`;
    let headerAnom = false;
    let serialTamperIdx = -1;
    let statusStamp = null;
    let serialDupRole = null;
    let serialDupCode = null;
    let client = genClientForArea(areaObj);
    if (slot >= 2 && contradictionType === "client" && client === sharedClient) {
      const altFactions = areaObj.factions.filter((f) => !sharedClient.startsWith(f));
      if (altFactions.length) client = `${pick(altFactions)}・${pick(CLIENT_TITLES)}`;
    }
    let clientStamp = areaObj.id;
    let dateDisplay = `${day}日目`;
    let areaDisplay = `${areaObj.id}・${subLoc}`;
    let sealVariant = "normal";
    const anomalies = {};
    let isShady = useRare ? chosenRare.shady : false;

    const styleIdx = randInt(0, 7);
    const chosenAction = pickActionForArea(areaObj.id);
    const baitAction = isBaitSlot ? pick(BAIT_BOASTS) : null;
    const title = isFinal
      ? "北坑道・封鎖線査察同行"
      : useRare
      ? `${areaObj.id}：${chosenRare.title}`
      : `${areaObj.id}：${chosenAction.title}`;
    const clueText = tags.length > 0 ? buildHazardClue(tags[0], tier) : null;
    const flavorText = Math.random() < 0.35 ? pick(FUN_FLAVOR_LINES) : null;
    const extraAtmo = Math.random() < 0.08 ? pick(DAILY_ATMOSPHERE) : null;
    let bodyText = useRare
      ? chosenRare.text
      : composeQuestBody({
          styleIdx,
          subLoc,
          actionObj: baitAction || chosenAction,
          clue: clueText,
          flavor: flavorText,
          extraLine: extraAtmo,
        });

    let revealedTags = [];
    if (slot === 2 && !isBaitSlot && tags.length === 2 && Math.random() < 0.25) {
      revealedTags = [tags[0], tags[1]];
    } else if (tags.length >= 1 && Math.random() < 0.35) {
      revealedTags = [tags[0]];
    }

    if (slot === 0) {
      if (contradictionType === "area") bodyText += ` ${areaObj.notice}`;
      else if (contradictionType === "serial") {
        headerStamp = `第7窓口・控-${sharedSerial}`;
        serialDupRole = "real";
        serialDupCode = sharedSerial;
      }
      else if (contradictionType === "client") client = sharedClient;
      if (Math.random() < 0.45) rewardFootnote = "前託済";
    } else if (slot === 1 && contradictionType === "none_same_area") {
      if (tags.length > 0 && revealedTags.length < tags.length) {
        anomalies.body = { kind: "hazard", tags: [...tags], memo: `本文の記述から【${tags.map((t) => DANGER_TAGS[t].label).join("・")}】を察知した` };
      }
      if (Math.random() < 0.45) rewardFootnote = "前託済";
    } else if (slot === 1) {
      isShady = true;
      if (contradictionType === "area") {
        areaDisplay = `${areaObj.id}・${areaObj.contradictSub}`;
        anomalies.date_area = { kind: "contradiction", memo: areaObj.contradictMemo };
      } else if (contradictionType === "serial") {
        const ra = buildReceiptAnomaly(areaObj, day, sharedSerial, usedSerials);
        headerStamp = ra.headerStamp; headerAnom = ra.headerAnom; statusStamp = ra.statusStamp;
        serialDupRole = "fake";
        serialDupCode = sharedSerial;
        anomalies.header_stamp = { kind: "contradiction", memo: ra.memo };
      } else {
        client = sharedClient;
        const rAnom = applySubtleRewardAnomaly("tab_mismatch", rank, reward, sharedClient);
        reward = rAnom.reward;
        anomalies.reward = { kind: "contradiction", memo: rAnom.memo };
      }
      if (tags.length > 0 && revealedTags.length < tags.length) {
        anomalies.body = { kind: "hazard", tags: [...tags], memo: `本文の記述から【${tags.map((t) => DANGER_TAGS[t].label).join("・")}】を察知した` };
      }
      if (contradictionType === "serial" || Math.random() < 0.65) {
        const extraCands = ["seal", "client", "header_stamp", "reward", "date_area"].filter(
          (z) => !anomalies[z] && !(contradictionType === "client" && z === "client")
        );
        const extra = pick(extraCands);
        if (extra === "seal") {
          sealVariant = pick(SEAL_ANOMALY_KEYS);
          anomalies.seal = { kind: "shady", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
        } else if (extra === "client") {
          const ca = buildClientAnomaly(areaObj, bodyText, false);
          client = ca.client; clientStamp = ca.clientStamp; bodyText = ca.bodyText;
          anomalies.client = { kind: "shady", memo: ca.memo };
        } else if (extra === "date_area") {
          const da = applyDateAreaAnomaly(areaObj, day, subLoc, bodyText);
          dateDisplay = da.dateDisplay; areaDisplay = da.areaDisplay; bodyText = da.bodyText;
          anomalies.date_area = { kind: "shady", memo: da.memo };
        } else if (extra === "reward") {
          const cands = (rank === "E" || rank === "D")
            ? ["overpriced", "odd_amount", "ink_tamper", "currency_typo", "body_mismatch", "sketchy_note"]
            : ["underpriced", "odd_amount", "ink_tamper", "currency_typo", "body_mismatch", "sketchy_note"];
          const rType = pickUniqueRewardType(cands);
          const rAnom = applySubtleRewardAnomaly(rType, rank, reward);
          reward = rAnom.reward;
          rewardDisplaySuffix = rAnom.rewardDisplaySuffix;
          rewardTamperIdx = rAnom.rewardTamperIdx;
          rewardFootnote = rAnom.rewardFootnote;
          if (rAnom.bodyExtra) bodyText += ` ${rAnom.bodyExtra}`;
          anomalies.reward = { kind: "shady", memo: rAnom.memo };
        } else {
          const ra = buildReceiptAnomaly(areaObj, day, null, usedSerials);
          headerStamp = ra.headerStamp; headerAnom = ra.headerAnom; serialTamperIdx = ra.serialTamperIdx; statusStamp = ra.statusStamp;
          anomalies.header_stamp = { kind: ra.kind, memo: ra.memo };
        }
      }
    } else if (isBaitSlot) {
      isShady = true;
      anomalies.body = { kind: "bait", memo: "大げさな文面で腕利きを釘付けにする陽動工作の疑い" };
      const secondTell = pick(["seal", "header_stamp", "reward", "client", "date_area"]);
      if (secondTell === "seal") {
        sealVariant = pick(["wrong_mark", "tilt", "double_press", "color_wrong", "upside_down"]);
        anomalies.seal = { kind: "bait", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
      } else if (secondTell === "header_stamp") {
        const ra = buildReceiptAnomaly(areaObj, day, null, usedSerials);
        headerStamp = ra.headerStamp; headerAnom = ra.headerAnom; serialTamperIdx = ra.serialTamperIdx; statusStamp = ra.statusStamp;
        anomalies.header_stamp = { kind: "bait", memo: ra.memo };
      } else if (secondTell === "date_area") {
        const da = applyDateAreaAnomaly(areaObj, day, subLoc, bodyText);
        dateDisplay = da.dateDisplay; areaDisplay = da.areaDisplay; bodyText = da.bodyText;
        anomalies.date_area = { kind: "bait", memo: da.memo };
      } else if (secondTell === "reward") {
        const rType = pickUniqueRewardType(["odd_amount", "ink_tamper", "currency_typo", "sketchy_note"]);
        const rAnom = applySubtleRewardAnomaly(rType, rank, reward);
        reward = rAnom.reward;
        rewardDisplaySuffix = rAnom.rewardDisplaySuffix;
        rewardTamperIdx = rAnom.rewardTamperIdx;
        rewardFootnote = rAnom.rewardFootnote;
        anomalies.reward = { kind: "bait", memo: rAnom.memo };
      } else {
        const ca = buildClientAnomaly(areaObj, bodyText, true);
        client = ca.client; clientStamp = ca.clientStamp; bodyText = ca.bodyText;
        anomalies.client = { kind: "bait", memo: ca.memo };
      }
    } else if (slot === 2) {
      if (tags.length > 0 && revealedTags.length < tags.length) {
        anomalies.body = { kind: "hazard", tags: [...tags], memo: `本文の記述から【${tags.map((t) => DANGER_TAGS[t].label).join("・")}】を察知した` };
      }
      if (isFinal) {
        isShady = true;
        sealVariant = "chipped";
        anomalies.seal = { kind: "shady", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
      } else if (Math.random() < 0.5) {
        isShady = true;
        const pickZone = pick(["seal", "seal", "date_area", "client"]);
        if (pickZone === "seal") {
          sealVariant = pick(SEAL_ANOMALY_KEYS);
          anomalies.seal = { kind: "shady", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
        } else if (pickZone === "client") {
          const ca = buildClientAnomaly(areaObj, bodyText, false);
          client = ca.client; clientStamp = ca.clientStamp; bodyText = ca.bodyText;
          anomalies.client = { kind: "shady", memo: ca.memo };
        } else {
          const da = applyDateAreaAnomaly(areaObj, day, subLoc, bodyText);
          dateDisplay = da.dateDisplay; areaDisplay = da.areaDisplay; bodyText = da.bodyText;
          anomalies.date_area = { kind: "shady", memo: da.memo };
        }
      } else if (Math.random() < 0.5) {
        rewardFootnote = "前託済";
      }
    } else if (slot === 3) {
      const mustBeShady = Boolean(useRare && chosenRare.shady);
      const makeSuspect = mustBeShady || modeId === "forgery" || Math.random() < rankCfg.shady;
      if (tags.length > 0 && revealedTags.length < tags.length && !anomalies.body) {
        anomalies.body = { kind: "hazard", tags: [...tags], memo: `本文の記述から【${tags.map((t) => DANGER_TAGS[t].label).join("・")}】を察知した` };
      }
      if (makeSuspect) {
        if (mustBeShady || Math.random() < 0.78) {
          isShady = true;
          const z = pick(["reward", "seal", "header_stamp", "client", "date_area"]);
          if (z === "reward") {
            const cands = (rank === "E" || rank === "D")
              ? ["overpriced", "odd_amount", "ink_tamper", "currency_typo", "body_mismatch", "sketchy_note"]
              : ["underpriced", "odd_amount", "ink_tamper", "currency_typo", "body_mismatch", "sketchy_note"];
            const rType = pickUniqueRewardType(cands);
            const rAnom = applySubtleRewardAnomaly(rType, rank, reward);
            reward = rAnom.reward;
            rewardDisplaySuffix = rAnom.rewardDisplaySuffix;
            rewardTamperIdx = rAnom.rewardTamperIdx;
            rewardFootnote = rAnom.rewardFootnote;
            if (rAnom.bodyExtra) bodyText += ` ${rAnom.bodyExtra}`;
            anomalies.reward = { kind: "shady", memo: rAnom.memo };
          } else if (z === "seal") {
            sealVariant = pick(SEAL_ANOMALY_KEYS);
            anomalies.seal = { kind: "shady", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
          } else if (z === "date_area") {
            const da = applyDateAreaAnomaly(areaObj, day, subLoc, bodyText);
            dateDisplay = da.dateDisplay; areaDisplay = da.areaDisplay; bodyText = da.bodyText;
            anomalies.date_area = { kind: "shady", memo: da.memo };
          } else if (z === "header_stamp") {
            const ra = buildReceiptAnomaly(areaObj, day, null, usedSerials);
            headerStamp = ra.headerStamp; headerAnom = ra.headerAnom; serialTamperIdx = ra.serialTamperIdx; statusStamp = ra.statusStamp;
            anomalies.header_stamp = { kind: ra.kind, memo: ra.memo };
          } else {
            const ca = buildClientAnomaly(areaObj, bodyText, false);
            client = ca.client; clientStamp = ca.clientStamp; bodyText = ca.bodyText;
            anomalies.client = { kind: "shady", memo: ca.memo };
          }
        }
      } else if (Math.random() < 0.5) {
        rewardFootnote = "前託済";
      }
    }

    if (slot === benignNoticeSlot && !(slot === 0 && contradictionType === "area") && !useRare) {
      const benignPool = BENIGN_NOTICES.filter((b) => !b.areaId || b.areaId !== sharedArea.id);
      const chosenBenign = pick(benignPool.length ? benignPool : BENIGN_NOTICES);
      bodyText += ` ${chosenBenign.text}`;
    }

    const shadyEntry = Object.values(anomalies).find((a) => a.kind === "shady" || a.kind === "contradiction" || a.kind === "bait");

    return {
      id: isFinal ? "main_d7_final" : `q_${day}_${slot}_${Math.random().toString(36).slice(2, 6)}`,
      title, area: areaObj.id, areaCode: areaObj.code, areaDisplay, dateDisplay,
      headerStamp, headerAnom, serialTamperIdx, statusStamp, serialDupRole, serialDupCode, serialDupResolved: false, client, clientStamp, rank,
      reward, rewardDisplaySuffix, rewardTamperIdx, rewardFootnote,
      sealVariant, text: bodyText,
      isFinal, isBait: isBaitSlot, baitRevealed: false, trueBaitRank, trueBaitReward,
      tags, revealedTags, isShady, shadyMemo: isShady ? (shadyEntry?.memo || "紙の裏にマルコ商会の封蝋跡が残っている") : null,
      shadyRevealed: false, inspected: false, inspectedStamp: null, anomalies, foundZones: [],
      missCount: 0, missedZones: [],
      assignedIds: [], supplies: [], preppedTag: null, declined: false,
    };
  });

  return rawQuests.sort(() => Math.random() - 0.5);
}

function evaluateParty(q, advs, relics) {
  if (!advs.length) return null;
  const activeTags = q.tags.filter((t) => t !== q.preppedTag);
  const unhandled = activeTags.filter((t) => !advs.some((a) => a.traits.includes(DANGER_TAGS[t].trait)));
  const effRanks = advs.map((a) => {
    let r = rankVal(a.rank);
    if (a.hidden === "hidden_ace") r += 2;
    if (a.hidden === "fraud") r = Math.max(1, r - 2);
    if (a.status === "tired") r = Math.max(1, r - 1);
    return r;
  });
  const mainR = Math.max(...effRanks);
  const partnerBonus = advs.length >= 2 ? Math.max(1, Math.floor(Math.min(...effRanks) / 2)) : 0;
  let synergy = advs.length >= 2 ? 1 + (relics.includes("rulebook") ? 1 : 0) : 0;
  if (advs.length >= 2 && advs.some((a) => a.hidden === "caring")) synergy += 1;
  const isBondedPair = advs.length >= 2 && advs[0].pair === advs[1].id;
  if (isBondedPair) synergy += 1;

  let bonus = 0, pen = 0, collusion = false, sticky = false, connected = false;
  let proFinisher = false;
  advs.forEach((a) => {
    if (a.hidden === "local_sense" && a.home === q.area) bonus += 1;
    if (a.hidden === "late_bloom" && a.trust >= 2) bonus += a.trust >= 3 ? 2 : 1;
    if (a.hidden === "lone_wolf") {
      if (advs.length === 1) bonus += 1;
      else pen += 1;
    }
    if (a.hidden === "perfectionist") {
      if (q.inspected) bonus += 1;
      else pen += 1;
    }
    if (a.hidden === "pro_finisher") proFinisher = true;
    if (a.hidden === "old_wound" && (activeTags.includes("strong") || activeTags.length >= 2)) pen += 2;
    if (a.hidden === "sticky") sticky = true;
    if (a.hidden === "connected") connected = true;
    if (a.hidden === "collusion" && q.isShady) collusion = true;
  });
  const gear = q.supplies.includes("gear") ? 2 : 0;
  const tonic = q.supplies.includes("tonic_buff") ? 1 : 0;
  const trustBonus = advs.some((a) => a.trust >= 3) ? 1 : 0;
  const V = mainR + partnerBonus + synergy + bonus + gear + tonic + trustBonus;
  const T = rankVal(q.rank) + unhandled.length * 2 + pen;
  return {
    margin: collusion ? -9 : V - T,
    collusion, sticky, connected, proFinisher, isBondedPair,
    hasHush: q.supplies.includes("hush"),
    hasGuardian: advs.some((a) => a.hidden === "guardian" && !a.guardianUsed),
    noPartnerFatigue: advs.some((a) => a.hidden === "caring"),
    noSelfFatigue: q.supplies.includes("tonic_buff"),
  };
}

const ENDING_CATS = [
  { id: "TRUTH", label: "真実" }, { id: "ORG", label: "経営" }, { id: "CHLOE", label: "クロエ" },
  { id: "FIELD", label: "仲間" }, { id: "SPEC", label: "特別" }, { id: "CLOSE", label: "閉鎖" },
];
const mkE = (id, cat, title, hint, epilogue) => ({ id, cat, title, hint, epilogue });
const ENDINGS = [
  mkE("T01", "TRUTH", "封蝋の向こう側", "証拠を揃え最終案件を突破する", "積み上げた証拠が二年間の不正を暴き、マルコ商会との癒着が公になった。クロエはようやく肩の荷を下ろし、隣で微笑んだ。"),
  mkE("T02", "TRUTH", "完全なる告発状", "多くの証拠と高い本部の目を越える", "地味な書類の照合が査察会議を動かした。第七窓口は以後、正式な特別監査窓口として昇格した。"),
  mkE("T03", "TRUTH", "静かなる立証", "本部の目を抑えたまま証拠を残す", "騒ぎ立てず、確実に逃げ道を塞いだ。誰の暮らしも壊さず、不正だけが静かに切り離された。"),
  mkE("T04", "TRUTH", "睨まれた先で", "厳しい監視下で証拠を積み上げる", "査察局の監視を潜り抜け、真実の書類を机に並べた。レオンハルトの余裕が初めて崩れた朝だった。"),
  mkE("T05", "TRUTH", "二年の雨上がり", "最終案件を完遂し過去を越える", "「あの日冷めた珈琲の続きを、今なら淹れられそう」――二年前の雨は、静かに窓の外で上がっていた。"),
  mkE("T06", "TRUTH", "残された糸口", "わずかな証拠を手に七日を終える", "全容解明には届かなかったが、確かな糸口が次の調査へ繋がった。"),
  mkE("O01", "ORG", "査察局長との密約", "本部の目が高いまま体制内に残る", "騒ぎを最小限に抑えた手腕を評価され、以後、内側から目を光らせる役目を任された。"),
  mkE("O02", "ORG", "堅実なる黒字窓口", "大きな窓口収支を築く", "吹き溜まりと呼ばれた窓口が、本部も一目置く黒字部門へと生まれ変わった。"),
  mkE("O03", "ORG", "綱渡りの七日間", "信用印をひとつだけ残し完遂", "割れかけた信用印が、ぎりぎりの踏ん張りを物語っていた。"),
  mkE("O04", "ORG", "商会との冷たい取引", "最後の査察同行を見送る", "穏便な決着の裏で、少しだけ後味の悪さが机に残った。"),
  mkE("O05", "ORG", "変わらぬ日常の印", "堅実に七日間の窓口を守る", "綺麗に綴じられた台帳に、終業の封蝋が押された。明日もまた、この窓口が開く。"),
  mkE("C01", "CHLOE", "背中を預ける相棒", "失敗なくクロエとの絆を深める", "「あんたが隣に来てから、ここも悪くないって思えるようになったわ」"),
  mkE("C02", "CHLOE", "雨上がりの珈琲", "クロエの信頼を得て完遂する", "「明日の朝の珈琲、ちゃんと淹れておくわ。遅刻しないでよ」"),
  mkE("C03", "CHLOE", "予想を超えた後輩", "鋭い書類検分を何度も決める", "「……ふん、見直したわよ。もう私の小言もいらないんじゃない？」"),
  mkE("C04", "CHLOE", "償いの終わり", "割れた信用を取り戻し完遂する", "ずっと自分を責めていたクロエが、ようやく前を向いて羽根ペンを置いた。"),
  mkE("C05", "CHLOE", "皮肉の定位置", "賑やかなやり取りのまま完遂", "「また印影が少し斜めよ。……ま、暇つぶしにはちょうどいいけど」"),
  mkE("F01", "FIELD", "名配役の伝説", "数多くの大成功を収める", "誰をどの現場へ送り出すか。第七窓口の見立ては酒場中の伝説になった。"),
  mkE("F02", "FIELD", "無傷の帰還簿", "一人も負傷させずに完遂する", "無事に帰ってきて初めて、受付の仕事は終わる。常連からの差し入れで机が賑わった。"),
  mkE("F03", "FIELD", "掘り出し物の達人", "仲間の隠れた長所を見つけ出す", "隠れた才能を拾い上げた常連たちが、窓口の一番の財産になった。"),
  mkE("F04", "FIELD", "相棒の絆と連携", "絆のある二人組の連携を成功させる", "息の合った相棒同士の連携は、多くの若手たちの憧れとなった。"),
  mkE("F05", "FIELD", "酒場の頼れる窓口", "深く信頼する冒険者を育てる", "「第七窓口なら安心だ」――そんな噂が街の隅々まで広がっていった。"),
  mkE("S01", "SPEC", "監査無傷の勲章", "特別業務『緊急特別監査』を完遂", "厳しい条件を完遂した手腕に、ヴァルト査察局長も静かに頷いた。"),
  mkE("S02", "SPEC", "一斉摘発の朝", "特別業務『偽造依頼・一斉摘発』を完遂", "内通者2名を見抜いて5日間を制圧し、歪んだ取引の流れを正した。"),
  mkE("S03", "SPEC", "消された名簿の先へ", "特別業務『外伝：消された名簿』を完遂", "セドリックと共に辿った古い名簿は静かに閉じられ、新しい朝を迎えた。"),
  mkE("S04", "SPEC", "筆頭受付の称号", "最高難度の筆頭査定を突破する", "最高難度の筆頭査定を制した第七窓口に、ギルド最高位の称号が贈られた。"),
  mkE("S05", "SPEC", "崖っぷちの大逆転", "信用印を修復して完遂する", "何度も追い詰められながら、見事に盤面をひっくり返した七日間だった。"),
  mkE("X01", "CLOSE", "序盤失墜の閉鎖", "前半で信用印をすべて失う", "相次ぐ失態で信用印がすべて割れ、第七窓口は閉鎖を言い渡された。"),
  mkE("X02", "CLOSE", "査察局による接収", "特別監査の目標未達", "基準未達により、第七窓口の全記録は査察局に接収された。"),
  mkE("X03", "CLOSE", "負傷続出の閉鎖", "仲間への負傷が重なり信用0", "無理な編成が続き、負傷が重なったことで窓口が停止した。"),
  mkE("X04", "CLOSE", "商会工作による閉鎖", "内通者の工作で信用0", "内通者の工作を防ぎきれず、信用を失って窓口が閉ざされた。"),
  mkE("X05", "CLOSE", "業務放棄の閉鎖", "すべての依頼を見送り信用0", "依頼をすべて見送ったことで信用を失い、窓口は閉じられた。"),
  mkE("X06", "CLOSE", "静かなる幕引き", "後半で力尽き窓口が閉じる", "あと一歩というところで、第七窓口の灯は静かに落とされた。"),
];

const TUT_STEPS = {
  1: { target: "tab1", text: "【依頼2】を開いて、控番号のコードや封蝋の押し具合を見比べましょう。" },
  2: { target: "header_stamp", text: "港湾(P)なのに控番号が「K-104」と不一致！受付印をタップで見抜きましょう。" },
  3: { target: "tab2", text: "続いて【依頼3】を開き、本文に隠れた「危険の匂わせ」を読んでみましょう。" },
  4: { target: "body", text: "「鏡を背にして作業せよ」＝呪いの匂わせ！本文をタップして危険を察知しましょう。" },
  5: { target: "adv_iris", text: "呪い対策ができる「イリス」を【依頼3】に編成しましょう。" },
  6: { target: "inspect", text: "【見抜く】を押し、常連を1人タップして隠れた素性を確かめましょう。" },
  7: { target: "decline", text: "不審な【依頼2】は「断る」で却下し、斜めの却下印を確かめましょう。" },
  8: { target: "assign_q4", text: "【依頼4】を開いて誰かを編成し（受注3件・却下1件）、【受付を締める】を押しましょう！" },
};

// ============================================================================
// 5. MAIN GAME COMPONENT
// ============================================================================
function GameApp() {
  const [screen, setScreen] = useState("TITLE");
  const [modeId, setModeId] = useState("main");
  const [diffRank, setDiffRank] = useState(1);
  const [save, setSave] = useState(() => safeLoadSave());
  const [muted, setMuted] = useState(false);

  const [day, setDay] = useState(1);
  const [maxDays, setMaxDays] = useState(7);
  const [gold, setGold] = useState(95);
  const [netRevenue, setNetRevenue] = useState(0);
  const [credit, setCredit] = useState(4);
  const [maxCredit, setMaxCredit] = useState(4);
  const [repairsUsed, setRepairsUsed] = useState(0);
  const [eye, setEye] = useState(0);
  const [eyeBefore, setEyeBefore] = useState(0);
  const [eyeLog, setEyeLog] = useState([]);
  const [records, setRecords] = useState([]);
  const [relics, setRelics] = useState([]);
  const [relicOptions, setRelicOptions] = useState([]);

  const [roster, setRoster] = useState([]);
  const [coreIds, setCoreIds] = useState([]);
  const [reserveIds, setReserveIds] = useState([]);
  const [summonedIds, setSummonedIds] = useState([]);
  const [unlockedReserveIds, setUnlockedReserveIds] = useState([]);
  const [accusationDone, setAccusationDone] = useState(false);
  const [accusationOpen, setAccusationOpen] = useState(false);
  const [accusationResult, setAccusationResult] = useState(null);
  const [pendingEnding, setPendingEnding] = useState(null);

  const [ap, setAp] = useState(3);
  const [suppliesToday, setSuppliesToday] = useState([]);
  const [keenHitsToday, setKeenHitsToday] = useState(0);
  const [quests, setQuests] = useState([]);
  const [selIdx, setSelIdx] = useState(0);
  const [inspectMode, setInspectMode] = useState(false);
  const [supplyOpen, setSupplyOpen] = useState(false);
  const [tonicOpen, setTonicOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);

  const [deskMsg, setDeskMsg] = useState({
    speaker: "クロエ",
    mood: "normal",
    text: "毎朝4件届くけど、受けられるのは3件までよ。まずは書類を見比べなさい。",
  });
  const [typedLen, setTypedLen] = useState(deskMsg.text.length);
  const [chloeShockOnce, setChloeShockOnce] = useState(false);
  const shockTimerRef = useRef(null);
  const typeTimerRef = useRef(null);
  const pendingTimersRef = useRef([]);
  const scheduleTimer = useCallback((fn, ms) => {
    const id = setTimeout(() => {
      pendingTimersRef.current = pendingTimersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    pendingTimersRef.current.push(id);
    return id;
  }, []);
  useEffect(() => {
    return () => {
      pendingTimersRef.current.forEach((id) => clearTimeout(id));
      pendingTimersRef.current = [];
      if (shockTimerRef.current) clearTimeout(shockTimerRef.current);
      if (typeTimerRef.current) clearInterval(typeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeTimerRef.current) clearInterval(typeTimerRef.current);
    const fullLen = deskMsg.text.length;
    setTypedLen(0);
    let idx = 0;
    typeTimerRef.current = setInterval(() => {
      idx += 4;
      if (idx >= fullLen) {
        setTypedLen(fullLen);
        clearInterval(typeTimerRef.current);
        typeTimerRef.current = null;
      } else {
        setTypedLen(idx);
      }
    }, 44);
    return () => {
      if (typeTimerRef.current) {
        clearInterval(typeTimerRef.current);
        typeTimerRef.current = null;
      }
    };
  }, [deskMsg.text]);

  const finishTypingNow = () => {
    if (typeTimerRef.current) {
      clearInterval(typeTimerRef.current);
      typeTimerRef.current = null;
    }
    setTypedLen(deskMsg.text.length);
  };

  const chloeIsTyping = typedLen < deskMsg.text.length && deskMsg.speaker === "クロエ";

  const [shakeCard, setShakeCard] = useState(false);
  const [shakeDesk, setShakeDesk] = useState(false);
  const [scanFx, setScanFx] = useState(null);
  const [burst, setBurst] = useState(null);
  const [floatTxt, setFloatTxt] = useState(null);
  const [apFloat, setApFloat] = useState(null);
  const [apHoverPreview, setApHoverPreview] = useState(false);
  const [spentDiamondIdx, setSpentDiamondIdx] = useState(null);

  const [reportRows, setReportRows] = useState([]);
  const [revealedCount, setRevealedCount] = useState(0);
  const [dayBonuses, setDayBonuses] = useState([]);
  const [activeEnding, setActiveEnding] = useState(null);
  const [codexCat, setCodexCat] = useState("ALL");
  const [modal, setModal] = useState(null);
  const [isTut, setIsTut] = useState(false);
  const [tutStep, setTutStep] = useState(0);

  const [stats, setStats] = useState({
    greatWins: 0, solved: 0, fails: 0, injuredTotal: 0, hiddenGoods: 0,
    keenTotal: 0, garethMiyuWon: false, finalCleared: false, finalDeclined: false, earlyCause: null,
  });

  const rankCfg = useMemo(() => ASSESSMENT_RANKS.find((r) => r.rank === diffRank) || ASSESSMENT_RANKS[0], [diffRank]);
  const rosterMap = useMemo(() => { const m = {}; roster.forEach((a) => { m[a.id] = a; }); return m; }, [roster]);
  const activeQuest = quests[selIdx] || null;
  const visibleAdvs = useMemo(() => [...coreIds, ...unlockedReserveIds].map((id) => rosterMap[id]).filter(Boolean), [coreIds, unlockedReserveIds, rosterMap]);
  const remainingReserves = useMemo(() => reserveIds.filter((id) => !unlockedReserveIds.includes(id)).map((id) => rosterMap[id]).filter(Boolean), [reserveIds, unlockedReserveIds, rosterMap]);
  const callableReserves = useMemo(() => remainingReserves.filter((a) => a.status !== "injured"), [remainingReserves]);
  const backupUnlockCost = useMemo(() => {
    const baseCost = unlockedReserveIds.length === 0 ? 25 : 50;
    return relics.includes("rosterbook") ? Math.max(10, baseCost - 10) : baseCost;
  }, [unlockedReserveIds.length, relics]);
  const acceptedCount = quests.filter((q) => !q.declined && q.assignedIds.length > 0).length;
  const isSlotFull = acceptedCount >= 3;
  const isQuestAutoSkipped = (q) => isSlotFull && !q.declined && q.assignedIds.length === 0;
  const decidedCount = quests.filter((q) => q.declined || q.assignedIds.length > 0 || isQuestAutoSkipped(q)).length;
  const allDecided = quests.length > 0 && decidedCount === quests.length && (!isTut || (acceptedCount === 3 && quests.filter((q) => q.declined).length === 1));

  const persistSave = useCallback((fn) => {
    setSave((prev) => {
      const next = fn(prev);
      safeWriteSave(next);
      return next;
    });
  }, []);

  const triggerChloeShock = useCallback(() => {
    if (shockTimerRef.current) clearTimeout(shockTimerRef.current);
    setChloeShockOnce(true);
    shockTimerRef.current = setTimeout(() => setChloeShockOnce(false), 260);
  }, []);

  const updateMsg = useCallback((speaker, mood, text, trueShock = false) => {
    setDeskMsg({ speaker, mood, text });
    if (speaker === "クロエ" && trueShock) triggerChloeShock();
  }, [triggerChloeShock]);

  const burstTimerRef = useRef(null);
  const floatTimerRef = useRef(null);
  const scanTimerRef = useRef(null);
  const shakeCardTimerRef = useRef(null);
  const fxSeqRef = useRef(0);

  const clearCardEffects = useCallback(() => {
    if (burstTimerRef.current) { clearTimeout(burstTimerRef.current); burstTimerRef.current = null; }
    if (floatTimerRef.current) { clearTimeout(floatTimerRef.current); floatTimerRef.current = null; }
    if (scanTimerRef.current) { clearTimeout(scanTimerRef.current); scanTimerRef.current = null; }
    if (shakeCardTimerRef.current) { clearTimeout(shakeCardTimerRef.current); shakeCardTimerRef.current = null; }
    setBurst(null);
    setFloatTxt(null);
    setScanFx(null);
    setShakeCard(false);
  }, []);

  const triggerCardShake = () => {
    if (shakeCardTimerRef.current) clearTimeout(shakeCardTimerRef.current);
    setShakeCard(true);
    shakeCardTimerRef.current = setTimeout(() => { setShakeCard(false); shakeCardTimerRef.current = null; }, 260);
  };

  const triggerScanFx = (kind = "clean") => {
    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    fxSeqRef.current += 1;
    setScanFx({ id: `scan-${fxSeqRef.current}`, kind });
    scanTimerRef.current = setTimeout(() => { setScanFx(null); scanTimerRef.current = null; }, 740);
  };

  const fireBurst = (color, x = "50%", y = "45%") => {
    if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    fxSeqRef.current += 1;
    setBurst({ id: `burst-${fxSeqRef.current}`, color, x, y });
    burstTimerRef.current = setTimeout(() => { setBurst(null); burstTimerRef.current = null; }, 500);
  };
  const showFloat = (txt, color = "#b88a3b") => {
    if (floatTimerRef.current) clearTimeout(floatTimerRef.current);
    fxSeqRef.current += 1;
    setFloatTxt({ id: `float-${fxSeqRef.current}`, txt, color });
    floatTimerRef.current = setTimeout(() => { setFloatTxt(null); floatTimerRef.current = null; }, 920);
  };

  useEffect(() => {
    if (screen !== "REPORT" || revealedCount >= reportRows.length) return;
    const t = setTimeout(() => {
      const row = reportRows[revealedCount];
      if (row) {
        if (row.stamp === "大成功" || row.stamp === "陽動却下") foley.matchChime();
        else if (row.stamp.includes("失敗") || row.stamp === "空振り") foley.crackGlass();
        else foley.stampThud();
      }
      setRevealedCount((c) => c + 1);
    }, 170);
    return () => clearTimeout(t);
  }, [screen, revealedCount, reportRows]);

  const prevAllDecided = useRef(false);
  useEffect(() => {
    if (screen === "DESK" && allDecided && !prevAllDecided.current) foley.matchChime();
    prevAllDecided.current = allDecided;
  }, [allDecided, screen]);

  const spendAp = () => {
    if (ap <= 0) return false;
    const idx = ap - 1;
    foley.apChime();
    setSpentDiamondIdx(idx);
    scheduleTimer(() => setSpentDiamondIdx(null), 450);
    setAp((v) => (isTut ? Math.max(2, v - 1) : Math.max(0, v - 1)));
    setApFloat("-1 ◆");
    scheduleTimer(() => setApFloat(null), 680);
    return true;
  };

  const beginDay = useCallback((nextDay, mId, dRank, curEye, curRoster, curClears) => {
    const cfg = ASSESSMENT_RANKS.find((r) => r.rank === dRank) || ASSESSMENT_RANKS[0];
    const maxTrust = curRoster ? Math.max(0, ...curRoster.map((a) => a.trust)) : 0;
    const qs = generateDayQuests(nextDay, mId, cfg, curEye, { maxTrust, totalClears: curClears || 0 });
    setDay(nextDay);
    setAp(3);
    setSuppliesToday([]);
    setSummonedIds([]);
    setInspectMode(false);
    setSupplyOpen(false);
    setTonicOpen(false);
    setRulesOpen(false);
    setAccusationOpen(false);
    setPendingEnding(null);
    setModal(null);
    clearCardEffects();
    setKeenHitsToday(0);
    setQuests(qs);
    setSelIdx(0);

    if (!isTut && nextDay === 5 && !accusationDone && [...coreIds, ...unlockedReserveIds].length >= 2) {
      setAccusationOpen(true);
    }

    const spk = mId === "prequel" && nextDay % 2 === 0 ? "セドリック" : "クロエ";
    const intro = mId === "prequel"
      ? (spk === "セドリック" ? "控番号の規則が乱れている票がある。頼んだぞ。" : `二年前・第${nextDay}日。セドリックと追った名簿の違和感を見抜きなさい。`)
      : mId === "audit"
      ? `特別監査・第${nextDay}日。雇い代を差し引いた収支で240Gを示してみせるわよ。`
      : mId === "forgery"
      ? `一斉摘発・第${nextDay}日。内通者2名と陽動の細工に気をつけなさい。`
      : nextDay === 1
      ? (curClears > 0
          ? "また来てくれたのね。……今回も、書類の裏までしっかり見抜くわよ。"
          : "毎朝4件届くけど受けられるのは3件まで。怪しい箇所は直接押さえなさい。基準はいつでも見られるわ。")
      : nextDay === 7
      ? "いよいよ最終日ね。封蝋の向こう側まで、しっかり見届けるわよ。"
      : `第${nextDay}日の朝よ。……やけに大げさな依頼文や、少し不自然な報酬額には気をつけなさいね。`;
    updateMsg(spk, nextDay === 7 ? "soft" : "smug", intro, false);
    setScreen("DESK");
  }, [updateMsg, clearCardEffects, isTut, accusationDone, coreIds, unlockedReserveIds]);

  const startCampaign = (mId, dRank) => {
    foley.waxPress();
    const cfg = ASSESSMENT_RANKS.find((r) => r.rank === dRank) || ASSESSMENT_RANKS[0];
    const op = SPECIAL_OPS.find((s) => s.id === mId);
    const { roster: initRoster, coreIds: cIds, reserveIds: rIds } = buildCampaignCast(op ? op.moleCount : 1);
    const initCredit = op ? op.stamps : cfg.stamps;
    const initEye = op ? op.startEye : 0;

    setIsTut(false); setTutStep(0);
    setModeId(mId); setDiffRank(dRank);
    setMaxDays(op ? op.days : 7);
    setGold(op ? op.startGold : cfg.startGold);
    setNetRevenue(0);
    setCredit(initCredit); setMaxCredit(initCredit);
    setRepairsUsed(0);
    setEye(initEye); setEyeBefore(initEye); setEyeLog([]);
    setRecords([]); setRelics([]);
    setRoster(initRoster); setCoreIds(cIds); setReserveIds(rIds); setSummonedIds([]); setUnlockedReserveIds([]);
    setAccusationDone(false); setAccusationOpen(false); setAccusationResult(null); setPendingEnding(null);
    setStats({ greatWins: 0, solved: 0, fails: 0, injuredTotal: 0, hiddenGoods: 0, keenTotal: 0, garethMiyuWon: false, finalCleared: false, finalDeclined: false, earlyCause: null });
    beginDay(1, mId, dRank, initEye, initRoster, save.totalClears);
  };

  const startTutorial = () => {
    foley.paperFlip();
    const tRoster = [
      { id: "t_lina", name: "リナ", role: "薬", rank: "D", fee: 9, traits: ["毒耐"], home: "王都郊外", hidden: "connected", inspected: false, status: "fresh", trust: 0, guardianUsed: false, lastOutcome: null, treatedByPotion: false, line: "「毒の匂いはすぐ分かるわ。任せて」" },
      { id: "t_gareth", name: "ガレス", role: "盾", rank: "B", fee: 22, traits: ["対強"], home: "北坑道", hidden: null, inspected: false, status: "fresh", trust: 0, guardianUsed: false, lastOutcome: null, treatedByPotion: false, line: "「盾なら任せろ。若い連中に無理はさせん」" },
      { id: "t_cecil", name: "セシル", role: "斥", rank: "D", fee: 11, traits: ["暗視"], home: "港湾", hidden: "fraud", inspected: false, status: "fresh", trust: 0, guardianUsed: false, lastOutcome: null, treatedByPotion: false, line: "「夜道と裏口なら、俺の庭みたいなもんだ」" },
      { id: "t_iris", name: "イリス", role: "祈", rank: "C", fee: 13, traits: ["浄化"], home: "教会区", hidden: null, inspected: false, status: "fresh", trust: 0, guardianUsed: false, lastOutcome: null, treatedByPotion: false, line: "「穢れを祓うのが私の務めですから」" },
    ];
    setIsTut(true); setTutStep(1); setModeId("main"); setDiffRank(1);
    setDay(1); setMaxDays(7); setGold(140); setCredit(4); setMaxCredit(4); setEye(0); setAp(3);
    setSuppliesToday([]); setRelics([]); setRecords([]); setKeenHitsToday(0);
    setInspectMode(false); setSupplyOpen(false); setTonicOpen(false); setRulesOpen(false); setModal(null);
    clearCardEffects();
    setRoster(tRoster); setCoreIds(["t_lina", "t_gareth", "t_cecil", "t_iris"]); setReserveIds([]); setSummonedIds([]); setUnlockedReserveIds([]);
    setAccusationDone(true); setAccusationOpen(false); setAccusationResult(null); setPendingEnding(null);
    setQuests([
      {
        id: "tq1", title: "北坑道：トロッコ軌道確認", area: "北坑道", areaCode: "K", areaDisplay: "北坑道・トロッコ軌道", dateDisplay: "1日目",
        headerStamp: "第7窓口・控-K-101", headerAnom: false, serialTamperIdx: -1, statusStamp: null,
        client: "採掘組合・書記官", clientStamp: "北坑道", rank: "D", reward: 45, rewardDisplaySuffix: "G", rewardTamperIdx: -1, rewardFootnote: "前託済",
        sealVariant: "normal",
        text: "一、標記の件。軌道周辺の安全確認。至急手配ありたし。",
        isFinal: false, isBait: false, baitRevealed: false, trueBaitRank: "D", trueBaitReward: 45,
        tags: [], revealedTags: [], isShady: false, shadyMemo: null, shadyRevealed: false,
        inspected: false, inspectedStamp: null, anomalies: {}, foundZones: [],
        missCount: 0, missedZones: [],
        assignedIds: ["t_lina"], supplies: [], preppedTag: null, declined: false,
      },
      {
        id: "tq2", title: "港湾：夜間倉庫の見回り", area: "港湾", areaCode: "P", areaDisplay: "港湾・税関裏桟橋", dateDisplay: "1日目",
        headerStamp: "第7窓口・控-K-104", headerAnom: true, serialTamperIdx: -1, statusStamp: null,
        client: "旧港湾組合・連絡係", clientStamp: "旧港湾組合", rank: "D", reward: 50, rewardDisplaySuffix: "G", rewardTamperIdx: -1, rewardFootnote: null,
        sealVariant: "upside_down",
        text: "頼む、税関裏桟橋の見回りをしてくれ。こっちは手が足りねえんだ。",
        isFinal: false, isBait: false, baitRevealed: false, trueBaitRank: "D", trueBaitReward: 50,
        tags: [], revealedTags: [], isShady: true, shadyMemo: "エリアコード違い：港湾（P）なのに「K」になっている", shadyRevealed: false,
        inspected: false, inspectedStamp: null,
        anomalies: {
          header_stamp: { kind: "shady", memo: "エリアコード違い：港湾（P）なのに「K」になっている" },
          client: { kind: "shady", memo: "失効名義：二年前に解散した旧港湾組合の専用印が使われている" },
          seal: { kind: "shady", sealVariant: "upside_down", memo: SEAL_ANOMALIES.upside_down.memo },
        },
        foundZones: [], missCount: 0, missedZones: [], assignedIds: [], supplies: [], preppedTag: null, declined: false,
      },
      {
        id: "tq3", title: "教会区：地下書庫の点検", area: "教会区", areaCode: "C", areaDisplay: "教会区・地下書庫", dateDisplay: "1日目",
        headerStamp: "第7窓口・控-C-109", headerAnom: false, serialTamperIdx: -1, statusStamp: null,
        client: "教会区評議会・管理人", clientStamp: "教会区", rank: "C", reward: 65, rewardDisplaySuffix: "G", rewardTamperIdx: -1, rewardFootnote: null,
        sealVariant: "normal",
        text: "どうかお力をお貸しください。地下書庫の蔵書を点検していただきたいのです。鏡を背にして作業するよう申し送りがあります。",
        isFinal: false, isBait: false, baitRevealed: false, trueBaitRank: "C", trueBaitReward: 65,
        tags: ["curse"], revealedTags: [], isShady: false, shadyMemo: null, shadyRevealed: false,
        inspected: false, inspectedStamp: null,
        anomalies: { body: { kind: "hazard", tags: ["curse"], memo: "本文の記述から【呪い】を察知した" } },
        foundZones: [], missCount: 0, missedZones: [], assignedIds: [], supplies: [], preppedTag: null, declined: false,
      },
      {
        id: "tq4", title: "旧市街：古市場跡の巡回", area: "旧市街", areaCode: "O", areaDisplay: "旧市街・古市場跡", dateDisplay: "1日目",
        headerStamp: "第7窓口・控-O-112", headerAnom: false, serialTamperIdx: -1, statusStamp: null,
        client: "旧市街自治会・書記官", clientStamp: "旧市街", rank: "E", reward: 35, rewardDisplaySuffix: "G", rewardTamperIdx: -1, rewardFootnote: "前託済",
        sealVariant: "normal",
        text: "値切りはしない。その代わり、古市場跡の荷の無事を確認してもらいたい。距離は徒歩十五分ほどだ。",
        isFinal: false, isBait: false, baitRevealed: false, trueBaitRank: "E", trueBaitReward: 35,
        tags: [], revealedTags: [], isShady: false, shadyMemo: null, shadyRevealed: false,
        inspected: false, inspectedStamp: null, anomalies: {},
        foundZones: [], missCount: 0, missedZones: [],
        assignedIds: [], supplies: [], preppedTag: null, declined: false,
      },
    ]);
    setSelIdx(0);
    updateMsg("クロエ", "smug", "研修第1課：まずは【依頼2】を開いて、控番号と承認印・封蝋の違和感を探してみなさい。", false);
    setScreen("DESK");
  };

  const findQuestOfAdv = (id) => quests.findIndex((q) => q.assignedIds.includes(id));

  const activeTut = isTut ? TUT_STEPS[tutStep] : null;
  const tutGuideRing = "ring-2 ring-[#2dd4bf] shadow-[0_0_14px_rgba(45,212,191,0.75)] bg-[#2dd4bf]/15";
  const blockTutOffTarget = useCallback((hintText) => {
    foley.spotMiss();
    updateMsg("クロエ", "warn", hintText || (activeTut ? `研修中はまずここよ：${activeTut.text}` : "研修の案内に従いなさい。"), false);
  }, [activeTut, updateMsg]);

  const tapDocumentZone = (zoneKey, e) => {
    if (e && e.currentTarget && typeof e.currentTarget.blur === "function") e.currentTarget.blur();
    if (!activeQuest || activeQuest.inspected || activeQuest.declined) return;
    if (isTut && activeTut) {
      if (activeTut.target === "header_stamp" && zoneKey !== "header_stamp") {
        return blockTutOffTarget("今は【受付印・控番号】をタップして、港湾(P)とK-104の不一致を見抜きなさい。");
      }
      if (activeTut.target === "body" && zoneKey !== "body") {
        return blockTutOffTarget("今は【本文】をタップして、「鏡を背にして作業せよ」の匂わせを察知しなさい。");
      }
      if (activeTut.target !== "header_stamp" && activeTut.target !== "body") {
        return blockTutOffTarget();
      }
    }
    if ((activeQuest.missCount || 0) >= 1) return;
    if (activeQuest.foundZones.includes(zoneKey)) return;

    if (zoneKey === "header_stamp" && activeQuest.serialDupRole === "real") {
      const fakeIdx = quests.findIndex((q) => q.serialDupRole === "fake" && q.serialDupCode === activeQuest.serialDupCode);
      if (activeQuest.serialDupResolved) {
        foley.paperFlip();
        updateMsg("クロエ", "normal", fakeIdx >= 0
          ? `この票の控番号は正規よ。重複していた【依頼${fakeIdx + 1}】のほうを確認しなさい。`
          : "この票の控番号は正規よ。重複していた別票のほうを確認しなさい。", false);
        return;
      }
      foley.contradictionDing();
      fireBurst("#b88a3b", "50%", "40%");
      showFloat("重複発覚！ +10G", "#f59e0b");
      setGold((g) => g + 10);
      setNetRevenue((r) => r + 10);
      setKeenHitsToday((c) => c + 1);
      setStats((s) => ({ ...s, keenTotal: s.keenTotal + 1 }));
      if (relics.includes("magnifier")) { setGold((g) => g + 10); setNetRevenue((r) => r + 10); foley.coinClink(); }

      setQuests((prev) => prev.map((q, i) => {
        if (i === selIdx) return { ...q, serialDupResolved: true };
        if (i === fakeIdx) {
          const nextFound = q.foundZones.includes("header_stamp") ? q.foundZones : [...q.foundZones, "header_stamp"];
          const allKeys = Object.keys(q.anomalies || {});
          const allFound = allKeys.length > 0 && allKeys.every((k) => nextFound.includes(k));
          return {
            ...q,
            serialDupResolved: true,
            foundZones: nextFound,
            shadyRevealed: true,
            shadyMemo: q.anomalies?.header_stamp?.memo || q.shadyMemo,
            inspected: allFound,
            inspectedStamp: allFound ? "found" : q.inspectedStamp,
          };
        }
        return q;
      }));
      updateMsg("クロエ", "soft", fakeIdx >= 0
        ? `お見事！ 控を照合したら、こちらは正規の控えよ。重複していた【依頼${fakeIdx + 1}】が複写の偽物だったわ！`
        : "お見事！ 控の重複を見抜いたわね。別票の偽造を暴いたわ！", false);
      return;
    }

    const anom = activeQuest.anomalies?.[zoneKey];
    if (anom) {
      const isHazardOnly = anom.kind === "hazard";
      const isContra = anom.kind === "contradiction";
      const isBaitHit = anom.kind === "bait" || activeQuest.isBait;
      if (isBaitHit && !activeQuest.baitRevealed) {
        foley.baitReveal();
        fireBurst("#b88a3b", "50%", "40%");
        showFloat("陽動を見抜いた！", "#f59e0b");
      } else if (isContra) {
        foley.contradictionDing();
        fireBurst("#b88a3b", "50%", "40%");
        showFloat("矛盾見破り！ +10G", "#f59e0b");
        setGold((g) => g + 10);
        setNetRevenue((r) => r + 10);
      } else if (isHazardOnly) {
        foley.spotHit();
        fireBurst("#1e4a50", "50%", "45%");
        showFloat("危険を察知！", "#5eead4");
      } else {
        foley.spotHit();
        fireBurst("#8e2a2b", "50%", "45%");
        showFloat("不審を見抜いた！", "#f59e0b");
      }

      const nextFound = [...activeQuest.foundZones, zoneKey];
      const allKeys = Object.keys(activeQuest.anomalies || {});
      const allFound = allKeys.every((k) => nextFound.includes(k));
      const nextTags = isHazardOnly ? Array.from(new Set([...activeQuest.revealedTags, ...anom.tags])) : activeQuest.revealedTags;
      const nextShady = activeQuest.shadyRevealed || anom.kind === "shady" || isContra || isBaitHit;
      const nextMemo = anom.kind === "shady" || isContra || isBaitHit ? anom.memo : activeQuest.shadyMemo;
      const revealBait = activeQuest.baitRevealed || (activeQuest.isBait && (anom.kind === "bait" || allFound));
      const resolvedDup = zoneKey === "header_stamp" && activeQuest.serialDupRole === "fake";
      const hasShadyOrBait = activeQuest.isShady || activeQuest.isBait;
      const doneStamp = revealBait ? "bait" : hasShadyOrBait ? "found" : "hazard";

      setQuests((prev) => prev.map((q, i) => {
        if (i === selIdx) {
          return {
            ...q, foundZones: nextFound, revealedTags: nextTags, shadyRevealed: nextShady, shadyMemo: nextMemo,
            baitRevealed: revealBait, serialDupResolved: resolvedDup ? true : q.serialDupResolved,
            inspected: allFound, inspectedStamp: allFound ? doneStamp : q.inspectedStamp,
          };
        }
        if (resolvedDup && q.serialDupRole === "real" && q.serialDupCode === activeQuest.serialDupCode) {
          return { ...q, serialDupResolved: true };
        }
        return q;
      }));

      setKeenHitsToday((c) => c + 1);
      setStats((s) => ({ ...s, keenTotal: s.keenTotal + 1 }));
      if (relics.includes("magnifier")) { setGold((g) => g + 10); setNetRevenue((r) => r + 10); foley.coinClink(); }

      if (revealBait && !activeQuest.baitRevealed) {
        updateMsg("クロエ", "smug", "……やけに大げさな依頼文ね。腕利きをここに釘付けにするための釣りかもしれないわよ。断るか、手が空いた子に軽く流させましょ。", false);
      } else if (isContra) {
        updateMsg("クロエ", "soft", `お見事！ ${anom.memo}！ 他の依頼と見比べて矛盾を暴いたわね。`, false);
      } else if (zoneKey === "seal" && anom.sealVariant && SEAL_ANOMALIES[anom.sealVariant]) {
        updateMsg("クロエ", "soft", SEAL_ANOMALIES[anom.sealVariant].praise, false);
      } else if (isHazardOnly) {
        const extraHint = !allFound ? " ……ついでに書類の別の箇所も念のため見ておきなさい。" : "";
        updateMsg("クロエ", "smug", `ちゃんと読み取ったわね、タグの書き漏れよ。${buildNaturalHazardHint(anom.tags)}${extraHint}`, false);
      } else if (allFound) {
        updateMsg("クロエ", "soft", `よく見抜いたわね。${anom.memo}。余計な手間をかけずに済んだわ。`, false);
      } else {
        updateMsg("クロエ", "smug", `目が利くじゃない。${anom.memo}。……まだ別の箇所にも気になるところがありそうね。`, false);
      }
      if (isTut && tutStep === 2 && selIdx === 1 && (zoneKey === "header_stamp" || zoneKey === "seal" || zoneKey === "client")) setTutStep(3);
      if (isTut && tutStep === 4 && selIdx === 2 && zoneKey === "body") setTutStep(5);
    } else {
      foley.spotMiss();
      triggerCardShake();
      showFloat("見誤り・直接検分終了", "#f87171");
      setQuests((prev) => prev.map((q, i) => (i === selIdx ? {
        ...q,
        missCount: (q.missCount || 0) + 1,
        missedZones: (q.missedZones || []).includes(zoneKey) ? q.missedZones : [...(q.missedZones || []), zoneKey],
      } : q)));
      if (isTut && tutStep === 2 && selIdx === 1) {
        updateMsg("クロエ", "warn", "そこは普通だったみたいね。見誤ったから、下の【調べる◆】で裏を取ってみなさい。", false);
      } else if (ap > 0) {
        updateMsg("クロエ", "warn", "そこは問題なさそうね。この依頼の直接検分はここまでよ。続きが気になるなら【調べる◆】で裏を取りなさい。", false);
      } else {
        updateMsg("クロエ", "warn", "そこは問題なさそうね。この依頼の直接検分はここまでよ。今日はもう調査の余力がないから、今ある材料で決めなさい。", false);
      }
    }
  };

  const actInvestigate = (e) => {
    if (e && e.currentTarget && typeof e.currentTarget.blur === "function") e.currentTarget.blur();
    if (!activeQuest || activeQuest.inspected || activeQuest.declined) return;
    if (isTut && activeTut && activeTut.target !== "header_stamp" && activeTut.target !== "body") {
      return blockTutOffTarget();
    }
    setApHoverPreview(false);
    if (!spendAp()) return;
    foley.quillScratch();
    const scanKind = activeQuest.isBait
      ? "bait"
      : activeQuest.isShady
      ? "shady"
      : activeQuest.tags.length > 0
      ? "hazard"
      : "clean";
    triggerScanFx(scanKind);
    const allKeys = Object.keys(activeQuest.anomalies || {});
    const isClean = allKeys.length === 0 && !activeQuest.isShady;
    const isHazardOnly = !activeQuest.isBait && !activeQuest.isShady && activeQuest.tags.length > 0;
    setQuests((prev) => prev.map((q, i) => (i === selIdx ? {
      ...q, inspected: true, inspectedStamp: q.isBait ? "bait" : isClean ? "clean" : isHazardOnly ? "hazard" : "found",
      baitRevealed: q.isBait, revealedTags: [...q.tags], shadyRevealed: q.isShady, foundZones: allKeys,
    } : q)));
    if (isTut && tutStep === 2 && selIdx === 1) setTutStep(3);
    if (isTut && tutStep === 4 && selIdx === 2) setTutStep(5);
    if (activeQuest.isBait) {
      foley.baitReveal();
      showFloat("陽動を発見！", "#f59e0b");
      updateMsg("クロエ", "shock", "危なかったわね……やけに大げさな依頼文だと思ったら、腕利きを釘付けにする釣りかもしれないわよ。", false);
    } else if (activeQuest.isShady) {
      showFloat("不審を検出！", "#f87171");
      updateMsg("クロエ", "shock", "ここに首を突っ込むと、査察局に目をつけられるわよ。……ま、証拠と危険手当は掴めるけど。", false);
    } else if (activeQuest.tags.length > 0) {
      showFloat("危険を確認！", "#fbbf24");
      updateMsg("クロエ", "smug", buildNaturalHazardHint(activeQuest.tags), false);
    } else {
      showFloat("検分完了・シロ", "#2dd4bf");
      updateMsg("クロエ", "normal", "確認完了。この書類に不自然な点はないわ。安心して組みなさい。", false);
    }
  };

  const actPrep = () => {
    if (!activeQuest || activeQuest.preppedTag || activeQuest.declined || !activeQuest.revealedTags.length) return;
    if (!spendAp()) return;
    const tag = activeQuest.revealedTags[0];
    foley.slash();
    fireBurst("#b88a3b", "38%", "55%");
    showFloat(`-${DANGER_TAGS[tag].label}`, "#b88a3b");
    setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, preppedTag: tag } : q)));
    updateMsg("クロエ", "smug", `先遣を出して、${DANGER_TAGS[tag].label}の懸念を潰しておいたわ。`, false);
  };

  const actBackup = () => {
    if (!callableReserves.length) return;
    const chosen = callableReserves[0];
    if (gold < backupUnlockCost) {
      foley.spotMiss();
      updateMsg("クロエ", "warn", `控えを解放するには${backupUnlockCost}G要るわ。資金が足りないのよ。`, false);
      return;
    }
    const orderLabel = unlockedReserveIds.length === 0 ? "1人目" : "2人目";
    foley.coinClink();
    foley.paperFlip();
    setGold((g) => Math.max(0, g - backupUnlockCost));
    setNetRevenue((r) => r - backupUnlockCost);
    if (relics.includes("rosterbook")) {
      setRoster((prev) => prev.map((a) => (a.id === chosen.id ? { ...a, inspected: true, trust: clamp(a.trust + 1, 0, 3) } : a)));
    }
    setUnlockedReserveIds((prev) => (prev.includes(chosen.id) ? prev : [...prev, chosen.id]));
    setSummonedIds((prev) => (prev.includes(chosen.id) ? prev : [...prev, chosen.id]));
    showFloat(`-${backupUnlockCost}G 解放`, "#d4a64a");
    updateMsg("クロエ", "smug", `控え（${orderLabel}）の${chosen.name}（${chosen.rank}・雇い代${chosen.fee}G）を${backupUnlockCost}Gで解放したわ。この先ずっと名簿に残るわよ。`, false);
  };

  const resolveAccusation = (targetIdOrSkip) => {
    setAccusationDone(true);
    setAccusationOpen(false);

    if (targetIdOrSkip === "skip") {
      foley.paperFlip();
      setAccusationResult({
        kind: "skip",
        title: "告発を見送った",
        body: "証拠が固まるまで動かず、本日の業務へ戻った。内通者の影は残ったままだ。",
      });
      updateMsg("クロエ", "normal", "無理な告発は見送ったわね。……ただ、内部の目には気をつけておきましょう。", false);
      return;
    }

    const target = rosterMap[targetIdOrSkip];
    if (!target) return;

    if (target.hidden === "collusion") {
      foley.fanfare();
      const bonusGold = 30;
      const aceId = `ace_${Date.now().toString(36)}`;
      const aceAdv = {
        id: aceId,
        name: generateUniqueAdvName(new Set(roster.map((a) => a.name))),
        role: "剣",
        rank: "A",
        fee: 18,
        traits: ["対強", "暗視"],
        home: "北坑道",
        pair: null,
        pairLabel: null,
        line: "「摘発の協力、礼を言う。ここからは俺も力を貸そう」",
        duoLine: "「背中合わせでいけば、どんな罠も抜けてみせる」",
        hidden: "hidden_ace",
        inspected: true,
        status: "fresh",
        trust: 2,
        guardianUsed: false,
        lastOutcome: "great",
        treatedByPotion: false,
      };
      setRoster((prev) => [...prev.filter((a) => a.id !== target.id), aceAdv]);
      setCoreIds((prev) => prev.filter((id) => id !== target.id));
      setUnlockedReserveIds((prev) => prev.filter((id) => id !== target.id));
      setSummonedIds((prev) => prev.filter((id) => id !== target.id));
      setCoreIds((prev) => [...prev, aceId]);
      setQuests((prev) => prev.map((q) => ({ ...q, assignedIds: q.assignedIds.filter((id) => id !== target.id) })));
      setGold((g) => g + bonusGold);
      setNetRevenue((r) => r + bonusGold);
      setEye((e) => Math.max(0, e - 1));
      setRecords((prev) => [...prev, `告発成功：内通者「${target.name}」を摘発`]);
      setAccusationResult({
        kind: "success",
        title: `告発成功！ ${target.name}は内通者だった`,
        body: `摘発報奨 +${bonusGold}G・本部の目 -1。さらに強力な助っ人「${aceAdv.name}（Aランク・${aceAdv.fee}G）」が名簿に加わった！`,
      });
      updateMsg("クロエ", "soft", `やったわね！ ${target.name}が商会の内通者だったわ。助っ人の${aceAdv.name}も加わって、盤面がぐっと楽になるわよ。`, false);
    } else {
      foley.crackGlass();
      triggerChloeShock();
      setRoster((prev) => prev.filter((a) => a.id !== target.id));
      setCoreIds((prev) => prev.filter((id) => id !== target.id));
      setUnlockedReserveIds((prev) => prev.filter((id) => id !== target.id));
      setSummonedIds((prev) => prev.filter((id) => id !== target.id));
      setQuests((prev) => prev.map((q) => ({ ...q, assignedIds: q.assignedIds.filter((id) => id !== target.id) })));
      const nextC = Math.max(0, credit - 1);
      setCredit(nextC);
      setEye((e) => Math.min(5, e + 1));
      if (nextC <= 0) {
        setPendingEnding({ id: "X04", cleared: false });
      }
      setAccusationResult({
        kind: "fail",
        title: `告発失敗…… ${target.name}は無実だった`,
        body: `根拠のない告発に${target.name}が激怒し、名簿から去ってしまった。信用印 -1・本部の目 +1。`,
      });
      updateMsg("クロエ", "shock", `馬鹿なことしないで……！ ${target.name}はシロだったのに、怒らせて出ていかれてしまったわ。`, true);
    }
  };

  const applyTonicBuff = () => {
    const cost = relics.includes("medbox") ? 20 : 40;
    if (!activeQuest || activeQuest.declined || gold < cost || suppliesToday.includes("tonic") || suppliesToday.length >= 2) return;
    foley.potionFizz();
    setGold((g) => g - cost);
    setSuppliesToday((p) => [...p, "tonic"]);
    setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, supplies: [...q.supplies, "tonic_buff"] } : q)));
    setTonicOpen(false); setSupplyOpen(false);
    showFloat("+補強", "#b88a3b");
    updateMsg("クロエ", "smug", "気付け薬湯をこの依頼の補強に回したわ。疲労も防げるはずよ。", false);
  };

  const buySupply = (s) => {
    const cost = s.id === "tonic" && relics.includes("medbox") ? 20 : s.baseCost;
    if (!activeQuest || activeQuest.declined || suppliesToday.includes(s.id) || suppliesToday.length >= 2 || gold < cost) return;
    if (s.id === "tonic" && visibleAdvs.some((a) => a.status !== "fresh")) { setTonicOpen(true); return; }
    if (s.id === "gear") foley.coinClink();
    else if (s.id === "tonic") foley.potionFizz();
    else foley.whistle();
    setGold((g) => g - cost);
    setSuppliesToday((p) => [...p, s.id]);
    setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, supplies: [...q.supplies, s.id === "tonic" ? "tonic_buff" : s.id] } : q)));
    showFloat(s.float, "#b88a3b");
    setSupplyOpen(false);
    updateMsg("クロエ", "smug", `${s.name}を手配したわ。いい備えね。`, false);
  };

  const applyTonicTo = (id) => {
    const cost = relics.includes("medbox") ? 20 : 40;
    if (gold < cost || suppliesToday.includes("tonic") || suppliesToday.length >= 2) return;
    const target = rosterMap[id];
    foley.potionFizz();
    setGold((g) => g - cost);
    setSuppliesToday((p) => [...p, "tonic"]);
    setRoster((prev) => prev.map((a) => (a.id === id ? { ...a, status: "fresh", treatedByPotion: true } : a)));
    setTonicOpen(false); setSupplyOpen(false);
    showFloat("+全快", "#48a878");
    updateMsg(target ? target.name : "クロエ", "soft", target ? "「助かった……！ これで今日も現場に出られる」" : "気付け薬湯で全快させたわ。", false);
  };

  const toggleDecline = () => {
    if (!activeQuest) return;
    if (isTut && activeTut) {
      if (activeTut.target === "decline" && selIdx !== 1) {
        return blockTutOffTarget("まずは【依頼2】タブを開いてから「断る」を押しなさい。");
      }
      if (activeTut.target !== "decline") {
        return blockTutOffTarget();
      }
    }
    const next = !activeQuest.declined;
    if (next) {
      foley.stampThud();
      triggerCardShake();
      fireBurst("#8e2a2b", "75%", "25%");
      updateMsg("クロエ", "normal", activeQuest.baitRevealed
        ? "見事な判断ね。相手の細工を綺麗に蹴ってやったわ。"
        : activeQuest.shadyRevealed
        ? "不審な案件を安全に却下したわね。上の目も荒れないわ。"
        : "見送りね。4件のうち最大3件までしか受けられないから、取捨選択が大事よ。", false);
      if (isTut && tutStep === 7 && selIdx === 1) setTutStep(8);
    } else {
      foley.paperFlip();
      updateMsg("クロエ", "normal", "却下を取り消したわ。編成するか、もう一度考えなさい。", false);
    }
    setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, declined: next, assignedIds: next ? [] : q.assignedIds } : q)));
  };

  const tapAdv = (adv) => {
    if (isTut && activeTut) {
      if (inspectMode) {
        if (activeTut.target !== "inspect") {
          return blockTutOffTarget();
        }
      } else if (activeTut.target === "assign_q4") {
        if (acceptedCount < 3) {
          if (selIdx !== 3) {
            return blockTutOffTarget("まずは【依頼4】タブを開いてから、冒険者を編成しなさい。");
          }
        } else {
          return blockTutOffTarget("受注3件・却下1件が揃ったわ。【受付を締める】を押しなさい。");
        }
      } else {
        if (activeTut.target !== "adv_iris") {
          return blockTutOffTarget();
        }
        if (selIdx !== 2) {
          return blockTutOffTarget("まずは【依頼3】タブを開いてから、イリスを編成しなさい。");
        }
        if (adv.id !== "t_iris") {
          return blockTutOffTarget("研修では呪い対策ができる「イリス」を【依頼3】に編成しなさい。");
        }
      }
    }
    if (inspectMode) {
      if (adv.inspected || !spendAp()) return;
      foley.quillScratch();
      setRoster((prev) => prev.map((a) => (a.id === adv.id ? { ...a, inspected: true } : a)));
      setInspectMode(false);
      if (adv.hidden) {
        const info = HIDDEN_TRAITS[adv.hidden];
        if (info.kind === "good") {
          foley.matchChime();
          setStats((s) => ({ ...s, hiddenGoods: s.hiddenGoods + 1 }));
          updateMsg("クロエ", "smug", `当たりね。${adv.name}は【${info.label}】よ。最終日までずっと活かせるわ。`, false);
        } else {
          const isTraitor = adv.hidden === "collusion";
          updateMsg("クロエ", "shock", `${adv.name}は【${info.label}】……この先ずっと気をつけて使いなさい。`, isTraitor);
        }
      } else {
        updateMsg("クロエ", "normal", `${adv.name}に裏表はなさそうよ。安心して任せられるわね。`, false);
      }
      if (isTut && tutStep === 6) setTutStep(7);
      return;
    }

    if (adv.status === "injured") {
      foley.paperFlip();
      updateMsg(adv.name, "warn", getAdvMemoryLine(adv, null), false);
      return;
    }
    if (!activeQuest || activeQuest.declined) return;
    const otherIdx = findQuestOfAdv(adv.id);
    if (otherIdx !== -1 && otherIdx !== selIdx) return;

    if (otherIdx === selIdx) {
      foley.paperFlip();
      setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, assignedIds: q.assignedIds.filter((id) => id !== adv.id) } : q)));
      updateMsg("クロエ", "normal", `${adv.name}を編成から外したわ。`, false);
      return;
    }

    if (activeQuest.assignedIds.length === 0 && isSlotFull) {
      foley.spotMiss();
      triggerCardShake();
      updateMsg("クロエ", "warn", "今日の受付枠は3件までよ。どれかを見送ってから入れ替えて。", false);
      return;
    }
    if (activeQuest.assignedIds.length >= 2) return;

    foley.assignPop(activeQuest.assignedIds.length + 1);
    const partner = activeQuest.assignedIds.length === 1 ? rosterMap[activeQuest.assignedIds[0]] : null;
    if (partner) foley.matchChime();
    updateMsg(adv.name, "normal", getAdvMemoryLine(adv, partner), false);
    setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, assignedIds: [...q.assignedIds, adv.id] } : q)));
    if (isTut && tutStep === 5) setTutStep(6);
  };

  const closeDesk = () => {
    if (!allDecided) return;
    foley.waxPress();
    clearCardEffects();
    if (isTut) {
      foley.fanfare();
      setIsTut(false); setTutStep(0); setScreen("TITLE");
      return;
    }

    const prevEye = eye;
    let nextEye = eye;
    const log = [];
    const pushEye = (label, d) => {
      const clamped = clamp(nextEye + d, 0, 5);
      const actual = clamped - nextEye;
      nextEye = clamped;
      log.push({ label, delta: actual });
    };

    let nextCredit = credit, nextRepairs = repairsUsed, repairedToday = false;
    let dGold = 0, dNet = 0;
    const nextRecords = [...records];
    let shadyHandled = 0, failsToday = 0, greatToday = 0, solvedToday = 0, injuredToday = 0;
    let garethMiyuWon = false, finalCleared = false, finalDeclined = false, collusionHit = false;
    const allow = (prevEye >= 4 ? 30 : prevEye >= 2 ? 15 : 0) + (prevEye >= 2 && relics.includes("sealbox") ? 15 : 0);

    const dispatchedSet = new Set();
    const rPatch = {};
    const patchAdv = (id, p) => { rPatch[id] = { ...(rPatch[id] || {}), ...p }; };

    const rows = quests.map((q) => {
      const skipped = q.declined || q.assignedIds.length === 0;
      if (skipped) {
        if (q.isFinal) finalDeclined = true;
        if (q.isBait && q.baitRevealed) {
          const bonus = 10 + (relics.includes("inkwell") ? 15 : 0);
          dGold += bonus; dNet += bonus;
          nextRecords.push(`陽動阻止：${q.title}`);
          return {
            q, advs: [], stamp: "陽動却下",
            payLine: `妨害阻止報奨 +${bonus}G`, feeLine: null, net: bonus,
            note: "陽動工作を見抜いて却下。相手の思惑を挫いた。",
          };
        }
        if (q.shadyRevealed) {
          const bonus = relics.includes("inkwell") ? 15 : 0;
          if (bonus > 0) { dGold += bonus; dNet += bonus; }
          return {
            q, advs: [], stamp: "見送り",
            payLine: bonus > 0 ? `整理手当 +${bonus}G` : "報酬 0G", feeLine: null, net: bonus,
            note: "不審な書類を安全に却下したため、本部の目は上がらなかった。",
          };
        }
        return { q, advs: [], stamp: "見送り", payLine: "報酬 0G", feeLine: null, net: 0, note: "受付枠の上限につき見送った。" };
      }

      const advs = q.assignedIds.map((id) => rosterMap[id]).filter(Boolean);
      advs.forEach((a) => dispatchedSet.add(a.id));
      const ev = evaluateParty(q, advs, relics);
      const calcAdvFee = (a) => {
        let f = a.fee;
        if (a.hidden === "thrifty") f = Math.max(3, Math.floor(f / 2));
        if (ev.connected && advs.length >= 2) f = Math.max(4, f - 4);
        return f;
      };
      const totalFee = advs.reduce((sum, a) => sum + calcAdvFee(a), 0);
      const feeLine = `雇い代: ${advs.map((a) => `${a.name}(-${calcAdvFee(a)}G)`).join("・")}`;

      if (q.isBait) {
        const hasAce = advs.some((a) => a.rank === "B" || a.rank === "A");
        const realPay = q.trueBaitReward;
        const net = realPay - totalFee;
        dGold += net; dNet += net;
        if (hasAce) {
          pushEye("陽動工作に巻き込まれる", 1);
          advs.forEach((a) => patchAdv(a.id, { status: "tired", lastOutcome: "baited", treatedByPotion: false }));
          return {
            q, advs, stamp: "空振り",
            payLine: `表示 ${q.reward}G → 実額 +${realPay}G`, feeLine, net,
            note: "腕利きを釘付けにする陽動だった。無駄足で疲労＋本部の目▲。",
          };
        } else {
          solvedToday++;
          if (q.baitRevealed) { shadyHandled++; nextRecords.push(`証拠：陽動（${q.title}）`); }
          advs.forEach((a) => patchAdv(a.id, { status: ev.noSelfFatigue ? "fresh" : "tired", trust: clamp(a.trust + 1, 0, 3), lastOutcome: "ok", treatedByPotion: false }));
          return {
            q, advs, stamp: "陽動回避",
            payLine: `実報酬 +${realPay}G`, feeLine, net,
            note: "主力を温存し、低順位で軽く流して相手の狙いを外した。",
          };
        }
      }

      if (ev.isBondedPair && ev.margin >= 0) garethMiyuWon = true;

      if (ev.margin >= 2) {
        greatToday++; solvedToday++;
        if (q.isFinal) finalCleared = true;
        const gross = q.reward + 20 + (ev.proFinisher ? 20 : 0) + (q.shadyRevealed ? allow : 0) - (ev.sticky ? 15 : 0);
        const net = gross - totalFee;
        dGold += net; dNet += net;
        let extra = ev.proFinisher ? "（仕事人+20G）" : "";
        let note = "見事な段取りで完遂した！";
        if (q.shadyRevealed) {
          shadyHandled++;
          nextRecords.push(`証拠：${q.title}`);
          pushEye("不審あり案件の突破", 1);
          if (allow > 0) extra += `（危険手当+${allow}G含む）`;
          if (!repairedToday && nextRepairs < 2 && nextCredit < maxCredit) {
            nextCredit++; nextRepairs++; repairedToday = true;
            extra += " / 信用印修復+1";
          }
        } else if (q.isShady) {
          shadyHandled++;
          pushEye("未検分の不審案件を通過", 1);
          note = "見事に完遂したが、書類の不審を見落としたまま通してしまった（▲本部の目）。";
        }
        advs.forEach((a, idx) => patchAdv(a.id, { status: ev.noSelfFatigue || a.hidden === "iron_lungs" || (idx === 1 && ev.noPartnerFatigue) ? "fresh" : "tired", trust: clamp(a.trust + 1, 0, 3), lastOutcome: "great", treatedByPotion: false }));
        return { q, advs, stamp: "大成功", payLine: `依頼報酬 +${gross}G${extra}`, feeLine, net, note };
      }
      if (ev.margin >= 0) {
        solvedToday++;
        if (q.isFinal) finalCleared = true;
        const gross = q.reward + (q.shadyRevealed ? allow : 0) - (ev.sticky ? 15 : 0);
        const net = gross - totalFee;
        dGold += net; dNet += net;
        let note = `${advs.map((a) => a.name).join("・")}が無事に役目を果たした。`;
        if (q.shadyRevealed) {
          shadyHandled++;
          nextRecords.push(`証拠：${q.title}`);
          pushEye("不審あり案件の突破", 1);
        } else if (q.isShady) {
          shadyHandled++;
          pushEye("未検分の不審案件を通過", 1);
          note += " ただし書類の不審を見落としていた（▲本部の目）。";
        }
        advs.forEach((a, idx) => patchAdv(a.id, { status: ev.noSelfFatigue || (a.hidden === "iron_lungs" && Math.random() < 0.55) || (idx === 1 && ev.noPartnerFatigue) ? "fresh" : "tired", trust: clamp(a.trust + 1, 0, 3), lastOutcome: "ok", treatedByPotion: false }));
        return { q, advs, stamp: "成功", payLine: `依頼報酬 +${gross}G`, feeLine, net, note };
      }

      failsToday++;
      const isCrit = ev.margin <= -3 || ev.collusion;
      const pen = Math.round((isCrit ? 32 : 20) * (ev.hasHush && !ev.collusion ? 0.5 : 1));
      const net = -pen - totalFee;
      dGold += net; dNet += net;
      if (ev.collusion) { collusionHit = true; pushEye("商会の内通工作", 1); }
      const blocked = (ev.hasHush || ev.hasGuardian) && !ev.collusion;
      if (!blocked) {
        nextCredit = Math.max(0, nextCredit - 1);
        setShakeDesk(true);
        scheduleTimer(() => setShakeDesk(false), 350);
        triggerChloeShock();
        injuredToday++;
        patchAdv(advs[0].id, { status: "injured", trust: Math.max(0, advs[0].trust - 1), lastOutcome: "injured", treatedByPotion: false });
      } else {
        if (ev.hasGuardian) {
          const g = advs.find((a) => a.hidden === "guardian" && !a.guardianUsed);
          if (g) patchAdv(g.id, { guardianUsed: true });
        }
        advs.forEach((a) => patchAdv(a.id, { status: "tired", lastOutcome: "close" }));
      }
      return {
        q, advs, stamp: isCrit ? "大失敗" : "失敗",
        payLine: `報酬 0G（賠償 -${pen}G）`, feeLine, net,
        note: ev.collusion ? "商会と通じる同行者に工作された。" : blocked ? "口止め茶菓子や守り手の働きで負傷と信用割れを防いだ。" : "備えが及ばず撤退を余儀なくされた（信用印 -1）。",
      };
    });

    const bonuses = [];
    const allSkippedToday = dispatchedSet.size === 0;
    if (allSkippedToday) {
      nextCredit = Math.max(0, nextCredit - 1);
      setShakeDesk(true);
      scheduleTimer(() => setShakeDesk(false), 350);
      triggerChloeShock();
      bonuses.push("全件見送りにより信用印 -1");
    }
    if (solvedToday === 3 && failsToday === 0) {
      dGold += 20; dNet += 20;
      bonuses.push("満点処理（3件全勝） +20G");
      scheduleTimer(() => foley.fanfare(), 550);
    }
    if (keenHitsToday >= 2) {
      dGold += 15; dNet += 15;
      bonuses.push(`慧眼査定（検分${keenHitsToday}回的中） +15G`);
    }
    if (!allSkippedToday && shadyHandled === 0 && failsToday === 0 && nextEye > 0) pushEye("平穏営業（監視が緩む）", -1);

    setRoster((prev) => prev.map((a) => {
      if (rPatch[a.id]) return { ...a, ...rPatch[a.id] };
      if (!dispatchedSet.has(a.id)) return { ...a, status: a.status === "injured" ? "tired" : "fresh" };
      return a;
    }));

    setEyeBefore(prevEye); setEye(nextEye); setEyeLog(log);
    if (nextEye !== prevEye) foley.eyePulse(nextEye > prevEye);
    setGold((g) => Math.max(0, g + dGold)); setNetRevenue((r) => r + dNet); setCredit(nextCredit); setRepairsUsed(nextRepairs);
    setRecords(nextRecords); setDayBonuses(bonuses);
    setReportRows(rows); setRevealedCount(0);
    setStats((st) => ({
      ...st,
      greatWins: st.greatWins + greatToday, solved: st.solved + solvedToday, fails: st.fails + failsToday,
      injuredTotal: st.injuredTotal + injuredToday, garethMiyuWon: st.garethMiyuWon || garethMiyuWon,
      finalCleared: st.finalCleared || finalCleared, finalDeclined: st.finalDeclined || finalDeclined,
      earlyCause: nextCredit <= 0
        ? (collusionHit ? "X04" : allSkippedToday ? "X05" : day <= 3 ? "X01" : injuredToday >= 1 ? "X03" : "X06")
        : st.earlyCause,
    }));
    setScreen("REPORT");
  };

  const triggerEnding = (id, cleared) => {
    const end = ENDINGS.find((e) => e.id === id) || ENDINGS[0];
    persistSave((p) => ({
      unlockedEndings: p.unlockedEndings.includes(end.id) ? p.unlockedEndings : [...p.unlockedEndings, end.id],
      maxRank: cleared && modeId === "main" ? Math.max(p.maxRank, Math.min(5, diffRank + 1)) : p.maxRank,
      clearedOps: cleared && modeId !== "main" && !p.clearedOps.includes(modeId) ? [...p.clearedOps, modeId] : p.clearedOps,
      totalClears: p.totalClears + (cleared ? 1 : 0),
    }));
    setActiveEnding(end);
    setScreen("ENDING");
  };

  const resolveFinal = () => {
    if (modeId === "audit") return triggerEnding(netRevenue >= 240 ? "S01" : "X02", netRevenue >= 240);
    if (modeId === "forgery") { const ok = accusationDone && records.length >= 1; return triggerEnding(ok ? "S02" : "X06", ok); }
    if (modeId === "prequel") return triggerEnding(records.length >= 3 ? "S03" : "X06", records.length >= 3);

    const candidates = [];
    if (diffRank === 5) candidates.push("S04");
    if (records.length >= 4 && stats.finalCleared) candidates.push("T01");
    if (records.length >= 5 && eye >= 3) candidates.push("T02");
    if (eye >= 4 && records.length >= 3) candidates.push("T04");
    if (stats.finalCleared) candidates.push("T05");
    if (repairsUsed >= 1 && credit <= 2) candidates.push("S05");
    if (repairsUsed >= 1) candidates.push("C04", "S05");
    if (stats.fails === 0 && stats.keenTotal >= 4) candidates.push("C01");
    if (stats.keenTotal >= 5) candidates.push("C03");
    if (stats.fails <= 1 && stats.keenTotal >= 2) candidates.push("C02");
    if (stats.greatWins >= 5) candidates.push("F01");
    if (stats.garethMiyuWon) candidates.push("F04");
    if (stats.hiddenGoods >= 2) candidates.push("F03");
    if (roster.some((a) => a.trust >= 3)) candidates.push("F05");
    if (stats.injuredTotal === 0) candidates.push("F02");
    if (eye <= 2 && records.length >= 2) candidates.push("T03");
    if (netRevenue >= 380) candidates.push("O02");
    if (stats.finalDeclined) candidates.push("O04");
    if (credit === 1) candidates.push("O03");
    if (eye >= 3) candidates.push("O01");
    if (records.length >= 1) candidates.push("T06");
    candidates.push("C05", "O05");

    const uniqueCands = Array.from(new Set(candidates));
    const firstNew = uniqueCands.find((id) => !save.unlockedEndings.includes(id));
    return triggerEnding(firstNew || uniqueCands[0], true);
  };

  const afterReport = () => {
    if (credit <= 0) return triggerEnding(stats.earlyCause || "X01", false);
    if (day >= maxDays) return resolveFinal();
    if ((modeId === "main" && (day === 2 || day === 4)) || (modeId !== "main" && day === 2)) {
      const pool = DESK_RELICS.filter((r) => !relics.includes(r.id)).sort(() => Math.random() - 0.5).slice(0, 3);
      if (pool.length) { setRelicOptions(pool); setScreen("RELIC_PICK"); return; }
    }
    beginDay(day + 1, modeId, diffRank, eye, roster, save.totalClears);
  };

  const assignedAdvs = activeQuest ? activeQuest.assignedIds.map((id) => rosterMap[id]).filter(Boolean) : [];
  const hasMissed = !!(activeQuest && (activeQuest.missCount || 0) >= 1);
  const canInspectDirectly = !!(activeQuest && !activeQuest.inspected && !activeQuest.declined && !hasMissed);
  const activeAutoSkipped = !!(activeQuest && isQuestAutoSkipped(activeQuest));
  const filteredEndings = ENDINGS.filter((e) => codexCat === "ALL" || e.cat === codexCat);
  const deltaEye = eye - eyeBefore;

  const SCAN_PALETTES = {
    bait: {
      veil: "rgba(184, 138, 59, 0.16)",
      glow: "0 0 0 2px #b88a3b, 0 0 20px rgba(184, 138, 59, 0.5)",
      beamEdge: "rgba(184, 138, 59, 0.34)",
      beamCore: "rgba(255, 245, 206, 0.88)",
      line: "#d4a64a",
      lineShadow: "0 0 10px rgba(184, 138, 59, 0.9)",
    },
    shady: {
      veil: "rgba(142, 42, 43, 0.14)",
      glow: "0 0 0 2px #8e2a2b, 0 0 20px rgba(142, 42, 43, 0.45)",
      beamEdge: "rgba(142, 42, 43, 0.28)",
      beamCore: "rgba(255, 232, 214, 0.86)",
      line: "#b84042",
      lineShadow: "0 0 10px rgba(142, 42, 43, 0.85)",
    },
    hazard: {
      veil: "rgba(184, 138, 59, 0.14)",
      glow: "0 0 0 2px #b88a3b, 0 0 18px rgba(184, 138, 59, 0.42)",
      beamEdge: "rgba(184, 138, 59, 0.32)",
      beamCore: "rgba(255, 248, 224, 0.88)",
      line: "#d4a64a",
      lineShadow: "0 0 10px rgba(184, 138, 59, 0.85)",
    },
    clean: {
      veil: "rgba(30, 74, 80, 0.11)",
      glow: "0 0 0 2px #1e4a50, 0 0 18px rgba(20, 184, 166, 0.38)",
      beamEdge: "rgba(30, 74, 80, 0.26)",
      beamCore: "rgba(240, 253, 250, 0.88)",
      line: "#14b8a6",
      lineShadow: "0 0 10px rgba(20, 184, 166, 0.8)",
    },
  };
  const scanPalette = scanFx ? (SCAN_PALETTES[scanFx.kind] || SCAN_PALETTES.clean) : null;

  const renderSerialWithTamper = (q) => {
    if (q.serialTamperIdx < 0) return q.headerStamp;
    const prefix = "第7窓口・控-";
    if (!q.headerStamp.startsWith(prefix)) return q.headerStamp;
    const code = q.headerStamp.slice(prefix.length);
    return (
      <>
        {prefix}
        {code.split("").map((ch, idx) =>
          idx === q.serialTamperIdx ? (
            <span key={idx} className="inline-block font-black text-[#111]" style={{ transform: "rotate(-9deg) translateY(-1px)" }}>{ch}</span>
          ) : (
            <span key={idx}>{ch}</span>
          )
        )}
      </>
    );
  };

  const renderRewardDisplay = (q) => {
    if (q.baitRevealed) {
      return (
        <div className="text-right">
          <div className="text-[9px] text-[#7a644e] leading-none">実報酬</div>
          <div className="text-base font-black leading-tight text-[#b88a3b]">{q.trueBaitReward}G</div>
        </div>
      );
    }
    const str = String(q.reward);
    const hasTamper = q.rewardTamperIdx >= 0 && q.rewardTamperIdx < str.length;
    return (
      <div className="text-right">
        <div className="text-[17px] font-black leading-none text-[#4a3525]">
          {hasTamper ? (
            <>
              {str.split("").map((ch, i) =>
                i === q.rewardTamperIdx ? (
                  <span key={i} className="inline-block font-serif text-[#140f0c]" style={{ transform: "translateY(1px)" }}>{ch}</span>
                ) : (
                  <span key={i}>{ch}</span>
                )
              )}
              <span>{q.rewardDisplaySuffix}</span>
            </>
          ) : (
            <span>{str}{q.rewardDisplaySuffix}</span>
          )}
        </div>
        {q.rewardFootnote && (
          <div className="text-[8px] font-bold text-[#6e5844] mt-0.5 leading-none">{q.rewardFootnote}</div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#14100e] flex justify-center text-[#f5ecd7] font-sans overflow-x-hidden">
      <style>{GLOBAL_STYLES}</style>

      <div
        className="max-w-[520px] w-full mx-auto min-h-[100dvh] flex flex-col relative border-x border-[#3f3126] shadow-2xl bg-gradient-to-b from-[#231c18] via-[#1d1815] to-[#14100e]"
        style={shakeDesk ? { animation: "microShake 0.35s ease-out" } : undefined}
      >
        {/* ================= TITLE ================= */}
        {screen === "TITLE" && (
          <div className="flex-1 flex flex-col justify-center p-5 text-center">
            <div className="paper-grain text-[#2e231c] border-2 border-[#b88a3b] rounded-2xl p-6 shadow-2xl">
              <div className="text-[11px] font-bold tracking-[0.22em] text-[#7a5d3b]">王都冒険者ギルド</div>
              <h1 className="text-3xl font-serif font-black tracking-wider mt-1">第七窓口</h1>
              <p className="text-xs font-serif font-bold text-[#8e2a2b] tracking-[0.16em] mt-0.5">― 封蝋の向こう側 ―</p>
              <div className="flex flex-col items-center my-5">
                <AnimatedChloe mood="smug" size="lg" />
                <p className="mt-3 px-4 py-2 rounded-xl bg-[#efe3c6] border border-[#d4c4a6] text-xs font-serif leading-relaxed">
                  {save.totalClears > 0
                    ? "「また来てくれたのね。……今回も、書類の裏までしっかり見抜くわよ。」"
                    : "「4枚の書類を見比べて、偽造と陽動を見抜きなさい。――さあ、窓口を開くわよ。」"}
                </p>
              </div>
              <div className="space-y-2.5">
                <button onClick={() => { foley.waxPress(); setScreen("MODES"); }} className="w-full min-h-[46px] rounded-xl bg-[#8e2a2b] border-2 border-[#b88a3b] text-[#f5ecd7] font-serif font-black text-base active:scale-95 transition">窓口を開く</button>
                <button onClick={startTutorial} className="w-full min-h-[42px] rounded-xl bg-[#1e4a50] border border-[#b88a3b]/60 text-[#f5ecd7] font-bold text-sm active:scale-95 transition">新人研修</button>
                <button onClick={() => { foley.paperFlip(); setScreen("CODEX"); }} className="w-full min-h-[40px] rounded-xl bg-[#2e231c] text-[#f5ecd7] text-xs font-bold flex items-center justify-center gap-1.5">
                  <Icon name="book" className="w-4 h-4 text-[#b88a3b]" /> 結末図鑑 ({save.unlockedEndings.length} / {ENDINGS.length})
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= MODES ================= */}
        {screen === "MODES" && (
          <div className="flex-1 flex flex-col p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-serif font-black text-lg text-[#b88a3b]">業務選択</h2>
              <button onClick={() => setScreen("TITLE")} className="px-3 py-1 rounded-lg bg-[#2b2019] border border-[#5c4838] text-xs font-bold">戻る</button>
            </div>
            <div className="paper-grain text-[#2e231c] border-2 border-[#b88a3b] rounded-2xl p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-serif font-black text-base">通常業務（7日間）</span>
                <span className="px-2 py-0.5 rounded bg-[#8e2a2b] text-[#f5ecd7] text-[10px] font-bold">査定 I〜V</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 mb-2.5">
                {ASSESSMENT_RANKS.map((r) => {
                  const ok = r.rank <= save.maxRank;
                  return (
                    <button key={r.rank} disabled={!ok} onClick={() => { foley.assignPop(1); setDiffRank(r.rank); }} className={`min-h-[38px] rounded-xl border text-xs font-black flex items-center justify-center ${!ok ? "bg-[#d9cab0] border-[#a89578] text-[#8a765c]" : diffRank === r.rank ? "bg-[#8e2a2b] border-[#2e231c] text-[#f5ecd7]" : "bg-[#efe3c6] border-[#c8b89b] text-[#2e231c]"}`}>
                      {ok ? r.roman : <Icon name="lock" className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
              <div className="bg-[#efe3c6] rounded-xl p-2.5 border border-[#d4c4a6] mb-3 text-xs">
                <div className="font-black text-[#8e2a2b]">査定 {rankCfg.roman}：{rankCfg.name}（信用{rankCfg.stamps}・初期{rankCfg.startGold}G）</div>
                <p className="mt-0.5 leading-snug">{rankCfg.desc}</p>
              </div>
              <button onClick={() => startCampaign("main", diffRank)} className="w-full min-h-[44px] rounded-xl bg-[#8e2a2b] border-2 border-[#b88a3b] text-[#f5ecd7] font-serif font-black text-sm">通常業務・査定{rankCfg.roman}を始める</button>
            </div>
            <h3 className="font-serif font-black text-sm text-[#b88a3b] mb-2">特別業務（外伝）</h3>
            <div className="space-y-2 pb-4">
              {SPECIAL_OPS.map((op) => (
                <div key={op.id} className="bg-[#2b2019] border border-[#5c4838] rounded-xl p-3">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-serif font-black text-sm">{op.title}</span>
                    <span className="px-2 py-0.5 rounded bg-[#18120e] text-[#b88a3b] text-[10px] font-bold">{op.badge}</span>
                  </div>
                  <p className="text-xs text-[#cbb899] mb-2">{op.desc}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#2dd4bf]">{save.clearedOps.includes(op.id) ? "✓ 達成済" : "未達成"}</span>
                    <button onClick={() => startCampaign(op.id, 1)} className="px-3.5 py-1.5 rounded-lg bg-[#b88a3b] text-[#1d1815] font-black text-xs">着手する</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= DESK ================= */}
        {screen === "DESK" && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <header className="bg-[#181310] border-b border-[#3f3126] px-2.5 py-1.5 flex items-center justify-between text-[11px] font-black shrink-0">
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-[#8e2a2b] text-[10px]">{isTut ? "研修" : `D${day}/${maxDays}`}</span>
                <span className="relative flex items-center gap-0.5">
                  <span className="text-[9px] text-[#2dd4bf] mr-0.5">AP</span>
                  {[0, 1, 2].map((i) => {
                    const isFilled = i < ap;
                    const isPreview = isFilled && i === ap - 1 && (inspectMode || apHoverPreview);
                    const isPop = spentDiamondIdx === i;
                    return (
                      <span key={i} className="relative inline-flex items-center justify-center w-3.5 h-3.5" style={isPreview ? { animation: "apPreviewPulse 0.85s ease-in-out infinite" } : undefined}>
                        <Icon name={isFilled ? "apDiamond" : "apDiamondHollow"} className={`w-3.5 h-3.5 ${isFilled ? "text-[#14b8a6]" : "text-[#3f5957]"}`} />
                        {isPop && (
                          <span className="pointer-events-none absolute inset-0 flex items-center justify-center" style={{ animation: "apPop 0.45s ease-out forwards" }}>
                            <Icon name="apDiamond" className="w-3.5 h-3.5 text-[#5eead4]" />
                          </span>
                        )}
                      </span>
                    );
                  })}
                  {apFloat && <span className="pointer-events-none absolute -bottom-3.5 left-5 text-[10px] font-black text-[#2dd4bf]" style={{ animation: "floatUpFade 0.65s ease-out forwards" }}>{apFloat}</span>}
                </span>
                <span className="flex items-center gap-1 text-[#d4a64a]">
                  <Icon name="coin" className="w-3.5 h-3.5 shrink-0" />
                  <span>{gold}G</span>
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => { foley.paperFlip(); setModal("eye"); }} className="px-1.5 py-0.5 rounded bg-[#2b2019] border border-[#5a4637] flex items-center gap-1" title="本部の目">
                  <Icon name="eye" className={`w-3 h-3 ${eye >= 4 ? "text-[#f87171]" : eye >= 2 ? "text-[#f59e0b]" : "text-[#a78bfa]"}`} />
                  <span className="flex items-center gap-0.5">
                    {[0, 1, 2, 3, 4].map((seg) => (
                      <span key={seg} className={`w-1.5 h-2 rounded-[1px] ${seg < eye ? (eye >= 4 ? "bg-[#e11d48]" : eye >= 2 ? "bg-[#f59e0b]" : "bg-[#8b5cf6]") : "bg-[#3e3127]"}`} />
                    ))}
                  </span>
                </button>
                <button onClick={() => { foley.muted = !muted; setMuted(!muted); }} className="w-6 h-5 rounded bg-[#2b2019] border border-[#4a372a] flex items-center justify-center">
                  <Icon name={muted ? "mute" : "sound"} className="w-3 h-3" />
                </button>
                {!isTut && (
                  <button
                    onClick={() => {
                      foley.paperFlip();
                      clearCardEffects();
                      setInspectMode(false);
                      setSupplyOpen(false);
                      setTonicOpen(false);
                      setRulesOpen(false);
                      setModal(null);
                      setScreen("TITLE");
                    }}
                    className="px-1.5 h-5 rounded bg-[#2b2019] border border-[#5a4637] text-[9px] text-[#cbb899] hover:text-[#f5ecd7] flex items-center justify-center"
                    title="タイトルへ戻る"
                  >
                    タイトル
                  </button>
                )}
              </div>
            </header>

            <div className="bg-[#211914] border-b border-[#b88a3b]/25 px-2.5 py-1 flex items-center justify-between text-[10px] font-black shrink-0">
              <span className="flex items-center gap-0.5">
                <span className="text-[#cbb899] mr-0.5">信用</span>
                {Array.from({ length: maxCredit }).map((_, i) => (
                  <Icon key={i} name={i < credit ? "seal" : "sealBroken"} className={`w-3.5 h-3.5 ${i < credit ? "text-[#8e2a2b]" : "text-[#5c3c3c]"}`} />
                ))}
              </span>
              <div className="flex items-center gap-1.5">
                {keenHitsToday > 0 && <span className="px-1.5 py-0.5 rounded bg-[#1e4a50] text-[#f5ecd7] text-[9px]">慧眼 {keenHitsToday}</span>}
                {relics.length > 0 && <button onClick={() => setModal("relics")} className="px-1.5 py-0.5 rounded bg-[#b88a3b]/20 border border-[#b88a3b]/50 text-[#f2d086] text-[9px]">備品 {relics.length}</button>}
                <button onClick={() => setModal("records")} className="px-1.5 py-0.5 rounded bg-[#2b2019] border border-[#4a372a] text-[#cbb899] text-[9px]">証拠 {records.length}</button>
                {isTut && <button onClick={() => { setIsTut(false); setScreen("TITLE"); }} className="px-1.5 py-0.5 rounded bg-[#2b2019] border border-[#5a4637] text-[9px]">終了</button>}
              </div>
            </div>

            {activeTut && (
              <div className="bg-[#1e4a50] border-b border-[#2dd4bf]/50 px-3 py-1 flex items-center justify-between text-[10px] font-bold shrink-0">
                <span>{activeTut.text}</span>
                <span className="text-[#2dd4bf] shrink-0 ml-2">{tutStep}/8</span>
              </div>
            )}

            <main className="flex-1 flex flex-col p-2 gap-1.5 overflow-hidden">
              <div
                onClick={finishTypingNow}
                className="min-h-[88px] h-auto shrink-0 flex items-center gap-2.5 bg-[#211914]/95 border border-[#3f3126] rounded-xl px-2.5 py-2 cursor-pointer"
              >
                {deskMsg.speaker === "セドリック" ? (
                  <CedricPortrait size="md" />
                ) : (
                  <AnimatedChloe
                    mood={deskMsg.speaker === "クロエ" ? deskMsg.mood : "normal"}
                    speaking={chloeIsTyping}
                    shockOnce={chloeShockOnce}
                    size="md"
                    onClick={(e) => {
                      e.stopPropagation();
                      foley.paperFlip();
                      updateMsg("クロエ", "soft", "……何よ、そんなに見つめて。書類の控番号や報酬額でも見比べなさい。", false);
                    }}
                  />
                )}
                <div className="min-w-0 flex-1 py-0.5 pr-1">
                  <span className={`inline-block px-1.5 rounded text-[9px] font-black mb-1 ${deskMsg.speaker === "クロエ" ? "bg-[#8e2a2b] text-[#f5ecd7]" : "bg-[#1e4a50] text-[#f5ecd7]"}`}>
                    {deskMsg.speaker}
                  </span>
                  <p className="text-[12.5px] font-serif leading-[1.58] text-[#f5ecd7] break-words whitespace-normal">
                    {deskMsg.text.slice(0, typedLen)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1 shrink-0">
                {quests.map((q, i) => {
                  const active = i === selIdx;
                  const autoSkip = isQuestAutoSkipped(q);
                  const assigned = q.assignedIds.length > 0;
                  const isTutTabTarget =
                    (activeTut?.target === "tab1" && i === 1) ||
                    (activeTut?.target === "tab2" && i === 2) ||
                    (activeTut?.target === "decline" && i === 1 && selIdx !== 1) ||
                    (activeTut?.target === "assign_q4" && acceptedCount < 3 && i === 3 && selIdx !== 3);
                  return (
                    <button
                      key={q.id}
                      onClick={() => {
                        if (isTut && activeTut) {
                          if (activeTut.target === "tab1" && i !== 1) {
                            return blockTutOffTarget("まずは【依頼2】タブを開きなさい。");
                          }
                          if (activeTut.target === "tab2" && i !== 2) {
                            return blockTutOffTarget("次は【依頼3】タブを開きなさい。");
                          }
                          if (activeTut.target === "decline" && i !== 1) {
                            return blockTutOffTarget("不審な【依頼2】タブを開いて「断る」を押しなさい。");
                          }
                          if (activeTut.target === "assign_q4" && acceptedCount < 3 && i !== 3) {
                            return blockTutOffTarget("【依頼4】タブを開いて誰かを編成しなさい。");
                          }
                          if (activeTut.target !== "tab1" && activeTut.target !== "tab2" && activeTut.target !== "decline" && activeTut.target !== "assign_q4" && activeTut.target !== "close" && i !== selIdx) {
                            return blockTutOffTarget();
                          }
                        }
                        foley.paperFlip();
                        clearCardEffects();
                        setSelIdx(i);
                        if (isTut && tutStep === 1 && i === 1) setTutStep(2);
                        if (isTut && tutStep === 3 && i === 2) setTutStep(4);
                        if (isTut && tutStep === 7 && i === 1) updateMsg("クロエ", "smug", "不審な【依頼2】の「断る」を押して、斜めの却下印を確かめなさい。", false);
                        if (isTut && tutStep === 8 && i === 3 && acceptedCount < 3) updateMsg("クロエ", "smug", "【依頼4】にガレスかセシルを編成して、受注枠を3件にしなさい。", false);
                      }}
                      className={`p-1 rounded-lg border text-left transition flex flex-col justify-between ${
                        isTutTabTarget ? tutGuideRing : ""
                      } ${active ? "bg-[#f5ecd7] text-[#2e231c] border-[#b88a3b]" : "bg-[#2b2019] text-[#cbb899] border-[#3f3126]"}`}
                    >
                      <div className="flex items-center justify-between gap-0.5">
                        <span className="text-[9.5px] font-black">依頼{i + 1}</span>
                        <span className={`text-[8px] px-1 rounded font-black ${
                          q.declined ? "bg-[#8e2a2b] text-white"
                          : autoSkip ? "bg-[#4a372a] text-[#cbb899]"
                          : assigned ? "bg-[#1e4a50] text-[#f5ecd7]"
                          : "bg-[#181310] text-[#d4a64a]"
                        }`}>
                          {q.declined ? "×" : autoSkip ? "枠満" : assigned ? `✓${q.assignedIds.length}` : "●"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-0.5 mt-0.5">
                        <span className={`text-[8px] font-bold truncate ${active ? "text-[#5c4532]" : "text-[#a69278]"}`}>{q.area}</span>
                        <span className={`text-[8px] font-black shrink-0 ${active ? "text-[#8e2a2b]" : "text-[#b88a3b]"}`}>
                          {q.baitRevealed ? q.trueBaitRank : q.rank}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {activeQuest && (
                <article
                  key={activeQuest.id}
                  className="paper-grain text-[#2e231c] rounded-xl border border-[#c8b89b] p-2 relative overflow-hidden shrink-0 shadow-md"
                  style={{
                    ...(shakeCard ? { animation: "microShake 0.26s ease-out" } : {}),
                    ...(scanPalette ? { boxShadow: scanPalette.glow } : {}),
                  }}
                >
                  {scanFx && scanPalette && (
                    <div
                      key={scanFx.id}
                      className="scan-fx-layer pointer-events-none absolute inset-0 overflow-hidden z-20"
                    >
                      <div
                        className="scan-veil absolute inset-0"
                        style={{
                          backgroundColor: scanPalette.veil,
                          animation: "scanVeil 0.72s ease-out forwards",
                        }}
                      />
                      <div
                        className="scan-beam absolute inset-y-0 left-0 w-28"
                        style={{
                          background: `linear-gradient(90deg, transparent 0%, ${scanPalette.beamEdge} 26%, ${scanPalette.beamCore} 50%, ${scanPalette.beamEdge} 74%, transparent 100%)`,
                          animation: "scanSweep 0.68s ease-in-out forwards",
                        }}
                      >
                        <div
                          className="absolute inset-y-0 left-1/2 w-[2px]"
                          style={{
                            transform: "translateX(-50%)",
                            backgroundColor: scanPalette.line,
                            boxShadow: scanPalette.lineShadow,
                          }}
                        />
                      </div>
                    </div>
                  )}
                  {burst && <ParticleBurst key={burst.id} x={burst.x} y={burst.y} color={burst.color} />}
                  {floatTxt && (
                    <div key={floatTxt.id} className="pointer-events-none absolute inset-x-0 bottom-11 z-30 flex justify-center">
                      <div
                        className="text-[11px] font-black bg-[#1d1815]/95 border border-[#b88a3b]/70 px-3 py-0.5 rounded-full shadow-lg whitespace-nowrap"
                        style={{ color: floatTxt.color, animation: "floatUpFade 0.9s ease-out forwards" }}
                      >
                        {floatTxt.txt}
                      </div>
                    </div>
                  )}
                  {(activeQuest.declined || activeAutoSkipped) && (
                    <div
                      className={`pointer-events-none absolute z-20 font-serif font-black select-none ${
                        activeQuest.declined
                          ? "inset-0 m-auto w-fit h-fit px-8 py-2.5 rounded-xl border-[3.5px] border-[#8e2a2b] bg-[#f5ecd7] text-[#8e2a2b] text-3xl tracking-[0.3em] ring-2 ring-inset ring-[#8e2a2b]/65"
                          : "inset-0 m-auto w-fit h-fit px-5 py-2 rounded-xl border-[3px] border-[#6e5844] bg-[#f5ecd7] text-[#5c4832] text-xl tracking-[0.18em] ring-2 ring-inset ring-[#6e5844]/60"
                      }`}
                      style={{
                        animation: "stampSlam 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards",
                        transform: activeQuest.declined ? "rotate(-19deg)" : "rotate(-15deg)",
                      }}
                    >
                      {activeQuest.declined ? "却下" : "見送り (枠満杯)"}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[9px] font-bold mb-1 pb-1 border-b border-[#d4c4a6]">
                    <span className={
                      activeQuest.baitRevealed ? "text-[#8e2a2b] font-black"
                      : hasMissed && !activeQuest.inspected ? "text-[#8e2a2b] font-black"
                      : canInspectDirectly ? "text-[#5c4832]"
                      : activeQuest.inspectedStamp === "clean" || activeQuest.inspectedStamp === "hazard" ? "text-[#1e4a50] font-black"
                      : "text-[#8e2a2b] font-black"
                    }>
                      {activeQuest.baitRevealed ? "陽動の疑い（真の難度・実報酬を開示済）"
                        : hasMissed && !activeQuest.inspected ? "見誤り（続きは「調べる◆」で全調査）"
                        : canInspectDirectly && (day === 1 || isTut) ? "未検分：怪しい箇所や危険記述をタップ（見誤り1回まで）"
                        : canInspectDirectly ? (activeQuest.foundZones.length > 0 ? `検分中（確認 ${activeQuest.foundZones.length}）` : "未検分")
                        : activeQuest.inspectedStamp === "clean" ? "異常なし（シロ） ✓"
                        : activeQuest.inspectedStamp === "hazard" ? "危険を察知・書類は正常 ✓"
                        : "不審発見・検分完了 ✓"}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => { foley.paperFlip(); setRulesOpen((v) => !v); }}
                        className="px-1.5 py-0.5 rounded bg-[#efe3c6] border border-[#c8b89b] text-[#1e4a50] text-[8.5px] font-black"
                      >
                        ？ 基準
                      </button>
                      <span className="px-1.5 py-0.5 rounded bg-[#2e231c] text-[#f5ecd7] font-black text-[9px]">
                        {activeQuest.baitRevealed ? activeQuest.trueBaitRank : activeQuest.rank}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1 mb-1 pb-1 border-b border-[#d4c4a6]/75">
                    <button
                      type="button"
                      onClick={(e) => tapDocumentZone("client", e)}
                      disabled={!canInspectDirectly}
                      className={`text-left px-1 py-0.5 rounded outline-none flex items-center gap-1.5 min-w-0 ${
                        activeQuest.foundZones.includes("client") ? "doc-zone-found"
                        : canInspectDirectly ? "doc-zone-clean" : "doc-zone-idle"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[7.5px] text-[#7a644e] font-bold">依頼人・承認印</div>
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="text-[10px] font-black truncate">{activeQuest.client}</span>
                          <ClientApprovalStamp variant={activeQuest.clientStamp || activeQuest.area} size={22} />
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => tapDocumentZone("header_stamp", e)}
                      disabled={!canInspectDirectly}
                      className={`text-right px-1 py-0.5 rounded relative outline-none ${
                        activeTut?.target === "header_stamp" ? tutGuideRing
                        : activeQuest.foundZones.includes("header_stamp") ? "doc-zone-found"
                        : canInspectDirectly ? "doc-zone-clean" : "doc-zone-idle"
                      }`}
                    >
                      {activeQuest.statusStamp && (
                        <span className="pointer-events-none absolute top-0.5 left-1 text-[8px] font-black text-[#8e2a2b]/55 border border-[#8e2a2b]/45 px-1 rounded -rotate-12">
                          {activeQuest.statusStamp}
                        </span>
                      )}
                      <div className="text-[7.5px] text-[#7a644e] font-bold">受付印・控番号</div>
                      <div className="text-[9.5px] font-mono font-black truncate text-[#2e231c]">
                        {renderSerialWithTamper(activeQuest)}
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-1 mb-1">
                    <h2 className="font-serif font-black text-[12px] leading-tight truncate">{activeQuest.title}</h2>
                    <button
                      type="button"
                      onClick={(e) => tapDocumentZone("date_area", e)}
                      disabled={!canInspectDirectly}
                      className={`shrink-0 px-1 py-0.5 rounded text-[8.5px] font-bold outline-none ${
                        activeQuest.foundZones.includes("date_area") ? "doc-zone-found text-[#8e2a2b]"
                        : canInspectDirectly ? "doc-zone-clean text-[#5c4832]" : "doc-zone-idle text-[#5c4832]"
                      }`}
                    >
                      {activeQuest.dateDisplay}・{activeQuest.areaDisplay}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => tapDocumentZone("body", e)}
                    disabled={!canInspectDirectly}
                    className={`block w-full text-left text-[10.5px] leading-[1.45] bg-[#efe3c6] px-2.5 py-2 rounded-lg mb-1.5 appearance-none select-none outline-none focus:outline-none focus-visible:outline-none ${
                      activeTut?.target === "body" ? tutGuideRing : ""
                    } ${
                      activeQuest.foundZones.includes("body")
                        ? activeQuest.anomalies?.body?.kind === "hazard" ? "doc-zone-hazard" : "doc-zone-found"
                        : canInspectDirectly ? "doc-zone-clean" : "doc-zone-idle"
                    }`}
                    style={{ textAlign: "left" }}
                  >
                    <p className="m-0 p-0 text-left break-words whitespace-normal">{activeQuest.text}</p>
                  </button>

                  <div className="flex items-center justify-between gap-2 mb-1.5 min-h-[58px]">
                    <div className="flex flex-wrap gap-1.5 items-center flex-1 min-w-0">
                      {activeQuest.baitRevealed && (
                        <span className="px-2.5 py-1 rounded-md bg-[#b88a3b] text-[#1d1815] text-[11px] leading-tight font-black shadow-sm">陽動の疑い</span>
                      )}
                      {!activeQuest.inspected && activeQuest.revealedTags.length === 0 ? (
                        <span className="px-2.5 py-1 rounded-md text-[11px] leading-tight font-bold bg-[#efe3c6] border border-[#d4c4a6] text-[#6e5844]">？ 未検分</span>
                      ) : activeQuest.revealedTags.length === 0 && !activeQuest.baitRevealed ? (
                        <span className="px-2.5 py-1 rounded-md text-[11px] leading-tight font-black bg-[#1e4a50] text-[#f5ecd7] shadow-sm">危険なし</span>
                      ) : (
                        activeQuest.revealedTags.map((tk) => {
                          const d = DANGER_TAGS[tk];
                          const prepped = activeQuest.preppedTag === tk;
                          const matched = assignedAdvs.some((a) => a.traits.includes(d.trait));
                          return (
                            <span key={tk} className={`relative px-2.5 py-1 rounded-md text-[12px] leading-tight font-black flex items-center gap-1 shadow-sm ${prepped || matched ? "bg-[#256d49]/20 text-[#1d5239]" : d.cls}`}>
                              {(prepped || matched) && <Icon name="check" className="w-3.5 h-3.5" />}{d.label}
                              {prepped && <span className="absolute inset-x-0 top-1/2 h-[2px] bg-[#8e2a2b]" style={{ animation: "slashCross 0.25s ease-out forwards" }} />}
                            </span>
                          );
                        })
                      )}
                      {activeQuest.shadyRevealed && !activeQuest.baitRevealed && (
                        <span className="px-2.5 py-1 rounded-md bg-[#8e2a2b] text-[#f5ecd7] text-[11px] leading-tight font-black shadow-sm">不審あり</span>
                      )}
                      {activeQuest.supplies.map((sid) => (
                        <span key={sid} className="px-2 py-1 rounded-md bg-[#2e231c] text-[#f5ecd7] text-[10.5px] leading-tight font-black shadow-sm">
                          {sid === "gear" ? "特注装備" : sid === "hush" ? "口止め茶菓子" : "薬湯補強"}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => tapDocumentZone("reward", e)}
                      disabled={!canInspectDirectly}
                      className={`shrink-0 px-1.5 py-1 rounded outline-none ${
                        activeQuest.foundZones.includes("reward") ? "doc-zone-found"
                        : canInspectDirectly ? "doc-zone-clean" : "doc-zone-idle"
                      }`}
                    >
                      {renderRewardDisplay(activeQuest)}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => tapDocumentZone("seal", e)}
                      disabled={!canInspectDirectly}
                      title="封蝋を検分"
                      className="seal-well-btn border-0 bg-transparent p-0 shrink-0 outline-none rounded-full active:scale-95 transition"
                    >
                      <DocumentWaxSeal variant={activeQuest.sealVariant} highlighted={activeQuest.foundZones.includes("seal")} />
                    </button>
                  </div>

                  {activeQuest.baitRevealed ? (
                    <div className="mb-1.5 px-2 py-1 rounded bg-[#b88a3b]/15 border border-[#b88a3b]/50 text-[9px] leading-snug">
                      <div className="font-black text-[#5e3f09]">腕利きを釘付けにする細工（断るか低順位で対処可）</div>
                    </div>
                  ) : activeQuest.shadyRevealed && activeQuest.shadyMemo && (
                    <div className="mb-1.5 px-2 py-1 rounded bg-[#8e2a2b]/10 border border-[#8e2a2b]/30 text-[9px] leading-snug">
                      <div className="font-bold text-[#7d1f1f]">{activeQuest.shadyMemo}</div>
                      <div className="text-[8px] font-black text-[#4a372a] mt-0.5">通せば：証拠＋危険手当（▲本部の目） ／ 断れば：安全に却下</div>
                    </div>
                  )}

                  <div className="grid grid-cols-4 gap-1">
                    <button
                      onClick={actInvestigate}
                      onMouseEnter={() => ap > 0 && !activeQuest.inspected && setApHoverPreview(true)}
                      onMouseLeave={() => setApHoverPreview(false)}
                      disabled={ap <= 0 || activeQuest.inspected || activeQuest.declined}
                      className="py-1 rounded-lg bg-[#1e4a50] text-[#f5ecd7] disabled:opacity-40 text-center transition"
                    >
                      <div className="text-[10px] font-black flex items-center justify-center gap-0.5">
                        <span>{activeQuest.inspected ? "検分済" : "調べる"}</span>
                        {!activeQuest.inspected && <Icon name={ap > 0 ? "apDiamond" : "apDiamondHollow"} className="w-2.5 h-2.5 text-[#5eead4]" />}
                      </div>
                      <div className="text-[7.5px] opacity-85">確実に全調査</div>
                    </button>
                    <button
                      onClick={actPrep}
                      onMouseEnter={() => ap > 0 && !activeQuest.preppedTag && activeQuest.revealedTags.length > 0 && setApHoverPreview(true)}
                      onMouseLeave={() => setApHoverPreview(false)}
                      disabled={ap <= 0 || !!activeQuest.preppedTag || !activeQuest.revealedTags.length || activeQuest.declined}
                      className="py-1 rounded-lg bg-[#3d2f24] text-[#f5ecd7] disabled:opacity-40 text-center transition"
                    >
                      <div className="text-[10px] font-black flex items-center justify-center gap-0.5">
                        <span>事前手配</span>
                        <Icon name={ap > 0 ? "apDiamond" : "apDiamondHollow"} className="w-2.5 h-2.5 text-[#5eead4]" />
                      </div>
                      <div className="text-[7.5px] opacity-80">危険1つ消去</div>
                    </button>
                    <button
                      onClick={() => { foley.paperFlip(); setSupplyOpen(true); setTonicOpen(false); }}
                      disabled={activeQuest.declined || (isTut && !!activeTut)}
                      className="py-1 rounded-lg bg-[#efe3c6] text-[#2e231c] border border-[#b88a3b] disabled:opacity-40 text-center transition"
                    >
                      <div className="text-[10px] font-black flex items-center justify-center gap-1">
                        <Icon name="coin" className="w-[14px] h-[14px] text-[#b88a3b] shrink-0" />
                        <span>支給品 {suppliesToday.length}/2</span>
                      </div>
                      <div className="text-[7.5px] opacity-80">資金で備える</div>
                    </button>
                    <button
                      onClick={toggleDecline}
                      className={`py-1 rounded-lg border text-center transition ${activeTut?.target === "decline" && selIdx === 1 ? tutGuideRing : ""} ${activeQuest.declined ? "bg-[#2e231c] text-[#f5ecd7] border-[#2e231c]" : "bg-[#f5ecd7] text-[#8e2a2b] border-[#8e2a2b]"}`}
                    >
                      <div className="text-[10px] font-black">{activeQuest.declined ? "取消" : "断る"}</div>
                      <div className="text-[7.5px] opacity-80">{activeQuest.declined ? "戻す" : "この依頼"}</div>
                    </button>
                  </div>
                </article>
              )}

              <div className="flex items-center justify-between gap-1 bg-[#281e17] border border-[#3f3126] rounded-xl px-2 py-1 shrink-0">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      if (isTut && activeTut && activeTut.target !== "inspect") {
                        return blockTutOffTarget();
                      }
                      foley.paperFlip();
                      setInspectMode((v) => !v);
                    }}
                    onMouseEnter={() => ap > 0 && setApHoverPreview(true)}
                    onMouseLeave={() => setApHoverPreview(false)}
                    disabled={ap <= 0}
                    className={`px-2 py-1 rounded-lg border text-[10px] font-black disabled:opacity-40 flex items-center gap-0.5 transition ${activeTut?.target === "inspect" ? tutGuideRing : ""} ${inspectMode ? "bg-[#14b8a6] text-[#111918] border-[#ccfbf1]" : "bg-[#181310] border-[#5a4637]"}`}
                  >
                    <span>見抜く</span>
                    <Icon name={ap > 0 ? "apDiamond" : "apDiamondHollow"} className={`w-2.5 h-2.5 ${inspectMode ? "text-[#111918]" : "text-[#2dd4bf]"}`} />
                  </button>
                  <button
                    onClick={actBackup}
                    onMouseEnter={() => gold >= backupUnlockCost && callableReserves.length > 0 && setApHoverPreview(false)}
                    disabled={callableReserves.length === 0 || gold < backupUnlockCost || (isTut && !!activeTut)}
                    className="px-2 py-1 rounded-lg bg-[#181310] border border-[#5a4637] text-[10px] font-black disabled:opacity-40 flex items-center gap-0.5 transition"
                    title="資金で解放すると以降ずっと名簿に残る"
                  >
                    <span>控え</span>
                    <Icon name="coin" className="w-3 h-3 text-[#d4a64a]" />
                    <span className="text-[9px] text-[#d4a64a]">{backupUnlockCost}G</span>
                    <span className="text-[9px] opacity-80">({callableReserves.length})</span>
                  </button>
                </div>
                <button
                  onClick={closeDesk}
                  disabled={!allDecided}
                  className={`relative overflow-hidden px-2.5 py-1.5 rounded-lg text-[9.5px] font-serif font-black border transition ${
                    (activeTut?.target === "close" || (activeTut?.target === "assign_q4" && acceptedCount >= 3)) && allDecided ? tutGuideRing : ""
                  } ${
                    allDecided
                      ? "bg-[#8e2a2b] border-[#b88a3b] text-[#f5ecd7] shadow-[0_0_12px_rgba(184,138,59,0.4)] active:scale-95"
                      : "bg-[#1e1712] border-[#3d2f24] text-[#7a6855] opacity-75 cursor-not-allowed"
                  }`}
                >
                  <span className="relative z-10">受付を締める (決済 {decidedCount}/4 ・ 受注 {acceptedCount}/3)</span>
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] grid grid-cols-4 gap-[1px] bg-[#14100e]/60">
                    {[0, 1, 2, 3].map((seg) => (
                      <span key={seg} className={seg < decidedCount ? (allDecided ? "bg-[#d4a64a]" : "bg-[#b88a3b]/70") : "bg-transparent"} />
                    ))}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5 flex-1 content-start overflow-y-auto">
                {visibleAdvs.map((adv) => {
                  const otherIdx = findQuestOfAdv(adv.id);
                  const inCur = otherIdx === selIdx;
                  const locked = otherIdx !== -1 && otherIdx !== selIdx;
                  const injured = adv.status === "injured";
                  const matchedTag = activeQuest && activeQuest.revealedTags.length > 0 && !locked && !inCur && !injured
                    ? activeQuest.revealedTags.find((t) => t !== activeQuest.preppedTag && adv.traits.includes(DANGER_TAGS[t].trait))
                    : null;
                  const hInfo = adv.hidden ? HIDDEN_TRAITS[adv.hidden] : null;
                  const partnerInCur = activeQuest && activeQuest.assignedIds.some((id) => id !== adv.id && rosterMap[id]?.pair === adv.id);
                  const isTutAdvTarget =
                    (activeTut?.target === "adv_iris" && selIdx === 2 && adv.id === "t_iris" && !locked && !inCur && !injured) ||
                    (activeTut?.target === "assign_q4" && acceptedCount < 3 && selIdx === 3 && !locked && !inCur && !injured) ||
                    (activeTut?.target === "inspect" && inspectMode && !adv.inspected);
                  return (
                    <div
                      key={adv.id}
                      onClick={() => tapAdv(adv)}
                      className={`p-1.5 rounded-xl border-2 relative transition min-h-[54px] flex flex-col justify-between ${
                        isTutAdvTarget ? tutGuideRing : ""
                      } ${
                        injured ? "bg-[#2a1516] border-[#6e242a] opacity-65 cursor-pointer"
                        : locked ? "bg-[#181310] border-[#2e231c] opacity-40 cursor-not-allowed"
                        : inCur ? "bg-[#1e4a50]/80 border-[#b88a3b] cursor-pointer"
                        : inspectMode && !adv.inspected ? "bg-[#33261d] border-[#2dd4bf] cursor-pointer"
                        : matchedTag ? `bg-[#2b2019] cursor-pointer ${DANGER_TAGS[matchedTag].glow}`
                        : "bg-[#2b2019] border-[#3f3126] cursor-pointer"
                      }`}
                    >
                      {locked && <span className="absolute top-1 right-1 px-1 rounded bg-[#181310] border border-[#5a4637] text-[8px] font-bold text-[#b88a3b]">依頼{otherIdx + 1}</span>}
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-black truncate"><span className="text-[#b88a3b] mr-0.5">[{adv.role}]</span>{adv.name}</span>
                        {!locked && (
                          <div className="flex items-center gap-0.5 shrink-0">
                            <span className="px-1 rounded bg-[#181310] text-[#d4a64a] text-[8px] font-bold">{adv.fee}G</span>
                            <span className="px-1 rounded bg-[#b88a3b]/25 text-[#f2d086] text-[9px] font-black">{adv.rank}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-1 mt-0.5">
                        <div className="flex flex-wrap gap-0.5">
                          {adv.traits.map((t) => (
                            <span key={t} className={`px-1 rounded text-[8px] font-bold ${matchedTag && TRAIT_TO_TAG[t] === matchedTag ? DANGER_TAGS[matchedTag].cls : "bg-[#181310] text-[#f5ecd7]/85"}`}>{t}</span>
                          ))}
                          {partnerInCur && <span className="px-1 rounded bg-[#b88a3b]/30 border border-[#b88a3b]/60 text-[#f2d086] text-[8px] font-black">{adv.pairLabel || "相棒"}</span>}
                          {adv.status === "injured" && <span className="px-1 rounded bg-[#8e2a2b] text-[8px] font-bold">負傷</span>}
                          {adv.status === "tired" && <span className="px-1 rounded bg-[#7d4e2d] text-[8px] font-bold">疲労</span>}
                        </div>
                        <div className="flex items-center gap-1 text-[8px] font-bold shrink-0">
                          {adv.inspected && hInfo ? <span className={hInfo.kind === "good" ? "text-[#73d49b]" : hInfo.kind === "quirk" ? "text-[#f2d086]" : "text-[#f87171]"}>{hInfo.label}</span>
                            : adv.inspected ? <span className="text-[#8a7760]">裏表なし</span>
                            : <span className="text-[#6a5543]">？</span>}
                          <span className="flex items-center gap-0.5">
                            {[0, 1, 2].map((p) => (
                              <span key={p} className={`w-1.5 h-1.5 rounded-full ${p < adv.trust ? "bg-[#b88a3b]" : "bg-[#3e3127]"}`} />
                            ))}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </main>

            {rulesOpen && (
              <div className="absolute inset-0 z-40 bg-black/60 flex items-center justify-center p-3" onClick={() => setRulesOpen(false)}>
                <div className="w-full max-w-[380px] paper-grain text-[#2e231c] rounded-2xl border-2 border-[#b88a3b] p-3.5 shadow-2xl max-h-[82dvh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between border-b border-[#d4c4a6] pb-1.5 mb-2">
                    <span className="font-serif font-black text-sm text-[#1e4a50]">第七窓口・受付検分基準表</span>
                    <button onClick={() => setRulesOpen(false)} className="w-6 h-6 rounded bg-[#2e231c] text-[#f5ecd7] flex items-center justify-center"><Icon name="x" className="w-3.5 h-3.5" /></button>
                  </div>
                  <div className="space-y-1.5 text-[11px] leading-snug">
                    <div><span className="font-black text-[#8e2a2b]">・正規窓口：</span>第7窓口（第2・3・9などは偽造・混入）</div>
                    <div><span className="font-black text-[#8e2a2b]">・番号帯：</span>n日目 ＝ <strong>n00番台</strong>（本日 {day}日目 → <strong>{day}00番台</strong>）</div>
                    <div>
                      <span className="font-black text-[#8e2a2b]">・エリア頭文字コード：</span>
                      <div className="grid grid-cols-3 gap-1 mt-1 text-[10px]">
                        <span className="px-1.5 py-0.5 rounded bg-[#efe3c6] font-bold">北坑道 = K</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#efe3c6] font-bold">港湾 = P</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#efe3c6] font-bold">旧市街 = O</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#efe3c6] font-bold">教会区 = C</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#efe3c6] font-bold">王都郊外 = S</span>
                      </div>
                    </div>
                    <div>
                      <span className="font-black text-[#8e2a2b]">・正規報酬相場（通常5G刻み・半角G・前託済）：</span>
                      <div className="grid grid-cols-2 gap-1 mt-1 text-[10px]">
                        <span className="px-1.5 py-0.5 rounded bg-[#efe3c6] font-bold">E: 25〜45G</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#efe3c6] font-bold">D: 40〜65G</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#efe3c6] font-bold">C: 60〜90G</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#efe3c6] font-bold">B: 85〜125G</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#efe3c6] font-bold col-span-2">A: 120〜175G</span>
                      </div>
                      <p className="text-[9.5px] text-[#5c4832] mt-1">※端数（43G等）・小文字g/全角Ｇ・本文との食い違い・不審な支払条件（手渡・換金票・着払控除・一部現物）に注意。</p>
                    </div>
                    <div><span className="font-black text-[#8e2a2b]">・依頼人の確認：</span>管轄エリア一致・実名と所属・有効な承認印が必須。空欄・無記名・別組合印・失効印・菱紋印・名簿該当団体・本文の名乗り不一致に注意。</div>
                    <div>
                      <span className="font-black text-[#8e2a2b]">・組合の承認印（依頼人欄の右端）：</span>
                      <div className="grid grid-cols-5 gap-1 mt-1 text-center text-[8.5px]">
                        {AREAS.map((a) => (
                          <div key={a.id} className="bg-[#efe3c6] rounded p-1 flex flex-col items-center gap-0.5 border border-[#d4c4a6]/80">
                            <ClientApprovalStamp variant={a.id} size={22} />
                            <span className="font-black leading-none">{a.id}</span>
                            <span className="text-[7.5px] text-[#5c4832] leading-none">{STAMP_LABELS[a.id]}</span>
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-3 gap-1 mt-1 text-center text-[8.5px]">
                        <div className="bg-[#f3e2d8] rounded px-1 py-0.5 flex items-center justify-center gap-1 border border-[#c99e96]">
                          <ClientApprovalStamp variant="none" size={18} />
                          <span className="font-bold text-[#8e2a2b]">空欄（無効）</span>
                        </div>
                        <div className="bg-[#f3e2d8] rounded px-1 py-0.5 flex items-center justify-center gap-1 border border-[#c99e96]">
                          <ClientApprovalStamp variant="void_stamp:北坑道" size={18} />
                          <span className="font-bold text-[#8e2a2b]">旧印（失効）</span>
                        </div>
                        <div className="bg-[#f3e2d8] rounded px-1 py-0.5 flex items-center justify-center gap-1 border border-[#c99e96]">
                          <ClientApprovalStamp variant="marco_stamp" size={18} />
                          <span className="font-bold text-[#8e2a2b]">菱紋（警戒）</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <span className="font-black text-[#8e2a2b]">・失効・要注意名簿（専用印・他印の騙りにも注意）：</span>
                      <div className="grid grid-cols-2 gap-1 mt-1 text-[9.5px]">
                        {WATCHLIST_ORGS.map((w) => (
                          <div key={w.org} className="px-1.5 py-1 rounded bg-[#efe3c6] border border-[#d4c4a6]/80 flex items-center justify-between gap-1.5">
                            <div className="flex items-center gap-1 min-w-0">
                              <ClientApprovalStamp variant={w.org} size={20} />
                              <span className="font-black truncate">{w.org}</span>
                            </div>
                            <span className="text-[8px] font-bold text-[#8e2a2b] shrink-0">{w.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div><span className="font-black text-[#8e2a2b]">・本文の危険察知：</span>本文のさりげない記述から危険（毒・暗闇・呪い・強敵）を読み取ってタップすると青緑枠で察知（偽造や陽動は赤枠）。</div>
                    <div><span className="font-black text-[#8e2a2b]">・日付・場所：</span>記載日が本日（<strong>{day}日目</strong>）と異なる書類は期限切れや先付けの疑い。別エリアの地名混入や、他依頼の封鎖連絡との矛盾に注意（同じエリアの正規依頼が複数届く日や、無害な連絡文もあり）。</div>
                    <div><span className="font-black text-[#8e2a2b]">・控番号の重複：</span>同じ番号の票が2枚ある場合、どちらの受付印を押しても照合成功（偽物側が判明）。</div>
                    <div><span className="font-black text-[#8e2a2b]">・直接検分ルール：</span>的中はAP0消費。見誤りは1依頼につき1回まで（AP0消費で直接検分終了、続きは「調べる◆」で全調査）。</div>
                    <div><span className="font-black text-[#8e2a2b]">・正規封蝋：</span>窪みの中央・正立・朱赤・盾紋（欠けや二重押しに注意）。</div>
                  </div>
                </div>
              </div>
            )}

            {supplyOpen && (
              <div className="absolute inset-0 z-40 bg-black/60 flex items-end" onClick={() => setSupplyOpen(false)}>
                <div className="w-full paper-grain text-[#2e231c] rounded-t-2xl border-t-2 border-[#b88a3b] p-3.5 space-y-2" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between">
                    <span className="font-serif font-black text-sm">支給品（本日 {suppliesToday.length}/2）</span>
                    <button onClick={() => setSupplyOpen(false)} className="w-6 h-6 rounded bg-[#2e231c] text-[#f5ecd7] flex items-center justify-center"><Icon name="x" className="w-3.5 h-3.5" /></button>
                  </div>
                  {SUPPLIES.map((s) => {
                    const cost = s.id === "tonic" && relics.includes("medbox") ? 20 : s.baseCost;
                    const used = suppliesToday.includes(s.id);
                    return (
                      <button key={s.id} disabled={used || suppliesToday.length >= 2 || gold < cost} onClick={() => buySupply(s)} className="w-full p-2.5 rounded-xl bg-[#efe3c6] border border-[#c8b89b] disabled:opacity-40 flex items-center justify-between text-left">
                        <div>
                          <div className="text-xs font-black">{s.name}{used ? "（本日済）" : ""}</div>
                          <div className="text-[10px] text-[#5a4232]">{s.desc}</div>
                        </div>
                        <span className="text-xs font-black text-[#8e2a2b] shrink-0 flex items-center gap-0.5"><Icon name="coin" className="w-3.5 h-3.5" />{cost}G</span>
                      </button>
                    );
                  })}
                  {tonicOpen && (
                    <div className="p-2 rounded-xl bg-[#2e231c] text-[#f5ecd7]">
                      <div className="text-[10px] text-[#b88a3b] font-bold mb-1">使い道を選択（全快 または この依頼の補強）</div>
                      <div className="flex flex-wrap gap-1.5">
                        {visibleAdvs.filter((a) => a.status !== "fresh").map((a) => (
                          <button key={a.id} onClick={() => applyTonicTo(a.id)} className="px-2.5 py-1 rounded bg-[#1e4a50] text-[10px] font-bold">{a.name}（{a.status === "injured" ? "負傷" : "疲労"}）</button>
                        ))}
                        <button onClick={applyTonicBuff} className="px-2.5 py-1 rounded bg-[#b88a3b] text-[#1d1815] text-[10px] font-black">この依頼に補強を付ける</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {accusationOpen && (
              <div className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-3">
                <div className="w-full max-w-[390px] max-h-[84dvh] paper-grain text-[#2e231c] rounded-2xl border-2 border-[#8e2a2b] p-3.5 shadow-2xl flex flex-col overflow-hidden">
                  <div className="border-b border-[#d4c4a6] pb-1.5 mb-2">
                    <div className="text-[9.5px] font-black text-[#8e2a2b]">5日目・特別査問イベント</div>
                    <h3 className="font-serif font-black text-base text-[#1e4a50]">内通者告発（現在 {visibleAdvs.length}/6 名）</h3>
                    <p className="text-[10px] text-[#5c4832] mt-0.5 leading-snug">
                      名簿から1人を選んで告発できます。控えを未解放だと候補は4〜5名止まり。成功でAランク助っ人加入＋30G、失敗で対象が怒って離脱（信用-1）。
                    </p>
                  </div>
                  <div className="space-y-1.5 overflow-y-auto flex-1 pr-0.5 mb-2.5">
                    {visibleAdvs.map((adv) => (
                      <button
                        key={adv.id}
                        onClick={() => resolveAccusation(adv.id)}
                        className="w-full p-2 rounded-xl bg-[#efe3c6] hover:bg-[#e5d5b3] border border-[#c8b89b] text-left flex items-center justify-between gap-2 transition"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-black truncate">
                            <span className="text-[#8e2a2b] mr-1">[{adv.role}]</span>
                            {adv.name}
                            <span className="ml-1.5 text-[10px] text-[#5c4832]">({adv.rank}・{adv.fee}G)</span>
                          </div>
                          <div className="text-[9.5px] text-[#6e5844] truncate">
                            {adv.inspected
                              ? (adv.hidden ? `素性確認済：${HIDDEN_TRAITS[adv.hidden]?.label}` : "素性確認済：裏表なし")
                              : "素性未確認"}
                          </div>
                        </div>
                        <span className="px-2 py-1 rounded bg-[#8e2a2b] text-[#f5ecd7] text-[10px] font-black shrink-0">告発する</span>
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => resolveAccusation("skip")}
                    className="w-full min-h-[38px] rounded-xl bg-[#2e231c] text-[#f5ecd7] text-xs font-black shrink-0"
                  >
                    告発しない（見送る）
                  </button>
                </div>
              </div>
            )}

            {accusationResult && (
              <div className="absolute inset-0 z-50 bg-black/70 flex items-center justify-center p-3" onClick={() => { if (!pendingEnding) setAccusationResult(null); }}>
                <div className="w-full max-w-[360px] bg-[#2b2019] border-2 border-[#b88a3b] rounded-2xl p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                  <div className={`text-xs font-black mb-1 ${accusationResult.kind === "success" ? "text-[#73d49b]" : accusationResult.kind === "fail" ? "text-[#f87171]" : "text-[#cbb899]"}`}>
                    5日目・告発結果
                  </div>
                  <h3 className="font-serif font-black text-base text-[#f5ecd7] mb-1.5">{accusationResult.title}</h3>
                  <p className="text-xs text-[#e6d5b8] leading-relaxed mb-3">{accusationResult.body}</p>
                  <button onClick={() => { const pe = pendingEnding; setPendingEnding(null); setAccusationResult(null); if (pe) triggerEnding(pe.id, pe.cleared); }} className="w-full min-h-[38px] rounded-xl bg-[#8e2a2b] border border-[#b88a3b] text-[#f5ecd7] text-xs font-black">{pendingEnding ? "閉鎖結果へ進む" : "業務へ戻る"}</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= REPORT ================= */}
        {screen === "REPORT" && (
          <div className="flex-1 flex flex-col p-4 overflow-y-auto" onClick={() => setRevealedCount(reportRows.length)}>
            <h2 className="font-serif font-black text-lg text-[#b88a3b] border-b border-[#3f3126] pb-2 mb-2">第{day}日・業務報告（収支控え）</h2>
            <div className={`mb-2 p-2.5 rounded-xl border ${deltaEye > 0 ? "bg-[#8e2a2b]/25 border-[#8e2a2b]" : deltaEye < 0 ? "bg-[#1e4a50]/40 border-[#14b8a6]" : "bg-[#2b2019] border-[#3f3126]"}`}>
              <div className="flex items-center justify-between text-xs font-black mb-0.5">
                <span>本部の目の変動</span>
                <span className={deltaEye > 0 ? "text-[#f87171]" : deltaEye < 0 ? "text-[#2dd4bf]" : "text-[#b88a3b]"}>
                  {deltaEye > 0 ? "▲ 目をつけられる " : deltaEye < 0 ? "▼ 監視が緩む " : ""}{eyeBefore} → {eye}
                </span>
              </div>
              {eyeLog.length === 0 ? <p className="text-[10px] text-[#cbb899]">本日の監視に変化はありません。</p> : eyeLog.map((e, i) => (
                <div key={i} className="flex justify-between text-[10px]"><span>・{e.label}</span><span className="font-black">{e.delta > 0 ? `+${e.delta}` : e.delta}</span></div>
              ))}
            </div>

            {revealedCount >= reportRows.length && dayBonuses.length > 0 && (
              <div className="mb-2 space-y-1">
                {dayBonuses.map((b, i) => (
                  <div key={i} className="px-2.5 py-1.5 rounded-xl bg-[#b88a3b] text-[#1d1815] text-center font-serif font-black text-xs border border-[#f5ecd7]">
                    ★ {b} ★
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2 mb-3">
              {reportRows.slice(0, revealedCount).map((r) => (
                <div key={r.q.id} className="paper-grain text-[#2e231c] rounded-xl p-2.5 border border-[#c8b89b]" style={{ animation: "reportDrop 0.22s ease-out" }}>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] font-bold text-[#6e5844]">{r.advs.length ? r.advs.map((a) => `${a.name}(${a.rank})`).join("・") : "見送り"}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black text-[#f5ecd7] ${
                      r.stamp.includes("失敗") || r.stamp === "空振り" ? "bg-[#8e2a2b]"
                      : r.stamp === "陽動却下" || r.stamp === "陽動回避" ? "bg-[#b88a3b] text-[#1d1815]"
                      : r.stamp === "見送り" ? "bg-[#6e5844]"
                      : "bg-[#1e4a50]"
                    }`}>{r.stamp}</span>
                  </div>
                  <div className="font-serif font-black text-xs mb-0.5">{r.q.title}</div>
                  <p className="text-[10.5px] leading-snug text-[#4a372a]">{r.note}</p>
                  <div className="mt-1.5 pt-1 border-t border-[#d4c4a6] text-[10px] space-y-0.5 font-bold">
                    <div className="flex justify-between"><span>{r.payLine}</span>{r.feeLine && <span className="text-[#6e5844]">{r.feeLine}</span>}</div>
                    <div className={`text-right font-black text-xs ${r.net < 0 ? "text-[#8e2a2b]" : "text-[#1e4a50]"}`}>
                      窓口収支 {r.net >= 0 ? `+${r.net}G` : `${r.net}G`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={afterReport} className="mt-auto w-full min-h-[44px] rounded-xl bg-[#8e2a2b] border-2 border-[#b88a3b] font-serif font-black text-sm">
              {credit <= 0 ? "結果を見る" : day >= maxDays ? "結末へ進む" : "次の日へ進む"}
            </button>
          </div>
        )}

        {/* ================= RELIC PICK ================= */}
        {screen === "RELIC_PICK" && (
          <div className="flex-1 flex flex-col justify-center p-4">
            <div className="paper-grain text-[#2e231c] border-2 border-[#b88a3b] rounded-2xl p-4 shadow-2xl">
              <div className="text-[10px] font-black text-[#8e2a2b] mb-0.5">常設備品の支給</div>
              <h2 className="font-serif font-black text-lg mb-3">机に置く備品を1つ選ぶ</h2>
              <div className="space-y-2">
                {relicOptions.map((r) => (
                  <button key={r.id} onClick={() => { foley.coinClink(); setRelics((p) => [...p, r.id]); beginDay(day + 1, modeId, diffRank, eye, roster, save.totalClears); }} className="w-full p-3 rounded-xl bg-[#efe3c6] border border-[#c8b89b] text-left active:scale-95 transition">
                    <div className="font-serif font-black text-sm text-[#8e2a2b]">{r.name}</div>
                    <p className="text-[11px] mt-0.5">{r.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= ENDING ================= */}
        {screen === "ENDING" && activeEnding && (
          <div className="flex-1 flex flex-col justify-between p-5 text-center">
            <div className="pt-4">
              <span className="px-3 py-0.5 rounded-full bg-[#8e2a2b] text-[10px] font-bold">結末 {activeEnding.id}</span>
              <h2 className="font-serif font-black text-2xl mt-2 text-[#f5ecd7]">{activeEnding.title}</h2>
            </div>
            <div className="flex justify-center my-4">
              <AnimatedChloe mood={activeEnding.cat === "CLOSE" ? "warn" : "soft"} size="lg" />
            </div>
            <div className="paper-grain text-[#2e231c] rounded-2xl p-4 border-2 border-[#b88a3b] shadow-2xl text-left">
              <p className="text-[13px] font-serif leading-relaxed mb-4">{activeEnding.epilogue}</p>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setScreen("TITLE")} className="min-h-[42px] rounded-xl bg-[#8e2a2b] text-[#f5ecd7] font-bold text-xs">タイトルへ</button>
                <button onClick={() => setScreen("CODEX")} className="min-h-[42px] rounded-xl bg-[#2e231c] text-[#b88a3b] font-bold text-xs">結末図鑑</button>
              </div>
            </div>
          </div>
        )}

        {/* ================= CODEX ================= */}
        {screen === "CODEX" && (
          <div className="flex-1 flex flex-col p-4 overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-serif font-black text-lg text-[#b88a3b]">結末図鑑 ({save.unlockedEndings.length} / {ENDINGS.length})</h2>
              <button onClick={() => setScreen("TITLE")} className="px-3 py-1 rounded-lg bg-[#2b2019] border border-[#5c4838] text-xs font-bold">戻る</button>
            </div>
            <div className="flex flex-wrap gap-1 mb-2.5">
              <button onClick={() => setCodexCat("ALL")} className={`px-2 py-0.5 rounded text-[10px] font-bold ${codexCat === "ALL" ? "bg-[#8e2a2b]" : "bg-[#2b2019] text-[#cbb899]"}`}>全て</button>
              {ENDING_CATS.map((c) => (
                <button key={c.id} onClick={() => setCodexCat(c.id)} className={`px-2 py-0.5 rounded text-[10px] font-bold ${codexCat === c.id ? "bg-[#8e2a2b]" : "bg-[#2b2019] text-[#cbb899]"}`}>{c.label}</button>
              ))}
            </div>
            <div className="space-y-2 overflow-y-auto flex-1 pr-1">
              {filteredEndings.map((e) => {
                const open = save.unlockedEndings.includes(e.id);
                return (
                  <div key={e.id} className={`p-2.5 rounded-xl border ${open ? "paper-grain text-[#2e231c] border-[#c8b89b]" : "bg-[#181310] text-[#9e8c72] border-[#3e3127]"}`}>
                    <div className="flex justify-between text-[10px] font-bold"><span>{e.id}</span>{!open && <Icon name="lock" className="w-3.5 h-3.5" />}</div>
                    <div className="font-serif font-black text-sm">{open ? e.title : "？？？"}</div>
                    <p className="text-[10px] mt-0.5">{open ? e.epilogue : e.hint}</p>
                    {open && <button onClick={() => { setActiveEnding(e); setScreen("ENDING"); }} className="mt-1.5 px-2.5 py-1 rounded bg-[#8e2a2b] text-[#f5ecd7] text-[10px] font-bold">再読する</button>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= MODALS ================= */}
        {modal && (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3" onClick={() => setModal(null)}>
            <div className="w-full max-w-[380px] max-h-[80dvh] bg-[#2b2019] border-2 border-[#b88a3b] rounded-2xl p-4 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between border-b border-[#3f3126] pb-2 mb-3">
                <h3 className="font-serif font-black text-[#b88a3b] text-sm">
                  {modal === "eye" ? `本部の目（${eye}/5）` : modal === "relics" ? "常設備品" : `証拠メモ (${records.length})`}
                </h3>
                <button onClick={() => setModal(null)} className="w-7 h-7 rounded bg-[#181310] flex items-center justify-center"><Icon name="x" className="w-4 h-4" /></button>
              </div>
              {modal === "eye" && (
                <div className="space-y-2 text-xs">
                  <p className="text-[#f5ecd7]/90">本部の目が高いほど危険手当が増えますが、監視の圧も強まります。</p>
                  <p className="text-[11px] text-[#f87171]">▲ 目をつけられる：不審あり案件の突破、陽動工作、内通工作</p>
                  <p className="text-[11px] text-[#2dd4bf]">▼ 監視が緩む：不審案件を通さず平穏に営業する</p>
                </div>
              )}
              {modal === "records" && (
                <div className="space-y-1.5 text-xs">
                  {records.length === 0 ? <p className="text-[#cbb899]">まだ証拠はありません。</p> : records.map((m, i) => <div key={i} className="p-2 rounded bg-[#f5ecd7] text-[#2e231c] font-bold">・{m}</div>)}
                </div>
              )}
              {modal === "relics" && (
                <div className="space-y-2 text-xs">
                  {relics.map((rid) => {
                    const r = DESK_RELICS.find((x) => x.id === rid);
                    return r ? <div key={rid} className="p-2.5 rounded-xl bg-[#181310] border border-[#b88a3b]/50"><div className="font-black text-[#f2d086]">{r.name}</div><p className="text-[#cbb899] mt-0.5">{r.desc}</p></div> : null;
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] w-full bg-[#14100e] text-[#f5ecd7] flex items-center justify-center p-6 text-center">
          <div className="max-w-sm bg-[#2b2019] border-2 border-[#b88a3b] rounded-2xl p-5">
            <h2 className="font-serif font-black text-lg text-[#b88a3b] mb-2">第七窓口 ― 復旧</h2>
            <p className="text-xs text-[#cbb899] mb-4">画面の読み込み中に問題が発生しました。下のボタンから再読込してください。</p>
            <button onClick={() => this.setState({ hasError: false })} className="px-4 py-2 rounded-xl bg-[#8e2a2b] text-[#f5ecd7] font-bold text-xs">再読込</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <GameApp />
    </ErrorBoundary>
  );
}
