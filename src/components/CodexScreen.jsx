import React, { useMemo, useState } from "react";

const RARE_AREAS = ["ALL", "北坑道", "港湾", "旧市街", "教会区", "王都郊外"];
const RARE_TIERS = [
  { id: "ALL", label: "全層" },
  { id: "normal", label: "★特別票" },
  { id: "intrigue", label: "◆因縁" },
  { id: "high_risk", label: "⚠特務" },
  { id: "RANK_S", label: "★規格外S" },
];
const RARE_STATUS_FILTERS = [
  { id: "ALL", label: "すべて" },
  { id: "cleared", label: "完遂" },
  { id: "seen", label: "遭遇(未完遂)" },
  { id: "unseen", label: "未遭遇" },
];

const TITLE_TIERS = [
  { id: "ALL", label: "全格" },
  { id: "legend", label: "伝説" },
  { id: "gold", label: "金印" },
  { id: "crimson", label: "朱印" },
  { id: "teal", label: "翠印" },
];

const TITLE_STATUS_FILTERS = [
  { id: "ALL", label: "すべて" },
  { id: "unlocked", label: "獲得済" },
  { id: "locked", label: "未獲得" },
];

const TITLE_TIER_STYLES = {
  legend: {
    card: "bg-gradient-to-r from-[#5c1618] via-[#7c2d12] to-[#92400e] border-[#facc15] text-[#fef9c3]",
    tag: "bg-[#facc15] text-[#1d1815]",
    label: "伝説",
    text: "text-[#fde047]",
  },
  gold: {
    card: "bg-gradient-to-r from-[#3a2812] to-[#593c14] border-[#d4a64a] text-[#fde68a]",
    tag: "bg-[#d4a64a] text-[#1d1815]",
    label: "金印",
    text: "text-[#f2d086]",
  },
  crimson: {
    card: "bg-gradient-to-r from-[#3c1518] to-[#5e1f24] border-[#f87171]/80 text-[#fee2e2]",
    tag: "bg-[#f87171] text-[#1d1815]",
    label: "朱印",
    text: "text-[#fca5a5]",
  },
  teal: {
    card: "bg-gradient-to-r from-[#133336] to-[#1e4a50] border-[#2dd4bf]/80 text-[#ccfbf1]",
    tag: "bg-[#2dd4bf] text-[#0f1f1e]",
    label: "翠印",
    text: "text-[#5eead4]",
  },
};

export default function CodexScreen({
  Icon,
  endings = [],
  endingCats = [],
  unlockedEndings = [],
  codexCat = "ALL",
  onChangeCat,
  onBack,
  onReadEnding,
  rareDocs = [],
  rareTierMeta = {},
  dangerTags = {},
  rareCodex = { seen: [], cleared: [], great: [], counts: {} },
  titles = [],
  unlockedTitles = [],
  recordsSave = { bestScore: 0, bestGrade: null, unlockedTitles: [] },
}) {
  const [section, setSection] = useState("ENDINGS"); // "ENDINGS" | "RARES" | "TITLES"
  const [rareTier, setRareTier] = useState("ALL");
  const [rareArea, setRareArea] = useState("ALL");
  const [rareStatus, setRareStatus] = useState("ALL");
  const [rareQuery, setRareQuery] = useState("");
  const [rareSort, setRareSort] = useState("id"); // "id" | "status" | "rank"
  const [selectedRareId, setSelectedRareId] = useState(null);

  const [titleTier, setTitleTier] = useState("ALL");
  const [titleStatus, setTitleStatus] = useState("ALL");
  const [titleQuery, setTitleQuery] = useState("");

  const endingDisplayCodeMap = useMemo(() => {
    const catPrefix = {
      TRUTH: "T",
      ORG: "O",
      CHLOE: "C",
      FIELD: "F",
      SPEC: "S",
      CLOSE: "X",
    };
    const counts = {};
    const map = {};
    endings.forEach((e) => {
      const prefix = catPrefix[e.cat] || (e.id ? String(e.id)[0] : "E");
      counts[prefix] = (counts[prefix] || 0) + 1;
      map[e.id] = `${prefix}${String(counts[prefix]).padStart(2, "0")}`;
    });
    return map;
  }, [endings]);

  const validEndingIds = useMemo(() => new Set(endings.map((e) => e.id)), [endings]);
  const unlockedSet = useMemo(
    () => new Set((unlockedEndings || []).filter((id) => validEndingIds.has(id))),
    [unlockedEndings, validEndingIds]
  );

  const validTitleIds = useMemo(() => new Set(titles.map((t) => t.id)), [titles]);
  const unlockedTitleSet = useMemo(
    () => new Set((unlockedTitles || []).filter((id) => validTitleIds.has(id))),
    [unlockedTitles, validTitleIds]
  );

  const seenSet = useMemo(() => new Set(rareCodex?.seen || []), [rareCodex]);
  const clearedSet = useMemo(() => new Set(rareCodex?.cleared || []), [rareCodex]);
  const greatSet = useMemo(() => new Set(rareCodex?.great || []), [rareCodex]);
  const clearCounts = rareCodex?.counts || {};

  const filteredEndings = useMemo(
    () => (codexCat === "ALL" ? endings : endings.filter((e) => e.cat === codexCat)),
    [endings, codexCat]
  );

  const rareStats = useMemo(() => {
    const byTier = {
      normal: { total: 0, cleared: 0 },
      intrigue: { total: 0, cleared: 0 },
      high_risk: { total: 0, cleared: 0 },
    };
    let cleared = 0;
    let seen = 0;
    let great = 0;
    rareDocs.forEach((r) => {
      if (byTier[r.tier]) byTier[r.tier].total += 1;
      const isCleared = clearedSet.has(r.id);
      const isSeen = isCleared || seenSet.has(r.id);
      if (isCleared) {
        cleared += 1;
        if (byTier[r.tier]) byTier[r.tier].cleared += 1;
      }
      if (isSeen) seen += 1;
      if (greatSet.has(r.id)) great += 1;
    });
    const total = rareDocs.length;
    const pct = total > 0 ? Math.round((cleared / total) * 100) : 0;
    return { total, cleared, seen, great, pct, byTier };
  }, [rareDocs, clearedSet, seenSet, greatSet]);

  const titleStats = useMemo(() => {
    const byTier = {
      legend: { total: 0, unlocked: 0 },
      gold: { total: 0, unlocked: 0 },
      crimson: { total: 0, unlocked: 0 },
      teal: { total: 0, unlocked: 0 },
    };
    let unlocked = 0;
    titles.forEach((t) => {
      if (byTier[t.tier]) byTier[t.tier].total += 1;
      if (unlockedTitleSet.has(t.id)) {
        unlocked += 1;
        if (byTier[t.tier]) byTier[t.tier].unlocked += 1;
      }
    });
    const total = titles.length;
    const pct = total > 0 ? Math.round((unlocked / total) * 100) : 0;
    return { total, unlocked, pct, byTier };
  }, [titles, unlockedTitleSet]);

  const filteredTitles = useMemo(() => {
    const q = titleQuery.trim().toLowerCase();
    return titles.filter((t) => {
      const unlocked = unlockedTitleSet.has(t.id);
      if (titleTier !== "ALL" && t.tier !== titleTier) return false;
      if (titleStatus === "unlocked" && !unlocked) return false;
      if (titleStatus === "locked" && unlocked) return false;
      if (q) {
        const isSecretLocked = Boolean(t.secret && !unlocked);
        const hay = isSecretLocked
          ? `${t.secretHint || ""} 秘密 シークレット`.toLowerCase()
          : `${t.name} ${t.desc}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [titles, unlockedTitleSet, titleTier, titleStatus, titleQuery]);

  const indexedRares = useMemo(
    () =>
      rareDocs.map((doc, idx) => {
        const isCleared = clearedSet.has(doc.id);
        const isSeen = isCleared || seenSet.has(doc.id);
        const isGreat = greatSet.has(doc.id);
        const status = isCleared ? "cleared" : isSeen ? "seen" : "unseen";
        return {
          doc,
          num: idx + 1,
          code: `#${String(idx + 1).padStart(3, "0")}`,
          status,
          isCleared,
          isSeen,
          isGreat,
          count: clearCounts[doc.id] || 0,
        };
      }),
    [rareDocs, clearedSet, seenSet, greatSet, clearCounts]
  );

  const rankOrder = { E: 1, D: 2, C: 3, B: 4, A: 5, S: 6 };
  const statusOrder = { cleared: 0, seen: 1, unseen: 2 };

  const filteredRares = useMemo(() => {
    const q = rareQuery.trim().toLowerCase();
    const list = indexedRares.filter((item) => {
      const { doc, status, isCleared, isSeen, code } = item;
      if (rareTier === "RANK_S" ? doc.rank !== "S" : rareTier !== "ALL" && doc.tier !== rareTier) return false;
      if (rareArea !== "ALL" && doc.area !== rareArea) return false;
      if (rareStatus !== "ALL" && status !== rareStatus) return false;
      if (q) {
        const searchable = [
          code,
          doc.id,
          doc.area,
          doc.condHint || "",
          isSeen ? doc.title : "",
          isSeen ? doc.subLoc : "",
          isCleared ? doc.text : "",
        ]
          .join(" ")
          .toLowerCase();
        if (!searchable.includes(q)) return false;
      }
      return true;
    });

    if (rareSort === "status") {
      return [...list].sort((a, b) => statusOrder[a.status] - statusOrder[b.status] || a.num - b.num);
    }
    if (rareSort === "rank") {
      return [...list].sort(
        (a, b) => (rankOrder[b.doc.rank] || 0) - (rankOrder[a.doc.rank] || 0) || a.num - b.num
      );
    }
    return list;
  }, [indexedRares, rareTier, rareArea, rareStatus, rareQuery, rareSort]);

  const browsableRares = useMemo(
    () => filteredRares.filter((item) => item.isSeen),
    [filteredRares]
  );

  const selectedItem = useMemo(
    () => indexedRares.find((item) => item.doc.id === selectedRareId) || null,
    [indexedRares, selectedRareId]
  );

  const selectedBrowseIdx = useMemo(
    () => (selectedItem ? browsableRares.findIndex((item) => item.doc.id === selectedItem.doc.id) : -1),
    [browsableRares, selectedItem]
  );

  const endingUnlockedCount = unlockedSet.size;
  const endingPct = endings.length > 0 ? Math.round((endingUnlockedCount / endings.length) * 100) : 0;

  return (
    <div className="flex-1 flex flex-col p-3.5 overflow-hidden relative">
      {/* ヘッダー */}
      <div className="flex items-center justify-between mb-2.5 shrink-0">
        <div className="flex items-center gap-1.5">
          <Icon name="book" className="w-4 h-4 text-[#d4a64a]" />
          <h2 className="font-serif font-black text-base text-[#f5ecd7]">第七窓口・記録図鑑</h2>
        </div>
        <button
          onClick={onBack}
          className="px-3 py-1 rounded-lg bg-[#2b2019] border border-[#5c4838] text-xs font-bold text-[#f5ecd7]"
        >
          戻る
        </button>
      </div>

      {/* メイン切替タブ：結末 / 特別依頼 / 称号 */}
      <div className="grid grid-cols-3 gap-1.5 mb-2.5 shrink-0">
        <button
          onClick={() => { setSection("ENDINGS"); setSelectedRareId(null); }}
          className={`py-2 px-1.5 rounded-xl border text-[11px] font-serif font-black transition flex flex-col items-center justify-center leading-tight ${
            section === "ENDINGS"
              ? "bg-[#8e2a2b] border-[#d4a64a] text-[#f5ecd7] shadow"
              : "bg-[#241b15] border-[#4a372a] text-[#cbb899]"
          }`}
        >
          <span>結末図鑑</span>
          <span className="mt-0.5 px-1.5 py-0.2 rounded bg-black/30 text-[9.5px] font-sans">
            {endingUnlockedCount}/{endings.length}
          </span>
        </button>
        <button
          onClick={() => setSection("RARES")}
          className={`py-2 px-1.5 rounded-xl border text-[11px] font-serif font-black transition flex flex-col items-center justify-center leading-tight ${
            section === "RARES"
              ? "bg-[#1e4a50] border-[#2dd4bf] text-[#f5ecd7] shadow"
              : "bg-[#241b15] border-[#4a372a] text-[#cbb899]"
          }`}
        >
          <span>特別依頼</span>
          <span className="mt-0.5 px-1.5 py-0.2 rounded bg-black/30 text-[9.5px] font-sans">
            {rareStats.cleared}/{rareStats.total}
          </span>
        </button>
        <button
          onClick={() => { setSection("TITLES"); setSelectedRareId(null); }}
          className={`py-2 px-1.5 rounded-xl border text-[11px] font-serif font-black transition flex flex-col items-center justify-center leading-tight ${
            section === "TITLES"
              ? "bg-[#6e4c13] border-[#facc15] text-[#fffbeb] shadow"
              : "bg-[#241b15] border-[#4a372a] text-[#cbb899]"
          }`}
        >
          <span>称号図鑑</span>
          <span className="mt-0.5 px-1.5 py-0.2 rounded bg-black/30 text-[9.5px] font-sans">
            {titleStats.unlocked}/{titleStats.total}
          </span>
        </button>
      </div>

      {/* ==================== 結末図鑑 ==================== */}
      {section === "ENDINGS" && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="bg-[#211914] border border-[#3f3126] rounded-xl p-2.5 mb-2 shrink-0">
            <div className="flex items-center justify-between text-[11px] font-black mb-1">
              <span className="text-[#d4a64a]">解放進捗</span>
              <span>{endingUnlockedCount} / {endings.length}（{endingPct}%）</span>
            </div>
            <div className="h-2 rounded-full bg-[#14100e] overflow-hidden border border-[#3f3126]">
              <div
                className="h-full bg-gradient-to-r from-[#8e2a2b] to-[#d4a64a] transition-all"
                style={{ width: `${endingPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1 mb-2 shrink-0">
            <button
              onClick={() => onChangeCat && onChangeCat("ALL")}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black border ${
                codexCat === "ALL"
                  ? "bg-[#b88a3b] text-[#1d1815] border-[#f5ecd7]"
                  : "bg-[#2b2019] text-[#cbb899] border-[#4a372a]"
              }`}
            >
              すべて
            </button>
            {endingCats.map((cat) => (
              <button
                key={cat.id}
                onClick={() => onChangeCat && onChangeCat(cat.id)}
                className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black border ${
                  codexCat === cat.id
                    ? "bg-[#b88a3b] text-[#1d1815] border-[#f5ecd7]"
                    : "bg-[#2b2019] text-[#cbb899] border-[#4a372a]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5 pb-4">
            {filteredEndings.map((e) => {
              const unlocked = unlockedSet.has(e.id);
              const catObj = endingCats.find((c) => c.id === e.cat);
              const dispCode = endingDisplayCodeMap[e.id] || e.id;
              if (unlocked) {
                return (
                  <button
                    key={e.id}
                    onClick={() => onReadEnding && onReadEnding(e)}
                    className="w-full text-left paper-grain text-[#2e231c] rounded-xl p-2.5 border border-[#c8b89b] active:scale-[0.99] transition"
                  >
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="font-serif font-black text-xs truncate">
                        <span className="text-[#8e2a2b] mr-1.5">{dispCode}</span>
                        {e.title}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#2e231c] text-[#f5ecd7] text-[9px] font-bold shrink-0">
                        {catObj?.label || e.cat}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-[#5a4232] line-clamp-2 leading-snug">{e.epilogue}</p>
                  </button>
                );
              }
              return (
                <div
                  key={e.id}
                  className="rounded-xl p-2.5 bg-[#1b1511] border border-[#3a2d23] text-[#8f7b65]"
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="font-serif font-black text-xs flex items-center gap-1">
                      <Icon name="lock" className="w-3 h-3 shrink-0" />
                      <span>{dispCode} ？？？</span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-[#2b2019] text-[#a69278] text-[9px] font-bold shrink-0">
                      {catObj?.label || e.cat}
                    </span>
                  </div>
                  <p className="text-[10px] leading-snug">条件ヒント：{e.hint}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== 特別依頼図鑑（レア図鑑） ==================== */}
      {section === "RARES" && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="bg-[#211914] border border-[#3f3126] rounded-xl p-2.5 mb-2 shrink-0 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-black">
              <span className="text-[#5eead4]">
                完遂 {rareStats.cleared}/{rareStats.total}（{rareStats.pct}%）
              </span>
              <span className="text-[10px] text-[#cbb899]">
                遭遇 {rareStats.seen} ・ ★大成功 {rareStats.great}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#14100e] overflow-hidden border border-[#3f3126]">
              <div
                className="h-full bg-gradient-to-r from-[#1e4a50] via-[#2dd4bf] to-[#d4a64a] transition-all"
                style={{ width: `${rareStats.pct}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-1 text-center text-[9.5px] font-bold">
              <div className="bg-[#181310] rounded-lg py-1 border border-[#3f3126]">
                <span className="text-[#f2d086]">★特別票</span>{" "}
                <span className="text-[#f5ecd7]">{rareStats.byTier.normal.cleared}/{rareStats.byTier.normal.total}</span>
              </div>
              <div className="bg-[#181310] rounded-lg py-1 border border-[#3f3126]">
                <span className="text-[#5eead4]">◆因縁</span>{" "}
                <span className="text-[#f5ecd7]">{rareStats.byTier.intrigue.cleared}/{rareStats.byTier.intrigue.total}</span>
              </div>
              <div className="bg-[#181310] rounded-lg py-1 border border-[#3f3126]">
                <span className="text-[#f87171]">⚠特務</span>{" "}
                <span className="text-[#f5ecd7]">{rareStats.byTier.high_risk.cleared}/{rareStats.byTier.high_risk.total}</span>
              </div>
            </div>
            <div className="text-[9px] text-[#a69278] text-center leading-tight">
              ※特別依頼は通常業務（7日間）でのみ出現します（外伝では出現しません）
            </div>
          </div>

          <div className="flex items-center gap-1.5 mb-1.5 shrink-0">
            <div className="relative flex-1">
              <input
                type="text"
                value={rareQuery}
                onChange={(e) => setRareQuery(e.target.value)}
                placeholder="番号・件名・区画・条件で検索…"
                className="w-full px-2.5 py-1.5 pr-7 rounded-lg bg-[#181310] border border-[#4a372a] text-[11px] text-[#f5ecd7] placeholder-[#7a6855] outline-none focus:border-[#2dd4bf]"
              />
              {rareQuery && (
                <button
                  onClick={() => setRareQuery("")}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded bg-[#2b2019] text-[#cbb899] flex items-center justify-center"
                >
                  <Icon name="x" className="w-3 h-3" />
                </button>
              )}
            </div>
            <select
              value={rareSort}
              onChange={(e) => setRareSort(e.target.value)}
              className="px-2 py-1.5 rounded-lg bg-[#181310] border border-[#4a372a] text-[10.5px] font-bold text-[#f5ecd7] outline-none"
            >
              <option value="id">番号順</option>
              <option value="status">達成順</option>
              <option value="rank">難度順</option>
            </select>
          </div>

          <div className="space-y-1 mb-2 shrink-0">
            <div className="flex flex-wrap gap-1">
              {RARE_STATUS_FILTERS.map((sf) => (
                <button
                  key={sf.id}
                  onClick={() => setRareStatus(sf.id)}
                  className={`px-2 py-0.5 rounded-md text-[9.5px] font-black border ${
                    rareStatus === sf.id
                      ? "bg-[#2dd4bf] text-[#111918] border-[#ccfbf1]"
                      : "bg-[#241b15] text-[#cbb899] border-[#4a372a]"
                  }`}
                >
                  {sf.label}
                </button>
              ))}
              {RARE_TIERS.map((tf) => (
                <button
                  key={tf.id}
                  onClick={() => setRareTier(tf.id)}
                  className={`px-2 py-0.5 rounded-md text-[9.5px] font-black border ${
                    rareTier === tf.id
                      ? "bg-[#b88a3b] text-[#1d1815] border-[#f5ecd7]"
                      : "bg-[#241b15] text-[#cbb899] border-[#4a372a]"
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between gap-1">
              <div className="flex flex-wrap gap-1">
                {RARE_AREAS.map((ar) => (
                  <button
                    key={ar}
                    onClick={() => setRareArea(ar)}
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                      rareArea === ar
                        ? "bg-[#f5ecd7] text-[#2e231c] border-[#b88a3b]"
                        : "bg-[#181310] text-[#a69278] border-[#3a2d23]"
                    }`}
                  >
                    {ar === "ALL" ? "全区画" : ar}
                  </button>
                ))}
              </div>
              <span className="text-[9.5px] font-bold text-[#a69278] shrink-0">
                {filteredRares.length}件
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5 pb-4">
            {filteredRares.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#8f7b65]">
                該当する特別依頼はありません。
              </div>
            ) : (
              filteredRares.map((item) => {
                const { doc, code, isCleared, isSeen, isGreat, count } = item;
                const tMeta = rareTierMeta[doc.tier] || { label: doc.tier, tabIcon: "★" };

                if (isCleared) {
                  return (
                    <button
                      key={doc.id}
                      onClick={() => setSelectedRareId(doc.id)}
                      className="w-full text-left paper-grain text-[#2e231c] rounded-xl p-2 border border-[#c8b89b] active:scale-[0.99] transition"
                    >
                      <div className="flex items-center justify-between gap-1.5 mb-0.5">
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="font-mono text-[9.5px] font-black text-[#6e5844] shrink-0">{code}</span>
                          <span className={`px-1 py-0.2 rounded text-[8px] font-black shrink-0 ${tMeta.badgeCls || "bg-[#efe3c6]"}`}>
                            {tMeta.tabIcon}
                          </span>
                          <span className="font-serif font-black text-[11.5px] truncate">{doc.title}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {isGreat && (
                            <span className="px-1.5 py-0.5 rounded bg-[#b88a3b] text-[#1d1815] text-[8.5px] font-black">
                              ★大成功
                            </span>
                          )}
                          <span className="px-1.5 py-0.5 rounded bg-[#1e4a50] text-[#f5ecd7] text-[8.5px] font-black">
                            完遂{count > 1 ? `×${count}` : ""}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[9.5px] text-[#5c4832]">
                        <span className="flex items-center gap-1">
                          <span>{doc.area} ・</span>
                          <span className={doc.rank === "S" ? "px-1 rounded bg-[#8e2a2b] text-[#fde68a] font-black" : ""}>ランク{doc.rank}</span>
                          <span>・ {doc.reward}G</span>
                        </span>
                        <div className="flex items-center gap-1">
                          {(doc.tags || []).map((tk) => {
                            const d = dangerTags[tk];
                            return d ? (
                              <span key={tk} className={`px-1.5 rounded text-[8px] font-black ${d.cls}`}>
                                {d.label}
                              </span>
                            ) : null;
                          })}
                          {doc.shady && (
                            <span className="px-1.5 rounded bg-[#8e2a2b] text-[#f5ecd7] text-[8px] font-black">不審</span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                }

                if (isSeen) {
                  return (
                    <button
                      key={doc.id}
                      onClick={() => setSelectedRareId(doc.id)}
                      className="w-full text-left rounded-xl p-2 bg-[#2a2018] border border-[#6e563f] text-[#e6d5b8] active:scale-[0.99] transition"
                    >
                      <div className="flex items-center justify-between gap-1.5 mb-0.5">
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="font-mono text-[9.5px] font-black text-[#a69278] shrink-0">{code}</span>
                          <span className="text-[9.5px] text-[#d4a64a] shrink-0">{tMeta.tabIcon}</span>
                          <span className="font-serif font-black text-[11.5px] truncate">{doc.title}</span>
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-[#4a372a] text-[#f2d086] text-[8.5px] font-black shrink-0">
                          遭遇・未完遂
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-1.5 text-[9.5px] text-[#cbb899]">
                        <span className="flex items-center gap-1 shrink-0">
                          <span>{doc.area} ・</span>
                          <span className={doc.rank === "S" ? "px-1 rounded bg-[#8e2a2b] text-[#fde68a] font-black" : ""}>ランク{doc.rank}</span>
                          <span>・ {doc.reward}G</span>
                        </span>
                        <span className="text-[8.5px] text-[#a69278] text-right truncate">{doc.condHint || ""}</span>
                      </div>
                    </button>
                  );
                }

                return (
                  <div
                    key={doc.id}
                    className="rounded-xl p-2 bg-[#1a1410] border border-[#32271e] text-[#8a765c]"
                  >
                    <div className="flex items-center justify-between gap-1.5 mb-0.5">
                      <span className="font-serif font-black text-[11px] flex items-center gap-1.5">
                        <span className="font-mono text-[9.5px] text-[#6e5d4b]">{code}</span>
                        <Icon name="lock" className="w-3 h-3 shrink-0" />
                        <span>？？？</span>
                      </span>
                      <span className="text-[8.5px] font-bold px-1.5 py-0.5 rounded bg-[#241b15] text-[#a69278] shrink-0">
                        {tMeta.label}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-2 text-[9.5px] text-[#7a6855]">
                      <span className="shrink-0">
                        区画：{doc.area}（{doc.rank === "S" ? "S・規格外" : `ランク${doc.rank}`}{(doc.tags?.length || 0) >= 3 ? "・3重危険" : ""}）
                      </span>
                      <span className="text-right leading-tight">条件：{doc.condHint || "通常業務で出現"}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ==================== 称号図鑑 ==================== */}
      {section === "TITLES" && (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="bg-[#211914] border border-[#3f3126] rounded-xl p-2.5 mb-2 shrink-0 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-black">
              <span className="text-[#fde047]">
                獲得 {titleStats.unlocked} / {titleStats.total}（{titleStats.pct}%）
              </span>
              {(recordsSave?.bestScore || 0) > 0 && (
                <span className="text-[10px] text-[#5eead4] font-mono">
                  最高 {recordsSave.bestScore.toLocaleString()}pt{recordsSave.bestGrade ? ` (${recordsSave.bestGrade})` : ""}
                </span>
              )}
            </div>
            <div className="h-2 rounded-full bg-[#14100e] overflow-hidden border border-[#3f3126]">
              <div
                className="h-full bg-gradient-to-r from-[#8e2a2b] via-[#d4a64a] to-[#fde047] transition-all"
                style={{ width: `${titleStats.pct}%` }}
              />
            </div>
            <div className="grid grid-cols-4 gap-1 text-center text-[9.5px] font-bold">
              {(["legend", "gold", "crimson", "teal"]).map((tk) => {
                const st = TITLE_TIER_STYLES[tk];
                const cnt = titleStats.byTier[tk] || { unlocked: 0, total: 0 };
                return (
                  <div key={tk} className="bg-[#181310] rounded-lg py-1 border border-[#3f3126]">
                    <span className={st.text}>{st.label}</span>{" "}
                    <span className="text-[#f5ecd7]">{cnt.unlocked}/{cnt.total}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-1.5 mb-1.5 shrink-0">
            <div className="relative flex-1">
              <input
                type="text"
                value={titleQuery}
                onChange={(e) => setTitleQuery(e.target.value)}
                placeholder="称号名・条件で検索…"
                className="w-full px-2.5 py-1.5 pr-7 rounded-lg bg-[#181310] border border-[#4a372a] text-[11px] text-[#f5ecd7] placeholder-[#7a6855] outline-none focus:border-[#facc15]"
              />
              {titleQuery && (
                <button
                  onClick={() => setTitleQuery("")}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded bg-[#2b2019] text-[#cbb899] flex items-center justify-center"
                >
                  <Icon name="x" className="w-3 h-3" />
                </button>
              )}
            </div>
            <span className="text-[9.5px] font-bold text-[#a69278] shrink-0">
              {filteredTitles.length}件
            </span>
          </div>

          <div className="flex flex-wrap gap-1 mb-2 shrink-0">
            {TITLE_STATUS_FILTERS.map((sf) => (
              <button
                key={sf.id}
                onClick={() => setTitleStatus(sf.id)}
                className={`px-2 py-0.5 rounded-md text-[9.5px] font-black border ${
                  titleStatus === sf.id
                    ? "bg-[#2dd4bf] text-[#111918] border-[#ccfbf1]"
                    : "bg-[#241b15] text-[#cbb899] border-[#4a372a]"
                }`}
              >
                {sf.label}
              </button>
            ))}
            {TITLE_TIERS.map((tf) => (
              <button
                key={tf.id}
                onClick={() => setTitleTier(tf.id)}
                className={`px-2 py-0.5 rounded-md text-[9.5px] font-black border ${
                  titleTier === tf.id
                    ? "bg-[#b88a3b] text-[#1d1815] border-[#f5ecd7]"
                    : "bg-[#241b15] text-[#cbb899] border-[#4a372a]"
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5 pb-4">
            {filteredTitles.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#8f7b65]">
                該当する称号はありません。
              </div>
            ) : (
              filteredTitles.map((t) => {
                const unlocked = unlockedTitleSet.has(t.id);
                const ts = TITLE_TIER_STYLES[t.tier] || TITLE_TIER_STYLES.teal;

                if (unlocked) {
                  return (
                    <div
                      key={t.id}
                      className={`rounded-xl p-2.5 border shadow-sm ${ts.card}`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`px-1.5 py-0.2 rounded text-[8.5px] font-black shrink-0 ${ts.tag}`}>
                            {ts.label}
                          </span>
                          <span className="font-serif font-black text-xs truncate">
                            《{t.name}》
                          </span>
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-black/30 text-[8.5px] font-black shrink-0 flex items-center gap-0.5">
                          <Icon name="check" className="w-2.5 h-2.5" />
                          <span>獲得済</span>
                        </span>
                      </div>
                      <p className="text-[10px] opacity-90 leading-snug">{t.desc}</p>
                    </div>
                  );
                }

                const isSecret = Boolean(t.secret);
                return (
                  <div
                    key={t.id}
                    className={`rounded-xl p-2.5 border ${
                      isSecret
                        ? "bg-[#1a1314] border-[#4a2b2d] text-[#a68a8c]"
                        : "bg-[#1b1511] border-[#3a2d23] text-[#9b8670]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="px-1.5 py-0.2 rounded bg-[#2b2019] border border-[#4a372a] text-[8.5px] font-black text-[#a69278] shrink-0">
                          {ts.label}
                        </span>
                        <span className="font-serif font-black text-xs flex items-center gap-1 truncate">
                          <Icon name="lock" className="w-3 h-3 shrink-0 opacity-80" />
                          <span>{isSecret ? "？？？" : t.name}</span>
                        </span>
                      </div>
                      {isSecret && (
                        <span className="px-1.5 py-0.5 rounded bg-[#4a1c1e] text-[#fca5a5] text-[8px] font-black shrink-0">
                          秘密
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] leading-snug opacity-90">
                      {isSecret
                        ? `ヒント：${t.secretHint || "特別な条件を満たして完走する"}`
                        : `条件：${t.desc}`}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ==================== 特別依頼 詳細モーダル ==================== */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3"
          onClick={() => setSelectedRareId(null)}
        >
          <div
            className="w-full max-w-[400px] paper-grain text-[#2e231c] rounded-2xl border-2 border-[#b88a3b] p-4 shadow-2xl max-h-[84dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#d4c4a6] pb-2 mb-2.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-mono text-xs font-black text-[#6e5844]">{selectedItem.code}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-black shrink-0 ${
                    rareTierMeta[selectedItem.doc.tier]?.badgeCls || "bg-[#efe3c6]"
                  }`}
                >
                  {rareTierMeta[selectedItem.doc.tier]?.label || selectedItem.doc.tier}
                </span>
                <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-black shrink-0 ${
                  selectedItem.doc.rank === "S"
                    ? "bg-gradient-to-r from-[#8e2a2b] to-[#b88a3b] text-[#fff8e7] border border-[#f5ecd7]/70"
                    : "bg-[#2e231c] text-[#f5ecd7]"
                }`}>
                  {selectedItem.doc.rank === "S" ? "S・規格外" : selectedItem.doc.rank}
                </span>
              </div>
              <button
                onClick={() => setSelectedRareId(null)}
                className="w-7 h-7 rounded-lg bg-[#2e231c] text-[#f5ecd7] flex items-center justify-center shrink-0"
              >
                <Icon name="x" className="w-4 h-4" />
              </button>
            </div>

            <h3 className="font-serif font-black text-base leading-snug mb-1">
              {selectedItem.doc.area}：{selectedItem.doc.title}
            </h3>

            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[#5c4832] mb-2.5">
              <span>基本報酬：{selectedItem.doc.reward}G</span>
              <span>／</span>
              <span>出現条件：{selectedItem.doc.condHint || "1日目〜"}</span>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {selectedItem.isCleared ? (
                <span className="px-2 py-0.5 rounded bg-[#1e4a50] text-[#f5ecd7] text-[10px] font-black">
                  ✓ 完遂済{selectedItem.count > 1 ? `（${selectedItem.count}回）` : ""}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded bg-[#6e5844] text-[#f5ecd7] text-[10px] font-black">
                  遭遇済・未完遂
                </span>
              )}
              {selectedItem.isGreat && (
                <span className="px-2 py-0.5 rounded bg-[#b88a3b] text-[#1d1815] text-[10px] font-black">
                  ★ 大成功達成
                </span>
              )}
              {(selectedItem.doc.tags || []).map((tk) => {
                const d = dangerTags[tk];
                return d ? (
                  <span key={tk} className={`px-2 py-0.5 rounded text-[10px] font-black ${d.cls}`}>
                    {d.label}
                  </span>
                ) : null;
              })}
              {selectedItem.doc.shady && (
                <span className="px-2 py-0.5 rounded bg-[#8e2a2b] text-[#f5ecd7] text-[10px] font-black">
                  不審あり
                </span>
              )}
            </div>

            {selectedItem.doc.warning && (
              <div className="mb-2.5 px-2.5 py-1.5 rounded-lg bg-[#8e2a2b]/10 border border-[#8e2a2b]/35 text-[10.5px] font-bold text-[#7d1f1f] leading-snug">
                {selectedItem.doc.warning}
              </div>
            )}

            {selectedItem.isCleared ? (
              <div className="bg-[#efe3c6] border border-[#d4c4a6] rounded-xl p-3 text-xs leading-relaxed text-[#2e231c] mb-3 font-serif">
                {selectedItem.doc.text}
              </div>
            ) : (
              <div className="bg-[#efe3c6]/70 border border-dashed border-[#b8a282] rounded-xl p-3 text-[11px] leading-relaxed text-[#5c4832] mb-3">
                この特別依頼はまだ完遂していません。業務で成功（または大成功）させると、依頼文の全文と完遂印が図鑑へ記録されます。
              </div>
            )}

            {browsableRares.length > 1 && selectedBrowseIdx >= 0 && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  disabled={selectedBrowseIdx <= 0}
                  onClick={() => setSelectedRareId(browsableRares[selectedBrowseIdx - 1].doc.id)}
                  className="py-1.5 rounded-lg bg-[#efe3c6] border border-[#c8b89b] text-[11px] font-black disabled:opacity-35"
                >
                  ◀ 前の記録
                </button>
                <button
                  disabled={selectedBrowseIdx >= browsableRares.length - 1}
                  onClick={() => setSelectedRareId(browsableRares[selectedBrowseIdx + 1].doc.id)}
                  className="py-1.5 rounded-lg bg-[#efe3c6] border border-[#c8b89b] text-[11px] font-black disabled:opacity-35"
                >
                  次の記録 ▶
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
