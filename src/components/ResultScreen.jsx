import React, { useState, useEffect, useRef, useCallback } from "react";

// ============================================================================
// RESULT SCREEN ― 七日間総合業務査定書（画像保存・X共有・称号・結末選択）
// ============================================================================
const SHARE_URL = "https://guild-counter-no7.vercel.app/";
const SHARE_HASHTAG = "#第七窓口";

const PORTRAIT_CHLOE = {
  normal: "/images/chloe_normal.webp",
  soft: "/images/chloe_normal.webp",
  smug: "/images/chloe_smug.webp",
  warn: "/images/chloe_warn.webp",
  think: "/images/chloe_think.webp",
  shock: "/images/chloe_shock.webp",
};

const PORTRAIT_CEDRIC = {
  normal: "/images/cedric_normal.webp",
  soft: "/images/cedric_soft.webp",
  warn: "/images/cedric_warn.webp",
  think: "/images/cedric_think.webp",
};

const GRADE_THEMES = {
  "SSS+++": {
    ring: "border-[#fffbeb] bg-gradient-to-br from-[#581c87] via-[#991b1b] to-[#facc15] text-[#fffbeb] ring-2 ring-[#fde047]/85 shadow-[0_0_34px_rgba(250,204,21,0.9),0_0_16px_rgba(244,114,182,0.55)]",
    badge: "bg-gradient-to-r from-[#6b21a8] via-[#b91c1c] to-[#f59e0b] text-[#fffbeb]",
    glow: "rgba(250, 204, 21, 0.72)",
    particles: ["#fef08a", "#facc15", "#f472b6", "#5eead4", "#ffffff"],
    particleCount: 22,
    canvasStops: ["#581c87", "#991b1b", "#facc15"],
    canvasBorder: "#fffbeb",
    canvasText: "#fffbeb",
  },
  "SSS++": {
    ring: "border-[#fef9c3] bg-gradient-to-br from-[#7c1d20] via-[#d97706] to-[#fef08a] text-[#1d1815] ring-2 ring-[#facc15]/70 shadow-[0_0_30px_rgba(250,204,21,0.82)]",
    badge: "bg-gradient-to-r from-[#7c1d20] via-[#d97706] to-[#facc15] text-[#fffbeb]",
    glow: "rgba(250, 204, 21, 0.62)",
    particles: ["#fef08a", "#facc15", "#fb923c", "#5eead4"],
    particleCount: 18,
    canvasStops: ["#7c1d20", "#d97706", "#fef08a"],
    canvasBorder: "#fef9c3",
    canvasText: "#1d1815",
  },
  "SSS+": {
    ring: "border-[#fde047] bg-gradient-to-br from-[#8e2a2b] via-[#b88a3b] to-[#fde047] text-[#1d1815] shadow-[0_0_28px_rgba(250,204,21,0.75)]",
    badge: "bg-gradient-to-r from-[#8e2a2b] via-[#b88a3b] to-[#d97706] text-[#fff8e7]",
    glow: "rgba(250, 204, 21, 0.55)",
    particles: ["#fde047", "#f59e0b", "#f87171", "#5eead4"],
    particleCount: 16,
    canvasStops: ["#8e2a2b", "#b88a3b", "#fde047"],
    canvasBorder: "#fde047",
    canvasText: "#1d1815",
  },
  SSS: {
    ring: "border-[#facc15] bg-gradient-to-br from-[#7c1d20] via-[#b88a3b] to-[#facc15] text-[#fffbeb] shadow-[0_0_24px_rgba(250,204,21,0.65)]",
    badge: "bg-[#8e2a2b] text-[#fde047]",
    glow: "rgba(250, 204, 21, 0.45)",
    particles: ["#fde047", "#f59e0b", "#ef4444", "#5eead4"],
    canvasStops: ["#7c1d20", "#b88a3b", "#facc15"],
    canvasBorder: "#facc15",
    canvasText: "#fffbeb",
  },
  SS: {
    ring: "border-[#f59e0b] bg-gradient-to-br from-[#6e1c21] to-[#b88a3b] text-[#fff8e7] shadow-[0_0_20px_rgba(212,166,74,0.55)]",
    badge: "bg-[#9a3412] text-[#fde68a]",
    glow: "rgba(212, 166, 74, 0.4)",
    particles: ["#fbbf24", "#f59e0b", "#f87171"],
    canvasStops: ["#6e1c21", "#b88a3b"],
    canvasBorder: "#f59e0b",
    canvasText: "#fff8e7",
  },
  S: {
    ring: "border-[#2dd4bf] bg-gradient-to-br from-[#134e4a] to-[#1e4a50] text-[#ccfbf1] shadow-[0_0_18px_rgba(45,212,191,0.45)]",
    badge: "bg-[#1e4a50] text-[#5eead4]",
    glow: "rgba(45, 212, 191, 0.35)",
    particles: ["#5eead4", "#2dd4bf", "#facc15"],
    canvasStops: ["#134e4a", "#1e4a50"],
    canvasBorder: "#2dd4bf",
    canvasText: "#ccfbf1",
  },
  A: {
    ring: "border-[#b88a3b] bg-[#8e2a2b] text-[#f5ecd7] shadow-[0_0_14px_rgba(142,42,43,0.45)]",
    badge: "bg-[#8e2a2b] text-[#f5ecd7]",
    glow: "rgba(184, 138, 59, 0.32)",
    particles: ["#d4a64a", "#f87171"],
    canvasStops: ["#8e2a2b", "#6e1c21"],
    canvasBorder: "#b88a3b",
    canvasText: "#f5ecd7",
  },
  B: {
    ring: "border-[#60a5fa] bg-[#1f3b5c] text-[#dbeafe] shadow-md",
    badge: "bg-[#1f3b5c] text-[#93c5fd]",
    glow: "rgba(96, 165, 250, 0.25)",
    particles: ["#93c5fd", "#d4a64a"],
    canvasStops: ["#1f3b5c", "#172d47"],
    canvasBorder: "#60a5fa",
    canvasText: "#dbeafe",
  },
  C: {
    ring: "border-[#8a765c] bg-[#4a372a] text-[#f5ecd7] shadow-md",
    badge: "bg-[#5c4832] text-[#f5ecd7]",
    glow: "rgba(138, 118, 92, 0.22)",
    particles: ["#cbb899"],
    canvasStops: ["#4a372a", "#3a2a1f"],
    canvasBorder: "#8a765c",
    canvasText: "#f5ecd7",
  },
};

const TIER_STYLES = {
  legend: {
    card: "bg-gradient-to-r from-[#5c1618] via-[#7c2d12] to-[#92400e] border-[#facc15] text-[#fef9c3] shadow-[0_0_12px_rgba(250,204,21,0.4)]",
    tag: "bg-[#facc15] text-[#1d1815]",
    label: "伝説",
    canvasBg: "#6e1c1a",
    canvasBorder: "#facc15",
    canvasText: "#fef9c3",
    canvasTagBg: "#facc15",
    canvasTagText: "#1d1815",
  },
  gold: {
    card: "bg-gradient-to-r from-[#3a2812] to-[#593c14] border-[#d4a64a] text-[#fde68a]",
    tag: "bg-[#d4a64a] text-[#1d1815]",
    label: "金印",
    canvasBg: "#4a3214",
    canvasBorder: "#d4a64a",
    canvasText: "#fde68a",
    canvasTagBg: "#d4a64a",
    canvasTagText: "#1d1815",
  },
  teal: {
    card: "bg-gradient-to-r from-[#133336] to-[#1e4a50] border-[#2dd4bf]/80 text-[#ccfbf1]",
    tag: "bg-[#2dd4bf] text-[#0f1f1e]",
    label: "翠印",
    canvasBg: "#183e43",
    canvasBorder: "#2dd4bf",
    canvasText: "#ccfbf1",
    canvasTagBg: "#2dd4bf",
    canvasTagText: "#0f1f1e",
  },
  crimson: {
    card: "bg-gradient-to-r from-[#3c1518] to-[#5e1f24] border-[#f87171]/70 text-[#fee2e2]",
    tag: "bg-[#f87171] text-[#1d1815]",
    label: "朱印",
    canvasBg: "#4e1a1e",
    canvasBorder: "#f87171",
    canvasText: "#fee2e2",
    canvasTagBg: "#f87171",
    canvasTagText: "#1d1815",
  },
};

const CANVAS_RANK_COLORS = {
  E: { bg: "#3f3a36", fg: "#d6cfc7" },
  D: { bg: "#244732", fg: "#86efac" },
  C: { bg: "#1f3b5c", fg: "#93c5fd" },
  B: { bg: "#44265c", fg: "#d8b4fe" },
  A: { bg: "#6e4c13", fg: "#fde047" },
  S: { bg: "#8e2a2b", fg: "#fff8e7" },
};

const CAT_BADGE = {
  TRUTH: "bg-[#1e4a50] text-[#5eead4]",
  ORG: "bg-[#6e4c13] text-[#fde047]",
  CHLOE: "bg-[#8e2a2b] text-[#f5ecd7]",
  FIELD: "bg-[#256d49] text-[#f5ecd7]",
  SPEC: "bg-[#5f3382] text-[#e9d5ff]",
  CLOSE: "bg-[#4a372a] text-[#d6cfc7]",
};

// ============================================================================
// CANVAS EXPORT & SHARE HELPERS (ZERO EXTERNAL DEPENDENCIES)
// ============================================================================
const SERIF_FONT = '"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", Georgia, serif';
const SANS_FONT = '"Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans JP", system-ui, sans-serif';

function drawRoundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function truncateText(ctx, text, maxWidth) {
  const str = String(text || "");
  if (ctx.measureText(str).width <= maxWidth) return str;
  let out = "";
  for (let i = 0; i < str.length; i += 1) {
    const next = out + str[i];
    if (ctx.measureText(`${next}…`).width > maxWidth) break;
    out = next;
  }
  return `${out}…`;
}

function wrapJapaneseText(ctx, text, maxWidth, maxLines = 3) {
  const str = String(text || "").replace(/\n/g, " ");
  const lines = [];
  let current = "";
  for (let i = 0; i < str.length; i += 1) {
    const ch = str[i];
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch;
      if (lines.length === maxLines - 1) {
        const rest = str.slice(i);
        lines.push(truncateText(ctx, rest, maxWidth));
        return lines;
      }
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function loadImageSafe(src, timeoutMs = 2500) {
  return new Promise((resolve) => {
    if (!src || typeof Image === "undefined") {
      resolve(null);
      return;
    }
    const img = new Image();
    let settled = false;
    const done = (val) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };
    const timer = setTimeout(() => done(null), timeoutMs);
    img.crossOrigin = "anonymous";
    img.onload = () => {
      clearTimeout(timer);
      done(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      done(null);
    };
    img.src = src;
  });
}

function buildShareText(result) {
  if (!result) return `${SHARE_HASHTAG}\n${SHARE_URL}`;
  const m = result.metrics || {};
  const gradeCode = result.grade?.code || "B";
  const headline = result.headlineTitle?.name ? `《${result.headlineTitle.name}》` : "";
  const recTag = result.isNewRecord ? "（NEW RECORD!）" : "";
  const lines = [
    `『第七窓口』${result.modeTitle || "通常業務"} ${result.cleared ? "完遂" : "記録"}！`,
    `総合評価：${gradeCode} ${headline}`.trim(),
    `スコア：${(result.score || 0).toLocaleString()}pt${recTag}`,
    `大成功${m.greatWins || 0}回・慧眼${m.keenTotal || 0}回・証拠${m.recordsCount || 0}件${m.fails === 0 && result.cleared ? "・無敗" : ""}`,
    "",
    SHARE_HASHTAG,
    SHARE_URL,
  ];
  return lines.join("\n");
}

async function renderResultCardPng(result) {
  const W = 1200;
  const H = 675;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const gradeCode = result.grade?.code || "B";
  const theme = GRADE_THEMES[gradeCode] || GRADE_THEMES.B;
  const m = result.metrics || {};
  const mood = result.grade?.mood || (result.isPrequel ? "soft" : "smug");
  const portraitSrc = result.isPrequel
    ? (PORTRAIT_CEDRIC[mood] || PORTRAIT_CEDRIC.normal)
    : (PORTRAIT_CHLOE[mood] || PORTRAIT_CHLOE.normal);

  const portraitImg = await loadImageSafe(portraitSrc);

  // 1. Outer Dark Desk Frame
  const deskGrad = ctx.createLinearGradient(0, 0, 0, H);
  deskGrad.addColorStop(0, "#231c18");
  deskGrad.addColorStop(0.5, "#1b1511");
  deskGrad.addColorStop(1, "#130f0c");
  ctx.fillStyle = deskGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle top/bottom brass edge lines
  ctx.strokeStyle = "rgba(184, 138, 59, 0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, W - 16, H - 16);

  // 2. Parchment Card
  const px = 22;
  const py = 22;
  const pw = W - 44;
  const ph = H - 44;
  const paperGrad = ctx.createLinearGradient(px, py, px, py + ph);
  paperGrad.addColorStop(0, "#f8f1e2");
  paperGrad.addColorStop(1, "#efe3c6");

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 6;
  drawRoundRect(ctx, px, py, pw, ph, 20);
  ctx.fillStyle = paperGrad;
  ctx.fill();
  ctx.restore();

  drawRoundRect(ctx, px, py, pw, ph, 20);
  ctx.strokeStyle = "#b88a3b";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Inner double border
  drawRoundRect(ctx, px + 10, py + 10, pw - 20, ph - 20, 14);
  ctx.strokeStyle = "rgba(184, 138, 59, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Corner brass rivets
  const rivets = [
    [px + 20, py + 20],
    [px + pw - 20, py + 20],
    [px + 20, py + ph - 20],
    [px + pw - 20, py + ph - 20],
  ];
  ctx.fillStyle = "rgba(184, 138, 59, 0.6)";
  rivets.forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  const leftX = 52;
  const rightEdge = 1148;

  // 3. Header Section (y: 44..136)
  // Badges
  let bx = leftX;
  const drawPill = (text, bg, fg, yPos, fontSize = 13, padX = 10, height = 24) => {
    ctx.font = `900 ${fontSize}px ${SANS_FONT}`;
    const tw = ctx.measureText(text).width;
    const w = tw + padX * 2;
    drawRoundRect(ctx, bx, yPos, w, height, 6);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textBaseline = "middle";
    ctx.fillText(text, bx + padX, yPos + height / 2 + 0.5);
    bx += w + 8;
  };

  drawPill("第七窓口・業務査定書", "#2e231c", "#f2d086", 46, 13, 10, 24);
  drawPill(result.modeTitle || "通常業務", "#8e2a2b", "#f5ecd7", 46, 13, 10, 24);
  if (result.isNewRecord) {
    drawPill("★ NEW RECORD", "#facc15", "#1d1815", 46, 12, 9, 24);
  }

  // Headline title
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#5c1618";
  ctx.font = `900 28px ${SERIF_FONT}`;
  const headlineStr = result.headlineTitle?.name
    ? `《${result.headlineTitle.name}》`
    : "《第七窓口の守り手》";
  ctx.fillText(truncateText(ctx, headlineStr, 930), leftX, 104);

  // Subtitle
  ctx.fillStyle = "#6e5844";
  ctx.font = `700 13.5px ${SANS_FONT}`;
  const subInfo = `${result.cleared ? "七日間の任期を完遂" : "任期満了・査察報告"} ／ 証拠 ${m.recordsCount || 0}件・残信用 ${m.credit ?? 0}/${m.maxCredit ?? 4}`;
  ctx.fillText(subInfo, leftX, 128);

  // Divider line under header (stops before stamp)
  ctx.strokeStyle = "#c8b89b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftX, 141);
  ctx.lineTo(1012, 141);
  ctx.stroke();

  // BIG GRADE STAMP (center = 1084, 92, r = 54)
  ctx.save();
  ctx.translate(1084, 92);
  ctx.rotate((-10 * Math.PI) / 180);

  ctx.shadowColor = theme.glow || "rgba(184, 138, 59, 0.45)";
  ctx.shadowBlur = 18;
  const sealGrad = ctx.createLinearGradient(-54, -54, 54, 54);
  const stops = theme.canvasStops || ["#8e2a2b", "#6e1c21"];
  stops.forEach((col, i) => {
    sealGrad.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), col);
  });
  ctx.beginPath();
  ctx.arc(0, 0, 54, 0, Math.PI * 2);
  ctx.fillStyle = sealGrad;
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.lineWidth = 4;
  ctx.strokeStyle = theme.canvasBorder || "#fde047";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, Math.PI * 2);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "rgba(255, 250, 235, 0.55)";
  ctx.stroke();

  ctx.fillStyle = theme.canvasText || "#fffbeb";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.font = `900 10.5px ${SANS_FONT}`;
  ctx.fillText("総合評価", 0, -28);

  if (gradeCode.includes("+")) {
    const base = gradeCode.replace(/\+/g, "");
    const pluses = gradeCode.slice(base.length);
    const baseSize = pluses.length >= 3 ? 23 : pluses.length === 2 ? 25 : 28;
    const plusSize = pluses.length >= 3 ? 14 : pluses.length === 2 ? 16 : 19;
    ctx.font = `900 ${baseSize}px ${SERIF_FONT}`;
    const bw = ctx.measureText(base).width;
    ctx.font = `900 ${plusSize}px ${SANS_FONT}`;
    const pw2 = ctx.measureText(pluses).width;
    const totalW = bw + pw2 + 1;
    ctx.textAlign = "left";
    ctx.font = `900 ${baseSize}px ${SERIF_FONT}`;
    ctx.fillText(base, -totalW / 2, 2);
    ctx.font = `900 ${plusSize}px ${SANS_FONT}`;
    ctx.fillText(pluses, -totalW / 2 + bw + 1, 1);
    ctx.textAlign = "center";
  } else {
    const fz = gradeCode.length >= 3 ? 30 : 34;
    ctx.font = `900 ${fz}px ${SERIF_FONT}`;
    ctx.fillText(gradeCode, 0, 2);
  }

  ctx.font = `900 11px ${SANS_FONT}`;
  ctx.fillText(result.grade?.title || "", 0, 28);
  ctx.restore();
  ctx.textAlign = "left";

  // 4. MIDDLE LEFT COLUMN (x: 52..648, w=596)
  const leftW = 596;

  // 4A. Score Hero Box (y: 154..348, h=194)
  drawRoundRect(ctx, leftX, 154, leftW, 194, 14);
  ctx.fillStyle = "#1d1815";
  ctx.fill();
  ctx.strokeStyle = "#b88a3b";
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = "#cbb899";
  ctx.font = `900 12px ${SANS_FONT}`;
  ctx.textBaseline = "alphabetic";
  ctx.fillText("総合査定スコア", leftX + 18, 178);

  // Score number
  ctx.fillStyle = "#fde047";
  ctx.font = `900 42px ${SERIF_FONT}`;
  const scoreStr = (result.score || 0).toLocaleString();
  ctx.fillText(scoreStr, leftX + 18, 222);
  const scoreW = ctx.measureText(scoreStr).width;
  ctx.fillStyle = "#d4a64a";
  ctx.font = `900 16px ${SANS_FONT}`;
  ctx.fillText("pt", leftX + 18 + scoreW + 6, 220);

  // Multiplier & best score (right aligned inside hero box)
  ctx.textAlign = "right";
  ctx.fillStyle = "#cbb899";
  ctx.font = `700 13px ${SANS_FONT}`;
  const multVal = `×${(result.multiplier || 1).toFixed(2)}`;
  ctx.fillText(`査定倍率 ${multVal}`, leftX + leftW - 18, 194);
  if ((result.prevBestScore || 0) > 0) {
    ctx.fillStyle = result.isNewRecord ? "#5eead4" : "#a69278";
    ctx.font = `700 11.5px ${SANS_FONT}`;
    const bestLine = result.isNewRecord
      ? `前回記録 +${((result.score || 0) - result.prevBestScore).toLocaleString()}pt`
      : `最高記録 ${result.prevBestScore.toLocaleString()}pt`;
    ctx.fillText(bestLine, leftX + leftW - 18, 216);
  }
  ctx.textAlign = "left";

  // Divider inside hero box
  ctx.strokeStyle = "#3f3126";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftX + 16, 234);
  ctx.lineTo(leftX + leftW - 16, 234);
  ctx.stroke();

  // Score breakdown 5 rows
  const breakdown = result.breakdown || [];
  breakdown.slice(0, 5).forEach((row, idx) => {
    const ry = 254 + idx * 19;
    ctx.fillStyle = "#f5ecd7";
    ctx.font = `900 11.5px ${SANS_FONT}`;
    ctx.fillText(row.label, leftX + 18, ry);
    ctx.fillStyle = "#cbb899";
    ctx.font = `600 11px ${SANS_FONT}`;
    ctx.fillText(truncateText(ctx, row.detail, 385), leftX + 82, ry);
    ctx.textAlign = "right";
    ctx.fillStyle = "#fde68a";
    ctx.font = `900 12px monospace`;
    ctx.fillText(`+${(row.pts || 0).toLocaleString()}`, leftX + leftW - 18, ry);
    ctx.textAlign = "left";
  });

  // 4B. 6 Key Metrics Tiles (y: 358..490, 3x2)
  const metricTiles = [
    { label: "最終所持金", val: `${m.gold ?? 0}G`, sub: `純利益 ${(m.netRevenue ?? 0) >= 0 ? `+${m.netRevenue ?? 0}` : m.netRevenue}G`, accent: "#8a5a12" },
    { label: "大成功 / 成功", val: `${m.greatWins ?? 0} / ${m.solved ?? 0}`, sub: m.fails === 0 ? "★ 7日間無敗" : `失敗 ${m.fails}・負傷 ${m.injuredTotal}`, accent: "#1e4a50" },
    { label: "慧眼的中", val: `${m.keenTotal ?? 0}回`, sub: `満点日 ${m.perfectDays ?? 0}日`, accent: "#1e4a50" },
    { label: "収集証拠", val: `${m.recordsCount ?? 0}件`, sub: m.finalCleared ? "★ 最終案件突破" : "最終案件未突破", accent: "#8e2a2b" },
    { label: "内通査問", val: m.accusationSucceeded ? "摘発成功" : "未摘発", sub: `特別依頼 ${m.rareClearedRun ?? 0}件`, accent: m.accusationSucceeded ? "#256d49" : "#6e5844" },
    { label: "昇格 / 目", val: `${m.promotionsTotal ?? 0}回`, sub: `最終 本部の目 ${m.eye ?? 0}/5`, accent: "#5f3382" },
  ];
  const tileGap = 8;
  const tileW = (leftW - tileGap * 2) / 3;
  const tileH = 62;
  metricTiles.forEach((tile, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const tx = leftX + col * (tileW + tileGap);
    const ty = 358 + row * (tileH + tileGap);
    drawRoundRect(ctx, tx, ty, tileW, tileH, 10);
    ctx.fillStyle = "#efe3c6";
    ctx.fill();
    ctx.strokeStyle = "#d4c4a6";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#6e5844";
    ctx.font = `700 10.5px ${SANS_FONT}`;
    ctx.fillText(tile.label, tx + tileW / 2, ty + 16);

    ctx.fillStyle = tile.accent;
    ctx.font = `900 19px ${SERIF_FONT}`;
    ctx.fillText(tile.val, tx + tileW / 2, ty + 38);

    ctx.fillStyle = "#5c4832";
    ctx.font = `700 10px ${SANS_FONT}`;
    ctx.fillText(truncateText(ctx, tile.sub, tileW - 14), tx + tileW / 2, ty + 54);
  });
  ctx.textAlign = "left";

  // 5. MIDDLE RIGHT COLUMN (x: 664..1148, w=484)
  const rightX = 664;
  const rightW = rightEdge - rightX;

  // 5A. Earned Titles Box (y: 154..332, h=178)
  drawRoundRect(ctx, rightX, 154, rightW, 178, 14);
  ctx.fillStyle = "rgba(239, 227, 198, 0.72)";
  ctx.fill();
  ctx.strokeStyle = "#d4c4a6";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = "#8e2a2b";
  ctx.font = `900 13px ${SANS_FONT}`;
  ctx.fillText(`★ 獲得称号（${(result.titles || []).length}件）`, rightX + 14, 176);

  ctx.textAlign = "right";
  ctx.fillStyle = "#6e5844";
  ctx.font = `700 11px ${SANS_FONT}`;
  ctx.fillText(
    `通算コレクション ${result.totalUnlockedTitles ?? 0}/${result.totalTitlesCount ?? 0}`,
    rightX + rightW - 14,
    176
  );
  ctx.textAlign = "left";

  // Title pills wrapped neatly inside (rightX+14 .. rightX+rightW-14, y: 188..320)
  const titles = result.titles || [];
  let curX = rightX + 14;
  let curY = 188;
  const pillH = 26;
  const maxBoxX = rightX + rightW - 14;
  const maxBoxY = 320;
  let renderedTitles = 0;

  for (let i = 0; i < titles.length; i += 1) {
    const t = titles[i];
    const ts = TIER_STYLES[t.tier] || TIER_STYLES.teal;
    ctx.font = `900 10px ${SANS_FONT}`;
    const tagW = ctx.measureText(ts.label).width + 10;
    ctx.font = `900 12px ${SANS_FONT}`;
    const nameW = ctx.measureText(t.name).width;
    const newW = t.isNew ? 34 : 0;
    const pillW = Math.min(rightW - 28, tagW + nameW + newW + 20);

    if (curX + pillW > maxBoxX && curX > rightX + 14) {
      curX = rightX + 14;
      curY += pillH + 7;
    }
    if (curY + pillH > maxBoxY) {
      const rem = titles.length - renderedTitles;
      if (rem > 0) {
        const remText = `＋他${rem}件`;
        ctx.font = `900 11px ${SANS_FONT}`;
        const rw = ctx.measureText(remText).width + 16;
        drawRoundRect(ctx, maxBoxX - rw, maxBoxY - 22, rw, 20, 6);
        ctx.fillStyle = "#5c4832";
        ctx.fill();
        ctx.fillStyle = "#f5ecd7";
        ctx.textBaseline = "middle";
        ctx.fillText(remText, maxBoxX - rw + 8, maxBoxY - 12);
        ctx.textBaseline = "alphabetic";
      }
      break;
    }

    drawRoundRect(ctx, curX, curY, pillW, pillH, 7);
    ctx.fillStyle = ts.canvasBg;
    ctx.fill();
    ctx.strokeStyle = ts.canvasBorder;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Tier tag inside pill
    drawRoundRect(ctx, curX + 5, curY + 4, tagW, pillH - 8, 4);
    ctx.fillStyle = ts.canvasTagBg;
    ctx.fill();
    ctx.fillStyle = ts.canvasTagText;
    ctx.font = `900 10px ${SANS_FONT}`;
    ctx.textBaseline = "middle";
    ctx.fillText(ts.label, curX + 10, curY + pillH / 2 + 0.5);

    // Title name
    ctx.fillStyle = ts.canvasText;
    ctx.font = `900 12px ${SANS_FONT}`;
    ctx.fillText(t.name, curX + 10 + tagW, curY + pillH / 2 + 0.5);

    if (t.isNew) {
      const nx = curX + pillW - 34;
      drawRoundRect(ctx, nx, curY + 5, 29, pillH - 10, 4);
      ctx.fillStyle = "#ef4444";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 9px ${SANS_FONT}`;
      ctx.fillText("NEW", nx + 3.5, curY + pillH / 2 + 0.5);
    }
    ctx.textBaseline = "alphabetic";
    curX += pillW + 6;
    renderedTitles += 1;
  }

  // 5B. Final Roster Box (y: 342..490, h=148)
  drawRoundRect(ctx, rightX, 342, rightW, 148, 14);
  ctx.fillStyle = "rgba(239, 227, 198, 0.72)";
  ctx.fill();
  ctx.strokeStyle = "#d4c4a6";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = "#5c4832";
  ctx.font = `900 12.5px ${SANS_FONT}`;
  ctx.fillText("最終稼働メンバー", rightX + 14, 364);

  const rosterList = (result.rosterSummary || []).slice(0, 6);
  const rCols = 2;
  const rGapX = 8;
  const rGapY = 6;
  const rCardW = (rightW - 28 - rGapX) / rCols;
  const rCardH = 32;
  rosterList.forEach((a, idx) => {
    const col = idx % rCols;
    const row = Math.floor(idx / rCols);
    const rx = rightX + 14 + col * (rCardW + rGapX);
    const ry = 374 + row * (rCardH + rGapY);

    drawRoundRect(ctx, rx, ry, rCardW, rCardH, 8);
    ctx.fillStyle = "#2b2019";
    ctx.fill();
    ctx.strokeStyle = "#5a4637";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const rc = CANVAS_RANK_COLORS[a.rank] || CANVAS_RANK_COLORS.E;
    drawRoundRect(ctx, rx + 7, ry + 6, 22, 20, 5);
    ctx.fillStyle = rc.bg;
    ctx.fill();
    ctx.fillStyle = rc.fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `900 12px ${SANS_FONT}`;
    ctx.fillText(a.rank || "E", rx + 18, ry + 16.5);

    ctx.textAlign = "left";
    ctx.fillStyle = "#f5ecd7";
    ctx.font = `800 13px ${SANS_FONT}`;
    ctx.fillText(truncateText(ctx, a.name, 108), rx + 35, ry + 16.5);

    const trust = Math.max(0, Math.min(5, a.trust || 0));
    ctx.textAlign = "right";
    ctx.font = `900 11px ${SANS_FONT}`;
    ctx.fillStyle = "#facc15";
    const filledStars = "★".repeat(trust);
    const emptyStars = "☆".repeat(5 - trust);
    const emptyW = ctx.measureText(emptyStars).width;
    ctx.fillStyle = "#5a4637";
    ctx.fillText(emptyStars, rx + rCardW - 8, ry + 16.5);
    ctx.fillStyle = "#facc15";
    ctx.fillText(filledStars, rx + rCardW - 8 - emptyW, ry + 16.5);
  });
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // 6. BOTTOM COMMENT CARD (Chloe / Cedric) (y: 502..616, h=114)
  const commY = 502;
  const commH = 114;
  drawRoundRect(ctx, leftX, commY, rightEdge - leftX, commH, 14);
  ctx.fillStyle = "#211914";
  ctx.fill();
  ctx.strokeStyle = "rgba(184, 138, 59, 0.72)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Portrait frame (88x88)
  const pSize = 88;
  const pX = leftX + 14;
  const pY = commY + 13;
  ctx.save();
  drawRoundRect(ctx, pX, pY, pSize, pSize, 12);
  ctx.fillStyle = "#181310";
  ctx.fill();
  ctx.clip();
  if (portraitImg) {
    ctx.imageSmoothingEnabled = false;
    const iw = portraitImg.naturalWidth || portraitImg.width;
    const ih = portraitImg.naturalHeight || portraitImg.height;
    const scale = Math.max(pSize / iw, pSize / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = pX + (pSize - dw) / 2;
    const dy = pY;
    ctx.drawImage(portraitImg, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = "#b88a3b";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `900 30px ${SERIF_FONT}`;
    ctx.fillText(result.isPrequel ? "セ" : "ク", pX + pSize / 2, pY + pSize / 2);
  }
  ctx.restore();

  drawRoundRect(ctx, pX, pY, pSize, pSize, 12);
  ctx.strokeStyle = result.isPrequel ? "#2dd4bf" : "#b88a3b";
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Speaker badge
  const speakerName = result.isPrequel ? "セドリック" : "クロエ";
  const spX = pX + pSize + 16;
  const spY = commY + 14;
  ctx.font = `900 12px ${SANS_FONT}`;
  const spW = ctx.measureText(speakerName).width + 18;
  drawRoundRect(ctx, spX, spY, spW, 22, 6);
  ctx.fillStyle = result.isPrequel ? "#1e4a50" : "#8e2a2b";
  ctx.fill();
  ctx.fillStyle = "#f5ecd7";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(speakerName, spX + 9, spY + 11.5);

  // Comment body (up to 3 wrapped lines)
  const commentText = result.isPrequel
    ? (result.grade?.commentCedric || "")
    : (result.grade?.commentChloe || "");
  ctx.fillStyle = "#f5ecd7";
  ctx.font = `700 16px ${SERIF_FONT}`;
  ctx.textBaseline = "alphabetic";
  const wrapped = wrapJapaneseText(ctx, commentText, rightEdge - spX - 18, 3);
  wrapped.forEach((line, li) => {
    ctx.fillText(line, spX, commY + 58 + li * 23);
  });

  // 7. FOOTER (y: 636)
  ctx.fillStyle = "#6e5844";
  ctx.font = `900 12.5px ${SANS_FONT}`;
  ctx.fillText(`第七窓口 ― 業務査定記録  ${SHARE_HASHTAG}`, leftX, 638);
  ctx.textAlign = "right";
  ctx.font = `700 12px monospace`;
  ctx.fillText(SHARE_URL, rightEdge, 638);
  ctx.textAlign = "left";

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Canvas toBlob returned null"));
    }, "image/png");
  });
}

export default function ResultScreen({
  result,
  AnimatedChloe,
  CedricPortrait,
  Icon,
  RANK_STYLES,
  ENDING_CATS,
  foley,
  onSelectEnding,
}) {
  const [displayScore, setDisplayScore] = useState(0);
  const [stampShown, setStampShown] = useState(false);
  const [cardShake, setCardShake] = useState(false);
  const [shownTitles, setShownTitles] = useState(0);
  const [endingsReady, setEndingsReady] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);

  const [exportBusy, setExportBusy] = useState(false);
  const [actionMsg, setActionMsg] = useState(null);
  const [previewImgUrl, setPreviewImgUrl] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [canNativeFileShare, setCanNativeFileShare] = useState(false);

  const cachedBlobRef = useRef(null);
  const cachedResultRef = useRef(null);
  const previewUrlRef = useRef(null);
  const skippedRef = useRef(false);
  const timersRef = useRef([]);

  const addTimer = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  useEffect(() => {
    try {
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        typeof File === "function"
      ) {
        const probe = new File([new Uint8Array([1])], "result.png", { type: "image/png" });
        setCanNativeFileShare(Boolean(navigator.canShare({ files: [probe] })));
      }
    } catch {
      setCanNativeFileShare(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!result) return undefined;
    skippedRef.current = false;
    cachedBlobRef.current = null;
    cachedResultRef.current = result;
    setActionMsg(null);
    setPreviewOpen(false);
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreviewImgUrl(null);

    setDisplayScore(0);
    setStampShown(false);
    setCardShake(false);
    setShownTitles(0);
    setEndingsReady(false);

    foley?.paperFlip?.();

    const target = result.score || 0;
    const duration = 900;
    const startAt = performance.now();
    let rafId = null;
    let lastTickSound = 0;

    const tick = (now) => {
      if (skippedRef.current) return;
      const t = Math.min(1, (now - startAt) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayScore(Math.round(target * eased));
      if (now - lastTickSound > 110 && t < 0.96) {
        lastTickSound = now;
        foley?.coinClink?.();
      }
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayScore(target);
      }
    };
    rafId = requestAnimationFrame(tick);

    // Stage 2: Stamp slam!
    addTimer(() => {
      if (skippedRef.current) return;
      setStampShown(true);
      setCardShake(true);
      if (["SSS+++", "SSS++", "SSS+", "SSS", "SS", "S"].includes(result.grade?.code)) {
        foley?.fanfare?.();
      } else {
        foley?.waxPress?.();
      }
      addTimer(() => setCardShake(false), 320);
    }, 980);

    // Stage 3: Titles pop in one by one
    const titlesLen = (result.titles || []).length;
    for (let i = 0; i < titlesLen; i += 1) {
      addTimer(() => {
        if (skippedRef.current) return;
        setShownTitles(i + 1);
        const t = result.titles[i];
        if (t?.tier === "legend" || t?.isNew) {
          foley?.matchChime?.();
        } else {
          foley?.assignPop?.((i % 2) + 1);
        }
      }, 1420 + i * 140);
    }

    // Stage 4: Endings selector ready
    addTimer(() => {
      if (skippedRef.current) return;
      setEndingsReady(true);
    }, 1520 + titlesLen * 140);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];
    };
  }, [result, foley]);

  const ensureCardBlob = useCallback(async () => {
    if (cachedBlobRef.current && cachedResultRef.current === result) {
      return cachedBlobRef.current;
    }
    const blob = await renderResultCardPng(result);
    cachedBlobRef.current = blob;
    cachedResultRef.current = result;
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    const url = URL.createObjectURL(blob);
    previewUrlRef.current = url;
    setPreviewImgUrl(url);
    return blob;
  }, [result]);

  const makeFileName = () => {
    const g = (result?.grade?.code || "B").replace(/\+/g, "plus");
    return `seventh_window_${g}_${result?.score || 0}pt.png`;
  };

  const triggerDownload = (blob) => {
    const url = previewUrlRef.current || URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = makeFileName();
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    if (!previewUrlRef.current) {
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }
  };

  const handleSaveImage = async (e) => {
    if (e) e.stopPropagation();
    if (exportBusy || !result) return;
    setExportBusy(true);
    setActionMsg(null);
    try {
      const blob = await ensureCardBlob();
      const isTouch =
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(pointer: coarse)").matches;
      foley?.matchChime?.();
      if (isTouch) {
        setPreviewOpen(true);
        setActionMsg("画像を生成しました。長押しまたは下の保存ボタンで保存できます。");
      } else {
        triggerDownload(blob);
        setActionMsg("査定書カードをPNG画像で保存しました！");
      }
    } catch {
      foley?.spotMiss?.();
      setActionMsg("画像の生成に失敗しました。もう一度お試しください。");
    } finally {
      setExportBusy(false);
    }
  };

  const handleOpenPreview = async (e) => {
    if (e) e.stopPropagation();
    if (exportBusy || !result) return;
    setExportBusy(true);
    try {
      await ensureCardBlob();
      foley?.paperFlip?.();
      setPreviewOpen(true);
    } catch {
      foley?.spotMiss?.();
      setActionMsg("画像の生成に失敗しました。");
    } finally {
      setExportBusy(false);
    }
  };

  const handleCopyImage = async () => {
    if (exportBusy || !result) return false;
    try {
      const blob = await ensureCardBlob();
      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof navigator.clipboard.write === "function" &&
        typeof ClipboardItem === "function"
      ) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        return true;
      }
    } catch {
      // clipboard image copy unsupported or blocked
    }
    return false;
  };

  const handleNativeShare = async (e) => {
    if (e) e.stopPropagation();
    if (exportBusy || !result) return;
    setExportBusy(true);
    setActionMsg(null);
    try {
      const blob = await ensureCardBlob();
      const file = new File([blob], makeFileName(), { type: "image/png" });
      const text = buildShareText(result);
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "第七窓口 ― 業務査定書",
          text,
          files: [file],
        });
        foley?.matchChime?.();
        setActionMsg("共有シートを開きました！");
      } else {
        setPreviewOpen(true);
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        setActionMsg("共有を完了できませんでした。画像保存またはX投稿をお試しください。");
      }
    } finally {
      setExportBusy(false);
    }
  };

  const handleShareX = async (e) => {
    if (e) e.stopPropagation();
    if (exportBusy || !result) return;
    setExportBusy(true);
    setActionMsg(null);
    try {
      const blob = await ensureCardBlob();
      const copied = await handleCopyImage();
      const shareText = buildShareText(result);
      const intentUrl = `https://x.com/intent/post?text=${encodeURIComponent(shareText)}`;

      if (!copied) {
        triggerDownload(blob);
      }
      foley?.matchChime?.();
      window.open(intentUrl, "_blank", "noopener,noreferrer");
      setActionMsg(
        copied
          ? "画像をクリップボードにコピーしました！ Xの投稿欄で貼り付け（Ctrl+V / ⌘+V）できます。"
          : "画像をダウンロードしました！ 開いたX投稿画面へ画像を添付して投稿できます。"
      );
    } catch {
      const shareText = buildShareText(result);
      window.open(`https://x.com/intent/post?text=${encodeURIComponent(shareText)}`, "_blank", "noopener,noreferrer");
    } finally {
      setExportBusy(false);
    }
  };

  if (!result) return null;

  const revealAllNow = () => {
    if (endingsReady) return;
    skippedRef.current = true;
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
    setDisplayScore(result.score || 0);
    setStampShown(true);
    setShownTitles((result.titles || []).length);
    setEndingsReady(true);
    foley?.stampThud?.();
  };

  const gradeCode = result.grade?.code || "B";
  const theme = GRADE_THEMES[gradeCode] || GRADE_THEMES.B;
  const catMap = {};
  (ENDING_CATS || []).forEach((c) => { catMap[c.id] = c.label; });
  const m = result.metrics || {};
  const eligible = result.eligibleEndings || [];
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <div
      className="flex-1 flex flex-col p-3 overflow-y-auto relative"
      onClick={!endingsReady ? revealAllNow : undefined}
    >
      <style>{`
        @keyframes resStampImpact {
          0% { transform: scale(2.6) rotate(-26deg); opacity: 0; }
          62% { transform: scale(0.92) rotate(-10deg); opacity: 1; }
          80% { transform: scale(1.06) rotate(-12deg); opacity: 1; }
          100% { transform: scale(1) rotate(-11deg); opacity: 1; }
        }
        @keyframes resTitlePop {
          0% { transform: translateY(10px) scale(0.86); opacity: 0; }
          70% { transform: translateY(-2px) scale(1.03); opacity: 1; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        @keyframes resBurstDot {
          0% { transform: translate(0, 0) scale(1.1); opacity: 1; }
          100% { transform: translate(var(--rx), var(--ry)) scale(0); opacity: 0; }
        }
        @keyframes resShimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes resCardShake {
          0%, 100% { transform: translate(0, 0); }
          20% { transform: translate(-3px, 2px); }
          45% { transform: translate(3px, -2px); }
          70% { transform: translate(-2px, 1px); }
        }
      `}</style>

      {/* Top header bar */}
      <div className="flex items-center justify-between mb-2 shrink-0">
        <span className="text-[10px] font-black tracking-[0.2em] text-[#b88a3b]">
          CAMPAIGN ASSESSMENT
        </span>
        <div className="flex items-center gap-1.5">
          {!endingsReady && (
            <span className="text-[9.5px] text-[#a69278] animate-pulse">タップで演出スキップ</span>
          )}
          {endingsReady && (
            <button
              type="button"
              disabled={exportBusy}
              onClick={handleOpenPreview}
              className="px-2 py-0.5 rounded-lg bg-[#2b2019] hover:bg-[#3a2c22] border border-[#5a4637] text-[#cbb899] text-[9.5px] font-bold active:scale-95 transition disabled:opacity-50"
            >
              共有カード確認
            </button>
          )}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* CERTIFICATE CARD                                                     */}
      {/* ==================================================================== */}
      <section
        className="paper-grain text-[#2e231c] rounded-2xl border-[2.5px] border-[#b88a3b] p-3.5 relative overflow-hidden shadow-2xl"
        style={{
          boxShadow: stampShown ? `0 0 28px ${theme.glow}, 0 12px 30px rgba(0,0,0,0.65)` : undefined,
          animation: cardShake ? "resCardShake 0.3s ease-out" : undefined,
        }}
      >
        {/* Inner decorative border */}
        <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-[#b88a3b]/40" />

        {/* Header */}
        <div className="relative z-10 flex items-start justify-between gap-2 pb-2 mb-2 border-b-2 border-[#c8b89b]">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-1.5 py-0.5 rounded bg-[#2e231c] text-[#f2d086] text-[9px] font-black tracking-wider">
                第七窓口・業務査定書
              </span>
              <span className="px-1.5 py-0.5 rounded bg-[#8e2a2b] text-[#f5ecd7] text-[9px] font-black">
                {result.modeTitle}
              </span>
            </div>
            {result.headlineTitle && (
              <div className="mt-1.5 font-serif font-black text-[15px] leading-tight text-[#5c1618] tracking-wide">
                《{result.headlineTitle.name}》
              </div>
            )}
            <div className="text-[9.5px] font-bold text-[#6e5844] mt-0.5">
              {result.cleared ? "七日間の任期を完遂" : "任期満了・査察報告"} ／ 証拠 {m.recordsCount}件・残信用 {m.credit}/{m.maxCredit}
            </div>
          </div>

          {/* BIG GRADE STAMP */}
          <div className="relative shrink-0 w-[86px] h-[74px] flex items-center justify-center">
            {stampShown ? (
              <>
                {!prefersReducedMotion && (
                  <div className="pointer-events-none absolute inset-0 z-0 overflow-visible">
                    {Array.from({ length: theme.particleCount || 14 }).map((_, pi, arr) => {
                      const ang = (Math.PI * 2 * pi) / arr.length;
                      const dist = 34 + (pi % 3) * 14;
                      return (
                        <span
                          key={pi}
                          className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full opacity-0"
                          style={{
                            backgroundColor: theme.particles[pi % theme.particles.length],
                            "--rx": `${Math.cos(ang) * dist}px`,
                            "--ry": `${Math.sin(ang) * dist}px`,
                            animation: "resBurstDot 0.65s ease-out forwards",
                          }}
                        />
                      );
                    })}
                  </div>
                )}
                <div
                  className={`relative z-10 w-[78px] h-[78px] rounded-full border-[3px] flex flex-col items-center justify-center select-none ${theme.ring}`}
                  style={{ animation: "resStampImpact 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards" }}
                >
                  <span className="text-[7.5px] font-black tracking-widest opacity-85 leading-none">総合評価</span>
                  {gradeCode.includes("+") ? (() => {
                    const base = gradeCode.replace(/\+/g, "");
                    const pluses = gradeCode.slice(base.length);
                    const baseCls = pluses.length >= 3 ? "text-[17px]" : pluses.length === 2 ? "text-[19px]" : "text-[21px]";
                    const plusCls = pluses.length >= 3 ? "text-[10.5px] tracking-[-0.06em]" : pluses.length === 2 ? "text-[12px] tracking-[-0.04em]" : "text-[14px]";
                    return (
                      <span className="font-serif font-black leading-none tracking-tight mt-0.5 inline-flex items-baseline justify-center">
                        <span className={baseCls}>{base}</span>
                        <span className={`${plusCls} font-sans font-black ml-[0.5px]`}>{pluses}</span>
                      </span>
                    );
                  })() : (
                    <span className={`font-serif font-black leading-none tracking-tight mt-0.5 ${gradeCode.length >= 3 ? "text-[22px]" : "text-[24px]"}`}>
                      {gradeCode}
                    </span>
                  )}
                  <span className="text-[7.5px] font-black leading-none mt-0.5 opacity-95">
                    {result.grade?.title}
                  </span>
                </div>
              </>
            ) : (
              <div className="w-[70px] h-[70px] rounded-full border-2 border-dashed border-[#c8b89b] flex items-center justify-center text-[9px] font-black text-[#a69278]">
                査定中…
              </div>
            )}
          </div>
        </div>

        {/* SCORE HERO BANNER */}
        <div className="relative z-10 rounded-xl bg-[#1d1815] text-[#f5ecd7] border-2 border-[#b88a3b] px-3 py-2.5 mb-2.5 overflow-hidden">
          {result.isNewRecord && stampShown && !prefersReducedMotion && (
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                background: "linear-gradient(110deg, transparent 30%, rgba(250,204,21,0.85) 50%, transparent 70%)",
                backgroundSize: "200% 100%",
                animation: "resShimmer 2.4s linear infinite",
              }}
            />
          )}
          <div className="relative flex items-end justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9.5px] font-black text-[#cbb899] tracking-wider">総合査定スコア</span>
                {result.isNewRecord && stampShown && (
                  <span className="px-1.5 py-0.5 rounded bg-[#facc15] text-[#1d1815] text-[8.5px] font-black shadow animate-pulse">
                    ★ NEW RECORD
                  </span>
                )}
              </div>
              <div className="font-serif font-black text-[28px] leading-none text-[#fde047] tracking-tight mt-0.5 tabular-nums">
                {displayScore.toLocaleString()}
                <span className="text-xs text-[#d4a64a] ml-1 font-sans">pt</span>
              </div>
            </div>
            <div className="text-right text-[9.5px] font-bold text-[#cbb899] leading-tight">
              <div>査定倍率 <span className="text-[#5eead4] font-black">×{result.multiplier.toFixed(2)}</span></div>
              {result.prevBestScore > 0 && (
                <div className="text-[8.5px] opacity-80 mt-0.5">
                  {result.isNewRecord
                    ? `前回記録 +${(result.score - result.prevBestScore).toLocaleString()}pt`
                    : `最高記録 ${result.prevBestScore.toLocaleString()}pt`}
                </div>
              )}
            </div>
          </div>

          {/* Toggleable breakdown */}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); foley?.paperFlip?.(); setShowBreakdown((v) => !v); }}
            className="mt-2 pt-1.5 border-t border-[#3f3126] w-full flex items-center justify-between text-[9.5px] font-bold text-[#cbb899] hover:text-[#fde68a]"
          >
            <span>スコア内訳（資金・業務・検分・育成・特別）</span>
            <span>{showBreakdown ? "▲ 閉じる" : "▼ 見る"}</span>
          </button>
          {showBreakdown && (
            <div className="mt-1.5 pt-1.5 border-t border-[#3f3126]/80 grid grid-cols-1 gap-0.5 text-[9.5px]">
              {(result.breakdown || []).map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2">
                  <span className="text-[#cbb899] truncate">
                    <span className="text-[#f5ecd7] font-black mr-1">{row.label}</span>
                    <span className="text-[8.5px] opacity-80">{row.detail}</span>
                  </span>
                  <span className="font-mono font-black text-[#fde68a] shrink-0">+{row.pts.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* KEY METRICS GRID (6 tiles) */}
        <div className="relative z-10 grid grid-cols-3 gap-1.5 mb-2.5">
          {[
            { label: "最終所持金", val: `${m.gold}G`, sub: `純利益 ${m.netRevenue >= 0 ? `+${m.netRevenue}` : m.netRevenue}G`, accent: "text-[#8a5a12]" },
            { label: "大成功 / 成功", val: `${m.greatWins} / ${m.solved}`, sub: m.fails === 0 ? "★ 7日間無敗" : `失敗 ${m.fails}・負傷 ${m.injuredTotal}`, accent: "text-[#1e4a50]" },
            { label: "慧眼的中", val: `${m.keenTotal}回`, sub: `満点日 ${m.perfectDays}日`, accent: "text-[#1e4a50]" },
            { label: "収集証拠", val: `${m.recordsCount}件`, sub: m.finalCleared ? "★ 最終案件突破" : "最終案件未突破", accent: "text-[#8e2a2b]" },
            { label: "内通査問", val: m.accusationSucceeded ? "摘発成功" : "未摘発", sub: `特別依頼 ${m.rareClearedRun}件`, accent: m.accusationSucceeded ? "text-[#256d49]" : "text-[#6e5844]" },
            { label: "昇格 / 目", val: `${m.promotionsTotal}回`, sub: `最終 本部の目 ${m.eye}/5`, accent: "text-[#5f3382]" },
          ].map((tile) => (
            <div key={tile.label} className="rounded-xl bg-[#efe3c6] border border-[#d4c4a6] px-2 py-1.5 text-center">
              <div className="text-[8px] font-bold text-[#6e5844] leading-none">{tile.label}</div>
              <div className={`font-serif font-black text-[14px] leading-tight mt-0.5 ${tile.accent}`}>{tile.val}</div>
              <div className="text-[7.5px] font-bold text-[#5c4832] leading-tight mt-0.5 truncate">{tile.sub}</div>
            </div>
          ))}
        </div>

        {/* EARNED TITLES (DOPAMINE POP-IN!) */}
        <div className="relative z-10 mb-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-black text-[#8e2a2b] tracking-wide">
              ★ 獲得称号（{result.titles?.length || 0}件）
            </span>
            <span className="text-[8.5px] font-bold text-[#6e5844]">
              通算コレクション {result.totalUnlockedTitles}/{result.totalTitlesCount}
            </span>
          </div>
          <div className="flex flex-wrap gap-1">
            {(result.titles || []).slice(0, shownTitles).map((t) => {
              const ts = TIER_STYLES[t.tier] || TIER_STYLES.teal;
              return (
                <div
                  key={t.id}
                  title={t.desc}
                  className={`px-2 py-1 rounded-lg border text-[9.5px] font-black flex items-center gap-1 shadow-sm ${ts.card}`}
                  style={{ animation: "resTitlePop 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards" }}
                >
                  <span className={`px-1 rounded text-[7.5px] font-black leading-tight ${ts.tag}`}>
                    {ts.label}
                  </span>
                  <span>{t.name}</span>
                  {t.isNew && (
                    <span className="px-1 rounded bg-[#ef4444] text-white text-[7px] font-black leading-tight">
                      NEW
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* FINAL ROSTER STRIP */}
        {result.rosterSummary?.length > 0 && (
          <div className="relative z-10 mb-2.5 pt-2 border-t border-[#d4c4a6]">
            <div className="text-[8.5px] font-black text-[#6e5844] mb-1">最終稼働メンバー</div>
            <div className="flex flex-wrap gap-1">
              {result.rosterSummary.map((a) => {
                const rStyle = RANK_STYLES[a.rank] || RANK_STYLES.E;
                return (
                  <span
                    key={a.id}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#2b2019] text-[#f5ecd7] text-[8.5px] font-bold border border-[#5a4637]"
                  >
                    <span className={`px-1 rounded text-[8px] font-black ${rStyle.dark}`}>{a.rank}</span>
                    <span>{a.name}</span>
                    <span className="text-[#facc15] text-[7.5px] tracking-tighter">
                      {"★".repeat(a.trust || 0)}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* CHLOE / CEDRIC GRADE COMMENT */}
        <div className="relative z-10 rounded-xl bg-[#211914] text-[#f5ecd7] border border-[#b88a3b]/55 p-2 flex items-center gap-2.5">
          {result.isPrequel ? (
            <CedricPortrait mood={result.grade?.mood || "soft"} size="sm" />
          ) : (
            <AnimatedChloe mood={result.grade?.mood || "smug"} size="sm" />
          )}
          <div className="min-w-0 flex-1">
            <span className={`inline-block px-1.5 rounded text-[8.5px] font-black mb-0.5 ${result.isPrequel ? "bg-[#1e4a50]" : "bg-[#8e2a2b]"}`}>
              {result.isPrequel ? "セドリック" : "クロエ"}
            </span>
            <p className="text-[11px] font-serif leading-snug text-[#f5ecd7]">
              {result.isPrequel ? result.grade?.commentCedric : result.grade?.commentChloe}
            </p>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* IMAGE SAVE & X SHARE BAR                                             */}
      {/* ==================================================================== */}
      {endingsReady && (
        <section className="mt-2.5 space-y-1.5" style={{ animation: "resTitlePop 0.28s ease-out forwards" }}>
          <div className={`grid gap-1.5 ${canNativeFileShare ? "grid-cols-3" : "grid-cols-2"}`}>
            <button
              type="button"
              disabled={exportBusy}
              onClick={handleSaveImage}
              className="min-h-[40px] px-2.5 py-2 rounded-xl bg-[#2b2019] hover:bg-[#3a2c22] border-2 border-[#b88a3b] text-[#fde68a] font-black text-[11px] flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition disabled:opacity-50"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>{exportBusy ? "生成中…" : "画像で保存"}</span>
            </button>

            {canNativeFileShare && (
              <button
                type="button"
                disabled={exportBusy}
                onClick={handleNativeShare}
                className="min-h-[40px] px-2.5 py-2 rounded-xl bg-[#1e4a50] hover:bg-[#255b62] border-2 border-[#2dd4bf]/80 text-[#ccfbf1] font-black text-[11px] flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition disabled:opacity-50"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                <span>画像つき共有</span>
              </button>
            )}

            <button
              type="button"
              disabled={exportBusy}
              onClick={handleShareX}
              className="min-h-[40px] px-2.5 py-2 rounded-xl bg-[#111111] hover:bg-[#222222] border-2 border-[#d4a64a]/80 text-[#f5ecd7] font-black text-[11px] flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition disabled:opacity-50"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span>Xで共有</span>
            </button>
          </div>

          {actionMsg && (
            <div className="px-2.5 py-1.5 rounded-lg bg-[#181310] border border-[#2dd4bf]/50 text-[10px] font-bold text-[#5eead4] flex items-center justify-between gap-2">
              <span className="leading-snug">{actionMsg}</span>
              <button
                type="button"
                onClick={handleOpenPreview}
                className="px-2 py-0.5 rounded bg-[#2b2019] border border-[#5a4637] text-[#fde68a] text-[9px] font-black shrink-0"
              >
                画像を見る
              </button>
            </div>
          )}
        </section>
      )}

      {/* ==================================================================== */}
      {/* ENDING SELECTOR (MULTIPLE ELIGIBLE ENDINGS!)                         */}
      {/* ==================================================================== */}
      {endingsReady && (
        <section className="mt-3 pb-4" style={{ animation: "resTitlePop 0.3s ease-out forwards" }}>
          <div className="flex items-center justify-between mb-1.5 px-0.5">
            <h3 className="font-serif font-black text-sm text-[#fde68a]">
              {eligible.length > 1
                ? `到達した結末を選ぶ（全${eligible.length}件該当）`
                : "到達した結末"}
            </h3>
            {eligible.filter((e) => e.isNew).length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#8e2a2b] border border-[#facc15]/70 text-[#fde047] text-[9.5px] font-black">
                未回収 {eligible.filter((e) => e.isNew).length}件あり
              </span>
            )}
          </div>

          {eligible.length > 1 && (
            <p className="text-[10.5px] text-[#cbb899] mb-2 px-0.5 leading-snug">
              今回の働きで複数の結末条件を満たしました。見届けたい結末を1つ選んでください（未回収を上に並べています）。
            </p>
          )}

          <div className="space-y-1.5">
            {eligible.map((end, idx) => (
              <button
                key={end.id}
                type="button"
                onClick={() => { foley?.waxPress?.(); onSelectEnding(end.id); }}
                className={`w-full p-2.5 rounded-xl border-2 text-left transition active:scale-[0.98] flex items-center justify-between gap-2.5 ${
                  end.isNew
                    ? "bg-gradient-to-r from-[#2e1e18] to-[#3a2618] border-[#facc15] hover:border-[#fef08a] shadow-[0_0_12px_rgba(250,204,21,0.22)]"
                    : "bg-[#231b16] border-[#5a4637] hover:border-[#b88a3b]"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-black ${CAT_BADGE[end.cat] || "bg-[#4a372a] text-[#f5ecd7]"}`}>
                      {catMap[end.cat] || end.cat}
                    </span>
                    <span className="font-serif font-black text-[13px] text-[#f5ecd7] truncate">
                      {end.title}
                    </span>
                    {end.isNew ? (
                      <span className="px-1.5 py-0.2 rounded bg-[#facc15] text-[#1d1815] text-[8px] font-black">
                        NEW
                      </span>
                    ) : (
                      <span className="text-[8.5px] font-bold text-[#8a765c]">回収済</span>
                    )}
                    {idx === 0 && eligible.length > 1 && (
                      <span className="text-[8px] font-black text-[#2dd4bf]">★ おすすめ</span>
                    )}
                  </div>
                  <div className="text-[9.5px] text-[#cbb899] mt-0.5 truncate">
                    {end.hint}
                  </div>
                </div>
                <span className="px-2.5 py-1.5 rounded-lg bg-[#8e2a2b] border border-[#b88a3b] text-[#f5ecd7] text-[10px] font-black shrink-0">
                  結末へ →
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ==================================================================== */}
      {/* GENERATED IMAGE PREVIEW / SAVE MODAL (MOBILE & PC)                   */}
      {/* ==================================================================== */}
      {previewOpen && previewImgUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="w-full max-w-[540px] bg-[#211914] border-2 border-[#b88a3b] rounded-2xl p-3.5 shadow-2xl space-y-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#3f3126] pb-2">
              <div>
                <div className="text-[9.5px] font-black text-[#2dd4bf]">共有用 業務査定書カード（1200×675 PNG）</div>
                <div className="text-[10.5px] font-bold text-[#cbb899]">スマホは画像を長押しでも写真フォルダへ保存できます</div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="w-7 h-7 rounded-lg bg-[#181310] border border-[#5a4637] text-[#f5ecd7] flex items-center justify-center shrink-0"
              >
                {Icon ? <Icon name="x" className="w-4 h-4" /> : "×"}
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-[#b88a3b]/60 bg-[#14100e]">
              <img
                src={previewImgUrl}
                alt="第七窓口 業務査定書"
                className="w-full h-auto block select-auto"
              />
            </div>

            <div className={`grid gap-2 ${canNativeFileShare ? "grid-cols-3" : "grid-cols-2"}`}>
              <button
                type="button"
                onClick={async () => {
                  const blob = await ensureCardBlob();
                  triggerDownload(blob);
                  foley?.coinClink?.();
                  setActionMsg("PNG画像をダウンロードしました！");
                }}
                className="min-h-[38px] rounded-xl bg-[#b88a3b] hover:bg-[#c99b49] text-[#1d1815] font-black text-xs active:scale-95 transition"
              >
                PNG保存
              </button>
              {canNativeFileShare && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="min-h-[38px] rounded-xl bg-[#1e4a50] hover:bg-[#255b62] border border-[#2dd4bf]/70 text-[#ccfbf1] font-black text-xs active:scale-95 transition"
                >
                  画像つき共有
                </button>
              )}
              <button
                type="button"
                onClick={handleShareX}
                className="min-h-[38px] rounded-xl bg-[#111111] hover:bg-[#222222] border border-[#d4a64a]/80 text-[#f5ecd7] font-black text-xs active:scale-95 transition"
              >
                Xで投稿
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
