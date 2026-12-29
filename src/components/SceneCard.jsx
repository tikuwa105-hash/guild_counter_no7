import React from "react";
import { SCENE_IMAGES } from "../data/story";

export default function SceneCard({
  sceneKey,
  chapter,
  speaker,
  text,
  buttonLabel = "業務へ進む",
  onClose,
}) {
  const src = sceneKey ? SCENE_IMAGES[sceneKey] : null;
  if (!src) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0d0907]/90 flex flex-col items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        className="scene-reveal w-full max-w-[440px] max-h-[92dvh] flex flex-col rounded-2xl overflow-hidden border-2 border-[#c99b49] bg-[#1a130f] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-3 py-2 bg-[#140e0b] border-b border-[#4a372a] flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] font-serif font-black tracking-wider text-[#e6c27a] truncate">
            {chapter || "第七窓口・記録"}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-0.5 rounded bg-[#2b2019] border border-[#5c4838] text-[10px] font-bold text-[#cbb899] hover:text-[#f5ecd7] shrink-0"
          >
            スキップ
          </button>
        </div>

        <div className="relative flex-1 min-h-0 bg-[#100c0a] flex items-center justify-center overflow-hidden">
          <img
            src={src}
            alt={chapter || "カットシーン"}
            className="w-full h-full object-contain pixel-art select-none"
            draggable={false}
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#140e0b] to-transparent" />
        </div>

        <div className="p-3.5 bg-[#1a130f] border-t border-[#4a372a] shrink-0 space-y-2.5">
          {text && (
            <div className="text-left">
              {speaker && (
                <span className="inline-block px-1.5 py-0.5 rounded bg-[#8e2a2b] text-[#f5ecd7] text-[9px] font-black mb-1">
                  {speaker}
                </span>
              )}
              <p className="text-[12.5px] font-serif leading-[1.6] text-[#f5ecd7]">
                {text}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[42px] rounded-xl bg-gradient-to-b from-[#a33234] to-[#7c2122] border border-[#d4a64a] text-[#fbf3e2] font-serif font-black text-sm tracking-wider active:scale-[0.98] transition"
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
