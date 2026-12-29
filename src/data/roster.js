import { AREAS, DANGER_TAGS, pick, randInt, rankVal } from "./quests";

export const HIDDEN_TRAITS = {
  hidden_ace: { label: "隠れ実力者", kind: "good" },
  local_sense: { label: "現場勘", kind: "good" },
  connected: { label: "顔利き", kind: "good" },
  guardian: { label: "守り手", kind: "good" },
  caring: { label: "相棒思い", kind: "good" },
  thrifty: { label: "倹約家", kind: "good" },
  pro_finisher: { label: "仕事人", kind: "good" },
  late_bloom: { label: "大器晩成", kind: "good" },
  iron_lungs: { label: "タフ", kind: "good" },
  lone_wolf: { label: "一匹狼", kind: "quirk" },
  perfectionist: { label: "神経質", kind: "quirk" },
  fraud: { label: "ランク詐称", kind: "bad" },
  old_wound: { label: "古傷・持病", kind: "bad" },
  sticky: { label: "手癖が悪い", kind: "bad" },
  collusion: { label: "商会の内通", kind: "bad" },
};

const CURATED_ADV_NAMES = [
  "ミユ", "リナ", "セシル", "イリス", "カイン", "バルド", "ガレス", "ドラン",
  "アルト", "フィーネ", "ノア", "レオン", "クララ", "ハルト", "ルカ", "ソフィ",
  "エマ", "ダリウス", "ニナ", "ベック", "リーゼ", "カイル", "アニカ", "ヨハン",
  "ミレイ", "テオ", "エレナ", "バルト", "ユナ", "ロラン", "フリーダ", "グレン",
  "ラナ", "ヘクター", "シルヴィ", "モーリス", "パメラ", "アルヴィン", "ネリー", "ジェイク",
  "コルネ", "ドミニク", "アシュ", "ティナ", "ヴァイン", "ギル", "セオ", "カミーユ",
  "ルーカス", "マルタ", "オスカー", "リディア", "ヴィクトル", "ハンナ", "エリック", "サラ",
  "ブルーノ", "アリス", "フェリクス", "マリア", "サイモン", "ノエル", "エルザ", "ラルフ",
  "シェリー", "クルト", "ベラ", "ヒューゴ", "ミア", "ダンテ", "イヴ", "トビアス",
];

const NPC_BANNED_NAMES = new Set(["クロエ", "セドリック", "ヴァルド", "マルコ", "レオンハルト"]);

const NAME_HEADS = [
  "ア", "イ", "エ", "オ", "カ", "キ", "ク", "ケ", "コ", "サ", "シ", "ス", "セ", "ソ",
  "タ", "チ", "テ", "ト", "ナ", "ニ", "ノ", "ハ", "ヒ", "フ", "ヘ", "マ", "ミ", "メ",
  "モ", "ラ", "リ", "ル", "レ", "ロ", "ヴァ", "ヴィ", "フェ", "フィ", "シェ", "ジュ",
];
const NAME_MIDS = [
  "ル", "リ", "ラ", "レ", "ロ", "ン", "ス", "ト", "ド", "ナ", "ニ", "ネ", "ノ", "マ",
  "ミ", "カ", "ク", "グ", "バ", "ベ", "シ", "ジ", "テ", "デ",
];
const NAME_TAILS = [
  "ト", "ド", "ル", "ン", "ス", "ア", "ナ", "ラ", "リ", "カ", "ク", "タ", "ダ", "ネ",
  "ノ", "ミ", "ヤ", "ロ", "ヴ", "フ", "ゼ", "サ",
];

export function generateUniqueAdvName(usedSet) {
  for (let attempt = 0; attempt < 40; attempt++) {
    let name = "";
    if (Math.random() < 0.58) {
      name = pick(CURATED_ADV_NAMES);
    } else {
      const h = pick(NAME_HEADS);
      const t = pick(NAME_TAILS);
      const useMid = Math.random() < 0.65;
      const m = useMid ? pick(NAME_MIDS) : "";
      name = `${h}${m}${t}`;
      if (name.length < 2 || name.length > 5) continue;
      if (/[ッー]{2}|^ン|ンン/.test(name)) continue;
    }
    if (!NPC_BANNED_NAMES.has(name) && !usedSet.has(name)) {
      usedSet.add(name);
      return name;
    }
  }
  const fallback = `冒険者${usedSet.size + 1}`;
  usedSet.add(fallback);
  return fallback;
}

const ROLE_BY_TRAIT = {
  "対強": ["剣", "盾", "斧", "槍", "騎", "拳"],
  "毒耐": ["薬", "調", "採", "医", "猟"],
  "暗視": ["斥", "弓", "影", "灯", "罠"],
  "浄化": ["祈", "封", "術", "鐘", "詠"],
};

const ADV_VOICE_PACKS = [
  { base: "「盾も刃も整えてある。任せてくれ」", duo: "「この二人なら負ける気がしないな！」" },
  { base: "「そういう現場は慣れてるの。任せて」", duo: "「息はぴったりよ。さっさと片付けましょ」" },
  { base: "「裏道と気配読みなら、俺の庭みたいなもんだ」", duo: "「背中を預けられる相手がいると楽だな」" },
  { base: "「務めは丁寧に果たします。お任せください」", duo: "「お互いに支え合えば、きっと大丈夫です」" },
  { base: "「手強い獲物ほど腕が鳴るってもんだ」", duo: "「へっ、こいつと組むなら大暴れできるぜ！」" },
  { base: "「危ない橋ほど、下調べがモノを言うぞ」", duo: "「相棒と組むときは抜かりなくいくさ」" },
  { base: "「報酬に見合う仕事はきっちりやってみせる」", duo: "「この組み合わせなら報酬以上の成果を出せるな」" },
  { base: "「よし、気合い入れて行ってきます！」", duo: "「一緒なら心強いです！ 頑張りましょう！」" },
];

const PAIR_RELATIONS = ["相棒", "師弟", "腐れ縁", "元同僚"];
const RANK_FEE_RANGE = { E: [5, 7], D: [8, 12], C: [12, 16], B: [18, 23], A: [25, 30] };

export function buildCampaignCast(moleCount = 1) {
  const usedNames = new Set();
  const primaryTraits = ["毒耐", "暗視", "浄化", "対強"].sort(() => Math.random() - 0.5);
  const reserveTraits = ["毒耐", "暗視", "浄化", "対強"].sort(() => Math.random() - 0.5).slice(0, 2);
  const allPrimary = [...primaryTraits, ...reserveTraits];

  const coreRankTemplate = pick([
    ["E", "D", "C", "B"],
    ["D", "D", "C", "B"],
    ["E", "C", "C", "B"],
    ["D", "C", "C", "B"],
  ]).sort(() => Math.random() - 0.5);
  const reserveRankTemplate = pick([
    ["C", "A"],
    ["B", "A"],
    ["B", "B"],
  ]).sort(() => Math.random() - 0.5);
  const rankList = [...coreRankTemplate, ...reserveRankTemplate];

  const goods = [
    "hidden_ace", "local_sense", "connected", "guardian", "caring",
    "thrifty", "pro_finisher", "late_bloom", "iron_lungs",
  ].sort(() => Math.random() - 0.5);
  const quirks = ["lone_wolf", "perfectionist"].sort(() => Math.random() - 0.5);
  const bads = ["fraud", "old_wound", "sticky"].sort(() => Math.random() - 0.5);
  const moles = Array.from({ length: Math.min(2, moleCount) }, () => "collusion");
  const poolHidden = [
    ...moles,
    goods[0],
    goods[1],
    Math.random() < 0.65 ? quirks[0] : goods[2],
    bads[0],
    Math.random() < 0.5 ? goods[3] : null,
  ].slice(0, 6).sort(() => Math.random() - 0.5);

  // Eランクはランク詐称（-2）が下限1に張り付いて無意味になるため、D以上の枠と入れ替える
  const fraudIdx = poolHidden.indexOf("fraud");
  if (fraudIdx !== -1 && rankList[fraudIdx] === "E") {
    const swapIdx = rankList.findIndex(
      (r, i) => i !== fraudIdx && r !== "E" && poolHidden[i] !== "collusion"
    );
    if (swapIdx !== -1) {
      const tmp = poolHidden[swapIdx];
      poolHidden[swapIdx] = poolHidden[fraudIdx];
      poolHidden[fraudIdx] = tmp;
    }
  }

  const areaIds = AREAS.map((a) => a.id);
  const members = allPrimary.map((pTrait, idx) => {
    const name = generateUniqueAdvName(usedNames);
    const rank = rankList[idx];
    const [fLo, fHi] = RANK_FEE_RANGE[rank];
    const dualChance = idx >= 4 ? 0.65 : rank === "B" ? 0.45 : rank === "C" ? 0.28 : 0.1;
    const traits = [pTrait];
    if (Math.random() < dualChance) {
      const second = pick(["毒耐", "暗視", "浄化", "対強"].filter((t) => t !== pTrait));
      traits.push(second);
    }
    const voice = pick(ADV_VOICE_PACKS);
    return {
      id: `adv_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      role: pick(ROLE_BY_TRAIT[pTrait]),
      rank,
      fee: randInt(fLo, fHi) + (traits.length > 1 ? 2 : 0),
      traits,
      home: pick(areaIds),
      pair: null,
      pairLabel: null,
      line: voice.base,
      duoLine: voice.duo,
      hidden: poolHidden[idx],
      inspected: false,
      status: "fresh",
      trust: 0,
      guardianUsed: false,
      lastOutcome: null,
      treatedByPotion: false,
    };
  });

  const pIdxA = randInt(0, 3);
  const pIdxB = pick([0, 1, 2, 3, 4, 5].filter((i) => i !== pIdxA));
  const rel = pick(PAIR_RELATIONS);
  members[pIdxA].pair = members[pIdxB].id;
  members[pIdxA].pairLabel = rel;
  members[pIdxB].pair = members[pIdxA].id;
  members[pIdxB].pairLabel = rel;

  return {
    roster: members,
    coreIds: members.slice(0, 4).map((m) => m.id),
    reserveIds: members.slice(4, 6).map((m) => m.id),
  };
}

export function getAdvMemoryLine(adv, partner) {
  if (adv.status === "injured") return "「……悪い、まだ傷が痛む。気付け薬湯か、一日休ませてくれ」";
  if (adv.treatedByPotion) return "「あの薬湯、助かった。今日の仕事で借りは返すよ」";
  if (adv.lastOutcome === "injured") return "「……おい、今日は無茶させんなよ。まだ少し疼くんだ」";
  if (adv.lastOutcome === "baited") return "「……ちっ、さっきのは完全に空振りだったな。次は見極めてくれよ」";
  if (partner && adv.pair === partner.id) return adv.duoLine || "「この二人なら負ける気がしないな！」";
  if (adv.trust >= 3) return "「あんたの窓口なら背中を預けられる。思い切りやろうぜ」";
  if (adv.lastOutcome === "great") return "「前回の見立て、見事だったぜ。今日も乗ってやるよ」";
  if (adv.status === "tired") return "「昨日の疲れが少し残ってるが……まあ、やれるさ」";
  return adv.line;
}

export function evaluateParty(q, advs, relics) {
  if (!advs.length) return null;
  const activeTags = q.tags.filter((t) => t !== q.preppedTag);
  const unhandled = activeTags.filter((t) => !advs.some((a) => a.traits.includes(DANGER_TAGS[t].trait)));
  const effRanks = advs.map((a) => {
    let r = rankVal(a.rank);
    if (a.hidden === "hidden_ace") r += 2;
    if (a.hidden === "fraud") r = Math.max(1, r - 2);
    if (a.status === "tired") r = Math.max(1, r - 1);
    return r;
  });
  const mainR = Math.max(...effRanks);
  const partnerBonus = advs.length >= 2 ? Math.max(1, Math.floor(Math.min(...effRanks) / 2)) : 0;
  let synergy = advs.length >= 2 ? 1 + (relics.includes("rulebook") ? 1 : 0) : 0;
  if (advs.length >= 2 && advs.some((a) => a.hidden === "caring")) synergy += 1;
  const isBondedPair = advs.length >= 2 && advs[0].pair === advs[1].id;
  if (isBondedPair) synergy += 1;

  let bonus = 0;
  let pen = 0;
  let collusion = false;
  let sticky = false;
  let connected = false;
  let proFinisher = false;

  advs.forEach((a) => {
    if (a.hidden === "local_sense" && a.home === q.area) bonus += 1;
    if (a.hidden === "late_bloom" && a.trust >= 2) bonus += a.trust >= 3 ? 2 : 1;
    if (a.hidden === "lone_wolf") {
      if (advs.length === 1) bonus += 1;
      else pen += 1;
    }
    if (a.hidden === "perfectionist") {
      if (q.inspected) bonus += 1;
      else pen += 1;
    }
    if (a.hidden === "pro_finisher") proFinisher = true;
    if (a.hidden === "old_wound" && (activeTags.includes("strong") || activeTags.length >= 2)) pen += 2;
    if (a.hidden === "sticky") sticky = true;
    if (a.hidden === "connected") connected = true;
    if (a.hidden === "collusion" && q.isShady) collusion = true;
  });

  const gear = q.supplies.includes("gear") ? 2 : 0;
  const tonic = q.supplies.includes("tonic_buff") ? 1 : 0;
  const trustBonus = advs.some((a) => a.trust >= 3) ? 1 : 0;
  const V = mainR + partnerBonus + synergy + bonus + gear + tonic + trustBonus;
  const T = rankVal(q.rank) + unhandled.length * 2 + pen;

  return {
    margin: collusion ? -9 : V - T,
    collusion,
    sticky,
    connected,
    proFinisher,
    isBondedPair,
    hasHush: q.supplies.includes("hush"),
    hasGuardian: advs.some((a) => a.hidden === "guardian" && !a.guardianUsed),
    noPartnerFatigue: advs.some((a) => a.hidden === "caring"),
    caringIds: advs.filter((a) => a.hidden === "caring").map((a) => a.id),
    noSelfFatigue: q.supplies.includes("tonic_buff"),
  };
}
