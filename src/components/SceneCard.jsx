import React, { useEffect, useState } from "react";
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

  useEffect(() => {
    setLineIdx(0);
    setFailed(false);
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

  const handleAdvance = () => {
    if (hasNext) {
      setLineIdx((i) => i + 1);
    } else {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0d0907]/92 flex flex-col items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        className="scene-reveal w-full max-w-[440px] h-[min(90dvh,640px)] max-h-[92dvh] flex flex-col rounded-2xl overflow-hidden border-2 border-[#c99b49] bg-[#1a130f] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-3 py-2 bg-[#140e0b] border-b border-[#4a372a] flex items-center justify-between gap-2 shrink-0">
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
              onClick={onClose}
              className="px-2.5 py-0.5 rounded bg-[#2b2019] border border-[#5c4838] text-[10px] font-bold text-[#cbb899] hover:text-[#f5ecd7]"
            >
              スキップ
            </button>
          </div>
        </div>

        <div className="relative flex-1 min-h-0 bg-[#100c0a] flex items-center justify-center overflow-hidden">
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
          ) : (
            <img
              src={src}
              alt={chapter || "カットシーン"}
              className="scene-reveal w-full h-full object-contain pixel-art select-none"
              draggable={false}
            />
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#140e0b] to-transparent" />
        </div>

        <div className="p-3.5 bg-[#1a130f] border-t border-[#4a372a] shrink-0 space-y-2.5">
          {currentLine && (
            <div className="text-left h-[128px] overflow-y-auto pr-0.5">
              <span className="inline-block px-1.5 py-0.5 rounded bg-[#8e2a2b] text-[#f5ecd7] text-[9px] font-black mb-1">
                {currentLine.speaker || "クロエ"}
              </span>
              <p className="text-[12.5px] font-serif leading-[1.65] text-[#f5ecd7]">
                {currentLine.text}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={handleAdvance}
            className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#a33234] to-[#7c2122] border border-[#d4a64a] text-[#fbf3e2] font-serif font-black text-sm tracking-wider active:scale-[0.98] transition"
          >
            {hasNext ? "次へ" : buttonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
