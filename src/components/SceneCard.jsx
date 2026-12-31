import React, { useEffect, useRef, useState } from "react";
import { SCENE_IMAGES } from "../data/story";
import { isImageLoaded, preloadImage } from "../utils/imageLoader";

export default function SceneCard({
  sceneKey,
  chapter,
  lines = [],
  speaker,
  text,
  buttonLabel = "業務へ進む",
  onClose,
}) {
  const src = sceneKey ? SCENE_IMAGES[sceneKey] : null;
  const normalizedLines =
    Array.isArray(lines) && lines.length > 0
      ? lines
      : text
        ? [{ speaker: speaker || "クロエ", mood: "normal", text }]
        : [];

  const [lineIdx, setLineIdx] = useState(0);
  const [ready, setReady] = useState(() => (src ? isImageLoaded(src) : true));
  const [failed, setFailed] = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);
  const pointerDownRef = useRef(null);

  useEffect(() => {
    setLineIdx(0);
    setFailed(false);
    setIsLandscape(false);
    if (!src) {
      setReady(true);
      return;
    }
    if (isImageLoaded(src)) {
      setReady(true);
      return;
    }
    setReady(false);
    let cancelled = false;
    preloadImage(src).then((ok) => {
      if (cancelled) return;
      if (!ok) setFailed(true);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  if (!src) return null;

  const currentLine = normalizedLines[lineIdx] || normalizedLines[0] || null;
  const hasNext = lineIdx < normalizedLines.length - 1;
  const speakerName = currentLine?.speaker || "クロエ";

  const handleAdvance = () => {
    if (hasNext) {
      setLineIdx((i) => i + 1);
    } else {
      onClose();
    }
  };

  const handlePointerDown = (e) => {
    pointerDownRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleTapAdvance = (e) => {
    const start = pointerDownRef.current;
    pointerDownRef.current = null;
    if (start) {
      const dx = Math.abs(e.clientX - start.x);
      const dy = Math.abs(e.clientY - start.y);
      if (dx > 10 || dy > 10) return;
    }
    if (typeof window !== "undefined" && window.getSelection && window.getSelection().toString()) {
      return;
    }
    handleAdvance();
  };

  const handleImageLoad = (e) => {
    const img = e.currentTarget;
    if (img.naturalWidth && img.naturalHeight) {
      setIsLandscape(img.naturalWidth > img.naturalHeight * 1.05);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0d0907]/92 flex flex-col items-center justify-center p-3 cursor-pointer"
      onPointerDown={handlePointerDown}
      onClick={handleTapAdvance}
    >
      <div
        className="scene-reveal relative w-full max-w-[min(420px,calc(92dvh*0.62))] h-[min(92dvh,700px)] flex flex-col justify-between rounded-2xl overflow-hidden border-2 border-[#c99b49] bg-[#140e0b] shadow-2xl cursor-pointer"
      >
        {/* Full-bleed illustration background layer (zero black sidebars) */}
        <div className="absolute inset-0 z-0 bg-[#100c0a] flex items-center justify-center overflow-hidden">
          {!ready ? (
            <div className="flex flex-col items-center gap-2 text-[#cbb899]">
              <div className="w-7 h-7 rounded-full border-2 border-[#c99b49]/30 border-t-[#e6c27a] animate-spin" />
              <span className="text-[11px] font-serif tracking-wider">記録を読み込み中...</span>
            </div>
          ) : failed ? (
            <img
              src="/images/chloe_normal.webp"
              alt={chapter || "クロエ"}
              className="w-full h-full object-cover object-top pixel-art select-none"
              draggable={false}
            />
          ) : isLandscape ? (
            <>
              <img
                src={src}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-55 select-none"
                draggable={false}
              />
              <img
                src={src}
                alt={chapter || "カットシーン"}
                onLoad={handleImageLoad}
                className="scene-reveal relative z-10 w-full h-full object-contain pb-[172px] pt-[38px] pixel-art select-none"
                draggable={false}
              />
            </>
          ) : (
            <img
              src={src}
              alt={chapter || "カットシーン"}
              onLoad={handleImageLoad}
              className="scene-reveal w-full h-full object-cover object-[50%_20%] pixel-art select-none"
              draggable={false}
            />
          )}
          {/* Top & bottom subtle vignette so header and text stay crisp */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0d0907]/75 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-[#0f0a08] via-[#120c09]/80 to-transparent" />
        </div>

        {/* Top header bar */}
        <div className="relative z-10 px-3 py-2 bg-[#140e0b]/82 backdrop-blur-[2px] border-b border-[#c99b49]/35 flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] font-serif font-black tracking-wider text-[#e6c27a] truncate">
            {chapter || "第七窓口・記録"}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            {normalizedLines.length > 1 && (
              <span className="text-[10px] font-mono text-[#cbb899]">
                {lineIdx + 1}/{normalizedLines.length}
              </span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="px-2.5 py-0.5 rounded bg-[#2b2019]/90 border border-[#5c4838] text-[10px] font-bold text-[#cbb899] hover:text-[#f5ecd7]"
            >
              スキップ
            </button>
          </div>
        </div>

        {/* Bottom fixed-height dialogue & advance button overlaid on the scene */}
        <div className="relative z-10 px-3 pb-3 pt-2 shrink-0 space-y-2">
          {currentLine && (
            <div className="text-left h-[106px] overflow-y-auto rounded-xl bg-[#16100d]/82 backdrop-blur-[3px] border border-[#c99b49]/40 px-3 py-2 shadow-lg">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className={`inline-block px-1.5 py-0.5 rounded text-[#f5ecd7] text-[9px] font-black ${
                    speakerName === "セドリック" ? "bg-[#1e4a50]" : "bg-[#8e2a2b]"
                  }`}
                >
                  {speakerName}
                </span>
                <span className="text-[9px] font-bold text-[#cbb899]/80">
                  {hasNext ? "画面タップで次へ ▾" : "画面タップで進む ▾"}
                </span>
              </div>
              <p className="text-[12.5px] font-serif leading-[1.6] text-[#f5ecd7] drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]">
                {currentLine.text}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleAdvance();
            }}
            className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#a33234] to-[#7c2122] border border-[#d4a64a] text-[#fbf3e2] font-serif font-black text-sm tracking-wider shadow-lg active:scale-[0.98] transition"
          >
            {hasNext ? "次へ" : buttonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
