import { AREAS, DANGER_TAGS, pick, randInt, rankVal } from "./quests";

// 冒険者の昇格順（通常昇格はAまで／A冒険者がSランク依頼突破時のみSへ特別昇格）
export const ADV_RANK_ORDER = ["E", "D", "C", "B", "A", "S"];
export const RANK_UP_NEED = { E: 2, D: 3, C: 4, B: 5, A: 0, S: 0 };

// 依頼ランク別の必要戦力（硬派査定：E:1 / D:2 / C:3 / B:6 / A:9 / S:12）
export const QUEST_RANK_TARGETS = { E: 1, D: 2, C: 3, B: 6, A: 9, S: 12 };
export const MAX_PASSIVE_BONUS = 3;
export function questRankTarget(r) {
  return QUEST_RANK_TARGETS[r] ?? rankVal(r);
}

// 依頼・冒険者で共通使用するランク別カラー
export const RANK_STYLES = {
  E: {
    dark: "bg-[#3f3a36] text-[#d6cfc7] border border-[#6b635b]/70",
    paper: "bg-[#6b635b] text-[#f5ecd7]",
    dot: "bg-[#a8a29e]",
  },
  D: {
    dark: "bg-[#244732] text-[#86efac] border border-[#48a878]/70",
    paper: "bg-[#256d49] text-[#f5ecd7]",
    dot: "bg-[#4ade80]",
  },
  C: {
    dark: "bg-[#1f3b5c] text-[#93c5fd] border border-[#60a5fa]/70",
    paper: "bg-[#254e7a] text-[#f5ecd7]",
    dot: "bg-[#60a5fa]",
  },
  B: {
    dark: "bg-[#44265c] text-[#d8b4fe] border border-[#c084fc]/70",
    paper: "bg-[#5f3382] text-[#f5ecd7]",
    dot: "bg-[#c084fc]",
  },
  A: {
    dark: "bg-[#6e4c13] text-[#fde047] border border-[#facc15]/80",
    paper: "bg-[#b88a3b] text-[#1d1815]",
    dot: "bg-[#facc15]",
  },
  S: {
    dark: "bg-gradient-to-r from-[#8e2a2b] to-[#b88a3b] text-[#fff8e7] border border-[#f5ecd7]/70",
    paper: "bg-gradient-to-r from-[#8e2a2b] to-[#b88a3b] text-[#fff8e7] border border-[#f5ecd7]/70 shadow-sm",
    dot: "bg-[#f87171]",
  },
};

// 信頼度 0〜5 の色・恩恵メタ定義
export const TRUST_META = [
  { level: 0, starCls: "text-[#6a5543]", feeDiscount: 0, upsetRate: 0.0, desc: "信頼 0/5" },
  { level: 1, starCls: "text-[#d98245]", feeDiscount: 0, upsetRate: 0.03, desc: "信頼 1/5（大成功上振れ+3%）" },
  { level: 2, starCls: "text-[#cbd5e1]", feeDiscount: 1, upsetRate: 0.06, desc: "信頼 2/5（雇い代-1G・大成功上振れ+6%）" },
  { level: 3, starCls: "text-[#facc15]", feeDiscount: 1, upsetRate: 0.1, desc: "信頼 3/5（特性開示・雇い代-1G・大成功上振れ+10%）" },
  { level: 4, starCls: "text-[#2dd4bf]", feeDiscount: 2, upsetRate: 0.14, desc: "信頼 4/5（雇い代-2G・大成功上振れ+14%）" },
  {
    level: 5,
    starCls: "text-[#fde047] drop-shadow-[0_0_4px_rgba(250,204,21,0.85)]",
    feeDiscount: 3,
    upsetRate: 0.2,
    desc: "信頼 MAX（戦力+1・大成功+15G※編成内最大1人分・雇い代-3G・上振れ+20%）",
  },
];

export function getAdvTrustMeta(trust = 0) {
  const lv = Math.max(0, Math.min(5, Math.floor(trust || 0)));
  return TRUST_META[lv];
}

export function getAdvTrustFeeDiscount(trust = 0) {
  return getAdvTrustMeta(trust).feeDiscount;
}

/**
 * 冒険者1名の実雇い代と割引内訳を算出する。
 * visibleOnly=true のときは「開示済みの特性」のみ反映（受付画面のリアルタイム表示用）。
 * visibleOnly=false のときは未開示特性も含めて精算計算する（業務報告用）。
 */
export function calcAdvFeeBreakdown(adv, quest = null, partyAdvs = [], relics = [], opts = {}) {
  const { visibleOnly = false } = opts || {};
  if (!adv) return { baseFee: 0, finalFee: 0, discount: 0, parts: [] };
  const baseFee = adv.fee || 0;
  let f = baseFee;
  const parts = [];

  if (adv.hidden === "thrifty" && (!visibleOnly || adv.traitRevealed)) {
    f = Math.max(3, f - 6);
    parts.push("倹約家-6G");
  }

  const effectiveParty = Array.isArray(partyAdvs) && partyAdvs.length > 0 ? partyAdvs : [adv];
  const hasConnectedInParty = effectiveParty.some(
    (m) => m.hidden === "connected" && (!visibleOnly || m.traitRevealed)
  );
  if (hasConnectedInParty && effectiveParty.length >= 2) {
    f = Math.max(3, f - 4);
    parts.push("顔利き-4G");
  }

  if (quest?.area && adv.home && adv.home === quest.area) {
    f = Math.max(3, f - 2);
    parts.push("地元-2G");
  }

  const trustDisc = getAdvTrustFeeDiscount(adv.trust || 0);
  if (trustDisc > 0) {
    f = Math.max(3, f - trustDisc);
    parts.push(`信頼-${trustDisc}G`);
  }

  return {
    baseFee,
    finalFee: f,
    discount: Math.max(0, baseFee - f),
    parts,
  };
}

export function getAdvTrustUpsetRate(trust = 0) {
  return getAdvTrustMeta(trust).upsetRate;
}

export function calcPartyUpsetChance(margin, advs = [], q = null) {
  if (!Array.isArray(advs) || advs.length === 0) return 0;
  if (margin !== 0 && margin !== 1) return 0;
  const total = advs.reduce((sum, a) => {
    const homeBonus = q?.area && a.home === q.area ? 0.05 : 0;
    return sum + getAdvTrustUpsetRate(a.trust || 0) + homeBonus;
  }, 0);
  if (margin === 1) return Math.min(0.35, total);
  return Math.min(0.15, total / 2);
}

export function calcRankExpGain(adv, q, isGreat = false, partySize = 1) {
  if (!adv || adv.rank === "A" || adv.rank === "S") return 0;
  const qRank = q?.isBait && q?.baitType === "boost" && q?.trueBaitRank ? q.trueBaitRank : q?.rank;
  const isHigherRank = Boolean(qRank && rankVal(qRank) > rankVal(adv.rank));
  // 格上ボーナス(+2pt)は大成功または単独突破時のみ（通常成功の相乗りキャリーは+1pt）
  const base = isHigherRank && (isGreat || partySize === 1) ? 2 : 1;
  return base + (adv.hidden === "fast_learner" ? 1 : 0);
}

export function applyAdvRankUp(adv, expGain = 0, q = null) {
  if (!adv) {
    return { rank: "E", rankExp: 0, fee: 10, promoted: false, isLegendPromotion: false, fromRank: "E", toRank: "E" };
  }
  // Aランク冒険者が実ランクSの依頼（罠陽動を除く）をクリアしたときのみ S へ特別昇格
  if (adv.rank === "A") {
    const isTrapBait = Boolean(q?.isBait && q?.baitType !== "boost");
    const effQuestRank = q?.isBait && q?.baitType === "boost" && q?.trueBaitRank ? q.trueBaitRank : q?.rank;
    if (!isTrapBait && effQuestRank === "S") {
      return {
        rank: "S",
        rankExp: 0,
        fee: (adv.fee || 34) + 4,
        promoted: true,
        isLegendPromotion: true,
        fromRank: "A",
        toRank: "S",
      };
    }
    return { rank: "A", rankExp: 0, fee: adv.fee, promoted: false, isLegendPromotion: false, fromRank: "A", toRank: "A" };
  }
  if (adv.rank === "S") {
    return { rank: "S", rankExp: 0, fee: adv.fee, promoted: false, isLegendPromotion: false, fromRank: "S", toRank: "S" };
  }
  const idx = ADV_RANK_ORDER.indexOf(adv.rank);
  const maxPointIdx = ADV_RANK_ORDER.indexOf("A");
  if (idx === -1 || idx >= maxPointIdx || expGain <= 0) {
    return { rank: adv.rank, rankExp: 0, fee: adv.fee, promoted: false, isLegendPromotion: false, fromRank: adv.rank, toRank: adv.rank };
  }
  const need = RANK_UP_NEED[adv.rank] || 2;
  const total = (adv.rankExp || 0) + expGain;
  if (total >= need) {
    const nextRank = ADV_RANK_ORDER[idx + 1];
    const nextNeed = RANK_UP_NEED[nextRank] || 0;
    const leftover = nextNeed > 0 ? Math.min(nextNeed - 1, Math.max(0, total - need)) : 0;
    return {
      rank: nextRank,
      rankExp: leftover,
      fee: (adv.fee || 10) + 4,
      promoted: true,
      isLegendPromotion: false,
      fromRank: adv.rank,
      toRank: nextRank,
    };
  }
  return { rank: adv.rank, rankExp: total, fee: adv.fee, promoted: false, isLegendPromotion: false, fromRank: adv.rank, toRank: adv.rank };
}

// 調整済み・隠れ特性10種（すべてプラス特性／内通フラグ isMole と得意区域 home は別枠管理）
export const HIDDEN_TRAITS = {
  hidden_ace: { label: "隠れ実力者", kind: "good", desc: "格上案件（依頼ランク＞自分）に挑むとき戦力+2" },
  caring: { label: "仲間思い", kind: "good", desc: "二人組で連携+1＆大成功時は相方の疲労を防ぐ" },
  late_bloom: { label: "大器晩成", kind: "good", desc: "信頼3で戦力+1、信頼5でさらに+1（最大+2）" },
  fast_learner: { label: "早熟", kind: "good", desc: "依頼成功時の昇格進捗が常に+1される（素早く昇格）" },
  iron_lungs: { label: "タフ", kind: "good", desc: "大成功なら疲労せず、成功でも疲れにくい" },
  pro_finisher: { label: "仕事人", kind: "good", desc: "大成功時に報奨金+20Gが上乗せされる" },
  thrifty: { label: "倹約家", kind: "good", desc: "雇い代が一律6G引きになる（下限3G）" },
  connected: { label: "顔利き", kind: "good", desc: "二人組で出ると全員の雇い代が4G引き" },
  lone_wolf: { label: "一匹狼", kind: "good", desc: "単独派遣なら戦力+1（二人組でもペナルティなし）" },
  perfectionist: { label: "几帳面", kind: "good", desc: "検分済みの依頼なら戦力+1（未検分でもペナルティなし）" },
};

const PERSONA_NAME_POOLS = {
  m_bold: [
    "ガレス", "バルド", "ドラン", "ダリウス", "バルト", "グレン", "ヘクター",
    "モーリス", "ギル", "ブルーノ", "ラルフ", "ダンテ", "ハルト", "ベック",
  ],
  m_cool: [
    "セシル", "カイン", "レオン", "カイル", "ロラン", "ジェイク", "ヴァイン",
    "セオ", "ヴィクトル", "エリック", "クルト", "ヒューゴ", "アシュ",
  ],
  m_earnest: [
    "アルト", "ノア", "ルカ", "テオ", "ヨハン", "アルヴィン", "ルーカス",
    "オスカー", "サイモン", "フェリクス", "トビアス", "ドミニク", "コルネ",
  ],
  f_ane: [
    "リナ", "リーゼ", "フリーダ", "シルヴィ", "パメラ", "カミーユ", "リディア",
    "エルザ", "シェリー", "イヴ", "エレナ", "ラナ",
  ],
  f_polite: [
    "イリス", "フィーネ", "クララ", "ソフィ", "エマ", "アニカ", "ネリー",
    "マルタ", "ハンナ", "サラ", "マリア", "ノエル",
  ],
  f_bright: [
    "ミユ", "ニナ", "ミレイ", "ユナ", "ティナ", "アリス", "ベラ",
    "ミア", "ルナ", "コレット", "ナナ", "ロゼ", "アイリ",
  ],
};

const ALL_CURATED_IDENTITIES = Object.entries(PERSONA_NAME_POOLS).flatMap(([persona, names]) =>
  names.map((name) => ({ name, persona }))
);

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

export function generateUniqueAdvIdentity(usedSet, preferredPersonas = null) {
  const curatedPool = Array.isArray(preferredPersonas) && preferredPersonas.length
    ? ALL_CURATED_IDENTITIES.filter((x) => preferredPersonas.includes(x.persona))
    : ALL_CURATED_IDENTITIES;

  for (let attempt = 0; attempt < 50; attempt++) {
    if (curatedPool.length && Math.random() < 0.72) {
      const picked = pick(curatedPool);
      if (!NPC_BANNED_NAMES.has(picked.name) && !usedSet.has(picked.name)) {
        usedSet.add(picked.name);
        return { name: picked.name, persona: picked.persona };
      }
    } else if (!preferredPersonas) {
      const h = pick(NAME_HEADS);
      const t = pick(NAME_TAILS);
      const useMid = Math.random() < 0.65;
      const m = useMid ? pick(NAME_MIDS) : "";
      const name = `${h}${m}${t}`;
      if (name.length < 2 || name.length > 5) continue;
      if (/[ッー]{2}|^ン|ンン/.test(name)) continue;
      if (!NPC_BANNED_NAMES.has(name) && !usedSet.has(name)) {
        usedSet.add(name);
        return { name, persona: "n_calm" };
      }
    }
  }
  const fallback = `冒険者${usedSet.size + 1}`;
  usedSet.add(fallback);
  return { name: fallback, persona: "n_calm" };
}

export function generateUniqueAdvName(usedSet) {
  return generateUniqueAdvIdentity(usedSet).name;
}

const ROLE_BY_TRAIT = {
  "対強": ["剣", "盾", "斧", "槍", "騎", "拳"],
  "毒耐": ["薬", "調", "採", "医", "猟"],
  "暗視": ["斥", "弓", "影", "灯", "罠"],
  "浄化": ["祈", "封", "術", "鐘", "詠"],
};

const PAIR_RELATIONS = ["盟友", "師弟", "腐れ縁", "元同僚"];
const RANK_FEE_RANGE = { E: [8, 11], D: [13, 18], C: [20, 26], B: [28, 35], A: [38, 46] };

const PERSONA_VOICES = {
  m_bold: {
    base: [
      "「盾も刃も整えてある。任せてくれ！」",
      "「手強い現場ほど腕が鳴るってもんだぜ」",
      "「よしきた、一丁ドカンと片付けてやろうか」",
      "「報酬に見合う仕事はきっちりやってみせるぜ」",
    ],
    duo: [
      "「へっ、こいつと組むなら負ける気がしねえな！」",
      "「背中を預けられる奴が隣なら、怖いもんなしだぜ」",
      "「よし、いつもの呼吸で一気に押し切るぞ！」",
    ],
    partnered: [
      "「おう、二人なら心強いな。足並み揃えていくぜ」",
      "「前衛は任せろ。危なくなったらすぐ合図してくれよ」",
      "「組んで動くなら手早く済ませられるな。行こうぜ」",
    ],
    injured: [
      "「……悪ぃ、まだ傷が疼くんだ。薬湯か、一日休ませてくれ」",
      "「ちっ、この傷じゃ本調子が出ねえ。今日は無理できんぞ」",
    ],
    tired: [
      "「昨日の疲れが少し残ってるが……ま、気合いでやれるさ」",
      "「肩が少し重いがな、休んでる暇もねえか」",
      "「連勤は堪えるな……あんまり無茶な現場じゃなきゃいいが」",
    ],
    treated: [
      "「あの薬湯、効いたぜ！ 今日の仕事で借りは返してやるよ」",
      "「体が一気に軽くなったな。助かったぜ、窓口さん！」",
    ],
    trustMax: [
      "「あんたの窓口なら背中を預けられる。思い切り暴れてくるぜ！」",
      "「あんたの見立てに外れはねえ。安心して送り出しな」",
      "「第七窓口の看板に泥は塗らねえよ。任せとけ！」",
    ],
    lastGreat: [
      "「前回の見立て、見事だったぜ。今日もノッてきたな！」",
      "「この前の大成功で調子が上がってるんだ。次も頼むぜ」",
    ],
    lastBaited: [
      "「……ちっ、さっきのは完全に空振りだったな。次は見極めてくれよ」",
      "「あんな釣り案件に引っ張られるのはもう御免だぜ」",
    ],
    lastInjured: [
      "「……おい、今日は無茶させんなよ。まだ古傷が疼くんだ」",
      "「この前みてえな修羅場は勘弁してくれよな」",
    ],
    tonicHeal: [
      "「おう、助かったぜ！ これで今日も現場へ飛び出せるな！」",
      "「苦いが効くなぁ！ よし、これで万全だ！」",
    ],
    hints: {
      lone_wolf_duo: [
        "「……誰かと組むのは、あまり性に合わねえんだがな」",
        "「足並み揃えるのは苦手なんだよな……まあ、従うが」",
      ],
      lone_wolf_solo: ["「おう、一人で行けるならそのほうが気楽でいいぜ」"],
      perfectionist_uninspected: [
        "「……おい、この控えって本当に見落としはねえんだろうな？」",
        "「なんだか印の乾き方が気になるな……ちゃんと調べたのか？」",
      ],
      perfectionist_inspected: ["「きっちり裏取りが済んでるなら文句なしだ。行ってくるぜ」"],
      local_sense: [
        "「おっ、この区画か。裏道なら目を瞑っていても歩けるぜ」",
        "「地元みたいなもんだ。抜け道も番人の顔も頭に入ってるぞ」",
      ],
      local_tired: [
        "「ちょいと疲れは残ってるがな……地元なら裏道だらけだ、普段どおり動けるぜ！」",
        "「今日は少し肩が重いが、ここなら俺の庭みてえなもんだ。心配すんな！」",
      ],
      hidden_ace: [
        "「へっ、格上だろうと肩慣らしにもならねえな。任せとけ」",
        "「表のランクほどヤワじゃねえよ。きっちり片付けてくるぜ」",
      ],
      fast_learner: ["「場数を踏むほどコツが掴めてくるぜ。すぐ一回りデカくなってやるよ！」"],
      caring: ["「隣に無理はさせねえよ。ペースはこっちで合わせてやるさ」"],
      thrifty: ["「雇い代は色をつけなくていいぜ。俺は安月給で十分だ」"],
      pro_finisher: ["「やるからには文句なしの満点仕上げで持ち帰ってやるぜ」"],
      iron_lungs: ["「連日でもへっちゃらだぜ。体力だけは誰にも負けねえからな」"],
      connected: ["「この辺に顔が利く馴染みが多くてな。段取りは安く上げられるぜ」"],
      late_bloom: ["「最近ようやく身体が馴染んできたぜ。今なら一皮むけた仕事ができるな」"],
    },
    sense: {
      poison: "「……ん？ この紙、なんだか変に酸っぱい匂いがしねえか？」",
      dark: "「妙に影の濃い現場っぽいな……角灯の油、多めに持ってくか」",
      curse: "「……おい、さっきから妙に背筋が冷えるんだが、気のせいか？」",
      strong: "「ずいぶん荒っぽい気配がする票だな……鉄盾の留め具、見直しとくか」",
    },
  },

  m_cool: {
    base: [
      "「裏道と気配読みなら、俺の庭みたいなもんだ」",
      "「危ない橋ほど、下調べがモノを言うさ」",
      "「了解した。手際よく済ませて戻る」",
      "「段取りは頭に入った。余計な手間はかけないさ」",
    ],
    duo: [
      "「こいつと組むときは抜かりなくいける。任せろ」",
      "「合図はいらない。互いの動きは分かりきってるからな」",
      "「この組み合わせなら、まず外すことはないさ」",
    ],
    partnered: [
      "「二人組か。死角を補い合えるなら悪くない」",
      "「背後は見ておく。そっちは正面に集中してくれ」",
      "「無理のない連携でいこう。無駄足は踏まないさ」",
    ],
    injured: [
      "「……悪い、まだ傷が塞がりきっていない。薬湯か休養が必要だ」",
      "「この状態では足手まといになる。一日休ませてくれ」",
    ],
    tired: [
      "「少し疲れが溜まってるな……判断が鈍らなければいいが」",
      "「連日の出動は堪える。まあ、こなせないほどじゃないが」",
      "「万全ではないな。できれば軽めの段取りにしてくれ」",
    ],
    treated: [
      "「あの薬湯はよく効いた。これで視界も冴えてる」",
      "「借りを作ったな。今日の成果で返すとしよう」",
    ],
    trustMax: [
      "「あんたの判断なら信用してる。余計な詮索なしで動くさ」",
      "「第七窓口のやり方は嫌いじゃない。きっちり結果を出してくる」",
      "「あんたが選んだ票なら、筋は通ってるんだろう。行ってくる」",
    ],
    lastGreat: [
      "「前回の配役は的確だったな。今日も同じ調子で頼む」",
      "「いい流れだ。この調子なら今日も綺麗に抜けるさ」",
    ],
    lastBaited: [
      "「……さっきのは見え透いた陽動だったな。次は頼むぞ」",
      "「無駄足を踏まされるのは好きじゃない。見極めてくれ」",
    ],
    lastInjured: [
      "「……前回の傷がまだ少し残ってる。無茶な配置は勘弁してくれ」",
      "「手痛い目を見た直後だ。今日は堅実にいきたい」",
    ],
    tonicHeal: [
      "「助かった……これで今日も現場に出られる」",
      "「随分と効く薬湯だな。礼を言う」",
    ],
    hints: {
      lone_wolf_duo: [
        "「……二人組か。本当は一人で動くほうが性に合うんだがな」",
        "「他人に歩調を合わせるのはあまり得意じゃないんだが……」",
      ],
      lone_wolf_solo: ["「単独か。気を遣わずに済む分、動きやすいな」"],
      perfectionist_uninspected: [
        "「……この控え、細部まで確認は済んでるんだろうな？」",
        "「未検分のまま送り出されるのは、どうにも落ち着かないな」",
      ],
      perfectionist_inspected: ["「書類の裏が取れてるなら問題ない。綺麗に片付けてくるさ」"],
      local_sense: [
        "「その区画なら地理は頭に入ってる。近道を使わせてもらうさ」",
        "「馴染みの場所だな。見張りの死角もだいたい覚えてる」",
      ],
      local_tired: [
        "「少し疲れは残っているが……地元なら勝手が分かる。動きは鈍らないさ」",
        "「連勤の疲労はあるが、見慣れた区画だ。普段どおり片付けて戻る」",
      ],
      hidden_ace: [
        "「格上の難度でも問題ない。表の査定ほど手間取らないさ」",
        "「見た目のランクよりはやれるつもりだ。安心していい」",
      ],
      fast_learner: ["「現場の勘所はすぐ覚えるほうだ。次の等級もそう遠くないさ」"],
      caring: ["「相方がバテないように段取りを組むさ。任せておけ」"],
      thrifty: ["「雇い代は控えめで構わない。余計な贅沢はしない主義なんでな」"],
      pro_finisher: ["「仕事は美しく終えるのが流儀だ。満額狙いでいくさ」"],
      iron_lungs: ["「この程度で息は上がらない。明日も続けて出られるさ」"],
      connected: ["「現地に顔が利く伝手がある。経費は少し浮かせられるはずだ」"],
      late_bloom: ["「あんたの下で動くうちに、だいぶ勘が研ぎ澄まされてきたな」"],
    },
    sense: {
      poison: "「……妙だな。この羊皮紙、かすかに薬品の匂いが移ってないか？」",
      dark: "「明かりが通りにくそうな場所だな。予備の火種を詰めていくか」",
      curse: "「……気配が少し重たいな。塩くらいは懐に入れておいたほうがいいか」",
      strong: "「ただの雑用じゃなさそうな空気だな……装備を厚めにしておくか」",
    },
  },

  m_earnest: {
    base: [
      "「承知しました。手順どおり丁寧に務めてきます」",
      "「お任せください。遅れのないよう行ってまいります」",
      "「よし、気合いを入れて行ってきます！」",
      "「いただいた条件は把握しました。しっかりやり遂げます」",
    ],
    duo: [
      "「一緒なら心強いです！ お互いに支え合っていきましょう」",
      "「この組み合わせなら、どんな現場でも乗り越えられます！」",
      "「息を合わせて、きっちり結果を持ち帰りましょう」",
    ],
    partnered: [
      "「二人での任務ですね。連携を大事に動いてきます」",
      "「お相手の方と歩調を合わせて、安全第一で進めます」",
      "「心強い編成ですね。しっかり役目を果たしてきます」",
    ],
    injured: [
      "「すみません、まだ傷が痛んでしまって……薬湯かお休みをいただけますか」",
      "「申し訳ありません、この傷では現場に出られそうにありません……」",
    ],
    tired: [
      "「少し疲れが残っていますが、ご指示なら頑張ります」",
      "「昨日の疲れがまだ少し……無理のない範囲でこなしてきます」",
      "「本調子には一歩及びませんが、気を引き締めて向かいます」",
    ],
    treated: [
      "「薬湯をありがとうございました！ すっかり元気になりました」",
      "「おかげさまで万全です。ご恩は今日の仕事でお返しします！」",
    ],
    trustMax: [
      "「第七窓口のお仕事はやりがいがあります。全力で応えてみせます！」",
      "「ここまで信頼していただけて光栄です。必ずやり遂げます」",
      "「あんたの窓口のためなら、どこへでも駆けつけますよ！」",
    ],
    lastGreat: [
      "「前回はうまくいって良かったです！ 今日もこの調子で頑張ります」",
      "「前回の見立てのおかげで大成功できました。次も頼りにしています」",
    ],
    lastBaited: [
      "「この前は完全に空振りでしたね……次は気をつけましょう」",
      "「陽動に振り回されるのは少し悔しいですね。次こそ見抜きましょう」",
    ],
    lastInjured: [
      "「前回の傷はもう大丈夫ですが、今日は少し慎重に動きますね」",
      "「もう怪我で信用を傷つけたくないので、しっかり備えていきます」",
    ],
    tonicHeal: [
      "「ありがとうございます！ これで今日も現場へ出られます！」",
      "「助かりました……！ しっかり働いてお返ししますね」",
    ],
    hints: {
      lone_wolf_duo: [
        "「あの、二人組なんですね……実は一人で動くほうが落ち着くのですが」",
        "「誰かと一緒だと、かえって気を遣ってしまって……いえ、頑張ります」",
      ],
      lone_wolf_solo: ["「単独での手配ですね。自分のペースで動けるのでありがたいです」"],
      perfectionist_uninspected: [
        "「あの、この書類まだ確認が終わっていないですよね……少し心配で」",
        "「検分前の票だと、どうしても細かいところが気になってしまって……」",
      ],
      perfectionist_inspected: ["「隅々まで確認済みですね。これなら迷わず仕事に集中できます」"],
      local_sense: [
        "「あ、そこは自分の地元なんです！ 近道なら任せてください」",
        "「よく知っている区画ですよ。土地勘を活かして手早く済ませます」",
      ],
      local_tired: [
        "「少し疲れは残っていますが、地元なので道も勝手も分かります。問題なく動けますよ！」",
        "「昨日は少し頑張りすぎましたが、慣れた区画なら大丈夫です。普段どおり務めてきます！」",
      ],
      hidden_ace: [
        "「ランク表記は控えめですが、格上相手でも十分対応できますよ」",
        "「見た目の査定以上に鍛えてありますので、どうぞご安心ください」",
      ],
      fast_learner: ["「毎回の依頼が本当に勉強になります！ どんどん成長してみせますよ！」"],
      caring: ["「ご一緒する方が疲れないよう、力仕事は自分が引き受けますね」"],
      thrifty: ["「雇い代は安く抑えてありますので、遠慮なく使ってやってください」"],
      pro_finisher: ["「せっかく任せていただいたので、最高評価を目指して仕上げます！」"],
      iron_lungs: ["「体力には自信があるんです。続けて出てもへばりませんよ！」"],
      connected: ["「現場に知り合いが多いので、手配の費用は少し抑えられそうです」"],
      late_bloom: ["「経験を積ませていただいたおかげで、前よりずっと動けるようになりました！」"],
    },
    sense: {
      poison: "「あれ……この書類、少し薬品みたいな匂いがしませんか？」",
      dark: "「明かりが届きにくそうな現場ですね。角灯を多めに持っていきます」",
      curse: "「なんだか少し肌寒い気配がしますね……お守りを持っていこうかな」",
      strong: "「荒事になりそうな雰囲気ですね……防具をしっかり締めて向かいます」",
    },
  },

  f_ane: {
    base: [
      "「そういう現場は慣れてるの。任せておきなさい」",
      "「了解よ。手際よく片付けて戻ってくるわ」",
      "「ちょうど退屈してたところなの。いい仕事ね」",
      "「報酬に見合う働きはきっちり見せてあげるわよ」",
    ],
    duo: [
      "「息はぴったりよ。さっさと片付けて一杯やりましょ」",
      "「この子と組むなら安心ね。余計な心配はいらないわ」",
      "「いつもの調子でいくわよ。見てなさい」",
    ],
    partnered: [
      "「二人組ね、悪くないわ。私が前を捌いてあげる」",
      "「ちゃんと足並みを揃えてこなしてくるわよ」",
      "「背中を預け合えるなら上々ね。行ってくるわ」",
    ],
    injured: [
      "「……悪いけど、まだ傷が痛むのよ。薬湯か、一日休ませてちょうだい」",
      "「この傷じゃ本気が出せないわ。今日は無理させないで」",
    ],
    tired: [
      "「昨日の疲れが少し残ってるわね……まあ、やれないことはないけど」",
      "「ちょっと連勤が堪えてるわ。ほどほどにしてちょうだいね」",
      "「万全ってわけじゃないけど、手を抜いたりはしないわよ」",
    ],
    treated: [
      "「あの薬湯、よく効いたわ。今日の働きで恩を返すわね」",
      "「おかげでスッキリしたわ。さあ、どこへでも出してちょうだい」",
    ],
    trustMax: [
      "「あんたの窓口なら安心して背中を預けられるわ。思い切りやってくるわよ」",
      "「ここまで息が合うと仕事が楽ね。きっちり決めてくるわ」",
      "「第七窓口の顔に泥は塗らせないわよ。任せておきなさい」",
    ],
    lastGreat: [
      "「前回の見立て、お見事だったわね。今日も期待してるわよ」",
      "「いい流れが来てるわ。この調子で次も頂きましょ」",
    ],
    lastBaited: [
      "「……さっきのは完全に空振りね。次はちゃんと見抜いてちょうだい」",
      "「くだらない陽動に振り回されるのは御免よ」",
    ],
    lastInjured: [
      "「……この前は結構痛かったのよ？ 今日は無理させないでね」",
      "「まだ少し疼くわ。無茶な現場には放り込まないでよ」",
    ],
    tonicHeal: [
      "「助かったわ……これで今日も現場に出られるわね」",
      "「よく効く薬湯じゃない。ありがとう、これで万全よ」",
    ],
    hints: {
      lone_wolf_duo: [
        "「……二人組ね。本当は一人で動いたほうが気楽なんだけど」",
        "「誰かにペースを合わせるの、あまり得意じゃないのよね……」",
      ],
      lone_wolf_solo: ["「単独でいいの？ ありがと、そのほうがのびのび動けるわ」"],
      perfectionist_uninspected: [
        "「……ちょっと、この控え本当に確認しなくて大丈夫なの？」",
        "「未検分の紙を持たされるのは落ち着かないのよね……」",
      ],
      perfectionist_inspected: ["「ちゃんと裏を取ってくれてるのね。それなら気持ちよく行けるわ」"],
      local_sense: [
        "「あら、私の地元じゃない。裏通りなら庭みたいなものよ」",
        "「この区画は昔から知ってるの。近道を使って手早く済ませるわ」",
      ],
      local_tired: [
        "「ちょっと疲れは残ってるけど……地元なら目を瞑ってても動けるわ。任せなさい」",
        "「連勤明けだけど、慣れた土地なら平気よ。普段どおり仕上げてくるわ」",
      ],
      hidden_ace: [
        "「格上でも肩慣らしにもならないわ。ランク表記なんて飾りよ」",
        "「見た目ほどヤワじゃないわよ。綺麗に片付けてみせるわ」",
      ],
      fast_learner: ["「飲み込みの早さには自信があるの。あっという間に格を上げてみせるわ」"],
      caring: ["「隣の子が無理しないように見ておくわ。任せておきなさい」"],
      thrifty: ["「雇い代は色をつけなくていいわよ。安く済むほうがいいでしょ？」"],
      pro_finisher: ["「どうせやるなら最高評価で仕上げてあげるわ。期待してて」"],
      iron_lungs: ["「これくらいでバテるほど柔じゃないわ。明日も出られるわよ」"],
      connected: ["「あっちに顔見知りが多いのよ。経費は少し安く抑えられるはずだわ」"],
      late_bloom: ["「最近ずいぶん勘が冴えてきたわ。今なら大仕事でもこなせそうよ」"],
    },
    sense: {
      poison: "「……ん？ この紙、うっすら薬っぽい匂いが残ってない？」",
      dark: "「妙に薄暗そうな現場ね……予備の角灯を持っていったほうがいいかしら」",
      curse: "「……なんだか嫌な寒気がするわね。塩くらい忍ばせておこうかしら」",
      strong: "「随分と手荒な気配がするわね……盾の具合を確かめておくわ」",
    },
  },

  f_polite: {
    base: [
      "「務めは丁寧に果たします。お任せくださいませ」",
      "「承知いたしました。静かに、確実に済ませてまいります」",
      "「ご指示ありがとうございます。準備は整っております」",
      "「お役に立てるよう、心を込めて取り組んでまいります」",
    ],
    duo: [
      "「お互いに支え合えば、きっと大丈夫ですわ」",
      "「この方とご一緒でしたら、何も心配いりませんね」",
      "「息を合わせて、穏やかに解決してまいりましょう」",
    ],
    partnered: [
      "「二人での手配ですね。お相手の方をしっかり支えますわ」",
      "「協力して進めれば安心ですね。行ってまいります」",
      "「足並みを揃えて、無事に帰還いたします」",
    ],
    injured: [
      "「申し訳ありません……まだ傷が痛みますので、薬湯かお休みをいただけますでしょうか」",
      "「お恥ずかしいのですが、この傷では十分に動けそうにありません……」",
    ],
    tired: [
      "「少し疲れが残っておりますが……精一杯務めますわ」",
      "「昨日のお仕事が少し響いておりますね。無理をせず進めてまいります」",
      "「万全とは言い難いですが、丁寧にこなしてまいります」",
    ],
    treated: [
      "「薬湯をいただき助かりました。すっかり元気になりましたわ」",
      "「温かいお気遣いに感謝いたします。今日のお仕事でお返ししますね」",
    ],
    trustMax: [
      "「こちらの窓口のお仕事は本当に信頼できますわ。全力でお応えします」",
      "「お任せいただけるのが嬉しいです。必ず良い結果を持ち帰りますね」",
      "「あなたの見立てでしたら安心ですわ。行ってまいります」",
    ],
    lastGreat: [
      "「前回はとても上手くいきましたね。今日もこの調子で頑張りますわ」",
      "「素敵な段取りをありがとうございました。次もよろしくお願いいたします」",
    ],
    lastBaited: [
      "「先ほどの案件は少し空振りでしたね……次は気をつけましょう」",
      "「陽動に惑わされてしまいましたね。次は見極められると良いのですが」",
    ],
    lastInjured: [
      "「前回の怪我ではご心配をおかけしました。今日は慎重にまいりますね」",
      "「まだ少し傷跡が気になりますので、無理のないよう心がけますわ」",
    ],
    tonicHeal: [
      "「助かりました……！ これで今日も現場へ出られますわ」",
      "「お薬湯、ありがとうございます。体がずいぶん軽くなりました」",
    ],
    hints: {
      lone_wolf_duo: [
        "「……どなたかと組むのは、実はあまり得意ではなくて……」",
        "「お気を悪くされないでくださいね。一人で動くほうが落ち着くのです」",
      ],
      lone_wolf_solo: ["「一人での任務ですね。自分の呼吸で進められるので助かりますわ」"],
      perfectionist_uninspected: [
        "「あの……こちらの控え、見落としがないか少し気になってしまいまして」",
        "「未検分のままですと、どうしても胸騒ぎがいたしますわ……」",
      ],
      perfectionist_inspected: ["「きちんと検分が済んでおりますのね。安心して向かえますわ」"],
      local_sense: [
        "「そちらは私の育った区画ですわ。裏道までよく存じておりますの」",
        "「馴染みのある土地ですから、きっと手早く進められますわ」",
      ],
      local_tired: [
        "「少し疲れは残っておりますが……馴染みの区画ですので、普段どおり務められますわ」",
        "「本調子には少し及びませんが、勝手知ったる土地ですからどうぞご安心くださいませ」",
      ],
      hidden_ace: [
        "「格上でも大丈夫ですわ。見た目の等級より少しだけ心得がありますので」",
        "「どうぞご安心くださいませ。静かに、確実に片付けてまいりますわ」",
      ],
      fast_learner: ["「経験を重ねるほど視界が開けてまいりますわ。早く上の等級へ進みたいです」"],
      caring: ["「ご一緒する方がお疲れにならないよう、私が気を配りますわね」"],
      thrifty: ["「雇い代は控えめにしておりますので、どうぞ気兼ねなくお呼びください」"],
      pro_finisher: ["「お任せいただいたからには、完璧な仕上がりでお届けいたしますわ」"],
      iron_lungs: ["「見た目よりずっと丈夫なのですよ。連日のお仕事も平気ですわ」"],
      connected: ["「現地に顔馴染みがございますので、諸経費は少し抑えられると思いますわ」"],
      late_bloom: ["「信頼を重ねてきたおかげで、最近は不思議なほど調子が良いのですわ」"],
    },
    sense: {
      poison: "「あら……この羊皮紙、かすかに薬草か酸のような香りがしませんか？」",
      dark: "「明かりが届きにくそうな場所ですね。予備の灯りを用意いたしましょうか」",
      curse: "「……なんだか背筋がひやりといたしますね。お清めの塩を持ってまいります」",
      strong: "「少し荒々しい気配を感じますね……十分に身構えて向かいますわ」",
    },
  },

  f_bright: {
    base: [
      "「オッケー、任せてよ！ サクッと片付けてくるね！」",
      "「あたしの出番だね！ 張り切って行ってきまーす！」",
      "「ちょうど身体を動かしたかったところだよ！」",
      "「うん、条件はバッチリ！ いい結果を持ち帰るからね」",
    ],
    duo: [
      "「やった、一緒に行けるんだね！ 息ぴったりで決めちゃおう！」",
      "「このコンビなら無敵だよ！ 安心して待っててね！」",
      "「へへっ、このコンビで組むとやっぱり楽しいね！」",
    ],
    partnered: [
      "「二人組だね！ お互いカバーし合って頑張ろう！」",
      "「隣がいると心強いよ！ テンポよく終わらせようね」",
      "「よし、連携ばっちりでいくよ！」",
    ],
    injured: [
      "「うう、まだ傷がズキズキするよ……薬湯かお休みほしいな」",
      "「ごめんね、この怪我じゃちょっと無理かも……」",
    ],
    tired: [
      "「ふぁあ、昨日の疲れがちょっと残ってるけど……まあ頑張るよ！」",
      "「少しバテ気味かも？ でも任されたからにはやるよ！」",
      "「連勤はさすがにくるね〜。あんまり無理させないでよ？」",
    ],
    treated: [
      "「あの薬湯すごいね！ 一気に元気いっぱいだよ！」",
      "「回復ありがとー！ 今日の仕事でばっちり恩返しするね！」",
    ],
    trustMax: [
      "「第七窓口のお仕事だいすき！ 全力でバッチリ決めてくるね！」",
      "「あんたの指示なら絶対うまくいくよ。行ってきまーす！」",
      "「ここまで頼りにしてくれて嬉しいな！ 任せといて！」",
    ],
    lastGreat: [
      "「前回の大成功、気持ちよかったね！ 今日も狙っちゃうよ！」",
      "「調子絶好調だよ！ この流れで次もクリアしよう！」",
    ],
    lastBaited: [
      "「えー、さっきのは空振りだったね……次は騙されないようにしようよ」",
      "「あんな釣り案件、ちょっと悔しいな〜。次は見抜いてね！」",
    ],
    lastInjured: [
      "「この前はびっくりするくらい痛かったよ……今日は慎重にいくね」",
      "「もう怪我はこりごりだよ〜。気をつけて行ってくるね」",
    ],
    tonicHeal: [
      "「わぁ、助かった！ これで今日も元気に出られるよ！」",
      "「にがーい！ でも一気にラクになったよ、ありがとう！」",
    ],
    hints: {
      lone_wolf_duo: [
        "「うーん、二人組かぁ……あたし一人で動くほうが気楽なんだけどな」",
        "「誰かに合わせるのってちょっと苦手なんだよね……まあ頑張るけど」",
      ],
      lone_wolf_solo: ["「やった、一人で行っていいんだ！ マイペースでいけるから楽ちんだよ」"],
      perfectionist_uninspected: [
        "「ねえ、この控えまだ確認してないよね？ ちょっとモヤモヤするなぁ」",
        "「細かいところ見落としてないかな……ちゃんと調べてある？」",
      ],
      perfectionist_inspected: ["「ちゃんと検分してくれてるんだね！ それなら安心して行けるよ！」"],
      local_sense: [
        "「あ、そこあたしの地元だよ！ 抜け道ならぜんぶ知ってるんだから！」",
        "「庭みたいな場所だよ！ 誰より早く済ませてきちゃうね！」",
      ],
      local_tired: [
        "「今日はちょっと疲れが残ってるけど……地元なら抜け道ぜんぶ知ってるから平気だよ！」",
        "「少し眠いけど、庭みたいな場所だもん。バッチリ普段どおり動けるよ！」",
      ],
      hidden_ace: [
        "「えへへ、格上でも余裕だよ！ ランクの数字ほど弱くないからね！」",
        "「見た目に騙されちゃダメだよ？ サクッと片付けてきちゃうから！」",
      ],
      fast_learner: ["「あたし覚えるのだけは早いんだよね！ すぐランクアップしてみせるから！」"],
      caring: ["「隣の子がバテないように、あたしが多めに動くからね！」"],
      thrifty: ["「あたしの雇い代、お安くしといたからね！ どんどん使ってよ！」"],
      pro_finisher: ["「やるなら大成功狙いだよ！ キラッと仕上げてくるからね！」"],
      iron_lungs: ["「あたし体力だけは無尽蔵だからね！ 連日でもピンピンしてるよ！」"],
      connected: ["「そっちに知り合いがいっぱいいるんだ！ 経費もちょっと浮くはずだよ」"],
      late_bloom: ["「最近すっごく調子いいんだよね！ なんだか一皮むけた気がするよ！」"],
    },
    sense: {
      poison: "「くんくん……あれ？ この紙、なんだか変な匂いがしない？」",
      dark: "「うわ、真っ暗そうな場所だね……予備の明かり持ってこっと」",
      curse: "「ぶるっ……なんだか妙に寒気がしたよ。お塩持ってったほうがいいかな？」",
      strong: "「なんかすごい暴れそうな気配がするよ……しっかり構えていこうっと」",
    },
  },

  n_calm: {
    base: [
      "「承知しました。手順どおり進めてまいります」",
      "「了解です。現場の様子を確かめて手際よく済ませます」",
      "「お任せください。滞りなく終わらせて戻ります」",
      "「条件は把握しました。落ち着いて対応してまいります」",
    ],
    duo: [
      "「息の合う相手ですね。これなら安心して進められます」",
      "「互いの癖は分かっていますから、手堅く仕上げられますよ」",
      "「この組み合わせなら、まず抜かりはありませんね」",
    ],
    partnered: [
      "「二人組ですね。役割を分けて効率よくこなしましょう」",
      "「隣と歩調を合わせて、安全第一で進めてまいります」",
      "「連携して当たれば手堅いですね。行ってまいります」",
    ],
    injured: [
      "「すみません、まだ傷が癒えていません。薬湯か休養をいただけますか」",
      "「この怪我では十分な働きができません。一日休ませてください」",
    ],
    tired: [
      "「少し疲れが残っていますね……無理のないペースで進めます」",
      "「連日の出動で本調子ではありませんが、務めは果たします」",
      "「少し重だるいですが、段取りを工夫してこなしてきます」",
    ],
    treated: [
      "「薬湯が効きました。これで今日も万全に動けます」",
      "「手当てに感謝します。本日の成果でお返ししましょう」",
    ],
    trustMax: [
      "「第七窓口の見立てには全幅の信頼を置いています。行ってまいります」",
      "「ここまで任せていただけるなら本望です。きっちり仕上げますよ」",
      "「この窓口の看板に恥じない仕事をしてみせます」",
    ],
    lastGreat: [
      "「前回の見立ては見事でしたね。今日もいい結果を出しましょう」",
      "「良い流れが続いています。この調子で進めますね」",
    ],
    lastBaited: [
      "「前回は陽動に振り回されましたね……次は見極めましょう」",
      "「空振りは避けたいところです。次は頼みますね」",
    ],
    lastInjured: [
      "「前回の負傷が頭をよぎりますね……今日は慎重に動きます」",
      "「無理は禁物ですね。堅実にこなして戻ります」",
    ],
    tonicHeal: [
      "「助かりました。これで今日も現場に出られます」",
      "「よく効く薬湯ですね。おかげで万全です」",
    ],
    hints: {
      lone_wolf_duo: [
        "「二人組ですか……本来は単独のほうが動きやすいのですが」",
        "「他人に合わせるのは少し苦手でして……まあ、従います」",
      ],
      lone_wolf_solo: ["「単独での手配ですね。自分の段取りで動けるので助かります」"],
      perfectionist_uninspected: [
        "「……この控え、本当に見落としはないでしょうか」",
        "「未検分の書類だと、どうしても細かい点が気になってしまいますね」",
      ],
      perfectionist_inspected: ["「検分済みですね。裏が取れているなら迷わず動けます」"],
      local_sense: [
        "「その区画は土地勘があります。裏道を使って手早く済ませましょう」",
        "「馴染みのある現場ですね。地形は把握しています」",
      ],
      local_tired: [
        "「少し疲労は残っていますが、土地勘のある区画です。普段どおり動けますよ」",
        "「連日の疲れはありますが、慣れた現場なら支障はありません。お任せください」",
      ],
      hidden_ace: [
        "「格上でも問題ありません。表記のランクほど手間取りませんよ」",
        "「査定以上に動ける自負はあります。安心して任せてください」",
      ],
      fast_learner: ["「実戦の吸収には自信があります。すぐに上位の依頼も任せてもらえますよ」"],
      caring: ["「相方が無理をしないよう、こちらの負担を増やして調整します」"],
      thrifty: ["「雇い代は控えめで構いません。質素な性分ですので」"],
      pro_finisher: ["「やるからには満点の出来を目指しましょう」"],
      iron_lungs: ["「体力には自信があります。続けて出動しても平気ですよ」"],
      connected: ["「現地に顔が利く伝手があるので、経費は少し抑えられます」"],
      late_bloom: ["「場数を踏むうちに手応えが出てきました。今なら良い仕事ができます」"],
    },
    sense: {
      poison: "「……この紙、わずかに薬品のような匂いが移っていませんか？」",
      dark: "「明かりが効きにくそうな区画ですね。予備の角灯を持っていきます」",
      curse: "「……妙に空気が冷える気がします。清め塩を携行しておきましょうか」",
      strong: "「荒事になりそうな気配ですね……防具を念入りに確かめておきます」",
    },
  },
};

function getVoice(adv) {
  return PERSONA_VOICES[adv?.persona] || PERSONA_VOICES.n_calm;
}

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function detPick(arr, seed) {
  if (!arr || !arr.length) return "";
  return arr[hashStr(seed) % arr.length];
}

function detRoll(seed) {
  return (hashStr(seed) % 1000) / 1000;
}

export function buildCampaignCast(moleCount = 1) {
  const usedNames = new Set();

  // 初期6名固定構成（案1：B×1 / C×1 / D×2 / E×2、ランク順で見やすく整列）
  const rankList = ["B", "C", "D", "D", "E", "E"];

  // 基礎4特性を必ず均等配分（主特性6枠＝4種×1＋2種×1、さらに2特性持ち2名へ残り2種を付与→全体で4特性すべて2名ずつ）
  const shuffledTraits = ["毒耐", "暗視", "浄化", "対強"].sort(() => Math.random() - 0.5);
  const allPrimary = [...shuffledTraits, shuffledTraits[0], shuffledTraits[1]].sort(() => Math.random() - 0.5);
  const missingTwo = [shuffledTraits[2], shuffledTraits[3]];

  // 2特性持ちは必ず2名固定（上位B/Cから1名＋中下位D/Eから1名）
  const dualMap = {};
  const hiCands = [0, 1].sort(() => Math.random() - 0.5);
  const loCands = [2, 3, 4, 5].sort(() => Math.random() - 0.5);
  const traitOrders = [
    [missingTwo[0], missingTwo[1]],
    [missingTwo[1], missingTwo[0]],
  ].sort(() => Math.random() - 0.5);
  outer: for (const hi of hiCands) {
    for (const lo of loCands) {
      for (const [tHi, tLo] of traitOrders) {
        if (allPrimary[hi] !== tHi && allPrimary[lo] !== tLo) {
          dualMap[hi] = tHi;
          dualMap[lo] = tLo;
          break outer;
        }
      }
    }
  }

  // 内通者も含め、全員に長所特性プールから重複なく付与（内通は isMole で独立管理）
  const traitPool = Object.keys(HIDDEN_TRAITS).sort(() => Math.random() - 0.5);
  const poolHidden = traitPool.slice(0, 6);

  // 内通者インデックスを独立抽選
  const moleIndices = new Set();
  const targetMoles = Math.min(2, Math.max(0, moleCount));
  const idxPool = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);
  for (let i = 0; i < targetMoles; i++) {
    moleIndices.add(idxPool[i]);
  }

  // 得意区域は全5区域を必ず1名ずつに割り当て＋残り1名だけ重複なし抽選で偏りを防止
  const areaIds = AREAS.map((a) => a.id);
  const homeList = [...areaIds, pick(areaIds)].sort(() => Math.random() - 0.5);

  const personaOrder = [
    pick(["m_bold", "m_cool"]),
    pick(["f_ane", "f_bright"]),
    pick(["m_earnest", "m_cool"]),
    pick(["f_polite", "f_ane"]),
    pick(["m_bold", "m_earnest"]),
    pick(["f_bright", "f_polite"]),
  ].sort(() => Math.random() - 0.5);

  const members = allPrimary.map((pTrait, idx) => {
    const pref = personaOrder[idx] ? [personaOrder[idx]] : null;
    const { name, persona } = generateUniqueAdvIdentity(usedNames, pref);
    const rank = rankList[idx];
    const [fLo, fHi] = RANK_FEE_RANGE[rank];
    const traits = dualMap[idx] ? [pTrait, dualMap[idx]] : [pTrait];
    const voice = PERSONA_VOICES[persona] || PERSONA_VOICES.n_calm;
    return {
      id: `adv_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      persona,
      role: pick(ROLE_BY_TRAIT[pTrait]),
      rank,
      rankExp: 0,
      fee: randInt(fLo, fHi) + (traits.length > 1 ? 3 : 0),
      traits,
      home: homeList[idx],
      pair: null,
      pairLabel: null,
      line: pick(voice.base),
      duoLine: pick(voice.duo),
      hidden: poolHidden[idx],
      isMole: moleIndices.has(idx),
      traitRevealed: false,
      moleChecked: false,
      moleStatus: "unknown", // "unknown" | "suspect" | "confirmed" | "clear"
      status: "fresh",
      trust: 0,
      lastOutcome: null,
      treatedByPotion: false,
    };
  });

  // 初期6名全員から、一匹狼以外を優先して縁（ペア）を1組設定
  const pairCands = [0, 1, 2, 3, 4, 5].filter((i) => members[i].hidden !== "lone_wolf");
  const pIdxA = pick(pairCands.length >= 2 ? pairCands : [0, 1, 2, 3, 4, 5]);
  const partnerCands = (pairCands.length >= 2 ? pairCands : [0, 1, 2, 3, 4, 5]).filter((i) => i !== pIdxA);
  const pIdxB = pick(partnerCands);
  const rel = pick(PAIR_RELATIONS);
  members[pIdxA].pair = members[pIdxB].id;
  members[pIdxA].pairLabel = rel;
  members[pIdxB].pair = members[pIdxA].id;
  members[pIdxB].pairLabel = rel;

  return {
    roster: members,
    coreIds: members.map((m) => m.id),
    reserveIds: [],
  };
}

export function createAceAdventurer(usedNamesSet, opts = {}) {
  const { remainingRoster = [], oustedAdv = null } = opts || {};
  const { name, persona } = generateUniqueAdvIdentity(usedNamesSet, ["m_cool", "m_bold", "f_ane", "f_polite"]);
  const voice = PERSONA_VOICES[persona] || PERSONA_VOICES.m_cool;

  // 1. 対応特性（2つ）：残存メンバーで手薄になった特性・内通者が担っていた特性を優先して穴埋め
  const allBaseTraits = ["毒耐", "暗視", "浄化", "対強"];
  const traitCounts = {};
  allBaseTraits.forEach((t) => { traitCounts[t] = 0; });
  remainingRoster.forEach((a) => {
    (a.traits || []).forEach((t) => {
      if (traitCounts[t] !== undefined) traitCounts[t] += 1;
    });
  });
  const oustedTraits = Array.isArray(oustedAdv?.traits) ? oustedAdv.traits : [];
  const rankedTraits = [...allBaseTraits]
    .map((t) => ({
      t,
      count: traitCounts[t] ?? 0,
      wasOusted: oustedTraits.includes(t) ? 1 : 0,
      tie: Math.random(),
    }))
    .sort((a, b) => a.count - b.count || b.wasOusted - a.wasOusted || a.tie - b.tie);
  const pickedTraits = [rankedTraits[0].t, rankedTraits[1].t];
  if (oustedTraits[0] && pickedTraits.includes(oustedTraits[0]) && pickedTraits[0] !== oustedTraits[0]) {
    pickedTraits.reverse();
  }

  // 2. 役割：内通者の役割が助っ人の対応特性と一致すればそのまま引き継ぎ、不一致なら主特性から選出
  const validRolesForPicked = new Set(pickedTraits.flatMap((t) => ROLE_BY_TRAIT[t] || []));
  const role =
    oustedAdv?.role && validRolesForPicked.has(oustedAdv.role)
      ? oustedAdv.role
      : pick(ROLE_BY_TRAIT[pickedTraits[0]] || ["剣"]);

  // 3. 得意区域：残存メンバーで空白になった区域を最優先しつつ、内通者の担当区画を引き継ぐ
  const areaIds = AREAS.map((a) => a.id);
  const areaCounts = {};
  areaIds.forEach((id) => { areaCounts[id] = 0; });
  remainingRoster.forEach((a) => {
    if (a.home && areaCounts[a.home] !== undefined) areaCounts[a.home] += 1;
  });
  const minAreaCount = Math.min(...areaIds.map((id) => areaCounts[id]));
  const minAreas = areaIds.filter((id) => areaCounts[id] === minAreaCount);
  const home =
    oustedAdv?.home && minAreas.includes(oustedAdv.home)
      ? oustedAdv.home
      : pick(minAreas);

  // 4. 隠れ特性（案A）：残存メンバーと重複しない即戦力7特性から抽選（hidden_ace / late_bloom / fast_learner は除外）
  const ACE_HIDDEN_POOL = [
    "pro_finisher",
    "iron_lungs",
    "perfectionist",
    "lone_wolf",
    "caring",
    "thrifty",
    "connected",
  ];
  const usedHidden = new Set(remainingRoster.map((a) => a.hidden).filter(Boolean));
  const availableHidden = ACE_HIDDEN_POOL.filter((k) => !usedHidden.has(k));
  const freshHidden = availableHidden.filter((k) => k !== oustedAdv?.hidden);
  const hidden = freshHidden.length
    ? pick(freshHidden)
    : availableHidden.length
    ? pick(availableHidden)
    : "pro_finisher";

  return {
    id: `ace_${Date.now().toString(36)}`,
    name,
    persona,
    role,
    rank: "A",
    rankExp: 0,
    fee: 34,
    traits: pickedTraits,
    home,
    pair: null,
    pairLabel: null,
    line: pick(voice.base),
    duoLine: pick(voice.duo),
    hidden,
    isMole: false,
    traitRevealed: true,
    moleChecked: true,
    moleStatus: "clear",
    status: "fresh",
    trust: 1,
    lastOutcome: "great",
    treatedByPotion: false,
  };
}

export function getAdvTonicLine(adv) {
  const voice = getVoice(adv);
  return detPick(voice.tonicHeal, `tonic:${adv?.id}:${adv?.name}`);
}

/**
 * 冒険者配置時のセリフを返す（決定論・付け外しリセマラ無効）。
 * ※ 内通（isMole）は一切匂わせない。
 */
export function getAdvMemoryLine(adv, partner, quest = null, ctx = {}) {
  const voice = getVoice(adv);
  const qId = quest?.id || "none";
  const pId = partner?.id || "solo";
  const seedBase = `${ctx.day || 1}:${qId}:${adv.id}:${pId}:${adv.traitRevealed ? 1 : 0}:${quest?.inspected ? 1 : 0}`;

  if (adv.status === "injured") {
    return detPick(voice.injured, `${seedBase}:injured`);
  }
  if (adv.treatedByPotion && detRoll(`${seedBase}:treatedRoll`) < 0.75) {
    return detPick(voice.treated, `${seedBase}:treated`);
  }

  if (quest && !ctx.isTut) {
    const activeTags = (quest.tags || []).filter((t) => t !== quest.preppedTag && t !== quest.scoutTag);
    const qRankV = rankVal(quest.rank);
    const advRankV = rankVal(adv.rank);
    const h = adv.hidden;

    // 1. 得意区域一致のひと言（疲労中なら「疲れているけど地元なら平気」を優先表示）
    if (adv.home && adv.home === quest.area) {
      if (adv.status === "tired" && voice.hints?.local_tired?.length) {
        return detPick(voice.hints.local_tired, `${seedBase}:homeTired`);
      }
      if (voice.hints?.local_sense?.length && detRoll(`${seedBase}:homeRoll`) < 0.55) {
        return detPick(voice.hints.local_sense, `${seedBase}:home`);
      }
    }

    // 2. 隠れ特性ヒント（条件一致時にさりげなく匂わせる）
    if (h) {
      let hintKey = null;
      let chance = 0.55;

      if (h === "lone_wolf") {
        if (!partner && qRankV >= 2) {
          hintKey = "lone_wolf_solo";
          chance = 0.6;
        }
      } else if (h === "perfectionist") {
        if (quest.inspected) {
          hintKey = "perfectionist_inspected";
          chance = 0.6;
        }
      } else if (h === "hidden_ace" && qRankV > advRankV) {
        hintKey = "hidden_ace";
        chance = 0.65;
      } else if (h === "fast_learner" && adv.rank !== "A" && adv.rank !== "S" && qRankV >= 1) {
        hintKey = "fast_learner";
        chance = 0.5;
      } else if (h === "caring" && partner) {
        hintKey = "caring";
        chance = 0.55;
      } else if (h === "connected" && partner) {
        hintKey = "connected";
        chance = 0.55;
      } else if (h === "pro_finisher" && (quest.inspected || qRankV >= 2)) {
        hintKey = "pro_finisher";
        chance = 0.45;
      } else if (h === "late_bloom" && (adv.trust || 0) >= 3) {
        hintKey = "late_bloom";
        chance = 0.6;
      } else if (h === "iron_lungs" && adv.status === "fresh" && qRankV >= 2) {
        hintKey = "iron_lungs";
        chance = 0.45;
      } else if (h === "thrifty" && (quest.reward || 0) <= 60) {
        hintKey = "thrifty";
        chance = 0.45;
      }

      if (hintKey && voice.hints?.[hintKey]?.length && detRoll(`${seedBase}:hintRoll`) < chance) {
        return detPick(voice.hints[hintKey], `${seedBase}:hint:${hintKey}`);
      }
    }

    // 3. 未開示の危険タグに対する「特効持ちの勘」（低確率30%）
    const revealed = new Set(quest.revealedTags || []);
    const unrevealedMatch = activeTags.find(
      (tk) => !revealed.has(tk) && DANGER_TAGS[tk] && (adv.traits || []).includes(DANGER_TAGS[tk].trait)
    );
    if (unrevealedMatch && voice.sense?.[unrevealedMatch] && detRoll(`${seedBase}:senseRoll`) < 0.3) {
      return voice.sense[unrevealedMatch];
    }
  }

  if (partner && adv.pair === partner.id) {
    return detPick(voice.duo, `${seedBase}:duo`);
  }
  if (adv.lastOutcome === "injured" && detRoll(`${seedBase}:memInj`) < 0.55) {
    return detPick(voice.lastInjured, `${seedBase}:lastInjured`);
  }
  if (adv.lastOutcome === "baited" && detRoll(`${seedBase}:memBait`) < 0.55) {
    return detPick(voice.lastBaited, `${seedBase}:lastBaited`);
  }
  if (adv.status === "tired" && detRoll(`${seedBase}:tiredRoll`) < 0.55) {
    return detPick(voice.tired, `${seedBase}:tired`);
  }
  if ((adv.trust || 0) >= 4 && detRoll(`${seedBase}:trustRoll`) < 0.5) {
    return detPick(voice.trustMax, `${seedBase}:trustMax`);
  }
  if (adv.lastOutcome === "great" && detRoll(`${seedBase}:greatRoll`) < 0.45) {
    return detPick(voice.lastGreat, `${seedBase}:lastGreat`);
  }
  if (partner && detRoll(`${seedBase}:partRoll`) < 0.5) {
    return detPick(voice.partnered, `${seedBase}:partnered`);
  }

  return detPick(voice.base, `${seedBase}:base`) || adv.line;
}

export function evaluateParty(q, advs, relics, eye = 0) {
  if (!advs.length) return null;
  const activeTags = q.tags.filter((t) => t !== q.preppedTag && t !== q.scoutTag);
  const revealedSet = new Set(q.revealedTags || []);
  const unhandled = activeTags.filter((t) => !advs.some((a) => a.traits.includes(DANGER_TAGS[t].trait)));
  const qRankEff = q.isBait && q.baitType === "boost" && q.trueBaitRank ? q.trueBaitRank : q.rank;
  const qRankV = rankVal(qRankEff);
  const hasLocalExpert = Boolean(q?.area && advs.some((a) => a.home && a.home === q.area));

  // 得意区域一致（現地対応型）：未確認の危険タグ1つ分のペナルティを土地勘で現地回避
  let localAvoidedTag = null;
  let effectiveUnhandledCount = unhandled.length;
  if (hasLocalExpert && unhandled.length > 0) {
    const hiddenUnhandled = unhandled.find((t) => !revealedSet.has(t));
    if (hiddenUnhandled) {
      localAvoidedTag = hiddenUnhandled;
      effectiveUnhandledCount = Math.max(0, unhandled.length - 1);
    }
  }
  const remainingUnhandled = unhandled.filter((t) => t !== localAvoidedTag);
  const hiddenUnhandledTags = remainingUnhandled.filter((t) => !revealedSet.has(t));
  const visibleUnhandledTags = remainingUnhandled.filter((t) => revealedSet.has(t));

  let localFatigueSaved = false;
  const tiredPenaltyNames = [];
  const effRanks = advs.map((a) => {
    let r = rankVal(a.rank);
    const localMatch = Boolean(q?.area && a.home && a.home === q.area);
    if (a.status === "tired") {
      if (localMatch) {
        localFatigueSaved = true;
      } else {
        r = Math.max(1, r - 1);
        tiredPenaltyNames.push(a.name);
      }
    }
    return r;
  });
  const mainR = Math.max(...effRanks);
  const partnerBonus = advs.length >= 2 ? Math.max(0, Math.min(...effRanks) - 1) : 0;

  let synergy = advs.length >= 2 && relics.includes("rulebook") ? 1 : 0;
  if (advs.length >= 2 && advs.some((a) => a.hidden === "caring")) synergy += 1;
  const isBondedPair = advs.length >= 2 && advs[0].pair === advs[1].id;
  if (isBondedPair) synergy += 1;

  let bonus = advs.length === 1 && relics.includes("compass") ? 1 : 0;
  let pen = 0;
  let collusion = false;
  let connected = false;
  let proFinisher = false;
  const hasTrust5 = advs.some((a) => (a.trust || 0) >= 5);
  if (hasTrust5) bonus += 1;

  advs.forEach((a) => {
    if (a.hidden === "hidden_ace" && qRankV > rankVal(a.rank)) bonus += 2;
    if (a.hidden === "late_bloom") {
      if ((a.trust || 0) >= 5) bonus += 2;
      else if ((a.trust || 0) >= 3) bonus += 1;
    }
    if (a.hidden === "lone_wolf" && advs.length === 1) bonus += 1;
    if (a.hidden === "perfectionist" && q.inspected) bonus += 1;
    if (a.hidden === "pro_finisher") proFinisher = true;
    if (a.hidden === "connected") connected = true;
    if (a.isMole && q.isShady) collusion = true;
  });

  const gear = q.supplies.includes("gear") ? 2 : 0;
  const tonic = q.supplies.includes("tonic_buff") ? 1 : 0;
  const scoutBuff = q.supplies.includes("scout_buff") ? 1 : 0;
  const isShadyKnown = Boolean(q.shadyRevealed || q.baitRevealed);
  // 偽造・不審が混じる案件は常時難度+1、目4〜5の厳戒態勢下ではさらに+1（計+2／写しで厳戒分+1のみ無効化）
  const shadyPressure = q.isShady ? 1 : 0;
  const eyePressure = eye >= 4 && q.isShady && !relics.includes("audit_mirror") ? 1 : 0;
  const hiddenRankUp = Boolean(
    q.isBait && q.baitType === "boost" && !q.baitRevealed && rankVal(qRankEff) > rankVal(q.rank)
  );
  const hiddenShadyPressure = Boolean(shadyPressure > 0 && !isShadyKnown);
  const hiddenEyePressure = Boolean(eyePressure > 0 && !isShadyKnown);
  const passiveBonus = Math.min(MAX_PASSIVE_BONUS, synergy + bonus);
  const rawBaseV = mainR + partnerBonus + passiveBonus;

  // 二人編成で単独時（一匹狼・古びた羅針盤など）より戦力が下がらないよう下限保証
  let maxSoloBaseV = rawBaseV;
  if (advs.length >= 2) {
    advs.forEach((a, idx) => {
      let soloB = relics.includes("compass") ? 1 : 0;
      if ((a.trust || 0) >= 5) soloB += 1;
      if (a.hidden === "hidden_ace" && qRankV > rankVal(a.rank)) soloB += 2;
      if (a.hidden === "late_bloom") {
        if ((a.trust || 0) >= 5) soloB += 2;
        else if ((a.trust || 0) >= 3) soloB += 1;
      }
      if (a.hidden === "lone_wolf") soloB += 1;
      if (a.hidden === "perfectionist" && q.inspected) soloB += 1;
      const soloV = effRanks[idx] + Math.min(MAX_PASSIVE_BONUS, soloB);
      if (soloV > maxSoloBaseV) maxSoloBaseV = soloV;
    });
  }
  const V = Math.max(rawBaseV, maxSoloBaseV) + gear + tonic + scoutBuff;
  const T = questRankTarget(qRankEff) + effectiveUnhandledCount * 2 + pen + shadyPressure + eyePressure;
  const margin = collusion ? -9 : V - T;

  return {
    margin,
    upsetChance: collusion ? 0 : calcPartyUpsetChance(margin, advs, q),
    hasTrust5,
    shadyPressure,
    hiddenShadyPressure,
    eyePressure,
    hiddenEyePressure,
    hiddenRankUp,
    actualRank: qRankEff,
    hiddenUnhandledTags,
    visibleUnhandledTags,
    tiredPenaltyNames,
    collusion,
    connected,
    proFinisher,
    isBondedPair,
    localAvoidedTag,
    localFatigueSaved,
    hasTreat: q.supplies.includes("treat"),
    caringIds: advs.filter((a) => a.hidden === "caring").map((a) => a.id),
    noSelfFatigue: q.supplies.includes("tonic_buff"),
  };
}

/**
 * 失敗時に「なぜ失敗したか」をプレイヤーへ納得感高く伝える敗因文を生成する。
 */
export function formatFailureReason(q, ev) {
  if (!ev) return "戦力不足により撤退を余儀なくされた。";
  const prefix =
    ev.localAvoidedTag && DANGER_TAGS[ev.localAvoidedTag]
      ? `土地勘で未確認の【${DANGER_TAGS[ev.localAvoidedTag].label}】は躱したが、`
      : "";
  const reasons = [];

  if (ev.hiddenRankUp) {
    reasons.push(`表向き${q.rank}だが実態は${ev.actualRank}相当の現場`);
  }
  if (ev.hiddenUnhandledTags && ev.hiddenUnhandledTags.length > 0) {
    const lbls = ev.hiddenUnhandledTags
      .map((t) => DANGER_TAGS[t]?.label)
      .filter(Boolean)
      .join("・");
    if (lbls) reasons.push(`未検分の【${lbls}】に対策なし`);
  }
  if (ev.visibleUnhandledTags && ev.visibleUnhandledTags.length > 0) {
    const lbls = ev.visibleUnhandledTags
      .map((t) => DANGER_TAGS[t]?.label)
      .filter(Boolean)
      .join("・");
    if (lbls) reasons.push(`【${lbls}】への対策不足`);
  }
  if (ev.hiddenShadyPressure) {
    if (ev.hiddenEyePressure) {
      reasons.push("未検分の偽造・不審（難度+1）と厳戒態勢（さらに+1・計+2）の見落とし");
    } else {
      reasons.push("未検分の偽造・不審（難度+1）の見落とし");
    }
  } else if (ev.shadyPressure) {
    if (ev.eyePressure) {
      reasons.push("不審案件の難度+1と厳戒態勢+1（計+2）");
    } else {
      reasons.push("不審案件の難度+1");
    }
  }

  const missedForgerySuffix =
    ev.hiddenShadyPressure && q?.shadyMemo ? `（見落とした不備：${q.shadyMemo}）` : "";

  if (reasons.length > 0) {
    return `${prefix}敗因：${reasons.join("／")}により押し切れず撤退した。${missedForgerySuffix}`;
  }
  if (ev.tiredPenaltyNames && ev.tiredPenaltyNames.length > 0) {
    return `${prefix}敗因：${ev.tiredPenaltyNames.join("・")}の疲労による戦力低下が響き、必要戦力に届かず撤退した。`;
  }
  return `${prefix}敗因：必要戦力に届かず、撤退を余儀なくされた。`;
}

function calcGaugePct(margin) {
  if (margin <= -5) return 10;
  if (margin === -4) return 18;
  if (margin === -3) return 27;
  if (margin === -2) return 37;
  if (margin === -1) return 47;
  if (margin === 0) return 63;
  if (margin === 1) return 74;
  if (margin === 2) return 88;
  if (margin === 3) return 95;
  return 100;
}

/**
 * 表向きの見立て（余裕／堅実／際どい／無謀）を返す。
 * ※ プレイヤーに見えている情報のみで計算する。
 */
/**
 * 稼働メンバー全員の潔白・内通確定・疑いペアから、論理的に確定する内通者／潔白者を自動推論する。
 * - 疑いペアの片方が潔白 → もう片方が内通確定
 * - 未確定人数 === 残りの未特定内通者数 → 未確定メンバー全員が内通確定
 * - 内通確定人数 === 現在の稼働内通者総数 → 残りの未確定メンバー全員が潔白
 */
export function reconcileMoleDeductions(rosterList = [], suspectPairsList = [], activeIds = null) {
  const activeSet = Array.isArray(activeIds) && activeIds.length > 0
    ? new Set(activeIds)
    : new Set(rosterList.map((a) => a.id));

  const nextRoster = rosterList.map((a) => ({ ...a }));
  const byId = {};
  nextRoster.forEach((a) => { byId[a.id] = a; });

  const initialConfirmed = new Set(
    nextRoster.filter((a) => activeSet.has(a.id) && a.moleStatus === "confirmed").map((a) => a.id)
  );
  const initialCleared = new Set(
    nextRoster.filter((a) => activeSet.has(a.id) && a.moleStatus === "clear").map((a) => a.id)
  );

  let pairs = Array.isArray(suspectPairsList)
    ? suspectPairsList.filter(([aId, bId]) => activeSet.has(aId) && activeSet.has(bId) && byId[aId] && byId[bId])
    : [];

  const newlyConfirmedIds = [];
  const newlyClearedIds = [];

  const markConfirmed = (id) => {
    const a = byId[id];
    if (!a || a.moleStatus === "confirmed") return false;
    a.moleStatus = "confirmed";
    a.moleChecked = true;
    if (!initialConfirmed.has(id) && !newlyConfirmedIds.includes(id)) {
      newlyConfirmedIds.push(id);
    }
    return true;
  };

  const markCleared = (id) => {
    const a = byId[id];
    if (!a || a.moleStatus === "clear" || a.moleStatus === "confirmed") return false;
    a.moleStatus = "clear";
    a.moleChecked = true;
    if (!initialCleared.has(id) && !newlyClearedIds.includes(id)) {
      newlyClearedIds.push(id);
    }
    return true;
  };

  for (let iter = 0; iter < 10; iter += 1) {
    let changed = false;

    // 1. すでに内通確定者が含まれる疑いペアは解消
    pairs = pairs.filter(([aId, bId]) => {
      const a = byId[aId];
      const b = byId[bId];
      if (!a || !b) return false;
      if (a.moleStatus === "confirmed" || b.moleStatus === "confirmed") return false;
      if (a.moleStatus === "clear" && b.moleStatus === "clear") return false;
      return true;
    });

    // 2. 疑いペアの片方が潔白なら、もう片方を内通確定に繰り上げ
    pairs.forEach(([aId, bId]) => {
      const a = byId[aId];
      const b = byId[bId];
      if (!a || !b) return;
      if (a.moleStatus === "clear" && b.moleStatus !== "clear" && b.moleStatus !== "confirmed") {
        if (markConfirmed(bId)) changed = true;
      } else if (b.moleStatus === "clear" && a.moleStatus !== "clear" && a.moleStatus !== "confirmed") {
        if (markConfirmed(aId)) changed = true;
      }
    });

    pairs = pairs.filter(([aId, bId]) => {
      const a = byId[aId];
      const b = byId[bId];
      return a && b && a.moleStatus !== "confirmed" && b.moleStatus !== "confirmed" && !(a.moleStatus === "clear" && b.moleStatus === "clear");
    });

    // 3. 人数による完全消去法（稼働メンバーの内通者総数と照合）
    const activeMembers = nextRoster.filter((a) => activeSet.has(a.id));
    const totalMoles = activeMembers.filter((a) => a.isMole).length;
    const confirmedMembers = activeMembers.filter((a) => a.moleStatus === "confirmed");
    const undecidedMembers = activeMembers.filter(
      (a) => a.moleStatus !== "clear" && a.moleStatus !== "confirmed"
    );
    const remainingUnconfirmedMoles = Math.max(0, totalMoles - confirmedMembers.length);

    if (remainingUnconfirmedMoles === 0 && undecidedMembers.length > 0) {
      undecidedMembers.forEach((a) => {
        if (markCleared(a.id)) changed = true;
      });
      pairs = [];
    } else if (undecidedMembers.length > 0 && undecidedMembers.length === remainingUnconfirmedMoles) {
      undecidedMembers.forEach((a) => {
        if (markConfirmed(a.id)) changed = true;
      });
      pairs = [];
    }

    if (!changed) break;
  }

  // 疑いペアから外れた「suspect」メンバーは未確認（unknown）へ戻す
  const stillSuspectIds = new Set(pairs.flat());
  nextRoster.forEach((a) => {
    if (activeSet.has(a.id) && a.moleStatus === "suspect" && !stillSuspectIds.has(a.id)) {
      a.moleStatus = "unknown";
    }
  });

  return {
    roster: nextRoster,
    suspectPairs: pairs,
    newlyConfirmedIds,
    newlyClearedIds,
  };
}

export function estimatePartyVisible(q, advs, relics = [], eye = 0) {
  if (!q || !Array.isArray(advs) || advs.length === 0) return null;

  const visibleTags = (q.revealedTags || []).filter((t) => t !== q.preppedTag && t !== q.scoutTag);
  const unhandled = visibleTags.filter(
    (t) => DANGER_TAGS[t] && !advs.some((a) => (a.traits || []).includes(DANGER_TAGS[t].trait))
  );
  const shownRank = q.baitRevealed && q.trueBaitRank ? q.trueBaitRank : q.rank;
  const qRankV = rankVal(shownRank);

  const tiredNames = [];
  let localFatigueSaved = false;
  const effRanks = advs.map((a) => {
    let r = rankVal(a.rank);
    const localMatch = Boolean(q?.area && a.home && a.home === q.area);
    if (a.status === "tired") {
      if (localMatch) {
        localFatigueSaved = true;
      } else {
        r = Math.max(1, r - 1);
        tiredNames.push(a.name);
      }
    }
    return r;
  });

  const mainR = Math.max(...effRanks);
  const partnerBonus = advs.length >= 2 ? Math.max(0, Math.min(...effRanks) - 1) : 0;

  const passiveParts = [];
  let synergy = 0;
  if (advs.length >= 2 && relics.includes("rulebook")) {
    synergy += 1;
    passiveParts.push("規約書+1");
  }
  if (advs.length >= 2 && advs.some((a) => a.traitRevealed && a.hidden === "caring")) {
    synergy += 1;
    passiveParts.push("仲間思い+1");
  }
  const isBondedPair = advs.length >= 2 && advs[0].pair === advs[1].id;
  if (isBondedPair) {
    synergy += 1;
    passiveParts.push("縁+1");
  }

  let bonus = 0;
  if (advs.length === 1 && relics.includes("compass")) {
    bonus += 1;
    passiveParts.push("羅針盤+1");
  }
  let pen = 0;
  if (advs.some((a) => (a.trust || 0) >= 5)) {
    bonus += 1;
    passiveParts.push("信頼MAX+1");
  }

  advs.forEach((a) => {
    if (!a.traitRevealed) return;
    if (a.hidden === "hidden_ace" && qRankV > rankVal(a.rank)) {
      bonus += 2;
      passiveParts.push("隠れ実力者+2");
    }
    if (a.hidden === "late_bloom") {
      if ((a.trust || 0) >= 5) {
        bonus += 2;
        passiveParts.push("大器晩成+2");
      } else if ((a.trust || 0) >= 3) {
        bonus += 1;
        passiveParts.push("大器晩成+1");
      }
    }
    if (a.hidden === "lone_wolf" && advs.length === 1) {
      bonus += 1;
      passiveParts.push("一匹狼+1");
    }
    if (a.hidden === "perfectionist" && q.inspected) {
      bonus += 1;
      passiveParts.push("几帳面+1");
    }
  });

  const supplyParts = [];
  const gear = (q.supplies || []).includes("gear") ? 2 : 0;
  if (gear > 0) supplyParts.push("特注装備+2");
  const tonic = (q.supplies || []).includes("tonic_buff") ? 1 : 0;
  if (tonic > 0) supplyParts.push("薬湯補強+1");
  const scoutBuff = (q.supplies || []).includes("scout_buff") ? 1 : 0;
  if (scoutBuff > 0) supplyParts.push("案内補強+1");

  const isShadyKnown = Boolean(q.shadyRevealed || q.baitRevealed);
  const shadyPressure = isShadyKnown && q.isShady ? 1 : 0;
  const eyePressure = eye >= 4 && isShadyKnown && q.isShady && !relics.includes("audit_mirror") ? 1 : 0;

  const passiveRaw = synergy + bonus;
  const passiveBonus = Math.min(MAX_PASSIVE_BONUS, passiveRaw);
  const supplyBonus = gear + tonic + scoutBuff;
  const rawBaseV = mainR + partnerBonus + passiveBonus;

  // 二人編成で単独時（一匹狼・古びた羅針盤など）より戦力が下がらないよう下限保証
  let maxSoloBaseV = rawBaseV;
  if (advs.length >= 2) {
    advs.forEach((a, idx) => {
      let soloB = relics.includes("compass") ? 1 : 0;
      if ((a.trust || 0) >= 5) soloB += 1;
      if (a.traitRevealed) {
        if (a.hidden === "hidden_ace" && qRankV > rankVal(a.rank)) soloB += 2;
        if (a.hidden === "late_bloom") {
          if ((a.trust || 0) >= 5) soloB += 2;
          else if ((a.trust || 0) >= 3) soloB += 1;
        }
        if (a.hidden === "lone_wolf") soloB += 1;
        if (a.hidden === "perfectionist" && q.inspected) soloB += 1;
      }
      const soloV = effRanks[idx] + Math.min(MAX_PASSIVE_BONUS, soloB);
      if (soloV > maxSoloBaseV) maxSoloBaseV = soloV;
    });
  }
  const soloFloorDiff = Math.max(0, maxSoloBaseV - rawBaseV);

  const baseTarget = questRankTarget(shownRank);
  const unhandledPenalty = unhandled.length * 2;
  const V = Math.max(rawBaseV, maxSoloBaseV) + supplyBonus;
  const T = baseTarget + unhandledPenalty + pen + shadyPressure + eyePressure;
  const margin = V - T;
  const upsetChance = calcPartyUpsetChance(margin, advs, q);
  const isRevealedTrapBait = Boolean(q.isBait && q.baitRevealed && q.baitType !== "boost");
  const hasUnknowns = !q.inspected || advs.some((a) => !a.traitRevealed || a.moleStatus === "unknown" || a.moleStatus === "suspect");
  const knownCollusionRisk =
    !isRevealedTrapBait &&
    (q.shadyRevealed || q.baitRevealed) &&
    q.isShady &&
    advs.some((a) => a.moleStatus === "confirmed");

  const breakdown = {
    totalPower: V,
    targetPower: T,
    mainR,
    partnerBonus,
    passiveRaw,
    passiveBonus,
    passiveCapped: passiveRaw > MAX_PASSIVE_BONUS,
    passiveParts,
    soloFloorApplied: soloFloorDiff > 0,
    soloFloorDiff,
    supplyBonus,
    supplyParts,
    baseTarget,
    shownRank,
    unhandledPenalty,
    unhandledLabels: unhandled.map((t) => DANGER_TAGS[t]?.label).filter(Boolean),
    shadyPressure,
    eyePressure,
    tiredNames,
    localFatigueSaved,
  };

  if (isRevealedTrapBait) {
    const hasAce = advs.some((a) => a.rank === "B" || a.rank === "A" || a.rank === "S");
    if (hasAce) {
      return {
        tier: "bait_waste",
        label: "骨折り損",
        margin: 0,
        gaugePct: 68,
        upsetChance: 0,
        hasUnknowns: false,
        breakdown,
        cls: "bg-[#78532a] text-[#fde68a] border border-[#b88a3b]",
      };
    }
    return {
      tier: "bait_counter",
      label: "陽動回避",
      margin: 3,
      gaugePct: 100,
      upsetChance: 0,
      hasUnknowns: false,
      breakdown,
      cls: "bg-[#1e4a50] text-[#5eead4] border border-[#2dd4bf]/70",
    };
  }

  const gaugePct = calcGaugePct(margin);

  if (knownCollusionRisk) {
    return {
      tier: "collusion",
      label: "内通危険",
      margin: -9,
      gaugePct: 100,
      upsetChance: 0,
      hasUnknowns: false,
      breakdown,
      cls: "bg-[#8e2a2b] text-[#fde68a] border border-[#facc15]",
    };
  }

  if (margin >= 2) {
    return {
      tier: "easy",
      label: "余裕",
      margin,
      gaugePct,
      upsetChance: 0,
      hasUnknowns,
      breakdown,
      cls: "bg-[#1e4a50] text-[#5eead4] border border-[#2dd4bf]/60",
    };
  }
  if (margin === 1) {
    return {
      tier: "solid",
      label: "堅実",
      margin,
      gaugePct,
      upsetChance,
      hasUnknowns,
      breakdown,
      cls: "bg-[#256d49] text-[#f5ecd7] border border-[#48a878]/60",
    };
  }
  if (margin === 0) {
    return {
      tier: "even",
      label: "際どい",
      margin,
      gaugePct,
      upsetChance,
      hasUnknowns,
      breakdown,
      cls: "bg-[#b88a3b]/30 text-[#5c3a0e] border border-[#b88a3b]",
    };
  }
  return {
    tier: "reckless",
    label: "無謀",
    margin,
    gaugePct,
    upsetChance: 0,
    hasUnknowns,
    breakdown,
    cls: "bg-[#8e2a2b] text-[#f5ecd7] border border-[#f87171]/60",
  };
}
