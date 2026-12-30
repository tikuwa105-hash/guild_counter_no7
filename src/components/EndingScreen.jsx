import React from "react";
import { ENDING_CATS, SCENE_IMAGES } from "../data/story";

const CEDRIC_IMAGES = {
  normal: "/images/cedric_normal.webp",
  soft: "/images/cedric_soft.webp",
  warn: "/images/cedric_warn.webp",
  think: "/images/cedric_think.webp",
};

const CHLOE_IMAGES = {
  normal: "/images/chloe_normal.webp",
  soft: "/images/chloe_normal.webp",
  smug: "/images/chloe_smug.webp",
  warn: "/images/chloe_warn.webp",
  think: "/images/chloe_think.webp",
  shock: "/images/chloe_shock.webp",
};

function DialoguePortrait({ speaker, mood = "normal" }) {
  const isCedric = speaker === "セドリック";
  const src = isCedric
    ? CEDRIC_IMAGES[mood] || CEDRIC_IMAGES.normal
    : CHLOE_IMAGES[mood] || CHLOE_IMAGES.normal;

  return (
    <div
      className={`w-12 h-12 rounded-xl overflow-hidden border-2 shrink-0 bg-[#140e0b] shadow ${
        isCedric ? "border-[#2dd4bf]" : "border-[#b88a3b]"
      }`}
    >
      <img
        src={src}
        alt={speaker}
        className="w-full h-full object-cover object-top pixel-art select-none"
        draggable={false}
      />
    </div>
  );
}

export default function EndingScreen({
  ending,
  AnimatedChloe,
  onGoTitle,
  onGoCodex,
}) {
  if (!ending) return null;

  const sceneSrc = ending.sceneKey ? SCENE_IMAGES[ending.sceneKey] : null;
  const catLabel =
    ENDING_CATS.find((c) => c.id === ending.cat)?.label || ending.cat;
  const paragraphs =
    Array.isArray(ending.afterword) && ending.afterword.length > 0
      ? ending.afterword
      : ending.epilogue
      ? [ending.epilogue]
      : [];
  const dialogue = Array.isArray(ending.dialogue) ? ending.dialogue : [];
  const isBad = ending.cat === "CLOSE";

  return (
    <div className="flex-1 flex flex-col p-4 overflow-y-auto">
      {/* ヘッダー */}
      <div className="pt-1 text-center shrink-0">
        <div className="inline-flex items-center gap-1.5">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
              isBad
                ? "bg-[#5c2324] text-[#fca5a5] border border-[#8e2a2b]"
                : "bg-[#8e2a2b] text-[#f5ecd7] border border-[#d4a64a]/60"
            }`}
          >
            結末 {ending.id}
          </span>
          {catLabel && (
            <span className="px-2 py-0.5 rounded-full bg-[#2b2019] border border-[#5a4637] text-[#d4a64a] text-[10px] font-bold">
              {catLabel}
            </span>
          )}
        </div>
        <h2 className="font-serif font-black text-2xl mt-2 text-[#f5ecd7] tracking-wide">
          {ending.title}
        </h2>
        {ending.subtitle && (
          <p className="text-[11px] font-serif text-[#cbb899] mt-0.5">
            ― {ending.subtitle} ―
          </p>
        )}
      </div>

      {/* スチル or クロエ立ち絵 */}
      <div className="flex justify-center my-3 shrink-0">
        {sceneSrc ? (
          <div className="scene-reveal w-full max-w-[235px] aspect-[3/4] rounded-2xl overflow-hidden border-2 border-[#c99b49] bg-[#140e0b] shadow-2xl">
            <img
              src={sceneSrc}
              alt={ending.title}
              className="w-full h-full object-cover object-top pixel-art select-none"
              draggable={false}
            />
          </div>
        ) : (
          <AnimatedChloe mood={isBad ? "warn" : "soft"} size="lg" />
        )}
      </div>

      {/* 後日談（羊皮紙カード） */}
      <div className="paper-grain text-[#2e231c] rounded-2xl p-4 border-2 border-[#b88a3b] shadow-2xl text-left shrink-0 space-y-3">
        <div className="flex items-center justify-between border-b border-[#d4c4a6] pb-1.5 text-[10px] font-black text-[#7a644e]">
          <span>第七窓口・後日記録</span>
          <span>{ending.id}</span>
        </div>

        <div className="space-y-3">
          {paragraphs.map((para, idx) => (
            <p
              key={idx}
              className="text-[13px] font-serif leading-[1.82] text-[#2e231c] tracking-[0.01em]"
            >
              {para}
            </p>
          ))}
        </div>

        {/* 締めの掛け合い */}
        {dialogue.length > 0 && (
          <div className="pt-2.5 mt-1 border-t border-[#d4c4a6] space-y-2">
            {dialogue.map((line, idx) => {
              const isCedric = line.speaker === "セドリック";
              return (
                <div
                  key={idx}
                  className="rounded-xl bg-[#211914] border border-[#5a4637] p-2.5 flex items-start gap-2.5 shadow-sm"
                >
                  <DialoguePortrait speaker={line.speaker} mood={line.mood} />
                  <div className="min-w-0 flex-1">
                    <span
                      className={`inline-block px-1.5 py-0.2 rounded text-[9px] font-black mb-1 ${
                        isCedric
                          ? "bg-[#1e4a50] text-[#5eead4]"
                          : "bg-[#8e2a2b] text-[#f5ecd7]"
                      }`}
                    >
                      {line.speaker}
                    </span>
                    <p className="text-[12px] font-serif leading-[1.68] text-[#f5ecd7]">
                      {line.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ナビゲーション */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <button
            type="button"
            onClick={onGoTitle}
            className="min-h-[42px] rounded-xl bg-[#8e2a2b] text-[#f5ecd7] font-bold text-xs active:scale-[0.98] transition"
          >
            タイトルへ
          </button>
          <button
            type="button"
            onClick={onGoCodex}
            className="min-h-[42px] rounded-xl bg-[#2e231c] text-[#b88a3b] font-bold text-xs active:scale-[0.98] transition"
          >
            結末図鑑
          </button>
        </div>
      </div>

      <div className="h-4 shrink-0" />
    </div>
  );
}
