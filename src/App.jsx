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
const GLOBAL_STYLES = button:focus, button:focus-visible, button:active { outline: none !important; } button::before, button::after { content: none !important; } @keyframes chloeIdleBreath { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -1.5px, 0); } } @keyframes chloeShockOnce { 0%, 100% { transform: translate3d(0, 0, 0); } 28% { transform: translate3d(-3px, 0, 0); } 68% { transform: translate3d(3px, 0, 0); } } @keyframes microShake { 0%, 100% { transform: translate3d(0, 0, 0); } 25% { transform: translate3d(-4px, 2px, 0); } 50% { transform: translate3d(4px, -2px, 0); } 75% { transform: translate3d(-2px, 1px, 0); } } @keyframes stampSlam { 0% { transform: translate3d(0, -18px, 0) scale(2.6) rotate(-28deg); opacity: 0; } 62% { transform: translate3d(0, 2px, 0) scale(0.92) rotate(-17deg); opacity: 1; } 100% { transform: translate3d(0, 0, 0) scale(1) rotate(-19deg); opacity: 1; } } @keyframes scanSweep { 0% { transform: translate3d(-120%, 0, 0) skewX(-18deg); opacity: 0; } 15% { opacity: 1; } 82% { opacity: 1; } 100% { transform: translate3d(420%, 0, 0) skewX(-18deg); opacity: 0; } } @keyframes scanVeil { 0% { opacity: 0; } 18% { opacity: 1; } 72% { opacity: 1; } 100% { opacity: 0; } } @keyframes apPop { 0% { transform: scale(1); opacity: 1; } 100% { transform: scale(2.1); opacity: 0; } } @keyframes apPreviewPulse { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.24); opacity: 0.65; } } @keyframes floatUpFade { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(-20px); opacity: 0; } } @keyframes particleBurst { 0% { transform: translate(0, 0) scale(1); opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) scale(0.2); opacity: 0; } } @keyframes slashCross { 0% { transform: scaleX(0) rotate(-6deg); } 100% { transform: scaleX(1) rotate(-6deg); } } @keyframes reportDrop { 0% { transform: translateY(-8px) scale(0.97); opacity: 0; } 100% { transform: translateY(0) scale(1); opacity: 1; } } .chloe-calm-idle { will-change: transform; animation: chloeIdleBreath 6s ease-in-out infinite; } .chloe-shock-bump { will-change: transform; animation: chloeShockOnce 240ms ease-out 1; } .paper-grain { background-color: #f5ecd7; background-image: linear-gradient(180deg, #f8f1e2 0%, #efe3c6 100%); } .doc-zone-idle { border: 1px solid transparent; outline: none !important; box-shadow: none !important; transition: none !important; } .doc-zone-clean { border: 1px solid transparent; outline: none !important; box-shadow: none !important; transition: background-color 140ms ease; } @media (hover: hover) and (pointer: fine) { .doc-zone-clean:hover { border-color: rgba(184, 138, 59, 0.5); background-color: rgba(184, 138, 59, 0.08); } } .doc-zone-clean:active { background-color: rgba(184, 138, 59, 0.14); } .doc-zone-clean:focus, .doc-zone-clean:focus-visible { outline: none !important; box-shadow: none !important; } .doc-zone-found { border: 1px solid rgba(142, 42, 43, 0.55); border-left: 3px solid #8e2a2b; background-color: rgba(142, 42, 43, 0.08); outline: none !important; box-shadow: none !important; transition: none !important; } .doc-zone-hazard { border: 1px solid rgba(30, 74, 80, 0.55); border-left: 3px solid #1e4a50; background-color: rgba(30, 74, 80, 0.09); outline: none !important; box-shadow: none !important; transition: none !important; } .seal-well-btn .seal-well-ring { stroke: transparent; transition: stroke 160ms ease; } @media (hover: hover) and (pointer: fine) { .seal-well-btn:hover .seal-well-ring { stroke: rgba(184, 138, 59, 0.65); } } @media (prefers-reduced-motion: reduce) { *, .chloe-calm-idle, .chloe-shock-bump { animation: none !important; transition-duration: 0.01ms !important; } .particle-burst-layer, .scan-beam { display: none !important; } };

// ============================================================================
// 3. INLINE SVGs, SOLID 58x58 WAX SEAL & CALM ANIMATED CHLOE
// ============================================================================
function Icon({ name, className = "w-4 h-4" }) {
const p = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", className };
switch (name) {
case "apDiamond":
return

<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12,2 21,12 12,22 3,12" /></svg>

;
case "apDiamondHollow":
return

<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polygon points="12,3 20,12 12,21 4,12" /></svg>

;
case "coin":
return (

<svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <circle cx="12" cy="12" r="9.5" />
          <circle cx="12" cy="12" r="6.2" opacity="0.6" />
          <line x1="12" y1="8.2" x2="12" y2="15.8" />
        </svg>

);
case "eye":
return

<svg><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>

;
case "seal":
return (

<svg viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="12" r="9.5" />
          <circle cx="12" cy="12" r="6.2" fill="none" stroke="#f5ecd7" opacity="0.9" />
          <path d="M12 8.2l2.6 3.8-2.6 3.8-2.6-3.8z" fill="#f5ecd7" opacity="0.92" />
        </svg>

);
case "sealBroken":
return (

<svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <circle cx="12" cy="12" r="9" />
          <path d="M8 7l4 5-2 2 5 4" />
        </svg>

);
case "book":
return

<svg><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>

;
case "sound":
return

<svg><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></svg>

;
case "mute":
return

<svg><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M23 9l-6 6M17 9l6 6" /></svg>

;
case "check":
return

<svg><polyline points="20 6 9 17 4 12" /></svg>

;
case "lock":
return

<svg><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>

;
case "x":
return

<svg><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>

;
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

  );
}
const sc = radius / 20;
return (
  
    
    
    
    
  
);


};

return (

<svg viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="25.5" fill="rgba(122, 92, 58, 0.09)" />
      <path d="M 15 49 A 24.5 24.5 0 0 0 49 15" fill="none" stroke="rgba(255, 250, 238, 0.5)" />
      <circle cx="32" cy="32" r="25" fill="none" stroke="{highlighted" />
      <g transform="{transform}">
        {variant === "double_press" &amp;&amp; (
          <circle cx="36.5" cy="28" r="18.5" fill="#6d1414" stroke="#3c0909" opacity="0.55" />
        )}
        {variant === "chipped" ? (
          <path d="M32 12 A20 20 0 0 1 48 21 L42 26 L51.5 31 A20 20 0 1 1 32 12 Z" fill="{colorPalette.fill}" stroke="{colorPalette.stroke}" />
        ) : (
          <circle cx="32" cy="32" r="{radius}" fill="{colorPalette.fill}" stroke="{colorPalette.stroke}" />
        )}
        <circle cx="32" cy="32" r="{Math.max(9," fill="none" stroke="{colorPalette.inner}" opacity="0.9" />
        {renderCrest()}
        {variant === "chipped" &amp;&amp; (
          <path d="M21 19 L30 30 L27 36 L41 47" stroke="#220d0d" fill="none" />
        )}
      </g>
    </svg>

);
}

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

<svg width="{size}" height="{size}" viewBox="0 0 32 32" aria-label="承認印なし">
        <circle cx="16" cy="16" r="12.5" fill="rgba(122, 92, 58, 0.05)" stroke="rgba(116, 86, 52, 0.3)" />
        <text x="16" y="19.5" fill="rgba(116, 86, 52, 0.36)">印</text>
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

);


}
if (areaKey === "菱紋運送") {
return (

);


}
if (areaKey === "旧港湾組合") {
return (

);


}
if (areaKey === "王都第八管理室") {
return (

);


}
if (areaKey === "黒曜商会") {
return (

);


}
if (areaKey === "東倉庫管理会") {
return (

);


}
if (areaKey === "灰蝋商社") {
return (

);


}
if (areaKey === "北坑道") {
return (

);


}
if (areaKey === "港湾") {
return (

);


}
if (areaKey === "旧市街") {
return (

);


}
if (areaKey === "教会区") {
return (

);


}
return (

);
};

return (

<svg width="{size}" height="{size}" viewBox="0 0 32 32" style="{{">
      <circle cx="16" cy="16" r="13.8" fill="none" stroke="{ink}" />
      <circle cx="16" cy="16" r="11.2" fill="none" stroke="{ink}" opacity="0.8" />
      {renderGlyph()}
      {isVoid &amp;&amp; (
        <g stroke="#7a2c2c" opacity="0.78">
          <line x1="5.6" y1="23.8" x2="23.8" y2="5.6" />
          <line x1="8.2" y1="26.4" x2="26.4" y2="8.2" />
        </g>
      )}
    </svg>

);
}

function AnimatedChloe({ mood = "normal", speaking = false, shockOnce = false, size = "md", onClick }) {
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

);
}

function CedricPortrait({ size = "sm" }) {
const dim = size === "lg" ? "w-28 h-28" : "w-16 h-16";
return (

);
}

function ParticleBurst({ x, y, color = "#8e2a2b", count = 10 }) {
if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
return null;
}
return (

);
}

// ============================================================================
// 4. DATA POOLS & CONCISE QUEST GENERATORS
// ============================================================================
const RANKS = ["E", "D", "C", "B", "A"];
const rankVal = (r) => Math.max(1, RANKS.indexOf(r) + 1);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const randStep5 = (lo, hi) => Math.round((lo + Math.random() * (hi - lo)) / 5) * 5;

const RANK_REWARD_RANGES = { E: [25, 45], D: [40, 65], C: [60, 90], B: [85, 125], A: [120, 175] };
const rankRewardRange = (r) => RANK_REWARD_RANGES[r] || [30, 50];
const SKETCHY_NOTES = ["※成功後手渡", "※換金票払", "※着払控除", "※一部現物"];

const DANGER_TAGS = {
poison: { id: "poison", label: "毒", trait: "毒耐", cls: "bg-[#256d49] text-[#f5ecd7]", glow: "border-[#48a878] shadow-[0_0_8px_rgba(72,168,120,0.4)]", chloeHint: "毒気が流れているわ。毒耐性か解毒の備えを。", shortFit: "毒耐性" },
dark: { id: "dark", label: "暗闇", trait: "暗視", cls: "bg-[#364e7a] text-[#f5ecd7]", glow: "border-[#6187d4] shadow-[0_0_8px_rgba(97,135,212,0.4)]", chloeHint: "暗所よ。夜目が利く者か明かり持ちを回して。", shortFit: "暗視" },
curse: { id: "curse", label: "呪い", trait: "浄化", cls: "bg-[#5f4b8b] text-[#f5ecd7]", glow: "border-[#9e86d6] shadow-[0_0_8px_rgba(158,134,214,0.4)]", chloeHint: "呪いの気配があるわ。浄化ができる子に任せて。", shortFit: "浄化" },
strong: { id: "strong", label: "強敵", trait: "対強", cls: "bg-[#8e2a2b] text-[#f5ecd7]", glow: "border-[#e06d7d] shadow-[0_0_8px_rgba(224,109,125,0.4)]", chloeHint: "手強い相手よ。前衛か二人組で押し切りなさい。", shortFit: "対強" },
};
const TRAIT_TO_TAG = { "毒耐": "poison", "暗視": "dark", "浄化": "curse", "対強": "strong" };

function buildNaturalHazardHint(tagKeys) {
if (!tagKeys || tagKeys.length === 0) return "書類に危険はなさそうね。安心して組みなさい。";
if (tagKeys.length === 1) return DANGER_TAGS[tagKeys[0]].chloeHint;
const labels = tagKeys.map((t) => DANGER_TAGS[t].label).join("＋");
const fits = tagKeys.map((t) => DANGER_TAGS[t].shortFit).join("・");
return ${labels}の気配ね。${fits}で備えなさい。;
}

const AREAS = [
{ id: "北坑道", code: "K", subs: ["第3縦坑", "トロッコ軌道", "旧排水路", "崩落跡脇"], distinctSubs: ["第3縦坑", "トロッコ軌道", "崩落跡脇"], factions: ["採掘組合", "坑道保全部", "鉱石搬出班"], notice: "※第3縦坑は落盤封鎖中。", contradictSub: "第3縦坑", contradictMemo: "封鎖中の「第3縦坑」が指定されている" },
{ id: "港湾", code: "P", subs: ["税関裏桟橋", "倉庫街東", "第3埠頭", "旧灯台下"], distinctSubs: ["税関裏桟橋", "第3埠頭", "旧灯台下"], factions: ["港湾組合", "税関事務局", "荷役組合"], notice: "※第3埠頭は濃霧で立入禁止。", contradictSub: "第3埠頭", contradictMemo: "立入禁止の「第3埠頭」が指定されている" },
{ id: "旧市街", code: "O", subs: ["時計塔裏", "古市場跡", "地下水道三区", "廃礼拝堂"], distinctSubs: ["時計塔裏", "古市場跡", "地下水道三区"], factions: ["旧市街自治会", "王都書記局", "水利管理庁"], notice: "※地下水道三区は消毒封鎖中。", contradictSub: "地下水道三区", contradictMemo: "封鎖中の「地下水道三区」が指定されている" },
{ id: "教会区", code: "C", subs: ["北納骨堂", "礼拝堂裏回廊", "地下書庫", "鐘楼別棟"], distinctSubs: ["北納骨堂", "礼拝堂裏回廊", "鐘楼別棟"], factions: ["教会区評議会", "救護院連盟", "聖堂管理部"], notice: "※北納骨堂は儀礼立入厳禁。", contradictSub: "北納骨堂", contradictMemo: "立入厳禁の「北納骨堂」が指定されている" },
{ id: "王都郊外", code: "S", subs: ["街道関所", "森の廃屋", "薬草採取林", "東街道石橋"], distinctSubs: ["街道関所", "森の廃屋", "薬草採取林", "東街道石橋"], factions: ["荷馬車組合", "街道警備隊", "診療所連盟"], notice: "※東街道石橋は増水通行止。", contradictSub: "東街道石橋", contradictMemo: "通行止めの「東街道石橋」が指定されている" },
];

const BENIGN_NOTICES = [
{ areaId: "旧市街", text: "※大通りは市で混雑（通行可）。" },
{ areaId: "港湾", text: "※荷揚げ時間帯は馬車に注意。" },
{ areaId: "教会区", text: "※正午に時報あり（通行可）。" },
{ areaId: "王都郊外", text: "※関所は通常検問中。" },
{ areaId: "北坑道", text: "※休憩所で茶湯を配布中。" },
{ areaId: null, text: "※定期便は夕刻到着予定。" },
];

function applyDateAreaAnomaly(areaObj, day, subLoc, bodyText) {
if (Math.random() < 0.5) {
const badDay = day === 1 ? 2 : Math.random() < 0.5 ? day - 1 : day + 1;
return { dateDisplay: ${badDay}日目, areaDisplay: ${areaObj.id}・${subLoc}, bodyText, memo: 日付不一致：本日${day}日目に対し「${badDay}日目」 };
}
const otherArea = pick(AREAS.filter((a) => a.id !== areaObj.id));
const otherSub = pick(otherArea.distinctSubs || otherArea.subs);
const nextBody = bodyText.includes(subLoc) ? bodyText.split(subLoc).join("現地") : bodyText;
return { dateDisplay: ${day}日目, areaDisplay: ${areaObj.id}・${otherSub}, bodyText: nextBody, memo: 地名食い違い：「${otherSub}」は${otherArea.id}側 };
}

const CLIENT_TITLES = ["書記官", "現場監督", "代理", "会計係", "管理人", "手配役", "世話役", "番頭"];
const genClientForArea = (areaObj) => ${pick(areaObj.factions)}・${pick(CLIENT_TITLES)};
const genWrongJurisdictionClient = (areaObj) => {
const other = pick(AREAS.filter((a) => a.id !== areaObj.id));
return { client: ${pick(other.factions)}・${pick(CLIENT_TITLES)}, otherArea: other.id };
};

const WATCHLIST_ORGS = [
{ org: "菱紋運送", role: "手配係", status: "取引停止・関連疑惑", stampType: "org", memo: "要注意名義：取引停止中の菱紋運送" },
{ org: "旧港湾組合", role: "連絡係", status: "解散済", stampType: "org", memo: "失効名義：解散済みの旧港湾組合" },
{ org: "王都第八管理室", role: "書記", status: "廃止済", stampType: "org", memo: "失効名義：廃止済みの王都第八管理室" },
{ org: "黒曜商会", role: "代理", status: "取引停止", stampType: "org", memo: "要注意名義：取引停止中の黒曜商会" },
{ org: "東倉庫管理会", role: "番頭", status: "解散済", stampType: "org", memo: "失効名義：解散済みの東倉庫管理会" },
{ org: "灰蝋商社", role: "仲介人", status: "認可取消", stampType: "org", memo: "要注意名義：認可取消の灰蝋商社" },
];

const CLIENT_ANOMALY_ANON = [
{ name: "——", memo: "無記名依頼：所属・実名と承認印が必須" },
{ name: "関係者一同", memo: "名義曖昧：責任者・承認印なし" },
{ name: "代理人の代理", memo: "名義曖昧：出所不明の名義" },
{ name: "担当", memo: "記載不備：氏名・所属が欠落" },
];
const CLIENT_PERSONA_MISMATCH = [
"※パン屋女将が直接持参。",
"※鍛冶屋より内密に依頼。",
"※旅商のため照会不要。",
"※常連同士の内密の頼み。",
];

function buildClientAnomaly(areaObj, bodyText, isBait = false) {
const mode = pick(
isBait
? ["wrong_stamp", "marco_stamp", "wrong_jurisdiction", "shady_org", "missing_stamp"]
: ["wrong_stamp", "missing_stamp", "marco_stamp", "void_stamp", "wrong_jurisdiction", "anonymous", "shady_org", "persona_mismatch"]
);
if (mode === "wrong_stamp") {
const other = pick(AREAS.filter((a) => a.id !== areaObj.id));
return { client: genClientForArea(areaObj), clientStamp: other.id, bodyText, memo: 承認印違い：${areaObj.id}ではなく${other.id}印 };
}
if (mode === "missing_stamp") {
return { client: Math.random() < 0.3 ? ${pick(areaObj.factions)}・見習い : genClientForArea(areaObj), clientStamp: "none", bodyText, memo: "承認印なし：押印が空欄" };
}
if (mode === "marco_stamp") {
return { client: genClientForArea(areaObj), clientStamp: "marco_stamp", bodyText, memo: "不審印：マルコ商会系の菱紋印" };
}
if (mode === "void_stamp") {
return { client: genClientForArea(areaObj), clientStamp: void_stamp:${areaObj.id}, bodyText, memo: 失効印：${areaObj.id}の旧印に取消線 };
}
if (mode === "wrong_jurisdiction") {
const w = genWrongJurisdictionClient(areaObj);
return { client: w.client, clientStamp: w.otherArea, bodyText, memo: 管轄違い：${w.otherArea}側が${areaObj.id}案件を承認 };
}
if (mode === "anonymous") {
const a = pick(CLIENT_ANOMALY_ANON);
return { client: a.name, clientStamp: "none", bodyText, memo: a.memo };
}
if (mode === "shady_org") {
const s = pick(WATCHLIST_ORGS);
const spoofOtherArea = Math.random() < 0.45;
const chosenStamp = spoofOtherArea ? pick(AREAS).id : s.org;
return { client: ${s.org}・${s.role}, clientStamp: chosenStamp, bodyText, memo: spoofOtherArea ? 名簿＆印の偽装：${s.org}が${chosenStamp}印を騙り : s.memo };
}
const normalClient = genClientForArea(areaObj);
return { client: normalClient, clientStamp: areaObj.id, bodyText: ${bodyText} ${pick(CLIENT_PERSONA_MISMATCH)}, memo: 名義不一致：欄は「${normalClient}」だが本文が別名義 };
}

const HAZARD_HINT_PARTS = {
poison: {
leads: ["先遣が", "下見役が", "荷運びが", "見習いが"],
symptoms: ["咳込んで戻った。", "銀貨が黒変した。", "甘い異臭が残る。", "濡れ布が必須だ。"],
asides: ["うがい薬を用意。", "籠を携行。", "風下に注意。", ""],
},
dark: {
leads: ["奥は昼でも", "区画内は", "崩落先は", "霧溜まりは"],
symptoms: ["松明がすぐ消える。", "油の減りが早い。", "方角を見失う。", "足元が読めない。"],
asides: ["火打ち石を予備に。", "明かり持ち必須。", "綱を手放すな。", ""],
},
curse: {
leads: ["作業員が", "書記が", "調査役が", "見回りが"],
symptoms: ["鏡を怖がっている。", "時計が逆回りした。", "名を呼ばれたという。", "鈴鳴りが止まない。"],
asides: ["塩を三つまみ。", "鏡を背に作業。", "返事をするな。", ""],
},
strong: {
leads: ["前回は", "先発隊は", "護衛班は", "巡察は"],
symptoms: ["道具を残し撤退。", "石柱に深い爪痕。", "車輪が砕かれた。", "刃が途中で折れた。"],
asides: ["担架を確認。", "鉄盾を手配。", "退路を先に確保。", ""],
},
};

function buildHazardClue(tagKey, tier) {
const pool = HAZARD_HINT_PARTS[tagKey];
if (!pool) return null;
const lead = pick(pool.leads);
const sym = pick(pool.symptoms);
const aside = tier === "easy" ? pick(pool.asides.filter(Boolean)) : (Math.random() < 0.45 ? pick(pool.asides.filter(Boolean)) : "");
return aside ? ${lead}${sym}${aside} : ${lead}${sym};
}

const FUN_FLAVOR_LINES = [
"雨で道がぬかるむ。",
"鍵は右に二度回す。",
"市場は昼過ぎ混雑。",
"黒パンを差し入れ予定。",
"帰りは少し上り坂。",
"門番への挨拶は丁寧に。",
"荷台の車輪が少し軋む。",
];

const DAILY_ATMOSPHERE = [
"小雨で紙端が湿る。",
"港霧が流れ込む。",
"祭りの荷車が響く。",
"査察の巡回が強化中。",
];

const BAIT_BOASTS = [
{ noun: "最上級戦力の特別調査", verb: "一番の腕利きを至急回して" },
{ noun: "一流限定の危険検分", verb: "最強の切り札を寄越して" },
{ noun: "主力のみの緊急護衛", verb: "熟練陣を最優先で出して" },
];

const QUEST_ACTIONS = [
{ title: "薬草採取と検分", noun: "薬草の検分と採取", verb: "薬草を採取して", areas: null },
{ title: "夜間倉庫の見回り", noun: "倉庫の戸締り見回り", verb: "倉庫を見回って", areas: null },
{ title: "荷馬車の経路護衛", noun: "搬入路の安全確認", verb: "搬入路を見届けて", areas: null },
{ title: "異音の出所調査", noun: "物音の出所確認", verb: "物音を調べて", areas: null },
{ title: "積荷目録の照合", noun: "積荷と荷札の照合", verb: "荷札を照合して", areas: null },
{ title: "遺失物の回収", noun: "測量具の回収", verb: "測量具を回収して", areas: null },
{ title: "排水弁の詰まり点検", noun: "排水弁の点検", verb: "排水弁を見て", areas: ["北坑道", "旧市街"] },
{ title: "係留鎖の錆び確認", noun: "係留鎖の点検", verb: "係留鎖を調べて", areas: ["港湾"] },
{ title: "石畳の陥没測量", noun: "石畳の寸法計測", verb: "石畳を測って", areas: ["旧市街"] },
{ title: "賛美歌集の捜索", noun: "歌集の所在確認", verb: "歌集を捜して", areas: ["教会区"] },
{ title: "道標の苔落とし", noun: "道標の清掃確認", verb: "道標を確かめて", areas: ["王都郊外"] },
];

function composeQuestBody({ styleIdx, subLoc, actionObj, clue, flavor, extraLine }) {
const locNoun = ${subLoc}の${actionObj.noun};
const locVerb = ${subLoc}で${actionObj.verb};
const parts = [styleIdx % 2 === 0 ? ${locNoun}を至急手配。 : ${locVerb}くれ。];
if (clue) parts.push(clue);
if (!clue && flavor) parts.push(flavor);
else if (flavor && Math.random() < 0.25) parts.push(flavor);
if (extraLine && Math.random() < 0.35) parts.push(extraLine);
return parts.join(" ");
}

const RARE_DOCS = [
{ id: "r1", cond: (ctx) => ctx.eye >= 3, area: "教会区", title: "地下書庫・封じられた頁", rank: "C", reward: 80, tags: ["curse"], shady: true, text: "二年前と同じインクの頁。鏡を背に作業し、名は呼ぶな。" },
{ id: "r2", cond: (ctx) => ctx.eye >= 2, area: "港湾", title: "深夜桟橋・黒い木箱", rank: "C", reward: 85, tags: ["poison"], shady: true, text: "無記名の荷。籠を携行せよ。台帳に載っていない。" },
{ id: "r3", cond: (ctx) => ctx.maxTrust >= 2, area: "王都郊外", title: "街道関所・古い恩返し", rank: "D", reward: 60, tags: [], shady: false, text: "御者からの謝礼案件。荷の確認を手伝ってほしい。" },
{ id: "r4", cond: (ctx) => ctx.day >= 5, area: "北坑道", title: "第3縦坑・消えた番号札", rank: "B", reward: 115, tags: ["dark", "strong"], shady: true, text: "事故現場の番号札を回収。油壺と担架を用意せよ。" },
{ id: "r5", cond: (ctx) => ctx.totalClears >= 1, area: "旧市街", title: "時計塔裏・二度目の封蝋", rank: "C", reward: 75, tags: ["curse"], shady: true, text: "再び回った控。箱の中身を絶対に数えるな。" },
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

const CURATED_ADV_NAMES = ["ミユ", "リナ", "セシル", "イリス", "カイン", "バルド", "ガレス", "ドラン", "アルト", "フィーネ", "ノア", "レオン", "クララ", "ハルト", "ルカ", "ソフィ"];
const NPC_BANNED_NAMES = new Set(["クロエ", "セドリック", "ヴァルド", "マルコ", "レオンハルト"]);
function generateUniqueAdvName(usedSet) {
for (const n of CURATED_ADV_NAMES.sort(() => Math.random() - 0.5)) {
if (!NPC_BANNED_NAMES.has(n) && !usedSet.has(n)) { usedSet.add(n); return n; }
}
const fallback = 冒険者${usedSet.size + 1};
usedSet.add(fallback);
return fallback;
}

const ROLE_BY_TRAIT = { "対強": ["剣", "盾", "斧"], "毒耐": ["薬", "調", "採"], "暗視": ["斥", "弓", "灯"], "浄化": ["祈", "封", "鐘"] };
const ADV_VOICE_PACKS = [
{ base: "「盾も刃も整えてある。任せてくれ」", duo: "「この二人なら負ける気がしないな！」" },
{ base: "「そういう現場は慣れてるの。任せて」", duo: "「息はぴったりよ。さっさと片付けましょ」" },
{ base: "「務めは丁寧に果たします。お任せください」", duo: "「お互いに支え合えば大丈夫です」" },
];
const PAIR_RELATIONS = ["相棒", "師弟", "腐れ縁", "元同僚"];
const RANK_FEE_RANGE = { E: [5, 7], D: [8, 12], C: [12, 16], B: [18, 23], A: [25, 30] };

function buildCampaignCast(moleCount = 1) {
const usedNames = new Set();
const primaryTraits = ["毒耐", "暗視", "浄化", "対強"].sort(() => Math.random() - 0.5);
const reserveTraits = ["毒耐", "暗視", "浄化", "対強"].sort(() => Math.random() - 0.5).slice(0, 2);
const allPrimary = [...primaryTraits, ...reserveTraits];
const rankList = ["E", "D", "C", "B", "C", "A"].sort(() => Math.random() - 0.5);
const moles = Array.from({ length: Math.min(2, moleCount) }, () => "collusion");
const poolHidden = [...moles, "hidden_ace", "local_sense", "guardian", "fraud", "caring"].slice(0, 6).sort(() => Math.random() - 0.5);
const areaIds = AREAS.map((a) => a.id);

const members = allPrimary.map((pTrait, idx) => {
const name = generateUniqueAdvName(usedNames);
const rank = rankList[idx];
const [fLo, fHi] = RANK_FEE_RANGE[rank];
const voice = pick(ADV_VOICE_PACKS);
return {
id: adv_${idx}_${Math.random().toString(36).slice(2, 6)},
name,
role: pick(ROLE_BY_TRAIT[pTrait]),
rank,
fee: randInt(fLo, fHi),
traits: [pTrait],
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

const rel = pick(PAIR_RELATIONS);
members[0].pair = members[1].id; members[0].pairLabel = rel;
members[1].pair = members[0].id; members[1].pairLabel = rel;
return { roster: members, coreIds: members.slice(0, 4).map((m) => m.id), reserveIds: members.slice(4, 6).map((m) => m.id) };
}

function getAdvMemoryLine(adv, partner) {
if (adv.status === "injured") return "「……悪い、まだ傷が痛む。休ませてくれ」";
if (adv.treatedByPotion) return "「薬湯助かった。今日の仕事で返すよ」";
if (partner && adv.pair === partner.id) return adv.duoLine;
return adv.line;
}

function nextUniqueSerial(code, dayNum, usedSerials) {
for (let i = 0; i < 40; i++) {
const s = ${code}-${dayNum}${randInt(10, 95)};
if (!usedSerials.has(s)) { usedSerials.add(s); return s; }
}
const fallback = ${code}-${dayNum}${10 + (usedSerials.size % 85)};
usedSerials.add(fallback);
return fallback;
}

function buildReceiptAnomaly(areaObj, day, sharedSerial = null, usedSerials = new Set()) {
const baseSerial = sharedSerial || nextUniqueSerial(areaObj.code, day, usedSerials);
const num = Number(baseSerial.slice(-2)) || randInt(10, 95);
if (sharedSerial) {
return { headerStamp: 第7窓口・控-${sharedSerial}, headerAnom: true, serialTamperIdx: -1, statusStamp: Math.random() < 0.5 ? "写" : null, kind: "contradiction", memo: 控番号（${sharedSerial}）が重複 };
}
const type = pick(["code_mismatch", "window_mismatch", "band_mismatch", "format_typo", "status_stamp", "ink_tamper"]);
if (type === "code_mismatch") {
const other = pick(AREAS.filter((a) => a.id !== areaObj.id));
return { headerStamp: 第7窓口・控-${other.code}-${day}${num}, headerAnom: true, serialTamperIdx: -1, statusStamp: null, kind: "shady", memo: コード違い：${areaObj.id}（${areaObj.code}）≠ ${other.code} };
}
if (type === "window_mismatch") {
const w = pick([2, 3, 9]);
return { headerStamp: 第${w}窓口・控-${baseSerial}, headerAnom: true, serialTamperIdx: -1, statusStamp: null, kind: "shady", memo: 窓口違い：第${w}窓口が混入 };
}
if (type === "band_mismatch") {
const badDay = day <= 3 ? day + 2 : day - 2;
return { headerStamp: 第7窓口・控-${areaObj.code}-${badDay}${num}, headerAnom: true, serialTamperIdx: -1, statusStamp: null, kind: "shady", memo: 番号帯違反：${day}日目に対し${badDay}${num} };
}
if (type === "format_typo") {
return { headerStamp: 第7窓口・仮-${areaObj.code}-${day}${num}, headerAnom: true, serialTamperIdx: -1, statusStamp: null, kind: "shady", memo: "非正規「仮-」表記" };
}
if (type === "status_stamp") {
const st = pick(["却下", "差戻", "写"]);
return { headerStamp: 第7窓口・控-${baseSerial}, headerAnom: true, serialTamperIdx: -1, statusStamp: st, kind: "shady", memo: 裏印「${st}」が残存 };
}
return { headerStamp: 第7窓口・控-${baseSerial}, headerAnom: true, serialTamperIdx: baseSerial.length - 1, statusStamp: null, kind: "shady", memo: "末尾の1桁に書き直し跡" };
}

function applySubtleRewardAnomaly(type, rank, baseReward, sharedClient = null) {
let reward = baseReward, rewardDisplaySuffix = "G", rewardTamperIdx = -1, rewardFootnote = null, bodyExtra = null, memo = "", kind = "shady";
switch (type) {
case "overpriced": reward = randStep5(85, 135); memo = 相場逸脱（高額）：${rank}で${reward}G; break;
case "odd_amount": reward = pick([43, 67, 78, 92]); memo = 端数報酬：${reward}G; break;
case "underpriced": reward = pick([25, 30, 35]); memo = 不当圧縮：${rank}で${reward}G; break;
case "ink_tamper": rewardTamperIdx = 0; memo = "報酬の桁に書き直し跡"; break;
case "currency_typo": rewardDisplaySuffix = pick(["g", "Ｇ", "G?"]); memo = 通貨表記ゆれ：${reward}${rewardDisplaySuffix}; break;
case "body_mismatch": bodyExtra = （謝礼${reward + 25}G）; memo = "本文と報酬額が不一致"; break;
case "tab_mismatch": reward = Math.max(baseReward + 45, 95); kind = "contradiction"; memo = 同依頼人（${sharedClient || "別票"}）と報酬不一致; break;
default: rewardFootnote = pick(SKETCHY_NOTES); memo = 支払条件：${rewardFootnote}; break;
}
return { reward, rewardDisplaySuffix, rewardTamperIdx, rewardFootnote, bodyExtra, memo, kind };
}

function generateDayQuests(day, modeId, rankCfg, currentEye, ctxMeta) {
const tier = day <= 2 ? "easy" : day <= 4 ? "med" : "weird";
const contradictionType = pick(["area", "serial", "client", "none_same_area"]);
const sharedArea = pick(AREAS);
const usedSerials = new Set();
const sharedSerial = nextUniqueSerial(sharedArea.code, day, usedSerials);
const sharedClient = genClientForArea(sharedArea);
const usedTitles = new Set();
const spawnBait = day >= 2 && Math.random() < 0.6;
const rareCandidates = RARE_DOCS.filter((r) => r.cond({ eye: currentEye, maxTrust: ctxMeta.maxTrust, day, totalClears: ctxMeta.totalClears }));
const chosenRare = rareCandidates.length > 0 && Math.random() < 0.35 ? pick(rareCandidates) : null;

const rawQuests = [0, 1, 2, 3].map((slot) => {
const isFinal = modeId === "main" && day === 7 && slot === 2;
const isBaitSlot = spawnBait && slot === 2 && !isFinal;
const useRare = chosenRare && slot === 3 && !isFinal;
const areaObj = isFinal ? AREAS[0] : useRare ? AREAS.find((a) => a.id === chosenRare.area) || pick(AREAS) : (slot < 2 ? sharedArea : pick(AREAS));
const subLoc = slot === 1 && contradictionType === "area" ? areaObj.contradictSub : pick(areaObj.subs);
const rank = isFinal ? "A" : isBaitSlot ? "B" : useRare ? chosenRare.rank : slot === 2 ? "C" : "D";
const tags = isFinal ? ["dark", "curse"] : useRare ? [...chosenRare.tags] : slot === 2 ? ["curse"] : slot === 1 ? ["poison"] : [];
const [lo, hi] = rankRewardRange(rank);
let reward = isFinal ? 160 : isBaitSlot ? 110 : useRare ? chosenRare.reward : randStep5(lo, hi);
let rewardDisplaySuffix = "G", rewardTamperIdx = -1, rewardFootnote = null;
let headerStamp = 第7窓口・控-${nextUniqueSerial(areaObj.code, day, usedSerials)};
let headerAnom = false, serialTamperIdx = -1, statusStamp = null, serialDupRole = null, serialDupCode = null;
let client = genClientForArea(areaObj), clientStamp = areaObj.id;
let dateDisplay = ${day}日目, areaDisplay = ${areaObj.id}・${subLoc}, sealVariant = "normal";
const anomalies = {};
let isShady = useRare ? chosenRare.shady : false;

const actionPool = QUEST_ACTIONS.filter((a) => (!a.areas || a.areas.includes(areaObj.id)) && !usedTitles.has(a.title));
const chosenAction = pick(actionPool.length ? actionPool : QUEST_ACTIONS);
usedTitles.add(chosenAction.title);

const clueText = tags.length > 0 ? buildHazardClue(tags[0], tier) : null;
let bodyText = useRare ? chosenRare.text : composeQuestBody({
  styleIdx: slot,
  subLoc,
  actionObj: isBaitSlot ? pick(BAIT_BOASTS) : chosenAction,
  clue: clueText,
  flavor: pick(FUN_FLAVOR_LINES),
  extraLine: pick(DAILY_ATMOSPHERE),
});

if (slot === 0) {
  if (contradictionType === "area") bodyText += ` ${areaObj.notice}`;
  else if (contradictionType === "serial") { headerStamp = `第7窓口・控-${sharedSerial}`; serialDupRole = "real"; serialDupCode = sharedSerial; }
  else if (contradictionType === "client") client = sharedClient;
} else if (slot === 1 && contradictionType !== "none_same_area") {
  isShady = true;
  if (contradictionType === "area") {
    areaDisplay = `${areaObj.id}・${areaObj.contradictSub}`;
    anomalies.date_area = { kind: "contradiction", memo: areaObj.contradictMemo };
  } else if (contradictionType === "serial") {
    const ra = buildReceiptAnomaly(areaObj, day, sharedSerial, usedSerials);
    headerStamp = ra.headerStamp; headerAnom = ra.headerAnom; statusStamp = ra.statusStamp; serialDupRole = "fake"; serialDupCode = sharedSerial;
    anomalies.header_stamp = { kind: "contradiction", memo: ra.memo };
  } else {
    client = sharedClient;
    const rAnom = applySubtleRewardAnomaly("tab_mismatch", rank, reward, sharedClient);
    reward = rAnom.reward;
    anomalies.reward = { kind: "contradiction", memo: rAnom.memo };
  }
  sealVariant = pick(SEAL_ANOMALY_KEYS);
  anomalies.seal = { kind: "shady", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
} else if (isBaitSlot) {
  isShady = true;
  anomalies.body = { kind: "bait", memo: "大げさな文面の陽動工作" };
  sealVariant = "wrong_mark";
  anomalies.seal = { kind: "bait", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
} else if (tags.length > 0) {
  anomalies.body = { kind: "hazard", tags: [...tags], memo: `【${tags.map((t) => DANGER_TAGS[t].label).join("・")}】を察知` };
}

if (slot === 3 && Math.random() < rankCfg.shady) {
  isShady = true;
  const ca = buildClientAnomaly(areaObj, bodyText, false);
  client = ca.client; clientStamp = ca.clientStamp; bodyText = ca.bodyText;
  anomalies.client = { kind: "shady", memo: ca.memo };
}

const shadyEntry = Object.values(anomalies).find((a) => a.kind === "shady" || a.kind === "contradiction" || a.kind === "bait");

return {
  id: isFinal ? "main_d7_final" : `q_${day}_${slot}_${Math.random().toString(36).slice(2, 6)}`,
  title: isFinal ? "北坑道・封鎖線査察同行" : `${areaObj.id}：${useRare ? chosenRare.title : chosenAction.title}`,
  area: areaObj.id, areaCode: areaObj.code, areaDisplay, dateDisplay,
  headerStamp, headerAnom, serialTamperIdx, statusStamp, serialDupRole, serialDupCode, serialDupResolved: false,
  client, clientStamp, rank, reward, rewardDisplaySuffix, rewardTamperIdx, rewardFootnote, sealVariant,
  text: bodyText, isFinal, isBait: isBaitSlot, baitRevealed: false, trueBaitRank: "E", trueBaitReward: 20,
  tags, revealedTags: [], isShady, shadyMemo: isShady ? (shadyEntry?.memo || "封蝋に不審な跡") : null,
  shadyRevealed: false, inspected: false, inspectedStamp: null, anomalies, foundZones: [],
  missCount: 0, missedZones: [], assignedIds: [], supplies: [], preppedTag: null, declined: false,
};


});

return rawQuests.sort(() => Math.random() - 0.5);
}

function evaluateParty(q, advs, relics) {
if (!advs.length) return null;
const activeTags = q.tags.filter((t) => t !== q.preppedTag);
const unhandled = activeTags.filter((t) => !advs.some((a) => a.traits.includes(DANGER_TAGS[t].trait)));
const effRanks = advs.map((a) => rankVal(a.rank) + (a.hidden === "hidden_ace" ? 2 : 0) - (a.status === "tired" ? 1 : 0));
const V = Math.max(...effRanks) + (advs.length >= 2 ? 1 + (relics.includes("rulebook") ? 1 : 0) : 0) + (q.supplies.includes("gear") ? 2 : 0) + (q.supplies.includes("tonic_buff") ? 1 : 0);
const T = rankVal(q.rank) + unhandled.length * 2;
const collusion = advs.some((a) => a.hidden === "collusion" && q.isShady);
return {
margin: collusion ? -9 : V - T,
collusion,
hasHush: q.supplies.includes("hush"),
hasGuardian: advs.some((a) => a.hidden === "guardian" && !a.guardianUsed),
noSelfFatigue: q.supplies.includes("tonic_buff"),
};
}

const ENDING_CATS = [
{ id: "TRUTH", label: "真実" }, { id: "ORG", label: "経営" }, { id: "CHLOE", label: "クロエ" },
{ id: "FIELD", label: "仲間" }, { id: "SPEC", label: "特別" }, { id: "CLOSE", label: "閉鎖" },
];
const mkE = (id, cat, title, hint, epilogue) => ({ id, cat, title, hint, epilogue });
const ENDINGS = [
mkE("T01", "TRUTH", "封蝋の向こう側", "証拠を揃え最終案件を突破", "積み上げた証拠が不正を暴き、第七窓口は静かな朝を迎えた。"),
mkE("O05", "ORG", "変わらぬ日常の印", "堅実に七日間の窓口を守る", "綺麗に綴じられた台帳に、終業の封蝋が押された。"),
mkE("S01", "SPEC", "監査無傷の勲章", "特別監査を完遂", "厳しい条件を完遂した手腕に、査察局長も頷いた。"),
mkE("S03", "SPEC", "消された名簿の先へ", "外伝を完遂", "セドリックと共に辿った古い名簿は静かに閉じられた。"),
mkE("X01", "CLOSE", "序盤失墜の閉鎖", "信用印をすべて失う", "相次ぐ失態で信用印が割れ、第七窓口は閉鎖された。"),
mkE("X02", "CLOSE", "査察局による接収", "特別監査の目標未達", "基準未達により、記録は査察局に接収された。"),
];

const TUT_STEPS = {
1: { target: "tab1", text: "【依頼2】を開いて、控番号と封蝋を見比べましょう。" },
2: { target: "header_stamp", text: "港湾(P)なのにK-104！受付印をタップで見抜きましょう。" },
3: { target: "tab2", text: "【依頼3】を開き、本文の危険の匂わせを読みましょう。" },
4: { target: "body", text: "呪いの匂わせ！本文をタップして危険を察知しましょう。" },
5: { target: "adv_iris", text: "浄化ができる「イリス」を【依頼3】に編成しましょう。" },
6: { target: "inspect", text: "【見抜く】を押し、常連を1人タップして素性を確認しましょう。" },
7: { target: "decline", text: "不審な【依頼2】は「断る」で却下しましょう。" },
8: { target: "assign_q4", text: "【依頼4】に誰かを編成し、【受付を締める】を押しましょう！" },
};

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
const [eye, setEye] = useState(0);
const [eyeBefore, setEyeBefore] = useState(0);
const [eyeLog, setEyeLog] = useState([]);
const [records, setRecords] = useState([]);
const [relics, setRelics] = useState([]);
const [relicOptions, setRelicOptions] = useState([]);

const [roster, setRoster] = useState([]);
const [coreIds, setCoreIds] = useState([]);
const [reserveIds, setReserveIds] = useState([]);
const [unlockedReserveIds, setUnlockedReserveIds] = useState([]);
const [accusationDone, setAccusationDone] = useState(false);
const [accusationOpen, setAccusationOpen] = useState(false);
const [accusationResult, setAccusationResult] = useState(null);

const [ap, setAp] = useState(3);
const [suppliesToday, setSuppliesToday] = useState([]);
const [keenHitsToday, setKeenHitsToday] = useState(0);
const [quests, setQuests] = useState([]);
const [selIdx, setSelIdx] = useState(0);
const [inspectMode, setInspectMode] = useState(false);
const [supplyOpen, setSupplyOpen] = useState(false);
const [rulesOpen, setRulesOpen] = useState(false);

const [deskMsg, setDeskMsg] = useState({ speaker: "クロエ", mood: "normal", text: "毎朝4件届くけど、受けられるのは3件までよ。" });
const [shakeCard, setShakeCard] = useState(false);
const [shakeDesk, setShakeDesk] = useState(false);
const [scanFx, setScanFx] = useState(null);
const [burst, setBurst] = useState(null);
const [floatTxt, setFloatTxt] = useState(null);
const [reportRows, setReportRows] = useState([]);
const [revealedCount, setRevealedCount] = useState(0);
const [dayBonuses, setDayBonuses] = useState([]);
const [activeEnding, setActiveEnding] = useState(null);
const [codexCat, setCodexCat] = useState("ALL");
const [modal, setModal] = useState(null);
const [isTut, setIsTut] = useState(false);
const [tutStep, setTutStep] = useState(0);

const rankCfg = useMemo(() => ASSESSMENT_RANKS.find((r) => r.rank === diffRank) || ASSESSMENT_RANKS[0], [diffRank]);
const rosterMap = useMemo(() => { const m = {}; roster.forEach((a) => { m[a.id] = a; }); return m; }, [roster]);
const activeQuest = quests[selIdx] || null;
const visibleAdvs = useMemo(() => [...coreIds, ...unlockedReserveIds].map((id) => rosterMap[id]).filter(Boolean), [coreIds, unlockedReserveIds, rosterMap]);
const remainingReserves = useMemo(() => reserveIds.filter((id) => !unlockedReserveIds.includes(id)).map((id) => rosterMap[id]).filter(Boolean), [reserveIds, unlockedReserveIds, rosterMap]);
const backupUnlockCost = unlockedReserveIds.length === 0 ? 25 : 50;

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

const updateMsg = useCallback((speaker, mood, text) => setDeskMsg({ speaker, mood, text }), []);
const showFloat = (txt, color = "#b88a3b") => {
setFloatTxt({ id: Date.now() + Math.random(), txt, color });
setTimeout(() => setFloatTxt(null), 900);
};
const fireBurst = (color, x = "50%", y = "45%") => {
setBurst({ id: Date.now() + Math.random(), color, x, y });
setTimeout(() => setBurst(null), 500);
};

useEffect(() => {
if (screen !== "REPORT" || revealedCount >= reportRows.length) return;
const t = setTimeout(() => setRevealedCount((c) => c + 1), 160);
return () => clearTimeout(t);
}, [screen, revealedCount, reportRows]);

const spendAp = () => {
if (ap <= 0) return false;
foley.apChime();
setAp((v) => (isTut ? Math.max(2, v - 1) : Math.max(0, v - 1)));
return true;
};

const beginDay = useCallback((nextDay, mId, dRank, curEye, curRoster, curClears) => {
const cfg = ASSESSMENT_RANKS.find((r) => r.rank === dRank) || ASSESSMENT_RANKS[0];
const maxTrust = curRoster ? Math.max(0, ...curRoster.map((a) => a.trust)) : 0;
const qs = generateDayQuests(nextDay, mId, cfg, curEye, { maxTrust, totalClears: curClears || 0 });
setDay(nextDay); setAp(3); setSuppliesToday([]); setInspectMode(false); setSupplyOpen(false); setRulesOpen(false);
setKeenHitsToday(0); setQuests(qs); setSelIdx(0);
if (!isTut && nextDay === 5 && !accusationDone && visibleAdvs.length >= 2) setAccusationOpen(true);
updateMsg(mId === "prequel" && nextDay % 2 === 0 ? "セドリック" : "クロエ", "smug", 第${nextDay}日の朝よ。書類の控番号と危険の匂わせを見抜きなさい。);
setScreen("DESK");
}, [updateMsg, isTut, accusationDone, visibleAdvs.length]);

const startCampaign = (mId, dRank) => {
foley.waxPress();
const cfg = ASSESSMENT_RANKS.find((r) => r.rank === dRank) || ASSESSMENT_RANKS[0];
const op = SPECIAL_OPS.find((s) => s.id === mId);
const { roster: initRoster, coreIds: cIds, reserveIds: rIds } = buildCampaignCast(op ? op.moleCount : 1);
const initCredit = op ? op.stamps : cfg.stamps;
const initEye = op ? op.startEye : 0;
setIsTut(false); setTutStep(0); setModeId(mId); setDiffRank(dRank);
setMaxDays(op ? op.days : 7); setGold(op ? op.startGold : cfg.startGold); setNetRevenue(0);
setCredit(initCredit); setMaxCredit(initCredit); setEye(initEye); setEyeBefore(initEye); setEyeLog([]);
setRecords([]); setRelics([]); setRoster(initRoster); setCoreIds(cIds); setReserveIds(rIds); setUnlockedReserveIds([]);
setAccusationDone(false); setAccusationOpen(false); setAccusationResult(null);
beginDay(1, mId, dRank, initEye, initRoster, save.totalClears);
};

const startTutorial = () => {
foley.paperFlip();
const tRoster = [
{ id: "t_lina", name: "リナ", role: "薬", rank: "D", fee: 9, traits: ["毒耐"], home: "王都郊外", hidden: "connected", inspected: false, status: "fresh", trust: 0, guardianUsed: false, line: "「毒の匂いはすぐ分かるわ」" },
{ id: "t_gareth", name: "ガレス", role: "盾", rank: "B", fee: 22, traits: ["対強"], home: "北坑道", hidden: null, inspected: false, status: "fresh", trust: 0, guardianUsed: false, line: "「盾なら任せろ」" },
{ id: "t_cecil", name: "セシル", role: "斥", rank: "D", fee: 11, traits: ["暗視"], home: "港湾", hidden: "fraud", inspected: false, status: "fresh", trust: 0, guardianUsed: false, line: "「夜道なら俺の庭だ」" },
{ id: "t_iris", name: "イリス", role: "祈", rank: "C", fee: 13, traits: ["浄化"], home: "教会区", hidden: null, inspected: false, status: "fresh", trust: 0, guardianUsed: false, line: "「穢れを祓うのが私の務めです」" },
];
setIsTut(true); setTutStep(1); setModeId("main"); setDiffRank(1);
setDay(1); setMaxDays(7); setGold(140); setCredit(4); setMaxCredit(4); setEye(0); setAp(3);
setSuppliesToday([]); setRelics([]); setRecords([]); setKeenHitsToday(0);
setRoster(tRoster); setCoreIds(["t_lina", "t_gareth", "t_cecil", "t_iris"]); setReserveIds([]); setUnlockedReserveIds([]);
setQuests([
{ id: "tq1", title: "北坑道：軌道確認", area: "北坑道", areaCode: "K", areaDisplay: "北坑道・軌道", dateDisplay: "1日目", headerStamp: "第7窓口・控-K-101", serialTamperIdx: -1, statusStamp: null, client: "採掘組合・書記官", clientStamp: "北坑道", rank: "D", reward: 45, rewardDisplaySuffix: "G", rewardTamperIdx: -1, rewardFootnote: "前託済", sealVariant: "normal", text: "軌道周辺の安全確認を手配ありたし。", isBait: false, baitRevealed: false, trueBaitRank: "D", trueBaitReward: 45, tags: [], revealedTags: [], isShady: false, shadyMemo: null, shadyRevealed: false, inspected: false, inspectedStamp: null, anomalies: {}, foundZones: [], missCount: 0, assignedIds: ["t_lina"], supplies: [], preppedTag: null, declined: false },
{ id: "tq2", title: "港湾：倉庫見回り", area: "港湾", areaCode: "P", areaDisplay: "港湾・桟橋", dateDisplay: "1日目", headerStamp: "第7窓口・控-K-104", serialTamperIdx: -1, statusStamp: null, client: "旧港湾組合・連絡係", clientStamp: "旧港湾組合", rank: "D", reward: 50, rewardDisplaySuffix: "G", rewardTamperIdx: -1, rewardFootnote: null, sealVariant: "upside_down", text: "桟橋の見回りをしてくれ。", isBait: false, baitRevealed: false, trueBaitRank: "D", trueBaitReward: 50, tags: [], revealedTags: [], isShady: true, shadyMemo: "港湾(P)なのにK-104", shadyRevealed: false, inspected: false, inspectedStamp: null, anomalies: { header_stamp: { kind: "shady", memo: "港湾(P)なのにK-104" }, seal: { kind: "shady", sealVariant: "upside_down", memo: SEAL_ANOMALIES.upside_down.memo } }, foundZones: [], missCount: 0, assignedIds: [], supplies: [], preppedTag: null, declined: false },
{ id: "tq3", title: "教会区：書庫点検", area: "教会区", areaCode: "C", areaDisplay: "教会区・書庫", dateDisplay: "1日目", headerStamp: "第7窓口・控-C-109", serialTamperIdx: -1, statusStamp: null, client: "教会区評議会", clientStamp: "教会区", rank: "C", reward: 65, rewardDisplaySuffix: "G", rewardTamperIdx: -1, rewardFootnote: null, sealVariant: "normal", text: "鏡を背に作業するよう申し送りあり。", isBait: false, baitRevealed: false, trueBaitRank: "C", trueBaitReward: 65, tags: ["curse"], revealedTags: [], isShady: false, shadyMemo: null, shadyRevealed: false, inspected: false, inspectedStamp: null, anomalies: { body: { kind: "hazard", tags: ["curse"], memo: "【呪い】を察知" } }, foundZones: [], missCount: 0, assignedIds: [], supplies: [], preppedTag: null, declined: false },
{ id: "tq4", title: "旧市街：市場巡回", area: "旧市街", areaCode: "O", areaDisplay: "旧市街・市場跡", dateDisplay: "1日目", headerStamp: "第7窓口・控-O-112", serialTamperIdx: -1, statusStamp: null, client: "旧市街自治会", clientStamp: "旧市街", rank: "E", reward: 35, rewardDisplaySuffix: "G", rewardTamperIdx: -1, rewardFootnote: "前託済", sealVariant: "normal", text: "市場跡の荷の無事を確認してほしい。", isBait: false, baitRevealed: false, trueBaitRank: "E", trueBaitReward: 35, tags: [], revealedTags: [], isShady: false, shadyMemo: null, shadyRevealed: false, inspected: false, inspectedStamp: null, anomalies: {}, foundZones: [], missCount: 0, assignedIds: [], supplies: [], preppedTag: null, declined: false },
]);
setSelIdx(0);
updateMsg("クロエ", "smug", "研修第1課：まずは【依頼2】を開いて控番号を確認しなさい。");
setScreen("DESK");
};

const activeTut = isTut ? TUT_STEPS[tutStep] : null;
const tutGuideRing = "ring-2 ring-[#2dd4bf] shadow-[0_0_14px_rgba(45,212,191,0.75)] bg-[#2dd4bf]/15";
const blockTutOffTarget = useCallback((hintText) => {
foley.spotMiss();
updateMsg("クロエ", "warn", hintText || (activeTut ? 研修中はまずここよ：${activeTut.text} : "案内に従いなさい。"));
}, [activeTut, updateMsg]);

const findQuestOfAdv = (id) => quests.findIndex((q) => q.assignedIds.includes(id));

const tapDocumentZone = (zoneKey) => {
if (!activeQuest || activeQuest.inspected || activeQuest.declined) return;
if (isTut && activeTut) {
if (activeTut.target === "header_stamp" && zoneKey !== "header_stamp") return blockTutOffTarget("今は【受付印・控番号】をタップしなさい。");
if (activeTut.target === "body" && zoneKey !== "body") return blockTutOffTarget("今は【本文】をタップしなさい。");
if (activeTut.target !== "header_stamp" && activeTut.target !== "body") return blockTutOffTarget();
}
if ((activeQuest.missCount || 0) >= 1 || activeQuest.foundZones.includes(zoneKey)) return;
const anom = activeQuest.anomalies?.[zoneKey];
if (anom) {
foley.spotHit();
fireBurst(anom.kind === "hazard" ? "#1e4a50" : "#8e2a2b");
showFloat(anom.kind === "hazard" ? "危険を察知！" : "不審を見抜いた！", anom.kind === "hazard" ? "#5eead4" : "#f59e0b");
const nextFound = [...activeQuest.foundZones, zoneKey];
const allFound = Object.keys(activeQuest.anomalies || {}).every((k) => nextFound.includes(k));
setQuests((prev) => prev.map((q, i) => i === selIdx ? {
...q, foundZones: nextFound,
revealedTags: anom.kind === "hazard" ? Array.from(new Set([...q.revealedTags, ...anom.tags])) : q.revealedTags,
shadyRevealed: q.shadyRevealed || anom.kind !== "hazard",
shadyMemo: anom.kind !== "hazard" ? anom.memo : q.shadyMemo,
inspected: allFound,
inspectedStamp: allFound ? (anom.kind === "hazard" ? "hazard" : "found") : q.inspectedStamp,
} : q));
setKeenHitsToday((c) => c + 1);
if (isTut && tutStep === 2 && selIdx === 1) setTutStep(3);
if (isTut && tutStep === 4 && selIdx === 2 && zoneKey === "body") setTutStep(5);
} else {
foley.spotMiss();
setShakeCard(true); setTimeout(() => setShakeCard(false), 260);
setQuests((prev) => prev.map((q, i) => i === selIdx ? { ...q, missCount: (q.missCount || 0) + 1 } : q));
updateMsg("クロエ", "warn", "そこは普通みたいね。続きは【調べる◆】で確かめなさい。");
}
};

const actInvestigate = () => {
if (!activeQuest || activeQuest.inspected || activeQuest.declined || !spendAp()) return;
foley.quillScratch();
setScanFx({ id: Date.now() }); setTimeout(() => setScanFx(null), 700);
const allKeys = Object.keys(activeQuest.anomalies || {});
setQuests((prev) => prev.map((q, i) => i === selIdx ? {
...q, inspected: true, inspectedStamp: q.isShady ? "found" : q.tags.length ? "hazard" : "clean",
revealedTags: [...q.tags], shadyRevealed: q.isShady, foundZones: allKeys,
} : q));
if (isTut && tutStep === 2 && selIdx === 1) setTutStep(3);
if (isTut && tutStep === 4 && selIdx === 2) setTutStep(5);
};

const actPrep = () => {
if (!activeQuest || activeQuest.preppedTag || activeQuest.declined || !activeQuest.revealedTags.length || !spendAp()) return;
const tag = activeQuest.revealedTags[0];
foley.slash();
setQuests((prev) => prev.map((q, i) => i === selIdx ? { ...q, preppedTag: tag } : q));
};

const actBackup = () => {
if (!remainingReserves.length || gold < backupUnlockCost) return;
const chosen = remainingReserves[0];
foley.coinClink();
setGold((g) => g - backupUnlockCost);
setNetRevenue((r) => r - backupUnlockCost);
setUnlockedReserveIds((p) => [...p, chosen.id]);
};

const buySupply = (s) => {
const cost = s.id === "tonic" && relics.includes("medbox") ? 20 : s.baseCost;
if (!activeQuest || activeQuest.declined || suppliesToday.includes(s.id) || suppliesToday.length >= 2 || gold < cost) return;
foley.coinClink();
setGold((g) => g - cost);
setSuppliesToday((p) => [...p, s.id]);
setQuests((prev) => prev.map((q, i) => i === selIdx ? { ...q, supplies: [...q.supplies, s.id === "tonic" ? "tonic_buff" : s.id] } : q));
setSupplyOpen(false);
};

const toggleDecline = () => {
if (!activeQuest) return;
if (isTut && activeTut && activeTut.target !== "decline") return blockTutOffTarget();
const next = !activeQuest.declined;
foley.stampThud();
setQuests((prev) => prev.map((q, i) => i === selIdx ? { ...q, declined: next, assignedIds: next ? [] : q.assignedIds } : q));
if (isTut && tutStep === 7 && selIdx === 1 && next) setTutStep(8);
};

const tapAdv = (adv) => {
if (isTut && activeTut) {
if (inspectMode && activeTut.target !== "inspect") return blockTutOffTarget();
if (!inspectMode && activeTut.target === "assign_q4" && (acceptedCount >= 3 || selIdx !== 3)) return blockTutOffTarget("【依頼4】を開いて編成しなさい。");
if (!inspectMode && activeTut.target === "adv_iris" && (selIdx !== 2 || adv.id !== "t_iris")) return blockTutOffTarget("【依頼3】にイリスを編成しなさい。");
}
if (inspectMode) {
if (adv.inspected || !spendAp()) return;
foley.quillScratch();
setRoster((prev) => prev.map((a) => a.id === adv.id ? { ...a, inspected: true } : a));
setInspectMode(false);
if (isTut && tutStep === 6) setTutStep(7);
return;
}
if (adv.status === "injured" || !activeQuest || activeQuest.declined) return;
const otherIdx = findQuestOfAdv(adv.id);
if (otherIdx !== -1 && otherIdx !== selIdx) return;
if (otherIdx === selIdx) {
setQuests((prev) => prev.map((q, i) => i === selIdx ? { ...q, assignedIds: q.assignedIds.filter((id) => id !== adv.id) } : q));
return;
}
if (activeQuest.assignedIds.length === 0 && isSlotFull) return;
if (activeQuest.assignedIds.length >= 2) return;
foley.assignPop(activeQuest.assignedIds.length + 1);
updateMsg(adv.name, "normal", getAdvMemoryLine(adv, activeQuest.assignedIds.length === 1 ? rosterMap[activeQuest.assignedIds[0]] : null));
setQuests((prev) => prev.map((q, i) => i === selIdx ? { ...q, assignedIds: [...q.assignedIds, adv.id] } : q));
if (isTut && tutStep === 5) setTutStep(6);
};

const closeDesk = () => {
if (!allDecided) return;
foley.waxPress();
if (isTut) { foley.fanfare(); setIsTut(false); setTutStep(0); setScreen("TITLE"); return; }

let nextCredit = credit, dGold = 0, dNet = 0;
const nextRecords = [...records];
const rows = quests.map((q) => {
  if (q.declined || q.assignedIds.length === 0) {
    const bonus = q.shadyRevealed && relics.includes("inkwell") ? 15 : 0;
    dGold += bonus; dNet += bonus;
    return { q, advs: [], stamp: "見送り", payLine: bonus ? `整理手当 +${bonus}G` : "報酬 0G", net: bonus, note: "見送った。" };
  }
  const advs = q.assignedIds.map((id) => rosterMap[id]).filter(Boolean);
  const fee = advs.reduce((s, a) => s + a.fee, 0);
  const ev = evaluateParty(q, advs, relics);
  if (ev.margin >= 0) {
    const gross = q.reward + (ev.margin >= 2 ? 20 : 0);
    const net = gross - fee;
    dGold += net; dNet += net;
    if (q.shadyRevealed) nextRecords.push(`証拠：${q.title}`);
    return { q, advs, stamp: ev.margin >= 2 ? "大成功" : "成功", payLine: `報酬 +${gross}G`, net, note: "完遂した。" };
  }
  nextCredit = Math.max(0, nextCredit - 1);
  setShakeDesk(true); setTimeout(() => setShakeDesk(false), 350);
  const net = -20 - fee;
  dGold += net; dNet += net;
  return { q, advs, stamp: "失敗", payLine: "賠償 -20G", net, note: "備えが及ばず信用印 -1。" };
});

setCredit(nextCredit); setGold((g) => Math.max(0, g + dGold)); setNetRevenue((r) => r + dNet); setRecords(nextRecords);
setEyeBefore(eye); setEyeLog([]); setDayBonuses([]); setReportRows(rows); setRevealedCount(0);
setScreen("REPORT");


};

const resolveAccusation = (id) => {
setAccusationDone(true); setAccusationOpen(false);
if (id === "skip") return;
const target = rosterMap[id];
if (target?.hidden === "collusion") {
setGold((g) => g + 30);
setAccusationResult({ title: 告発成功！ ${target.name}は内通者だった, body: "摘発報奨 +30G。" });
} else {
setCredit((c) => Math.max(0, c - 1));
setAccusationResult({ title: 告発失敗…… ${target?.name || ""}は無実, body: "信用印 -1。" });
}
};

const afterReport = () => {
if (credit <= 0) {
const end = ENDINGS.find((e) => e.id === "X01") || ENDINGS[0];
persistSave((p) => ({ ...p, unlockedEndings: Array.from(new Set([...p.unlockedEndings, end.id])) }));
setActiveEnding(end); setScreen("ENDING"); return;
}
if (day >= maxDays) {
const end = ENDINGS.find((e) => e.id === (modeId === "audit" ? "S01" : modeId === "prequel" ? "S03" : "T01")) || ENDINGS[0];
persistSave((p) => ({ ...p, unlockedEndings: Array.from(new Set([...p.unlockedEndings, end.id])), totalClears: p.totalClears + 1 }));
setActiveEnding(end); setScreen("ENDING"); return;
}
if (day === 2 || day === 4) {
const pool = DESK_RELICS.filter((r) => !relics.includes(r.id)).slice(0, 3);
if (pool.length) { setRelicOptions(pool); setScreen("RELIC_PICK"); return; }
}
beginDay(day + 1, modeId, diffRank, eye, roster, save.totalClears);
};

const assignedAdvs = activeQuest ? activeQuest.assignedIds.map((id) => rosterMap[id]).filter(Boolean) : [];
const canInspectDirectly = !!(activeQuest && !activeQuest.inspected && !activeQuest.declined && (activeQuest.missCount || 0) < 1);
const activeAutoSkipped = !!(activeQuest && isQuestAutoSkipped(activeQuest));

return (

);
}

class ErrorBoundary extends React.Component {
constructor(props) { super(props); this.state = { hasError: false }; }
static getDerivedStateFromError() { return { hasError: true }; }
render() {
if (this.state.hasError) {
return

;
}
return this.props.children;
}
}

export default function App() {
return ;
}
