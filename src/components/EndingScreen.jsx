import React from "react";
import { SCENE_IMAGES } from "../data/story";

export default function EndingScreen({
  ending,
  AnimatedChloe,
  onGoTitle,
  onGoCodex,
}) {
  if (!ending) return null;

  const sceneSrc = ending.sceneKey ? SCENE_IMAGES[ending.sceneKey] : null;

  return (
    <div className="flex-1 flex flex-col justify-between p-4 text-center overflow-y-auto">
      <div className="pt-2 shrink-0">
        <span className="px-3 py-0.5 rounded-full bg-[#8e2a2b] text-[10px] font-bold">
          結末 {ending.id}
        </span>
        <h2 className="font-serif font-black text-2xl mt-2 text-[#f5ecd7]">
          {ending.title}
        </h2>
      </div>

      <div className="flex justify-center my-3 shrink-0">
        {sceneSrc ? (
          <div className="scene-reveal w-full max-w-[300px] aspect-[3/4] rounded-2xl overflow-hidden border-2 border-[#c99b49] bg-[#140e0b] shadow-2xl">
            <img
              src={sceneSrc}
              alt={ending.title}
              className="w-full h-full object-cover object-top pixel-art select-none"
              draggable={false}
            />
          </div>
        ) : (
          <AnimatedChloe
            mood={ending.cat === "CLOSE" ? "warn" : "soft"}
            size="lg"
          />
        )}
      </div>

      <div className="paper-grain text-[#2e231c] rounded-2xl p-4 border-2 border-[#b88a3b] shadow-2xl text-left shrink-0">
        <p className="text-[13px] font-serif leading-relaxed mb-4">
          {ending.epilogue}
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onGoTitle}
            className="min-h-[42px] rounded-xl bg-[#8e2a2b] text-[#f5ecd7] font-bold text-xs"
          >
            タイトルへ
          </button>
          <button
            type="button"
            onClick={onGoCodex}
            className="min-h-[42px] rounded-xl bg-[#2e231c] text-[#b88a3b] font-bold text-xs"
          >
            結末図鑑
          </button>
        </div>
      </div>
    </div>
  );
}
