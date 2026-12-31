import React, { useState, useEffect, useRef } from "react";

// ============================================================================
// RESULT SCREEN ― 七日間総合業務査定書（スクショ対応・称号・結末選択）
// ============================================================================
const GRADE_THEMES = {
  "SSS+++": {
    ring: "border-[#fffbeb] bg-gradient-to-br from-[#581c87] via-[#991b1b] to-[#facc15] text-[#fffbeb] ring-2 ring-[#fde047]/85 shadow-[0_0_34px_rgba(250,204,21,0.9),0_0_16px_rgba(244,114,182,0.55)]",
    badge: "bg-gradient-to-r from-[#6b21a8] via-[#b91c1c] to-[#f59e0b] text-[#fffbeb]",
    glow: "rgba(250, 204, 21, 0.72)",
    particles: ["#fef08a", "#facc15", "#f472b6", "#5eead4", "#ffffff"],
    particleCount: 22,
  },
  "SSS++": {
    ring: "border-[#fef9c3] bg-gradient-to-br from-[#7c1d20] via-[#d97706] to-[#fef08a] text-[#1d1815] ring-2 ring-[#facc15]/70 shadow-[0_0_30px_rgba(250,204,21,0.82)]",
    badge: "bg-gradient-to-r from-[#7c1d20] via-[#d97706] to-[#facc15] text-[#fffbeb]",
    glow: "rgba(250, 204, 21, 0.62)",
    particles: ["#fef08a", "#facc15", "#fb923c", "#5eead4"],
    particleCount: 18,
  },
  "SSS+": {
    ring: "border-[#fde047] bg-gradient-to-br from-[#8e2a2b] via-[#b88a3b] to-[#fde047] text-[#1d1815] shadow-[0_0_28px_rgba(250,204,21,0.75)]",
    badge: "bg-gradient-to-r from-[#8e2a2b] via-[#b88a3b] to-[#d97706] text-[#fff8e7]",
    glow: "rgba(250, 204, 21, 0.55)",
    particles: ["#fde047", "#f59e0b", "#f87171", "#5eead4"],
    particleCount: 16,
  },
  SSS: {
    ring: "border-[#facc15] bg-gradient-to-br from-[#7c1d20] via-[#b88a3b] to-[#facc15] text-[#fffbeb] shadow-[0_0_24px_rgba(250,204,21,0.65)]",
    badge: "bg-[#8e2a2b] text-[#fde047]",
    glow: "rgba(250, 204, 21, 0.45)",
    particles: ["#fde047", "#f59e0b", "#ef4444", "#5eead4"],
  },
  SS: {
    ring: "border-[#f59e0b] bg-gradient-to-br from-[#6e1c21] to-[#b88a3b] text-[#fff8e7] shadow-[0_0_20px_rgba(212,166,74,0.55)]",
    badge: "bg-[#9a3412] text-[#fde68a]",
    glow: "rgba(212, 166, 74, 0.4)",
    particles: ["#fbbf24", "#f59e0b", "#f87171"],
  },
  S: {
    ring: "border-[#2dd4bf] bg-gradient-to-br from-[#134e4a] to-[#1e4a50] text-[#ccfbf1] shadow-[0_0_18px_rgba(45,212,191,0.45)]",
    badge: "bg-[#1e4a50] text-[#5eead4]",
    glow: "rgba(45, 212, 191, 0.35)",
    particles: ["#5eead4", "#2dd4bf", "#facc15"],
  },
  A: {
    ring: "border-[#b88a3b] bg-[#8e2a2b] text-[#f5ecd7] shadow-[0_0_14px_rgba(142,42,43,0.45)]",
    badge: "bg-[#8e2a2b] text-[#f5ecd7]",
    glow: "rgba(184, 138, 59, 0.32)",
    particles: ["#d4a64a", "#f87171"],
  },
  B: {
    ring: "border-[#60a5fa] bg-[#1f3b5c] text-[#dbeafe] shadow-md",
    badge: "bg-[#1f3b5c] text-[#93c5fd]",
    glow: "rgba(96, 165, 250, 0.25)",
    particles: ["#93c5fd", "#d4a64a"],
  },
  C: {
    ring: "border-[#8a765c] bg-[#4a372a] text-[#f5ecd7] shadow-md",
    badge: "bg-[#5c4832] text-[#f5ecd7]",
    glow: "rgba(138, 118, 92, 0.22)",
    particles: ["#cbb899"],
  },
};

const TIER_STYLES = {
  legend: {
    card: "bg-gradient-to-r from-[#5c1618] via-[#7c2d12] to-[#92400e] border-[#facc15] text-[#fef9c3] shadow-[0_0_12px_rgba(250,204,21,0.4)]",
    tag: "bg-[#facc15] text-[#1d1815]",
    label: "伝説",
  },
  gold: {
    card: "bg-gradient-to-r from-[#3a2812] to-[#593c14] border-[#d4a64a] text-[#fde68a]",
    tag: "bg-[#d4a64a] text-[#1d1815]",
    label: "金印",
  },
  teal: {
    card: "bg-gradient-to-r from-[#133336] to-[#1e4a50] border-[#2dd4bf]/80 text-[#ccfbf1]",
    tag: "bg-[#2dd4bf] text-[#0f1f1e]",
    label: "翠印",
  },
  crimson: {
    card: "bg-gradient-to-r from-[#3c1518] to-[#5e1f24] border-[#f87171]/70 text-[#fee2e2]",
    tag: "bg-[#f87171] text-[#1d1815]",
    label: "朱印",
  },
};

const CAT_BADGE = {
  TRUTH: "bg-[#1e4a50] text-[#5eead4]",
  ORG: "bg-[#6e4c13] text-[#fde047]",
  CHLOE: "bg-[#8e2a2b] text-[#f5ecd7]",
  FIELD: "bg-[#256d49] text-[#f5ecd7]",
  SPEC: "bg-[#5f3382] text-[#e9d5ff]",
  CLOSE: "bg-[#4a372a] text-[#d6cfc7]",
};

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
  const [shotMode, setShotMode] = useState(false);
  const skippedRef = useRef(false);
  const timersRef = useRef([]);

  const addTimer = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  useEffect(() => {
    if (!result) return undefined;
    skippedRef.current = false;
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

      {/* Top action bar (hidden in screenshot mode) */}
      {!shotMode && (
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
                onClick={(e) => { e.stopPropagation(); foley?.paperFlip?.(); setShotMode(true); }}
                className="px-2.5 py-1 rounded-lg bg-[#2b2019] border border-[#b88a3b]/70 text-[#fde68a] text-[10px] font-black active:scale-95 transition"
              >
                スクショ用に飾る
              </button>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SCREENSHOT CERTIFICATE CARD                                          */}
      {/* ==================================================================== */}
      <section
        onClick={shotMode ? () => { foley?.paperFlip?.(); setShotMode(false); } : undefined}
        className={`paper-grain text-[#2e231c] rounded-2xl border-[2.5px] border-[#b88a3b] p-3.5 relative overflow-hidden shadow-2xl ${
          shotMode ? "my-auto cursor-pointer ring-4 ring-[#b88a3b]/35" : ""
        }`}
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
          {!shotMode && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); foley?.paperFlip?.(); setShowBreakdown((v) => !v); }}
              className="mt-2 pt-1.5 border-t border-[#3f3126] w-full flex items-center justify-between text-[9.5px] font-bold text-[#cbb899] hover:text-[#fde68a]"
            >
              <span>スコア内訳（資金・業務・検分・育成・特別）</span>
              <span>{showBreakdown ? "▲ 閉じる" : "▼ 見る"}</span>
            </button>
          )}
          {(showBreakdown || shotMode) && (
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

        {shotMode && (
          <div className="relative z-10 mt-2 text-center text-[9px] font-bold text-[#6e5844]">
            第七窓口 ― 7日間の業務査定記録（タップで元の画面へ戻る）
          </div>
        )}
      </section>

      {/* ==================================================================== */}
      {/* ENDING SELECTOR (MULTIPLE ELIGIBLE ENDINGS!)                         */}
      {/* ==================================================================== */}
      {!shotMode && endingsReady && (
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
    </div>
  );
}
