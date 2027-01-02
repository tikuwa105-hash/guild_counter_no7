import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import "./styles/global.css";
import { foley, safeLoadSave, safeWriteSave } from "./audio/foley";
import {
  ENDING_CATS,
  ENDINGS,
  SCENE_IMAGES,
  getEveningStory,
  getMorningStory,
} from "./data/story";
import { preloadImages } from "./utils/imageLoader";
import {
  AREAS,
  ASSESSMENT_RANKS,
  DANGER_TAGS,
  RANK_REWARD_RANGES,
  RARE_DOCS,
  RARE_TIER_META,
  SEAL_ANOMALIES,
  SPECIAL_OPS,
  STAMP_LABELS,
  TRAIT_TO_TAG,
  WATCHLIST_ORGS,
  clamp,
  rankVal,
  buildChloeNuance,
  checkDispatchRequirement,
  generateDayQuests,
  getDailyUpkeep,
} from "./data/quests";
import {
  HIDDEN_TRAITS,
  RANK_STYLES,
  RANK_UP_NEED,
  applyAdvRankUp,
  buildCampaignCast,
  calcAdvFeeBreakdown,
  calcRankExpGain,
  createAceAdventurer,
  estimatePartyVisible,
  evaluateParty,
  formatFailureReason,
  getAdvMemoryLine,
  getAdvTonicLine,
  getAdvTrustMeta,
  reconcileMoleDeductions,
} from "./data/roster";
import TitleScreen from "./components/TitleScreen";
import SceneCard from "./components/SceneCard";
import EndingScreen from "./components/EndingScreen";
import CodexScreen from "./components/CodexScreen";
import ResultScreen from "./components/ResultScreen";

// ============================================================================
// INLINE SVGs, SOLID 58x58 WAX SEAL & CALM ANIMATED CHLOE
// ============================================================================
function Icon({ name, className = "w-4 h-4" }) {
  const p = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
  };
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

function ClientApprovalStamp({ variant = "北坑道", size = 26 }) {
  if (variant === "none") {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 select-none" aria-label="承認印なし">
        <circle cx="16" cy="16" r="12.5" fill="rgba(122, 92, 58, 0.05)" stroke="rgba(116, 86, 52, 0.3)" strokeWidth="1" />
        <text x="16" y="19.5" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="rgba(116, 86, 52, 0.36)">印</text>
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
    <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 select-none" style={{ opacity: isVoid ? 0.72 : 0.92 }}>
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

const CHLOE_IMAGES = {
  normal: "/images/chloe_normal.webp",
  soft: "/images/chloe_normal.webp",
  smug: "/images/chloe_smug.webp",
  warn: "/images/chloe_warn.webp",
  think: "/images/chloe_think.webp",
  shock: "/images/chloe_shock.webp",
};

const CEDRIC_IMAGES = {
  normal: "/images/cedric_normal.webp",
  soft: "/images/cedric_soft.webp",
  warn: "/images/cedric_warn.webp",
  think: "/images/cedric_think.webp",
};

const AnimatedChloe = React.memo(function AnimatedChloe({ mood = "normal", shockOnce = false, size = "md", onClick }) {
  const dim = size === "lg" ? "w-28 h-28" : "w-16 h-16 desk-portrait";
  const imgSrc = CHLOE_IMAGES[mood] || CHLOE_IMAGES.normal;
  return (
    <div
      onClick={onClick}
      className={`relative ${dim} rounded-2xl overflow-hidden border-2 border-[#b88a3b] bg-[#1d1815] shadow-md shrink-0 ${
        shockOnce ? "chloe-shock-bump" : "chloe-calm-idle"
      } ${onClick ? "cursor-pointer" : ""}`}
    >
      <img src={imgSrc} alt="クロエ" className="w-full h-full object-cover object-top pixel-art select-none" draggable={false} />
    </div>
  );
});

const CedricPortrait = React.memo(function CedricPortrait({ mood = "normal", size = "sm", onClick }) {
  const dim = size === "lg" ? "w-28 h-28" : "w-16 h-16 desk-portrait";
  const imgSrc = CEDRIC_IMAGES[mood] || CEDRIC_IMAGES.normal;
  return (
    <div
      onClick={onClick}
      className={`${dim} rounded-2xl overflow-hidden border-2 border-[#2dd4bf] bg-[#181310] shadow-md shrink-0 ${
        onClick ? "cursor-pointer" : ""
      }`}
    >
      <img src={imgSrc} alt="セドリック" className="w-full h-full object-cover object-top pixel-art select-none" draggable={false} />
    </div>
  );
});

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

function getPaperAreaClass(area, dispRank = "E", isFinal = false) {
  const areaCls =
    area === "北坑道"
      ? "paper-area-north"
      : area === "港湾"
      ? "paper-area-port"
      : area === "旧市街"
      ? "paper-area-old"
      : area === "教会区"
      ? "paper-area-church"
      : area === "王都郊外"
      ? "paper-area-suburb"
      : "";
  const tierCls =
    isFinal || dispRank === "S"
      ? "paper-tier-s"
      : dispRank === "A"
      ? "paper-tier-a"
      : dispRank === "B"
      ? "paper-tier-b"
      : "";
  return `${areaCls} ${tierCls}`.trim();
}

const TUT_TOTAL_STEPS = 18;
const TUT_STEPS = {
  1: {
    target: "tab1",
    text: "① 光っている【依頼2】タブをタップして開きましょう。",
    chloe: "毎朝4件届くけど、受けられるのは3件までよ。まずは【依頼2】を開いて、書類の検分手順を覚えなさい。",
  },
  2: {
    target: "rules_btn",
    text: "② 右上の【？ 基準】を押して、港湾のコード（P）や印の基準を確認しましょう。",
    chloe: "最初は基準表を見るのが近道よ。港湾は「P」、番号帯は「100番台」――【？ 基準】をタップして確認しなさい。",
  },
  3: {
    target: "rules_close",
    text: "③ 基準表の【×】を押して書類へ戻りましょう。",
    chloe: "基準は頭に入ったわね。右上の×で基準表を閉じて、実際の書類を見比べましょ。",
  },
  4: {
    target: "header_stamp",
    text: "④ 右上の【受付印・控番号】をタップして偽造を見抜きましょう（PなのにK-104）。",
    chloe: "現場は港湾（P）なのに控番号が「K-104」よ！ 怪しい箇所を直接タップすれば、APを使わずに見抜けるわ。",
  },
  5: {
    target: "seal",
    text: "⑤ 右下の【封蝋】をタップして、逆さまの押し跡も見抜きましょう。",
    chloe: "封蝋も怪しいわね。紋章が上下逆さまになってるでしょ？ 複数箇所に偽造が隠れていることもあるからタップして押さえなさい。",
  },
  6: {
    target: "decline",
    text: "⑥ 不審な【依頼2】は【断る】を押して、安全に却下しましょう。",
    chloe: "偽造を見抜いたまま通すと本部の目が厳しくなるわ。ここは【断る】で却下印を押して、安全に見送りなさい。",
  },
  7: {
    target: "tab2",
    text: "⑦ 次は【依頼3】タブをタップして、危険タグの読み方を学びましょう。",
    chloe: "却下完了ね。次は【依頼3】を開いて、本文に隠れた「危険の匂わせ」を読む練習よ。",
  },
  8: {
    target: "body",
    text: "⑧ 【本文】をタップして、隠れた危険【呪い】を察知しましょう。",
    chloe: "「鏡を背にして作業」――これが【呪い】の匂わせよ。本文をタップして、危険タグを表に出しなさい。",
  },
  9: {
    target: "adv_iris",
    text: "⑨ 呪い対策（浄化）を持つ【イリス】をタップし、「際どい」見立てを確認しましょう。",
    chloe: "まずは【イリス（浄化）】を編成してね。ランクや対策がギリギリだと見立ては「際どい」になるわ――上振れはあるけど油断禁物よ。",
  },
  10: {
    target: "adv_gareth_duo",
    text: "⑩ 二人組にするため【ガレス】も足し、見立てが「余裕」へ変わるのを確かめましょう。",
    chloe: "二人組にすると相方ランクに応じた戦力が足され、連携や縁も効くの。見立てが「際どい→余裕」に変わったでしょ？ 戦力・対策・疲労・信頼・備品が全部影響するわ。",
  },
  11: {
    target: "tavern_btn",
    text: "⑪ 【酒場に誘う】ボタンを押して、常連の素性確認モードに入りましょう。",
    chloe: "次は酒場よ。【酒場に誘う】は1日2回まで（AP1・無料）で、隠れ特性・内通の有無・信頼+1（疲労なら回復）を調べられる手段よ。",
  },
  12: {
    target: "tavern_pick",
    text: "⑫ 光っている常連を1人タップして、酒場へ誘いましょう。",
    chloe: "気をつけなさい、今回たまたま「潔白」でも、本編では【潔白の常連と組んでいた相手が内通者】というケースもあるわ。消去法と5日目査問も忘れずにね！",
  },
  13: {
    target: "tab3",
    text: "⑬ 続いて【依頼4】タブをタップして開きましょう。",
    chloe: "この子は「潔白」――商会の内通者じゃないって証よ。でも本編ではこの中に必ず内通者が紛れ込むから、潔白を確認して消去法で絞り込みなさい。次は【依頼4】を開きましょ。",
  },
  14: {
    target: "investigate_btn",
    text: "⑭ 【調べる◆】を押して、AP1で確実に全調査しましょう。",
    chloe: "直接検分で見誤ったときや、一気に裏を取りたいときは【調べる◆】よ。APを1つ使って「危険なし」を確定させなさい。",
  },
  15: {
    target: "supply_btn",
    text: "⑮ 【支給品】を押して、資金で戦力を底上げする画面を開きましょう。",
    chloe: "次は資金の使い道よ。苦しい現場では【支給品】で特注装備や保険を買えるの。ボタンを押して一覧を開きなさい。",
  },
  16: {
    target: "supply_gear",
    text: "⑯ 【特注装備】を選んで購入し、この依頼を盤石にしましょう。",
    chloe: "特注装備は戦力を大きく底上げする切り札よ（薬湯で回復・補強、照会状で潔白確認、差し入れで育成、案内状で危険消去もできるわ）。購入して備えなさい。",
  },
  17: {
    target: "adv_q4",
    text: "⑰ 空いている【セシル】をタップして【依頼4】に編成しましょう（受注3件・却下1件）。",
    chloe: "これで3件目の枠を埋めれば本日の決済が揃うわ。光っている「セシル」をタップして編成しなさい。",
  },
  18: {
    target: "close",
    text: "⑱ 【受付を締める】を押して、1日の流れ（業務報告・収支控え）を確認しましょう！",
    chloe: "完璧ね！ 【受付を締める】を押すと、そのまま業務報告（収支控え）へ進んで1日のループが繋がるわ。最後まで見届けて研修修了よ！",
  },
};

const MAX_TAVERN_PER_DAY = 2;

const ACTIVE_RELICS = [
  {
    id: "magnifier",
    name: "真鍮の拡大鏡",
    cat: "検分",
    desc: "直接検分の的中ごとに +10G（1日3回まで）。【調べる◆】の1日上限も +1 回",
  },
  {
    id: "inkwell",
    name: "上質なインク壺",
    cat: "査察",
    desc: "見抜いた不審・陽動の却下／通報／陽動回避で +15G。不審突破時も +15G 上乗せ",
  },
  {
    id: "audit_mirror",
    name: "査察控えの写し",
    cat: "査察",
    desc: "平穏営業で目-2・目3以上の罰金/賠償-10G・通報謝礼 +15G・目4〜5厳戒時の追加難度+1を無効化",
  },
  {
    id: "ledger_abacus",
    name: "商会の算盤",
    cat: "支給",
    desc: "支給品の購入枠が1日4回になり、気付け薬湯以外の支給品がすべて10G引き",
  },
  {
    id: "medbox",
    name: "常備の救急箱",
    cat: "支給",
    desc: "気付け薬湯が半額（15G）＆1日2回まで。薬湯補強を付けた依頼が大成功すると報奨 +15G",
  },
  {
    id: "compass",
    name: "古びた羅針盤",
    cat: "編成",
    desc: "単独派遣で戦力 +1。単独派遣で大成功すると報奨 +15G",
  },
  {
    id: "rulebook",
    name: "連携の規約書",
    cat: "編成",
    desc: "二人組派遣で連携 +1。二人組で大成功すると報奨 +10G",
  },
  {
    id: "contract_clip",
    name: "真鍮の契約クリップ",
    cat: "業務",
    desc: "指定条件を未検分から表示＆指定手当 +30G。指定条件を達成して成功すると参加者の昇格進捗 +1",
  },
];
const ACTIVE_SUPPLIES = [
  {
    id: "tonic",
    name: "気付け薬湯",
    baseCost: 30,
    desc: "負傷・疲労の常連1名を全快＋信頼+1 ／ またはこの依頼に戦力+1＆疲労無効",
    float: "+薬湯補強",
  },
  {
    id: "inquiry",
    name: "身元照会状",
    baseCost: 35,
    desc: "常連1名が「潔白か内通か」のみ即時確認（特性・信頼・疲労は変化しない）",
    float: "+身元照会",
  },
  {
    id: "gear",
    name: "特注装備",
    baseCost: 40,
    desc: "この依頼の戦力を +2 底上げする（格上突破・大成功狙い）",
    float: "+特注装備(戦力+2)",
  },
  {
    id: "treat",
    name: "極上の差し入れ",
    baseCost: 40,
    desc: "この依頼を成功すると参加者全員の信頼 +2・昇格進捗 +1",
    float: "+差し入れ(育成▲)",
  },
  {
    id: "scout",
    name: "先遣の案内状",
    baseCost: 45,
    desc: "開示済み危険タグを1つ消去（対象がなければ戦力 +1）",
    float: "+先遣案内",
  },
];

const toBaseSupplyId = (sid) =>
  sid === "tonic_buff" ? "tonic" : sid === "scout_buff" ? "scout" : sid;

const getSupplyLabel = (sid, quest = null) => {
  if (sid === "gear") return "特注装備";
  if (sid === "treat") return "極上の差し入れ";
  if (sid === "tonic_buff") return "薬湯補強";
  if (sid === "scout") {
    return quest?.scoutTag && DANGER_TAGS[quest.scoutTag]
      ? `案内状(-${DANGER_TAGS[quest.scoutTag].label})`
      : "先遣の案内状";
  }
  if (sid === "scout_buff") return "案内補強(+1)";
  return sid;
};

const RARE_CODEX_KEY = "seventh_window_rare_codex_v1";
const EMPTY_RARE_CODEX = { seen: [], cleared: [], great: [], counts: {} };

function safeLoadRareCodex() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return { ...EMPTY_RARE_CODEX, counts: {} };
    const raw = window.localStorage.getItem(RARE_CODEX_KEY);
    if (!raw) return { ...EMPTY_RARE_CODEX, counts: {} };
    const parsed = JSON.parse(raw);
    return {
      seen: Array.isArray(parsed?.seen) ? parsed.seen : [],
      cleared: Array.isArray(parsed?.cleared) ? parsed.cleared : [],
      great: Array.isArray(parsed?.great) ? parsed.great : [],
      counts: parsed?.counts && typeof parsed.counts === "object" ? parsed.counts : {},
    };
  } catch {
    return { ...EMPTY_RARE_CODEX, counts: {} };
  }
}

function safeWriteRareCodex(data) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(RARE_CODEX_KEY, JSON.stringify(data));
    }
  } catch {
    // ignore storage errors
  }
}

const RECORDS_SAVE_KEY = "seventh_window_records_v1";
const EMPTY_RECORDS_SAVE = { bestScore: 0, bestGrade: null, unlockedTitles: [] };

function safeLoadRecordsSave() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return { ...EMPTY_RECORDS_SAVE };
    const raw = window.localStorage.getItem(RECORDS_SAVE_KEY);
    if (!raw) return { ...EMPTY_RECORDS_SAVE };
    const parsed = JSON.parse(raw);
    return {
      bestScore: typeof parsed?.bestScore === "number" ? parsed.bestScore : 0,
      bestGrade: typeof parsed?.bestGrade === "string" ? parsed.bestGrade : null,
      unlockedTitles: Array.isArray(parsed?.unlockedTitles) ? parsed.unlockedTitles : [],
    };
  } catch {
    return { ...EMPTY_RECORDS_SAVE };
  }
}

function safeWriteRecordsSave(data) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(RECORDS_SAVE_KEY, JSON.stringify(data));
    }
  } catch {
    // ignore storage errors
  }
}

const RUN_AUTOSAVE_KEY = "seventh_window_run_autosave_v1";

function safeLoadRunAutosave() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const raw = window.localStorage.getItem(RUN_AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !["DESK", "REPORT", "RELIC_PICK"].includes(parsed.screen)) return null;
    if (!Array.isArray(parsed.roster) || parsed.roster.length === 0) return null;
    if (!Array.isArray(parsed.quests) || parsed.quests.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function safeWriteRunAutosave(data) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(RUN_AUTOSAVE_KEY, JSON.stringify(data));
    }
  } catch {
    // ignore storage errors
  }
}

function safeClearRunAutosave() {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(RUN_AUTOSAVE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

const ASSESSMENT_GRADES = [
  {
    code: "SSS+++",
    min: 145000,
    title: "王都神話",
    mood: "smug",
    commentChloe: "……嘘でしょ。査定簿の桁も前例もぜんぶ吹き飛ばしたわね。あんたが第七窓口にいたこの七日間、たぶん百年先まで王都の伝説になるわよ。",
    commentCedric: "……息を呑むほかないな。どんな逆風も計算し尽くしてねじ伏せた、まさに神話級の七日間だ。お前の名は永遠にこの窓口と語り継がれる。",
  },
  {
    code: "SSS++",
    min: 120000,
    title: "筆頭超越",
    mood: "smug",
    commentChloe: "参ったわね……『筆頭伝説』すら軽々と通り越すなんて、規格外にもほどがあるわ。本部の重役連中も今ごろ青ざめてるはずよ。",
    commentCedric: "見事を超えているな。筆頭の器すら飛び越えた差配だ――この控えを突きつけられれば、本部の誰にも文句は言わせん。",
  },
  {
    code: "SSS+",
    min: 98000,
    title: "筆頭伝説",
    mood: "smug",
    commentChloe: "……言葉が出ないわね。第七窓口の歴史ごと塗り替える規格外の査定よ。あんた、もう本部の誰にも頭を下げる必要なんてないわ。",
    commentCedric: "見事だ……数字も筋も何一つ取りこぼしていない。この控えは、何年経っても第七窓口の誇りとして残るぞ。",
  },
  {
    code: "SSS",
    min: 80000,
    title: "窓口の奇蹟",
    mood: "smug",
    commentChloe: "満点どころか、査定簿の枠をはみ出す大勝利よ！ 資金も証拠も現場の信頼もぜんぶ掴み取るなんて……さすが私の相棒ね。",
    commentCedric: "恐れ入ったな。ここまでの段取りを七日間崩さず通し切るとは……お前と机を並べられて本当によかった。",
  },
  {
    code: "SS",
    min: 62000,
    title: "伝説の差配",
    mood: "smug",
    commentChloe: "文句なしの特級査定よ。査察局の連中も、この数字を突きつけられたらぐうの音も出ないわね。",
    commentCedric: "上等すぎる仕上がりだ。手堅さと攻めの勘所が噛み合っている――胸を張っていい結果だぞ。",
  },
  {
    code: "S",
    min: 40000,
    title: "模範窓口",
    mood: "soft",
    commentChloe: "立派な成績ね。これだけ綺麗に回せるなら、第一窓口の連中にも負ける気がしないわ。",
    commentCedric: "よくやったな。難しい局面をいくつも越えて、きちんと数字と証拠を残した。",
  },
  {
    code: "A",
    min: 28000,
    title: "筆頭格",
    mood: "normal",
    commentChloe: "上出来よ。要所はしっかり押さえていたし、次ならもっと上の査定も狙えるはずだわ。",
    commentCedric: "悪くない仕事ぶりだ。要所の見極めは冴えていた――次はさらに上を狙えるな。",
  },
  {
    code: "B",
    min: 16000,
    title: "優良窓口",
    mood: "normal",
    commentChloe: "まずは合格点ね。もう少し強気に証拠や大成功を狙えたら、数字もぐっと跳ねるわよ。",
    commentCedric: "ひとまず七日間を守り切ったな。次は大成功や証拠集めにも踏み込んでみるといい。",
  },
  {
    code: "C",
    min: 0,
    title: "無事完走",
    mood: "think",
    commentChloe: "……まあ、閉鎖を免れただけでも良しとしましょ。次はもう少し帳簿を潤わせてちょうだいね。",
    commentCedric: "よく最後まで踏ん張ったな。生き残れば次がある――この経験を次の七日に活かせ。",
  },
];

const CAMPAIGN_TITLES = [
  // === 伝説級（ユニーク・縛り・最高到達） ===
  { id: "mole_s_rank", name: "裏切り者の頂点", tier: "legend", secret: true, secretHint: "敵の影を最高位まで育て上げる", desc: "内通者をSランクまで育て上げた", cond: (c) => c.moleSRankCount >= 1 },
  { id: "mole_final_partner", name: "共犯者との終着点", tier: "legend", secret: true, secretHint: "裏切りの影を抱えたまま、封鎖線の奥へ挑む", desc: "内通者を摘発せず、最終案件に同行させて突破した", cond: (c) => !c.accusationSucceeded && c.finalWithMole && c.finalCleared },
  { id: "final_solo_hero", name: "単騎・第3縦坑突破", tier: "legend", secret: true, secretHint: "ただ一人で7日目の封鎖線を突破する", desc: "7日目の最終案件を1名単独で突破した", cond: (c) => c.finalSoloCleared },
  { id: "no_investigate_god", name: "生身の神眼", tier: "legend", desc: "【調べる◆】を1回も使わず7日間を完走した", cond: (c) => c.investigateTotal === 0 && c.cleared },
  { id: "no_supply_master", name: "素手の達人", tier: "legend", desc: "支給品を1度も使わずに7日間を完走した", cond: (c) => c.suppliesBoughtTotal === 0 && c.cleared },
  { id: "double_s_legend", name: "双璧の規格外", tier: "legend", desc: "Sランク冒険者を2名以上誕生させた", cond: (c) => c.sRankCount >= 2 },
  { id: "all_elite_guild", name: "精鋭揃いの第七窓口", tier: "legend", desc: "稼働メンバー全員をBランク以上に育て上げた", cond: (c) => c.minAdvRankVal >= 4 && c.activeMemberCount >= 5 },
  { id: "full_trust_guild", name: "揺るがぬ家族", tier: "legend", desc: "稼働メンバー全員の信頼度を4以上にして完走した", cond: (c) => c.minTrust >= 4 && c.activeMemberCount >= 5 && c.cleared },
  { id: "sss_triple_plus", name: "王都の語り草", tier: "legend", secret: true, secretHint: "査定簿の限界を超えた最高評価に到達する", desc: "最高評価SSS+++に到達した", cond: (c) => c.gradeCode === "SSS+++" },
  { id: "v_conqueror", name: "筆頭査定の覇者", tier: "legend", desc: "通常業務・査定Vを完走した", cond: (c) => c.modeId === "main" && c.diffRank === 5 && c.cleared },
  { id: "all_perfect_week", name: "七日間完全無欠", tier: "legend", desc: "7日間すべて3件全勝（満点処理）を達成した", cond: (c) => c.perfectDays >= 7 && c.cleared },
  { id: "zero_miss_auditor", name: "無謬の検分官", tier: "legend", desc: "直接検分を8回以上的中させ、見誤り0回で完走した", cond: (c) => c.keenTotal >= 8 && c.totalMisses === 0 && c.cleared },
  { id: "prequel_chronicle", name: "消された名簿の継承者", tier: "legend", desc: "外伝「消された名簿」で証拠5件以上＆7日目最終案件を突破した", cond: (c) => c.modeId === "prequel" && c.cleared },
  { id: "mythic_ledger", name: "王都神話の帳簿", tier: "legend", desc: "総合評価SSS+以上を達成した", cond: (c) => ["SSS+", "SSS++", "SSS+++"].includes(c.gradeCode) },
  { id: "flawless", name: "完全無欠の差配", tier: "legend", desc: "失敗0・負傷者0で7日間を完走した", cond: (c) => c.fails === 0 && c.injuredTotal === 0 && c.cleared },
  { id: "truth_shaker", name: "王都を揺るがす真実", tier: "legend", desc: "最終案件を突破し証拠を5件以上揃えた", cond: (c) => c.finalCleared && c.recordsCount >= 5 },
  { id: "s_rank_maker", name: "規格外の生みの親", tier: "legend", desc: "A級常連でSランク依頼を制し、S級冒険者を誕生させた", cond: (c) => c.sRankCount >= 1 },
  { id: "golden_ledger", name: "黄金の帳簿番", tier: "legend", desc: "最終所持金650G以上、または純利益650G以上を達成", cond: (c) => c.gold >= 650 || c.netRevenue >= 650 },

  // === 金印（実力・ドラマ・特化プレイ） ===
  { id: "mole_trust_max", name: "清濁併せ呑む絆", tier: "gold", secret: true, secretHint: "商会の息が掛かった常連と、誰より深い絆を結ぶ", desc: "内通者の信頼度をMAX（5）まで高めた", cond: (c) => c.moleTrustMaxCount >= 1 },
  { id: "mole_silent_tamer", name: "飼い慣らす窓口", tier: "gold", desc: "内通者を残したまま一度も工作を許さず完走した", cond: (c) => c.activeMoleCount >= 1 && c.collusionCount === 0 && c.cleared },
  { id: "zero_to_hero", name: "叩き上げの星", tier: "gold", desc: "初期Eランクだった常連をBランク以上まで昇格させた", cond: (c) => c.eToBOrHigherCount >= 1 },
  { id: "chain_virtuoso", name: "連撃の慧眼", tier: "gold", desc: "1日の直接検分で5連的中以上を達成した", cond: (c) => c.maxKeenChain >= 5 },
  { id: "shady_breaker", name: "闇を突き抜ける者", tier: "gold", desc: "見抜いた不審案件を4回以上あえて受注し突破した", cond: (c) => c.shadyBreakWins >= 4 },
  { id: "upset_miracle", name: "奇跡を呼ぶ信頼", tier: "gold", desc: "信頼・土地勘による上振れ大成功を3回以上起こした", cond: (c) => c.upsetGreatWins >= 3 },
  { id: "solo_virtuoso", name: "孤高の采配", tier: "gold", desc: "単独派遣で依頼を8回以上成功させた", cond: (c) => c.soloWins >= 8 },
  { id: "duo_conductor", name: "連係の指揮者", tier: "gold", desc: "二人組派遣で依頼を10回以上成功させた", cond: (c) => c.duoWins >= 10 },
  { id: "contract_faithful", name: "約定の守護者", tier: "gold", desc: "指定条件付きの依頼を3回以上達成した", cond: (c) => c.reqMetWins >= 3 },
  { id: "undefeated", name: "無敗の窓口", tier: "gold", desc: "7日間一度も依頼に失敗しなかった", cond: (c) => c.fails === 0 && c.cleared },
  { id: "great_master", name: "大成功の請負人", tier: "gold", desc: "大成功を8回以上叩き出した", cond: (c) => c.greatWins >= 8 },
  { id: "hawk_eye", name: "鷹の目の検分官", tier: "gold", desc: "直接検分を10回以上的中させた", cond: (c) => c.keenTotal >= 10 },
  { id: "evidence_hound", name: "裏帳簿の収集家", tier: "gold", desc: "証拠を5件以上集めた", cond: (c) => c.recordsCount >= 5 },
  { id: "shadow_slayer", name: "影を斬る者", tier: "gold", desc: "5日目査問で内通者を摘発した", cond: (c) => c.accusationSucceeded },
  { id: "shaft_breaker", name: "第3縦坑の突破者", tier: "gold", desc: "7日目の最終案件を突破した", cond: (c) => c.finalCleared },
  { id: "master_mentor", name: "名伯楽", tier: "gold", desc: "常連を合計3回以上昇格させた", cond: (c) => c.promotionsTotal >= 3 },
  { id: "full_sweep", name: "完全業務の鬼", tier: "gold", desc: "3件全勝（満点処理）を4日以上達成した", cond: (c) => c.perfectDays >= 4 },
  { id: "wealthy_desk", name: "豪商殺しの黒字窓口", tier: "gold", desc: "最終所持金260G以上を残して完走", cond: (c) => c.gold >= 260 },

  // === 朱印（修羅場・覚悟・ドラマ） ===
  { id: "bonded_mole_verdict", name: "断腸の裁き", tier: "crimson", desc: "縁持ちの内通者を5日目査問で摘発した", cond: (c) => c.bondedMoleOusted },
  { id: "eye_max_survivor", name: "査察介入の生還者", tier: "crimson", desc: "本部の目5（AP2制限）の営業日を乗り切って完走した", cond: (c) => c.survivedEye5 && c.cleared },
  { id: "penny_pincher", name: "すっからかんの生還", tier: "crimson", secret: true, secretHint: "懐がほとんど空の状態で7日間を生き延びる", desc: "最終所持金20G以下で7日間をギリギリ完走した", cond: (c) => c.gold <= 20 && c.cleared },
  { id: "storm_auditor", name: "嵐を呼ぶ監査官", tier: "crimson", desc: "本部の目4以上の厳戒下で生還した", cond: (c) => c.eye >= 4 && c.cleared },
  { id: "tightrope", name: "綱渡りの生還者", tier: "crimson", desc: "残り信用印1で最終日を生き延びた", cond: (c) => c.credit === 1 && c.cleared },
  { id: "seal_mender", name: "不屈の修復師", tier: "crimson", desc: "欠けた信用印を自力で修復した", cond: (c) => c.repairsUsed >= 1 },

  // === 翠印（育成・機転・運用スタイル） ===
  { id: "mole_tavern_regular", name: "敵と酌み交わす杯", tier: "teal", secret: true, secretHint: "正体を知ったうえで、酒の席へ誘い出す", desc: "内通確定済みの相手を酒場へ誘って泳がせた", cond: (c) => c.moleTavernDrinks >= 1 },
  { id: "mole_redemption_win", name: "偽りの仮面ごと勝利", tier: "teal", desc: "内通者が参加した通常依頼で大成功を3回以上収めた", cond: (c) => c.moleGreatWins >= 3 },
  { id: "bait_counter_artist", name: "陽動の逆手師", tier: "teal", desc: "低順位メンバーで陽動を2回以上逆手に取り成功した", cond: (c) => c.baitCounterWins >= 2 },
  { id: "boost_hunter", name: "裏手当の目利き", tier: "teal", desc: "隠れ報奨案件を2回以上見抜いて回収した", cond: (c) => c.boostRevealedWins >= 2 },
  { id: "clean_whistleblower", name: "査察局の協力者", tier: "teal", desc: "不審・陽動票を査察へ3回以上通報した", cond: (c) => c.reportedTotal >= 3 },
  { id: "bond_unbroken", name: "結ばれた縁", tier: "teal", desc: "縁持ちの二人組で3回以上依頼を成功させた", cond: (c) => c.bondedWins >= 3 },
  { id: "local_master", name: "土地勘の魔術師", tier: "teal", desc: "得意区域の土地勘で未確認の危険を2回以上回避した", cond: (c) => c.localAvoidTotal >= 2 },
  { id: "big_spender", name: "太っ腹な差配", tier: "teal", desc: "支給品を累計10回以上活用して現場を支えた", cond: (c) => c.suppliesBoughtTotal >= 10 },
  { id: "tavern_host", name: "赤錨亭の常連客", tier: "teal", desc: "酒場へ累計8回以上常連を誘った", cond: (c) => c.tavernTotal >= 8 },
  { id: "tonic_angel", name: "癒やしの窓口", tier: "teal", desc: "気付け薬湯で負傷・疲労の常連を3回以上回復させた", cond: (c) => c.tonicHealsTotal >= 3 },
  { id: "workaholic_desk", name: "休み知らずの窓口", tier: "teal", desc: "7日間で依頼を累計20件以上成功させた", cond: (c) => c.solved >= 20 },
  { id: "no_injury", name: "無傷の送り出し", tier: "teal", desc: "負傷者を1人も出さずに完走した", cond: (c) => c.injuredTotal === 0 && c.cleared },
  { id: "trusted_sanctuary", name: "常連たちの心の拠り所", tier: "teal", desc: "信頼MAXの常連を2名以上育てた", cond: (c) => c.trustMaxCount >= 2 },
  { id: "rare_collector", name: "稀覯書の蒐集家", tier: "teal", desc: "特別依頼を2件以上達成した", cond: (c) => c.rareClearedRun >= 2 },
  { id: "bait_breaker", name: "陽動キラー", tier: "teal", desc: "陽動を2回以上阻止または回避した", cond: (c) => c.baitsBlocked >= 2 },
  { id: "quiet_keeper", name: "静謐なる番人", tier: "teal", desc: "本部の目1以下かつ証拠2件以上で完走", cond: (c) => c.eye <= 1 && c.recordsCount >= 2 && c.cleared },
  { id: "tavern_bond", name: "酒場の名物窓口", tier: "teal", desc: "稼働メンバーの合計信頼度が14以上", cond: (c) => c.totalTrust >= 14 },
  { id: "window_keeper", name: "第七窓口の守り手", tier: "teal", desc: "7日間の業務を最後までやり遂げた", cond: (c) => c.cleared },
];

const INITIAL_RUN_STATS = {
  greatWins: 0,
  solved: 0,
  fails: 0,
  injuredTotal: 0,
  hiddenGoods: 0,
  keenTotal: 0,
  totalMisses: 0,
  maxKeenChain: 0,
  promotionsTotal: 0,
  rareClearedRun: 0,
  perfectDays: 0,
  baitsBlocked: 0,
  baitCounterWins: 0,
  boostRevealedWins: 0,
  shadyBreakWins: 0,
  reportedTotal: 0,
  soloWins: 0,
  duoWins: 0,
  bondedWins: 0,
  upsetGreatWins: 0,
  reqMetWins: 0,
  localAvoidTotal: 0,
  investigateTotal: 0,
  suppliesBoughtTotal: 0,
  tavernTotal: 0,
  tonicHealsTotal: 0,
  collusionCount: 0,
  moleGreatWins: 0,
  moleTavernDrinks: 0,
  bondedMoleOusted: false,
  finalWithMole: false,
  finalSoloCleared: false,
  survivedEye5: false,
  upkeepPaidTotal: 0,
  garethMiyuWon: false,
  finalCleared: false,
  finalDeclined: false,
  accusationSucceeded: false,
  earlyCause: null,
};

// ============================================================================
// MAIN GAME COMPONENT
// ============================================================================
function GameApp() {
  const [screen, setScreen] = useState("TITLE");
  const [modeId, setModeId] = useState("main");
  const [diffRank, setDiffRank] = useState(1);
  const [save, setSave] = useState(() => safeLoadSave());
  const [rareCodex, setRareCodex] = useState(() => safeLoadRareCodex());
  const [recordsSave, setRecordsSave] = useState(() => safeLoadRecordsSave());
  const rareCodexRef = useRef(rareCodex);
  rareCodexRef.current = rareCodex;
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

  const [sceneModal, setSceneModal] = useState(null);
  const [eveningStory, setEveningStory] = useState(null);

  const [roster, setRoster] = useState([]);
  const [coreIds, setCoreIds] = useState([]);
  const [suspectPairs, setSuspectPairs] = useState([]);
  const [accusationDone, setAccusationDone] = useState(false);
  const [accusationOpen, setAccusationOpen] = useState(false);
  const [accusationResult, setAccusationResult] = useState(null);
  const [pendingEnding, setPendingEnding] = useState(null);

  const [ap, setAp] = useState(3);
  const [maxAp, setMaxAp] = useState(3);
  const [suppliesToday, setSuppliesToday] = useState([]);
  const [keenHitsToday, setKeenHitsToday] = useState(0);
  const [keenChain, setKeenChain] = useState(0);
  const [missCountToday, setMissCountToday] = useState(0);
  const [freshMark, setFreshMark] = useState(null);
  const [paperPulse, setPaperPulse] = useState(false);
  const magnifierHitsRef = useRef(0);
  const usedRareIdsRef = useRef(new Set());
  const accusationPendingRef = useRef(false);
  const [quests, setQuests] = useState([]);
  const [selIdx, setSelIdx] = useState(0);
  const [inspectMode, setInspectMode] = useState(false);
  const [tavernInvitedToday, setTavernInvitedToday] = useState([]);
  const [investigateUsesToday, setInvestigateUsesToday] = useState(0);
  const [savedRun, setSavedRun] = useState(() => safeLoadRunAutosave());
  const [supplyOpen, setSupplyOpen] = useState(false);
  const [tonicOpen, setTonicOpen] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [estimateDetailOpen, setEstimateDetailOpen] = useState(false);
  const [titleConfirmOpen, setTitleConfirmOpen] = useState(false);
  const [closeConfirmWarnings, setCloseConfirmWarnings] = useState(null);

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

  useEffect(() => {
    preloadImages([
      "/images/title_desk_empty.webp",
      ...Object.values(CHLOE_IMAGES),
      ...Object.values(CEDRIC_IMAGES),
      ...Object.values(SCENE_IMAGES),
    ]);
  }, []);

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
  const [daySummary, setDaySummary] = useState(null);
  const [reportBonusCount, setReportBonusCount] = useState(0);
  const [reportSummaryReady, setReportSummaryReady] = useState(false);
  const [reportAnimGold, setReportAnimGold] = useState(0);
  const [reportAnimNet, setReportAnimNet] = useState(0);
  const [reportAnimDone, setReportAnimDone] = useState(false);
  const reportSkippedRef = useRef(false);
  const reportPointerDownRef = useRef(null);
  const [activeEnding, setActiveEnding] = useState(null);
  const [finalResult, setFinalResult] = useState(null);
  const [codexCat, setCodexCat] = useState("ALL");
  const [modal, setModal] = useState(null);
  const [isTut, setIsTut] = useState(false);
  const [tutStep, setTutStep] = useState(0);

  const [stats, setStats] = useState(() => ({ ...INITIAL_RUN_STATS }));

  const rankCfg = useMemo(() => ASSESSMENT_RANKS.find((r) => r.rank === diffRank) || ASSESSMENT_RANKS[0], [diffRank]);
  const todayUpkeep = useMemo(() => (isTut ? 0 : getDailyUpkeep(day, modeId, rankCfg)), [isTut, day, modeId, rankCfg]);
  const campaignMoleCount = useMemo(() => {
    if (isTut) return 0;
    const op = SPECIAL_OPS.find((s) => s.id === modeId);
    return op ? (op.moleCount ?? 1) : (rankCfg.moleCount ?? 1);
  }, [isTut, modeId, rankCfg]);
  const rosterMap = useMemo(() => { const m = {}; roster.forEach((a) => { m[a.id] = a; }); return m; }, [roster]);
  const activeQuest = quests[selIdx] || null;
  const visibleAdvs = useMemo(() => coreIds.map((id) => rosterMap[id]).filter(Boolean), [coreIds, rosterMap]);
  const hasMedbox = relics.includes("medbox");
  const hasAbacus = relics.includes("ledger_abacus");
  const hasContractClip = relics.includes("contract_clip");
  const hasAuditMirror = relics.includes("audit_mirror");
  const hasInkwell = relics.includes("inkwell");
  const hasCompass = relics.includes("compass");
  const hasRulebook = relics.includes("rulebook");
  const hasMagnifier = relics.includes("magnifier");
  const tavernRemaining = Math.max(0, MAX_TAVERN_PER_DAY - tavernInvitedToday.length);
  const baseInvestigateCap = !isTut && modeId === "main" ? (rankCfg.investigateCap ?? null) : null;
  const dailyInvestigateCap = baseInvestigateCap !== null ? baseInvestigateCap + (hasMagnifier ? 1 : 0) : null;
  const investigateRemaining = dailyInvestigateCap !== null ? Math.max(0, dailyInvestigateCap - investigateUsesToday) : null;
  const canInvestigateMore = investigateRemaining === null || investigateRemaining > 0;
  const reportRewardAmt = 10 + (hasAuditMirror ? 15 : 0) + (hasInkwell ? 15 : 0);
  const maxSuppliesPerDay = hasAbacus ? 4 : 3;
  const getSupplyCost = useCallback((supplyOrId) => {
    const id = typeof supplyOrId === "string" ? supplyOrId : supplyOrId?.id;
    const def = ACTIVE_SUPPLIES.find((x) => x.id === id);
    if (!def) return 0;
    if (id === "tonic" && hasMedbox) {
      return Math.floor(def.baseCost / 2);
    }
    if (id !== "tonic" && hasAbacus) {
      return Math.max(10, def.baseCost - 10);
    }
    return def.baseCost;
  }, [hasMedbox, hasAbacus]);
  const tonicUsedCount = useMemo(
    () => suppliesToday.filter((id) => id === "tonic").length,
    [suppliesToday]
  );
  const maxTonicCount = hasMedbox ? 2 : 1;
  const tonicRemaining = Math.max(0, maxTonicCount - tonicUsedCount);
  const canBuySupply = useCallback(
    (id) => {
      if (suppliesToday.length >= maxSuppliesPerDay) return false;
      if (id === "tonic") return tonicUsedCount < maxTonicCount;
      return !suppliesToday.includes(id);
    },
    [suppliesToday, tonicUsedCount, maxTonicCount, maxSuppliesPerDay]
  );
  const reportedQuestIdx = quests.findIndex((q) => q.reported);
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

  const persistRareCodex = useCallback((fn) => {
    setRareCodex((prev) => {
      const next = fn(prev);
      rareCodexRef.current = next;
      safeWriteRareCodex(next);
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
  const paperPulseTimerRef = useRef(null);
  const fxSeqRef = useRef(0);

  const isPrequel = modeId === "prequel";
  const hostSpeaker = isPrequel ? "セドリック" : "クロエ";
  const sayLine = useCallback((mood, text, chloeText = null, chloeMood = "warn", trueShock = false) => {
    if (isPrequel) {
      updateMsg("セドリック", mood, text, false);
    } else {
      updateMsg("クロエ", chloeMood, chloeText ?? text, trueShock);
    }
  }, [isPrequel, updateMsg]);

  const sayFinalQuestReaction = useCallback((qSel, allQuestsList = quests, overrides = {}) => {
    if (!qSel?.isFinal) return;
    const prequelNow = overrides.isPrequel ?? isPrequel;
    const dayNow = overrides.day ?? day;
    if (prequelNow) {
      const cedricText = qSel.declined
        ? "……そうか、第3縦坑の回収は見送るんだな。無理に命を張らせないのも手だが……今夜封鎖されたら、消された名前は二度と陽の下へ出ないぞ。"
        : "……ついに来たな、第3縦坑の封鎖通達だ。書類に不備はない――奥に潜む暗闇と毒気も最初から分かっている。暗視と毒耐、備えを惜しまず送り込め。俺たちがここにいた証を、クロエの机に残すぞ！";
      updateMsg("セドリック", "warn", cedricText, false);
    } else {
      updateMsg("クロエ", "warn", buildChloeNuance(qSel, { day: dayNow, allQuests: allQuestsList }), false);
    }
  }, [isPrequel, day, quests, updateMsg]);

  const clearCardEffects = useCallback(() => {
    if (burstTimerRef.current) { clearTimeout(burstTimerRef.current); burstTimerRef.current = null; }
    if (floatTimerRef.current) { clearTimeout(floatTimerRef.current); floatTimerRef.current = null; }
    if (scanTimerRef.current) { clearTimeout(scanTimerRef.current); scanTimerRef.current = null; }
    if (shakeCardTimerRef.current) { clearTimeout(shakeCardTimerRef.current); shakeCardTimerRef.current = null; }
    if (paperPulseTimerRef.current) { clearTimeout(paperPulseTimerRef.current); paperPulseTimerRef.current = null; }
    setBurst(null);
    setFloatTxt(null);
    setScanFx(null);
    setShakeCard(false);
    setPaperPulse(false);
  }, []);

  const triggerPaperPulse = () => {
    if (paperPulseTimerRef.current) clearTimeout(paperPulseTimerRef.current);
    setPaperPulse(true);
    paperPulseTimerRef.current = setTimeout(() => { setPaperPulse(false); paperPulseTimerRef.current = null; }, 170);
  };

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

  // REPORT 1段目：依頼カードを1枚ずつスタンプ着弾・効果音付きでテンポよく開示
  useEffect(() => {
    if (screen !== "REPORT" || reportSkippedRef.current || revealedCount >= reportRows.length) return;
    const prevRow = revealedCount > 0 ? reportRows[revealedCount - 1] : null;
    const prevWasHeavy = Boolean(
      prevRow && (
        prevRow.stamp === "大成功" ||
        prevRow.stamp === "隠れ報奨" ||
        prevRow.stamp.includes("失敗") ||
        (prevRow.promotions && prevRow.promotions.length > 0)
      )
    );
    const delay = revealedCount === 0 ? 150 : prevWasHeavy ? 320 : 240;
    const t = setTimeout(() => {
      if (reportSkippedRef.current) return;
      const row = reportRows[revealedCount];
      if (row) {
        const isBigWin = row.stamp === "大成功" || row.stamp === "隠れ報奨" || row.stamp === "陽動却下" || row.stamp === "査察通報";
        const isBad = row.stamp.includes("失敗") || row.stamp === "契約違反";
        if (isBigWin) {
          foley.matchChime();
          if (row.net > 0) scheduleTimer(() => foley.coinClink(), 95);
        } else if (isBad) {
          foley.crackGlass();
        } else {
          foley.stampThud();
          if (row.net > 0) scheduleTimer(() => foley.coinClink(), 85);
        }
        if (row.promotions?.some((p) => p.isLegend)) {
          scheduleTimer(() => foley.fanfare(), 140);
        } else if ((row.promotions && row.promotions.length > 0) || row.rareNewlyCleared) {
          scheduleTimer(() => foley.contradictionDing(), 140);
        }
      }
      setRevealedCount((c) => c + 1);
    }, delay);
    return () => clearTimeout(t);
  }, [screen, revealedCount, reportRows, scheduleTimer]);

  // REPORT 2段目：全カード開示後にボーナス帯を連撃ポップイン → 精算パネルを開放
  useEffect(() => {
    if (screen !== "REPORT" || reportSkippedRef.current || reportRows.length === 0) return;
    if (revealedCount < reportRows.length) return;
    if (reportBonusCount < dayBonuses.length) {
      const t = setTimeout(() => {
        if (reportSkippedRef.current) return;
        const txt = dayBonuses[reportBonusCount] || "";
        if (txt.includes("満点処理")) foley.fanfare();
        else if (txt.includes("信用印 -1")) foley.crackGlass();
        else foley.matchChime();
        setReportBonusCount((c) => c + 1);
      }, reportBonusCount === 0 ? 180 : 150);
      return () => clearTimeout(t);
    }
    if (!reportSummaryReady) {
      const t = setTimeout(() => {
        if (reportSkippedRef.current) return;
        setReportSummaryReady(true);
      }, dayBonuses.length > 0 ? 190 : 140);
      return () => clearTimeout(t);
    }
  }, [screen, revealedCount, reportRows.length, reportBonusCount, dayBonuses, reportSummaryReady]);

  // REPORT 3段目：締切精算パネルの残高＆収支をジャラジャラと高速カウントアップ
  useEffect(() => {
    if (screen !== "REPORT" || !reportSummaryReady || !daySummary || reportSkippedRef.current) return;
    const fromGold = daySummary.startGold ?? daySummary.endGold;
    const toGold = daySummary.endGold;
    const toNet = daySummary.dayNet;
    const duration = 560;
    const startAt = performance.now();
    let rafId = null;
    let lastTick = 0;

    const tick = (now) => {
      if (reportSkippedRef.current) return;
      const p = Math.min(1, (now - startAt) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setReportAnimGold(Math.round(fromGold + (toGold - fromGold) * eased));
      setReportAnimNet(Math.round(toNet * eased));
      if (now - lastTick > 95 && p < 0.95) {
        lastTick = now;
        foley.coinClink();
      }
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setReportAnimGold(toGold);
        setReportAnimNet(toNet);
        setReportAnimDone(true);
        if (daySummary.shortfall > 0) foley.crackGlass();
        else if (toNet >= 60) foley.matchChime();
        else if (toNet > 0) foley.coinClink();
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => { if (rafId) cancelAnimationFrame(rafId); };
  }, [screen, reportSummaryReady, daySummary]);

  const skipReportAnim = () => {
    if (reportAnimDone) return;
    reportSkippedRef.current = true;
    setRevealedCount(reportRows.length);
    setReportBonusCount(dayBonuses.length);
    setReportSummaryReady(true);
    if (daySummary) {
      setReportAnimGold(daySummary.endGold);
      setReportAnimNet(daySummary.dayNet);
    }
    setReportAnimDone(true);
    foley.stampThud();
  };

  const prevAllDecided = useRef(false);
  useEffect(() => {
    if (screen === "DESK" && allDecided && !prevAllDecided.current) foley.matchChime();
    prevAllDecided.current = allDecided;
  }, [allDecided, screen]);

  const clearSavedRun = useCallback(() => {
    safeClearRunAutosave();
    setSavedRun(null);
  }, []);

  // 中断復帰用オートセーブ（通常業務・外伝の進行中のみ自動保存）
  useEffect(() => {
    if (isTut) return;
    if (!["DESK", "REPORT", "RELIC_PICK"].includes(screen)) return;
    if (!roster.length || !quests.length) return;
    const snap = {
      screen,
      modeId,
      diffRank,
      day,
      maxDays,
      gold,
      netRevenue,
      credit,
      maxCredit,
      repairsUsed,
      eye,
      eyeBefore,
      eyeLog,
      records,
      relics,
      relicOptions,
      roster,
      coreIds,
      suspectPairs,
      accusationDone,
      accusationOpen,
      ap,
      maxAp,
      suppliesToday,
      keenHitsToday,
      keenChain,
      missCountToday,
      quests,
      selIdx,
      tavernInvitedToday,
      investigateUsesToday,
      stats,
      reportRows,
      dayBonuses,
      daySummary,
      eveningStory,
      deskMsg,
      magnifierHits: magnifierHitsRef.current,
      usedRareIds: Array.from(usedRareIdsRef.current),
      savedAt: Date.now(),
    };
    safeWriteRunAutosave(snap);
    setSavedRun(snap);
  }, [
    isTut, screen, modeId, diffRank, day, maxDays, gold, netRevenue, credit, maxCredit,
    repairsUsed, eye, eyeBefore, eyeLog, records, relics, relicOptions, roster, coreIds,
    suspectPairs, accusationDone, accusationOpen, ap, maxAp, suppliesToday, keenHitsToday,
    keenChain, missCountToday, quests, selIdx, tavernInvitedToday, investigateUsesToday,
    stats, reportRows, dayBonuses, daySummary, eveningStory, deskMsg,
  ]);

  const resumeCampaign = useCallback(() => {
    const snap = safeLoadRunAutosave() || savedRun;
    if (!snap) return;
    foley.waxPress();
    clearCardEffects();
    setIsTut(false);
    setTutStep(0);
    setModeId(snap.modeId || "main");
    setDiffRank(snap.diffRank || 1);
    setDay(snap.day || 1);
    setMaxDays(snap.maxDays || 7);
    setGold(snap.gold ?? 100);
    setNetRevenue(snap.netRevenue ?? 0);
    setCredit(snap.credit ?? 4);
    setMaxCredit(snap.maxCredit ?? 4);
    setRepairsUsed(snap.repairsUsed ?? 0);
    setEye(snap.eye ?? 0);
    setEyeBefore(snap.eyeBefore ?? snap.eye ?? 0);
    setEyeLog(Array.isArray(snap.eyeLog) ? snap.eyeLog : []);
    setRecords(Array.isArray(snap.records) ? snap.records : []);
    setRelics(Array.isArray(snap.relics) ? snap.relics : []);
    setRelicOptions(Array.isArray(snap.relicOptions) ? snap.relicOptions : []);
    setRoster(Array.isArray(snap.roster) ? snap.roster : []);
    setCoreIds(Array.isArray(snap.coreIds) ? snap.coreIds : []);
    setSuspectPairs(Array.isArray(snap.suspectPairs) ? snap.suspectPairs : []);
    setAccusationDone(Boolean(snap.accusationDone));
    setAccusationOpen(Boolean(snap.accusationOpen));
    setAccusationResult(null);
    setPendingEnding(null);
    setAp(snap.ap ?? 3);
    setMaxAp(snap.maxAp ?? 3);
    setSuppliesToday(Array.isArray(snap.suppliesToday) ? snap.suppliesToday : []);
    setKeenHitsToday(snap.keenHitsToday ?? 0);
    setKeenChain(snap.keenChain ?? 0);
    setMissCountToday(snap.missCountToday ?? 0);
    setFreshMark(null);
    magnifierHitsRef.current = snap.magnifierHits ?? 0;
    usedRareIdsRef.current = new Set(Array.isArray(snap.usedRareIds) ? snap.usedRareIds : []);
    accusationPendingRef.current = false;
    setQuests(Array.isArray(snap.quests) ? snap.quests : []);
    setSelIdx(Math.max(0, Math.min((snap.quests?.length || 1) - 1, snap.selIdx || 0)));
    setTavernInvitedToday(Array.isArray(snap.tavernInvitedToday) ? snap.tavernInvitedToday : []);
    setInvestigateUsesToday(snap.investigateUsesToday ?? 0);
    setStats({ ...INITIAL_RUN_STATS, ...(snap.stats || {}) });
    const rRows = Array.isArray(snap.reportRows) ? snap.reportRows : [];
    const rBonuses = Array.isArray(snap.dayBonuses) ? snap.dayBonuses : [];
    setReportRows(rRows);
    setDayBonuses(rBonuses);
    setDaySummary(snap.daySummary || null);
    setEveningStory(snap.eveningStory || null);
    if (snap.screen === "REPORT") {
      reportSkippedRef.current = true;
      setRevealedCount(rRows.length);
      setReportBonusCount(rBonuses.length);
      setReportSummaryReady(true);
      setReportAnimGold(snap.daySummary?.endGold ?? snap.gold ?? 0);
      setReportAnimNet(snap.daySummary?.dayNet ?? 0);
      setReportAnimDone(true);
    }
    if (snap.deskMsg?.text) {
      setDeskMsg(snap.deskMsg);
    }
    setInspectMode(false);
    setSupplyOpen(false);
    setTonicOpen(false);
    setInquiryOpen(false);
    setRulesOpen(false);
    setTitleConfirmOpen(false);
    setCloseConfirmWarnings(null);
    setModal(null);
    setSceneModal(null);
    setScreen(snap.screen);
  }, [savedRun, clearCardEffects]);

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

  const refundAp = () => {
    setAp((v) => Math.min(maxAp, v + 1));
    setApFloat("+1 ◆");
    scheduleTimer(() => setApFloat(null), 680);
  };

  const beginDay = useCallback((nextDay, mId, dRank, curEye, curRoster, curClears, opts = {}) => {
    const cfg = ASSESSMENT_RANKS.find((r) => r.rank === dRank) || ASSESSMENT_RANKS[0];
    const maxTrust = curRoster ? Math.max(0, ...curRoster.map((a) => a.trust)) : 0;
    const isTutNow = opts.isTutRun ?? isTut;
    const accDoneNow = opts.accDoneNow ?? accusationDone;
    const activeIds = opts.activeIds ?? coreIds;
    const partyCount = opts.coreCount ?? activeIds.length;
    const activeSet = new Set(activeIds);
    const availableAdvs = (curRoster || []).filter((a) => activeSet.has(a.id) && a.status !== "injured");

    const curCodex = rareCodexRef.current || EMPTY_RARE_CODEX;
    const qs = generateDayQuests(nextDay, mId, cfg, curEye, {
      maxTrust,
      totalClears: curClears || 0,
      usedRareIds: usedRareIdsRef.current,
      clearedRareIds: curCodex.cleared,
      seenRareIds: curCodex.seen,
      availableAdvs,
      accusationDone: accDoneNow,
      recordsCount: opts.recordsCount ?? records.length,
      credit: opts.credit ?? credit,
      maxCredit: opts.maxCredit ?? maxCredit,
      gold: opts.gold ?? gold,
      relicsCount: opts.relicsCount ?? relics.length,
    });
    const spawnedRareIds = [];
    qs.forEach((q) => {
      if (q.rareId) {
        usedRareIdsRef.current.add(q.rareId);
        spawnedRareIds.push(q.rareId);
      }
    });
    if (!isTutNow && spawnedRareIds.length > 0) {
      persistRareCodex((prev) => {
        const seen = new Set(prev.seen || []);
        let changed = false;
        spawnedRareIds.forEach((rid) => {
          if (!seen.has(rid)) {
            seen.add(rid);
            changed = true;
          }
        });
        return changed ? { ...prev, seen: Array.from(seen) } : prev;
      });
    }

    const startAp = !isTutNow && curEye >= 5 ? 2 : 3;
    setTavernInvitedToday([]);
    setInvestigateUsesToday(0);
    setDay(nextDay);
    setMaxAp(startAp);
    setAp(startAp);
    setSuppliesToday([]);
    setInspectMode(false);
    setSupplyOpen(false);
    setTonicOpen(false);
    setInquiryOpen(false);
    setRulesOpen(false);
    setTitleConfirmOpen(false);
    setCloseConfirmWarnings(null);
    setAccusationOpen(false);
    setPendingEnding(null);
    setModal(null);
    clearCardEffects();
    setKeenHitsToday(0);
    setKeenChain(0);
    setMissCountToday(0);
    setFreshMark(null);
    magnifierHitsRef.current = 0;
    setQuests(qs);
    setSelIdx(0);

    const morning = getMorningStory(mId, nextDay, { totalClears: curClears || 0 });
    const firstLine = morning.lines?.[0] || { speaker: "クロエ", mood: "normal", text: "" };
    updateMsg(firstLine.speaker, firstLine.mood, firstLine.text, firstLine.mood === "shock");

    const shouldAccuse = !isTutNow && nextDay === 5 && !accDoneNow && partyCount >= 2;
    if (!isTutNow && morning.sceneKey) {
      accusationPendingRef.current = shouldAccuse;
      setSceneModal({
        sceneKey: morning.sceneKey,
        chapter: morning.chapter,
        lines: morning.lines,
      });
    } else {
      accusationPendingRef.current = false;
      setSceneModal(null);
      if (shouldAccuse) {
        setAccusationOpen(true);
      } else if (qs[0]?.isFinal) {
        sayFinalQuestReaction(qs[0], qs, { isPrequel: mId === "prequel", day: nextDay });
      }
    }
    setScreen("DESK");
  }, [updateMsg, sayFinalQuestReaction, clearCardEffects, persistRareCodex, isTut, accusationDone, coreIds, records.length, credit, maxCredit, gold, relics.length]);

  const startCampaign = (mId, dRank) => {
    foley.waxPress();
    clearSavedRun();
    const cfg = ASSESSMENT_RANKS.find((r) => r.rank === dRank) || ASSESSMENT_RANKS[0];
    const op = SPECIAL_OPS.find((s) => s.id === mId);
    const { roster: rawInitRoster, coreIds: cIds } = buildCampaignCast(op ? op.moleCount : (cfg.moleCount ?? 1));
    const initRoster = rawInitRoster.map((a) => ({ ...a, initialRank: a.rank }));
    const initCredit = op ? op.stamps : cfg.stamps;
    const initEye = op ? op.startEye : (cfg.startEye ?? 0);

    setIsTut(false); setTutStep(0);
    setModeId(mId); setDiffRank(dRank);
    setMaxDays(op ? op.days : 7);
    setGold(op ? op.startGold : cfg.startGold);
    setNetRevenue(0);
    setCredit(initCredit); setMaxCredit(initCredit);
    setRepairsUsed(0);
    setEye(initEye); setEyeBefore(initEye); setEyeLog([]);
    setRecords([]); setRelics([]);
    setRoster(initRoster); setCoreIds(cIds); setSuspectPairs([]);
    setAccusationDone(false); setAccusationOpen(false); setAccusationResult(null); setPendingEnding(null);
    setMaxAp(3); setTavernInvitedToday([]); setInvestigateUsesToday(0);
    magnifierHitsRef.current = 0;
    usedRareIdsRef.current = new Set();
    accusationPendingRef.current = false;
    setFinalResult(null);
    setStats({ ...INITIAL_RUN_STATS });
    beginDay(1, mId, dRank, initEye, initRoster, save.totalClears, {
      isTutRun: false,
      accDoneNow: false,
      coreCount: cIds.length,
      activeIds: cIds,
      recordsCount: 0,
      credit: initCredit,
      maxCredit: initCredit,
      gold: op ? op.startGold : cfg.startGold,
      relicsCount: 0,
    });
  };

  const startTutorial = () => {
    foley.paperFlip();
    const tRoster = [
      { id: "t_lina", name: "リナ", persona: "f_ane", role: "薬", rank: "D", rankExp: 0, fee: 9, traits: ["毒耐"], home: "王都郊外", hidden: "connected", isMole: false, traitRevealed: false, moleChecked: false, moleStatus: "unknown", status: "fresh", trust: 0, lastOutcome: null, treatedByPotion: false, line: "「毒の匂いはすぐ分かるわ。任せて」" },
      { id: "t_gareth", name: "ガレス", persona: "m_bold", role: "盾", rank: "B", rankExp: 0, fee: 22, traits: ["対強"], home: "北坑道", hidden: "fast_learner", isMole: false, traitRevealed: false, moleChecked: false, moleStatus: "unknown", status: "fresh", trust: 0, lastOutcome: null, treatedByPotion: false, line: "「盾なら任せろ。若い連中に無理はさせん」" },
      { id: "t_cecil", name: "セシル", persona: "m_cool", role: "斥", rank: "D", rankExp: 0, fee: 11, traits: ["暗視"], home: "港湾", hidden: "thrifty", isMole: false, traitRevealed: false, moleChecked: false, moleStatus: "unknown", status: "fresh", trust: 0, lastOutcome: null, treatedByPotion: false, line: "「夜道と裏口なら、俺の庭みたいなもんだ」" },
      { id: "t_iris", name: "イリス", persona: "f_polite", role: "祈", rank: "C", rankExp: 0, fee: 13, traits: ["浄化"], home: "教会区", hidden: "caring", isMole: false, traitRevealed: false, moleChecked: false, moleStatus: "unknown", status: "fresh", trust: 0, lastOutcome: null, treatedByPotion: false, line: "「穢れを祓うのが私の務めですから」" },
    ];
    setIsTut(true); setTutStep(1); setModeId("main"); setDiffRank(1);
    setDay(1); setMaxDays(7); setGold(140); setCredit(4); setMaxCredit(4); setEye(0); setMaxAp(3); setAp(3);
    setSuppliesToday([]); setRelics([]); setRecords([]); setKeenHitsToday(0); setKeenChain(0); setMissCountToday(0); setFreshMark(null); magnifierHitsRef.current = 0; usedRareIdsRef.current = new Set(); accusationPendingRef.current = false;
    setSceneModal(null); setEveningStory(null);
    setInspectMode(false); setTavernInvitedToday([]); setInvestigateUsesToday(0); setSupplyOpen(false); setTonicOpen(false); setInquiryOpen(false); setRulesOpen(false); setModal(null);
    clearCardEffects();
    setRoster(tRoster); setCoreIds(["t_lina", "t_gareth", "t_cecil", "t_iris"]); setSuspectPairs([]);
    setAccusationDone(true); setAccusationOpen(false); setAccusationResult(null); setPendingEnding(null);
    setQuests([
      {
        id: "tq1", title: "北坑道：トロッコ軌道確認", area: "北坑道", areaCode: "K", areaDisplay: "北坑道・トロッコ軌道", dateDisplay: "1日目",
        headerStamp: "第7窓口・控-K-101", headerAnom: false, serialTamperIdx: -1, statusStamp: null,
        client: "採掘組合・書記官", clientStamp: "北坑道", rank: "D", reward: 45, rewardDisplaySuffix: "G", rewardTamperIdx: -1, rewardFootnote: "前託済",
        sealVariant: "normal", text: "一、標記の件。軌道周辺の安全確認。至急手配ありたし。",
        isFinal: false, isBait: false, baitRevealed: false, trueBaitRank: "D", trueBaitReward: 45,
        tags: [], revealedTags: [], isShady: false, shadyMemo: null, shadyRevealed: false,
        inspected: false, inspectedStamp: null, anomalies: {}, foundZones: [],
        missCount: 0, missedZones: [], assignedIds: ["t_lina"], supplies: [], preppedTag: null, declined: false,
      },
      {
        id: "tq2", title: "港湾：夜間倉庫の見回り", area: "港湾", areaCode: "P", areaDisplay: "港湾・税関裏桟橋", dateDisplay: "1日目",
        headerStamp: "第7窓口・控-K-104", headerAnom: true, serialTamperIdx: -1, statusStamp: null,
        client: "旧港湾組合・連絡係", clientStamp: "旧港湾組合", rank: "D", reward: 50, rewardDisplaySuffix: "G", rewardTamperIdx: -1, rewardFootnote: null,
        sealVariant: "upside_down", text: "頼む、税関裏桟橋の見回りをしてくれ。こっちは手が足りねえんだ。",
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
        sealVariant: "normal", text: "どうかお力をお貸しください。地下書庫の蔵書を点検していただきたいのです。鏡を背にして作業するよう申し送りがあります。",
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
        sealVariant: "normal", text: "値切りはしない。その代わり、古市場跡の荷の無事を確認してもらいたい。距離は徒歩十五分ほどだ。",
        isFinal: false, isBait: false, baitRevealed: false, trueBaitRank: "E", trueBaitReward: 35,
        tags: [], revealedTags: [], isShady: false, shadyMemo: null, shadyRevealed: false,
        inspected: false, inspectedStamp: null, anomalies: {},
        foundZones: [], missCount: 0, missedZones: [], assignedIds: [], supplies: [], preppedTag: null, declined: false,
      },
    ]);
    setSelIdx(0);
    updateMsg("クロエ", "smug", TUT_STEPS[1].chloe, false);
    setScreen("DESK");
  };

  const findQuestOfAdv = (id) => quests.findIndex((q) => q.assignedIds.includes(id));

  const activeTut = isTut ? TUT_STEPS[tutStep] : null;
  const tutGuideRing = "ring-2 ring-[#2dd4bf] shadow-[0_0_14px_rgba(45,212,191,0.75)] bg-[#2dd4bf]/15";
  const tutBtnGuideRing = "ring-2 ring-[#5eead4] shadow-[0_0_16px_rgba(45,212,191,0.85)] border border-[#ccfbf1]";
  const advanceTutStep = useCallback((nextStep, mood = "smug") => {
    setTutStep(nextStep);
    const nextInfo = TUT_STEPS[nextStep];
    if (nextInfo?.chloe) {
      updateMsg("クロエ", mood, nextInfo.chloe, false);
    }
  }, [updateMsg]);
  const blockTutOffTarget = useCallback((hintText) => {
    foley.spotMiss();
    updateMsg("クロエ", "warn", hintText || (activeTut ? `今は光っている場所だけよ！ ${activeTut.text}` : "研修の案内に従いなさい。"), false);
  }, [activeTut, updateMsg]);

  const tapDocumentZone = (zoneKey, e) => {
    if (e && e.currentTarget && typeof e.currentTarget.blur === "function") e.currentTarget.blur();
    if (!activeQuest || activeQuest.inspected || activeQuest.declined) return;
    if (isTut && activeTut) {
      if (activeTut.target === "header_stamp") {
        if (selIdx !== 1 || zoneKey !== "header_stamp") return blockTutOffTarget("今は右上の光っている【受付印・控番号】をタップしなさい。");
      } else if (activeTut.target === "seal") {
        if (selIdx !== 1 || zoneKey !== "seal") return blockTutOffTarget("今は右下の光っている【封蝋】をタップして、逆さまの押し跡を見抜きなさい。");
      } else if (activeTut.target === "body") {
        if (selIdx !== 2 || zoneKey !== "body") return blockTutOffTarget("今は光っている【本文】をタップして、危険の匂わせを察知しなさい。");
      } else {
        return blockTutOffTarget();
      }
    }
    if ((activeQuest.missCount || 0) >= 1) return;
    if (activeQuest.foundZones.includes(zoneKey)) return;

    if (zoneKey === "header_stamp" && activeQuest.serialDupRole === "real") {
      const fakeIdx = quests.findIndex((q) => q.serialDupRole === "fake" && q.serialDupCode === activeQuest.serialDupCode);
      if (activeQuest.serialDupResolved) {
        foley.paperFlip();
        sayLine("think", fakeIdx >= 0 ? `この票の控番号は正規だ。重複していた【依頼${fakeIdx + 1}】のほうを洗うぞ。` : "この票の控番号は正規だ。重複していた別票のほうを洗うぞ。", fakeIdx >= 0 ? `この票の控番号は正規よ。重複していた【依頼${fakeIdx + 1}】のほうを確認しなさい。` : "この票の控番号は正規よ。重複していた別票のほうを確認しなさい。", "normal", false);
        return;
      }
      const nextChain = keenChain + 1;
      setKeenChain(nextChain);
      const chainTag = nextChain >= 5 ? ` ★${nextChain}連！` : nextChain >= 2 ? `（${nextChain}連）` : "";
      const magBonus = relics.includes("magnifier") && magnifierHitsRef.current < 3;
      if (magBonus) magnifierHitsRef.current += 1;
      foley.contradictionDing(nextChain);
      triggerPaperPulse();
      setFreshMark({ questId: activeQuest.id, zone: "header_stamp", stamp: false });
      fireBurst("#b88a3b", "50%", "40%");
      showFloat(magBonus ? `重複発覚！ +20G（拡大鏡込）${chainTag}` : `重複発覚！ +10G${chainTag}`, "#f59e0b");
      setGold((g) => g + 10 + (magBonus ? 10 : 0));
      setNetRevenue((r) => r + 10 + (magBonus ? 10 : 0));
      if (magBonus) foley.coinClink();
      setKeenHitsToday((c) => c + 1);
      setStats((s) => ({ ...s, keenTotal: s.keenTotal + 1, maxKeenChain: Math.max(s.maxKeenChain || 0, nextChain) }));

      setQuests((prev) => prev.map((q, i) => {
        if (i === selIdx) return { ...q, serialDupResolved: true };
        if (i === fakeIdx) {
          const nextFound = q.foundZones.includes("header_stamp") ? q.foundZones : [...q.foundZones, "header_stamp"];
          const allKeys = Object.keys(q.anomalies || {});
          const allFound = isTut && allKeys.length > 0 && allKeys.every((k) => nextFound.includes(k));
          return {
            ...q, serialDupResolved: true, foundZones: nextFound, shadyRevealed: true,
            shadyMemo: q.anomalies?.header_stamp?.memo || q.shadyMemo,
            inspected: allFound ? true : q.inspected,
            inspectedStamp: allFound ? "found" : q.inspectedStamp,
          };
        }
        return q;
      }));
      sayLine("soft", fakeIdx >= 0 ? `いい目だ。照合してみたら、重複していた【依頼${fakeIdx + 1}】が複写の偽物だったぞ。` : "いい目だ。控の重複を見抜いたな。", fakeIdx >= 0 ? `お見事！ 控を照合したら、こちらは正規の控えよ。重複していた【依頼${fakeIdx + 1}】が複写の偽物だったわ！` : "お見事！ 控の重複を見抜いたわね。別票の偽造を暴いたわ！", "soft", false);
      return;
    }

    const anom = activeQuest.anomalies?.[zoneKey];

    if (!anom && activeQuest.officialNoticeType) {
      const isAreaNotice = activeQuest.officialNoticeType === "area" && zoneKey === "body";
      const isClientNotice = activeQuest.officialNoticeType === "client" && (zoneKey === "body" || zoneKey === "client");
      if (isAreaNotice || isClientNotice) {
        const refIdx = quests.findIndex((q, i) =>
          i !== selIdx && (
            activeQuest.officialNoticeType === "area"
              ? q.areaDisplay?.includes(activeQuest.officialNoticeRef)
              : q.clientDupRole === "fake"
          )
        );
        foley.paperFlip();
        const label = refIdx >= 0 ? `【依頼${refIdx + 1}】` : "別票";
        sayLine(
          "think",
          `これは正規の連絡だ。食い違っている${label}のほうを確認しよう。`,
          `これは正規の連絡よ。食い違っている${label}のほうを確認しなさい。`,
          "normal",
          false
        );
        return;
      }
    }

    if (!anom && zoneKey === "body" && activeQuest.dispatchReq) {
      foley.paperFlip();
      if (!activeQuest.reqRevealed) {
        setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, reqRevealed: true } : q)));
        showFloat(`条件確認：${activeQuest.dispatchReq.shortLabel}`, "#2dd4bf");
      }
      sayLine(
        "think",
        `それは偽造じゃない、依頼主からの正規の条件だ。「${activeQuest.dispatchReq.label}」を守って編成しろ。`,
        `それは偽造じゃなくて、依頼主からの正規の指定条件よ。「${activeQuest.dispatchReq.label}」を守って送り出しなさい。`,
        "normal",
        false
      );
      return;
    }

    if (anom) {
      const isHazardOnly = anom.kind === "hazard";
      const isContra = anom.kind === "contradiction";
      const isBaitZoneHit = anom.kind === "bait";
      const isBoost = activeQuest.baitType === "boost";

      const nextChain = keenChain + 1;
      setKeenChain(nextChain);
      const chainTag = nextChain >= 5 ? ` ★${nextChain}連！` : nextChain >= 2 ? `（${nextChain}連）` : "";
      const magBonus = relics.includes("magnifier") && magnifierHitsRef.current < 3;
      if (magBonus) magnifierHitsRef.current += 1;
      const magSuffix = magBonus ? "（拡大鏡+10G）" : "";

      triggerPaperPulse();

      if (isBaitZoneHit && !activeQuest.baitRevealed) {
        if (isBoost) {
          foley.matchChime();
          fireBurst("#1e4a50", "50%", "40%");
          showFloat(`隠れ報奨を見抜いた！${magSuffix}${chainTag}`, "#5eead4");
        } else {
          foley.baitReveal(nextChain);
          fireBurst("#b88a3b", "50%", "40%");
          showFloat(`陽動を見抜いた！${magSuffix}${chainTag}`, "#f59e0b");
        }
      } else if (isContra) {
        foley.contradictionDing(nextChain); fireBurst("#b88a3b", "50%", "40%");
        showFloat(magBonus ? `矛盾見破り！ +20G（拡大鏡込）${chainTag}` : `矛盾見破り！ +10G${chainTag}`, "#f59e0b");
        setGold((g) => g + 10); setNetRevenue((r) => r + 10);
      } else if (isHazardOnly) {
        foley.spotHit(nextChain); fireBurst("#1e4a50", "50%", "45%"); showFloat(`危険を察知！${magSuffix}${chainTag}`, "#5eead4");
      } else {
        foley.spotHit(nextChain); fireBurst("#8e2a2b", "50%", "45%"); showFloat(`不審を見抜いた！${magSuffix}${chainTag}`, "#f59e0b");
      }

      const nextFound = [...activeQuest.foundZones, zoneKey];
      const allKeys = Object.keys(activeQuest.anomalies || {});
      const allFound = allKeys.every((k) => nextFound.includes(k));
      const autoComplete = isTut && allFound;
      setFreshMark({ questId: activeQuest.id, zone: zoneKey, stamp: autoComplete });
      const nextTags = isHazardOnly ? Array.from(new Set([...activeQuest.revealedTags, ...anom.tags])) : activeQuest.revealedTags;
      const nextShady = activeQuest.shadyRevealed || anom.kind === "shady" || isContra || isBaitZoneHit;
      const nextMemo = anom.kind === "shady" || isContra || isBaitZoneHit ? anom.memo : activeQuest.shadyMemo;
      const revealBait = activeQuest.baitRevealed || (activeQuest.isBait && isBaitZoneHit);
      const resolvedDup = zoneKey === "header_stamp" && activeQuest.serialDupRole === "fake";
      const hasShadyOrBait = activeQuest.isShady || activeQuest.isBait;
      const doneStamp = revealBait ? (isBoost ? "boost" : "bait") : hasShadyOrBait ? "found" : "hazard";

      const updatedActiveQuest = {
        ...activeQuest,
        foundZones: nextFound,
        revealedTags: nextTags,
        shadyRevealed: nextShady,
        shadyMemo: nextMemo,
        baitRevealed: revealBait,
        serialDupResolved: resolvedDup ? true : activeQuest.serialDupResolved,
        reqRevealed: activeQuest.reqRevealed || (zoneKey === "body" && Boolean(activeQuest.dispatchReq)),
        inspected: autoComplete ? true : activeQuest.inspected,
        inspectedStamp: autoComplete ? doneStamp : activeQuest.inspectedStamp,
      };

      setQuests((prev) => prev.map((q, i) => {
        if (i === selIdx) return updatedActiveQuest;
        if (resolvedDup && q.serialDupRole === "real" && q.serialDupCode === activeQuest.serialDupCode) return { ...q, serialDupResolved: true };
        return q;
      }));

      setKeenHitsToday((c) => c + 1);
      setStats((s) => ({ ...s, keenTotal: s.keenTotal + 1, maxKeenChain: Math.max(s.maxKeenChain || 0, nextChain) }));
      if (magBonus) { setGold((g) => g + 10); setNetRevenue((r) => r + 10); foley.coinClink(); }

      if (activeQuest.isFinal && allFound) {
        sayFinalQuestReaction(updatedActiveQuest);
      } else if (revealBait && !activeQuest.baitRevealed) {
        if (isBoost) {
          sayLine(
            "soft",
            "……表には書かれていないが、別口の手当が絡んでいるな。条件を満たす戦力で通せば実額が伸びるぞ。",
            "……表には書かれてないけど、別口の手当が絡んでそうね。相応の戦力で通せば実報酬が跳ね上がるわよ。",
            "smug",
            false
          );
        } else {
          sayLine(
            "warn",
            "……派手すぎる文面だ。腕利きを釘付けにする釣りかもしれない。断るか、手が空いた者に軽く流させよう。",
            "……やけに大げさな依頼文ね。腕利きをここに釘付けにするための釣りかもしれないわよ。断るか、手が空いた子に軽く流させましょ。",
            "smug",
            false
          );
        }
      } else if (isContra) {
        sayLine("soft", `見つけたな。${anom.memo}。他の票と突き合わせた甲斐があった。`, `お見事！ ${anom.memo}！ 他の依頼と見比べて矛盾を暴いたわね。`, "soft", false);
      } else if (zoneKey === "seal" && anom.sealVariant && SEAL_ANOMALIES[anom.sealVariant]) {
        sayLine("warn", `封蝋に引っかかる点がある。${anom.memo}。`, SEAL_ANOMALIES[anom.sealVariant].praise, "soft", false);
      } else if (isHazardOnly) {
        sayLine(
          "think",
          `書き漏れを拾ったな。${anom.memo}。他に不備がなければ【検分を終える】で審査を締めろ。`,
          `ちゃんと読み取ったわね、タグの書き漏れよ。${anom.memo}。他に違和感がないか見渡して、よければ【検分を終える】を押しなさい。`,
          "smug",
          false
        );
      } else {
        sayLine(
          "soft",
          `押さえたぞ。${anom.memo}。まだ見落としがないか一通り見渡して、良ければ【検分を終える】だ。`,
          `よく見抜いたわね。${anom.memo}。他にも怪しい所がないか確かめて、これで全部と思ったら【検分を終える】を押しなさい。`,
          "smug",
          false
        );
      }
      if (isTut && tutStep === 4 && selIdx === 1 && zoneKey === "header_stamp") advanceTutStep(5, "smug");
      if (isTut && tutStep === 5 && selIdx === 1 && zoneKey === "seal") advanceTutStep(6, "soft");
      if (isTut && tutStep === 8 && selIdx === 2 && zoneKey === "body") advanceTutStep(9, "smug");
    } else {
      setKeenChain(0);
      foley.spotMiss(); triggerCardShake(); showFloat("見誤り・直接検分終了", "#f87171");
      setMissCountToday((m) => m + 1);
      setStats((s) => ({ ...s, totalMisses: (s.totalMisses || 0) + 1 }));
      setQuests((prev) => prev.map((q, i) => (i === selIdx ? {
        ...q, missCount: (q.missCount || 0) + 1,
        missedZones: (q.missedZones || []).includes(zoneKey) ? q.missedZones : [...(q.missedZones || []), zoneKey],
      } : q)));
      sayLine("think", ap > 0 ? "そこは外れだ。直接の検分はここまでにして、裏を取るなら【調べる◆】を使え。" : "そこは外れだ。余力もない、今ある材料で判断しよう。", ap > 0 ? "そこは問題なさそうね。この依頼の直接検分はここまでよ。続きが気になるなら【調べる◆】で裏を取りなさい。" : "そこは問題なさそうね。今日はもう調査の余力がないから、今ある材料で決めなさい。", "warn", false);
    }
  };

  const actCompleteInspection = (e) => {
    if (e && e.currentTarget && typeof e.currentTarget.blur === "function") e.currentTarget.blur();
    if (isTut || !activeQuest || activeQuest.inspected || activeQuest.declined) return;
    if ((activeQuest.missCount || 0) >= 1) return;

    const allAnomKeys = Object.keys(activeQuest.anomalies || {});
    const remainingKeys = allAnomKeys.filter((k) => !activeQuest.foundZones.includes(k));
    const unrevealedTags = (activeQuest.tags || []).filter((t) => !(activeQuest.revealedTags || []).includes(t));
    const hasUnresolved = remainingKeys.length > 0 || unrevealedTags.length > 0;

    if (!hasUnresolved) {
      const isNoAnomalyCard = allAnomKeys.length === 0 && !activeQuest.isShady && !activeQuest.isBait;
      const isBoost = activeQuest.isBait && activeQuest.baitType === "boost";
      const doneStamp = activeQuest.isBait
        ? (isBoost ? "boost" : "bait")
        : activeQuest.isShady
        ? "found"
        : (activeQuest.tags && activeQuest.tags.length > 0)
        ? "hazard"
        : "clean";

      let nextChain = keenChain;
      let magBonus = false;
      if (isNoAnomalyCard) {
        nextChain = keenChain + 1;
        setKeenChain(nextChain);
        magBonus = relics.includes("magnifier") && magnifierHitsRef.current < 3;
        if (magBonus) magnifierHitsRef.current += 1;
        setKeenHitsToday((c) => c + 1);
        setStats((s) => ({ ...s, keenTotal: s.keenTotal + 1, maxKeenChain: Math.max(s.maxKeenChain || 0, nextChain) }));
        if (magBonus) {
          setGold((g) => g + 10);
          setNetRevenue((r) => r + 10);
          foley.coinClink();
        }
      }

      const chainTag = isNoAnomalyCard ? (nextChain >= 5 ? ` ★${nextChain}連！` : nextChain >= 2 ? `（${nextChain}連）` : "") : "";
      const magSuffix = magBonus ? "（拡大鏡+10G）" : "";
      const burstColor = doneStamp === "found" ? "#8e2a2b" : doneStamp === "bait" ? "#b88a3b" : "#1e4a50";

      foley.cleanApprove(Math.max(1, nextChain));
      triggerPaperPulse();
      fireBurst(burstColor, "32%", "72%");
      showFloat(
        isNoAnomalyCard
          ? `検分完了！${magSuffix}${chainTag}`
          : "見落としなし・検分完了！",
        doneStamp === "found" ? "#f59e0b" : "#5eead4"
      );

      const updatedQuest = {
        ...activeQuest,
        inspected: true,
        inspectedStamp: doneStamp,
        baitRevealed: activeQuest.isBait,
        revealedTags: [...(activeQuest.tags || [])],
        shadyRevealed: activeQuest.isShady,
        reqRevealed: Boolean(activeQuest.dispatchReq),
      };
      setQuests((prev) => prev.map((q, i) => (i === selIdx ? updatedQuest : q)));
      setFreshMark({ questId: activeQuest.id, zone: null, stamp: true });

      if (activeQuest.isFinal) {
        sayFinalQuestReaction(updatedQuest);
      } else if (!isNoAnomalyCard) {
        sayLine(
          "soft",
          "見落としなし、完璧な審査だ。すべての引っかかりを押さえた――あとは通すか切るか決めろ。",
          "見落としゼロ、完璧な審査よ！ 怪しい所は全部押さえたわ。あとは通すか断るか決めなさい。",
          "smug",
          false
        );
      } else if (activeQuest.tags && activeQuest.tags.length > 0) {
        const reqNote = activeQuest.dispatchReq ? `指定条件「${activeQuest.dispatchReq.label}」も忘れるなよ。` : "見えている危険タグだけ対策して送り出せ。";
        const reqNoteC = activeQuest.dispatchReq ? `指定条件「${activeQuest.dispatchReq.label}」も忘れないでよ。` : "見えている危険タグだけしっかり対策して送り出しなさい。";
        sayLine(
          "soft",
          `書類に不備はない、正規の票だ。${reqNote}`,
          `書類に不備なし、正規の票ね！ ${reqNoteC}`,
          "smug",
          false
        );
      } else if (activeQuest.dispatchReq) {
        sayLine(
          "soft",
          `確かに正規の白票だ、見事な確認だな。ただ「${activeQuest.dispatchReq.label}」の指定条件は落とすなよ。`,
          `確かに綺麗な白票ね、お見事！ ただ「${activeQuest.dispatchReq.label}」の指定条件だけは忘れないでよ。`,
          "smug",
          false
        );
      } else {
        sayLine(
          "soft",
          "よし、隅々まで確認済みの正規票だな。APを温存できたのは大きいぞ。",
          "書類に不備なし、検分完了ね！ APを使わずに見極められるなんて頼もしいじゃない。",
          "smug",
          false
        );
      }
      return;
    }

    // 見落としがあった場合
    setKeenChain(0);
    foley.spotMiss();
    triggerCardShake();
    showFloat("見落としあり・直接検分終了", "#f87171");
    setMissCountToday((m) => m + 1);
    setStats((s) => ({ ...s, totalMisses: (s.totalMisses || 0) + 1 }));
    setQuests((prev) =>
      prev.map((q, i) => (i === selIdx ? { ...q, missCount: (q.missCount || 0) + 1 } : q))
    );

    const remainingHasShady = remainingKeys.some((k) => {
      const kd = activeQuest.anomalies?.[k]?.kind;
      return kd && kd !== "hazard";
    });
    const alreadyFoundSome = activeQuest.foundZones.length > 0;
    if (remainingHasShady) {
      sayLine(
        "warn",
        ap > 0
          ? `待て、判を押すな！ ${alreadyFoundSome ? "まだ別の箇所に偽造か不審な点が残っているぞ。" : "この票は偽造か不審な点を見落としているぞ。"}裏を取るなら【調べる◆】を使え。`
          : `待て、判を押すな！ ${alreadyFoundSome ? "まだ別の箇所に偽造か不審な点が残っているぞ。" : "この票は偽造か不審な点を見落としているぞ。"}無理に通すか断るか慎重に決めろ。`,
        ap > 0
          ? `ちょっと待った！ ${alreadyFoundSome ? "まだ別の箇所に偽造か不審な点が残ってるわよ！" : "この票、偽造か不審な点を見落としてるわよ！"} 続きを確認するなら【調べる◆】を使いなさい。`
          : `ちょっと待った！ ${alreadyFoundSome ? "まだ別の箇所に偽造か不審な点が残ってるわよ！" : "この票、偽造か不審な点を見落としてるわよ！"} 今日は調査の余力がないから慎重に判断しなさい。`,
        "warn",
        false
      );
    } else {
      sayLine(
        "warn",
        ap > 0
          ? "待て、まだ終わっていない！ 本文に危険の匂わせが隠れているぞ。対策を取るなら【調べる◆】で確かめろ。"
          : "待て、まだ終わっていない！ 本文に危険の匂わせが隠れているぞ。よく読み返して備えろ。",
        ap > 0
          ? "待って！ まだ終わってないわよ、本文に隠れた危険を見落としてるわ！ 対策を取るなら【調べる◆】で確かめなさい。"
          : "待って！ まだ終わってないわよ、本文に隠れた危険を見落としてるわ！ よく読み返して編成しなさい。",
        "warn",
        false
      );
    }
  };

  const actInvestigate = (e) => {
    if (e && e.currentTarget && typeof e.currentTarget.blur === "function") e.currentTarget.blur();
    if (!activeQuest || activeQuest.inspected || activeQuest.declined) return;
    if (!canInvestigateMore) {
      foley.spotMiss();
      sayLine(
        "warn",
        `本日の【調べる◆】は上限（${dailyInvestigateCap}回）に達した。残りの票は自分の目で検分しよう。`,
        `今日の【調べる◆】はもう上限（${dailyInvestigateCap}回）よ。残りの票はあんたの目で直接見抜きなさい。`,
        "warn",
        false
      );
      return;
    }
    if (isTut && activeTut) {
      if (activeTut.target !== "investigate_btn" || selIdx !== 3) {
        return blockTutOffTarget("今は光っている手順を進めなさい。【調べる◆】は【依頼4】で使うわよ。");
      }
    }
    setApHoverPreview(false);
    if (!spendAp()) return;
    setInvestigateUsesToday((n) => n + 1);
    setStats((s) => ({ ...s, investigateTotal: (s.investigateTotal || 0) + 1 }));
    foley.quillScratch();
    const scanKind = activeQuest.isBait ? "bait" : activeQuest.isShady ? "shady" : activeQuest.tags.length > 0 ? "hazard" : "clean";
    triggerScanFx(scanKind);
    const allKeys = Object.keys(activeQuest.anomalies || {});
    const isClean = allKeys.length === 0 && !activeQuest.isShady;
    const isHazardOnly = !activeQuest.isBait && !activeQuest.isShady && activeQuest.tags.length > 0;
    const updatedQuest = {
      ...activeQuest,
      inspected: true,
      inspectedStamp: activeQuest.isBait ? (activeQuest.baitType === "boost" ? "boost" : "bait") : isClean ? "clean" : isHazardOnly ? "hazard" : "found",
      baitRevealed: activeQuest.isBait,
      revealedTags: [...activeQuest.tags],
      shadyRevealed: activeQuest.isShady,
      foundZones: allKeys,
      reqRevealed: Boolean(activeQuest.dispatchReq),
    };
    setQuests((prev) => prev.map((q, i) => (i === selIdx ? updatedQuest : q)));
    setFreshMark({ questId: activeQuest.id, zone: null, stamp: true });
    if (isTut && tutStep === 14 && selIdx === 3) {
      advanceTutStep(15, "smug");
      return;
    }
    if (activeQuest.isFinal) {
      sayFinalQuestReaction(updatedQuest);
      return;
    }
    const isBoost = activeQuest.isBait && activeQuest.baitType === "boost";
    sayLine(
      activeQuest.isBait ? (isBoost ? "soft" : "warn") : activeQuest.isShady ? "warn" : "normal",
      isBoost
        ? "悪くない拾い物だ。表向きは控えめだが、裏に別口の手当が付いている。"
        : activeQuest.isBait
        ? "危ないところだったな……大げさな依頼文は陽動の匂いがする。"
        : activeQuest.isShady
        ? "厄介な筋だ。ここに深入りすると上の目が向く。"
        : activeQuest.dispatchReq
        ? `確認完了。不審な点はないが、「${activeQuest.dispatchReq.label}」の指定条件があるぞ。`
        : "確認完了。表向きの書類に不自然な点はない。",
      isBoost
        ? "当たりを引いたわね。表向きは控えめだけど、裏に別口の手当が付いてるわ。"
        : activeQuest.isBait
        ? "危なかったわね……大げさな依頼文は陽動の疑いよ。"
        : activeQuest.isShady
        ? "ここに首を突っ込むと、査察局に目をつけられるわよ。"
        : activeQuest.dispatchReq
        ? `確認完了。不審な点はないけど、「${activeQuest.dispatchReq.label}」の指定条件があるから見落とさないでね。`
        : "確認完了。この書類に不自然な点はないわ。",
      isBoost ? "smug" : activeQuest.isBait || activeQuest.isShady ? "shock" : "smug",
      false
    );
  };

  const pickRemovableTag = useCallback((quest, assigned, allVisible, allQuests, curIdx) => {
    if (!quest || !quest.revealedTags?.length) return null;
    const revealed = quest.revealedTags.filter((tk) => tk !== quest.preppedTag && tk !== quest.scoutTag);
    if (!revealed.length) return null;
    if (assigned.length > 0) {
      const unmatched = revealed.filter(
        (tk) => DANGER_TAGS[tk] && !assigned.some((a) => (a.traits || []).includes(DANGER_TAGS[tk].trait))
      );
      if (unmatched.length > 0) return unmatched[0];
    }
    const lockedIds = new Set(
      allQuests.flatMap((q, i) => (i === curIdx ? [] : q.assignedIds || []))
    );
    const avail = allVisible.filter((a) => a.status !== "injured" && !lockedIds.has(a.id));
    let bestTag = revealed[0];
    let minCount = Infinity;
    revealed.forEach((tk) => {
      const tr = DANGER_TAGS[tk]?.trait;
      const cnt = tr ? avail.filter((a) => (a.traits || []).includes(tr)).length : 0;
      if (cnt < minCount) {
        minCount = cnt;
        bestTag = tk;
      }
    });
    return bestTag;
  }, []);

  const pickPrepTargetTag = useCallback((quest, assigned, allVisible, allQuests, curIdx) => {
    if (!quest || quest.preppedTag) return null;
    return pickRemovableTag(quest, assigned, allVisible, allQuests, curIdx);
  }, [pickRemovableTag]);

  const actPrep = () => {
    if (isTut && activeTut) return blockTutOffTarget("事前手配は本編で使ってね。今は光っている手順を進めなさい。");
    if (!activeQuest || activeQuest.declined) return;
    if (activeQuest.preppedTag) {
      const prevLabel = DANGER_TAGS[activeQuest.preppedTag]?.label || "危険";
      foley.paperFlip();
      refundAp();
      showFloat(`事前手配取消 +1◆`, "#5eead4");
      setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, preppedTag: null } : q)));
      sayLine(
        "normal",
        `${prevLabel}の事前手配を取り消した。浮いた余力を別の段取りへ回せ。`,
        `${prevLabel}の事前手配を取り消したわよ。浮いたAPを別の段取りに回しなさい。`,
        "normal",
        false
      );
      return;
    }
    if (!activeQuest.revealedTags.length) return;
    const assignedNow = activeQuest.assignedIds.map((id) => rosterMap[id]).filter(Boolean);
    const tag = pickPrepTargetTag(activeQuest, assignedNow, visibleAdvs, quests, selIdx);
    if (!tag || !spendAp()) return;
    foley.slash(); fireBurst("#b88a3b", "38%", "55%"); showFloat(`-${DANGER_TAGS[tag].label}`, "#b88a3b");
    setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, preppedTag: tag } : q)));
    sayLine("normal", `先遣を回して、${DANGER_TAGS[tag].label}の芽は先に潰しておいた。`, `先遣を出して、${DANGER_TAGS[tag].label}の懸念を潰しておいたわ。`, "smug", false);
  };

  const actPrepTag = (tagKey) => {
    if (isTut && activeTut) return blockTutOffTarget("事前手配は本編で使ってね。今は光っている手順を進めなさい。");
    if (!activeQuest || activeQuest.declined || !DANGER_TAGS[tagKey]) return;
    if (activeQuest.scoutTag === tagKey) return;
    if (activeQuest.preppedTag === tagKey) {
      foley.paperFlip();
      refundAp();
      showFloat("事前手配取消 +1◆", "#5eead4");
      setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, preppedTag: null } : q)));
      sayLine(
        "normal",
        `${DANGER_TAGS[tagKey].label}の事前手配を取り消した。浮いた余力を別の段取りへ回せ。`,
        `${DANGER_TAGS[tagKey].label}の事前手配を取り消したわよ。浮いたAPを別の段取りに回しなさい。`,
        "normal",
        false
      );
      return;
    }
    if (activeQuest.preppedTag) {
      // すでに別タグを事前手配済みなら追加APなしで手配先を切替
      foley.slash();
      fireBurst("#b88a3b", "38%", "55%");
      showFloat(`手配変更：-${DANGER_TAGS[tagKey].label}`, "#b88a3b");
      setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, preppedTag: tagKey } : q)));
      sayLine(
        "normal",
        `事前手配の先を【${DANGER_TAGS[tagKey].label}】へ切り替えた。`,
        `事前手配の対象を【${DANGER_TAGS[tagKey].label}】に切り替えといたわよ。`,
        "smug",
        false
      );
      return;
    }
    if (!spendAp()) {
      foley.spotMiss();
      showFloat("APが足りません", "#f87171");
      return;
    }
    foley.slash();
    fireBurst("#b88a3b", "38%", "55%");
    showFloat(`-${DANGER_TAGS[tagKey].label}`, "#b88a3b");
    setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, preppedTag: tagKey } : q)));
    sayLine(
      "normal",
      `先遣を回して、${DANGER_TAGS[tagKey].label}の芽は先に潰しておいた。`,
      `先遣を出して、${DANGER_TAGS[tagKey].label}の懸念を潰しておいたわ。`,
      "smug",
      false
    );
  };

  const clearAllAssignments = () => {
    if (isTut) return;
    if (!quests.some((q) => q.assignedIds.length > 0)) return;
    foley.paperFlip();
    setQuests((prev) => prev.map((q) => ({ ...q, assignedIds: [] })));
    showFloat("全編成を解除しました", "#cbb899");
  };

  const resolveAccusation = (targetIdOrSkip) => {
    setAccusationDone(true);
    setAccusationOpen(false);
    if (targetIdOrSkip === "skip") {
      foley.paperFlip();
      setAccusationResult({ kind: "skip", title: "告発を見送った", body: "証拠が固まるまで動かず、本日の業務へ戻った。内通者の影は残ったままだ。" });
      updateMsg(hostSpeaker, "normal", isPrequel ? "確証なしには動かないか。賢明だ……ただ、背中の目には気を配っておけ。" : "無理な告発は見送ったわね。……ただ、内部の目には気をつけておきましょう。", false);
      return;
    }
    const target = rosterMap[targetIdOrSkip];
    if (!target) return;

    const formerPartner = target.pair ? rosterMap[target.pair] : null;
    const relLabel = target.pairLabel || "盟友";

    if (target.isMole) {
      foley.fanfare();
      const isBondedMole = Boolean(formerPartner);
      const bonusGold = isBondedMole ? 60 : 30;
      const remainingBeforeAce = roster.filter((a) => a.id !== target.id);
      const stillHasOtherMole = remainingBeforeAce.some((a) => a.isMole);
      const otherMoleWarn = stillHasOtherMole ? " ※なお筆頭査定では、もう1名の内通者がまだ潜んでいる。終盤まで警戒を解くな！" : "";
      const aceAdv = createAceAdventurer(new Set(roster.map((a) => a.name)), {
        remainingRoster: remainingBeforeAce,
        oustedAdv: target,
      });
      const aceTraitLabel = aceAdv.hidden && HIDDEN_TRAITS[aceAdv.hidden] ? HIDDEN_TRAITS[aceAdv.hidden].label : "";
      const aceSummary = `[${aceAdv.role}] ${aceAdv.name}（A・${aceAdv.fee}G・${aceAdv.traits.join("／")}・${aceAdv.home}${aceTraitLabel ? `・${aceTraitLabel}` : ""}）`;
      const nextCoreIds = [...coreIds.filter((id) => id !== target.id), aceAdv.id];
      const nextPairsRaw = suspectPairs.filter(([aId, bId]) => aId !== target.id && bId !== target.id);
      const baseNextRoster = [
        ...remainingBeforeAce.map((a) => {
          if (isBondedMole && a.id === formerPartner.id) {
            const nextTrust = clamp((a.trust || 0) + 1, 0, 5);
            return {
              ...a,
              pair: null,
              pairLabel: null,
              trust: nextTrust,
              traitRevealed: a.traitRevealed || nextTrust >= 3,
            };
          }
          return a;
        }),
        aceAdv,
      ];
      const ded = reconcileMoleDeductions(baseNextRoster, nextPairsRaw, nextCoreIds);
      setRoster(ded.roster);
      setSuspectPairs(ded.suspectPairs);
      setCoreIds(nextCoreIds);
      setQuests((prev) => prev.map((q) => ({ ...q, assignedIds: q.assignedIds.filter((id) => id !== target.id) })));
      setGold((g) => g + bonusGold);
      setNetRevenue((r) => r + bonusGold);

      setStats((s) => ({ ...s, accusationSucceeded: true, bondedMoleOusted: s.bondedMoleOusted || isBondedMole }));
      const creditRecovered = isBondedMole && credit < maxCredit;
      if (creditRecovered) {
        setCredit((c) => Math.min(maxCredit, c + 1));
        setRepairsUsed((r) => r + 1);
        setEye((e) => Math.max(0, e - 1));
      } else {
        setEye((e) => Math.max(0, e - (isBondedMole ? 2 : 1)));
      }

      setRecords((prev) =>
        isBondedMole
          ? [
              ...prev,
              `告発成功（${formerPartner.name}の${relLabel}）：内通者「${target.name}」を摘発`,
              `余罪資料：「${target.name}」の自供から得た商会連絡控え`,
            ]
          : [...prev, `告発成功：内通者「${target.name}」を摘発`]
      );

      if (isBondedMole) {
        const extraPerk = creditRecovered ? "信用印 +1・本部の目 -1" : "本部の目 -2";
        setAccusationResult({
          kind: "success",
          title: `★ ${formerPartner.name}の${relLabel}が内通者だった（${target.name}摘発）`,
          body: `つらい決断をやり切った特別功労！ 摘発報奨 +${bonusGold}G（特別+30G込）・${extraPerk}・余罪資料（証拠+1）。${formerPartner.name}は言葉を失いながらも、真実を伏せず決着をつけた窓口へ静かに信頼を寄せた（信頼+1）。後任の助っ人「${aceSummary}」が加入！${otherMoleWarn}`,
        });
        updateMsg(
          hostSpeaker,
          "soft",
          isPrequel
            ? `……${formerPartner.name}には酷な結末になったな。${relLabel}だった${target.name}が内通者とは、すぐには飲み込めまい。だが、事実を隠さず決着をつけた筋はちゃんと通ったぞ。`
            : `……${formerPartner.name}には酷な決着だったわね。${relLabel}だった${target.name}が裏切り者だなんて、そう簡単には割り切れないでしょう。でも、真実を伏せずに切ってくれたことは、ちゃんと届いてるはずよ。`,
          false
        );
      } else {
        setAccusationResult({
          kind: "success",
          title: `告発成功！ ${target.name}は内通者だった`,
          body: `摘発報奨 +${bonusGold}G・本部の目 -1。後任の助っ人「${aceSummary}」が加入！${otherMoleWarn}`,
        });
        updateMsg(
          hostSpeaker,
          "soft",
          isPrequel
            ? `仕留めたな。${target.name}が商会の内通者だったぞ。`
            : stillHasOtherMole
            ? `やったわね！ ${target.name}が内通者の1人だったわ。……ただ筆頭査定はもう1人潜んでるはずよ、最後まで気を抜かないで！`
            : `やったわね！ ${target.name}が商会の内通者だったわ。`,
          false
        );
      }
    } else {
      foley.crackGlass(); triggerChloeShock();
      // 無実が判明した対象と「内通疑い」ペアを組んでいた相手、および人数消去法で内通確定へ繰り上げ
      const nextCoreIds = coreIds.filter((id) => id !== target.id);
      const pairForcedIds = [];
      suspectPairs.forEach(([aId, bId]) => {
        const otherId = aId === target.id ? bId : bId === target.id ? aId : null;
        if (!otherId) return;
        const other = rosterMap[otherId];
        if (other && other.moleStatus !== "clear" && other.moleStatus !== "confirmed") {
          if (!pairForcedIds.includes(otherId)) pairForcedIds.push(otherId);
        }
      });
      const remainingBase = roster
        .filter((a) => a.id !== target.id)
        .map((a) => {
          let updated = a.pair === target.id ? { ...a, pair: null, pairLabel: null } : { ...a };
          if (pairForcedIds.includes(updated.id)) {
            updated = { ...updated, moleStatus: "confirmed", moleChecked: true };
          }
          return updated;
        });
      const ded = reconcileMoleDeductions(remainingBase, suspectPairs, nextCoreIds);
      const allDeducedMoleIds = Array.from(new Set([...pairForcedIds, ...ded.newlyConfirmedIds]));
      const deducedNames = allDeducedMoleIds.map((id) => rosterMap[id]?.name).filter(Boolean);

      setRoster(ded.roster);
      setSuspectPairs(ded.suspectPairs);
      setCoreIds(nextCoreIds);
      setQuests((prev) => prev.map((q) => ({ ...q, assignedIds: q.assignedIds.filter((id) => id !== target.id) })));
      const nextC = Math.max(0, credit - 1);
      setCredit(nextC); setEye((e) => Math.min(5, e + 1));
      if (nextC <= 0) setPendingEnding({ id: "X04", cleared: false });
      const deducedNote = deducedNames.length > 0 ? ` 消去法により【${deducedNames.join("・")}】の内通が確定した。` : "";
      setAccusationResult({ kind: "fail", title: `告発失敗…… ${target.name}は無実だった`, body: `根拠のない告発に${target.name}が激怒して離脱。信用印 -1・本部の目 +1。${deducedNote}` });
      updateMsg(hostSpeaker, isPrequel ? "warn" : "shock", isPrequel ? `まずいな……${target.name}は無実だった。取り返しのつかない溝ができたぞ。` : `馬鹿なことしないで……！ ${target.name}は無実だったのに。`, !isPrequel);
    }
  };

  const refundQuestSupplies = useCallback((supplyKeys = []) => {
    if (!Array.isArray(supplyKeys) || supplyKeys.length === 0) return 0;
    const baseIds = supplyKeys.map(toBaseSupplyId);
    const totalRefund = baseIds.reduce((sum, id) => sum + getSupplyCost(id), 0);
    if (totalRefund > 0) {
      setGold((g) => g + totalRefund);
      setNetRevenue((r) => r + totalRefund);
    }
    setSuppliesToday((prev) => {
      const next = [...prev];
      baseIds.forEach((id) => {
        const idx = next.indexOf(id);
        if (idx !== -1) next.splice(idx, 1);
      });
      return next;
    });
    return totalRefund;
  }, [getSupplyCost]);

  const removeSupplyFromQuest = (sid) => {
    if (isTut && activeTut) {
      blockTutOffTarget("研修中は支給品を外さず、そのまま次の手順へ進みなさい。");
      return;
    }
    if (!activeQuest || activeQuest.declined || !activeQuest.supplies.includes(sid)) return;
    const label = getSupplyLabel(sid, activeQuest);
    const refund = refundQuestSupplies([sid]);
    foley.coinClink();
    setQuests((prev) => prev.map((q, i) => (
      i === selIdx
        ? {
            ...q,
            supplies: q.supplies.filter((x) => x !== sid),
            scoutTag: sid === "scout" ? null : q.scoutTag,
          }
        : q
    )));
    showFloat(`${label} 取消 +${refund}G`, "#5eead4");
  };

  const applyTonicBuff = () => {
    const cost = getSupplyCost("tonic");
    if (!activeQuest || activeQuest.declined || activeQuest.supplies.includes("tonic_buff") || gold < cost || !canBuySupply("tonic")) return;
    foley.potionFizz(); setGold((g) => g - cost); setNetRevenue((r) => r - cost); setSuppliesToday((p) => [...p, "tonic"]);
    setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, supplies: [...q.supplies, "tonic_buff"] } : q)));
    setTonicOpen(false); setInquiryOpen(false); setSupplyOpen(false); showFloat("+薬湯補強", "#b88a3b");
  };

  const applyInquiryTo = (id) => {
    const cost = getSupplyCost("inquiry");
    const target = rosterMap[id];
    if (!target || target.moleStatus === "clear" || target.moleStatus === "confirmed" || gold < cost || !canBuySupply("inquiry")) return;
    foley.coinClink();
    foley.quillScratch();
    setGold((g) => g - cost);
    setNetRevenue((r) => r - cost);
    setSuppliesToday((p) => [...p, "inquiry"]);

    const isMoleNow = Boolean(target.isMole);
    const nextMoleStatus = isMoleNow ? "confirmed" : "clear";
    const baseUpdatedRoster = roster.map((a) =>
      a.id === target.id ? { ...a, moleChecked: true, moleStatus: nextMoleStatus } : a
    );
    const ded = isTut
      ? { roster: baseUpdatedRoster, suspectPairs, newlyConfirmedIds: [], newlyClearedIds: [] }
      : reconcileMoleDeductions(baseUpdatedRoster, suspectPairs, coreIds);
    const deducedMoleNames = ded.newlyConfirmedIds.map((dId) => rosterMap[dId]?.name).filter(Boolean);
    const deducedClearNames = ded.newlyClearedIds.map((dId) => rosterMap[dId]?.name).filter(Boolean);

    setRoster(ded.roster);
    setSuspectPairs(ded.suspectPairs);
    setInquiryOpen(false);
    setTonicOpen(false);
    setSupplyOpen(false);

    const deducedParts = [];
    if (deducedMoleNames.length > 0) {
      deducedParts.push(`消去法により【${deducedMoleNames.join("・")}】の内通が確定した！`);
    }
    if (deducedClearNames.length > 0) {
      deducedParts.push(`残る常連（${deducedClearNames.join("・")}）の潔白も確定した。`);
    }
    const deducedSuffix = deducedParts.length > 0 ? ` ${deducedParts.join(" ")}` : "";

    if (isMoleNow) {
      foley.spotHit(2);
      showFloat(
        deducedClearNames.length > 0 ? `照会：${target.name}内通確定＆他全員潔白！` : `照会結果：${target.name}は内通確定！`,
        "#f87171"
      );
      sayLine(
        "warn",
        `身元照会の裏が取れたぞ――${target.name}は商会の内通だ！ APを残したまま掴めたのは大きい、不審な票には絶対に回すな。${deducedSuffix}`,
        `身元照会の返事が来たわ――${target.name}は商会の内通よ！ APを使わずに尻尾を掴めたわね、不審な票には絶対に回さないで！${deducedSuffix}`,
        "shock",
        !isPrequel
      );
    } else {
      foley.matchChime();
      showFloat(
        deducedMoleNames.length > 0 ? "照会結果：潔白＆消去法で内通確定！" : `照会結果：${target.name}は潔白`,
        deducedMoleNames.length > 0 ? "#f59e0b" : "#5eead4"
      );
      sayLine(
        deducedMoleNames.length > 0 ? "warn" : "soft",
        `身元照会の返事が来た。${target.name}は商会の息が掛かっていない――潔白だ。${deducedSuffix}`,
        `身元照会の結果が届いたわ。${target.name}は潔白で間違いないわね。${deducedSuffix}`,
        deducedMoleNames.length > 0 ? "warn" : "smug",
        false
      );
    }
  };

  const buySupply = (s) => {
    if (isTut && activeTut) {
      if (activeTut.target !== "supply_gear" || selIdx !== 3 || s.id !== "gear") {
        blockTutOffTarget("研修中は光っている【特注装備】を選んで購入しなさい。");
        return;
      }
    }
    const cost = getSupplyCost(s);
    if (!activeQuest || activeQuest.declined || !canBuySupply(s.id) || gold < cost) return;
    if (s.id === "tonic") {
      if (visibleAdvs.some((a) => a.status !== "fresh")) { setInquiryOpen(false); setTonicOpen(true); return; }
      if (activeQuest.supplies.includes("tonic_buff")) return;
    }
    if (s.id === "inquiry") {
      if (!visibleAdvs.some((a) => a.moleStatus !== "clear" && a.moleStatus !== "confirmed")) return;
      setTonicOpen(false);
      setInquiryOpen(true);
      return;
    }
    if (s.id === "scout") {
      if (activeQuest.supplies.includes("scout") || activeQuest.supplies.includes("scout_buff")) return;
      const assignedNow = activeQuest.assignedIds.map((id) => rosterMap[id]).filter(Boolean);
      const tag = pickRemovableTag(activeQuest, assignedNow, visibleAdvs, quests, selIdx);
      setGold((g) => g - cost);
      setNetRevenue((r) => r - cost);
      setSuppliesToday((p) => [...p, "scout"]);
      if (tag) {
        foley.slash();
        fireBurst("#b88a3b", "38%", "55%");
        setQuests((prev) => prev.map((q, i) => (
          i === selIdx ? { ...q, supplies: [...q.supplies, "scout"], scoutTag: tag } : q
        )));
        showFloat(`-${DANGER_TAGS[tag].label}（案内状）`, "#b88a3b");
        sayLine(
          "normal",
          `先遣の案内状を回して、APを使わず【${DANGER_TAGS[tag].label}】の芽を潰しておいた。`,
          `先遣の案内状で、APを温存したまま【${DANGER_TAGS[tag].label}】の懸念を潰しておいたわよ。`,
          "smug",
          false
        );
      } else {
        foley.whistle();
        setQuests((prev) => prev.map((q, i) => (
          i === selIdx ? { ...q, supplies: [...q.supplies, "scout_buff"] } : q
        )));
        showFloat("+案内補強(戦力+1)", "#b88a3b");
      }
      setTonicOpen(false); setInquiryOpen(false); setSupplyOpen(false);
      return;
    }
    if (s.id === "gear") foley.coinClink(); else if (s.id === "tonic") foley.potionFizz(); else foley.whistle();
    setGold((g) => g - cost); setNetRevenue((r) => r - cost); setSuppliesToday((p) => [...p, s.id]);
    setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, supplies: [...q.supplies, s.id === "tonic" ? "tonic_buff" : s.id] } : q)));
    showFloat(s.float, "#b88a3b"); setTonicOpen(false); setInquiryOpen(false); setSupplyOpen(false);
    if (isTut && tutStep === 16 && s.id === "gear") {
      advanceTutStep(17, "smug");
    }
  };

  const applyTonicTo = (id) => {
    const cost = getSupplyCost("tonic");
    const target = rosterMap[id];
    if (!target || target.status === "fresh" || gold < cost || !canBuySupply("tonic")) return;
    foley.potionFizz(); setGold((g) => g - cost); setNetRevenue((r) => r - cost); setSuppliesToday((p) => [...p, "tonic"]);
    setStats((s) => ({ ...s, tonicHealsTotal: (s.tonicHealsTotal || 0) + 1 }));
    setRoster((prev) => prev.map((a) => {
      if (a.id !== id) return a;
      const nextTrust = clamp((a.trust || 0) + 1, 0, 5);
      return {
        ...a,
        status: "fresh",
        treatedByPotion: true,
        trust: nextTrust,
        traitRevealed: a.traitRevealed || nextTrust >= 3,
      };
    }));
    setTonicOpen(false); setInquiryOpen(false); setSupplyOpen(false); showFloat("+全快・信頼+1", "#48a878");
    updateMsg(target.name, "soft", getAdvTonicLine(target), false);
  };

  const toggleDecline = () => {
    if (!activeQuest) return;
    if (isTut && activeTut) {
      if (activeTut.target !== "decline" || selIdx !== 1 || activeQuest.declined) return blockTutOffTarget();
    }
    const next = !activeQuest.declined;
    let refunded = 0;
    let refundedPrep = false;
    if (next) {
      foley.stampThud(); triggerCardShake(); fireBurst("#8e2a2b", "75%", "25%");
      if (activeQuest.supplies?.length) {
        refunded = refundQuestSupplies(activeQuest.supplies);
        foley.coinClink();
      }
      if (activeQuest.preppedTag) {
        refundAp();
        refundedPrep = true;
      }
      if (refunded > 0 && refundedPrep) {
        showFloat(`支給品返金 +${refunded}G・AP+1◆`, "#5eead4");
      } else if (refunded > 0) {
        showFloat(`支給品返金 +${refunded}G`, "#5eead4");
      } else if (refundedPrep) {
        showFloat("事前手配取消 +1◆", "#5eead4");
      }
    } else {
      foley.paperFlip();
    }
    const updatedQuest = {
      ...activeQuest,
      declined: next,
      reported: false,
      assignedIds: next ? [] : activeQuest.assignedIds,
      supplies: next ? [] : activeQuest.supplies,
      scoutTag: next ? null : activeQuest.scoutTag,
      preppedTag: next ? null : activeQuest.preppedTag,
    };
    setQuests((prev) => prev.map((q, i) => (i === selIdx ? updatedQuest : q)));
    if (isTut && tutStep === 6 && selIdx === 1 && next) {
      advanceTutStep(7, "soft");
      return;
    }
    if (activeQuest.isFinal) {
      sayFinalQuestReaction(updatedQuest);
    }
  };

  const toggleReport = () => {
    if (!activeQuest || isTut) return;
    if (!activeQuest.shadyRevealed && !activeQuest.baitRevealed) return;
    if (activeQuest.reported) {
      foley.paperFlip();
      const updatedQuest = { ...activeQuest, declined: false, reported: false };
      setQuests((prev) => prev.map((q, i) => (i === selIdx ? updatedQuest : q)));
      if (activeQuest.isFinal) {
        sayFinalQuestReaction(updatedQuest);
      } else {
        sayLine(
          "normal",
          "査察への通報を取り消した。通すか黙って断るか、改めて考え直そう。",
          "通報を取り消したのね。証拠を取りに行くか黙って切るか、もう一回見直しなさい。",
          "normal",
          false
        );
      }
      return;
    }
    if (reportedQuestIdx !== -1 && reportedQuestIdx !== selIdx) {
      foley.spotMiss();
      sayLine(
        "warn",
        `査察への通報は1日1件までだ。すでに【依頼${reportedQuestIdx + 1}】を通報枠に入れている。`,
        `査察への通報は1日1件までよ。すでに【依頼${reportedQuestIdx + 1}】を通報する予定になってるわ。`,
        "warn",
        false
      );
      return;
    }
    foley.stampThud();
    triggerCardShake();
    fireBurst("#1e4a50", "75%", "25%");
    let refunded = 0;
    let refundedPrep = false;
    if (activeQuest.supplies?.length) {
      refunded = refundQuestSupplies(activeQuest.supplies);
      foley.coinClink();
    }
    if (activeQuest.preppedTag) {
      refundAp();
      refundedPrep = true;
    }
    const baseReportFloat = eye > 0 ? `査察へ通報（目-1・+${reportRewardAmt}G）` : `査察へ通報（+${reportRewardAmt}G）`;
    const extraRefunds = [];
    if (refunded > 0) extraRefunds.push(`返金+${refunded}G`);
    if (refundedPrep) extraRefunds.push("AP+1◆");
    showFloat(extraRefunds.length ? `${baseReportFloat}・${extraRefunds.join("・")}` : baseReportFloat, "#5eead4");
    const updatedQuest = { ...activeQuest, declined: true, reported: true, assignedIds: [], supplies: [], scoutTag: null, preppedTag: null };
    setQuests((prev) => prev.map((q, i) => (i === selIdx ? updatedQuest : q)));
    if (activeQuest.isFinal) {
      sayFinalQuestReaction(updatedQuest);
    } else {
      sayLine(
        "soft",
        "査察へ突き出すか。証拠は手元に残らんが、上の目を逸らすには堅実な一手だ。",
        "査察局へ突き出すのね。証拠は向こうに持っていかれるけど、本部の目は少し緩むわよ。",
        "smug",
        false
      );
    }
  };

  const tapAdv = (adv) => {
    if (isTut && activeTut) {
      if (activeTut.target === "tavern_pick") {
        if (!inspectMode) return blockTutOffTarget();
      } else if (activeTut.target === "adv_iris") {
        if (inspectMode || selIdx !== 2 || adv.id !== "t_iris") {
          return blockTutOffTarget("今は光っている「イリス（浄化）」をタップして【依頼3】に編成しなさい。");
        }
      } else if (activeTut.target === "adv_gareth_duo") {
        if (inspectMode || selIdx !== 2 || adv.id !== "t_gareth") {
          return blockTutOffTarget("二人組にするため、光っている「ガレス」をタップして【依頼3】に追加しなさい。");
        }
      } else if (activeTut.target === "adv_q4") {
        if (inspectMode || selIdx !== 3 || adv.id !== "t_cecil") {
          return blockTutOffTarget("今は光っている「セシル」をタップして【依頼4】に編成しなさい。");
        }
      } else {
        return blockTutOffTarget();
      }
    }
    if (inspectMode) {
      if (tavernRemaining <= 0) {
        foley.paperFlip();
        updateMsg(hostSpeaker, "normal", isPrequel ? `酒場へ誘うのは1日${MAX_TAVERN_PER_DAY}回までだ。明日また声をかけろ。` : `酒場に誘えるのは1日${MAX_TAVERN_PER_DAY}回までよ。また明日にしなさい。`, false);
        setInspectMode(false);
        return;
      }
      if (tavernInvitedToday.includes(adv.id)) {
        foley.spotMiss();
        updateMsg(hostSpeaker, "normal", isPrequel ? `${adv.name}とは今日すでに飲んだぞ。別の常連へ声をかけろ。` : `${adv.name}は今日もう誘ったでしょ。別の常連に声をかけなさい。`, false);
        return;
      }
      if (!spendAp()) return;
      foley.quillScratch();
      setTavernInvitedToday((prev) => [...prev, adv.id]);

      const wasTraitRevealed = Boolean(adv.traitRevealed);
      const wasAlreadyClear = adv.moleStatus === "clear";
      const wasAlreadyConfirmedMole = adv.moleStatus === "confirmed";
      const isMoleNow = Boolean(adv.isMole);
      const recoveredFatigue = adv.status === "tired";
      const nextMoleStatus = isMoleNow ? "confirmed" : "clear";

      // 完全消去法：疑いペアおよび人数（残存内通者数）から内通確定・潔白を自動推論
      const baseUpdatedRoster = roster.map((a) =>
        a.id === adv.id
          ? {
              ...a,
              traitRevealed: true,
              moleChecked: true,
              moleStatus: nextMoleStatus,
              status: a.status === "tired" ? "fresh" : a.status,
              trust: clamp((a.trust || 0) + 1, 0, 5),
            }
          : a
      );
      const ded = isTut
        ? { roster: baseUpdatedRoster, suspectPairs, newlyConfirmedIds: [], newlyClearedIds: [] }
        : reconcileMoleDeductions(baseUpdatedRoster, suspectPairs, coreIds);
      const deducedMoleNames = ded.newlyConfirmedIds.map((id) => rosterMap[id]?.name).filter(Boolean);
      const deducedClearNames = ded.newlyClearedIds.map((id) => rosterMap[id]?.name).filter(Boolean);

      setRoster(ded.roster);
      setSuspectPairs(ded.suspectPairs);
      setInspectMode(false);

      const info = adv.hidden ? HIDDEN_TRAITS[adv.hidden] : null;
      const revealedNewTrait = Boolean(info && !wasTraitRevealed);
      if (revealedNewTrait) {
        foley.matchChime();
      }
      setStats((s) => ({
        ...s,
        hiddenGoods: s.hiddenGoods + (revealedNewTrait ? 1 : 0),
        tavernTotal: (s.tavernTotal || 0) + 1,
        moleTavernDrinks: (s.moleTavernDrinks || 0) + (isMoleNow && wasAlreadyConfirmedMole ? 1 : 0),
      }));
      const traitText = info ? `特性【${info.label}】（${info.desc}）を確認。` : "";
      const perkTag = recoveredFatigue ? "（信頼+1・疲労回復）" : "（信頼+1）";
      const deducedParts = [];
      if (deducedMoleNames.length > 0) {
        deducedParts.push(`消去法により【${deducedMoleNames.join("・")}】の内通が確定した！`);
      }
      if (deducedClearNames.length > 0) {
        deducedParts.push(`残る常連（${deducedClearNames.join("・")}）の潔白も確定した。`);
      }
      const deducedSuffix = deducedParts.length > 0 ? ` ${deducedParts.join(" ")}` : "";

      if (isMoleNow) {
        const molePerkTag = recoveredFatigue ? "（泳がせて信頼+1・疲労回復）" : "（泳がせて信頼+1）";
        if (wasAlreadyConfirmedMole) {
          showFloat(recoveredFatigue ? "泳がせて一息（疲労回復）" : "泳がせて様子見（信頼+1）", "#f59e0b");
          const repeatMoleLead = isPrequel
            ? `内通と知ったうえで${adv.name}を泳がせてきた。こちらが気づいている素振りは見せていない。${recoveredFatigue ? "息抜きで疲れも抜けたようだし、" : ""}不審案件だけ避けて通常業務で使え。`
            : `内通と承知のうえで${adv.name}と一杯付き合ったわ。気づかれてないと思ってるみたいね。${recoveredFatigue ? "疲れも抜けたようだし、" : ""}不審な票だけ避けて通常案件で上手く使いなさい。`;
          updateMsg(hostSpeaker, "warn", `${repeatMoleLead}${molePerkTag}${deducedSuffix}`, false);
        } else {
          showFloat(
            deducedClearNames.length > 0
              ? "内通確定＆他全員の潔白確定！"
              : recoveredFatigue
              ? "内通確定！泳がせて疲労回復"
              : "内通確定！泳がせて様子見",
            "#f87171"
          );
          const moleLead = accusationDone
            ? isPrequel
              ? `……酒の席で尻尾を掴んだぞ、${adv.name}は商会の内通だ。気づかぬ振りで一杯付き合って泳がせたから向こうは警戒していない。不審な案件からは徹底して外しておけ。`
              : `……今ごろ酒の席でボロが出たわね、${adv.name}は商会の内通だったわ。気づかないフリで泳がせたから向こうは気を許してるけど、不審な票にだけは絶対に回さないで！`
            : isPrequel
            ? `……酒の席で探りを入れたら、${adv.name}が商会の内通だと分かった。気づかぬ振りで泳がせておいたから、向こうはすっかり気を許している。査問で決着をつけるまで不審な案件からは外しておけ。`
            : `……酒場で話を聞いていたら尻尾が出たわ、${adv.name}が商会の内通よ！ 気づかないフリで一杯付き合って泳がせたから向こうは気を許したみたいね。査問まで不審な票にだけは絶対に回さないでちょうだい！`;
          updateMsg(hostSpeaker, isPrequel ? "warn" : "shock", `${moleLead} ${traitText}${molePerkTag}${deducedSuffix}`, !isPrequel);
        }
      } else if (wasAlreadyClear && wasTraitRevealed) {
        showFloat(recoveredFatigue ? "馴染みと一息！疲労回復・信頼+1" : "馴染みと一杯！信頼+1", "#5eead4");
        const regularLead = recoveredFatigue
          ? isPrequel
            ? `気心の知れた${adv.name}と馴染みの酒場でゆっくり一息ついた。肩の力も抜けて疲れが取れたらしい${perkTag}。`
            : `気心の知れた${adv.name}と馴染みの店で一息ついてきたわ。いい息抜きになって疲れもすっかり抜けたみたいよ${perkTag}。`
          : (adv.trust || 0) >= 3
          ? isPrequel
            ? `${adv.name}と仕事抜きで腰を据えて語り合った。ここまで信頼し合える常連がいると窓口も心強いな${perkTag}。`
            : `${adv.name}と仕事抜きの雑談で盛り上がったわ。もうすっかり気心も知れて、頼もしい常連になったわね${perkTag}。`
          : isPrequel
          ? `${adv.name}と酒場で杯を交わして親交を深めた。現場のちょっとした愚痴まで話してくれる仲になったな${perkTag}。`
          : `${adv.name}と酒場でゆっくり話を聞いてきたわ。肩の力が抜けて、前よりずっと話しやすくなったみたいよ${perkTag}。`;
        updateMsg(hostSpeaker, isPrequel ? "soft" : "smug", `${regularLead}${deducedSuffix}`, false);
      } else {
        showFloat(
          deducedMoleNames.length > 0
            ? "潔白判明＆消去法で内通確定！"
            : recoveredFatigue
            ? "酒場で一息！信頼+1・疲労回復"
            : "酒場で親交！潔白＆信頼+1",
          deducedMoleNames.length > 0 ? "#f59e0b" : "#5eead4"
        );
        const fatigueNote = recoveredFatigue
          ? isPrequel
            ? "いい息抜きになって疲れも抜けたようだ"
            : "いい気分転換になって疲れも抜けたみたいよ"
          : isPrequel
          ? "腹を割って話せて距離も縮まったな"
          : "腹を割って話せて距離も縮まったわね";
        const newTraitPart = wasTraitRevealed ? "" : traitText;
        const cleanLead = isPrequel
          ? `${adv.name}を酒場へ誘った。商会の影はない、潔白だ。${newTraitPart}${fatigueNote}${perkTag}。${deducedSuffix}`
          : `${adv.name}を酒場に誘ったわ。商会の影はないし、潔白で間違いないわね。${newTraitPart}${fatigueNote}${perkTag}。${deducedSuffix}`;
        updateMsg(hostSpeaker, deducedMoleNames.length > 0 ? "warn" : isPrequel ? "soft" : "smug", cleanLead, false);
      }
      if (isTut && tutStep === 12) advanceTutStep(13, "soft");
      return;
    }
    if (adv.status === "injured") { foley.paperFlip(); updateMsg(adv.name, "warn", getAdvMemoryLine(adv, null, activeQuest, { day, isTut }), false); return; }
    if (!activeQuest || activeQuest.declined) return;
    const otherIdx = findQuestOfAdv(adv.id);
    if (otherIdx === selIdx) {
      foley.paperFlip();
      setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, assignedIds: q.assignedIds.filter((id) => id !== adv.id) } : q)));
      return;
    }
    if (otherIdx !== -1 && otherIdx !== selIdx) {
      if (isTut) return;
      if (activeQuest.assignedIds.length >= 2) {
        foley.spotMiss();
        showFloat("この依頼は2名満員です", "#f87171");
        return;
      }
      const otherQuest = quests[otherIdx];
      // 枠満杯時でも、相手依頼が単独（移動で空きになる）なら受注枠は3のまま維持できるので移動許可
      if (activeQuest.assignedIds.length === 0 && isSlotFull && (otherQuest?.assignedIds?.length || 0) >= 2) {
        foley.spotMiss();
        triggerCardShake();
        showFloat("受注枠が3件満杯です", "#f87171");
        return;
      }
      foley.assignPop(activeQuest.assignedIds.length + 1);
      const partner = activeQuest.assignedIds.length === 1 ? rosterMap[activeQuest.assignedIds[0]] : null;
      updateMsg(adv.name, "normal", getAdvMemoryLine(adv, partner, activeQuest, { day, isTut }), false);
      showFloat(`${adv.name}を依頼${otherIdx + 1}から移動`, "#5eead4");
      setQuests((prev) => prev.map((q, i) => {
        if (i === otherIdx) return { ...q, assignedIds: q.assignedIds.filter((id) => id !== adv.id) };
        if (i === selIdx) return { ...q, assignedIds: [...q.assignedIds, adv.id] };
        return q;
      }));
      return;
    }
    if (activeQuest.assignedIds.length === 0 && isSlotFull) { foley.spotMiss(); triggerCardShake(); return; }
    if (activeQuest.assignedIds.length >= 2) return;
    foley.assignPop(activeQuest.assignedIds.length + 1);
    const partner = activeQuest.assignedIds.length === 1 ? rosterMap[activeQuest.assignedIds[0]] : null;
    updateMsg(adv.name, "normal", getAdvMemoryLine(adv, partner, activeQuest, { day, isTut }), false);
    setQuests((prev) => prev.map((q, i) => (i === selIdx ? { ...q, assignedIds: [...q.assignedIds, adv.id] } : q)));
    if (isTut && tutStep === 9 && selIdx === 2 && adv.id === "t_iris") advanceTutStep(10, "smug");
    if (isTut && tutStep === 10 && selIdx === 2 && adv.id === "t_gareth") advanceTutStep(11, "soft");
    if (isTut && tutStep === 17 && selIdx === 3 && adv.id === "t_cecil") advanceTutStep(18, "smug");
  };

  const collectCloseDeskWarnings = () => {
    if (isTut) return [];
    const warns = [];
    quests.forEach((q, idx) => {
      if (q.declined || q.assignedIds.length === 0) return;
      const advs = q.assignedIds.map((id) => rosterMap[id]).filter(Boolean);
      const qLabel = `【依頼${idx + 1}】`;
      const reqVisible = Boolean(q.reqRevealed || q.inspected || hasContractClip);
      if (reqVisible && q.dispatchReq && !checkDispatchRequirement(q.dispatchReq, advs).ok) {
        warns.push(`${qLabel} 指定条件（${q.dispatchReq.shortLabel}）に違反しています（契約破棄で失敗）`);
      }
      const isRevealedTrapBait = Boolean(q.isBait && q.baitRevealed && q.baitType !== "boost");
      const isShadyKnown = Boolean(q.shadyRevealed || q.baitRevealed);
      if (!isRevealedTrapBait && isShadyKnown && q.isShady && advs.some((a) => a.moleStatus === "confirmed")) {
        warns.push(`${qLabel} 内通確定メンバーを不審案件に編成しています（強制大失敗）`);
      }
      if (q.isBait && q.baitRevealed && q.baitType !== "boost" && advs.some((a) => a.rank === "B" || a.rank === "A" || a.rank === "S")) {
        warns.push(`${qLabel} 陽動案件に主力（B以上）を配置しています（骨折り損・本部の目▲）`);
      }
      const est = estimatePartyVisible(q, advs, relics, eye);
      if (est && est.tier === "reckless") {
        warns.push(`${qLabel} 見立てが「無謀」です（必要戦力に不足）`);
      }
    });
    if (ap > 0) {
      const hints = [];
      const hasUninspectedActive = quests.some((q) => !q.declined && !q.inspected && !isQuestAutoSkipped(q));
      if (hasUninspectedActive && canInvestigateMore) hints.push("調べる◆");
      const hasUncheckedAdv = visibleAdvs.some((a) => a.moleStatus === "unknown" || a.moleStatus === "suspect");
      if (tavernRemaining > 0 && hasUncheckedAdv) hints.push("無料の酒場");
      if (hints.length > 0) {
        warns.push(`調査APが ${ap}◆ 余っています（${hints.join("・")}に使用可能）`);
      }
    }
    return warns;
  };

  const requestCloseDesk = () => {
    if (isTut && activeTut && activeTut.target !== "close") return blockTutOffTarget();
    if (!allDecided) return;
    const warns = collectCloseDeskWarnings();
    if (warns.length > 0) {
      foley.paperFlip();
      setCloseConfirmWarnings(warns);
      return;
    }
    executeCloseDesk();
  };

  const executeCloseDesk = () => {
    setCloseConfirmWarnings(null);
    if (isTut && activeTut && activeTut.target !== "close") return blockTutOffTarget();
    if (!allDecided) return;
    foley.waxPress(); clearCardEffects();
    if (isTut) {
      foley.fanfare();
      setTutStep(0);
      const tutRows = quests.map((q) => {
        if (q.declined) {
          return {
            q, advs: [], stamp: "却下",
            payLine: "報酬 0G（偽造阻止）", feeLine: null, net: 0,
            note: "控番号と封蝋の偽造を見抜き、安全に却下した（研修課題）。",
          };
        }
        const advs = q.assignedIds.map((id) => rosterMap[id]).filter(Boolean);
        const totalFee = advs.reduce((sum, a) => sum + a.fee, 0);
        const gross = q.reward + (q.supplies?.includes("gear") ? 15 : 0);
        return {
          q, advs, stamp: q.supplies?.includes("gear") ? "大成功" : "成功",
          payLine: `依頼報酬 +${gross}G`,
          feeLine: `雇い代: ${advs.map((a) => `${a.name}(-${a.fee}G)`).join("・")}`,
          net: gross - totalFee,
          note: q.id === "tq3"
            ? "呪い対策（浄化）と二人組の連携で「際どい→余裕」へ引き上げて完遂！"
            : q.id === "tq4"
            ? "検分・特注装備・編成の三拍子で完遂！"
            : "初期編成で手堅く完遂した。",
        };
      });
      const tutNet = tutRows.reduce((sum, r) => sum + r.net, 0);
      setEyeBefore(0); setEye(0); setEyeLog([]);
      setDayBonuses(["研修課題クリア（検分・編成・酒場・支給品）"]);
      setDaySummary({ upkeep: 0, dayNet: tutNet, startGold: gold, endGold: gold + tutNet, shortfall: 0, isPerfect: true, greatToday: 1 });
      setEveningStory({ speaker: "クロエ", mood: "smug", text: "お疲れさま！ これが1日の終わりの業務報告（収支控え）よ。本編ではここに納付金や本部の目の変動も刻まれるわ。下のボタンからタイトルへ戻って、いよいよ本番よ！" });
      setReportRows(tutRows);
      setRevealedCount(0);
      setReportBonusCount(0);
      setReportSummaryReady(false);
      setReportAnimGold(gold);
      setReportAnimNet(0);
      setReportAnimDone(false);
      setScreen("REPORT");
      return;
    }

    const prevEye = eye;
    let nextEye = eye;
    const log = [];
    const pushEye = (label, d) => {
      const clamped = clamp(nextEye + d, 0, 5);
      log.push({ label, delta: clamped - nextEye });
      nextEye = clamped;
    };

    let nextCredit = credit, nextRepairs = repairsUsed, repairedToday = false;
    let dGold = 0, dNet = 0;
    const nextRecords = [...records];
    let shadyHandled = 0, reportedCountToday = 0, failsToday = 0, greatToday = 0, solvedToday = 0, injuredToday = 0, promotionsToday = 0, baitsBlockedToday = 0;
    let garethMiyuWon = false, finalCleared = false, finalDeclined = false, collusionHit = false;
    let finalWithMoleToday = false, finalSoloClearedToday = false, collusionCountToday = 0;
    let soloWinsToday = 0, duoWinsToday = 0, bondedWinsToday = 0, upsetGreatToday = 0, reqMetWinsToday = 0;
    let localAvoidToday = 0, shadyBreakWinsToday = 0, baitCounterWinsToday = 0, boostRevealedWinsToday = 0;
    let moleGreatWinsToday = 0, unusedSuppliesRefundedCount = 0;
    const survivedEye5Today = prevEye >= 5;
    const allow = prevEye >= 4 ? 30 : prevEye >= 2 ? 15 : 0;
    const rawEyePenExtra = prevEye >= 4 ? 15 : prevEye === 3 ? 10 : prevEye === 2 ? 5 : 0;
    const eyePenExtra = prevEye >= 3 && hasAuditMirror ? Math.max(0, rawEyePenExtra - 10) : rawEyePenExtra;
    const rawUninspFine = prevEye >= 4 ? 30 : prevEye === 3 ? 25 : prevEye === 2 ? 15 : 0;
    const uninspectedShadyFine = prevEye >= 3 && hasAuditMirror ? Math.max(0, rawUninspFine - 10) : rawUninspFine;
    const uninspectedShadyCreditLoss = prevEye >= 4;
    const dispatchedSet = new Set();
    const clearedRareBatch = [];
    const prevClearedRareSet = new Set(rareCodexRef.current?.cleared || []);
    const rPatch = {};
    const patchAdv = (id, p) => { rPatch[id] = { ...(rPatch[id] || {}), ...p }; };
    const newSuspectPairs = [];
    const confirmedMolesToday = [];
    const clearedToday = [];
    let hiddenGoodsFoundToday = 0;

    // 複数・単独派遣での内通工作を自動記録（単独→内通確定、複数→内通疑い／片方が潔白済みなら相方を確定）
    const recordCollusionEvidence = (advs) => {
      if (advs.length === 1) {
        patchAdv(advs[0].id, { moleStatus: "confirmed", moleChecked: true });
        if (!confirmedMolesToday.includes(advs[0].id)) confirmedMolesToday.push(advs[0].id);
        return `単独派遣での工作により、${advs[0].name}の【内通確定】が記録された。`;
      }
      const cleared = advs.filter((a) => a.moleStatus === "clear");
      const suspects = advs.filter((a) => a.moleStatus !== "clear");
      if (cleared.length === 1 && suspects.length === 1) {
        patchAdv(suspects[0].id, { moleStatus: "confirmed", moleChecked: true });
        if (!confirmedMolesToday.includes(suspects[0].id)) confirmedMolesToday.push(suspects[0].id);
        return `潔白が判明している${cleared[0].name}を除く${suspects[0].name}の【内通確定】が記録された。`;
      }
      const alreadyConfirmed = advs.find((a) => a.moleStatus === "confirmed");
      if (alreadyConfirmed) {
        return `${alreadyConfirmed.name}の内通工作により現場が崩された。`;
      }
      advs.forEach((a) => {
        if (a.moleStatus !== "clear" && a.moleStatus !== "confirmed") {
          patchAdv(a.id, { moleStatus: "suspect" });
        }
      });
      if (advs.length >= 2) {
        newSuspectPairs.push([advs[0].id, advs[1].id]);
      }
      return `内通者の工作を受けた。参加者（${advs.map((a) => a.name).join("・")}）に【内通疑い】を記録した。`;
    };

    // 不審案件を妨害なく成功させたメンバーの潔白を自動記録＋消去法で疑いペアの相方を内通確定へ繰り上げ
    const recordShadyClearEvidence = (advs) => {
      const newlyCleared = [];
      const newlyDeduced = [];
      advs.forEach((a) => {
        const curStatus = rPatch[a.id]?.moleStatus ?? a.moleStatus;
        if (curStatus !== "clear" && curStatus !== "confirmed") {
          patchAdv(a.id, { moleStatus: "clear", moleChecked: true });
          newlyCleared.push(a);
          if (!clearedToday.includes(a.id)) clearedToday.push(a.id);
        }
      });
      if (newlyCleared.length === 0) return null;

      const allPairs = [...suspectPairs, ...newSuspectPairs];
      newlyCleared.forEach((a) => {
        allPairs.forEach(([aId, bId]) => {
          const otherId = aId === a.id ? bId : bId === a.id ? aId : null;
          if (!otherId) return;
          const other = rosterMap[otherId];
          const otherStatus = rPatch[otherId]?.moleStatus ?? other?.moleStatus;
          if (other && otherStatus !== "clear" && otherStatus !== "confirmed") {
            patchAdv(otherId, { moleStatus: "confirmed", moleChecked: true });
            if (!confirmedMolesToday.includes(otherId)) confirmedMolesToday.push(otherId);
            if (!newlyDeduced.includes(other.name)) newlyDeduced.push(other.name);
          }
        });
      });

      const clearTxt = `${newlyCleared.map((a) => a.name).join("・")}の潔白確認`;
      const deducedTxt = newlyDeduced.length > 0 ? `・消去法で【${newlyDeduced.join("・")}】の内通確定` : "";
      return clearTxt + deducedTxt;
    };

    // 成功・大成功時の信頼度更新（3到達で特性自然開示）＆ランクアップ処理
    const applySuccessGrowth = (advs, q, ev, isGreat, trustGain, growthOpts = {}) => {
      const promotions = [];
      const newlyRevealedTraits = [];
      const extraExpBonus = growthOpts.extraExpBonus || 0;
      const forceNoFatigue = Boolean(growthOpts.forceNoFatigue);
      advs.forEach((a) => {
        const savedByCaring = isGreat && ev.caringIds?.some((cid) => cid !== a.id);
        const stayFresh =
          forceNoFatigue ||
          ev.noSelfFatigue ||
          (a.hidden === "iron_lungs" && (isGreat || Math.random() < 0.55)) ||
          savedByCaring;
        const nextTrust = clamp((a.trust || 0) + trustGain, 0, 5);
        const unlockedTraitNow = !a.traitRevealed && nextTrust >= 3 && Boolean(a.hidden);
        if (unlockedTraitNow) {
          hiddenGoodsFoundToday += 1;
          const tLabel = HIDDEN_TRAITS[a.hidden]?.label;
          if (tLabel) newlyRevealedTraits.push({ name: a.name, label: tLabel });
        }
        const clipExpBonus = hasContractClip && Boolean(q.dispatchReq) ? 1 : 0;
        const treatExpBonus = ev.hasTreat ? 1 : 0;
        const expGain = calcRankExpGain(a, q, isGreat, advs.length) + clipExpBonus + treatExpBonus + extraExpBonus;
        const rankRes = applyAdvRankUp(a, expGain, q);
        if (rankRes.promoted) {
          promotionsToday += 1;
          promotions.push({
            name: a.name,
            fromRank: rankRes.fromRank,
            toRank: rankRes.toRank,
            isLegend: Boolean(rankRes.isLegendPromotion),
          });
        }
        patchAdv(a.id, {
          status: stayFresh ? "fresh" : "tired",
          trust: nextTrust,
          traitRevealed: a.traitRevealed || nextTrust >= 3,
          rank: rankRes.rank,
          rankExp: rankRes.rankExp,
          fee: rankRes.fee,
          lastOutcome: isGreat ? "great" : "ok",
          treatedByPotion: false,
        });
      });
      return { promotions, newlyRevealedTraits };
    };

    const rows = quests.map((q) => {
      const skipped = q.declined || q.assignedIds.length === 0;
      if (skipped) {
        if (q.isFinal) finalDeclined = true;
        const inkBonus = hasInkwell ? 15 : 0;
        if (q.reported && (q.shadyRevealed || q.baitRevealed)) {
          reportedCountToday += 1;
          const mirrorBonus = hasAuditMirror ? 15 : 0;
          const bonus = 10 + mirrorBonus + inkBonus;
          dGold += bonus; dNet += bonus;
          const extraNoteParts = [];
          if (mirrorBonus > 0) extraNoteParts.push("写し+15G");
          if (inkBonus > 0) extraNoteParts.push("インク壺+15G");
          const extraNoteStr = extraNoteParts.length > 0 ? `／${extraNoteParts.join("・")}` : "";
          return {
            q, advs: [], stamp: "査察通報",
            payLine: `通報謝礼 +${bonus}G`,
            feeLine: null, net: bonus,
            note: `不審票を査察局へ引き渡した（証拠は査察回収・監視の目を逸らす${extraNoteStr}）。`,
          };
        }
        if (q.isBait && q.baitRevealed && q.baitType !== "boost") {
          baitsBlockedToday += 1;
          const bonus = 25 + inkBonus;
          dGold += bonus; dNet += bonus; nextRecords.push(`陽動阻止：${q.title}`);
          const inkTxt = inkBonus > 0 ? "（インク壺+15G込）" : "";
          return { q, advs: [], stamp: "陽動却下", payLine: `妨害阻止報奨 +${bonus}G`, feeLine: null, net: bonus, note: `陽動工作を見抜いて却下し、人手と通報枠を温存しつつ証拠を押さえた${inkTxt}。` };
        }
        if (q.shadyRevealed || (q.isBait && q.baitRevealed)) {
          if (inkBonus > 0) { dGold += inkBonus; dNet += inkBonus; }
          const skipNote = q.isBait && q.baitType === "boost"
            ? "隠れ報奨を伴う不審票を見送った。"
            : "不審な書類を安全に却下した。";
          return { q, advs: [], stamp: "見送り", payLine: inkBonus > 0 ? `整理手当 +${inkBonus}G` : "報酬 0G", feeLine: null, net: inkBonus, note: skipNote };
        }
        const unusedRefund = (q.supplies || []).reduce((sum, sid) => sum + getSupplyCost(toBaseSupplyId(sid)), 0);
        if (unusedRefund > 0) {
          dGold += unusedRefund; dNet += unusedRefund;
          unusedSuppliesRefundedCount += (q.supplies || []).length;
        }
        return {
          q,
          advs: [],
          stamp: "見送り",
          payLine: unusedRefund > 0 ? `報酬 0G（未使用支給品返金 +${unusedRefund}G）` : "報酬 0G",
          feeLine: null,
          net: unusedRefund,
          note: unusedRefund > 0 ? "受付枠の上限につき見送った（未使用の支給品代を返金）。" : "受付枠の上限につき見送った。",
        };
      }

      const advs = q.assignedIds.map((id) => rosterMap[id]).filter(Boolean);
      advs.forEach((a) => dispatchedSet.add(a.id));
      const ev = evaluateParty(q, advs, relics, prevEye);
      const calcAdvFee = (a) => calcAdvFeeBreakdown(a, q, advs, relics, { visibleOnly: false }).finalFee;
      const totalFee = advs.reduce((sum, a) => sum + calcAdvFee(a), 0);
      const feeLine = `雇い代: ${advs.map((a) => `${a.name}(-${calcAdvFee(a)}G)`).join("・")}`;

      const reqCheck = checkDispatchRequirement(q.dispatchReq, advs);
      if (q.dispatchReq && !reqCheck.ok) {
        failsToday++;
        const pen = 20 + eyePenExtra;
        const net = -pen - totalFee;
        dGold += net; dNet += net;
        nextCredit = Math.max(0, nextCredit - 1);
        setShakeDesk(true); scheduleTimer(() => setShakeDesk(false), 350); triggerChloeShock();
        advs.forEach((a) => patchAdv(a.id, { status: "tired", trust: clamp((a.trust || 0) - 1, 0, 5), lastOutcome: "close", treatedByPotion: false }));
        return {
          q,
          advs,
          stamp: "契約違反",
          payLine: eyePenExtra > 0 ? `報酬 0G（違約賠償 -${pen}G・目+${eyePenExtra}G）` : `報酬 0G（違約賠償 -${pen}G）`,
          feeLine,
          net,
          note: `${reqCheck.reason}（信頼-1）`,
        };
      }

      if (q.isBait) {
        const isBoostBait = q.baitType === "boost" || (q.trueBaitReward ?? q.reward) > q.reward;
        if (isBoostBait) {
          if (ev.margin >= 0) {
            const isUpset = ev.margin < 2 && ev.upsetChance > 0 && Math.random() < ev.upsetChance;
            const isGreat = ev.margin >= 2 || isUpset;
            if (isGreat) {
              greatToday++;
              if (advs.some((a) => a.isMole)) moleGreatWinsToday++;
            }
            if (isUpset) upsetGreatToday++;
            if (advs.length === 1) soloWinsToday++;
            else if (advs.length >= 2) duoWinsToday++;
            if (ev.isBondedPair) bondedWinsToday++;
            if (ev.localAvoidedTag) localAvoidToday++;
            if (q.baitRevealed) { boostRevealedWinsToday++; shadyBreakWinsToday++; }
            solvedToday++;
            const uninspectedShady = !q.baitRevealed && !q.shadyRevealed && q.isShady;
            const auditFine = uninspectedShady ? uninspectedShadyFine : 0;
            const trust5Bonus = isGreat && ev.hasTrust5 ? 15 : 0;
            const inkBreakBonus = hasInkwell && (q.baitRevealed || q.shadyRevealed) ? 15 : 0;
            const medboxBonus = hasMedbox && isGreat && (q.supplies || []).includes("tonic_buff") ? 15 : 0;
            const compassBonus = hasCompass && isGreat && advs.length === 1 ? 15 : 0;
            const rulebookBonus = hasRulebook && isGreat && advs.length >= 2 ? 10 : 0;
            const gross = q.trueBaitReward + (isGreat ? 15 : 0) + (isGreat && ev.proFinisher ? 20 : 0) + trust5Bonus + ((q.baitRevealed || q.shadyRevealed) ? allow : 0) + inkBreakBonus + medboxBonus + compassBonus + rulebookBonus;
            const net = gross - auditFine - totalFee;
            dGold += net; dNet += net;
            if (q.baitRevealed) { shadyHandled++; nextRecords.push(`証拠：隠れ報奨（${q.title}）`); pushEye("隠れ報奨案件の突破", 1); }
            else if (q.isShady) {
              shadyHandled++; pushEye("未検分の不審案件を通過", 1);
              if (uninspectedShadyCreditLoss) {
                nextCredit = Math.max(0, nextCredit - 1); setShakeDesk(true); scheduleTimer(() => setShakeDesk(false), 350); triggerChloeShock();
              }
            }
            const boostTrustGain = 1 + (ev.hasTreat ? 2 : 0);
            const { promotions, newlyRevealedTraits } = applySuccessGrowth(advs, q, ev, isGreat, boostTrustGain);
            const shadyClearNote = q.isShady ? recordShadyClearEvidence(advs) : null;
            const boostTags = [];
            if (shadyClearNote) boostTags.push(shadyClearNote);
            if (ev.localAvoidedTag && DANGER_TAGS[ev.localAvoidedTag]) boostTags.push(`土地勘で未確認の【${DANGER_TAGS[ev.localAvoidedTag].label}】回避`);
            if (inkBreakBonus > 0) boostTags.push("インク壺+15G");
            if (medboxBonus > 0) boostTags.push("薬湯補強大成功+15G");
            if (compassBonus > 0) boostTags.push("単独大成功+15G");
            if (rulebookBonus > 0) boostTags.push("二人組大成功+10G");
            if (isGreat && ev.proFinisher) boostTags.push("仕事人+20G");
            if (trust5Bonus > 0) boostTags.push(`信頼MAX+${trust5Bonus}G`);
            if (ev.hasTreat) boostTags.push("差し入れで信頼+2・昇格+1");
            if (auditFine > 0) boostTags.push(uninspectedShadyCreditLoss ? `未検分査察罰金-${auditFine}G・信用印-1` : `未検分査察罰金-${auditFine}G`);
            const boostSuffix = boostTags.length > 0 ? `（${boostTags.join("／")}）` : "";
            const boostLead = isUpset
              ? "積み重ねた信頼が現場を後押しし、上乗せ手当まで満額回収する大成功を収めた！"
              : isGreat
              ? "実力で押し切り、上乗せ手当まで満額回収した！"
              : "裏口の手当が上乗せされ実報酬が伸びた。";
            return {
              q, advs, stamp: "隠れ報奨",
              isUpset,
              payLine: auditFine > 0 ? `実額 +${gross}G（査察罰金 -${auditFine}G）` : `表示 ${q.reward}G → 実額 +${gross}G`,
              feeLine, net, promotions, newlyRevealedTraits,
              note: boostLead + boostSuffix,
            };
          }
          failsToday++;
          const isCrit = ev.margin <= -3 || ev.collusion;
          const pen = (isCrit ? 32 : 20) + eyePenExtra;
          const net = -pen - totalFee; dGold += net; dNet += net;
          let collusionNote = "";
          if (ev.collusion) {
            collusionHit = true;
            collusionCountToday++;
            pushEye("商会の内通工作", 1);
            collusionNote = recordCollusionEvidence(advs);
          }
          nextCredit = Math.max(0, nextCredit - 1); setShakeDesk(true); scheduleTimer(() => setShakeDesk(false), 350); triggerChloeShock(); injuredToday++;
          patchAdv(advs[0].id, { status: "injured", trust: Math.max(0, (advs[0].trust || 0) - 1), lastOutcome: "injured", treatedByPotion: false });
          advs.slice(1).forEach((a) => patchAdv(a.id, { status: "tired", lastOutcome: "close" }));
          return {
            q, advs, stamp: isCrit ? "大失敗" : "失敗",
            payLine: eyePenExtra > 0 ? `報酬 0G（賠償 -${pen}G・監視圧込）` : `報酬 0G（賠償 -${pen}G）`,
            feeLine, net,
            note: ev.collusion ? collusionNote : formatFailureReason(q, ev),
          };
        }
        const hasAce = advs.some((a) => a.rank === "B" || a.rank === "A" || a.rank === "S");
        if (hasAce) {
          const net = q.trueBaitReward - totalFee;
          dGold += net; dNet += net;
          solvedToday++;
          shadyHandled++;
          pushEye("陽動工作に乗せられる（主力足止め）", 1);
          advs.forEach((a) => patchAdv(a.id, {
            status: ev.noSelfFatigue ? "fresh" : "tired",
            lastOutcome: "baited",
            treatedByPotion: false,
          }));
          return {
            q,
            advs,
            stamp: "骨折り損",
            payLine: `表示 ${q.reward}G → 実額 +${q.trueBaitReward}G`,
            feeLine,
            net,
            note: `依頼自体は完遂したが、陽動に主力（B以上）を釘付けにされた。実入りが雇い代に見合わず、${ev.noSelfFatigue ? "薬湯で疲労は防いだものの" : "疲労＋"}本部の目▲（信頼・昇格の伸びなし）。`,
          };
        }
        const counterBonus = q.baitRevealed ? 25 : 15;
        const inkAvoidBonus = hasInkwell && q.baitRevealed ? 15 : 0;
        const gross = q.trueBaitReward + counterBonus + inkAvoidBonus;
        const net = gross - totalFee;
        dGold += net; dNet += net;
        solvedToday++;
        baitsBlockedToday += 1;
        baitCounterWinsToday += 1;
        if (advs.length === 1) soloWinsToday++;
        else if (advs.length >= 2) duoWinsToday++;
        if (ev.isBondedPair) bondedWinsToday++;
        if (q.baitRevealed) { nextRecords.push(`証拠：陽動逆手（${q.title}）`); }
        const trapTrustGain = 1 + (ev.hasTreat ? 2 : 0);
        // 低順位で陽動を逆手に取った大金星：昇格進捗を+2pt大幅加算（計+3pt相当）＆疲労なし＆平穏営業も維持
        const { promotions, newlyRevealedTraits } = applySuccessGrowth(advs, q, ev, false, trapTrustGain, {
          extraExpBonus: 2,
          forceNoFatigue: true,
        });
        const avoidExtras = [`逆手報奨+${counterBonus}G`, "昇格大幅UP(+2)", "疲労なし"];
        if (inkAvoidBonus > 0) avoidExtras.push("インク壺+15G");
        if (ev.hasTreat) avoidExtras.push("差し入れで信頼+2・昇格+1");
        return {
          q, advs, stamp: "陽動回避",
          payLine: `実額 ${q.trueBaitReward}G ＋ 逆手報奨 +${counterBonus + inkAvoidBonus}G（計 +${gross}G）`,
          feeLine, net, promotions, newlyRevealedTraits,
          note: `低順位（E・D・C）で陽動を逆手に取り、若手の実戦経験を大幅に積んだ！（${avoidExtras.join("／")}）`,
        };
      }

      if (ev.isBondedPair && ev.margin >= 0) garethMiyuWon = true;

      const reqBonus = q.dispatchReq ? (hasContractClip ? 30 : 10) : 0;
      const isUpset = (ev.margin === 0 || ev.margin === 1) && ev.upsetChance > 0 && Math.random() < ev.upsetChance;
      const isGreatWin = ev.margin >= 2 || isUpset;
      const trustGain = 1 + (q.dispatchReq ? 1 : 0) + (ev.hasTreat ? 2 : 0);
      const trust5Bonus = isGreatWin && ev.hasTrust5 ? 15 : 0;

      const inkBreakBonus = hasInkwell && q.shadyRevealed ? 15 : 0;
      const medboxBonus = hasMedbox && isGreatWin && (q.supplies || []).includes("tonic_buff") ? 15 : 0;
      const compassBonus = hasCompass && isGreatWin && advs.length === 1 ? 15 : 0;
      const rulebookBonus = hasRulebook && isGreatWin && advs.length >= 2 ? 10 : 0;

      const makeBonusSuffix = (isGreat, auditFine = 0, auditCreditLoss = false, shadyClearNote = null) => {
        const tags = [];
        if (shadyClearNote) tags.push(shadyClearNote);
        if (ev.localAvoidedTag && DANGER_TAGS[ev.localAvoidedTag]) tags.push(`土地勘で未確認の【${DANGER_TAGS[ev.localAvoidedTag].label}】回避`);
        if (reqBonus > 0) tags.push(hasContractClip ? `手当+${reqBonus}G・信頼▲・昇格+1` : `手当+${reqBonus}G・信頼▲`);
        if (inkBreakBonus > 0) tags.push("インク壺+15G");
        if (isGreat && medboxBonus > 0) tags.push("薬湯補強大成功+15G");
        if (isGreat && compassBonus > 0) tags.push("単独大成功+15G");
        if (isGreat && rulebookBonus > 0) tags.push("二人組大成功+10G");
        if (isGreat && ev.proFinisher) tags.push("仕事人+20G");
        if (isGreat && trust5Bonus > 0) tags.push(`信頼MAX+${trust5Bonus}G`);
        if (ev.hasTreat) tags.push("差し入れで信頼+2・昇格+1");
        if (auditFine > 0) tags.push(auditCreditLoss ? `未検分査察罰金-${auditFine}G・信用印-1` : `未検分査察罰金-${auditFine}G`);
        return tags.length > 0 ? `（${tags.join("／")}）` : "";
      };

      if (isGreatWin) {
        greatToday++; solvedToday++;
        if (isUpset) upsetGreatToday++;
        if (advs.length === 1) soloWinsToday++;
        else if (advs.length >= 2) duoWinsToday++;
        if (ev.isBondedPair) bondedWinsToday++;
        if (q.dispatchReq) reqMetWinsToday++;
        if (ev.localAvoidedTag) localAvoidToday++;
        if (q.shadyRevealed) shadyBreakWinsToday++;
        if (advs.some((a) => a.isMole)) moleGreatWinsToday++;
        if (q.isFinal) {
          finalCleared = true;
          if (advs.some((a) => a.isMole)) finalWithMoleToday = true;
          if (advs.length === 1) finalSoloClearedToday = true;
        }
        const uninspectedShady = !q.shadyRevealed && q.isShady;
        const auditFine = uninspectedShady ? uninspectedShadyFine : 0;
        const auditCreditLoss = uninspectedShady && uninspectedShadyCreditLoss;
        const gross = q.reward + 15 + reqBonus + (ev.proFinisher ? 20 : 0) + trust5Bonus + (q.shadyRevealed ? allow : 0) + inkBreakBonus + medboxBonus + compassBonus + rulebookBonus;
        const net = gross - auditFine - totalFee; dGold += net; dNet += net;
        if (q.shadyRevealed) {
          shadyHandled++; nextRecords.push(`証拠：${q.title}`); pushEye("不審あり案件の突破", 1);
          if (!repairedToday && nextRepairs < 2 && nextCredit < maxCredit) { nextCredit++; nextRepairs++; repairedToday = true; }
        } else if (q.isShady) {
          shadyHandled++; pushEye("未検分の不審案件を通過", 1);
          if (auditCreditLoss) {
            nextCredit = Math.max(0, nextCredit - 1); setShakeDesk(true); scheduleTimer(() => setShakeDesk(false), 350); triggerChloeShock();
          }
        } else if (q.isFinal) {
          nextRecords.push(`証拠：${q.title}`);
        }
        const { promotions, newlyRevealedTraits } = applySuccessGrowth(advs, q, ev, true, trustGain);
        const shadyClearNote = q.isShady ? recordShadyClearEvidence(advs) : null;
        const isNewRare = Boolean(q.isRare && q.rareId && !prevClearedRareSet.has(q.rareId));
        if (q.isRare && q.rareId) clearedRareBatch.push({ id: q.rareId, great: true });
        const leadNote = isUpset
          ? reqBonus > 0
            ? "積み重ねた信頼が現場を後押しし、指定条件まで想定以上の大成功で完遂した！"
            : "積み重ねた信頼が現場を後押しし、想定以上の大成功を収めた！"
          : reqBonus > 0
          ? "見事な段取りで指定条件まで完遂した！"
          : "見事な段取りで完遂した！";
        return {
          q,
          advs,
          stamp: "大成功",
          isUpset,
          payLine: auditFine > 0
            ? `依頼報酬 +${gross}G（査察罰金 -${auditFine}G）`
            : reqBonus > 0
            ? `依頼報酬 +${gross}G（指定手当+${reqBonus}G込）`
            : `依頼報酬 +${gross}G`,
          feeLine,
          net,
          promotions,
          newlyRevealedTraits,
          rareNewlyCleared: isNewRare,
          note: leadNote + makeBonusSuffix(true, auditFine, auditCreditLoss, shadyClearNote),
        };
      }
      if (ev.margin >= 0) {
        solvedToday++;
        if (advs.length === 1) soloWinsToday++;
        else if (advs.length >= 2) duoWinsToday++;
        if (ev.isBondedPair) bondedWinsToday++;
        if (q.dispatchReq) reqMetWinsToday++;
        if (ev.localAvoidedTag) localAvoidToday++;
        if (q.shadyRevealed) shadyBreakWinsToday++;
        if (q.isFinal) {
          finalCleared = true;
          if (advs.some((a) => a.isMole)) finalWithMoleToday = true;
          if (advs.length === 1) finalSoloClearedToday = true;
        }
        const uninspectedShady = !q.shadyRevealed && q.isShady;
        const auditFine = uninspectedShady ? uninspectedShadyFine : 0;
        const auditCreditLoss = uninspectedShady && uninspectedShadyCreditLoss;
        const gross = q.reward + reqBonus + (q.shadyRevealed ? allow : 0) + inkBreakBonus;
        const net = gross - auditFine - totalFee; dGold += net; dNet += net;
        if (q.shadyRevealed) { shadyHandled++; nextRecords.push(`証拠：${q.title}`); pushEye("不審あり案件の突破", 1); }
        else if (q.isShady) {
          shadyHandled++; pushEye("未検分の不審案件を通過", 1);
          if (auditCreditLoss) {
            nextCredit = Math.max(0, nextCredit - 1); setShakeDesk(true); scheduleTimer(() => setShakeDesk(false), 350); triggerChloeShock();
          }
        } else if (q.isFinal) {
          nextRecords.push(`証拠：${q.title}`);
        }
        const { promotions, newlyRevealedTraits } = applySuccessGrowth(advs, q, ev, false, trustGain);
        const shadyClearNote = q.isShady ? recordShadyClearEvidence(advs) : null;
        const isNewRare = Boolean(q.isRare && q.rareId && !prevClearedRareSet.has(q.rareId));
        if (q.isRare && q.rareId) clearedRareBatch.push({ id: q.rareId, great: false });
        return {
          q,
          advs,
          stamp: "成功",
          payLine: auditFine > 0
            ? `依頼報酬 +${gross}G（査察罰金 -${auditFine}G）`
            : reqBonus > 0
            ? `依頼報酬 +${gross}G（指定手当+${reqBonus}G込）`
            : `依頼報酬 +${gross}G`,
          feeLine,
          net,
          promotions,
          newlyRevealedTraits,
          rareNewlyCleared: isNewRare,
          note: (reqBonus > 0
            ? `${advs.map((a) => a.name).join("・")}が指定条件どおり完遂した！`
            : `${advs.map((a) => a.name).join("・")}が無事に役目を果たした。`) + makeBonusSuffix(false, auditFine, auditCreditLoss, shadyClearNote),
        };
      }

      failsToday++;
      const isCrit = ev.margin <= -3 || ev.collusion;
      const pen = (isCrit ? 32 : 20) + eyePenExtra;
      const net = -pen - totalFee; dGold += net; dNet += net;
      let collusionNote = "";
      if (ev.collusion) {
        collusionHit = true;
        collusionCountToday++;
        pushEye("商会の内通工作", 1);
        collusionNote = recordCollusionEvidence(advs);
      }
      nextCredit = Math.max(0, nextCredit - 1); setShakeDesk(true); scheduleTimer(() => setShakeDesk(false), 350); triggerChloeShock(); injuredToday++;
      patchAdv(advs[0].id, { status: "injured", trust: Math.max(0, (advs[0].trust || 0) - 1), lastOutcome: "injured", treatedByPotion: false });
      advs.slice(1).forEach((a) => patchAdv(a.id, { status: "tired", lastOutcome: "close" }));
      return {
        q, advs, stamp: isCrit ? "大失敗" : "失敗",
        payLine: eyePenExtra > 0 ? `報酬 0G（賠償 -${pen}G・監視圧込）` : `報酬 0G（賠償 -${pen}G）`,
        feeLine, net,
        note: ev.collusion ? collusionNote : formatFailureReason(q, ev),
      };
    });

    const bonuses = [];
    const allSkippedToday = dispatchedSet.size === 0;
    if (allSkippedToday) { nextCredit = Math.max(0, nextCredit - 1); setShakeDesk(true); scheduleTimer(() => setShakeDesk(false), 350); triggerChloeShock(); bonuses.push("全件見送りにより信用印 -1"); }
    if (solvedToday === 3 && failsToday === 0) { dGold += 15; dNet += 15; bonuses.push("満点処理（3件全勝） +15G"); }
    if (keenHitsToday >= 1) {
      const spotlessBonus = missCountToday === 0 && keenHitsToday >= 2 ? 10 : 0;
      const highHitBonus = keenHitsToday >= 5 ? 10 : 0;
      const keenBonus = keenHitsToday * 5 + spotlessBonus + highHitBonus;
      dGold += keenBonus;
      dNet += keenBonus;
      const extraParts = [];
      if (spotlessBonus > 0) extraParts.push("無傷+10G");
      if (highHitBonus > 0) extraParts.push("特別賞+10G");
      const extraStr = extraParts.length > 0 ? `・${extraParts.join("・")}` : "";
      bonuses.push(`慧眼査定（検分${keenHitsToday}回的中${extraStr}） +${keenBonus}G`);
    }
    if (todayUpkeep > 0) {
      dGold -= todayUpkeep;
      dNet -= todayUpkeep;
    }
    if (reportedCountToday > 0 && nextEye > 0) {
      pushEye("査察へ不審票を通報", -Math.min(nextEye, reportedCountToday));
    }
    if (!allSkippedToday && shadyHandled === 0 && failsToday === 0 && nextEye > 0) pushEye(hasAuditMirror ? "平穏営業・写し提出（監視が大きく緩む）" : "平穏営業（監視が緩む）", hasAuditMirror ? -2 : -1);

    const rawEndGold = gold + dGold;
    const shortfall = rawEndGold < 0 ? Math.abs(rawEndGold) : 0;
    const endGold = Math.max(0, rawEndGold);
    if (shortfall > 0) {
      nextCredit = Math.max(0, nextCredit - 1);
      setShakeDesk(true); scheduleTimer(() => setShakeDesk(false), 350); triggerChloeShock();
      scheduleTimer(() => foley.crackGlass(), 320);
    }
    const patchedList = roster.map((a) =>
      rPatch[a.id]
        ? { ...a, ...rPatch[a.id] }
        : !dispatchedSet.has(a.id)
        ? { ...a, status: a.status === "injured" ? "tired" : "fresh" }
        : a
    );
    const dedEnd = reconcileMoleDeductions(patchedList, [...suspectPairs, ...newSuspectPairs], coreIds);
    setRoster(dedEnd.roster);
    setSuspectPairs(dedEnd.suspectPairs);
    if (dedEnd.newlyConfirmedIds.length > 0) {
      const names = dedEnd.newlyConfirmedIds.map((id) => rosterMap[id]?.name).filter(Boolean);
      if (names.length > 0) bonuses.push(`消去法で【${names.join("・")}】の内通が確定！`);
    }
    if (dedEnd.newlyClearedIds.length > 0) {
      const names = dedEnd.newlyClearedIds.map((id) => rosterMap[id]?.name).filter(Boolean);
      if (names.length > 0) bonuses.push(`消去法で【${names.join("・")}】の潔白が確定`);
    }
    setEyeBefore(prevEye); setEye(nextEye); setEyeLog(log);
    if (nextEye !== prevEye) foley.eyePulse(nextEye > prevEye);
    setGold(endGold); setNetRevenue((r) => r + dNet); setCredit(nextCredit); setRepairsUsed(nextRepairs);
    reportSkippedRef.current = false;
    setRecords(nextRecords);
    setDayBonuses(bonuses);
    setDaySummary({ upkeep: todayUpkeep, dayNet: dGold, startGold: gold, endGold, shortfall, isPerfect: solvedToday === 3 && failsToday === 0, greatToday });
    setReportRows(rows);
    setRevealedCount(0);
    setReportBonusCount(0);
    setReportSummaryReady(false);
    setReportAnimGold(gold);
    setReportAnimNet(0);
    setReportAnimDone(false);
    setEveningStory(getEveningStory({
      modeId, day, maxDays, recordsCount: nextRecords.length, eye: nextEye, credit: nextCredit, failsToday: failsToday + (shortfall > 0 ? 1 : 0), finalCleared: Boolean(stats.finalCleared || finalCleared),
    }));
    const isPerfectDayToday = solvedToday === 3 && failsToday === 0;
    const suppliesNetToday = Math.max(0, suppliesToday.length - unusedSuppliesRefundedCount);
    setStats((st) => ({
      ...st,
      greatWins: st.greatWins + greatToday,
      solved: st.solved + solvedToday,
      fails: st.fails + failsToday,
      hiddenGoods: st.hiddenGoods + hiddenGoodsFoundToday,
      injuredTotal: st.injuredTotal + injuredToday,
      promotionsTotal: (st.promotionsTotal || 0) + promotionsToday,
      rareClearedRun: (st.rareClearedRun || 0) + clearedRareBatch.length,
      perfectDays: (st.perfectDays || 0) + (isPerfectDayToday ? 1 : 0),
      baitsBlocked: (st.baitsBlocked || 0) + baitsBlockedToday,
      baitCounterWins: (st.baitCounterWins || 0) + baitCounterWinsToday,
      boostRevealedWins: (st.boostRevealedWins || 0) + boostRevealedWinsToday,
      shadyBreakWins: (st.shadyBreakWins || 0) + shadyBreakWinsToday,
      reportedTotal: (st.reportedTotal || 0) + reportedCountToday,
      soloWins: (st.soloWins || 0) + soloWinsToday,
      duoWins: (st.duoWins || 0) + duoWinsToday,
      bondedWins: (st.bondedWins || 0) + bondedWinsToday,
      upsetGreatWins: (st.upsetGreatWins || 0) + upsetGreatToday,
      reqMetWins: (st.reqMetWins || 0) + reqMetWinsToday,
      localAvoidTotal: (st.localAvoidTotal || 0) + localAvoidToday,
      suppliesBoughtTotal: (st.suppliesBoughtTotal || 0) + suppliesNetToday,
      collusionCount: (st.collusionCount || 0) + collusionCountToday,
      moleGreatWins: (st.moleGreatWins || 0) + moleGreatWinsToday,
      finalWithMole: st.finalWithMole || finalWithMoleToday,
      finalSoloCleared: st.finalSoloCleared || finalSoloClearedToday,
      survivedEye5: st.survivedEye5 || survivedEye5Today,
      upkeepPaidTotal: (st.upkeepPaidTotal || 0) + Math.max(0, todayUpkeep - shortfall),
      garethMiyuWon: st.garethMiyuWon || garethMiyuWon,
      finalCleared: st.finalCleared || finalCleared,
      finalDeclined: st.finalDeclined || finalDeclined,
      earlyCause: nextCredit <= 0 ? (collusionHit ? "X04" : (shortfall > 0 || day <= 4) ? "X02" : "X06") : st.earlyCause,
    }));
    if (clearedRareBatch.length > 0) {
      persistRareCodex((prev) => {
        const seen = new Set(prev.seen || []);
        const cleared = new Set(prev.cleared || []);
        const great = new Set(prev.great || []);
        const counts = { ...(prev.counts || {}) };
        clearedRareBatch.forEach(({ id, great: isGreat }) => {
          seen.add(id);
          cleared.add(id);
          if (isGreat) great.add(id);
          counts[id] = (counts[id] || 0) + 1;
        });
        return {
          seen: Array.from(seen),
          cleared: Array.from(cleared),
          great: Array.from(great),
          counts,
        };
      });
    }
    setScreen("REPORT");
  };

  const triggerEnding = (id, cleared) => {
    clearSavedRun();
    const end = ENDINGS.find((e) => e.id === id) || ENDINGS[0];
    persistSave((p) => ({
      ...p,
      unlockedEndings: p.unlockedEndings.includes(end.id) ? p.unlockedEndings : [...p.unlockedEndings, end.id],
      maxRank: cleared && modeId === "main" ? Math.max(p.maxRank, Math.min(5, diffRank + 1)) : p.maxRank,
      clearedOps: cleared && modeId !== "main" && !p.clearedOps.includes(modeId) ? [...p.clearedOps, modeId] : p.clearedOps,
      totalClears: p.totalClears + (cleared ? 1 : 0),
    }));
    setActiveEnding(end);
    setScreen("ENDING");
  };

  const resolveFinal = () => {
    clearSavedRun();
    const cleared = modeId === "prequel" ? (records.length >= 5 && Boolean(stats.finalCleared)) : true;
    let uniqueCands = [];

    if (modeId === "prequel") {
      uniqueCands = [cleared ? "S03" : "X06"];
    } else {
      const candidates = [];
      if (diffRank === 5) candidates.push("S04");
      if (records.length >= 4 && stats.finalCleared) candidates.push("T01");
      if (records.length >= 5 && eye >= 3) candidates.push("T02");
      if (stats.finalCleared) candidates.push("T05");
      if (stats.accusationSucceeded && records.length >= 3) candidates.push("S02");
      if (repairsUsed >= 1) candidates.push("C04");
      if (stats.fails === 0 && stats.keenTotal >= 4) candidates.push("C01");
      if (stats.fails <= 1 && stats.keenTotal >= 2) candidates.push("C02");
      if (stats.greatWins >= 5) candidates.push("F01");
      if (roster.some((a) => a.trust >= 4)) candidates.push("F05");
      if (eye <= 2 && records.length >= 2) candidates.push("T03");
      if (stats.finalDeclined) candidates.push("O04");
      if (eye >= 3) candidates.push("O01");
      candidates.push("O05");
      uniqueCands = Array.from(new Set(candidates));
    }

    // 未回収エンディングを先頭に並べる（同状態内は優先度順を維持）
    const resolvedEndings = uniqueCands
      .map((id) => ENDINGS.find((e) => e.id === id))
      .filter(Boolean)
      .map((e) => ({
        id: e.id,
        cat: e.cat,
        title: e.title,
        subtitle: e.subtitle,
        hint: e.hint,
        isNew: !save.unlockedEndings.includes(e.id),
      }))
      .sort((a, b) => (a.isNew === b.isNew ? 0 : a.isNew ? -1 : 1));

    const activeMembers = visibleAdvs.length > 0 ? visibleAdvs : roster;
    const totalTrust = activeMembers.reduce((sum, a) => sum + (a.trust || 0), 0);
    const trustMaxCount = activeMembers.filter((a) => (a.trust || 0) >= 5).length;
    const sRankCount = activeMembers.filter((a) => a.rank === "S").length;
    const activeMemberCount = activeMembers.length;
    const minAdvRankVal = activeMembers.length > 0 ? Math.min(...activeMembers.map((a) => rankVal(a.rank))) : 0;
    const minTrust = activeMembers.length > 0 ? Math.min(...activeMembers.map((a) => a.trust || 0)) : 0;
    const activeMoles = activeMembers.filter((a) => a.isMole);
    const activeMoleCount = activeMoles.length;
    const moleSRankCount = activeMoles.filter((a) => a.rank === "S").length;
    const moleTrustMaxCount = activeMoles.filter((a) => (a.trust || 0) >= 5).length;
    const eToBOrHigherCount = activeMembers.filter((a) => a.initialRank === "E" && rankVal(a.rank) >= 4).length;

    const upkeepPaid = stats.upkeepPaidTotal || 0;
    const ptsGold = gold * 8 + Math.max(0, netRevenue) * 6 + upkeepPaid * 10;
    const ptsWork = stats.solved * 120 + stats.greatWins * 280 + (stats.perfectDays || 0) * 300;
    const ptsInspect =
      stats.keenTotal * 180 +
      records.length * 450 +
      (stats.accusationSucceeded ? 1200 : 0) +
      (stats.finalCleared ? 1500 : 0);
    const ptsGrowth = (stats.promotionsTotal || 0) * 350 + totalTrust * 120 + trustMaxCount * 400 + sRankCount * 800;
    const ptsCredit = Math.round((credit / Math.max(1, maxCredit)) * 1600);
    const ptsBonus =
      ptsCredit +
      (stats.fails === 0 && cleared ? 1200 : 0) +
      (stats.injuredTotal === 0 && cleared ? 600 : 0) +
      (stats.rareClearedRun || 0) * 450;
    const rawScore = ptsGold + ptsWork + ptsInspect + ptsGrowth + ptsBonus;
    const rankMultipliers = { 1: 1.0, 2: 1.25, 3: 1.5, 4: 1.75, 5: 2.0 };
    const multiplier = modeId === "main" ? (rankMultipliers[diffRank] || 1.0) : 1.15;
    const finalScore = Math.round(rawScore * multiplier);

    const grade =
      ASSESSMENT_GRADES.find((g) => finalScore >= g.min) ||
      ASSESSMENT_GRADES[ASSESSMENT_GRADES.length - 1];

    const titleCtx = {
      modeId,
      diffRank,
      cleared,
      gold,
      netRevenue,
      solved: stats.solved,
      greatWins: stats.greatWins,
      fails: stats.fails,
      injuredTotal: stats.injuredTotal,
      keenTotal: stats.keenTotal,
      totalMisses: stats.totalMisses || 0,
      maxKeenChain: stats.maxKeenChain || 0,
      recordsCount: records.length,
      promotionsTotal: stats.promotionsTotal || 0,
      perfectDays: stats.perfectDays || 0,
      rareClearedRun: stats.rareClearedRun || 0,
      baitsBlocked: stats.baitsBlocked || 0,
      baitCounterWins: stats.baitCounterWins || 0,
      boostRevealedWins: stats.boostRevealedWins || 0,
      shadyBreakWins: stats.shadyBreakWins || 0,
      reportedTotal: stats.reportedTotal || 0,
      soloWins: stats.soloWins || 0,
      duoWins: stats.duoWins || 0,
      bondedWins: stats.bondedWins || 0,
      upsetGreatWins: stats.upsetGreatWins || 0,
      reqMetWins: stats.reqMetWins || 0,
      localAvoidTotal: stats.localAvoidTotal || 0,
      investigateTotal: stats.investigateTotal || 0,
      suppliesBoughtTotal: stats.suppliesBoughtTotal || 0,
      tavernTotal: stats.tavernTotal || 0,
      tonicHealsTotal: stats.tonicHealsTotal || 0,
      collusionCount: stats.collusionCount || 0,
      moleGreatWins: stats.moleGreatWins || 0,
      moleTavernDrinks: stats.moleTavernDrinks || 0,
      bondedMoleOusted: Boolean(stats.bondedMoleOusted),
      finalWithMole: Boolean(stats.finalWithMole),
      finalSoloCleared: Boolean(stats.finalSoloCleared),
      survivedEye5: Boolean(stats.survivedEye5),
      accusationSucceeded: stats.accusationSucceeded,
      finalCleared: stats.finalCleared,
      credit,
      maxCredit,
      repairsUsed,
      eye,
      gradeCode: grade.code,
      totalTrust,
      trustMaxCount,
      sRankCount,
      activeMemberCount,
      minAdvRankVal,
      minTrust,
      activeMoleCount,
      moleSRankCount,
      moleTrustMaxCount,
      eToBOrHigherCount,
    };

    const prevUnlockedTitles = new Set(recordsSave.unlockedTitles || []);
    const earnedTitles = CAMPAIGN_TITLES
      .filter((t) => t.cond(titleCtx))
      .map((t) => ({
        id: t.id,
        name: t.name,
        tier: t.tier,
        desc: t.desc,
        isNew: !prevUnlockedTitles.has(t.id),
      }));

    if (earnedTitles.length === 0) {
      const fallbackTitle = CAMPAIGN_TITLES[CAMPAIGN_TITLES.length - 1];
      earnedTitles.push({
        id: fallbackTitle.id,
        name: fallbackTitle.name,
        tier: fallbackTitle.tier,
        desc: fallbackTitle.desc,
        isNew: !prevUnlockedTitles.has(fallbackTitle.id),
      });
    }

    const prevBestScore = recordsSave.bestScore || 0;
    const isNewRecord = finalScore > prevBestScore;
    const mergedTitles = Array.from(new Set([...prevUnlockedTitles, ...earnedTitles.map((t) => t.id)]));
    const nextRecordsSave = {
      bestScore: Math.max(prevBestScore, finalScore),
      bestGrade: isNewRecord ? grade.code : (recordsSave.bestGrade || grade.code),
      unlockedTitles: mergedTitles,
    };
    setRecordsSave(nextRecordsSave);
    safeWriteRecordsSave(nextRecordsSave);

    const opObj = SPECIAL_OPS.find((o) => o.id === modeId);
    const modeTitle = modeId === "main" ? `通常業務・査定${rankCfg.roman}` : (opObj?.title || "特別業務");

    setFinalResult({
      modeId,
      modeTitle,
      diffRank,
      cleared,
      isPrequel: modeId === "prequel",
      score: finalScore,
      multiplier,
      isNewRecord,
      prevBestScore,
      grade,
      breakdown: [
        { label: "資金実績", detail: `所持${gold}G / 純利益${netRevenue >= 0 ? `+${netRevenue}` : netRevenue}G${upkeepPaid > 0 ? ` / 納付${upkeepPaid}G` : ""}`, pts: ptsGold },
        { label: "業務成果", detail: `成功${stats.solved} / 大成功${stats.greatWins} / 満点${stats.perfectDays || 0}日`, pts: ptsWork },
        { label: "検分推理", detail: `慧眼${stats.keenTotal} / 証拠${records.length}${stats.accusationSucceeded ? " / 摘発" : ""}${stats.finalCleared ? " / 最終突破" : ""}`, pts: ptsInspect },
        { label: "育成信頼", detail: `昇格${stats.promotionsTotal || 0} / 信頼計${totalTrust} / MAX${trustMaxCount}名${sRankCount > 0 ? ` / S級${sRankCount}名` : ""}`, pts: ptsGrowth },
        { label: "信用特別", detail: `残信用${credit}/${maxCredit}${stats.fails === 0 && cleared ? " / 無敗" : ""}${stats.injuredTotal === 0 && cleared ? " / 無傷" : ""}`, pts: ptsBonus },
      ],
      metrics: {
        gold,
        netRevenue,
        solved: stats.solved,
        greatWins: stats.greatWins,
        fails: stats.fails,
        injuredTotal: stats.injuredTotal,
        keenTotal: stats.keenTotal,
        recordsCount: records.length,
        promotionsTotal: stats.promotionsTotal || 0,
        perfectDays: stats.perfectDays || 0,
        rareClearedRun: stats.rareClearedRun || 0,
        baitsBlocked: stats.baitsBlocked || 0,
        credit,
        maxCredit,
        eye,
        accusationSucceeded: stats.accusationSucceeded,
        finalCleared: stats.finalCleared,
      },
      titles: earnedTitles,
      headlineTitle: earnedTitles[0],
      totalUnlockedTitles: mergedTitles.length,
      totalTitlesCount: CAMPAIGN_TITLES.length,
      rosterSummary: activeMembers.map((a) => ({
        id: a.id,
        name: a.name,
        role: a.role,
        rank: a.rank,
        trust: a.trust || 0,
      })),
      eligibleEndings: resolvedEndings,
    });
    setScreen("RESULT");
  };

  const afterReport = () => {
    if (isTut) {
      setIsTut(false);
      setTutStep(0);
      setScreen("TITLE");
      return;
    }
    if (credit <= 0) return triggerEnding(stats.earlyCause || "X02", false);
    if (day >= maxDays) return resolveFinal();
    if ((modeId === "main" && (day === 2 || day === 4)) || (modeId !== "main" && day === 2)) {
      const pool = ACTIVE_RELICS
        .filter((r) => !relics.includes(r.id))
        .sort(() => Math.random() - 0.5)
        .slice(0, 4);
      if (pool.length) { setRelicOptions(pool); setScreen("RELIC_PICK"); return; }
    }
    beginDay(day + 1, modeId, diffRank, eye, roster, save.totalClears, { recordsCount: records.length, credit, maxCredit, gold, relicsCount: relics.length });
  };

  const assignedAdvs = activeQuest ? activeQuest.assignedIds.map((id) => rosterMap[id]).filter(Boolean) : [];
  const visibleEstimate = useMemo(
    () => (activeQuest && !activeQuest.declined && assignedAdvs.length > 0 ? estimatePartyVisible(activeQuest, assignedAdvs, relics, eye) : null),
    [activeQuest, assignedAdvs, relics, eye]
  );
  const visiblePartyFee = useMemo(() => {
    if (!activeQuest || activeQuest.declined || assignedAdvs.length === 0) return null;
    const items = assignedAdvs.map((a) => ({
      name: a.name,
      ...calcAdvFeeBreakdown(a, activeQuest, assignedAdvs, relics, { visibleOnly: true }),
    }));
    const total = items.reduce((sum, x) => sum + x.finalFee, 0);
    const totalDiscount = items.reduce((sum, x) => sum + x.discount, 0);
    return { total, totalDiscount, items };
  }, [activeQuest, assignedAdvs, relics]);
  const nextPrepTag = useMemo(
    () => (activeQuest && !activeQuest.declined ? pickPrepTargetTag(activeQuest, assignedAdvs, visibleAdvs, quests, selIdx) : null),
    [activeQuest, assignedAdvs, visibleAdvs, quests, selIdx, pickPrepTargetTag]
  );
  const hasMissed = !!(activeQuest && (activeQuest.missCount || 0) >= 1);
  const canInspectDirectly = !!(activeQuest && !activeQuest.inspected && !activeQuest.declined && !hasMissed);
  const activeAutoSkipped = !!(activeQuest && isQuestAutoSkipped(activeQuest));
  const deltaEye = eye - eyeBefore;

  const SCAN_PALETTES = {
    bait: { veil: "rgba(184, 138, 59, 0.16)", glow: "0 0 0 2px #b88a3b, 0 0 20px rgba(184, 138, 59, 0.5)", beamEdge: "rgba(184, 138, 59, 0.34)", beamCore: "rgba(255, 245, 206, 0.88)", line: "#d4a64a", lineShadow: "0 0 10px rgba(184, 138, 59, 0.9)" },
    shady: { veil: "rgba(142, 42, 43, 0.14)", glow: "0 0 0 2px #8e2a2b, 0 0 20px rgba(142, 42, 43, 0.45)", beamEdge: "rgba(142, 42, 43, 0.28)", beamCore: "rgba(255, 232, 214, 0.86)", line: "#b84042", lineShadow: "0 0 10px rgba(142, 42, 43, 0.85)" },
    hazard: { veil: "rgba(184, 138, 59, 0.14)", glow: "0 0 0 2px #b88a3b, 0 0 18px rgba(184, 138, 59, 0.42)", beamEdge: "rgba(184, 138, 59, 0.32)", beamCore: "rgba(255, 248, 224, 0.88)", line: "#d4a64a", lineShadow: "0 0 10px rgba(184, 138, 59, 0.85)" },
    clean: { veil: "rgba(30, 74, 80, 0.11)", glow: "0 0 0 2px #1e4a50, 0 0 18px rgba(20, 184, 166, 0.38)", beamEdge: "rgba(30, 74, 80, 0.26)", beamCore: "rgba(240, 253, 250, 0.88)", line: "#14b8a6", lineShadow: "0 0 10px rgba(20, 184, 166, 0.8)" },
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
            <span
              key={idx}
              className="inline-block text-[11.5px] font-black text-[#7a1414] bg-[#8e2a2b]/15 border-b-[1.5px] border-[#5c1111] px-[1.5px] rounded-[2px]"
              style={{ transform: "rotate(-11deg) translateY(-1px)" }}
            >
              {ch}
            </span>
          ) : (
            <span key={idx}>{ch}</span>
          )
        )}
      </>
    );
  };

  const renderRewardDisplay = (q) => {
    if (q.baitRevealed) {
      const delta = (q.trueBaitReward ?? q.reward) - q.reward;
      const isUp = delta > 0;
      const isDown = delta < 0;
      return (
        <div className="text-right">
          <div className="text-[9px] text-[#7a644e] leading-none">
            実報酬{isUp ? " ↑" : isDown ? " ↓" : ""}
          </div>
          <div className={`text-base font-black leading-tight ${isUp ? "text-[#1e4a50]" : isDown ? "text-[#8e2a2b]" : "text-[#b88a3b]"}`}>
            {q.trueBaitReward}G
          </div>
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
      </div>
    );
  };

  const selectQuestTab = useCallback((i) => {
    if (!quests[i]) return;
    const isTutTabTarget = (activeTut?.target === "tab1" && i === 1) || (activeTut?.target === "tab2" && i === 2) || (activeTut?.target === "tab3" && i === 3);
    if (isTut && activeTut && !isTutTabTarget) return blockTutOffTarget();
    foley.paperFlip(); clearCardEffects(); setSelIdx(i);
    if (!isTut && quests[i]) {
      const qSel = quests[i];
      if (qSel.isFinal) {
        sayFinalQuestReaction(qSel, quests);
      } else if (isPrequel) {
        const cedricText = qSel.reported
          ? "査察局へ回す控えだ。証拠は残らんが、上の目を逸らせる。"
          : qSel.declined
          ? "却下済みの控えだ。ここにこれ以上時間を食うな。"
          : qSel.isRare && qSel.rareWarning
          ? qSel.rareWarning
          : qSel.rank === "S"
          ? "規格外の『S』だ……生半可な編成では返り討ちに遭うぞ。"
          : qSel.isRare && qSel.rareTier === "intrigue"
          ? "妙な因縁が絡んでいそうな特別票だ。隅まで目を通してから判断しよう。"
          : qSel.isBait && qSel.baitRevealed && qSel.baitType === "boost"
          ? "裏に別口の手当があるぞ。戦力を揃えて押さえる価値はある。"
          : qSel.isBait && qSel.baitRevealed
          ? "条件がうますぎるな。断るか、軽く流すか見極めよう。"
          : qSel.tags?.length
          ? `${qSel.area}の匂いが濃い。現場の備えを怠るなよ。`
          : `${qSel.area}の票だ。控番号と名義の筋を通しておこう。`;
        updateMsg("セドリック", qSel.rareTier === "high_risk" || (qSel.isBait && qSel.baitRevealed && qSel.baitType !== "boost") ? "warn" : "normal", cedricText, false);
      } else {
        const chloeMood = qSel.rank === "S" || (qSel.isRare && qSel.rareTier === "high_risk") ? "warn" : "think";
        updateMsg("クロエ", chloeMood, buildChloeNuance(qSel, { day, allQuests: quests }), false);
      }
    }
    if (isTut && tutStep === 1 && i === 1) advanceTutStep(2, "smug");
    if (isTut && tutStep === 7 && i === 2) advanceTutStep(8, "think");
    if (isTut && tutStep === 13 && i === 3) advanceTutStep(14, "smug");
  }, [quests, activeTut, isTut, blockTutOffTarget, clearCardEffects, sayFinalQuestReaction, isPrequel, updateMsg, day, tutStep, advanceTutStep]);

  // PC向けキーボードショートカット（1〜4：依頼タブ切替 ／ R：基準表開閉 ／ Esc：モーダル・モード解除）
  useEffect(() => {
    if (screen !== "DESK") return;
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (sceneModal || accusationOpen || accusationResult) return;

      if (e.key === "Escape") {
        if (closeConfirmWarnings) { setCloseConfirmWarnings(null); return; }
        if (titleConfirmOpen) { setTitleConfirmOpen(false); return; }
        if (rulesOpen) {
          if (isTut && activeTut && activeTut.target !== "rules_close") return;
          setRulesOpen(false);
          if (isTut && tutStep === 3) advanceTutStep(4, "smug");
          return;
        }
        if (supplyOpen) { setSupplyOpen(false); setTonicOpen(false); setInquiryOpen(false); return; }
        if (modal) { setModal(null); return; }
        if (inspectMode) { setInspectMode(false); return; }
        return;
      }

      if (closeConfirmWarnings || titleConfirmOpen || supplyOpen || modal) return;

      if (e.key === "r" || e.key === "R") {
        if (isTut && activeTut) {
          if (!rulesOpen && activeTut.target === "rules_btn") {
            foley.paperFlip(); setRulesOpen(true);
            if (tutStep === 2) advanceTutStep(3, "normal");
          } else if (rulesOpen && activeTut.target === "rules_close") {
            setRulesOpen(false);
            if (tutStep === 3) advanceTutStep(4, "smug");
          }
          return;
        }
        foley.paperFlip();
        setRulesOpen((v) => !v);
        return;
      }

      if (!rulesOpen && ["1", "2", "3", "4"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < quests.length) {
          selectQuestTab(idx);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    screen, sceneModal, accusationOpen, accusationResult, closeConfirmWarnings,
    titleConfirmOpen, rulesOpen, supplyOpen, modal, inspectMode, isTut, activeTut,
    tutStep, advanceTutStep, quests.length, selectQuestTab,
  ]);

  const savedRunSummary = useMemo(() => {
    if (!savedRun) return null;
    const opObj = SPECIAL_OPS.find((o) => o.id === savedRun.modeId);
    const rObj = ASSESSMENT_RANKS.find((r) => r.rank === savedRun.diffRank) || ASSESSMENT_RANKS[0];
    const modeLabel = savedRun.modeId === "main" ? `通常・査定${rObj.roman}` : (opObj?.title || "特別業務");
    const phaseLabel = savedRun.screen === "REPORT" ? "業務報告" : savedRun.screen === "RELIC_PICK" ? "備品選択" : "受付中";
    return {
      modeLabel,
      phaseLabel,
      day: savedRun.day || 1,
      maxDays: savedRun.maxDays || 7,
      gold: savedRun.gold ?? 0,
      credit: savedRun.credit ?? 0,
      maxCredit: savedRun.maxCredit ?? 4,
    };
  }, [savedRun]);

  const isWideLayoutScreen =
    screen === "DESK" || screen === "MODES" || screen === "REPORT" || screen === "RELIC_PICK";

  return (
    <div className="min-h-[100dvh] w-full bg-[#14100e] flex justify-center text-[#f5ecd7] font-sans overflow-x-hidden">
      <div
        className={`game-shell ${isWideLayoutScreen ? "game-shell--wide" : ""} w-full mx-auto min-h-[100dvh] flex flex-col relative border-x border-[#3f3126] shadow-2xl bg-gradient-to-b from-[#231c18] via-[#1d1815] to-[#14100e]`}
        style={shakeDesk ? { animation: "microShake 0.35s ease-out" } : undefined}
      >
        {screen === "TITLE" && (
          <div className="flex-1 flex flex-col relative">
            <TitleScreen
              Icon={Icon}
              foley={foley}
              unlockedCount={save.unlockedEndings.filter((id) => ENDINGS.some((e) => e.id === id)).length}
              totalEndings={ENDINGS.length}
              onOpenModes={() => setScreen("MODES")}
              onStartTutorial={startTutorial}
              onOpenCodex={() => setScreen("CODEX")}
            />
            {savedRunSummary && (
              <div className="absolute top-3 inset-x-3 z-30 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#181310]/92 border-2 border-[#b88a3b] shadow-[0_8px_24px_rgba(0,0,0,0.65)] backdrop-blur-sm">
                <div className="min-w-0">
                  <div className="text-[9px] font-black text-[#2dd4bf] tracking-wider">中断データあり（自動保存）</div>
                  <div className="text-[11px] font-serif font-black text-[#f5ecd7] truncate">
                    {savedRunSummary.modeLabel}・D{savedRunSummary.day}/{savedRunSummary.maxDays}（{savedRunSummary.phaseLabel}）
                  </div>
                  <div className="text-[9.5px] font-bold text-[#cbb899]">
                    所持 {savedRunSummary.gold}G ／ 信用 {savedRunSummary.credit}/{savedRunSummary.maxCredit}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={resumeCampaign}
                    className="px-3 py-1.5 rounded-lg bg-[#8e2a2b] hover:bg-[#a13233] border border-[#d4a64a] text-[#f5ecd7] font-serif font-black text-xs shadow-sm active:scale-95 transition"
                  >
                    続きから再開
                  </button>
                  <button
                    type="button"
                    onClick={() => { foley.paperFlip(); clearSavedRun(); }}
                    title="中断データを破棄"
                    className="w-6 h-6 rounded-lg bg-[#2b2019] hover:bg-[#3f3126] border border-[#5a4637] text-[#a69278] flex items-center justify-center"
                  >
                    <Icon name="x" className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {screen === "MODES" && (
          <div className="modes-screen desk-scroll flex-1 flex flex-col p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-3 shrink-0">
              <h2 className="font-serif font-black text-lg text-[#b88a3b]">業務選択</h2>
              <button onClick={() => setScreen("TITLE")} className="px-3 py-1 rounded-lg bg-[#2b2019] border border-[#5c4838] text-xs font-bold">戻る</button>
            </div>
            {savedRunSummary && (
              <div className="mb-3 px-3 py-2 rounded-xl bg-[#1e4a50]/35 border border-[#2dd4bf]/60 flex items-center justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <div className="text-[9px] font-black text-[#5eead4]">進行中の中断データあり</div>
                  <div className="text-xs font-serif font-black text-[#f5ecd7] truncate">
                    {savedRunSummary.modeLabel}・第{savedRunSummary.day}日（{savedRunSummary.gold}G・信用{savedRunSummary.credit}/{savedRunSummary.maxCredit}）
                  </div>
                </div>
                <button
                  type="button"
                  onClick={resumeCampaign}
                  className="px-3 py-1.5 rounded-lg bg-[#14b8a6] hover:bg-[#2dd4bf] text-[#111918] font-black text-xs shrink-0 active:scale-95 transition"
                >
                  再開する
                </button>
              </div>
            )}
            <div className="modes-grid">
            <div className="modes-col-main">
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
                <div className="font-black text-[#8e2a2b]">査定 {rankCfg.roman}：{rankCfg.name}（信用{rankCfg.stamps}・初期{rankCfg.startGold}G・納付{rankCfg.upkeep}G〜）</div>
                <div className="flex flex-wrap gap-1 mt-1 mb-1 text-[9.5px] font-black">
                  <span className="px-1.5 py-0.5 rounded bg-[#2e231c]/10 text-[#4a3525]">不審最大{rankCfg.maxShadyCap}件</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#2e231c]/10 text-[#4a3525]">最終案件 {rankCfg.rank >= 3 ? "S" : "A"}</span>
                  {rankCfg.investigateCap && (
                    <span className="px-1.5 py-0.5 rounded bg-[#1e4a50]/15 text-[#1e4a50] border border-[#1e4a50]/35">調べる {rankCfg.investigateCap}回/日</span>
                  )}
                  {(rankCfg.startEye || 0) > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-[#8e2a2b]/15 text-[#8e2a2b] border border-[#8e2a2b]/35">本部の目 {rankCfg.startEye} 開始</span>
                  )}
                  {(rankCfg.moleCount || 1) >= 2 && (
                    <span className="px-1.5 py-0.5 rounded bg-[#8e2a2b] text-[#fde68a]">内通者 {rankCfg.moleCount}名潜伏</span>
                  )}
                </div>
                <p className="mt-0.5 leading-snug">{rankCfg.desc}</p>
              </div>
              <button onClick={() => startCampaign("main", diffRank)} className="w-full min-h-[44px] rounded-xl bg-[#8e2a2b] border-2 border-[#b88a3b] text-[#f5ecd7] font-serif font-black text-sm">通常業務・査定{rankCfg.roman}を始める</button>
            </div>
            </div>
            <div className="modes-col-ops">
            <h3 className="font-serif font-black text-sm text-[#b88a3b] mb-2">特別業務（外伝）</h3>
            <div className="space-y-2 pb-4">
              {SPECIAL_OPS.map((op) => {
                const isLocked = Boolean(op.locked);
                return (
                  <div
                    key={op.id}
                    className={`rounded-xl p-3 border transition ${
                      isLocked
                        ? "bg-[#1d1612]/90 border-[#3f3126] opacity-75"
                        : "bg-[#2b2019] border-[#5c4838]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className={`font-serif font-black text-sm flex items-center gap-1.5 ${isLocked ? "text-[#a69278]" : "text-[#f5ecd7]"}`}>
                        {isLocked && <Icon name="lock" className="w-3.5 h-3.5 text-[#8a765c] shrink-0" />}
                        <span>{op.title}</span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                          isLocked ? "bg-[#14100e] text-[#8a765c] border border-[#3f3126]" : "bg-[#18120e] text-[#b88a3b]"
                        }`}
                      >
                        {op.badge}
                      </span>
                    </div>
                    <p className={`text-xs mb-2 ${isLocked ? "text-[#8a765c]" : "text-[#cbb899]"}`}>
                      {op.desc}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className={`text-[11px] font-bold ${isLocked ? "text-[#6e5d4b]" : "text-[#2dd4bf]"}`}>
                        {isLocked ? "準備中" : save.clearedOps.includes(op.id) ? "✓ 達成済" : "未達成"}
                      </span>
                      {isLocked ? (
                        <button
                          disabled
                          className="px-3.5 py-1.5 rounded-lg bg-[#2a211b] border border-[#3f3126] text-[#7a6855] font-black text-xs cursor-not-allowed flex items-center gap-1"
                        >
                          <Icon name="lock" className="w-3 h-3" />
                          <span>未開放</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => startCampaign(op.id, 1)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#b88a3b] text-[#1d1815] font-black text-xs"
                        >
                          着手する
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            </div>
            </div>
          </div>
        )}

        {screen === "DESK" && (
          <div className="flex-1 flex flex-col overflow-hidden min-h-0">
            <header className="desk-header bg-[#181310] border-b border-[#3f3126] px-2.5 py-1.5 flex items-center justify-between text-[11px] font-black shrink-0">
              <div className="flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-[#8e2a2b] text-[10px]">{isTut ? "研修" : `D${day}/${maxDays}`}</span>
                {!isTut && (
                  <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-[#2b2019] border border-[#5a4637] text-[#e6c786] text-[9.5px]">
                    {isPrequel ? "外伝：消された名簿" : `査定${rankCfg.roman}`}
                  </span>
                )}
                <span className="relative flex items-center gap-0.5">
                  <span className="text-[9px] text-[#2dd4bf] mr-0.5">AP</span>
                  {[0, 1, 2].map((i) => {
                    const isBlocked = i >= maxAp;
                    const isFilled = !isBlocked && i < ap;
                    const isPreview = isFilled && i === ap - 1 && (inspectMode || apHoverPreview);
                    const isPop = spentDiamondIdx === i;
                    return (
                      <span key={i} title={isBlocked ? "本部の目5（査察介入）によりAP-1" : undefined} className="relative inline-flex items-center justify-center w-3.5 h-3.5" style={isPreview ? { animation: "apPreviewPulse 0.85s ease-in-out infinite" } : undefined}>
                        <Icon
                          name={isBlocked ? "lock" : isFilled ? "apDiamond" : "apDiamondHollow"}
                          className={`w-3.5 h-3.5 ${isBlocked ? "text-[#f87171]/80 w-3 h-3" : isFilled ? "text-[#14b8a6]" : "text-[#3f5957]"}`}
                        />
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
                    onClick={() => { foley.paperFlip(); setTitleConfirmOpen(true); }}
                    className="px-1.5 h-5 rounded bg-[#2b2019] border border-[#5a4637] text-[9px] text-[#cbb899] hover:text-[#f5ecd7] flex items-center justify-center"
                  >
                    タイトル
                  </button>
                )}
              </div>
            </header>

            <div className="desk-subbar bg-[#211914] border-b border-[#b88a3b]/25 px-2.5 py-1 flex items-center justify-between text-[10px] font-black shrink-0">
              <span className="flex items-center gap-0.5">
                <span className="text-[#cbb899] mr-0.5">信用</span>
                {Array.from({ length: maxCredit }).map((_, i) => (
                  <Icon key={i} name={i < credit ? "seal" : "sealBroken"} className={`w-3.5 h-3.5 ${i < credit ? "text-[#8e2a2b]" : "text-[#5c3c3c]"}`} />
                ))}
              </span>
              <div className="flex items-center gap-1.5">
                {!isTut && todayUpkeep > 0 && <span title="営業終了時に差し引かれる本部納付金（窓口運営費）。精算後に資金がマイナスになると納付未達で信用印 -1（残高は0Gで再出発）" className="px-1.5 py-0.5 rounded bg-[#2b2019] border border-[#5a4637] text-[#e6c786] text-[9px]">納付 -{todayUpkeep}G</span>}
                {keenHitsToday > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-[#1e4a50] text-[#f5ecd7] text-[9px] inline-flex items-center gap-1">
                    <span>慧眼 {keenHitsToday}</span>
                    {keenChain >= 2 && <span className="text-[#fde047] font-black">{keenChain}連</span>}
                  </span>
                )}
                {relics.length > 0 && <button onClick={() => setModal("relics")} className="px-1.5 py-0.5 rounded bg-[#b88a3b]/20 border border-[#b88a3b]/50 text-[#f2d086] text-[9px]">備品 {relics.length}</button>}
                <button onClick={() => setModal("records")} className="px-1.5 py-0.5 rounded bg-[#2b2019] border border-[#4a372a] text-[#cbb899] text-[9px]">証拠 {records.length}</button>
                {isTut && <button onClick={() => { setIsTut(false); setScreen("TITLE"); }} className="px-1.5 py-0.5 rounded bg-[#2b2019] border border-[#5a4637] text-[9px]">終了</button>}
              </div>
            </div>

            {activeTut && (
              <div className="bg-[#1e4a50] border-b border-[#2dd4bf]/50 px-3 py-1 flex items-center justify-between text-[10px] font-bold shrink-0">
                <span>{activeTut.text}</span>
                <span className="text-[#2dd4bf] shrink-0 ml-2">{tutStep}/{TUT_TOTAL_STEPS}</span>
              </div>
            )}

            <main className="desk-main flex-1 flex flex-col p-2 gap-1.5 overflow-hidden min-h-0">
              <div className="desk-dialogue-slot shrink-0">
                <div onClick={finishTypingNow} className="desk-dialogue-box min-h-[88px] h-auto flex items-center gap-2.5 bg-[#211914]/95 border border-[#3f3126] rounded-xl px-2.5 py-2 cursor-pointer">
                  {deskMsg.speaker === "セドリック" ? (
                    <CedricPortrait mood={deskMsg.mood} size="md" onClick={(e) => { e.stopPropagation(); foley.paperFlip(); updateMsg("セドリック", "soft", "焦るな。番号と印を突き合わせれば、必ず尻尾は掴める。", false); }} />
                  ) : (
                    <AnimatedChloe
                      mood={deskMsg.speaker === "クロエ" ? deskMsg.mood : "normal"}
                      shockOnce={chloeShockOnce}
                      size="md"
                      onClick={(e) => { e.stopPropagation(); foley.paperFlip(); updateMsg("クロエ", "soft", "……何よ、そんなに見つめて。書類の控番号や報酬額でも見比べなさい。", false); }}
                    />
                  )}
                  <div className="min-w-0 flex-1 py-0.5 pr-1">
                    <span className={`inline-block px-1.5 rounded text-[9px] font-black mb-1 ${deskMsg.speaker === "クロエ" ? "bg-[#8e2a2b] text-[#f5ecd7]" : "bg-[#1e4a50] text-[#f5ecd7]"}`}>{deskMsg.speaker}</span>
                    <p className="desk-dialogue-text text-[12.5px] font-serif leading-[1.58] text-[#f5ecd7] break-words whitespace-normal">{deskMsg.text.slice(0, typedLen)}</p>
                  </div>
                </div>
              </div>

              <div className="desk-left-slot flex flex-col gap-1.5 shrink-0">
              <div className="grid grid-cols-4 gap-1 shrink-0">
                {quests.map((q, i) => {
                  const active = i === selIdx;
                  const autoSkip = isQuestAutoSkipped(q);
                  const assigned = q.assignedIds.length > 0;
                  const isTutTabTarget = (activeTut?.target === "tab1" && i === 1) || (activeTut?.target === "tab2" && i === 2) || (activeTut?.target === "tab3" && i === 3);
                  const tabSerial = (q.headerStamp || "").replace(/^[^・]+・/, "").replace(/^控-/, "");
                  const tabPlace = q.areaDisplay || q.area;
                  return (
                    <button
                      key={q.id}
                      onClick={() => selectQuestTab(i)}
                      title={`依頼${i + 1}${tabSerial ? `：${tabSerial}` : ""}｜${tabPlace}（PCショートカット：${i + 1}キー）`}
                      className={`p-1 rounded-lg border text-left transition flex flex-col justify-between min-w-0 ${isTutTabTarget ? tutGuideRing : ""} ${active ? "bg-[#f5ecd7] text-[#2e231c] border-[#b88a3b]" : "bg-[#2b2019] text-[#cbb899] border-[#3f3126]"}`}
                    >
                      <div className="flex items-center justify-between gap-0.5 min-w-0">
                        <span className="text-[9px] font-black truncate min-w-0 flex items-center">
                          <span className="shrink-0">依頼{i + 1}</span>
                          {q.isFinal && (
                            <span className="text-[#f87171] shrink-0" title="最終案件">✦</span>
                          )}
                          {q.isRare && q.rareTier && (
                            <span className={`shrink-0 ${q.rareTier === "high_risk" ? "text-[#f87171]" : "text-[#d4a64a]"}`}>
                              {RARE_TIER_META[q.rareTier]?.tabIcon}
                            </span>
                          )}
                          {tabSerial && (
                            <span className={`font-mono font-bold text-[8px] truncate ${active ? "text-[#5c4532]" : "text-[#b8a58c]"}`}>
                              ：{tabSerial}
                            </span>
                          )}
                        </span>
                        <span className={`text-[7.5px] px-1 rounded font-black shrink-0 ${q.reported ? "bg-[#1e4a50] border border-[#2dd4bf]/70 text-[#5eead4]" : q.declined ? "bg-[#8e2a2b] text-white" : autoSkip ? "bg-[#4a372a] text-[#cbb899]" : assigned ? "bg-[#1e4a50] text-[#f5ecd7]" : "bg-[#181310] text-[#d4a64a]"}`}>
                          {q.reported ? "報" : q.declined ? "×" : autoSkip ? "枠満" : assigned ? `✓${q.assignedIds.length}` : "●"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-0.5 mt-0.5 min-w-0">
                        <span className={`text-[7.5px] sm:text-[8px] font-bold tracking-tight truncate ${active ? "text-[#5c4532]" : "text-[#a69278]"}`}>{tabPlace}</span>
                        {(() => {
                          const dispRank = q.baitRevealed ? q.trueBaitRank : q.rank;
                          const rStyle = RANK_STYLES[dispRank] || RANK_STYLES.E;
                          return (
                            <span className={`text-[8px] px-1 rounded font-black shrink-0 ${active ? rStyle.paper : rStyle.dark}`}>
                              {dispRank}
                            </span>
                          );
                        })()}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="desk-doc-scroll desk-scroll">
              {activeQuest && (() => {
                const cardDispRank = activeQuest.baitRevealed ? activeQuest.trueBaitRank : activeQuest.rank;
                const areaPaperCls = getPaperAreaClass(activeQuest.area, cardDispRank, Boolean(activeQuest.isFinal));
                return (
                <article
                  key={activeQuest.id}
                  className={`desk-doc-card paper-grain ${areaPaperCls} ${paperPulse ? "paper-pulse-hit" : ""} text-[#2e231c] rounded-xl border border-[#c8b89b] p-2 relative overflow-hidden shrink-0 shadow-md`}
                  style={{ ...(shakeCard ? { animation: "microShake 0.26s ease-out" } : {}), ...(scanPalette ? { boxShadow: scanPalette.glow } : {}) }}
                >
                  {scanFx && scanPalette && (
                    <div key={scanFx.id} className="scan-fx-layer pointer-events-none absolute inset-0 overflow-hidden z-20">
                      <div className="scan-veil absolute inset-0" style={{ backgroundColor: scanPalette.veil, animation: "scanVeil 0.72s ease-out forwards" }} />
                      <div className="scan-beam absolute inset-y-0 left-0 w-28" style={{ background: `linear-gradient(90deg, transparent 0%, ${scanPalette.beamEdge} 26%, ${scanPalette.beamCore} 50%, ${scanPalette.beamEdge} 74%, transparent 100%)`, animation: "scanSweep 0.68s ease-in-out forwards" }}>
                        <div className="absolute inset-y-0 left-1/2 w-[2px]" style={{ transform: "translateX(-50%)", backgroundColor: scanPalette.line, boxShadow: scanPalette.lineShadow }} />
                      </div>
                    </div>
                  )}
                  {burst && <ParticleBurst key={burst.id} x={burst.x} y={burst.y} color={burst.color} />}
                  {floatTxt && (
                    <div key={floatTxt.id} className="pointer-events-none absolute inset-x-0 bottom-11 z-30 flex justify-center">
                      <div className="text-[11px] font-black bg-[#1d1815]/95 border border-[#b88a3b]/70 px-3 py-0.5 rounded-full shadow-lg whitespace-nowrap" style={{ color: floatTxt.color, animation: "floatUpFade 0.9s ease-out forwards" }}>{floatTxt.txt}</div>
                    </div>
                  )}
                  {(activeQuest.declined || activeAutoSkipped) && (
                    <div
                      className={`pointer-events-none absolute z-20 font-serif font-black select-none ${
                        activeQuest.reported
                          ? "inset-0 m-auto w-fit h-fit px-8 py-2.5 rounded-xl border-[3.5px] border-[#1e4a50] bg-[#f5ecd7] text-[#1e4a50] text-3xl tracking-[0.3em] ring-2 ring-inset ring-[#1e4a50]/65"
                          : activeQuest.declined
                          ? "inset-0 m-auto w-fit h-fit px-8 py-2.5 rounded-xl border-[3.5px] border-[#8e2a2b] bg-[#f5ecd7] text-[#8e2a2b] text-3xl tracking-[0.3em] ring-2 ring-inset ring-[#8e2a2b]/65"
                          : "inset-0 m-auto w-fit h-fit px-5 py-2 rounded-xl border-[3px] border-[#6e5844] bg-[#f5ecd7] text-[#5c4832] text-xl tracking-[0.18em] ring-2 ring-inset ring-[#6e5844]/60"
                      }`}
                      style={{ animation: "stampSlam 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards", transform: activeQuest.declined ? "rotate(-19deg)" : "rotate(-15deg)" }}
                    >
                      {activeQuest.reported ? "通報" : activeQuest.declined ? "却下" : "見送り (枠満杯)"}
                    </div>
                  )}

                  <div className="relative z-10 flex items-center justify-between gap-1 text-[9px] font-bold mb-1 pb-1 border-b border-[#2e231c]/15">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {activeQuest.inspected && !activeQuest.declined && !activeAutoSkipped && (() => {
                        const st = activeQuest.inspectedStamp || (activeQuest.isShady ? "found" : activeQuest.tags?.length ? "hazard" : "clean");
                        const stampCls =
                          st === "found"
                            ? "border-[#8e2a2b] text-[#8e2a2b] bg-[#8e2a2b]/10"
                            : st === "bait"
                            ? "border-[#92400e] text-[#92400e] bg-[#b88a3b]/15"
                            : "border-[#1e4a50] text-[#1e4a50] bg-[#1e4a50]/10";
                        const popNow = freshMark?.questId === activeQuest.id && freshMark?.stamp;
                        return (
                          <span
                            className={`px-1.5 py-[1px] rounded border-[1.5px] border-double font-serif font-black text-[9px] leading-tight tracking-wider select-none shrink-0 ${stampCls} ${popNow ? "mini-stamp-pop" : "-rotate-[5deg]"}`}
                          >
                            検分済
                          </span>
                        );
                      })()}
                      <span className={`truncate ${activeQuest.baitRevealed || hasMissed || activeQuest.inspectedStamp === "found" ? (activeQuest.baitType === "boost" ? "text-[#1e4a50] font-black" : "text-[#8e2a2b] font-black") : canInspectDirectly ? "text-[#5c4832]" : "text-[#1e4a50] font-black"}`}>
                        {activeQuest.baitRevealed
                          ? activeQuest.baitType === "boost"
                            ? "隠れ報奨（真の難度・実報酬を開示済）"
                            : "陽動の疑い（真の難度・実報酬を開示済）"
                          : hasMissed && !activeQuest.inspected
                          ? "見誤り（続きは「調べる◆」で全調査）"
                          : activeQuest.inspected
                          ? activeQuest.inspectedStamp === "found"
                            ? "不審箇所を確認済"
                            : activeQuest.inspectedStamp === "hazard"
                            ? "書類不備なし・危険確認済"
                            : "書類不備なし"
                          : activeQuest.foundZones.length > 0
                          ? `検分中（${activeQuest.foundZones.length}件発見・他になければ「検分を終える」）`
                          : canInspectDirectly && (day === 1 || isTut)
                          ? "未検分：怪しい箇所をタップ／問題なければ「検分を終える」"
                          : "未検分"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={() => { if (isTut && activeTut && activeTut.target !== "rules_btn") return blockTutOffTarget(); foley.paperFlip(); setRulesOpen(true); if (isTut && tutStep === 2) advanceTutStep(3, "normal"); }} className={`px-1.5 py-0.5 rounded bg-[#efe3c6] hover:bg-[#e5d5b3] border border-[#b88a3b]/70 text-[#1e4a50] text-[8.5px] font-black shadow-sm ${activeTut?.target === "rules_btn" ? tutBtnGuideRing : ""}`}>？ 基準</button>
                      {(() => {
                        const dispRank = activeQuest.baitRevealed ? activeQuest.trueBaitRank : activeQuest.rank;
                        const rStyle = RANK_STYLES[dispRank] || RANK_STYLES.E;
                        return (
                          <span className={`px-1.5 py-0.5 rounded font-black text-[9px] ${rStyle.paper}`}>
                            {dispRank === "S" ? "S・規格外" : dispRank}
                          </span>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="relative z-10 grid grid-cols-2 gap-1.5 mb-1.5 pb-1.5 border-b border-[#2e231c]/12">
                    <button type="button" onClick={(e) => tapDocumentZone("client", e)} disabled={!canInspectDirectly} className={`relative text-left px-1.5 py-1 rounded-md outline-none flex items-center gap-1.5 min-w-0 ${activeQuest.foundZones.includes("client") ? "doc-zone-found" : canInspectDirectly ? "doc-zone-clean" : "doc-zone-idle"}`}>
                      <div className="min-w-0">
                        <div className="text-[7.5px] text-[#7a644e] font-bold">依頼人・承認印</div>
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="text-[10px] font-black truncate">{activeQuest.client}</span>
                          <ClientApprovalStamp variant={activeQuest.clientStamp || activeQuest.area} size={22} />
                        </div>
                      </div>
                    </button>

                    <button type="button" onClick={(e) => tapDocumentZone("header_stamp", e)} disabled={!canInspectDirectly} className={`relative text-right px-1.5 py-1 rounded-md outline-none ${activeTut?.target === "header_stamp" ? tutGuideRing : activeQuest.foundZones.includes("header_stamp") ? "doc-zone-found" : canInspectDirectly ? "doc-zone-clean" : "doc-zone-idle"}`}>
                      <div className="text-[7.5px] text-[#7a644e] font-bold">受付印・控番号</div>
                      <div className="text-[9.5px] font-mono font-black truncate text-[#2e231c]">{renderSerialWithTamper(activeQuest)}</div>
                    </button>
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-2 mb-1.5">
                    <h2 className="desk-doc-title font-serif font-black text-[12px] leading-tight truncate">{activeQuest.title}</h2>
                    <button type="button" onClick={(e) => tapDocumentZone("date_area", e)} disabled={!canInspectDirectly} className={`relative shrink-0 px-1.5 py-1 rounded-md text-[8.5px] font-bold outline-none ${activeQuest.foundZones.includes("date_area") ? "doc-zone-found text-[#8e2a2b]" : canInspectDirectly ? "doc-zone-clean text-[#5c4832]" : "doc-zone-idle text-[#5c4832]"}`}>
                      {activeQuest.dateDisplay}・{activeQuest.areaDisplay}
                    </button>
                  </div>

                  {activeQuest.isFinal && (
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="px-1.5 py-0.5 rounded text-[8.5px] font-black shrink-0 bg-gradient-to-r from-[#8e2a2b] to-[#5c1618] border border-[#d4a64a] text-[#fde68a] shadow-sm">
                        {isPrequel ? "✦ 最終案件・消された名簿" : "✦ 最終案件・封鎖線査察"}
                      </span>
                    </div>
                  )}

                  {activeQuest.isRare && activeQuest.rareTier && (
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-black shrink-0 ${RARE_TIER_META[activeQuest.rareTier]?.badgeCls}`}>
                        {RARE_TIER_META[activeQuest.rareTier]?.label}
                      </span>
                      {activeQuest.rareId && !rareCodex.cleared.includes(activeQuest.rareId) && (
                        <span className="px-1.5 py-0.5 rounded bg-[#1e4a50] text-[#5eead4] text-[8px] font-black shrink-0">
                          図鑑未達成
                        </span>
                      )}
                    </div>
                  )}

                  <div className="relative z-10 mb-1.5">
                    <button type="button" onClick={(e) => tapDocumentZone("body", e)} disabled={!canInspectDirectly} className={`desk-doc-body desk-scroll block w-full text-left text-[10.5px] leading-[1.45] max-h-[96px] overflow-y-auto px-2.5 py-2 rounded-lg appearance-none select-none outline-none doc-body-box ${activeQuest.foundZones.includes("body") ? (activeQuest.anomalies?.body?.kind === "hazard" ? "doc-zone-hazard" : "doc-zone-found") : canInspectDirectly ? "doc-zone-clean" : "doc-zone-idle"} ${activeTut?.target === "body" ? `relative z-10 border-2 border-[#2dd4bf] ${tutGuideRing}` : ""}`}>
                      <p className="m-0 p-0 text-left break-words whitespace-normal">{activeQuest.text}</p>
                    </button>
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-2 mb-1.5 min-h-[58px]">
                    <div className="flex flex-wrap gap-1.5 items-center flex-1 min-w-0">
                      {activeQuest.baitRevealed && (
                        <span className={`px-2.5 py-1 rounded-md text-[11px] leading-tight font-black shadow-sm ${
                          activeQuest.baitType === "boost"
                            ? "bg-[#1e4a50] text-[#f5ecd7]"
                            : "bg-[#b88a3b] text-[#1d1815]"
                        }`}>
                          {activeQuest.baitType === "boost" ? "隠れ報奨" : "陽動の疑い"}
                        </span>
                      )}
                      {!activeQuest.inspected && activeQuest.revealedTags.length === 0 ? (
                        <span className="px-2.5 py-1 rounded-md text-[11px] leading-tight font-bold bg-[#2e231c]/[0.05] border border-[#2e231c]/18 text-[#5c4832]">？ 危険未確認</span>
                      ) : activeQuest.revealedTags.length === 0 && !activeQuest.baitRevealed ? (
                        <span className="px-2.5 py-1 rounded-md text-[11px] leading-tight font-black bg-[#1e4a50] text-[#f5ecd7] shadow-sm">危険なし</span>
                      ) : (
                        activeQuest.revealedTags.map((tk) => {
                          const d = DANGER_TAGS[tk];
                          const isManualPrepped = activeQuest.preppedTag === tk;
                          const isScouted = activeQuest.scoutTag === tk;
                          const prepped = isManualPrepped || isScouted;
                          const matched = assignedAdvs.some((a) => a.traits.includes(d.trait));
                          const canTapPrep = !isTut && !activeQuest.declined && !isScouted;
                          const prepTitle = isScouted
                            ? "先遣の案内状で消去済み（案内状タグの×で取消可）"
                            : isManualPrepped
                            ? `事前手配中：タップで取消（AP+1◆）`
                            : activeQuest.preppedTag
                            ? `タップで事前手配の対象を「${d.label}」へ切替（追加APなし）`
                            : `タップで「${d.label}」を事前手配（AP1◆・取消可）`;
                          return (
                            <button
                              key={tk}
                              type="button"
                              disabled={!canTapPrep}
                              onClick={() => canTapPrep && actPrepTag(tk)}
                              title={canTapPrep ? prepTitle : undefined}
                              className={`relative px-2.5 py-1 rounded-md text-[12px] leading-tight font-black flex items-center gap-1 shadow-sm transition ${
                                canTapPrep ? "cursor-pointer active:scale-95 hover:brightness-110" : "cursor-default"
                              } ${prepped || matched ? "bg-[#256d49]/20 text-[#1d5239]" : d.cls} ${
                                isManualPrepped ? "ring-1 ring-[#b88a3b]" : ""
                              }`}
                            >
                              {(prepped || matched) && <Icon name="check" className="w-3.5 h-3.5" />}{d.label}
                              {prepped && <span className="absolute inset-x-0 top-1/2 h-[2px] bg-[#8e2a2b]" style={{ animation: "slashCross 0.25s ease-out forwards" }} />}
                            </button>
                          );
                        })
                      )}
                      {activeQuest.shadyRevealed && !activeQuest.baitRevealed && <span className="px-2.5 py-1 rounded-md bg-[#8e2a2b] text-[#f5ecd7] text-[11px] leading-tight font-black shadow-sm">不審あり</span>}
                      {!isTut && canInspectDirectly && (
                        <button
                          type="button"
                          onClick={actCompleteInspection}
                          title="これ以上の偽造・隠れ危険の見落としがないと確信したら押す（全箇所確認済みならAP0で検分済／見落としがあれば直接検分終了）"
                          className="px-2.5 py-1 rounded-lg bg-[#256d49] hover:bg-[#1d5639] text-[#f5ecd7] border border-[#194b32] border-b-2 text-[11px] leading-tight font-black shadow-sm inline-flex items-center gap-1 active:scale-95 transition"
                        >
                          <Icon name="check" className="w-3 h-3 text-[#a7f3d0] shrink-0" />
                          <span>検分を終える</span>
                        </button>
                      )}
                      {(activeQuest.reqRevealed || activeQuest.inspected || hasContractClip) && activeQuest.dispatchReq && (() => {
                        const reqMet = checkDispatchRequirement(activeQuest.dispatchReq, assignedAdvs).ok;
                        return (
                          <span className={`px-2 py-1 rounded-md text-[10.5px] leading-tight font-black flex items-center gap-0.5 shadow-sm ${
                            reqMet
                              ? "bg-[#256d49]/20 text-[#1d5239] border border-[#256d49]/45"
                              : "bg-[#4a3525] text-[#f5ecd7] border border-[#b88a3b]"
                          }`}>
                            {reqMet && <Icon name="check" className="w-3 h-3" />}
                            {activeQuest.dispatchReq.shortLabel}
                          </span>
                        );
                      })()}
                      {activeQuest.supplies.map((sid) => {
                        const label = getSupplyLabel(sid, activeQuest);
                        const refundAmt = getSupplyCost(toBaseSupplyId(sid));
                        return (
                          <button
                            key={sid}
                            type="button"
                            onClick={() => removeSupplyFromQuest(sid)}
                            title={`タップで外して返金（+${refundAmt}G・購入枠も返却）`}
                            className="px-2 py-1 rounded-md bg-[#2e231c] hover:bg-[#4a3525] text-[#f5ecd7] text-[10.5px] leading-tight font-black shadow-sm inline-flex items-center gap-1 transition active:scale-95"
                          >
                            <span>{label}</span>
                            {!isTut && <span className="text-[#f2d086] text-[9.5px] leading-none">×</span>}
                          </button>
                        );
                      })}
                    </div>

                    <button type="button" onClick={(e) => tapDocumentZone("reward", e)} disabled={!canInspectDirectly} className={`relative shrink-0 px-1.5 py-1 rounded outline-none ${activeQuest.foundZones.includes("reward") ? "doc-zone-found" : canInspectDirectly ? "doc-zone-clean" : "doc-zone-idle"}`}>
                      {renderRewardDisplay(activeQuest)}
                    </button>

                    <button type="button" onClick={(e) => tapDocumentZone("seal", e)} disabled={!canInspectDirectly} title="封蝋を検分" className={`relative seal-well-btn border-0 bg-transparent p-0 shrink-0 outline-none rounded-full active:scale-95 transition ${activeTut?.target === "seal" ? tutGuideRing : ""}`}>
                      <DocumentWaxSeal variant={activeQuest.sealVariant} highlighted={activeQuest.foundZones.includes("seal")} />
                    </button>
                  </div>

                  {(() => {
                    if (!activeQuest.shadyRevealed && !activeQuest.baitRevealed) return null;
                    const memoList = Array.from(
                      new Set(
                        activeQuest.foundZones
                          .map((zk) => activeQuest.anomalies?.[zk])
                          .filter((a) => a && a.kind !== "hazard" && a.memo)
                          .map((a) => a.memo)
                      )
                    );
                    if (memoList.length === 0 && activeQuest.shadyMemo) memoList.push(activeQuest.shadyMemo);
                    if (memoList.length === 0) return null;
                    const isBoost = activeQuest.baitRevealed && activeQuest.baitType === "boost";
                    const isTrap = activeQuest.baitRevealed && !isBoost;
                    return (
                      <div className={`mb-1.5 px-2 py-1 rounded border text-[9px] leading-snug ${isBoost ? "bg-[#1e4a50]/10 border-[#1e4a50]/35" : "bg-[#8e2a2b]/10 border-[#8e2a2b]/30"}`}>
                        {memoList.map((m, i) => (
                          <div key={i} className={`font-bold ${isBoost ? "text-[#1e4a50]" : "text-[#7d1f1f]"}`}>
                            ・{m}
                          </div>
                        ))}
                        <div className="text-[8px] font-black text-[#4a372a] mt-0.5">
                          {(() => {
                            const curAllow = eye >= 4 ? 30 : eye >= 2 ? 15 : 0;
                            const inkBreakTxt = hasInkwell ? "＋インク壺15G" : "";
                            const inkSkipTxt = hasInkwell ? "（＋インク壺15G）" : "";
                            const totalShadyPress = 1 + (eye >= 4 && !hasAuditMirror ? 1 : 0);
                            const pressLabel = totalShadyPress >= 2 ? "難度+2(厳戒込)" : "難度+1";
                            if (isBoost) return `相応の戦力で通せば：実報酬が上乗せ${curAllow > 0 ? `＋手当+${curAllow}G` : ""}${inkBreakTxt}（▲本部の目・${pressLabel}） ／ 断れば：安全に却下${inkSkipTxt} ／ 通報：目-1＆+${reportRewardAmt}G`;
                            if (isTrap) return `断る：阻止+${25 + (hasInkwell ? 15 : 0)}G＋証拠 ／ E・D・C送り込み：実額+${25 + (hasInkwell ? 15 : 0)}G・昇格大幅UP・疲労なし＋証拠 ／ 通報：目-1＆+${reportRewardAmt}G`;
                            const allowTxt = curAllow > 0 ? `＋危険手当+${curAllow}G` : "";
                            return `通せば：証拠${allowTxt}${inkBreakTxt}（▲本部の目・${pressLabel}） ／ 断れば：安全に却下${inkSkipTxt} ／ 通報：目-1＆+${reportRewardAmt}G`;
                          })()}
                        </div>
                        {!isTut && (() => {
                          const otherReported = reportedQuestIdx !== -1 && reportedQuestIdx !== selIdx;
                          return (
                            <button
                              type="button"
                              onClick={toggleReport}
                              disabled={otherReported}
                              className={`mt-1 w-full py-1 px-2 rounded-md border text-[9px] font-black flex items-center justify-center gap-1 transition disabled:opacity-45 ${
                                activeQuest.reported
                                  ? "bg-[#1e4a50] border-[#2dd4bf] text-[#5eead4]"
                                  : "bg-[#f5ecd7] hover:bg-[#efe3c6] border-[#1e4a50]/65 text-[#1e4a50]"
                              }`}
                            >
                              <Icon name="eye" className="w-3 h-3 shrink-0" />
                              <span>
                                {activeQuest.reported
                                  ? "✓ 査察へ通報中（タップで取消）"
                                  : otherReported
                                  ? `本日の通報枠は【依頼${reportedQuestIdx + 1}】で使用中（1日1件）`
                                  : `査察へ通報する（${eye > 0 ? "本部の目-1・" : "現在目0・"}謝礼+${reportRewardAmt}G・証拠なし）`}
                              </span>
                            </button>
                          );
                        })()}
                      </div>
                    );
                  })()}

                  {visibleEstimate && (() => {
                    const isCollusion = visibleEstimate.tier === "collusion";
                    const isBaitCounter = visibleEstimate.tier === "bait_counter";
                    const isBaitWaste = visibleEstimate.tier === "bait_waste";
                    const isSpecialTier = isCollusion || isBaitCounter || isBaitWaste;
                    const fillCls = isCollusion
                      ? "bg-[#8e2a2b]"
                      : isBaitCounter
                      ? "bg-gradient-to-r from-[#1e4a50] via-[#14b8a6] to-[#d4a64a]"
                      : isBaitWaste
                      ? "bg-gradient-to-r from-[#78532a] to-[#b88a3b]"
                      : visibleEstimate.tier === "easy"
                      ? "bg-gradient-to-r from-[#1e4a50] via-[#256d49] to-[#d4a64a]"
                      : visibleEstimate.tier === "solid"
                      ? "bg-gradient-to-r from-[#256d49] to-[#48a878]"
                      : visibleEstimate.tier === "even"
                      ? "bg-gradient-to-r from-[#b88a3b] to-[#d4a64a]"
                      : "bg-gradient-to-r from-[#7c1d20] to-[#b91c1c]";
                    const feeTooltip = visiblePartyFee
                      ? visiblePartyFee.items
                          .map((x) => `${x.name} ${x.finalFee}G${x.parts.length ? `（${x.parts.join("・")}）` : ""}`)
                          .join(" ／ ")
                      : "";
                    const bd = visibleEstimate.breakdown;
                    const powerSubParts = bd ? [
                      `主力${bd.mainR}`,
                      bd.partnerBonus > 0 ? `相方+${bd.partnerBonus}` : null,
                      bd.passiveBonus > 0 ? `補正+${bd.passiveBonus}${bd.passiveCapped ? "(上限)" : ""}` : null,
                      bd.soloFloorApplied ? `単独水準維持+${bd.soloFloorDiff}` : null,
                      bd.supplyBonus > 0 ? `支給+${bd.supplyBonus}` : null,
                    ].filter(Boolean) : [];
                    const targetSubParts = bd ? [
                      `${bd.shownRank}:${bd.baseTarget}`,
                      bd.unhandledPenalty > 0 ? `未対策+${bd.unhandledPenalty}` : null,
                      bd.shadyPressure > 0 ? `不審+${bd.shadyPressure}` : null,
                      bd.eyePressure > 0 ? `厳戒+${bd.eyePressure}` : null,
                    ].filter(Boolean) : [];
                    const deltaGuide = isCollusion
                      ? "内通者を外すか不審票を見送り"
                      : visibleEstimate.margin < 0
                      ? `あと+${Math.abs(visibleEstimate.margin)}で成功`
                      : visibleEstimate.margin < 2
                      ? `あと+${2 - visibleEstimate.margin}で大成功`
                      : `大成功圏（余裕+${visibleEstimate.margin}）`;
                    return (
                      <div
                        onClick={() => { foley.paperFlip(); setEstimateDetailOpen((v) => !v); }}
                        title="タップで戦力と必要戦力の内訳を表示／非表示（見えている条件のみで算出）"
                        className="mb-1.5 px-2 py-1 rounded-lg bg-[#2e231c]/[0.06] hover:bg-[#2e231c]/[0.09] border border-[#2e231c]/20 text-[9.5px] space-y-1 cursor-pointer transition"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="font-bold text-[#4a3525] truncate min-w-0 flex items-center gap-1">
                            <span className="text-[#7a644e] shrink-0">編成</span>
                            <span className="truncate">{assignedAdvs.map((a) => a.name).join("・")}</span>
                            {visiblePartyFee && (
                              <span
                                title={`見えている割引を反映した雇い代合計：${feeTooltip}`}
                                className={`px-1 py-[1px] rounded text-[8.5px] font-black shrink-0 ${
                                  visiblePartyFee.totalDiscount > 0
                                    ? "bg-[#1e4a50]/15 text-[#1e4a50] border border-[#1e4a50]/35"
                                    : "bg-[#2e231c]/10 text-[#5c4532]"
                                }`}
                              >
                                -{visiblePartyFee.total}G{visiblePartyFee.totalDiscount > 0 ? "↓" : ""}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="text-[8px] font-bold text-[#6e5844]">
                              {visibleEstimate.hasUnknowns ? "表向き" : "見立て"}{estimateDetailOpen ? "▴" : "▾"}
                            </span>
                            <span className={`px-2 py-0.5 rounded font-black text-[9.5px] leading-none shadow-sm ${visibleEstimate.cls}`}>
                              {visibleEstimate.label}
                            </span>
                          </div>
                        </div>
                        <div className="space-y-0.5">
                          <div className="relative h-2 rounded-full bg-[#2e231c]/15 overflow-hidden border border-[#2e231c]/20">
                            <div
                              className={`h-full rounded-full transition-all duration-200 ${fillCls}`}
                              style={{ width: `${visibleEstimate.gaugePct}%` }}
                            />
                            {!isSpecialTier && (
                              <>
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-y-0 w-[1.5px] bg-[#2e231c]/70"
                                  style={{ left: "55%" }}
                                />
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-y-0 w-[1.5px] bg-[#8f6823]/85"
                                  style={{ left: "80%" }}
                                />
                              </>
                            )}
                          </div>
                          <div className="flex text-[7.5px] font-black leading-none select-none">
                            {isCollusion ? (
                              <span className="w-full text-center text-[#8e2a2b]">内通者の工作により強制失敗</span>
                            ) : isBaitCounter ? (
                              <span className="w-full text-center text-[#1e4a50]">E・D・Cで陽動を逆手に確定成功（戦力・対策不問／昇格大幅UP・疲労なし）</span>
                            ) : isBaitWaste ? (
                              <span className="w-full text-center text-[#78532a]">主力（B以上）を足止めされる（完遂・疲労・本部の目▲）</span>
                            ) : (
                              <>
                                <span
                                  className={`text-center ${visibleEstimate.tier === "reckless" ? "text-[#8e2a2b]" : "text-[#7a644e]/75"}`}
                                  style={{ width: "55%" }}
                                >
                                  失敗
                                </span>
                                <span
                                  className={`text-center border-l border-[#2e231c]/25 ${visibleEstimate.tier === "even" || visibleEstimate.tier === "solid" ? "text-[#1d5239]" : "text-[#7a644e]/75"}`}
                                  style={{ width: "25%" }}
                                >
                                  成功
                                </span>
                                <span
                                  className={`text-center border-l border-[#8f6823]/35 ${visibleEstimate.tier === "easy" ? "text-[#1e4a50]" : "text-[#7a644e]/75"}`}
                                  style={{ width: "20%" }}
                                >
                                  大成功
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        {estimateDetailOpen && bd && (
                          <div className="pt-1 border-t border-[#2e231c]/15 text-[8.5px] leading-snug text-[#4a3525] space-y-0.5">
                            {isBaitCounter ? (
                              <div className="font-bold text-[#1e4a50]">
                                陽動回避（確定）：E・D・Cのみで挑めば戦力や危険タグに関わらず成功し、逆手報奨・昇格大幅UP(+2)・疲労なし・証拠を獲得できます。
                              </div>
                            ) : isBaitWaste ? (
                              <div className="font-bold text-[#78532a]">
                                骨折り損：B以上の主力が含まれるため依頼自体は完遂しますが、低額報酬・疲労・本部の目+1になります（E・D・Cのみに替えるか却下・通報が有効）。
                              </div>
                            ) : (
                              <>
                                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-bold">
                                  <span>戦力 <strong className="text-[#1e4a50]">{bd.totalPower}</strong>（{powerSubParts.join("・")}） ／ 必要 <strong className="text-[#8e2a2b]">{bd.targetPower}</strong>（{targetSubParts.join("・")}）</span>
                                  <span className={`font-black ${isCollusion || visibleEstimate.margin < 0 ? "text-[#8e2a2b]" : visibleEstimate.margin >= 2 ? "text-[#1e4a50]" : "text-[#5c3a0e]"}`}>{deltaGuide}</span>
                                </div>
                                {(bd.passiveParts.length > 0 || bd.supplyParts.length > 0 || bd.tiredNames.length > 0) && (
                                  <div className="text-[8px] text-[#6e5844]">
                                    {[
                                      bd.passiveParts.length > 0 ? `補正内訳：${bd.passiveParts.join("／")}${bd.passiveCapped ? "（※上限+3）" : ""}` : null,
                                      bd.supplyParts.length > 0 ? `支給：${bd.supplyParts.join("／")}` : null,
                                      bd.tiredNames.length > 0 ? `疲労-1：${bd.tiredNames.join("・")}` : null,
                                    ].filter(Boolean).join(" ｜ ")}
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  <div className="grid grid-cols-4 gap-1">
                    <button onClick={actInvestigate} onMouseEnter={() => ap > 0 && canInvestigateMore && !activeQuest.inspected && setApHoverPreview(true)} onMouseLeave={() => setApHoverPreview(false)} disabled={ap <= 0 || !canInvestigateMore || activeQuest.inspected || activeQuest.declined || (isTut && activeTut?.target !== "investigate_btn")} className={`py-1 rounded-lg bg-[#1e4a50] text-[#f5ecd7] ${activeTut?.target === "investigate_btn" ? `opacity-100 ${tutBtnGuideRing}` : "disabled:opacity-40"} text-center transition`}>
                      <div className="text-[10px] font-black flex items-center justify-center gap-0.5"><span>{activeQuest.inspected ? "検分済" : !canInvestigateMore ? "調査上限" : "調べる"}</span>{!activeQuest.inspected && canInvestigateMore && <Icon name={ap > 0 ? "apDiamond" : "apDiamondHollow"} className="w-2.5 h-2.5 text-[#5eead4]" />}</div>
                      <div className="text-[7.5px] opacity-85">{dailyInvestigateCap !== null ? (canInvestigateMore ? `残${investigateRemaining}/${dailyInvestigateCap}回` : "本日上限済") : "確実に全調査"}</div>
                    </button>
                    <button
                      onClick={actPrep}
                      title={
                        activeQuest.preppedTag
                          ? `タップで「${DANGER_TAGS[activeQuest.preppedTag]?.label}」の事前手配を取り消し、APを1戻す`
                          : nextPrepTag
                          ? `「${DANGER_TAGS[nextPrepTag]?.label}」を優先消去（編成の未対応タグを優先・締切前なら取消可）`
                          : "開示済みの危険タグを1つ消去"
                      }
                      onMouseEnter={() => ap > 0 && !activeQuest.preppedTag && Boolean(nextPrepTag) && setApHoverPreview(true)}
                      onMouseLeave={() => setApHoverPreview(false)}
                      disabled={(!activeQuest.preppedTag && (ap <= 0 || !nextPrepTag)) || activeQuest.declined || (isTut && !!activeTut)}
                      className={`py-1 rounded-lg disabled:opacity-40 text-center transition ${
                        activeQuest.preppedTag
                          ? "bg-[#2e231c] hover:bg-[#3f3126] border border-[#b88a3b]/75 text-[#f2d086]"
                          : "bg-[#3d2f24] text-[#f5ecd7]"
                      }`}
                    >
                      <div className="text-[10px] font-black flex items-center justify-center gap-0.5">
                        <span>{activeQuest.preppedTag ? "手配取消" : "事前手配"}</span>
                        {activeQuest.preppedTag ? (
                          <span className="text-[8.5px] text-[#5eead4]">+◆</span>
                        ) : (
                          <Icon name={ap > 0 ? "apDiamond" : "apDiamondHollow"} className="w-2.5 h-2.5 text-[#5eead4]" />
                        )}
                      </div>
                      <div className="text-[7.5px] opacity-85">{activeQuest.preppedTag ? `${DANGER_TAGS[activeQuest.preppedTag]?.label}を戻す` : nextPrepTag ? `「${DANGER_TAGS[nextPrepTag]?.label}」消去` : "危険1つ消去"}</div>
                    </button>
                    <button onClick={() => { if (isTut && activeTut && activeTut.target !== "supply_btn") return blockTutOffTarget(); foley.paperFlip(); setSupplyOpen(true); setTonicOpen(false); setInquiryOpen(false); if (isTut && tutStep === 15) advanceTutStep(16, "smug"); }} disabled={activeQuest.declined || (isTut && activeTut?.target !== "supply_btn")} className={`py-1 rounded-lg bg-[#c99b49] hover:bg-[#b88a3b] text-[#1d1815] border border-[#8f6823] shadow-sm ${activeTut?.target === "supply_btn" ? `opacity-100 ${tutBtnGuideRing}` : "disabled:opacity-40"} text-center transition`}>
                      <div className="text-[10px] font-black flex items-center justify-center gap-1"><Icon name="coin" className="w-[14px] h-[14px] text-[#2e231c] shrink-0" /><span>支給品 {suppliesToday.length}/{maxSuppliesPerDay}</span></div>
                      <div className="text-[7.5px] opacity-85">資金で備える</div>
                    </button>
                    <button onClick={toggleDecline} className={`py-1 rounded-lg border shadow-sm text-center transition ${activeTut?.target === "decline" && selIdx === 1 ? `opacity-100 ${tutBtnGuideRing}` : ""} ${activeQuest.declined ? "bg-[#2e231c] hover:bg-[#3f3126] text-[#f5ecd7] border-[#181310]" : "bg-[#8e2a2b] hover:bg-[#782122] text-[#f5ecd7] border-[#6b1a1b]"}`}>
                      <div className="text-[10px] font-black">{activeQuest.declined ? "取消" : "断る"}</div>
                      <div className="text-[7.5px] opacity-85">{activeQuest.declined ? "戻す" : "この依頼"}</div>
                    </button>
                  </div>
                </article>
                );
              })()}
              </div>
              </div>

              <div className="desk-right-roster-slot flex-1 min-h-0 flex flex-col gap-1.5 overflow-hidden">
              <div className="flex items-center justify-between gap-1 bg-[#281e17] border border-[#3f3126] rounded-xl px-2 py-1 shrink-0">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      if (isTut && activeTut) {
                        if (activeTut.target !== "tavern_btn") return blockTutOffTarget();
                        foley.paperFlip();
                        setInspectMode(true);
                        advanceTutStep(12, "smug");
                        return;
                      }
                      foley.paperFlip();
                      setInspectMode((v) => !v);
                    }}
                    disabled={ap <= 0 || tavernRemaining <= 0 || (isTut && activeTut && activeTut.target !== "tavern_btn")}
                    title={`1日${MAX_TAVERN_PER_DAY}回まで・AP1（無料）で常連1名を酒場に誘う：特性開示＆身元確認（潔白／内通）＋信頼+1＋疲労回復`}
                    className={`px-2 py-1 rounded-lg border text-[10px] font-black disabled:opacity-40 flex items-center gap-0.5 transition ${activeTut?.target === "tavern_btn" ? `opacity-100 ${tutBtnGuideRing}` : ""} ${inspectMode ? "bg-[#14b8a6] text-[#111918] border-[#ccfbf1]" : "bg-[#181310] text-[#f5ecd7] border-[#5a4637]"}`}
                  >
                    <span>{tavernRemaining <= 0 ? `酒場済(${MAX_TAVERN_PER_DAY}/${MAX_TAVERN_PER_DAY})` : `酒場に誘う ${tavernInvitedToday.length}/${MAX_TAVERN_PER_DAY}`}</span>
                    {tavernRemaining > 0 && (
                      <Icon name={ap > 0 ? "apDiamond" : "apDiamondHollow"} className={`w-2.5 h-2.5 ${inspectMode ? "text-[#111918]" : "text-[#2dd4bf]"}`} />
                    )}
                  </button>
                  {!isTut && quests.some((q) => q.assignedIds.length > 0) && (
                    <button
                      type="button"
                      onClick={clearAllAssignments}
                      title="全依頼の冒険者編成をまとめて解除（支給品・却下はそのまま）"
                      className="px-1.5 py-1 rounded-lg border border-[#5a4637] bg-[#181310] hover:bg-[#2b2019] text-[9.5px] font-bold text-[#cbb899] transition active:scale-95"
                    >
                      編成解除
                    </button>
                  )}
                </div>
                <button onClick={requestCloseDesk} disabled={!allDecided || (isTut && activeTut && activeTut.target !== "close")} className={`relative overflow-hidden px-2.5 py-1.5 rounded-lg text-[9.5px] font-serif font-black border transition ${activeTut?.target === "close" ? `opacity-100 ${tutBtnGuideRing}` : ""} ${allDecided && (!isTut || activeTut?.target === "close") ? "bg-[#8e2a2b] border-[#b88a3b] text-[#f5ecd7] shadow-[0_0_12px_rgba(184,138,59,0.4)] active:scale-95" : "bg-[#1e1712] border-[#3d2f24] text-[#7a6855] opacity-75 cursor-not-allowed"}`}>
                  <span className="relative z-10">受付を締める (決済 {decidedCount}/4 ・ 受注 {acceptedCount}/3)</span>
                </button>
              </div>

              <div className="desk-roster-grid desk-scroll grid grid-cols-2 gap-1.5 flex-1 min-h-0 content-start overflow-y-auto">
                {visibleAdvs.map((adv) => {
                  const otherIdx = findQuestOfAdv(adv.id);
                  const inCur = otherIdx === selIdx;
                  const locked = otherIdx !== -1 && otherIdx !== selIdx;
                  const injured = adv.status === "injured";
                  const tired = adv.status === "tired";
                  const matchedTag = activeQuest && activeQuest.revealedTags.length > 0 && !locked && !inCur && !injured ? activeQuest.revealedTags.find((t) => t !== activeQuest.preppedTag && t !== activeQuest.scoutTag && adv.traits.includes(DANGER_TAGS[t].trait)) : null;
                  const hInfo = adv.hidden ? HIDDEN_TRAITS[adv.hidden] : null;
                  const pairAdv = adv.pair ? rosterMap[adv.pair] : null;
                  const pairVisible = Boolean(pairAdv && visibleAdvs.some((v) => v.id === pairAdv.id));
                  const partnerInCur = Boolean(activeQuest && pairAdv && activeQuest.assignedIds.includes(pairAdv.id));
                  const homeMatch = Boolean(activeQuest && adv.home && activeQuest.area === adv.home && !locked && !injured);
                  const showReqHint = Boolean(activeQuest && (activeQuest.reqRevealed || activeQuest.inspected || hasContractClip) && activeQuest.dispatchReq && !locked && !injured);
                  const isReqAdv = showReqHint && activeQuest.dispatchReq.type === "adv" && (adv.id === activeQuest.dispatchReq.advId || adv.name === activeQuest.dispatchReq.advName);
                  const isReqRole = showReqHint && activeQuest.dispatchReq.type === "role" && adv.role === activeQuest.dispatchReq.role;
                  const rStyle = RANK_STYLES[adv.rank] || RANK_STYLES.E;
                  const trustMeta = getAdvTrustMeta(adv.trust || 0);
                  const rankNeed = RANK_UP_NEED[adv.rank] || 0;
                  const rankExp = adv.rankExp || 0;
                  const traitLabel = adv.traitRevealed && hInfo ? hInfo.label : "特性？";
                  const activeForFee = activeQuest && !activeQuest.declined ? activeQuest : null;
                  const previewPartyForAdv = activeForFee
                    ? inCur
                      ? assignedAdvs
                      : assignedAdvs.length === 1 && !locked && !injured
                      ? [...assignedAdvs, adv]
                      : [adv]
                    : [adv];
                  const feeInfo = calcAdvFeeBreakdown(adv, activeForFee, previewPartyForAdv, relics, { visibleOnly: true });
                  const isTutAdvTarget =
                    (activeTut?.target === "adv_iris" && adv.id === "t_iris") ||
                    (activeTut?.target === "adv_gareth_duo" && adv.id === "t_gareth") ||
                    activeTut?.target === "tavern_pick" ||
                    (activeTut?.target === "adv_q4" && adv.id === "t_cecil");
                  return (
                    <div
                      key={adv.id}
                      onClick={() => tapAdv(adv)}
                      className={`desk-roster-card p-1.5 rounded-xl border-2 relative transition min-h-[70px] flex flex-col justify-between ${isTutAdvTarget ? tutGuideRing : ""} ${
                        inspectMode && tavernRemaining > 0
                          ? tavernInvitedToday.includes(adv.id)
                            ? "bg-[#181310] border-[#3f3126] opacity-45 cursor-not-allowed"
                            : "bg-[#33261d] border-[#2dd4bf] cursor-pointer"
                          : injured
                          ? "bg-[#2a1516] border-[#6e242a] opacity-70 cursor-pointer"
                          : locked
                          ? isTut || !activeQuest || activeQuest.declined
                            ? "bg-[#181310] border-[#2e231c] opacity-40 cursor-not-allowed"
                            : "bg-[#1d1612] border-[#4a372a] opacity-65 hover:opacity-90 hover:border-[#b88a3b]/70 cursor-pointer"
                          : inCur
                          ? "bg-[#1e4a50]/80 border-[#b88a3b] cursor-pointer"
                          : matchedTag
                          ? `bg-[#2b2019] cursor-pointer ${DANGER_TAGS[matchedTag].glow}`
                          : (isReqAdv || isReqRole)
                          ? "bg-[#2b2019] border-[#2dd4bf]/75 cursor-pointer"
                          : tired
                          ? "bg-[#241b15] border-[#6e5232] cursor-pointer"
                          : adv.rank === "S"
                          ? "bg-gradient-to-br from-[#2e1e18] to-[#3a2618] border-[#d4a64a] shadow-[0_0_10px_rgba(212,166,74,0.28)] cursor-pointer"
                          : "bg-[#2b2019] border-[#3f3126] cursor-pointer"
                      }`}
                    >
                      {locked && (
                        <span
                          title={isTut ? undefined : `タップで依頼${otherIdx + 1}からこの依頼へ移動`}
                          className="absolute top-1 right-1 px-1 rounded bg-[#181310] border border-[#5a4637] text-[8px] font-bold text-[#d4a64a]"
                        >
                          依頼{otherIdx + 1}{!isTut && activeQuest && !activeQuest.declined ? " ⇄" : ""}
                        </span>
                      )}
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-black truncate">
                          <span className={`mr-0.5 ${isReqRole ? "text-[#2dd4bf]" : "text-[#b88a3b]"}`}>[{adv.role}]</span>
                          {adv.name}
                          {isReqAdv && <span className="ml-1 px-1 rounded bg-[#2dd4bf]/20 border border-[#2dd4bf]/60 text-[#5eead4] text-[7.5px] font-black">指名</span>}
                        </span>
                        {!locked && (
                          <div className="flex items-center gap-0.5 shrink-0">
                            <span
                              title={feeInfo.discount > 0 ? `雇い代：基本${feeInfo.baseFee}G → ${feeInfo.finalFee}G（${feeInfo.parts.join("・")}）` : `雇い代：${feeInfo.baseFee}G`}
                              className={`px-1 rounded text-[8px] font-bold ${
                                feeInfo.discount > 0
                                  ? "bg-[#133336] border border-[#2dd4bf]/55 text-[#5eead4]"
                                  : "bg-[#181310] text-[#d4a64a]"
                              }`}
                            >
                              {feeInfo.finalFee}G{feeInfo.discount > 0 ? "↓" : ""}
                            </span>
                            <span title={adv.rank === "A" ? "Aランク（Sランク依頼の達成で規格外Sへ昇格）" : adv.rank === "S" ? "規格外Sランク（最高位の戦力）" : undefined} className={`px-1 rounded text-[9px] font-black ${rStyle.dark}`}>{adv.rank}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-1 mt-0.5">
                        <div className="flex flex-wrap items-center gap-0.5">
                          {adv.traits.map((t) => <span key={t} className={`px-1 rounded text-[8px] font-bold ${matchedTag && TRAIT_TO_TAG[t] === matchedTag ? DANGER_TAGS[matchedTag].cls : "bg-[#181310] text-[#f5ecd7]/85"}`}>{t}</span>)}
                          {adv.home && (
                            <span
                              title={`得意区域：${adv.home}（一致で疲労-1無効・未確認の危険1つ現地回避・雇い代-2G・上振れ+5%）`}
                              className={`px-1 rounded text-[7.5px] font-bold ${homeMatch ? "bg-[#256d49] text-[#f5ecd7]" : "bg-[#181310] text-[#a69278]"}`}
                            >
                              {adv.home}
                            </span>
                          )}
                          {injured && <span className="px-1 rounded bg-[#8e2a2b] text-[#f5ecd7] text-[7.5px] font-black">負傷</span>}
                          {tired && (
                            <span
                              title={homeMatch ? "得意区域の土地勘により疲労-1が無効化されています" : "疲労中：戦力-1（得意区域の依頼なら無効）"}
                              className={`px-1 rounded text-[7.5px] font-black ${homeMatch ? "bg-[#1e4a50] border border-[#2dd4bf]/60 text-[#5eead4]" : "bg-[#6e4c1e] text-[#fde68a]"}`}
                            >
                              {homeMatch ? "疲労無効" : "疲労-1"}
                            </span>
                          )}
                          {adv.moleStatus === "confirmed" && <span className="px-1 rounded bg-[#8e2a2b] border border-[#f87171] text-[#fde68a] text-[7.5px] font-black">内通確定</span>}
                          {adv.moleStatus === "suspect" && <span className="px-1 rounded bg-[#92400e] border border-[#fbbf24] text-[#fef3c7] text-[7.5px] font-black">内通疑い</span>}
                          {adv.moleStatus === "clear" && <span title="酒場で確認済：内通の恐れなし" className="px-1 rounded bg-[#1e4a50]/60 text-[#5eead4] text-[7.5px] font-bold">潔白</span>}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-1 mt-0.5 text-[7.5px] font-bold">
                        <div className="flex items-center gap-1 min-w-0">
                          <span title={trustMeta.desc} className={`text-[8px] tracking-tighter shrink-0 font-black ${trustMeta.starCls}`}>
                            {"★".repeat(adv.trust || 0)}<span className="text-[#4a3b2e]">{"☆".repeat(Math.max(0, 5 - (adv.trust || 0)))}</span>
                          </span>
                          {rankNeed > 0 && (
                            <span
                              title={`昇格進捗：${rankExp}/${rankNeed}pt（成功+1・格上の大成功/単独突破+2／昇格で雇い代+4G）`}
                              className="inline-flex items-center gap-[2px] shrink-0"
                            >
                              {Array.from({ length: rankNeed }).map((_, di) => (
                                <span key={di} className={`w-1.5 h-1.5 rounded-full ${di < rankExp ? rStyle.dot : "bg-[#3f3126]"}`} />
                              ))}
                            </span>
                          )}
                          {pairVisible && (
                            <span className={`px-1 rounded truncate ${partnerInCur ? "bg-[#b88a3b]/35 border border-[#b88a3b] text-[#fde68a] font-black" : "text-[#a69278]"}`}>
                              {adv.pairLabel || "盟友"}:{pairAdv.name}{partnerInCur ? "+1" : ""}
                            </span>
                          )}
                        </div>
                        <span
                          title={adv.traitRevealed && hInfo ? `${hInfo.label}：${hInfo.desc}` : "信頼3 または「酒場に誘う◆」で特性が開示"}
                          className={`shrink-0 ${adv.traitRevealed && hInfo ? (hInfo.kind === "quirk" ? "text-[#f2d086]" : "text-[#73d49b]") : "text-[#6a5543]"}`}
                        >
                          {traitLabel}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              </div>
            </main>

            {rulesOpen && (
              <div className="rules-overlay absolute inset-0 z-40 bg-black/60 flex items-center justify-center p-3" onClick={() => setRulesOpen(false)}>
                <div className="rules-panel desk-scroll w-full max-w-[380px] paper-grain text-[#2e231c] rounded-2xl border-2 border-[#b88a3b] p-3.5 shadow-2xl max-h-[82dvh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between border-b border-[#d4c4a6] pb-1.5 mb-2">
                    <span className="font-serif font-black text-sm text-[#1e4a50]">第七窓口・受付検分基準表</span>
                    <button onClick={() => { if (isTut && activeTut && activeTut.target !== "rules_close") return blockTutOffTarget(); setRulesOpen(false); if (isTut && tutStep === 3) advanceTutStep(4, "smug"); }} className={`w-6 h-6 rounded bg-[#2e231c] text-[#f5ecd7] flex items-center justify-center ${activeTut?.target === "rules_close" ? tutGuideRing : ""}`}><Icon name="x" className="w-3.5 h-3.5" /></button>
                  </div>
                  <div className="rules-wide-tip mb-2 px-2 py-1 rounded bg-[#1e4a50]/10 border border-[#1e4a50]/25 text-[9.5px] font-bold text-[#1e4a50]">
                    ※左の書類と見比べながら確認できます（PC：1〜4で依頼切替／Rで基準表開閉／Escで閉じる）
                  </div>
                  <div className="space-y-1.5 text-[11px] leading-snug">
                    <div><span className="font-black text-[#8e2a2b]">・正規窓口：</span>第7窓口（第2・3・9などは偽造・混入）</div>
                    <div><span className="font-black text-[#8e2a2b]">・番号帯：</span>本日 {day}日目 → <strong>{day}00番台</strong></div>
                    <div><span className="font-black text-[#8e2a2b]">・偽造・不審票：</span>偽造が混じる票は現場難度が<strong>+1</strong>（目4〜5の厳戒時は<strong>計+2</strong>）。見抜かずに際どい編成で送ると失敗する恐れあり</div>
                    <div><span className="font-black text-[#8e2a2b]">・指定条件：</span>依頼文に1名のみ／2名必須／個人指名／役割指定がある場合、違反すると契約破棄。守って成功すると指定手当+10G＆信頼▲</div>
                    <div className="grid grid-cols-5 gap-1 text-center text-[8.5px]">
                      {Object.entries(RANK_REWARD_RANGES).map(([rank, [lo, hi]]) => (
                        <div key={rank} className="bg-[#efe3c6] rounded px-1 py-0.5 border border-[#d4c4a6]/80">
                          <div className={`inline-block px-1.5 rounded font-black leading-tight ${(RANK_STYLES[rank] || RANK_STYLES.E).paper}`}>{rank}</div>
                          <div className="text-[7.5px] text-[#4a372a] leading-tight mt-0.5">{lo}〜{hi}G</div>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-5 gap-1 mt-1 text-center text-[8.5px]">
                      {AREAS.map((a) => (
                        <div key={a.id} className="bg-[#efe3c6] rounded p-1 flex flex-col items-center gap-0.5 border border-[#d4c4a6]/80">
                          <ClientApprovalStamp variant={a.id} size={22} />
                          <span className="font-black leading-none">{a.id}</span>
                          <span className="text-[7.5px] text-[#5c4832] leading-none">{STAMP_LABELS[a.id]}</span>
                          <span className="text-[8px] font-mono font-black text-[#1e4a50] leading-none mt-0.5">{a.code}</span>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-1 mt-1 text-[9.5px]">
                      {WATCHLIST_ORGS.map((w) => (
                        <div key={w.org} className="px-1.5 py-1 rounded bg-[#efe3c6] border border-[#d4c4a6]/80 flex items-center justify-between gap-1.5">
                          <span className="font-black truncate">{w.org}</span>
                          <span className="text-[8px] font-bold text-[#8e2a2b] shrink-0">{w.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {supplyOpen && (() => {
              const hasRecoverableAdv = visibleAdvs.some((a) => a.status !== "fresh");
              const inquirableAdvs = visibleAdvs.filter((a) => a.moleStatus !== "clear" && a.moleStatus !== "confirmed");
              const activeHasTonicBuff = Boolean(activeQuest?.supplies?.includes("tonic_buff"));
              const activeHasScout = Boolean(activeQuest?.supplies?.includes("scout") || activeQuest?.supplies?.includes("scout_buff"));
              const scoutTagCand = activeQuest && !activeHasScout
                ? pickRemovableTag(activeQuest, assignedAdvs, visibleAdvs, quests, selIdx)
                : null;
              const isTrapBaitEstimate = visibleEstimate?.tier === "bait_counter" || visibleEstimate?.tier === "bait_waste";
              const previewWithSupply = (supplyKey) => {
                if (!activeQuest || assignedAdvs.length === 0 || !visibleEstimate || isTrapBaitEstimate) return null;
                if ((activeQuest.supplies || []).includes(supplyKey)) return null;
                const nextEst = estimatePartyVisible(
                  { ...activeQuest, supplies: [...(activeQuest.supplies || []), supplyKey] },
                  assignedAdvs,
                  relics,
                  eye
                );
                if (!nextEst) return null;
                return {
                  cur: visibleEstimate,
                  next: nextEst,
                  changed: nextEst.label !== visibleEstimate.label,
                };
              };
              const previewWithScout = () => {
                if (!activeQuest || activeHasScout || assignedAdvs.length === 0 || !visibleEstimate || isTrapBaitEstimate) return null;
                const simQuest = scoutTagCand
                  ? { ...activeQuest, scoutTag: scoutTagCand }
                  : { ...activeQuest, supplies: [...(activeQuest.supplies || []), "scout_buff"] };
                const nextEst = estimatePartyVisible(simQuest, assignedAdvs, relics, eye);
                if (!nextEst) return null;
                return {
                  cur: visibleEstimate,
                  next: nextEst,
                  changed: nextEst.label !== visibleEstimate.label,
                };
              };
              const previewAfterHeal = (advId) => {
                if (!activeQuest || assignedAdvs.length === 0 || !visibleEstimate || isTrapBaitEstimate) return null;
                if (!assignedAdvs.some((a) => a.id === advId)) return null;
                const healedAdvs = assignedAdvs.map((a) => (a.id === advId ? { ...a, status: "fresh" } : a));
                const nextEst = estimatePartyVisible(activeQuest, healedAdvs, relics, eye);
                if (!nextEst || nextEst.label === visibleEstimate.label) return null;
                return nextEst;
              };
              const tonicBuffPreview = previewWithSupply("tonic_buff");
              return (
                <div className="supply-overlay absolute inset-0 z-40 bg-black/60 flex items-end" onClick={() => { setSupplyOpen(false); setTonicOpen(false); setInquiryOpen(false); }}>
                  <div className="supply-panel desk-scroll w-full max-h-[84dvh] overflow-y-auto paper-grain text-[#2e231c] rounded-t-2xl border-t-2 border-[#b88a3b] p-3.5 space-y-1.5" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-serif font-black text-sm">支給品（本日 {suppliesToday.length}/{maxSuppliesPerDay}）</span>
                        <div className="text-[9px] font-bold text-[#6e5844]">
                          {assignedAdvs.length > 0 && visibleEstimate
                            ? `現在の見立て：${visibleEstimate.label} ／ 締切前なら依頼タグの×や「断る」で返金可`
                            : "冒険者を編成してから開くと購入後の見立て変化を確認できます"}
                        </div>
                      </div>
                      <button onClick={() => { setSupplyOpen(false); setTonicOpen(false); setInquiryOpen(false); }} className="w-6 h-6 rounded bg-[#2e231c] text-[#f5ecd7] flex items-center justify-center shrink-0"><Icon name="x" className="w-3.5 h-3.5" /></button>
                    </div>
                    {ACTIVE_SUPPLIES.map((s) => {
                      const cost = getSupplyCost(s);
                      const isTonic = s.id === "tonic";
                      const isScout = s.id === "scout";
                      const isInquiry = s.id === "inquiry";
                      const usedUp = isTonic ? tonicRemaining <= 0 : suppliesToday.includes(s.id);
                      const blockedBySameQuestBuff = (isTonic && !hasRecoverableAdv && activeHasTonicBuff) || (isScout && activeHasScout);
                      const noInquiryTarget = isInquiry && inquirableAdvs.length === 0;
                      const badgeText = usedUp
                        ? "（本日済）"
                        : noInquiryTarget
                        ? "（全員確認済）"
                        : blockedBySameQuestBuff
                        ? isScout ? "（この依頼は使用済）" : "（この依頼は補強済）"
                        : isTonic && hasMedbox
                        ? `（残り${tonicRemaining}回）`
                        : isScout && scoutTagCand
                        ? `（【${DANGER_TAGS[scoutTagCand]?.label}】を消去）`
                        : "";
                      const preview =
                        !usedUp && !blockedBySameQuestBuff && !noInquiryTarget
                          ? s.id === "gear"
                            ? previewWithSupply("gear")
                            : isScout
                            ? previewWithScout()
                            : isTonic && !hasRecoverableAdv
                            ? tonicBuffPreview
                            : null
                          : null;
                      return (
                        <button key={s.id} disabled={!canBuySupply(s.id) || blockedBySameQuestBuff || noInquiryTarget || gold < cost} onClick={() => buySupply(s)} className={`w-full px-2.5 py-2 rounded-xl bg-[#efe3c6] border border-[#c8b89b] disabled:opacity-40 flex items-center justify-between gap-2 text-left ${activeTut?.target === "supply_gear" && s.id === "gear" ? tutGuideRing : ""}`}>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-black">{s.name}{badgeText}</div>
                            <div className="text-[10px] text-[#5a4232] leading-snug">{s.desc}</div>
                            {preview && (
                              <div className="mt-1 flex items-center gap-1 text-[9px] font-black">
                                <span className="text-[#6e5844]">購入後の見立て:</span>
                                {preview.changed ? (
                                  <>
                                    <span className={`px-1.5 py-0.5 rounded leading-none ${preview.cur.cls}`}>{preview.cur.label}</span>
                                    <span className="text-[#6e5844]">→</span>
                                    <span className={`px-1.5 py-0.5 rounded leading-none ${preview.next.cls}`}>{preview.next.label}</span>
                                  </>
                                ) : (
                                  <span className={`px-1.5 py-0.5 rounded leading-none ${preview.next.cls}`}>
                                    {preview.next.label}のまま{preview.next.tier === "reckless" ? "（戦力不足）" : ""}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                          <span className="text-xs font-black text-[#8e2a2b] shrink-0 flex items-center gap-0.5"><Icon name="coin" className="w-3.5 h-3.5" />{cost}G</span>
                        </button>
                      );
                    })}
                    {tonicOpen && (
                      <div className="p-2 rounded-xl bg-[#2e231c] text-[#f5ecd7]">
                        <div className="text-[9.5px] font-bold text-[#cbb899] mb-1.5">回復対象を選択（選んだ者を全快 ※回復は取消不可）</div>
                        <div className="flex flex-wrap gap-1.5">
                          {visibleAdvs
                            .filter((a) => a.status !== "fresh")
                            .sort((a, b) => (a.status === "injured" ? 0 : 1) - (b.status === "injured" ? 0 : 1))
                            .map((a) => {
                              const isInjured = a.status === "injured";
                              const healedEst = !isInjured ? previewAfterHeal(a.id) : null;
                              return (
                                <button
                                  key={a.id}
                                  onClick={() => applyTonicTo(a.id)}
                                  className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                                    isInjured ? "bg-[#8e2a2b] text-[#f5ecd7]" : "bg-[#1e4a50] text-[#f5ecd7]"
                                  }`}
                                >
                                  {a.name}（{a.rank}・{isInjured ? "負傷" : "疲労"}{healedEst ? `→${healedEst.label}` : ""}）
                                </button>
                              );
                            })}
                          <button
                            disabled={activeHasTonicBuff}
                            onClick={applyTonicBuff}
                            className="px-2.5 py-1 rounded bg-[#b88a3b] text-[#1d1815] text-[10px] font-black disabled:opacity-40"
                          >
                            {activeHasTonicBuff
                              ? "この依頼は補強済"
                              : tonicBuffPreview
                              ? `この依頼に補強（${tonicBuffPreview.changed ? `${tonicBuffPreview.cur.label}→${tonicBuffPreview.next.label}` : `${tonicBuffPreview.next.label}のまま`}）`
                              : "この依頼に補強を付ける"}
                          </button>
                        </div>
                      </div>
                    )}
                    {inquiryOpen && (
                      <div className="p-2 rounded-xl bg-[#2e231c] text-[#f5ecd7]">
                        <div className="text-[9.5px] font-bold text-[#cbb899] mb-1.5">照会対象を選択（「潔白／内通」のみ即時判明 ※取消不可）</div>
                        <div className="flex flex-wrap gap-1.5">
                          {inquirableAdvs.map((a) => {
                            const isSuspect = a.moleStatus === "suspect";
                            return (
                              <button
                                key={a.id}
                                onClick={() => applyInquiryTo(a.id)}
                                className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                                  isSuspect
                                    ? "bg-[#92400e] border border-[#fbbf24] text-[#fef3c7]"
                                    : "bg-[#1e4a50] text-[#f5ecd7]"
                                }`}
                              >
                                {a.name}（{a.rank}・{isSuspect ? "内通疑い" : "身元未確認"}）
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {accusationOpen && (
              <div className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-3">
                <div className="w-full max-w-[430px] max-h-[88dvh] paper-grain text-[#2e231c] rounded-2xl border-2 border-[#8e2a2b] p-3.5 shadow-2xl flex flex-col overflow-hidden">
                  <div className="border-b border-[#d4c4a6] pb-1.5 mb-2">
                    <div className="text-[9.5px] font-black text-[#8e2a2b]">5日目・特別査問イベント</div>
                    <h3 className="font-serif font-black text-base text-[#1e4a50]">内通者告発（現在 {visibleAdvs.length}/6 名）</h3>
                  </div>
                  <div className="mb-2 px-2.5 py-1.5 rounded-xl bg-[#efe3c6] border border-[#c8b89b] text-[9.5px] leading-snug text-[#4a3525] space-y-0.5 shrink-0">
                    <div><span className="font-black text-[#8e2a2b]">・内通者を放置すると：</span>不審案件へ送った際に工作で<strong>強制大失敗</strong>（負傷・信用-1・本部の目+1）。</div>
                    <div><span className="font-black text-[#1e4a50]">・告発的中：</span>報奨+30G・本部の目-1・A級助っ人加入（<strong>縁持ちの摘発なら特別報奨+30G・余罪資料で証拠+1・信用回復</strong>）。</div>
                    <div><span className="font-black text-[#7a644e]">・冤罪／見送り：</span>無実なら離脱＆信用-1・目+1 ／ 見送りならペナルティなし（内通者は残留）。</div>
                    {campaignMoleCount >= 2 && (
                      <div className="text-[#8e2a2b] font-black">・※筆頭査定は内通者が2名潜伏中（ここで1名摘発しても、もう1名は残り続けます）。</div>
                    )}
                  </div>
                  <div className="desk-scroll space-y-1.5 overflow-y-auto flex-1 pr-0.5 mb-2.5">
                    {visibleAdvs.map((adv) => {
                      const pObj = adv.pair ? rosterMap[adv.pair] : null;
                      const rStyle = RANK_STYLES[adv.rank] || RANK_STYLES.E;
                      const moleLabel =
                        adv.moleStatus === "confirmed"
                          ? "【内通確定】"
                          : adv.moleStatus === "suspect"
                          ? "【内通疑い】不審案件で工作あり"
                          : adv.moleStatus === "clear"
                          ? "潔白（酒場で確認済）"
                          : "身元未確認";
                      const traitText = adv.traitRevealed && adv.hidden ? ` ／ 特性：${HIDDEN_TRAITS[adv.hidden]?.label}` : "";
                      return (
                        <button key={adv.id} onClick={() => resolveAccusation(adv.id)} className="w-full p-2 rounded-xl bg-[#efe3c6] hover:bg-[#e5d5b3] border border-[#c8b89b] text-left flex items-center justify-between gap-2 transition">
                          <div className="min-w-0">
                            <div className="text-xs font-black truncate flex items-center gap-1">
                              <span>[{adv.role}] {adv.name}</span>
                              <span className={`px-1 rounded text-[9px] font-black ${rStyle.paper}`}>{adv.rank}</span>
                              <span className="text-[10px] font-bold text-[#6e5844]">({adv.fee}G)</span>
                              {pObj && (
                                <span className="px-1 py-0.2 rounded bg-[#b88a3b]/25 border border-[#b88a3b]/70 text-[#5c4218] text-[8.5px] font-black shrink-0">
                                  {adv.pairLabel || "盟友"}:{pObj.name}
                                </span>
                              )}
                            </div>
                            <div className={`text-[9.5px] truncate ${
                              adv.moleStatus === "confirmed"
                                ? "text-[#8e2a2b] font-black"
                                : adv.moleStatus === "suspect"
                                ? "text-[#92400e] font-black"
                                : adv.moleStatus === "clear"
                                ? "text-[#1e4a50] font-bold"
                                : "text-[#6e5844]"
                            }`}>
                              {moleLabel}{traitText}
                            </div>
                          </div>
                          <span className="px-2 py-1 rounded bg-[#8e2a2b] text-[#f5ecd7] text-[10px] font-black shrink-0">告発する</span>
                        </button>
                      );
                    })}
                  </div>
                  <button onClick={() => resolveAccusation("skip")} className="w-full min-h-[38px] rounded-xl bg-[#2e231c] text-[#f5ecd7] text-xs font-black shrink-0">告発しない（見送る）</button>
                </div>
              </div>
            )}

            {accusationResult && (
              <div className="absolute inset-0 z-50 bg-black/70 flex items-center justify-center p-3" onClick={() => { if (!pendingEnding) setAccusationResult(null); }}>
                <div className="w-full max-w-[360px] bg-[#2b2019] border-2 border-[#b88a3b] rounded-2xl p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                  <h3 className="font-serif font-black text-base text-[#f5ecd7] mb-1.5">{accusationResult.title}</h3>
                  <p className="text-xs text-[#e6d5b8] leading-relaxed mb-3">{accusationResult.body}</p>
                  <button onClick={() => { const pe = pendingEnding; setPendingEnding(null); setAccusationResult(null); if (pe) triggerEnding(pe.id, pe.cleared); }} className="w-full min-h-[38px] rounded-xl bg-[#8e2a2b] border border-[#b88a3b] text-[#f5ecd7] text-xs font-black">{pendingEnding ? "閉鎖結果へ進む" : "業務へ戻る"}</button>
                </div>
              </div>
            )}

            {closeConfirmWarnings && (
              <div className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-3" onClick={() => setCloseConfirmWarnings(null)}>
                <div className="w-full max-w-[390px] bg-[#2b2019] border-2 border-[#d4a64a] rounded-2xl p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                  <div className="text-[10px] font-black text-[#f59e0b] mb-0.5">締切前の確認</div>
                  <h3 className="font-serif font-black text-base text-[#f5ecd7] mb-2">このまま受付を締めますか？</h3>
                  <ul className="space-y-1.5 mb-3.5 text-[11px] leading-snug text-[#f5ecd7]/95">
                    {closeConfirmWarnings.map((w, wi) => (
                      <li key={wi} className="px-2.5 py-1.5 rounded-lg bg-[#181310] border border-[#8e2a2b]/65 text-[#fde68a] font-bold">
                        ⚠ {w}
                      </li>
                    ))}
                  </ul>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => { foley.paperFlip(); setCloseConfirmWarnings(null); }}
                      className="min-h-[40px] rounded-xl bg-[#1e4a50] hover:bg-[#255b62] border border-[#2dd4bf]/60 text-[#f5ecd7] font-black text-xs"
                    >
                      戻って見直す
                    </button>
                    <button
                      type="button"
                      onClick={executeCloseDesk}
                      className="min-h-[40px] rounded-xl bg-[#8e2a2b] hover:bg-[#a13233] border border-[#b88a3b] text-[#f5ecd7] font-serif font-black text-xs"
                    >
                      このまま締める
                    </button>
                  </div>
                </div>
              </div>
            )}

            {titleConfirmOpen && (
              <div className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-3" onClick={() => setTitleConfirmOpen(false)}>
                <div className="w-full max-w-[360px] bg-[#2b2019] border-2 border-[#b88a3b] rounded-2xl p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                  <h3 className="font-serif font-black text-base text-[#f5ecd7] mb-1.5">タイトルへ戻りますか？</h3>
                  <p className="text-xs text-[#e6d5b8] leading-relaxed mb-3.5">
                    現在の進行状況は自動保存されています。タイトル画面の「続きから再開」からいつでも戻れます。
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => { foley.paperFlip(); setTitleConfirmOpen(false); }}
                      className="min-h-[38px] rounded-xl bg-[#181310] border border-[#5a4637] text-[#cbb899] font-black text-xs"
                    >
                      キャンセル
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        foley.paperFlip();
                        clearCardEffects();
                        setTitleConfirmOpen(false);
                        setCloseConfirmWarnings(null);
                        setInspectMode(false);
                        setSupplyOpen(false);
                        setTonicOpen(false);
                        setInquiryOpen(false);
                        setRulesOpen(false);
                        setModal(null);
                        setSceneModal(null);
                        setScreen("TITLE");
                      }}
                      className="min-h-[38px] rounded-xl bg-[#8e2a2b] border border-[#b88a3b] text-[#f5ecd7] font-serif font-black text-xs"
                    >
                      タイトルへ戻る
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {screen === "REPORT" && (() => {
          const runningCardNet = reportRows.slice(0, revealedCount).reduce((sum, r) => sum + (r.net || 0), 0);
          const headerNet = reportSummaryReady ? reportAnimNet : runningCardNet;
          const prefersReducedMotion =
            typeof window !== "undefined" &&
            window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          return (
          <div
            className="report-screen desk-scroll flex-1 flex flex-col p-4 overflow-y-auto relative cursor-pointer min-h-0"
            onPointerDown={(e) => {
              reportPointerDownRef.current = { x: e.clientX, y: e.clientY };
            }}
            onClick={(e) => {
              const start = reportPointerDownRef.current;
              reportPointerDownRef.current = null;
              if (start) {
                const dx = Math.abs(e.clientX - start.x);
                const dy = Math.abs(e.clientY - start.y);
                if (dx > 10 || dy > 10) return;
              }
              if (typeof window !== "undefined" && window.getSelection && window.getSelection().toString()) {
                return;
              }
              if (!reportAnimDone) {
                skipReportAnim();
              } else {
                afterReport();
              }
            }}
          >
            <style>{`
              @keyframes repCardIn {
                0% { transform: translateY(14px) scale(0.95); opacity: 0; }
                70% { transform: translateY(-2px) scale(1.012); opacity: 1; }
                100% { transform: translateY(0) scale(1); opacity: 1; }
              }
              @keyframes repStampSlam {
                0% { transform: scale(2.35) rotate(-18deg); opacity: 0; }
                62% { transform: scale(0.9) rotate(4deg); opacity: 1; }
                82% { transform: scale(1.08) rotate(-2deg); opacity: 1; }
                100% { transform: scale(1) rotate(0deg); opacity: 1; }
              }
              @keyframes repFailShake {
                0%, 100% { transform: translateX(0); }
                18% { transform: translateX(-5px) rotate(-0.6deg); }
                38% { transform: translateX(5px) rotate(0.6deg); }
                58% { transform: translateX(-3px); }
                78% { transform: translateX(2px); }
              }
              @keyframes repShimmer {
                0% { transform: translateX(-130%) skewX(-20deg); opacity: 0; }
                20% { opacity: 0.7; }
                80% { opacity: 0.45; }
                100% { transform: translateX(240%) skewX(-20deg); opacity: 0; }
              }
              @keyframes repSpark {
                0% { transform: translate(0, 0) scale(1.1); opacity: 1; }
                100% { transform: translate(var(--sx), var(--sy)) scale(0); opacity: 0; }
              }
              @keyframes repPop {
                0% { transform: scale(0.72) translateY(6px); opacity: 0; }
                68% { transform: scale(1.07) translateY(-1px); opacity: 1; }
                100% { transform: scale(1) translateY(0); opacity: 1; }
              }
              @keyframes repTickerBump {
                0% { transform: scale(1.26); }
                100% { transform: scale(1); }
              }
            `}</style>

            <div className="flex items-center justify-between gap-2 border-b border-[#3f3126] pb-2 mb-2 shrink-0">
              <div className="min-w-0">
                <h2 className="font-serif font-black text-lg text-[#b88a3b] leading-tight">第{day}日・業務報告（収支控え）</h2>
                <div className="text-[9px] text-[#a69278] mt-0.5">
                  {!reportAnimDone ? "タップで演出スキップ" : "画面タップで次へ進む"}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {daySummary?.isPerfect && reportBonusCount > 0 && (
                  <span
                    className="px-2 py-0.5 rounded-md bg-gradient-to-r from-[#b88a3b] to-[#facc15] text-[#1d1815] text-[9.5px] font-black shadow-[0_0_12px_rgba(250,204,21,0.5)]"
                    style={{ animation: "repPop 0.3s ease-out forwards" }}
                  >
                    ★ 満点営業
                  </span>
                )}
                <div
                  key={`tick-${revealedCount}-${reportSummaryReady ? "f" : "r"}`}
                  className={`px-2 py-1 rounded-lg border text-right tabular-nums ${
                    headerNet > 0
                      ? "bg-[#133336] border-[#2dd4bf]/70 text-[#5eead4]"
                      : headerNet < 0
                      ? "bg-[#3c1518] border-[#f87171]/70 text-[#fca5a5]"
                      : "bg-[#211914] border-[#5a4637] text-[#cbb899]"
                  }`}
                  style={{ animation: "repTickerBump 0.24s ease-out" }}
                >
                  <div className="text-[7.5px] font-bold opacity-80 leading-none">{reportSummaryReady ? "本日最終" : "途中計"}</div>
                  <div className="text-xs font-black leading-tight">
                    {headerNet >= 0 ? `+${headerNet}G` : `${headerNet}G`}
                  </div>
                </div>
              </div>
            </div>

            <div className="report-layout flex flex-col flex-1">
            <div className="report-col-left desk-scroll">
            {eveningStory && (
              <div className="mb-2 p-2.5 rounded-xl bg-[#211914] border border-[#b88a3b]/40 flex items-center gap-2.5">
                {eveningStory.speaker === "セドリック" ? <CedricPortrait mood={eveningStory.mood} size="sm" /> : <AnimatedChloe mood={eveningStory.mood} size="sm" />}
                <div className="min-w-0 flex-1">
                  <span className="inline-block px-1.5 rounded bg-[#8e2a2b] text-[9px] font-black mb-0.5">{eveningStory.speaker}</span>
                  <p className="text-[11.5px] font-serif leading-snug text-[#f5ecd7]">{eveningStory.text}</p>
                </div>
              </div>
            )}

            <div className={`mb-2 p-2.5 rounded-xl border transition-all ${deltaEye > 0 ? "bg-[#8e2a2b]/25 border-[#8e2a2b] shadow-[0_0_12px_rgba(142,42,43,0.35)]" : deltaEye < 0 ? "bg-[#1e4a50]/40 border-[#14b8a6] shadow-[0_0_12px_rgba(20,184,166,0.28)]" : "bg-[#2b2019] border-[#3f3126]"}`}>
              <div className="flex items-center justify-between text-xs font-black mb-0.5">
                <span>本部の目の変動</span>
                <span
                  className={deltaEye > 0 ? "text-[#f87171]" : deltaEye < 0 ? "text-[#2dd4bf]" : "text-[#b88a3b]"}
                  style={deltaEye !== 0 ? { animation: "repPop 0.35s ease-out" } : undefined}
                >
                  {deltaEye > 0 ? "▲ 目をつけられる " : deltaEye < 0 ? "▼ 監視が緩む " : ""}{eyeBefore} → {eye}
                </span>
              </div>
              {eyeLog.length === 0 ? <p className="text-[10px] text-[#cbb899]">本日の監視に変化はありません。</p> : eyeLog.map((e, i) => (
                <div key={i} className="flex justify-between text-[10px]"><span>・{e.label}</span><span className="font-black">{e.delta > 0 ? `+${e.delta}` : e.delta}</span></div>
              ))}
              {eye >= 5 && (
                <div className="mt-1.5 pt-1 border-t border-[#8e2a2b]/50 text-[10px] font-black text-[#fca5a5]">
                  ⚠ 監視最大（査察介入）：翌朝の対応に追われ AP が 2 に減少します
                </div>
              )}
              {eye === 4 && (
                <div className="mt-1.5 pt-1 border-t border-[#8e2a2b]/40 text-[10px] font-bold text-[#fdba74]">
                  ⚠ 厳戒態勢：不審案件の難度がさらに+1（計+2）・未検分不審は信用印-1（平穏営業で監視を緩められます）
                </div>
              )}
            </div>

            {revealedCount >= reportRows.length && reportBonusCount > 0 && (
              <div className="mb-2 space-y-1">
                {dayBonuses.slice(0, reportBonusCount).map((b, i) => {
                  const isPenBonus = b.includes("信用印 -1");
                  return (
                    <div
                      key={i}
                      className={`relative overflow-hidden px-2.5 py-1.5 rounded-xl text-center font-serif font-black text-xs border shadow-md ${
                        isPenBonus
                          ? "bg-[#5c1618] text-[#fde68a] border-[#f87171]"
                          : "bg-gradient-to-r from-[#a67628] via-[#d4a64a] to-[#b88a3b] text-[#1d1815] border-[#fff7dc] shadow-[0_0_16px_rgba(250,204,21,0.42)]"
                      }`}
                      style={{ animation: "repPop 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards" }}
                    >
                      {!isPenBonus && !prefersReducedMotion && (
                        <span
                          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent opacity-0"
                          style={{ animation: "repShimmer 0.9s ease-out forwards" }}
                        />
                      )}
                      <span className="relative z-10">{isPenBonus ? `⚠ ${b}` : `★ ${b} ★`}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {reportSummaryReady && daySummary && (
              <div
                className={`mb-2 p-2.5 rounded-xl border-2 text-[10.5px] font-bold space-y-1 relative overflow-hidden transition-shadow ${
                  daySummary.shortfall > 0
                    ? "bg-[#8e2a2b]/25 border-[#f87171] shadow-[0_0_16px_rgba(248,113,113,0.35)]"
                    : reportAnimDone && daySummary.dayNet >= 60
                    ? "bg-[#1a1511] border-[#d4a64a] shadow-[0_0_18px_rgba(212,166,74,0.32)]"
                    : "bg-[#211914] border-[#5a4637]"
                }`}
                style={{ animation: daySummary.shortfall > 0 ? "repFailShake 0.34s ease-out" : "repPop 0.28s ease-out" }}
              >
                {reportAnimDone && !prefersReducedMotion && daySummary.dayNet >= 60 && daySummary.shortfall === 0 && (
                  <span
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#fde047]/25 to-transparent opacity-0"
                    style={{ animation: "repShimmer 1.0s ease-out forwards" }}
                  />
                )}
                {daySummary.upkeep > 0 && (
                  <div className="flex items-center justify-between text-[#e6c786]">
                    <span>本部納付金（第{day}日・窓口運営費）</span>
                    <span className="font-black tabular-nums">-{daySummary.upkeep}G</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-1 border-t border-[#3f3126] text-xs font-black">
                  <span className="text-[#cbb899] tabular-nums">
                    締切精算（残高{" "}
                    <span className="text-[#a69278] text-[10px]">{daySummary.startGold ?? daySummary.endGold}G → </span>
                    <span className={daySummary.shortfall > 0 ? "text-[#fca5a5]" : "text-[#fde68a]"}>{reportAnimGold}G</span>
                    ）
                  </span>
                  <span
                    className={`text-sm font-serif tabular-nums ${reportAnimNet < 0 ? "text-[#f87171]" : reportAnimNet >= 60 ? "text-[#fde047] drop-shadow-[0_0_6px_rgba(250,204,21,0.65)]" : "text-[#5eead4]"}`}
                    style={reportAnimDone ? { animation: "repTickerBump 0.28s ease-out" } : undefined}
                  >
                    {reportAnimNet >= 0 ? `+${reportAnimNet}G` : `${reportAnimNet}G`}
                  </span>
                </div>
                {daySummary.shortfall > 0 && (
                  <div className="pt-1 border-t border-[#8e2a2b]/50 text-[10px] font-black text-[#fca5a5]">
                    ⚠ 納付未達（資金不足 -{daySummary.shortfall}G）：信用印 -1（残高は0Gで翌朝へ再出発）
                  </div>
                )}
              </div>
            )}

            </div>
            <div className="report-col-right desk-scroll space-y-2 mb-3">
              {reportRows.slice(0, revealedCount).map((r) => {
                const isFail = r.stamp.includes("失敗") || r.stamp === "契約違反";
                const isWasted = r.stamp === "骨折り損";
                const isBigWin = r.stamp === "大成功" || r.stamp === "隠れ報奨";
                const isTacticalWin = r.stamp === "陽動却下" || r.stamp === "陽動回避" || r.stamp === "査察通報";
                const hasCelebrate = isBigWin || Boolean(r.promotions?.length) || Boolean(r.rareNewlyCleared);
                return (
                <div
                  key={r.q.id}
                  className={`paper-grain text-[#2e231c] rounded-xl p-2.5 border relative overflow-hidden ${
                    isFail
                      ? "border-[#8e2a2b] ring-1 ring-[#8e2a2b]/45"
                      : isWasted
                      ? "border-[#9a6b32]"
                      : hasCelebrate
                      ? "border-[#b88a3b] ring-1 ring-[#facc15]/55 shadow-[0_0_16px_rgba(212,166,74,0.3)]"
                      : isTacticalWin
                      ? "border-[#1e4a50]/75 shadow-sm"
                      : "border-[#c8b89b]"
                  }`}
                  style={{
                    animation: isFail
                      ? "repCardIn 0.22s ease-out, repFailShake 0.34s ease-out 0.08s"
                      : "repCardIn 0.26s cubic-bezier(0.22, 1, 0.36, 1) forwards",
                  }}
                >
                  {hasCelebrate && !prefersReducedMotion && (
                    <span
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#fff8dc]/75 to-transparent z-10 opacity-0"
                      style={{ animation: "repShimmer 0.85s ease-out 0.1s forwards" }}
                    />
                  )}
                  <div className="flex items-center justify-between mb-0.5 relative z-10">
                    <span className="text-[10px] font-bold text-[#6e5844]">{r.advs.length ? r.advs.map((a) => `${a.name}(${a.rank})`).join("・") : r.stamp === "査察通報" ? "査察局へ引渡" : "見送り"}</span>
                    <div className="relative flex items-center gap-1 shrink-0">
                      {r.isUpset && (
                        <span
                          className="px-1.5 py-0.5 rounded bg-gradient-to-r from-[#b88a3b] to-[#facc15] text-[#1d1815] text-[8.5px] font-black shadow-sm"
                          style={{ animation: "repPop 0.32s ease-out 0.12s both" }}
                        >
                          ★ 信頼上振れ
                        </span>
                      )}
                      {(isBigWin || isTacticalWin) && !prefersReducedMotion && (
                        <span className="pointer-events-none absolute right-5 top-2.5 z-0 overflow-visible">
                          {Array.from({ length: 8 }).map((_, si) => {
                            const ang = (Math.PI * 2 * si) / 8;
                            const dist = 20 + (si % 2) * 10;
                            const col = isBigWin ? (si % 2 === 0 ? "#facc15" : "#d97706") : "#2dd4bf";
                            return (
                              <span
                                key={si}
                                className="absolute w-1.5 h-1.5 rounded-full opacity-0"
                                style={{
                                  backgroundColor: col,
                                  "--sx": `${Math.cos(ang) * dist}px`,
                                  "--sy": `${Math.sin(ang) * dist}px`,
                                  animation: "repSpark 0.52s ease-out 0.08s forwards",
                                }}
                              />
                            );
                          })}
                        </span>
                      )}
                      <span
                        className={`relative z-10 px-2 py-0.5 rounded text-[10px] font-black shadow-sm ${
                          isFail
                            ? "bg-[#8e2a2b] text-[#f5ecd7]"
                            : r.stamp === "査察通報"
                            ? "bg-[#1e4a50] border border-[#2dd4bf]/70 text-[#5eead4]"
                            : r.stamp === "隠れ報奨"
                            ? "bg-gradient-to-r from-[#1e4a50] to-[#256d49] border border-[#facc15] text-[#fde68a]"
                            : r.stamp === "大成功"
                            ? "bg-gradient-to-r from-[#1e4a50] via-[#256d49] to-[#b88a3b] text-[#fffbeb] border border-[#facc15]/80"
                            : r.stamp === "陽動却下" || r.stamp === "陽動回避"
                            ? "bg-[#b88a3b] text-[#1d1815]"
                            : r.stamp === "骨折り損"
                            ? "bg-[#78532a] border border-[#b88a3b]/70 text-[#fde68a]"
                            : r.stamp === "見送り"
                            ? "bg-[#6e5844] text-[#f5ecd7]"
                            : "bg-[#1e4a50] text-[#f5ecd7]"
                        }`}
                        style={{ animation: "repStampSlam 0.3s cubic-bezier(0.22, 1, 0.36, 1) forwards" }}
                      >
                        {r.stamp}
                      </span>
                    </div>
                  </div>
                  <div className="font-serif font-black text-xs mb-0.5 flex items-center justify-between gap-1.5 relative z-10">
                    <span className="truncate">{r.q.title}</span>
                    {r.rareNewlyCleared && (
                      <span
                        className="px-1.5 py-0.5 rounded bg-gradient-to-r from-[#b88a3b] to-[#facc15] text-[#1d1815] text-[8.5px] font-black shrink-0 shadow-sm"
                        style={{ animation: "repPop 0.32s ease-out 0.14s both" }}
                      >
                        ★ 図鑑新規登録
                      </span>
                    )}
                  </div>
                  <p className="text-[10.5px] leading-snug text-[#4a372a] relative z-10">{r.note}</p>
                  {((r.promotions && r.promotions.length > 0) || (r.newlyRevealedTraits && r.newlyRevealedTraits.length > 0)) && (
                    <div className="mt-1.5 flex flex-wrap gap-1 relative z-10">
                      {(r.promotions || []).map((p, pi) => (
                        <span
                          key={`promo-${pi}`}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[9.5px] font-black ${
                            p.isLegend
                              ? "bg-gradient-to-r from-[#7c1d20] via-[#a65c1b] to-[#b88a3b] border-[#fef08a] text-[#fffbeb] shadow-[0_0_14px_rgba(250,204,21,0.65)]"
                              : "bg-gradient-to-r from-[#2e231c] to-[#4a3525] border-[#facc15] text-[#fde68a] shadow-[0_0_10px_rgba(250,204,21,0.38)]"
                          }`}
                          style={{ animation: `repPop 0.32s cubic-bezier(0.22, 1, 0.36, 1) ${0.15 + pi * 0.08}s both` }}
                        >
                          <span>{p.isLegend ? `★ 規格外昇格！ ${p.name}` : `★ 昇格！ ${p.name}`}</span>
                          <span className={`px-1 rounded text-[8.5px] ${(RANK_STYLES[p.fromRank] || RANK_STYLES.E).paper}`}>{p.fromRank}</span>
                          <span>→</span>
                          <span className={`px-1 rounded text-[8.5px] ${(RANK_STYLES[p.toRank] || RANK_STYLES.E).paper}`}>{p.toRank}</span>
                          <span className="text-[8px] text-[#fde68a] opacity-90">(+4G)</span>
                        </span>
                      ))}
                      {(r.newlyRevealedTraits || []).map((nt, ti) => (
                        <span
                          key={`trait-${ti}`}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#1e4a50]/15 border border-[#1e4a50]/45 text-[#1e4a50] text-[9px] font-black"
                          style={{ animation: `repPop 0.3s ease-out ${0.18 + ti * 0.08}s both` }}
                        >
                          <span>信頼到達：{nt.name}の特性【{nt.label}】が判明</span>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-1.5 pt-1 border-t border-[#d4c4a6] text-[10px] space-y-0.5 font-bold relative z-10">
                    <div className="flex justify-between"><span>{r.payLine}</span>{r.feeLine && <span className="text-[#6e5844]">{r.feeLine}</span>}</div>
                    <div
                      className={`text-right font-black text-xs tabular-nums ${
                        r.net < 0 ? "text-[#8e2a2b]" : r.net >= 60 ? "text-[#0f5132]" : "text-[#1e4a50]"
                      }`}
                      style={r.net !== 0 ? { animation: "repTickerBump 0.28s ease-out 0.1s both" } : undefined}
                    >
                      窓口収支{" "}
                      <span className={r.net >= 60 ? "px-1.5 py-0.5 rounded bg-[#256d49]/15 border border-[#256d49]/40" : ""}>
                        {r.net >= 0 ? `+${r.net}G` : `${r.net}G`}
                      </span>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); afterReport(); }}
              className={`report-next-btn mt-auto w-full min-h-[44px] rounded-xl bg-[#8e2a2b] border-2 border-[#b88a3b] font-serif font-black text-sm transition ${
                reportAnimDone ? "shadow-[0_0_14px_rgba(184,138,59,0.45)] active:scale-98" : "opacity-80"
              }`}
            >
              {isTut ? "研修を終えてタイトルへ" : credit <= 0 ? "結果を見る" : day >= maxDays ? "総合査定へ進む" : "次の日へ進む"}
            </button>
          </div>
          );
        })()}

        {screen === "RELIC_PICK" && (
          <div className="desk-scroll flex-1 flex flex-col justify-center p-3 overflow-y-auto">
            <div className="relic-pick-card paper-grain text-[#2e231c] border-2 border-[#b88a3b] rounded-2xl p-3.5 shadow-2xl my-auto">
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-[10px] font-black text-[#8e2a2b]">常設備品の支給（{relics.length + 1}/2回目）</span>
                <span className="text-[9.5px] font-bold text-[#6e5844]">{relicOptions.length}択から1つ</span>
              </div>
              <h2 className="font-serif font-black text-base mb-2.5">机に置く備品を1つ選ぶ</h2>
              <div className="relic-grid space-y-1.5">
                {relicOptions.map((r) => (
                  <button key={r.id} onClick={() => { foley.coinClink(); const nextRelicsCount = relics.length + 1; setRelics((p) => [...p, r.id]); beginDay(day + 1, modeId, diffRank, eye, roster, save.totalClears, { recordsCount: records.length, credit, maxCredit, gold, relicsCount: nextRelicsCount }); }} className="w-full px-3 py-2 rounded-xl bg-[#efe3c6] hover:bg-[#e5d5b3] border border-[#c8b89b] text-left active:scale-95 transition">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif font-black text-[13px] text-[#8e2a2b]">{r.name}</span>
                      {r.cat && <span className="px-1.5 py-0.5 rounded bg-[#2e231c] text-[#f5ecd7] text-[8.5px] font-black shrink-0">{r.cat}</span>}
                    </div>
                    <p className="text-[10.5px] mt-0.5 leading-snug text-[#3d2d22]">{r.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {screen === "RESULT" && (
          <ResultScreen
            result={finalResult}
            AnimatedChloe={AnimatedChloe}
            CedricPortrait={CedricPortrait}
            Icon={Icon}
            RANK_STYLES={RANK_STYLES}
            ENDING_CATS={ENDING_CATS}
            foley={foley}
            onSelectEnding={(endId) => triggerEnding(endId, Boolean(finalResult?.cleared))}
          />
        )}

        {screen === "ENDING" && (
          <EndingScreen
            ending={activeEnding}
            AnimatedChloe={AnimatedChloe}
            onGoTitle={() => setScreen("TITLE")}
            onGoCodex={() => setScreen("CODEX")}
          />
        )}

        {screen === "CODEX" && (
          <CodexScreen
            Icon={Icon}
            endings={ENDINGS}
            endingCats={ENDING_CATS}
            unlockedEndings={save.unlockedEndings}
            codexCat={codexCat}
            onChangeCat={setCodexCat}
            onBack={() => setScreen("TITLE")}
            onReadEnding={(e) => { setActiveEnding(e); setScreen("ENDING"); }}
            rareDocs={RARE_DOCS}
            rareTierMeta={RARE_TIER_META}
            dangerTags={DANGER_TAGS}
            rareCodex={rareCodex}
            titles={CAMPAIGN_TITLES}
            unlockedTitles={recordsSave.unlockedTitles}
            recordsSave={recordsSave}
          />
        )}

        {sceneModal && (
          <SceneCard
            sceneKey={sceneModal.sceneKey}
            chapter={sceneModal.chapter}
            lines={sceneModal.lines}
            speaker={sceneModal.speaker}
            text={sceneModal.text}
            onClose={() => {
              setSceneModal(null);
              if (accusationPendingRef.current) {
                accusationPendingRef.current = false;
                setAccusationOpen(true);
              } else if (quests[selIdx]?.isFinal) {
                sayFinalQuestReaction(quests[selIdx], quests);
              }
            }}
          />
        )}

        {modal && (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3" onClick={() => setModal(null)}>
            <div className="desk-scroll w-full max-w-[430px] max-h-[86dvh] bg-[#2b2019] border-2 border-[#b88a3b] rounded-2xl p-4 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between border-b border-[#3f3126] pb-2 mb-3">
                <h3 className="font-serif font-black text-[#b88a3b] text-sm">
                  {modal === "eye" ? `本部の目（${eye}/5）` : modal === "relics" ? "常設備品" : `証拠メモ (${records.length})`}
                </h3>
                <button onClick={() => setModal(null)} className="w-7 h-7 rounded bg-[#181310] flex items-center justify-center"><Icon name="x" className="w-4 h-4" /></button>
              </div>
              {modal === "eye" && (
                <div className="space-y-2 text-xs">
                  <p className="text-[#f5ecd7]/90">本部の目が上がるほど不審突破の危険手当が増えますが、目2から査察の締め付けが始まります。</p>
                  <div className="space-y-1 text-[10.5px]">
                    {[
                      { lv: "0〜1", active: eye <= 1, title: "平穏", desc: "危険手当なし・監視ペナルティなし" },
                      { lv: "2", active: eye === 2, title: "監視", desc: "危険手当+15G ／ 未検分不審-15G・失敗賠償+5G" },
                      { lv: "3", active: eye === 3, title: "査察の注視", desc: "危険手当+15G ／ 未検分不審-25G・失敗賠償+10G" },
                      { lv: "4", active: eye === 4, title: "厳戒態勢", desc: "危険手当+30G ／ 不審難度さらに+1（計+2）・未検分不審-30G＆信用-1・賠償+15G" },
                      { lv: "5", active: eye >= 5, title: "査察介入（最大）", desc: "目4の効果すべて＋翌朝の調査 AP が 3 → 2 に減少" },
                    ].map((row) => (
                      <div
                        key={row.lv}
                        className={`p-2 rounded-lg border ${
                          row.active
                            ? "bg-[#8e2a2b]/30 border-[#d4a64a] text-[#f5ecd7]"
                            : "bg-[#181310] border-[#3f3126] text-[#cbb899]"
                        }`}
                      >
                        <div className="flex items-center justify-between font-black">
                          <span>目 {row.lv}：{row.title}</span>
                          {row.active && <span className="px-1.5 py-0.2 rounded bg-[#d4a64a] text-[#1d1815] text-[9px]">現在</span>}
                        </div>
                        <div className="text-[10px] mt-0.5 leading-snug opacity-90">{row.desc}</div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-1 border-t border-[#3f3126] space-y-0.5 text-[10.5px]">
                    <p className="text-[#f87171]">▲ 上がる：不審案件の通過、陽動に主力を送る、内通工作</p>
                    <p className="text-[#2dd4bf]">▼ 下がる：見抜いた不審・陽動票を査察へ通報（1日1件・目-1＆+{reportRewardAmt}G・証拠なし）</p>
                    <p className="text-[#2dd4bf]">▼ 下がる：不審案件を1件も通さず失敗ゼロで営業する（平穏営業{hasAuditMirror ? "：写し効果で-2" : ""}）</p>
                    {hasInkwell && (
                      <p className="text-[#f2d086] font-bold">※ 上質なインク壺適用中：見抜いた不審・陽動の却下／通報／回避／不審突破に +15G 上乗せ</p>
                    )}
                    {hasAuditMirror && (
                      <p className="text-[#f2d086] font-bold">※ 査察控えの写し適用中：目3以上の罰金/賠償-10G・通報+15G・厳戒の追加難度+1を無効化</p>
                    )}
                  </div>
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
                    const r = ACTIVE_RELICS.find((x) => x.id === rid);
                    return r ? (
                      <div key={rid} className="p-2.5 rounded-xl bg-[#181310] border border-[#b88a3b]/50">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-black text-[#f2d086]">{r.name}</span>
                          {r.cat && <span className="px-1.5 py-0.5 rounded bg-[#2b2019] border border-[#5a4637] text-[#cbb899] text-[9px] font-bold">{r.cat}</span>}
                        </div>
                        <p className="text-[#cbb899] mt-0.5 leading-snug">{r.desc}</p>
                      </div>
                    ) : null;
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
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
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
