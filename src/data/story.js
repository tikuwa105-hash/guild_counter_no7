// ============================================================================
// QUESTS, AREAS, STAMP RULES, SUPPLIES, RELICS & NUANCE ENGINE
// ============================================================================

export const AREAS = [
  { id: "北坑道", code: "K", label: "北坑道・トロッコ軌道" },
  { id: "港湾", code: "P", label: "港湾・税関裏桟橋" },
  { id: "旧市街", code: "O", label: "旧市街・古市場跡" },
  { id: "教会区", code: "C", label: "教会区・地下書庫" },
];

export const STAMP_LABELS = {
  北坑道: "坑道印",
  港湾: "港湾印",
  旧市街: "旧市印",
  教会区: "教会印",
};

export const WATCHLIST_ORGS = [
  { org: "採掘組合", status: "正規" },
  { org: "旧港湾組合", status: "失効・要確認" },
  { org: "教会区評議会", status: "正規" },
  { org: "旧市街自治会", status: "正規" },
  { org: "マルコ商会", status: "要注意" },
];

export const ASSESSMENT_RANKS = [
  { rank: 1, roman: "I", name: "見習査定", stamps: 4, startGold: 95, desc: "基礎的な書類検分と編成に慣れる標準査定。" },
  { rank: 2, roman: "II", name: "正規査定", stamps: 4, startGold: 90, desc: "控番号の重複や陽動が混ざる実務査定。" },
  { rank: 3, roman: "III", name: "監査査定", stamps: 3, startGold: 85, desc: "信用枠が厳しくなり、本部の目が上がりやすい。" },
  { rank: 4, roman: "IV", name: "特別査定", stamps: 3, startGold: 80, desc: "二重の匂わせと高難度案件が頻発する。" },
  { rank: 5, roman: "V", name: "筆頭査定", stamps: 3, startGold: 75, desc: "最高難度。資金とAPの投資判断がすべて。" },
];

export const SPECIAL_OPS = [
  {
    id: "audit",
    title: "緊急特別監査",
    badge: "3日間・目標240G",
    days: 3,
    stamps: 3,
    startGold: 110,
    startEye: 1,
    moleCount: 1,
    desc: "雇い代を差し引いた窓口収支で240Gを達成せよ。",
  },
  {
    id: "forgery",
    title: "偽造依頼・一斉摘発",
    badge: "5日間・内通者2名",
    days: 5,
    stamps: 4,
    startGold: 115,
    startEye: 1,
    moleCount: 2,
    desc: "5日目の告発までに内通者の影を見抜き、証拠を揃えよ。",
  },
  {
    id: "prequel",
    title: "外伝：消された名簿",
    badge: "3日間・雨の記録",
    days: 3,
    stamps: 4,
    startGold: 105,
    startEye: 0,
    moleCount: 1,
    desc: "セドリックと共に古い名簿を辿り、証拠を3件以上集めよ。",
  },
];

export const DANGER_TAGS = {
  poison: { label: "毒気", trait: "毒耐", cls: "bg-[#3d6b35] text-[#f5ecd7]", glow: "ring-2 ring-[#73d49b]" },
  dark: { label: "暗闇", trait: "暗視", cls: "bg-[#2c3454] text-[#f5ecd7]", glow: "ring-2 ring-[#818cf8]" },
  curse: { label: "呪い", trait: "浄化", cls: "bg-[#5a2d5a] text-[#f5ecd7]", glow: "ring-2 ring-[#e879f9]" },
  boss: { label: "強敵", trait: "対強", cls: "bg-[#8e2a2b] text-[#f5ecd7]", glow: "ring-2 ring-[#f87171]" },
};

export const TRAIT_TO_TAG = {
  毒耐: "poison",
  暗視: "dark",
  浄化: "curse",
  対強: "boss",
};

export const SEAL_ANOMALIES = {
  upside_down: { memo: "封蝋の紋章が上下逆さまに押されている", praise: "封蝋が逆さまね。急ぎの捏造か、焦りがあるわ。" },
  tilt: { memo: "封蝋が大きく傾いて押されている", praise: "封蝋が傾いてるわ。別の控えから写した跡かもしれない。" },
  double_press: { memo: "二重押しの跡が残っている", praise: "二重押しね。押し直した理由があるはずよ。" },
  chipped: { memo: "封蝋が大きく欠けている", praise: "封蝋が欠けてるわ。途中でこじ開けられた可能性もあるわね。" },
  pos_shift: { memo: "押印位置が枠から大きくズレている", praise: "印の位置がズレてるわ。定位置を知らない者の手癖よ。" },
  size_wrong: { memo: "封蝋の径が規定より小さい", praise: "蝋の大きさが違うわ。私印か代用品ね。" },
  wrong_mark: { memo: "紋章の輪郭が正規の意匠と異なる", praise: "意匠が違うわ。本物の型じゃない。" },
  color_wrong: { memo: "蝋の色味が正規の赤と異なる", praise: "色味が違うわね。別の流通経路の蝋よ。" },
};

export const SUPPLIES = [
  { id: "gear", name: "特注装備", baseCost: 25, desc: "編成の底力を補い、難度の壁を押し上げる。", float: "+装備" },
  { id: "hush", name: "口止め茶菓子", baseCost: 30, desc: "失敗時の賠償を半減し、負傷・信用割れを抑える。", float: "+抑止" },
  { id: "tonic", name: "薬湯・補強", baseCost: 40, desc: "負傷者の全快、または依頼の補強に使える。", float: "+薬湯" },
];

export const DESK_RELICS = [
  { id: "magnifier", name: "真鍮の検分鏡", desc: "検分が的中したとき、追加で +10G の査定報奨を得る。" },
  { id: "inkwell", name: "黒曜の控インク", desc: "不審案件の整理・陽動阻止時に +15G の手当を得る。" },
  { id: "sealbox", name: "査察官の蝋箱", desc: "本部の目が2以上のとき、危険手当がさらに +15G 増える。" },
  { id: "medbox", name: "薬師の応急箱", desc: "薬湯・補強の費用が 20G に割引される。" },
  { id: "rosterbook", name: "常連台帳の写し", desc: "控え解放の費用が -10G され、素性確認と信頼が進む。" },
];

export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

const RANK_SCORE = { E: 1, D: 2, C: 3, B: 4, A: 5 };
export const rankVal = (r) => RANK_SCORE[r] || 1;

const NUANCE_POOLS = {
  neutral: [
    "……さっきの便と比べると、印の乾き方が少し違う気がするわね。",
    "文面は整ってるけど、こういう穏やかな票ほど見落としが出やすいのよ。",
    "昼と夜で人の出入りが変わる区画ね。今日の段取り次第で表情が変わるわ。",
  ],
  reward: [
    "高めの報酬が並んでるけど、裏が取れてない案件は後で跳ねることがあるわ。",
    "数字の丸め方が少し気にかかるわね。ただの端数処理かもしれないけれど。",
  ],
  area: [
    "この辺りの区画は、封鎖や再編の噂が混ざって書類が荒れやすいのよね。",
    "現場の空気と台帳の言葉が噛み合うかどうかは、送り出してみないと分からないわ。",
  ],
  hazard: [
    "行間が少し重たいわ。罠かもしれないし、ただの書き手癖かもしれない。",
    "備えを厚くするか、APを温存するか……あんたの腹ひとつね。",
  ],
};

export function buildChloeNuance(quest, context = {}) {
  if (!quest) return "書類を見比べなさい。";
  if (quest.declined) return "却下済みの控えよ。余計なAPは使わなくていいわ。";

  const { day = 1, allQuests = [] } = context;
  const candidates = [...NUANCE_POOLS.neutral];

  if (quest.reward >= 65 || quest.isBait) {
    candidates.push(...NUANCE_POOLS.reward);
  }
  if (day >= 3 || allQuests.some((q) => q.id !== quest.id && q.area === quest.area)) {
    candidates.push(...NUANCE_POOLS.area);
  }
  if ((quest.tags && quest.tags.length > 0) || day >= 2) {
    candidates.push(...NUANCE_POOLS.hazard);
  }

  const seed = `${day}:${quest.id}:${quest.area}:${quest.rank}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return candidates[hash % candidates.length];
}

const TEMPLATES = [
  { title: "北坑道：トロッコ軌道確認", area: "北坑道", client: "採掘組合・書記官", rank: "D", reward: 45, text: "一、標記の件。軌道周辺の安全確認。至急手配ありたし。", tags: [] },
  { title: "港湾：夜間倉庫の見回り", area: "港湾", client: "旧港湾組合・連絡係", rank: "D", reward: 50, text: "頼む、税関裏桟橋の見回りをしてくれ。こっちは手が足りねえんだ。", tags: ["dark"] },
  { title: "教会区：地下書庫の点検", area: "教会区", client: "教会区評議会・管理人", rank: "C", reward: 65, text: "地下書庫の蔵書点検。鏡を背にして作業するよう申し送りがある。", tags: ["curse"] },
  { title: "旧市街：古市場跡の巡回", area: "旧市街", client: "旧市街自治会・書記官", rank: "E", reward: 35, text: "古市場跡の荷の無事を確認してもらいたい。距離は徒歩十五分ほどだ。", tags: [] },
  { title: "北坑道：深層坑道の排気弁", area: "北坑道", client: "採掘組合・技師長", rank: "B", reward: 85, text: "ガス溜まりの恐れあり。高圧弁の封印解除と再封蝋を急ぐ。", tags: ["poison", "boss"] },
  { title: "港湾：沈没荷の引き揚げ", area: "港湾", client: "マルコ商会・代理", rank: "C", reward: 95, text: "破格の謝礼を出す。潮が引く前に木箱をすべて引き上げてくれ。", tags: ["dark", "boss"] },
];

export function generateDayQuests(day = 1, modeId = "main", cfg = ASSESSMENT_RANKS[0], eye = 0) {
  const pool = [...TEMPLATES].sort(() => Math.random() - 0.5);
  const picked = pool.slice(0, 4);
  const dupCode = `${day}04`;

  return picked.map((tpl, idx) => {
    const areaObj = AREAS.find((a) => a.id === tpl.area) || AREAS[0];
    const isDupFake = day >= 2 && idx === 1;
    const isDupReal = day >= 2 && idx === 3;
    const isBait = day >= 3 && idx === 2 && modeId === "main";
    const isShady = isDupFake || tpl.client.includes("旧港湾") || tpl.client.includes("マルコ商会");

    const codeArea = isDupFake ? "K" : areaObj.code;
    const serial = isDupFake || isDupReal ? dupCode : `${day}${10 + idx}`;
    const sealVariant = isDupFake ? "upside_down" : idx === 0 && day >= 4 ? "tilt" : "normal";

    const anomalies = {};
    if (isDupFake || isDupReal) {
      anomalies.header_stamp = {
        kind: isDupFake ? "shady" : "contradiction",
        memo: isDupFake ? `控番号 ${dupCode} が別票と重複（複写の疑い）` : `控番号 ${dupCode} の重複元を確認`,
      };
    }
    if (tpl.client.includes("旧港湾")) {
      anomalies.client = { kind: "shady", memo: "失効名義の印影が混ざっている" };
    }
    if (sealVariant !== "normal") {
      anomalies.seal = { kind: "shady", sealVariant, memo: SEAL_ANOMALIES[sealVariant]?.memo || "封蝋に違和感" };
    }
    if (tpl.tags.length > 0) {
      anomalies.body = { kind: "hazard", tags: tpl.tags, memo: `本文から危険兆候（${tpl.tags.join("・")}）` };
    }

    const rankBoost = cfg.rank >= 4 ? 1 : 0;
    const rewardBonus = eye >= 2 ? 10 : 0;

    return {
      id: `d${day}_q${idx + 1}_${tpl.area}`,
      title: tpl.title,
      area: tpl.area,
      areaCode: areaObj.code,
      areaDisplay: areaObj.label,
      dateDisplay: `${day}日目`,
      headerStamp: `第7窓口・控-${codeArea}-${serial}`,
      headerAnom: isDupFake,
      serialDupCode: isDupFake || isDupReal ? dupCode : null,
      serialDupRole: isDupFake ? "fake" : isDupReal ? "real" : null,
      serialDupResolved: false,
      serialTamperIdx: -1,
      statusStamp: null,
      client: tpl.client,
      clientStamp: tpl.client.includes("旧港湾") ? "旧港湾組合" : tpl.area,
      rank: rankBoost && tpl.rank === "D" ? "C" : tpl.rank,
      reward: tpl.reward + rewardBonus,
      rewardDisplaySuffix: "G",
      rewardTamperIdx: -1,
      rewardFootnote: null,
      sealVariant,
      text: tpl.text,
      isFinal: day === 7 && idx === 0,
      isBait,
      baitRevealed: false,
      trueBaitRank: "E",
      trueBaitReward: 30,
      tags: tpl.tags,
      revealedTags: [],
      isShady,
      shadyMemo: anomalies.header_stamp?.memo || anomalies.client?.memo || null,
      shadyRevealed: false,
      inspected: false,
      inspectedStamp: null,
      anomalies,
      foundZones: [],
      missCount: 0,
      missedZones: [],
      assignedIds: [],
      supplies: [],
      preppedTag: null,
      declined: false,
    };
  });
}
