import React from "react";

export default function CodexScreen({
  Icon,
  endings,
  endingCats,
  unlockedEndings,
  codexCat,
  onChangeCat,
  onBack,
  onReadEnding,
}) {
  const filteredEndings = endings.filter(
    (e) => codexCat === "ALL" || e.cat === codexCat
  );

  return (
    <div className="flex-1 flex flex-col p-4 overflow-hidden">
      <div className="flex items-center justify-between mb-2">
        <h2 className="font-serif font-black text-lg text-[#b88a3b]">
          結末図鑑 ({unlockedEndings.length} / {endings.length})
        </h2>
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1 rounded-lg bg-[#2b2019] border border-[#5c4838] text-xs font-bold"
        >
          戻る
        </button>
      </div>

      <div className="flex flex-wrap gap-1 mb-2.5">
        <button
          type="button"
          onClick={() => onChangeCat("ALL")}
          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
            codexCat === "ALL" ? "bg-[#8e2a2b]" : "bg-[#2b2019] text-[#cbb899]"
          }`}
        >
          全て
        </button>
        {endingCats.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onChangeCat(c.id)}
            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
              codexCat === c.id ? "bg-[#8e2a2b]" : "bg-[#2b2019] text-[#cbb899]"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="space-y-2 overflow-y-auto flex-1 pr-1">
        {filteredEndings.map((e) => {
          const open = unlockedEndings.includes(e.id);
          return (
            <div
              key={e.id}
              className={`p-2.5 rounded-xl border ${
                open
                  ? "paper-grain text-[#2e231c] border-[#c8b89b]"
                  : "bg-[#181310] text-[#9e8c72] border-[#3e3127]"
              }`}
            >
              <div className="flex justify-between text-[10px] font-bold">
                <span>{e.id}</span>
                {!open && <Icon name="lock" className="w-3.5 h-3.5" />}
              </div>
              <div className="font-serif font-black text-sm">
                {open ? e.title : "？？？"}
              </div>
              <p className="text-[10px] mt-0.5">{open ? e.epilogue : e.hint}</p>
              {open && (
                <button
                  type="button"
                  onClick={() => onReadEnding(e)}
                  className="mt-1.5 px-2.5 py-1 rounded bg-[#8e2a2b] text-[#f5ecd7] text-[10px] font-bold"
                >
                  再読する
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
