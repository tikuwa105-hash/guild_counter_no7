import { DAY_QUEST_TENDENCIES } from "./story";
import {
  ATMOSPHERE_LINES,
  FLAVOR_LINES,
  QUEST_STYLES,
  buildHazardClueText,
  composeQuestBodyText,
  pickFrom,
} from "./questTexts";

export const RANKS = ["E", "D", "C", "B", "A"];
export const rankVal = (r) => Math.max(1, RANKS.indexOf(r) + 1);
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const randStep5 = (lo, hi) => Math.round((lo + Math.random() * (hi - lo)) / 5) * 5;

export const RANK_REWARD_RANGES = {
  E: [25, 45],
  D: [40, 65],
  C: [60, 90],
  B: [85, 125],
  A: [120, 175],
};

export function rankRewardRange(r) {
  return RANK_REWARD_RANGES[r] || [30, 50];
}

export const SEAL_ANOMALIES = {
  pos_shift: {
    memo: "封蝋が規定の押印窪みから大きくズレて押されている",
    praise: "よく気づいたわね。規定の位置から大きく外れてるじゃない、急造の偽物よ。",
  },
  tilt: {
    memo: "封蝋のギルド紋が斜めに大きく傾いている",
    praise: "鋭いわね。印章の向きが斜めに傾いてるわ、正規の係の押し方じゃないわね。",
  },
  upside_down: {
    memo: "封蝋のギルド紋が上下逆さまに押されている",
    praise: "よく気づいたわね、紋章が上下逆さまじゃない。慌てて偽造した証拠よ。",
  },
  size_wrong: {
    memo: "封蝋の大きさが本部支給の正規印と一致していない",
    praise: "目が利くじゃない。正規の印より大きさが違うわ、別の印章を使ってるのね。",
  },
  wrong_mark: {
    memo: "封蝋にギルド紋ではなくマルコ商会の菱紋が押されている",
    praise: "お見事！ これ、ギルドの剣盾じゃなくてマルコ商会の菱紋よ。",
  },
  color_wrong: {
    memo: "封蝋の色が本部支給の朱赤ではなく別顔料になっている",
    praise: "よく見抜いたわね。本部支給の朱赤と顔料が違うわ、別所で作られた蝋ね。",
  },
  chipped: {
    memo: "封蝋の縁が大きく欠け、表面にヒビが入っている",
    praise: "細かいところまで見てるわね。一度剥がして貼り直した破損痕よ。",
  },
  double_press: {
    memo: "封蝋の印影がズレて二重に押し直されている",
    praise: "気づいたのね。別の封蝋の上から無理やり押し直した跡が残ってるわ。",
  },
};

export const SEAL_ANOMALY_KEYS = [
  "pos_shift",
  "tilt",
  "upside_down",
  "wrong_mark",
  "chipped",
  "double_press",
];

export const STAMP_LABELS = {
  "北坑道": "ツルハシ",
  "港湾": "錨",
  "旧市街": "鍵",
  "教会区": "鐘",
  "王都郊外": "車輪",
  "菱紋運送": "輪車",
  "旧港湾組合": "破錨",
  "王都第八管理室": "欠秤",
  "黒曜商会": "黒菱",
  "東倉庫管理会": "割鍵",
  "灰蝋商社": "灰枠",
};

export const DANGER_TAGS = {
  poison: {
    id: "poison",
    label: "毒",
    trait: "毒耐",
    cls: "bg-[#256d49] text-[#f5ecd7]",
    glow: "border-[#48a878] shadow-[0_0_8px_rgba(72,168,120,0.4)]",
    chloeHint: "毒気が流れているみたいね。毒に強い者か、解毒の準備をしてから送り出して。",
    shortFit: "毒への対処が得意な子",
  },
  dark: {
    id: "dark",
    label: "暗闇",
    trait: "暗視",
    cls: "bg-[#364e7a] text-[#f5ecd7]",
    glow: "border-[#6187d4] shadow-[0_0_8px_rgba(97,135,212,0.4)]",
    chloeHint: "足元が見えない現場よ。夜目が利く者か、明かりの扱いに慣れた人を回してちょうだい。",
    shortFit: "暗所慣れした子",
  },
  curse: {
    id: "curse",
    label: "呪い",
    trait: "浄化",
    cls: "bg-[#5f4b8b] text-[#f5ecd7]",
    glow: "border-[#9e86d6] shadow-[0_0_8px_rgba(158,134,214,0.4)]",
    chloeHint: "気味の悪い気配がするわね。呪いやお祓いの心得がある者に任せたほうが安心よ。",
    shortFit: "お祓い慣れした子",
  },
  strong: {
    id: "strong",
    label: "強敵",
    trait: "対強",
    cls: "bg-[#8e2a2b] text-[#f5ecd7]",
    glow: "border-[#e06d7d] shadow-[0_0_8px_rgba(224,109,125,0.4)]",
    chloeHint: "まともにやり合うと骨が折れそうね。腕っ節の強い前衛か、二人組で押し切るのが堅実よ。",
    shortFit: "荒事に強い前衛",
  },
};

export const TRAIT_TO_TAG = {
  "毒耐": "poison",
  "暗視": "dark",
  "浄化": "curse",
  "対強": "strong",
};

export function buildNaturalHazardHint(tagKeys) {
  if (!tagKeys || tagKeys.length === 0) {
    return "裏を取ったけど、この書類に危険はなさそうね。安心して送り出しなさい。";
  }
  if (tagKeys.length === 1) return DANGER_TAGS[tagKeys[0]].chloeHint;
  const labels = tagKeys.map((t) => DANGER_TAGS[t].label).join("と");
  const fits = tagKeys.map((t) => DANGER_TAGS[t].shortFit).join("、");
  return `${labels}の気配が重なっているわ。${fits}を組ませて備えるのが無難ね。`;
}

export const AREAS = [
  {
    id: "北坑道",
    code: "K",
    subs: ["第3縦坑", "トロッコ軌道", "旧排水路", "崩落跡脇"],
    distinctSubs: ["第3縦坑", "トロッコ軌道", "崩落跡脇"],
    factions: ["採掘組合", "坑道保全部", "鉱石搬出班"],
    notice: "※北坑道・第3縦坑は今朝の落盤で封鎖中（立入不可）。",
    contradictSub: "第3縦坑",
    contradictMemo: "他依頼の公式連絡と矛盾：今朝の落盤で封鎖中の「第3縦坑」が現場になっている",
  },
  {
    id: "港湾",
    code: "P",
    subs: ["税関裏桟橋", "倉庫街東", "第3埠頭", "旧灯台下"],
    distinctSubs: ["税関裏桟橋", "第3埠頭", "旧灯台下"],
    factions: ["港湾組合", "税関事務局", "荷役組合"],
    notice: "※港湾・第3埠頭は濃霧のため入港・立入全面禁止。",
    contradictSub: "第3埠頭",
    contradictMemo: "他依頼の公式連絡と矛盾：濃霧で全面禁止の「第3埠頭」が現場になっている",
  },
  {
    id: "旧市街",
    code: "O",
    subs: ["時計塔裏", "古市場跡", "地下水道三区", "廃礼拝堂"],
    distinctSubs: ["時計塔裏", "古市場跡", "地下水道三区"],
    factions: ["旧市街自治会", "王都書記局", "水利管理庁"],
    notice: "※旧市街・地下水道三区は消毒のため本日終日立入禁止。",
    contradictSub: "地下水道三区",
    contradictMemo: "他依頼の公式連絡と矛盾：消毒で終日立入禁止の「地下水道三区」が現場になっている",
  },
  {
    id: "教会区",
    code: "C",
    subs: ["北納骨堂", "礼拝堂裏回廊", "地下書庫", "鐘楼別棟"],
    distinctSubs: ["北納骨堂", "礼拝堂裏回廊", "鐘楼別棟"],
    factions: ["教会区評議会", "救護院連盟", "聖堂管理部"],
    notice: "※教会区・北納骨堂は儀礼のため聖職者以外立入厳禁。",
    contradictSub: "北納骨堂",
    contradictMemo: "他依頼の公式連絡と矛盾：聖職者以外立入厳禁の「北納骨堂」が現場になっている",
  },
  {
    id: "王都郊外",
    code: "S",
    subs: ["街道関所", "森の廃屋", "薬草採取林", "東街道石橋"],
    distinctSubs: ["街道関所", "森の廃屋", "薬草採取林", "東街道石橋"],
    factions: ["荷馬車組合", "街道警備隊", "診療所連盟"],
    notice: "※王都郊外・東街道石橋は増水崩落のため本日全面通行止め。",
    contradictSub: "東街道石橋",
    contradictMemo: "他依頼の公式連絡と矛盾：増水崩落で通行止めの「東街道石橋」が現場になっている",
  },
];

export const BENIGN_NOTICES = [
  { areaId: "旧市街", text: "※本日は定期市のため旧市街の大通りは混雑見込み（通行可）。" },
  { areaId: "港湾", text: "※港湾倉庫街は荷揚げ時間帯につき馬車の往来に注意。" },
  { areaId: "教会区", text: "※教会区鐘楼は正午に時報の鐘が鳴るが通常通り通行できる。" },
  { areaId: "王都郊外", text: "※王都郊外の街道関所は本日も通常通り検問を実施中。" },
  { areaId: "北坑道", text: "※北坑道の休憩所では本日温かい茶湯を配布している。" },
  { areaId: null, text: "※ギルド本部の定期便は夕刻到着予定（各窓口は通常稼働）。" },
];

export const WATCHLIST_ORGS = [
  { org: "菱紋運送", role: "手配係", status: "取引停止・関連疑惑", stampType: "org", memo: "要注意名義：取引停止中の菱紋運送（専用印・商会との関連が疑われる）からの持ち込みだ" },
  { org: "旧港湾組合", role: "連絡係", status: "解散済", stampType: "org", memo: "失効名義：二年前に解散した旧港湾組合の専用印が使われている" },
  { org: "王都第八管理室", role: "書記", status: "廃止済", stampType: "org", memo: "失効名義：すでに廃止された王都第八管理室の専用印で出されている" },
  { org: "黒曜商会", role: "代理", status: "取引停止", stampType: "org", memo: "要注意名義：架空口座の疑いで取引停止中の黒曜商会の専用印からの持ち込みだ" },
  { org: "東倉庫管理会", role: "番頭", status: "解散済", stampType: "org", memo: "失効名義：すでに解散済みの東倉庫管理会の専用印が使われている" },
  { org: "灰蝋商社", role: "仲介人", status: "認可取消", stampType: "org", memo: "要注意名義：偽造印の流通疑いで認可を取り消された灰蝋商社の専用印からの持ち込みだ" },
];

export const DESK_RELICS = [
  { id: "magnifier", name: "拡大鏡", desc: "書類検分を見事に的中させるたび報奨金+10G" },
  { id: "inkwell", name: "予備インク壺", desc: "見送った不審・陽動書類ごとに整理手当+15G" },
  { id: "rulebook", name: "ギルド規約集", desc: "二人組で送り出した際の連携力がさらに上がる" },
  { id: "medbox", name: "応急薬箱", desc: "気付け薬湯が20G引き（20G）になる" },
  { id: "rosterbook", name: "控え名簿", desc: "控えを呼ぶと最初から素性が分かり信頼も上がる" },
  { id: "sealbox", name: "真鍮の印箱", desc: "本部の目が2以上の日の危険手当がさらに+15G" },
];

export const SUPPLIES = [
  { id: "tonic", name: "気付け薬湯", baseCost: 40, float: "+回復", desc: "負傷・疲労を全快（万全なら本日補強＆疲労予防）" },
  { id: "gear", name: "特注装備", baseCost: 55, float: "+武装", desc: "この依頼の成功率と大成功の見込みを大きく底上げ" },
  { id: "hush", name: "口止め茶菓子", baseCost: 45, float: "+保険", desc: "失敗時の負傷と信用印割れを防止・賠償半減" },
];

export const ASSESSMENT_RANKS = [
  { rank: 1, roman: "I", name: "標準査定", stamps: 4, startGold: 95, shady: 0.5, extraTag: 0.25, desc: "4件から最大3件を選ぶ7日間。書類の照合と雇い代のやりくりが鍵。" },
  { rank: 2, roman: "II", name: "実務査定", stamps: 4, startGold: 90, shady: 0.58, extraTag: 0.35, desc: "控番号や報酬金の巧妙な細工が増加。観察眼で手間と資金を守れ。" },
  { rank: 3, roman: "III", name: "厳格査定", stamps: 3, startGold: 85, shady: 0.65, extraTag: 0.45, desc: "信用スタンプ3個開始。重い案件と陽動の見極めが勝敗を分ける。" },
  { rank: 4, roman: "IV", name: "特務査定", stamps: 3, startGold: 80, shady: 0.72, extraTag: 0.55, desc: "巧妙な偽装が増加。固定6名のローテーションと信頼育成が生命線。" },
  { rank: 5, roman: "V", name: "筆頭査定", stamps: 3, startGold: 75, shady: 0.8, extraTag: 0.65, desc: "最高難度。突破で専用の筆頭結末を解放。" },
];

export const SPECIAL_OPS = [
{ id: "prequel", title: "外伝：消された名簿", days: 7, stamps: 3, startGold: 95, startEye: 0, goalText: "証拠 3件以上", moleCount: 1, badge: "7日間・セドリック", desc: "二年前の北坑道事故。クロエと元相棒セドリックが追った名簿の闇を辿り、7日間で証拠3件以上を集める。" },
{
    id: "first_window",
    locked: true,
    title: "外伝：第一窓口の華",
    badge: "近日公開・クロエ前日譚",
    desc: "左遷される前、まだ誇りと基準を信じていた第一窓口時代のクロエ。完璧な書式に隠れた「上層部の忖度」と向き合う。",
  },
  {
    id: "inspector_log",
    locked: true,
    title: "外伝：査察局・影の記録",
    badge: "近日公開・査察視点",
    desc: "監視する側から覗く第七窓口。どこまでを見逃し、どこで切るのかを天秤にかける極秘監査。",
  },
];

const CLIENT_TITLES = ["書記官", "現場監督", "代理", "会計係", "管理人", "手配役", "世話役", "番頭"];
const genClientForArea = (areaObj) => `${pick(areaObj.factions)}・${pick(CLIENT_TITLES)}`;
const genWrongJurisdictionClient = (areaObj) => {
  const other = pick(AREAS.filter((a) => a.id !== areaObj.id));
  return { client: `${pick(other.factions)}・${pick(CLIENT_TITLES)}`, otherArea: other.id };
};

const CLIENT_ANOMALY_ANON = [
  { name: "——", memo: "無記名依頼：正規窓口では依頼人の所属・実名と承認印が必須だ" },
  { name: "関係者一同", memo: "名義曖昧：責任者の実名・所属が記されておらず承認印もない" },
  { name: "代理人の代理", memo: "名義曖昧：誰からの依頼なのか辿れない不審な名義だ" },
  { name: "担当", memo: "記載不備：依頼人の氏名と所属組織が抜け落ちている" },
];

const CLIENT_PERSONA_MISMATCH = [
  "追伸、当方は表通りのパン屋の女将だが直接届けに来た。",
  "※差し出しは角の鍛冶屋・親方より（組合には内緒だ）。",
  "なお私は通りがかりの旅商なので、組合へは問い合わせるな。",
  "※実のところ酒場の常連同士で出し合った頼みだ、内密に頼む。",
];

function appendSentenceClean(base, extra) {
  if (!extra) return base;
  const trimmedBase = String(base || "").trim();
  const trimmedExtra = String(extra).trim();
  if (!trimmedBase) return trimmedExtra;
  const sep = /[。！？]$/.test(trimmedBase) ? " " : "。";
  return `${trimmedBase}${sep}${trimmedExtra}`.replace(/。。+/g, "。");
}

function applyDateAreaAnomaly(areaObj, day, subLoc, bodyText) {
  const badDay = day === 1 ? 2 : Math.random() < 0.5 ? day - 1 : day + 1;
  return {
    dateDisplay: `${badDay}日目`,
    areaDisplay: `${areaObj.id}・${subLoc}`,
    bodyText,
    memo: `日付の不一致：本日は${day}日目なのに「${badDay}日目」の日付になっている`,
  };
}

function buildClientAnomaly(areaObj, bodyText, isBait = false) {
  const mode = pick(
    isBait
      ? ["wrong_stamp", "marco_stamp", "wrong_jurisdiction", "shady_org", "missing_stamp"]
      : ["wrong_stamp", "missing_stamp", "marco_stamp", "void_stamp", "wrong_jurisdiction", "anonymous", "shady_org"]
  );
  if (mode === "wrong_stamp") {
    const other = pick(AREAS.filter((a) => a.id !== areaObj.id));
    return {
      client: genClientForArea(areaObj),
      clientStamp: other.id,
      bodyText,
      memo: `承認印違い：${areaObj.id}（${STAMP_LABELS[areaObj.id]}）ではなく、${other.id}（${STAMP_LABELS[other.id]}）の組合印が押されている`,
    };
  }
  if (mode === "missing_stamp") {
    const client = Math.random() < 0.3
      ? `${pick(areaObj.factions)}・見習い`
      : genClientForArea(areaObj);
    return {
      client,
      clientStamp: "none",
      bodyText,
      memo: "承認印なし：依頼人欄に所属組合の承認印が押されていない",
    };
  }
  if (mode === "marco_stamp") {
    return {
      client: genClientForArea(areaObj),
      clientStamp: "marco_stamp",
      bodyText,
      memo: "不審な承認印：組合の紋章ではなく、マルコ商会系の菱紋印が紛れ込んでいる",
    };
  }
  if (mode === "void_stamp") {
    return {
      client: genClientForArea(areaObj),
      clientStamp: `void_stamp:${areaObj.id}`,
      bodyText,
      memo: `失効印：${areaObj.id}の承認印に取り消し線が入っており、無効な旧印が使われている`,
    };
  }
  if (mode === "wrong_jurisdiction") {
    const w = genWrongJurisdictionClient(areaObj);
    return {
      client: w.client,
      clientStamp: w.otherArea,
      bodyText,
      memo: isBait
        ? `管轄違い：${w.otherArea}の組織（${STAMP_LABELS[w.otherArea]}印）が${areaObj.id}へ高報酬で釣ろうとしている`
        : `管轄違い：${w.otherArea}の組織（${STAMP_LABELS[w.otherArea]}印）が${areaObj.id}の案件を承認している`,
    };
  }
  if (mode === "anonymous") {
    const a = pick(CLIENT_ANOMALY_ANON);
    return { client: a.name, clientStamp: "none", bodyText, memo: a.memo };
  }
  if (mode === "shady_org") {
    const s = pick(WATCHLIST_ORGS);
    const spoofOtherArea = Math.random() < 0.45;
    const chosenStamp = spoofOtherArea ? pick(AREAS).id : s.org;
    const memo = spoofOtherArea
      ? `名簿＆印の偽装：要注意団体「${s.org}」なのに、${chosenStamp}（${STAMP_LABELS[chosenStamp]}印）の承認印を騙っている`
      : s.memo;
    return {
      client: `${s.org}・${s.role}`,
      clientStamp: chosenStamp,
      bodyText,
      memo,
    };
  }
  const normalClient = genClientForArea(areaObj);
  const mismatchLine = pick(CLIENT_PERSONA_MISMATCH);
  return {
    client: normalClient,
    clientStamp: areaObj.id,
    bodyText: appendSentenceClean(bodyText, mismatchLine),
    memo: `名義の食い違い：依頼人欄は「${normalClient}」なのに、本文では別人を名乗っている`,
  };
}

const BAIT_BOASTS = [
  { noun: "最上級戦力による特別調査", verb: "一番の腕利きを至急送り込んで" },
  { noun: "一流どころ限定の危険区域検分", verb: "最強の切り札をここへ回して" },
  { noun: "主力級のみ参加可の緊急護衛", verb: "熟練の主力陣を最優先で派遣して" },
  { noun: "報奨無制限の大物討伐下見", verb: "命知らずのエース格を今すぐ寄越して" },
];

const QUEST_ACTIONS = [
  { title: "薬草採取と検分", noun: "薬草の生育確認と採取", verb: "薬草の生育を確かめて採取して", areas: null },
  { title: "夜間倉庫の見回り", noun: "倉庫周辺の戸締りと見回り", verb: "倉庫の戸締りを見回って", areas: null },
  { title: "荷馬車の経路護衛", noun: "荷馬車の搬入路の安全確認", verb: "荷馬車の通り道を見届けて", areas: null },
  { title: "異音の出所調査", noun: "夜な夜な響く物音の出所確認", verb: "変な物音の正体を確かめて", areas: null },
  { title: "積荷目録の照合", noun: "積荷と荷札の点数照合", verb: "積荷と荷札の数を照合して", areas: null },
  { title: "遺失物の回収", noun: "置き忘れた測量具の回収", verb: "置き忘れた測量具を取ってきて", areas: null },
  { title: "案内板の掛け直し", noun: "外れかけた案内板の補修", verb: "外れかけた案内板を掛け直して", areas: null },
  { title: "迷い犬の保護", noun: "迷い込んだ飼い犬の捜索", verb: "迷い込んだ飼い犬を捜し出して", areas: null },
  { title: "野良猫被害の片付け", noun: "野良猫に荒らされた棚の整理", verb: "野良猫に荒らされた棚を片付けて", areas: null },
  { title: "雨漏り箇所の点検", noun: "雨漏りしている箇所の応急確認", verb: "雨漏りしている箇所を点検して", areas: null },
  { title: "資材搬入の立ち会い", noun: "資材搬入の立ち会い確認", verb: "資材の搬入に立ち会って", areas: null },
  { title: "境界線の巡察確認", noun: "区画境界の異常有無の確認", verb: "境界線に異常がないか巡察して", areas: null },
  { title: "排水弁の詰まり点検", noun: "詰まりかけた排水弁の点検", verb: "詰まりかけた排水弁を見て", areas: ["北坑道", "旧市街"] },
  { title: "坑道標識の塗り直し", noun: "薄れた坑道標識の書き直し", verb: "かすれた坑道標識を確認して", areas: ["北坑道"] },
  { title: "カモメに奪われた目録捜索", noun: "カモメに持ち去られた荷札の回収", verb: "カモメが運んだ荷札を取り戻して", areas: ["港湾"] },
  { title: "係留鎖の錆び確認", noun: "潮で錆びた係留鎖の点検", verb: "潮で傷んだ係留鎖を点検して", areas: ["港湾"] },
  { title: "鳩の巣の引っ越し手配", noun: "軒下にできた鳩の巣の移設", verb: "軒下の鳩の巣をそっと移して", areas: ["旧市街", "教会区"] },
  { title: "石畳の陥没測量", noun: "沈み始めた石畳の寸法計測", verb: "沈みかけた石畳の広さを測って", areas: ["旧市街"] },
  { title: "行方不明の賛美歌集捜索", noun: "書架から消えた賛美歌集の捜索", verb: "見当たらない賛美歌集を捜して", areas: ["教会区"] },
  { title: "蝋燭倉庫の棚卸し", noun: "儀礼用蝋燭の在庫数え", verb: "儀礼用蝋燭の在庫を数えて", areas: ["教会区"] },
  { title: "道標の苔落とし", noun: "苔むした古い道標の清掃と確認", verb: "古い道標の苔を落として確かめて", areas: ["王都郊外"] },
  { title: "風車小屋の羽根点検", noun: "軋み始めた風車の羽根確認", verb: "軋み始めた風車の羽根を見て", areas: ["王都郊外"] },
];

export const RARE_DOCS = [
  { id: "r1", cond: (ctx) => ctx.eye >= 3, area: "教会区", title: "地下書庫・封じられた頁", rank: "C", reward: 80, tags: ["curse"], shady: true, text: "二年前と同じインクで書かれた頁が戻された。鏡を背にして作業せよ。名は呼ばれるな。" },
  { id: "r2", cond: (ctx) => ctx.eye >= 2, area: "港湾", title: "深夜桟橋・黒い木箱", rank: "C", reward: 85, tags: ["poison"], shady: true, text: "無記名の荷。カナリアの籠を一つ借りていけ。港湾組合の台帳には載っていない。" },
  { id: "r3", cond: (ctx) => ctx.maxTrust >= 2, area: "王都郊外", title: "街道関所・古い恩返し", rank: "D", reward: 60, tags: [], shady: false, text: "こないだ助けられた御者だ。お礼代わりに、荷の確認を手伝ってくれる腕利きを頼みたい。" },
  { id: "r4", cond: (ctx) => ctx.day >= 5, area: "北坑道", title: "第3縦坑・消えた番号札", rank: "B", reward: 115, tags: ["dark", "strong"], shady: true, text: "二年前の事故現場から番号札が見つかった。油壺を倍持て。予備の担架も用意しろ。" },
  { id: "r5", cond: (ctx) => ctx.totalClears >= 1, area: "旧市街", title: "時計塔裏・二度目の封蝋", rank: "C", reward: 75, tags: ["curse"], shady: true, text: "以前お前が処理したはずの控が、なぜか再び第7へ回ってきた。箱の中身を絶対に数えるな。" },
  { id: "r6", cond: (ctx) => ctx.day >= 3, area: "港湾", title: "旧灯台下・濡れた伝言", rank: "D", reward: 55, tags: ["dark"], shady: false, text: "潮が引く間だけ入れる。昼でも提灯が消えるから気を付けろ。" },
  { id: "r7", cond: (ctx) => ctx.eye >= 3, area: "旧市街", title: "古市場跡・無印の帳簿", rank: "C", reward: 80, tags: [], shady: true, text: "マルコ商会の名前だけ黒く塗り潰された帳簿だ。急げ、見られている。" },
  { id: "r8", cond: (ctx) => ctx.maxTrust >= 2, area: "教会区", title: "救護院・薬草の急配", rank: "E", reward: 40, tags: [], shady: false, text: "いつも丁寧に回してくださり感謝します。今日は静かな運搬ですので、どなたでも。" },
  { id: "r9", cond: (ctx) => ctx.day >= 4, area: "北坑道", title: "旧排水路・銀貨の変色", rank: "C", reward: 70, tags: ["poison"], shady: false, text: "点検に入った者の銀貨が真っ黒になった。帰還後のうがい薬はこちらで用意する。" },
  { id: "r10", cond: (ctx) => ctx.totalClears >= 1, area: "王都郊外", title: "森の廃屋・折れた剣", rank: "B", reward: 105, tags: ["strong"], shady: false, text: "先発隊の剣が途中で折れて戻った。逃げ道を一本先に空けておけ。" },
  { id: "r11", cond: (ctx) => ctx.day >= 5, area: "港湾", title: "税関裏・差戻された控", rank: "D", reward: 60, tags: ["poison"], shady: true, text: "本来は税関が止めたはずの荷。濡れ布を口に巻くよう指示がある。" },
  { id: "r12", cond: (ctx) => ctx.eye >= 4, area: "教会区", title: "礼拝堂裏・匿名の告発", rank: "C", reward: 85, tags: ["curse"], shady: true, text: "査察局の目が光っている。塩を三つまいてから、古い祭壇の下を確かめろ。" },
  // 幾重にも増やしたレア枠（第2層：中盤〜条件複合）
  { id: "r13", cond: (ctx) => ctx.day >= 2 && ctx.maxTrust >= 1, area: "旧市街", title: "水門番小屋・合言葉の控え", rank: "D", reward: 55, tags: [], shady: false, text: "合言葉は不要だ。古びた錠前を油で鳴らさず開けて、中の伝言だけ持ち帰ってくれ。" },
  { id: "r14", cond: (ctx) => ctx.day >= 3 && ctx.eye >= 1, area: "港湾", title: "外洋防波堤・潮待ちの箱", rank: "C", reward: 80, tags: ["dark"], shady: true, text: "干潮の二十分だけ足場が出る。提灯の芯を短く切ってから降りろ。" },
  { id: "r15", cond: (ctx) => ctx.totalClears >= 1 && ctx.maxTrust >= 1, area: "北坑道", title: "休止坑道・古い坑夫歌", rank: "C", reward: 85, tags: ["curse"], shady: false, text: "奥で歌が聞こえても返事をするな。道具箱の底に挟まった木札だけ回収してくれ。" },
  { id: "r16", cond: (ctx) => ctx.day >= 4 && ctx.eye >= 2, area: "王都郊外", title: "古街道・検問抜きの荷札", rank: "B", reward: 110, tags: ["strong"], shady: true, text: "正規の通行証より先に荷札が回ってきた。見張りの視線が切れる隙を狙え。" },
  // 幾重にも増やしたレア枠（第3層：高難度・周回特化）
  { id: "r17", cond: (ctx) => ctx.totalClears >= 2 || (ctx.eye >= 3 && ctx.day >= 5), area: "教会区", title: "地下納骨堂・白蝋の署名", rank: "B", reward: 120, tags: ["curse", "dark"], shady: true, text: "署名欄が乾いていない。蝋燭を二本とも消してから、台帳の余白を写せ。" },
  { id: "r18", cond: (ctx) => ctx.totalClears >= 2 && ctx.maxTrust >= 2, area: "港湾", title: "沈没船の船倉・真鍮の鍵", rank: "A", reward: 150, tags: ["poison", "dark"], shady: true, text: "水底から引き揚げた鍵だ。錆の粉を吸い込むな、息を継ぐ場所を先に決めろ。" },
  { id: "r19", cond: (ctx) => ctx.day >= 6 && ctx.eye >= 3, area: "北坑道", title: "深部試掘坑・記録外の鉱脈", rank: "A", reward: 160, tags: ["strong", "poison"], shady: true, text: "どの地図にも載っていない試掘跡だ。帰還後の報告は口頭だけに留めろ。" },
  { id: "r20", cond: (ctx) => ctx.totalClears >= 1 && ctx.eye >= 4, area: "旧市街", title: "査察控室・二重の封印", rank: "B", reward: 125, tags: ["curse"], shady: true, text: "本部の封蝋の上に別の印が重なっている。触れる前に必ず手袋を替えろ。" },
];

function nextUniqueSerial(code, dayNum, usedSerials) {
  for (let i = 0; i < 40; i++) {
    const s = `${code}-${dayNum}${randInt(10, 95)}`;
    if (!usedSerials.has(s)) {
      usedSerials.add(s);
      return s;
    }
  }
  const fallback = `${code}-${dayNum}${10 + (usedSerials.size % 85)}`;
  usedSerials.add(fallback);
  return fallback;
}

function buildReceiptAnomaly(areaObj, day, sharedSerial = null, usedSerials = new Set()) {
  const baseSerial = sharedSerial || nextUniqueSerial(areaObj.code, day, usedSerials);
  const num = Number(baseSerial.slice(-2)) || randInt(10, 95);
  if (sharedSerial) {
    return {
      headerStamp: `第7窓口・控-${sharedSerial}`,
      headerAnom: true, serialTamperIdx: -1, statusStamp: null, kind: "contradiction",
      memo: `他依頼と控番号（${sharedSerial}）が重複している（二重持ち込みの疑い）`,
    };
  }
  const type = pick(["code_mismatch", "window_mismatch", "band_mismatch", "format_typo", "ink_tamper"]);
  if (type === "code_mismatch") {
    const other = pick(AREAS.filter((a) => a.id !== areaObj.id));
    return {
      headerStamp: `第7窓口・控-${other.code}-${day}${num}`,
      headerAnom: true, serialTamperIdx: -1, statusStamp: null, kind: "shady",
      memo: `エリアコード違い：${areaObj.id}（${areaObj.code}）なのに「${other.code}」になっている`,
    };
  }
  if (type === "window_mismatch") {
    const w = pick([2, 3, 9]);
    return {
      headerStamp: `第${w}窓口・控-${baseSerial}`,
      headerAnom: true, serialTamperIdx: -1, statusStamp: null, kind: "shady",
      memo: `正規の「第7窓口」ではなく「第${w}窓口」の受付印が混入している`,
    };
  }
  if (type === "band_mismatch") {
    const badDay = day <= 3 ? day + 2 : day - 2;
    return {
      headerStamp: `第7窓口・控-${areaObj.code}-${badDay}${num}`,
      headerAnom: true, serialTamperIdx: -1, statusStamp: null, kind: "shady",
      memo: `番号帯ルール違反：${day}日目（${day}00番台）なのに「${badDay}${num}」になっている`,
    };
  }
  if (type === "format_typo") {
    const variants = [
      { str: `第7窓口・仮-${areaObj.code}-${day}${num}`, note: "正規「控」ではなく「仮-」表記の非正規票" },
      { str: `第7窓口・控-${areaObj.code}-${num}`, note: "控番号の桁抜け（正規は3桁）" },
      { str: `第7窓口・控-${areaObj.code}-${day}${num}4`, note: "控番号が4桁に書き足されている" },
      { str: `第7窓口・控-${areaObj.code}-${day}O${num % 10}`, note: "数字の0が英字「O」にすり替えられている" },
    ];
    const v = pick(variants);
    return { headerStamp: v.str, headerAnom: true, serialTamperIdx: -1, statusStamp: null, kind: "shady", memo: `書式・誤字偽造：${v.note}` };
  }
  return {
    headerStamp: `第7窓口・控-${baseSerial}`,
    headerAnom: true, serialTamperIdx: baseSerial.length - 1, statusStamp: null, kind: "shady",
    memo: "控番号の1桁だけインクが濃く傾いており、後から書き直された跡がある",
  };
}

function applySubtleRewardAnomaly(type, rank) {
  if (type === "underpriced") {
    const reward = pick([25, 30, 35]);
    return {
      reward,
      rewardDisplaySuffix: "G",
      rewardTamperIdx: -1,
      rewardFootnote: null,
      bodyExtra: null,
      kind: "shady",
      memo: `不当圧縮：${rank}ランクに対して報酬が安すぎる（${reward}G・中抜きの疑い）`,
    };
  }
  const reward = randStep5(105, 135);
  return {
    reward,
    rewardDisplaySuffix: "G",
    rewardTamperIdx: -1,
    rewardFootnote: null,
    bodyExtra: null,
    kind: "bait",
    memo: `相場逸脱：${rank}ランクに対して報酬が高すぎる（${reward}G・陽動の疑い）`,
  };
}

const TITLE_BODY_MISMATCH_PAIRS = [
  {
    matchTitle: "迷い犬の保護",
    bodyOverride: "迷い込んだ飼い猫を捜してほしい。首輪の鈴が鳴るはずだ。",
    memo: "表題と本文の食い違い：案件名は「迷い犬の保護」だが、本文は「飼い猫の捜索」になっている",
  },
  {
    matchTitle: "野良猫被害の片付け",
    bodyOverride: "裏庭を荒らした大型犬を柵際から追い払ってほしい。柵の隙間から入ったらしい。",
    memo: "表題と本文の食い違い：案件名は「野良猫被害の片付け」だが、本文は「大型犬の対処」になっている",
  },
  {
    matchTitle: "薬草採取と検分",
    bodyOverride: "倉庫に届いた積荷と荷札の点数を照合してほしい。荷崩れがないかもあわせて確認してくれ。",
    memo: "表題と本文の食い違い：案件名は「薬草採取と検分」だが、本文は「積荷と荷札の照合」になっている",
  },
  {
    matchTitle: "夜間倉庫の見回り",
    bodyOverride: "昼間の搬入立ち会いをお願いしたい。正午すぎに荷車が二台入る予定だ。",
    memo: "表題と本文の食い違い：案件名は「夜間倉庫の見回り」だが、本文は「昼間の搬入立ち会い」になっている",
  },
  {
    matchTitle: "案内板の掛け直し",
    bodyOverride: "係留鎖の錆び具合を点検してほしい。金具の緩みもあわせて見ておいてくれ。",
    memo: "表題と本文の食い違い：案件名は「案内板の掛け直し」だが、本文は「係留鎖の点検」になっている",
  },
  {
    matchTitle: "遺失物の回収",
    bodyOverride: "雨漏りしている箇所の応急確認をしてほしい。天井板の傷みも確かめてくれ。",
    memo: "表題と本文の食い違い：案件名は「遺失物の回収」だが、本文は「雨漏り箇所の点検」になっている",
  },
  {
    matchTitle: "排水弁の詰まり点検",
    bodyOverride: "儀礼用蝋燭の在庫を数えてほしい。箱ごとの員数確認で構わない。",
    memo: "表題と本文の食い違い：案件名は「排水弁の詰まり点検」だが、本文は「蝋燭の棚卸し」になっている",
  },
  {
    matchTitle: "行方不明の賛美歌集捜索",
    bodyOverride: "軋み始めた風車の羽根を確認してほしい。風の強い日は無理をしないように。",
    memo: "表題と本文の食い違い：案件名は「賛美歌集の捜索」だが、本文は「風車の羽根点検」になっている",
  },
  {
    matchTitle: "石畳の陥没測量",
    bodyOverride: "荷馬車の搬入路を護衛してほしい。交差点の前後まで付き添ってくれ。",
    memo: "表題と本文の食い違い：案件名は「石畳の陥没測量」だが、本文は「荷馬車の護衛」になっている",
  },
  {
    matchTitle: "異音の出所調査",
    bodyOverride: "資材の搬入に立ち会ってほしい。荷下ろしの順番だけ控えておいてくれ。",
    memo: "表題と本文の食い違い：案件名は「異音の出所調査」だが、本文は「資材搬入の立ち会い」になっている",
  },
  {
    matchTitle: "境界線の巡察確認",
    bodyOverride: "古い道標の苔を落として確認してほしい。彫り文字が読めるようになれば十分だ。",
    memo: "表題と本文の食い違い：案件名は「境界線の巡察確認」だが、本文は「道標の苔落とし」になっている",
  },
  {
    matchTitle: "坑道標識の塗り直し",
    bodyOverride: "カモメに奪われた荷札を回収してほしい。波打ち際を重点的に探してくれ。",
    memo: "表題と本文の食い違い：案件名は「坑道標識の塗り直し」だが、本文は「荷札の回収」になっている",
  },
];

function applyTitleBodyMismatch(day, dayQuests) {
  if (day < 2 || dayQuests.length < 1 || Math.random() > 0.35) return dayQuests;

  const isEligible = (q) =>
    !q.isFinal &&
    !q.isRare &&
    !q.anomalies?.body &&
    Object.keys(q.anomalies || {}).length < 2;

  const candidates = dayQuests
    .map((q, idx) => {
      const bareTitle = String(q.title || "").replace(/^[^：]+：/, "");
      const pair = TITLE_BODY_MISMATCH_PAIRS.find((p) => p.matchTitle === bareTitle);
      return { q, idx, bareTitle, pair };
    })
    .filter(({ q, pair }) => pair && isEligible(q));

  if (candidates.length > 0 && Math.random() < 0.65) {
    const { idx: targetIdx, pair } = pickFrom(candidates);
    return dayQuests.map((q, idx) => {
      if (idx !== targetIdx) return q;
      const nextAnomalies = { ...(q.anomalies || {}) };
      nextAnomalies.body = { kind: "contradiction", memo: pair.memo };
      return {
        ...q,
        text: pair.bodyOverride,
        isShady: true,
        shadyMemo: q.shadyMemo || pair.memo,
        anomalies: nextAnomalies,
      };
    });
  }

  const dynCands = dayQuests
    .map((q, idx) => ({ q, idx, bareTitle: String(q.title || "").replace(/^[^：]+：/, "") }))
    .filter(({ q }) => isEligible(q));
  if (!dynCands.length) return dayQuests;
  const { idx: targetIdx, bareTitle } = pickFrom(dynCands);
  const otherPool = QUEST_ACTIONS.filter((a) => a.title !== bareTitle);
  const otherAct = pickFrom(otherPool.length ? otherPool : QUEST_ACTIONS);
  const memo = `表題と本文の食い違い：案件名は「${bareTitle}」だが、本文は「${otherAct.title}」の作業内容になっている`;
  const text = `${otherAct.noun}を優先して進めてほしい。現場の控えは後でまとめる。`;
  return dayQuests.map((q, idx) => {
    if (idx !== targetIdx) return q;
    const nextAnomalies = { ...(q.anomalies || {}) };
    nextAnomalies.body = { kind: "contradiction", memo };
    return { ...q, text, isShady: true, shadyMemo: q.shadyMemo || memo, anomalies: nextAnomalies };
  });
}

export function generateDayQuests(day, modeId, rankCfg, currentEye, ctxMeta = {}) {
  const tier = day <= 2 ? "easy" : day <= 4 ? "med" : "weird";
  const tendency = DAY_QUEST_TENDENCIES[day] || {};
  const shadyChance = Math.min(0.95, rankCfg.shady + (tendency.shadyBoost || 0));
  const contradictionPool = tendency.contradictionBias || ["area", "serial", "client", "none_same_area"];
  const contradictionType = pick(contradictionPool);

  const sharedArea = pick(AREAS);
  const sharedSubsShuffled = [...sharedArea.subs].sort(() => Math.random() - 0.5);
  const usedSerials = new Set();
  const sharedSerial = nextUniqueSerial(sharedArea.code, day, usedSerials);
  const sharedClient = genClientForArea(sharedArea);
  const usedTitles = new Set();
  const usedRewardTypes = new Set();

  const pickUniqueRewardType = (candidates) => {
    const fresh = candidates.filter((t) => !usedRewardTypes.has(t));
    const chosen = pick(fresh.length ? fresh : candidates);
    usedRewardTypes.add(chosen);
    return chosen;
  };

  const baitProb = modeId !== "main" ? (day === 2 ? 1 : 0.55) : (tendency.baitChance ?? 0.62);
  const spawnBait = day >= 2 && Math.random() < baitProb;
  const rareCandidates = RARE_DOCS.filter((r) =>
    r.cond({
      eye: currentEye,
      maxTrust: ctxMeta.maxTrust || 0,
      day,
      totalClears: ctxMeta.totalClears || 0,
    })
  );
  const chosenRare = rareCandidates.length > 0 && Math.random() < 0.35 ? pick(rareCandidates) : null;

  const pickActionForArea = (areaId) => {
    const matched = QUEST_ACTIONS.filter((a) => (!a.areas || a.areas.includes(areaId)) && !usedTitles.has(a.title));
    const fallback = QUEST_ACTIONS.filter((a) => !a.areas || a.areas.includes(areaId));
    const chosen = pick(matched.length ? matched : fallback);
    usedTitles.add(chosen.title);
    return chosen;
  };

  const rawQuests = [0, 1, 2, 3].map((slot) => {
    const isFinal = modeId === "main" && day === 7 && slot === 2;
    const isBaitSlot = spawnBait && slot === 2 && !isFinal;
    const useRare = chosenRare && slot === 3 && !isFinal;

    const areaObj = isFinal
      ? AREAS.find((a) => a.id === "北坑道") || AREAS[0]
      : useRare
      ? AREAS.find((a) => a.id === chosenRare.area) || pick(AREAS)
      : slot === 0 || slot === 1 || (slot === 3 && Math.random() < 0.35)
      ? sharedArea
      : pick(AREAS);

    const subLoc =
      slot === 1 && contradictionType === "area"
        ? areaObj.contradictSub
        : contradictionType === "none_same_area" && areaObj.id === sharedArea.id
        ? slot === 0 ? sharedSubsShuffled[0] : slot === 1 ? sharedSubsShuffled[1] : sharedSubsShuffled[2] || pick(sharedSubsShuffled)
        : contradictionType === "area" && areaObj.id === sharedArea.id
        ? pick(areaObj.subs.filter((s) => s !== areaObj.contradictSub))
        : pick(areaObj.subs);

    const rank = isFinal ? "A"
      : isBaitSlot ? pick(["B", "C", "A"])
      : useRare ? chosenRare.rank
      : slot === 2 ? (day <= 2 ? "C" : day <= 5 ? "B" : "A")
      : day <= 2 ? pick(["E", "D"]) : day <= 4 ? pick(["D", "C"]) : pick(["C", "B"]);

    const allTagKeys = Object.keys(DANGER_TAGS);
    let tags = [];
    if (isFinal) tags = ["dark", "curse"];
    else if (isBaitSlot) tags = [pick(allTagKeys)];
    else if (useRare) tags = [...chosenRare.tags];
    else if (slot === 2) {
      const t1 = pick(allTagKeys);
      const t2 = pick(allTagKeys.filter((k) => k !== t1));
      tags = [t1, t2];
    } else if (slot === 1) {
      tags = [pick(allTagKeys)];
      if (Math.random() < rankCfg.extraTag) tags.push(pick(allTagKeys.filter((k) => !tags.includes(k))));
    } else if (slot === 3 && Math.random() < 0.6) {
      tags = [pick(allTagKeys)];
    }

    const [lo, hi] = rankRewardRange(rank);
    let reward = isFinal ? 160 : useRare ? chosenRare.reward : randStep5(lo, hi);
    let rewardDisplaySuffix = "G";
    let rewardTamperIdx = -1;
    let rewardFootnote = null;
    const isBoostBait = isBaitSlot && Math.random() < 0.35;
    const trueBaitRank = isBaitSlot ? (isBoostBait ? rank : pick(["E", "D"])) : rank;
    const trueBaitReward = isBaitSlot
      ? (isBoostBait
        ? Math.min(210, randStep5(reward + 25, reward + 55))
        : Math.max(15, randStep5(Math.max(15, Math.floor(reward * 0.45)), Math.max(25, Math.floor(reward * 0.7)))))
      : reward;

    let headerStamp = `第7窓口・控-${nextUniqueSerial(areaObj.code, day, usedSerials)}`;
    let headerAnom = false;
    let serialTamperIdx = -1;
    let statusStamp = null;
    let serialDupRole = null;
    let serialDupCode = null;
    let client = genClientForArea(areaObj);
    if (slot >= 2 && contradictionType === "client" && client === sharedClient) {
      const altFactions = areaObj.factions.filter((f) => !sharedClient.startsWith(f));
      if (altFactions.length) client = `${pick(altFactions)}・${pick(CLIENT_TITLES)}`;
    }
    let clientStamp = areaObj.id;
    let dateDisplay = `${day}日目`;
    let areaDisplay = `${areaObj.id}・${subLoc}`;
    let sealVariant = "normal";
    const anomalies = {};
    let isShady = useRare ? chosenRare.shady : false;

    const styleIdx = randInt(0, QUEST_STYLES.length - 1);
    const chosenAction = pickActionForArea(areaObj.id);
    const baitAction = isBaitSlot ? pick(BAIT_BOASTS) : null;
    const title = isFinal
      ? "北坑道・封鎖線査察同行"
      : useRare
      ? `${areaObj.id}：${chosenRare.title}`
      : `${areaObj.id}：${chosenAction.title}`;
    const clueText = tags.length > 0 ? buildHazardClueText(tags[0], tier) : null;
    const flavorText = Math.random() < 0.42 ? pickFrom(FLAVOR_LINES) : null;
    const extraAtmo = Math.random() < 0.12 ? pickFrom(ATMOSPHERE_LINES) : null;
    let bodyText = useRare
      ? chosenRare.text
      : composeQuestBodyText({
          styleIdx,
          subLoc,
          actionObj: baitAction || chosenAction,
          clue: clueText,
          flavor: flavorText,
          atmosphere: extraAtmo,
        });

    let revealedTags = [];
    if (slot === 2 && !isBaitSlot && tags.length === 2 && Math.random() < 0.25) {
      revealedTags = [tags[0], tags[1]];
    } else if (tags.length >= 1 && Math.random() < 0.35) {
      revealedTags = [tags[0]];
    }

    if (slot === 0) {
      if (contradictionType === "area") bodyText = appendSentenceClean(bodyText, areaObj.notice);
      else if (contradictionType === "serial") {
        headerStamp = `第7窓口・控-${sharedSerial}`;
        serialDupRole = "real";
        serialDupCode = sharedSerial;
      } else if (contradictionType === "client") client = sharedClient;
    } else if (slot === 1 && contradictionType === "none_same_area") {
      if (tags.length > 0 && revealedTags.length < tags.length) {
        anomalies.body = { kind: "hazard", tags: [...tags], memo: `本文の記述から【${tags.map((t) => DANGER_TAGS[t].label).join("・")}】を察知した` };
      }
    } else if (slot === 1) {
      isShady = true;
      if (contradictionType === "area") {
        areaDisplay = `${areaObj.id}・${areaObj.contradictSub}`;
        anomalies.date_area = { kind: "contradiction", memo: areaObj.contradictMemo };
      } else if (contradictionType === "serial") {
        const ra = buildReceiptAnomaly(areaObj, day, sharedSerial, usedSerials);
        headerStamp = ra.headerStamp; headerAnom = ra.headerAnom; statusStamp = ra.statusStamp;
        serialDupRole = "fake";
        serialDupCode = sharedSerial;
        anomalies.header_stamp = { kind: "contradiction", memo: ra.memo };
      } else {
        client = sharedClient;
        const rAnom = applySubtleRewardAnomaly("overpriced", rank);
        reward = rAnom.reward;
        anomalies.reward = { kind: "contradiction", memo: rAnom.memo };
      }
      if (tags.length > 0 && revealedTags.length < tags.length) {
        anomalies.body = { kind: "hazard", tags: [...tags], memo: `本文の記述から【${tags.map((t) => DANGER_TAGS[t].label).join("・")}】を察知した` };
      }
      if (contradictionType === "serial" || Math.random() < 0.65) {
        const extraCands = ["seal", "client", "header_stamp", "reward", "date_area"].filter(
          (z) => !anomalies[z] && !(contradictionType === "client" && z === "client")
        );
        const extra = pick(extraCands);
        if (extra === "seal") {
          sealVariant = pick(SEAL_ANOMALY_KEYS);
          anomalies.seal = { kind: "shady", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
        } else if (extra === "client") {
          const ca = buildClientAnomaly(areaObj, bodyText, false);
          client = ca.client; clientStamp = ca.clientStamp; bodyText = ca.bodyText;
          anomalies.client = { kind: "shady", memo: ca.memo };
        } else if (extra === "date_area") {
          const da = applyDateAreaAnomaly(areaObj, day, subLoc, bodyText);
          dateDisplay = da.dateDisplay; areaDisplay = da.areaDisplay; bodyText = da.bodyText;
          anomalies.date_area = { kind: "shady", memo: da.memo };
        } else if (extra === "reward") {
          const cands = rank === "E" || rank === "D" ? ["overpriced", "underpriced"] : ["underpriced", "overpriced"];
          const rType = pickUniqueRewardType(cands);
          const rAnom = applySubtleRewardAnomaly(rType, rank);
          reward = rAnom.reward; rewardDisplaySuffix = rAnom.rewardDisplaySuffix;
          rewardTamperIdx = rAnom.rewardTamperIdx; rewardFootnote = rAnom.rewardFootnote;
          if (rAnom.bodyExtra) bodyText = appendSentenceClean(bodyText, rAnom.bodyExtra);
          anomalies.reward = { kind: "shady", memo: rAnom.memo };
        } else {
          const ra = buildReceiptAnomaly(areaObj, day, null, usedSerials);
          headerStamp = ra.headerStamp; headerAnom = ra.headerAnom; serialTamperIdx = ra.serialTamperIdx; statusStamp = ra.statusStamp;
          anomalies.header_stamp = { kind: ra.kind, memo: ra.memo };
        }
      }
    } else if (isBaitSlot) {
      isShady = true;
      anomalies.body = {
        kind: "bait",
        memo: isBoostBait
          ? "破格の条件だが、裏に別口の手当や隠れ報奨が絡んでいる気配"
          : "大げさな文面で腕利きを釘付けにする陽動工作の疑い",
      };
      const secondTell = pick(["seal", "header_stamp", "reward", "client", "date_area"]);
      if (secondTell === "seal") {
        sealVariant = pick(["wrong_mark", "tilt", "double_press", "upside_down"]);
        anomalies.seal = { kind: "bait", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
      } else if (secondTell === "header_stamp") {
        const ra = buildReceiptAnomaly(areaObj, day, null, usedSerials);
        headerStamp = ra.headerStamp; headerAnom = ra.headerAnom; serialTamperIdx = ra.serialTamperIdx; statusStamp = ra.statusStamp;
        anomalies.header_stamp = { kind: "bait", memo: ra.memo };
      } else if (secondTell === "date_area") {
        const da = applyDateAreaAnomaly(areaObj, day, subLoc, bodyText);
        dateDisplay = da.dateDisplay; areaDisplay = da.areaDisplay; bodyText = da.bodyText;
        anomalies.date_area = { kind: "bait", memo: da.memo };
      } else if (secondTell === "reward") {
        const rType = pickUniqueRewardType(["overpriced"]);
        const rAnom = applySubtleRewardAnomaly(rType, rank);
        reward = rAnom.reward; rewardDisplaySuffix = rAnom.rewardDisplaySuffix;
        rewardTamperIdx = rAnom.rewardTamperIdx; rewardFootnote = rAnom.rewardFootnote;
        anomalies.reward = { kind: "bait", memo: rAnom.memo };
      } else {
        const ca = buildClientAnomaly(areaObj, bodyText, true);
        client = ca.client; clientStamp = ca.clientStamp; bodyText = ca.bodyText;
        anomalies.client = { kind: "bait", memo: ca.memo };
      }
    } else if (slot === 2) {
      if (tags.length > 0 && revealedTags.length < tags.length) {
        anomalies.body = { kind: "hazard", tags: [...tags], memo: `本文の記述から【${tags.map((t) => DANGER_TAGS[t].label).join("・")}】を察知した` };
      }
      if (isFinal) {
        isShady = true;
        sealVariant = "chipped";
        anomalies.seal = { kind: "shady", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
      } else if (Math.random() < 0.5) {
        isShady = true;
        const pickZone = pick(["seal", "seal", "date_area", "client"]);
        if (pickZone === "seal") {
          sealVariant = pick(SEAL_ANOMALY_KEYS);
          anomalies.seal = { kind: "shady", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
        } else if (pickZone === "client") {
          const ca = buildClientAnomaly(areaObj, bodyText, false);
          client = ca.client; clientStamp = ca.clientStamp; bodyText = ca.bodyText;
          anomalies.client = { kind: "shady", memo: ca.memo };
        } else {
          const da = applyDateAreaAnomaly(areaObj, day, subLoc, bodyText);
          dateDisplay = da.dateDisplay; areaDisplay = da.areaDisplay; bodyText = da.bodyText;
          anomalies.date_area = { kind: "shady", memo: da.memo };
        }
      }
    } else if (slot === 3) {
      const mustBeShady = Boolean(useRare && chosenRare.shady);
      const makeSuspect = mustBeShady || modeId === "forgery" || Math.random() < shadyChance;
      if (tags.length > 0 && revealedTags.length < tags.length && !anomalies.body) {
        anomalies.body = { kind: "hazard", tags: [...tags], memo: `本文の記述から【${tags.map((t) => DANGER_TAGS[t].label).join("・")}】を察知した` };
      }
      if (makeSuspect && (mustBeShady || Math.random() < 0.78)) {
        isShady = true;
        const z = pick(["reward", "seal", "header_stamp", "client", "date_area"]);
        if (z === "reward") {
          const cands = rank === "E" || rank === "D" ? ["overpriced", "underpriced"] : ["underpriced", "overpriced"];
          const rType = pickUniqueRewardType(cands);
          const rAnom = applySubtleRewardAnomaly(rType, rank);
          reward = rAnom.reward; rewardDisplaySuffix = rAnom.rewardDisplaySuffix;
          rewardTamperIdx = rAnom.rewardTamperIdx; rewardFootnote = rAnom.rewardFootnote;
          if (rAnom.bodyExtra) bodyText = appendSentenceClean(bodyText, rAnom.bodyExtra);
          anomalies.reward = { kind: "shady", memo: rAnom.memo };
        } else if (z === "seal") {
          sealVariant = pick(SEAL_ANOMALY_KEYS);
          anomalies.seal = { kind: "shady", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
        } else if (z === "date_area") {
          const da = applyDateAreaAnomaly(areaObj, day, subLoc, bodyText);
          dateDisplay = da.dateDisplay; areaDisplay = da.areaDisplay; bodyText = da.bodyText;
          anomalies.date_area = { kind: "shady", memo: da.memo };
        } else if (z === "header_stamp") {
          const ra = buildReceiptAnomaly(areaObj, day, null, usedSerials);
          headerStamp = ra.headerStamp; headerAnom = ra.headerAnom; serialTamperIdx = ra.serialTamperIdx; statusStamp = ra.statusStamp;
          anomalies.header_stamp = { kind: ra.kind, memo: ra.memo };
        } else {
          const ca = buildClientAnomaly(areaObj, bodyText, false);
          client = ca.client; clientStamp = ca.clientStamp; bodyText = ca.bodyText;
          anomalies.client = { kind: "shady", memo: ca.memo };
        }
      }
    }

    const hasShadyAnom = Object.values(anomalies).some(
      (a) => a.kind === "shady" || a.kind === "contradiction" || a.kind === "bait"
    );
    if (useRare && chosenRare.shady && !hasShadyAnom) {
      if (!anomalies.seal) {
        sealVariant = pick(SEAL_ANOMALY_KEYS);
        anomalies.seal = { kind: "shady", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
      } else if (!anomalies.body) {
        anomalies.body = { kind: "shady", memo: "台帳の控えと照合できない不審な記述が残っている" };
      }
    }
    const shadyEntry = Object.values(anomalies).find(
      (a) => a.kind === "shady" || a.kind === "contradiction" || a.kind === "bait"
    );

    return {
      id: isFinal ? "main_d7_final" : `q_${day}_${slot}_${Math.random().toString(36).slice(2, 6)}`,
      title, area: areaObj.id, areaCode: areaObj.code, areaDisplay, dateDisplay,
      headerStamp, headerAnom, serialTamperIdx, statusStamp, serialDupRole, serialDupCode, serialDupResolved: false,
      client, clientStamp, rank, reward, rewardDisplaySuffix, rewardTamperIdx, rewardFootnote,
      sealVariant, text: bodyText, isFinal, isRare: Boolean(useRare), isBait: isBaitSlot, baitRevealed: false, trueBaitRank, trueBaitReward,
      tags, revealedTags, isShady, shadyMemo: isShady ? (shadyEntry?.memo || "紙の裏にマルコ商会の封蝋跡が残っている") : null,
      shadyRevealed: false, inspected: false, inspectedStamp: null, anomalies, foundZones: [],
      missCount: 0, missedZones: [], assignedIds: [], supplies: [], preppedTag: null, declined: false,
    };
  });

  const shuffled = rawQuests.sort(() => Math.random() - 0.5);
  return applyTitleBodyMismatch(day, shuffled);
}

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
