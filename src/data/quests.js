import { DAY_QUEST_TENDENCIES } from "./story";
import {
  ATMOSPHERE_LINES,
  FLAVOR_LINES,
  QUEST_STYLES,
  buildHazardClueText,
  composeQuestBodyText,
  pickFrom,
} from "./questTexts";
import { RARE_DOCS, RARE_TIER_META } from "./rareQuests";

export { RARE_DOCS, RARE_TIER_META };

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
  { id: "magnifier", name: "拡大鏡", desc: "書類検分を見事に的中させるたび報奨金+10G（1日3回まで）" },
  { id: "inkwell", name: "予備インク壺", desc: "見送った不審・陽動書類ごとに整理手当+20G" },
  { id: "rulebook", name: "ギルド規約集", desc: "二人組で送り出した際の連携力がさらに+1される" },
  { id: "medbox", name: "応急薬箱", desc: "気付け薬湯が半額（15G）になり、1日に2回まで使える（通常の支給品2枠内）" },
  { id: "rosterbook", name: "控え名簿", desc: "控え解放代が20G引き（30G）＆控え出身の雇い代-3G。呼び出し時に素性開示＆信頼+1" },
  { id: "sealbox", name: "真鍮の印箱", desc: "本部の目が2以上の日の不審突破ごとに危険手当+15G" },
];

export const SUPPLIES = [
  { id: "tonic", name: "気付け薬湯", baseCost: 30, float: "+回復", desc: "負傷・疲労を全快（万全なら本日補強＆疲労予防）" },
  { id: "gear", name: "特注装備", baseCost: 45, float: "+武装", desc: "この依頼の成功率と大成功の見込みを大きく底上げ" },
  { id: "hush", name: "口止め茶菓子", baseCost: 35, float: "+保険", desc: "失敗時の負傷・信用割れ防止＆賠償半減（成功時は全員の信頼+1）" },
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

function buildClientAnomaly(areaObj, bodyText, isBait = false, allowPersonaMismatch = true) {
  const mode = pick(
    isBait
      ? ["wrong_stamp", "marco_stamp", "wrong_jurisdiction", "shady_org", "missing_stamp"]
      : allowPersonaMismatch
      ? ["wrong_stamp", "missing_stamp", "marco_stamp", "void_stamp", "wrong_jurisdiction", "anonymous", "shady_org", "persona_mismatch"]
      : ["wrong_stamp", "missing_stamp", "marco_stamp", "void_stamp", "wrong_jurisdiction", "anonymous", "shady_org"]
  );
  if (mode === "wrong_stamp") {
    const other = pick(AREAS.filter((a) => a.id !== areaObj.id));
    return {
      client: genClientForArea(areaObj),
      clientStamp: other.id,
      bodyText,
      bodyModified: false,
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
      bodyModified: false,
      memo: "承認印なし：依頼人欄に所属組合の承認印が押されていない",
    };
  }
  if (mode === "marco_stamp") {
    return {
      client: genClientForArea(areaObj),
      clientStamp: "marco_stamp",
      bodyText,
      bodyModified: false,
      memo: "不審な承認印：組合の紋章ではなく、マルコ商会系の菱紋印が紛れ込んでいる",
    };
  }
  if (mode === "void_stamp") {
    return {
      client: genClientForArea(areaObj),
      clientStamp: `void_stamp:${areaObj.id}`,
      bodyText,
      bodyModified: false,
      memo: `失効印：${areaObj.id}の承認印に取り消し線が入っており、無効な旧印が使われている`,
    };
  }
  if (mode === "wrong_jurisdiction") {
    const w = genWrongJurisdictionClient(areaObj);
    return {
      client: w.client,
      clientStamp: w.otherArea,
      bodyText,
      bodyModified: false,
      memo: isBait
        ? `管轄違い：${w.otherArea}の組織（${STAMP_LABELS[w.otherArea]}印）が${areaObj.id}へ高報酬で釣ろうとしている`
        : `管轄違い：${w.otherArea}の組織（${STAMP_LABELS[w.otherArea]}印）が${areaObj.id}の案件を承認している`,
    };
  }
  if (mode === "anonymous") {
    const a = pick(CLIENT_ANOMALY_ANON);
    return { client: a.name, clientStamp: "none", bodyText, bodyModified: false, memo: a.memo };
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
      bodyModified: false,
      memo,
    };
  }
  const normalClient = genClientForArea(areaObj);
  const mismatchLine = pick(CLIENT_PERSONA_MISMATCH);
  return {
    client: normalClient,
    clientStamp: areaObj.id,
    bodyText: appendSentenceClean(bodyText, mismatchLine),
    bodyModified: true,
    memo: `名義の食い違い：依頼人欄は「${normalClient}」なのに、本文では別人を名乗っている`,
  };
}

const BAIT_BOASTS = [
  { noun: "最上級戦力による特別調査", verb: "一番の腕利きを至急送り込んで" },
  { noun: "一流どころ限定の危険区域検分", verb: "最強の切り札をここへ回して" },
  { noun: "主力級のみ参加可の緊急護衛", verb: "熟練の主力陣を最優先で派遣して" },
  { noun: "報奨無制限の大物討伐下見", verb: "命知らずのエース格を今すぐ寄越して" },
];

const BOOST_BOASTS = [
  { noun: "表に出せない別口手当付きの回収", verb: "条件どおり静かに済ませて" },
  { noun: "実額精算の緊急護送", verb: "端数切り上げで精算するから運んで" },
  { noun: "内密案件の確認作業", verb: "口が堅い者に回して" },
  { noun: "追加謝礼ありの夜間検分", verb: "無事に戻れば上乗せで払うから引き受けて" },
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
  const [lo, hi] = rankRewardRange(rank);
  if (type === "underpriced") {
    const minUnder = Math.max(10, Math.floor((lo * 0.35) / 5) * 5);
    const maxUnder = Math.max(minUnder, Math.min(lo - 10, Math.floor((lo * 0.65) / 5) * 5));
    const reward = randStep5(minUnder, maxUnder);
    return {
      reward,
      rewardDisplaySuffix: "G",
      rewardTamperIdx: -1,
      rewardFootnote: null,
      bodyExtra: null,
      kind: "shady",
      memo: `不当圧縮：${rank}ランク基準（${lo}〜${hi}G）に対して安すぎる（${reward}G・中抜きの疑い）`,
    };
  }
  const minOver = hi + 20;
  const maxOver = hi + 45;
  const reward = randStep5(minOver, maxOver);
  return {
    reward,
    rewardDisplaySuffix: "G",
    rewardTamperIdx: -1,
    rewardFootnote: null,
    bodyExtra: null,
    kind: "shady",
    memo: `相場逸脱：${rank}ランク基準（${lo}〜${hi}G）に対して高すぎる（${reward}G・水増しの疑い）`,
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
    !q.isBait &&
    !q.bodyLocked &&
    !q.serialDupRole &&
    !q.clientDupRole &&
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
        bodyLocked: true,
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
    return { ...q, text, isShady: true, bodyLocked: true, shadyMemo: q.shadyMemo || memo, anomalies: nextAnomalies };
  });
}

// ============================================================================
// 依頼文の指定条件（単独 / 二人組 / 個人名指名 / 役割指定）
// ============================================================================
export function checkDispatchRequirement(req, advs = []) {
  if (!req) return { ok: true, reason: null };
  if (!Array.isArray(advs) || advs.length === 0) {
    return { ok: false, reason: `「${req.label}」の条件を満たしていない。` };
  }
  if (req.type === "solo") {
    return advs.length === 1
      ? { ok: true, reason: null }
      : { ok: false, reason: `「${req.label}」の指定に反し、${advs.length}名で向かったため契約破棄となった。` };
  }
  if (req.type === "duo") {
    return advs.length === 2
      ? { ok: true, reason: null }
      : { ok: false, reason: `「${req.label}」の指定に反し、${advs.length}名で向かったため契約破棄となった。` };
  }
  if (req.type === "adv") {
    const matched = advs.some((a) => a.id === req.advId || a.name === req.advName);
    return matched
      ? { ok: true, reason: null }
      : { ok: false, reason: `指名された「${req.advName}」が編成に含まれておらず契約破棄となった。` };
  }
  if (req.type === "role") {
    const matched = advs.some((a) => a.role === req.role);
    return matched
      ? { ok: true, reason: null }
      : { ok: false, reason: `指定された役割［${req.role}］の者が含まれておらず契約破棄となった。` };
  }
  return { ok: true, reason: null };
}

function buildDispatchRequirement(type, availableAdvs) {
  if (type === "solo") {
    return {
      type: "solo",
      label: "単独遂行（1名のみ）",
      shortLabel: "指定：1名のみ",
      clause: pick([
        "なお人目を避けたいため、必ず1名のみで向かうことを条件とする。",
        "現場が狭いため、派遣は必ず単独（1名のみ）とすること。",
        "内密に済ませたいため、必ず1名だけで対応してほしい。",
      ]),
    };
  }
  if (type === "duo") {
    return {
      type: "duo",
      label: "二人組必須（2名体制）",
      shortLabel: "指定：2名必須",
      clause: pick([
        "安全確保のため、必ず2名1組で派遣することを条件とする。",
        "荷の運び出しと警戒を兼ねるため、必ず2名体制で向かわせること。",
        "手順上ひとりでは扱えないため、必ず2名揃えて派遣してほしい。",
      ]),
    };
  }
  if (type === "adv" && availableAdvs.length > 0) {
    const adv = pick(availableAdvs);
    return {
      type: "adv",
      advId: adv.id,
      advName: adv.name,
      label: `冒険者指名（${adv.name}）`,
      shortLabel: `指名：${adv.name}`,
      clause: pick([
        `以前の仕事ぶりを買っている。必ず「${adv.name}」を編成に含めて派遣すること。`,
        `先方からの名指し依頼だ。必ず「${adv.name}」を同行させることを条件とする。`,
        `事情を知る者が望ましいため、必ず「${adv.name}」を現場へ回してほしい。`,
      ]),
    };
  }
  if (type === "role" && availableAdvs.length > 0) {
    const roles = Array.from(new Set(availableAdvs.map((a) => a.role).filter(Boolean)));
    if (roles.length === 0) return null;
    const role = pick(roles);
    return {
      type: "role",
      role,
      label: `役割指定（［${role}］必須）`,
      shortLabel: `指定：［${role}］`,
      clause: pick([
        `現場の段取り上、役割［${role}］の者を必ず1名以上含めて派遣すること。`,
        `依頼主の要望により、［${role}］役を必ず編成に含めることを条件とする。`,
        `作業の要となるため、必ず［${role}］の者を1名以上同行させてほしい。`,
      ]),
    };
  }
  return null;
}

function applyDispatchRequirement(day, dayQuests, ctxMeta = {}) {
  if (day < 2 || dayQuests.length < 1) return dayQuests;
  const availableAdvs = Array.isArray(ctxMeta.availableAdvs) ? ctxMeta.availableAdvs : [];
  if (availableAdvs.length === 0) return dayQuests;

  // 2日目以降は55%の確率で1日1件まで指定条件付き依頼を混ぜる
  if (Math.random() > 0.55) return dayQuests;

  const isEligible = (q) =>
    !q.isFinal &&
    !q.isRare &&
    !q.isBait &&
    !q.bodyLocked &&
    !q.serialDupRole &&
    !q.clientDupRole &&
    q.anomalies?.body?.kind !== "contradiction";

  const eligible = dayQuests
    .map((q, idx) => ({ q, idx }))
    .filter(({ q }) => isEligible(q));
  if (!eligible.length) return dayQuests;

  // 5日目の告発イベント前は、離脱しうる個人名・単独役割の指定を避けて詰みを防止
  const preAccusationDay5 = day === 5 && !ctxMeta.accusationDone;
  const roleCounts = {};
  availableAdvs.forEach((a) => {
    if (a.role) roleCounts[a.role] = (roleCounts[a.role] || 0) + 1;
  });

  const typePool = [];
  const soloEligible = eligible.filter(({ q }) => rankVal(q.rank) <= 3 && (q.tags?.length || 0) <= 1);
  if (soloEligible.length > 0) typePool.push("solo");
  if (availableAdvs.length >= 2) typePool.push("duo");
  if (!preAccusationDay5 && availableAdvs.length >= 1) typePool.push("adv");
  const safeRoles = Object.entries(roleCounts)
    .filter(([, cnt]) => (preAccusationDay5 ? cnt >= 2 : cnt >= 1))
    .map(([role]) => role);
  if (safeRoles.length > 0) typePool.push("role");

  if (!typePool.length) return dayQuests;
  const chosenType = pick(typePool);

  let targetPool = eligible;
  if (chosenType === "solo") {
    targetPool = soloEligible;
  } else if (chosenType === "duo") {
    const heavier = eligible.filter(({ q }) => rankVal(q.rank) >= 2);
    if (heavier.length) targetPool = heavier;
  } else if (chosenType === "adv" && availableAdvs.length < 2) {
    const light = eligible.filter(({ q }) => rankVal(q.rank) <= 3);
    if (light.length) targetPool = light;
  }

  const { idx: targetIdx } = pick(targetPool);
  const roleAdvs = chosenType === "role"
    ? availableAdvs.filter((a) => safeRoles.includes(a.role))
    : availableAdvs;
  const req = buildDispatchRequirement(chosenType, roleAdvs);
  if (!req) return dayQuests;

  return dayQuests.map((q, idx) => {
    if (idx !== targetIdx) return q;
    return {
      ...q,
      text: appendSentenceClean(q.text, req.clause),
      bodyLocked: true,
      dispatchReq: req,
      reqRevealed: false,
    };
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

  const usedRareSet = ctxMeta.usedRareIds instanceof Set
    ? ctxMeta.usedRareIds
    : new Set(Array.isArray(ctxMeta.usedRareIds) ? ctxMeta.usedRareIds : []);

  const pickUniqueRewardType = (candidates) => {
    const fresh = candidates.filter((t) => !usedRewardTypes.has(t));
    const chosen = pick(fresh.length ? fresh : candidates);
    usedRewardTypes.add(chosen);
    return chosen;
  };

  const baitProb = modeId !== "main" ? (day === 2 ? 1 : 0.55) : (tendency.baitChance ?? 0.62);
  const spawnBait = day >= 2 && Math.random() < baitProb;

  const rareCandidates = RARE_DOCS.filter((r) => {
    if (usedRareSet.has(r.id)) return false;
    if (contradictionType === "area" && r.area === sharedArea.id && r.subLoc === sharedArea.contradictSub) return false;
    return r.cond({
      eye: currentEye,
      maxTrust: ctxMeta.maxTrust || 0,
      day,
      totalClears: ctxMeta.totalClears || 0,
    });
  });
  const chosenRare = rareCandidates.length > 0 && Math.random() < 0.5 ? pick(rareCandidates) : null;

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
    const useRare = Boolean(chosenRare && slot === 3 && !isFinal);

    const areaObj = isFinal
      ? AREAS.find((a) => a.id === "北坑道") || AREAS[0]
      : useRare
      ? AREAS.find((a) => a.id === chosenRare.area) || pick(AREAS)
      : slot === 0 || slot === 1 || (slot === 3 && Math.random() < 0.35)
      ? sharedArea
      : pick(AREAS);

    const subLoc = useRare
      ? chosenRare.subLoc
      : slot === 1 && contradictionType === "area"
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
    const baitType = isBaitSlot ? (isBoostBait ? "boost" : "trap") : null;

    let headerStamp = `第7窓口・控-${nextUniqueSerial(areaObj.code, day, usedSerials)}`;
    let headerAnom = false;
    let serialTamperIdx = -1;
    let statusStamp = null;
    let serialDupRole = null;
    let serialDupCode = null;
    let clientDupRole = null;
    let officialNoticeType = null;
    let officialNoticeRef = null;
    let bodyLocked = useRare;

    let client = genClientForArea(areaObj);
    if ((slot === 0 || slot >= 2) && contradictionType === "client" && client === sharedClient) {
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
    const baitAction = isBaitSlot ? pick(isBoostBait ? BOOST_BOASTS : BAIT_BOASTS) : null;
    const title = isFinal
      ? "北坑道・封鎖線査察同行"
      : useRare
      ? `${areaObj.id}：${chosenRare.title}`
      : `${areaObj.id}：${chosenAction.title}`;
    const clueList = useRare ? [] : tags.map((t) => buildHazardClueText(t, tier, Math.random, { compact: tags.length >= 2 })).filter(Boolean);
    const flavorText = Math.random() < 0.42 ? pickFrom(FLAVOR_LINES) : null;
    const extraAtmo = Math.random() < 0.12 ? pickFrom(ATMOSPHERE_LINES) : null;
    let bodyText = useRare
      ? chosenRare.text
      : composeQuestBodyText({
          styleIdx,
          subLoc,
          actionObj: baitAction || chosenAction,
          clues: clueList,
          flavor: flavorText,
          atmosphere: extraAtmo,
        });

    let revealedTags = [];
    if (useRare && chosenRare.tier === "high_risk" && tags.length >= 2) {
      revealedTags = [tags[0]];
    } else if (slot === 2 && !isBaitSlot && tags.length === 2 && Math.random() < 0.25) {
      revealedTags = [tags[0], tags[1]];
    } else if (tags.length >= 1 && Math.random() < 0.35) {
      revealedTags = [tags[0]];
    }

    if (slot === 0) {
      if (contradictionType === "area") {
        bodyText = appendSentenceClean(bodyText, areaObj.notice);
        bodyLocked = true;
        officialNoticeType = "area";
        officialNoticeRef = areaObj.contradictSub;
      } else if (contradictionType === "serial") {
        headerStamp = `第7窓口・控-${sharedSerial}`;
        serialDupRole = "real";
        serialDupCode = sharedSerial;
      } else if (contradictionType === "client") {
        bodyText = appendSentenceClean(bodyText, `※${sharedClient}より連絡：本日は定期会合のため新規依頼の持ち込みは行わない。`);
        bodyLocked = true;
        officialNoticeType = "client";
        officialNoticeRef = sharedClient;
        clientDupRole = "real";
      }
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
        clientStamp = areaObj.id;
        clientDupRole = "fake";
        anomalies.client = {
          kind: "contradiction",
          memo: `他依頼の連絡と矛盾：本日持ち込みなしと通知された「${sharedClient}」の名義が使われている`,
        };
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
          const ca = buildClientAnomaly(areaObj, bodyText, false, true);
          client = ca.client; clientStamp = ca.clientStamp; bodyText = ca.bodyText;
          if (ca.bodyModified) bodyLocked = true;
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
          ? "控えめな表書きだが、裏に別口の手当や隠れ報奨が絡んでいる気配"
          : "大げさな文面で腕利きを釘付けにする陽動工作の疑い",
      };
      const secondTell = pick(["seal", "header_stamp", "reward", "client", "date_area"]);
      if (secondTell === "seal") {
        sealVariant = pick(["wrong_mark", "tilt", "double_press", "upside_down"]);
        anomalies.seal = { kind: "shady", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
      } else if (secondTell === "header_stamp") {
        const ra = buildReceiptAnomaly(areaObj, day, null, usedSerials);
        headerStamp = ra.headerStamp; headerAnom = ra.headerAnom; serialTamperIdx = ra.serialTamperIdx; statusStamp = ra.statusStamp;
        anomalies.header_stamp = { kind: "shady", memo: ra.memo };
      } else if (secondTell === "date_area") {
        const da = applyDateAreaAnomaly(areaObj, day, subLoc, bodyText);
        dateDisplay = da.dateDisplay; areaDisplay = da.areaDisplay; bodyText = da.bodyText;
        anomalies.date_area = { kind: "shady", memo: da.memo };
      } else if (secondTell === "reward") {
        const rType = isBoostBait ? "underpriced" : "overpriced";
        usedRewardTypes.add(rType);
        const rAnom = applySubtleRewardAnomaly(rType, rank);
        reward = rAnom.reward; rewardDisplaySuffix = rAnom.rewardDisplaySuffix;
        rewardTamperIdx = rAnom.rewardTamperIdx; rewardFootnote = rAnom.rewardFootnote;
        anomalies.reward = { kind: "shady", memo: rAnom.memo };
      } else {
        const ca = buildClientAnomaly(areaObj, bodyText, true, false);
        client = ca.client; clientStamp = ca.clientStamp; bodyText = ca.bodyText;
        anomalies.client = { kind: "shady", memo: ca.memo };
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
          const ca = buildClientAnomaly(areaObj, bodyText, false, true);
          client = ca.client; clientStamp = ca.clientStamp; bodyText = ca.bodyText;
          if (ca.bodyModified) bodyLocked = true;
          anomalies.client = { kind: "shady", memo: ca.memo };
        } else {
          const da = applyDateAreaAnomaly(areaObj, day, subLoc, bodyText);
          dateDisplay = da.dateDisplay; areaDisplay = da.areaDisplay; bodyText = da.bodyText;
          anomalies.date_area = { kind: "shady", memo: da.memo };
        }
      }
    } else if (slot === 3) {
      if (tags.length > 0 && revealedTags.length < tags.length && !anomalies.body) {
        anomalies.body = { kind: "hazard", tags: [...tags], memo: `本文の記述から【${tags.map((t) => DANGER_TAGS[t].label).join("・")}】を察知した` };
      }
      if (useRare) {
        // レア依頼は本文・報酬・現場・安全フラグを壊さない。shady: true の場合のみ seal / header_stamp / client に異常を付与
        if (chosenRare.shady) {
          isShady = true;
          const z = pick(["seal", "header_stamp", "client"]);
          if (z === "seal") {
            sealVariant = pick(SEAL_ANOMALY_KEYS);
            anomalies.seal = { kind: "shady", sealVariant, memo: SEAL_ANOMALIES[sealVariant].memo };
          } else if (z === "header_stamp") {
            const ra = buildReceiptAnomaly(areaObj, day, null, usedSerials);
            headerStamp = ra.headerStamp; headerAnom = ra.headerAnom; serialTamperIdx = ra.serialTamperIdx; statusStamp = ra.statusStamp;
            anomalies.header_stamp = { kind: ra.kind, memo: ra.memo };
          } else {
            const ca = buildClientAnomaly(areaObj, bodyText, false, false);
            client = ca.client; clientStamp = ca.clientStamp;
            anomalies.client = { kind: "shady", memo: ca.memo };
          }
        }
      } else {
        const makeSuspect = modeId === "forgery" || Math.random() < shadyChance;
        if (makeSuspect && Math.random() < 0.78) {
          isShady = true;
          const z = pick(["reward", "seal", "header_stamp", "client", "date_area"]);
          if (z === "reward") {
            const cands = rank === "E" || rank === "D" ? ["overpriced", "underpriced"] : ["underpriced", "overpriced"];
            const rType = pickUniqueRewardType(cands);
            const rAnom = applySubtleRewardAnomaly(rType, rank);
            reward = rAnom.reward; rewardDisplaySuffix = rAnom.rewardDisplaySuffix;
            rewardTamperIdx = rAnom.rewardTamperIdx; rewardFootnote = rAnom.rewardFootnote;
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
            const ca = buildClientAnomaly(areaObj, bodyText, false, true);
            client = ca.client; clientStamp = ca.clientStamp; bodyText = ca.bodyText;
            if (ca.bodyModified) bodyLocked = true;
            anomalies.client = { kind: "shady", memo: ca.memo };
          }
        }
      }
    }

    // reward が secondTell 等で確定したあとに真の陽動報酬を計算
    const trueBaitRank = isBaitSlot ? (isBoostBait ? rank : pick(["E", "D"])) : rank;
    const trueBaitReward = isBaitSlot
      ? isBoostBait
        ? Math.min(220, Math.max(reward + 25, randStep5(lo + 25, hi + 40)))
        : Math.max(15, randStep5(15, Math.min(40, Math.max(20, Math.floor(reward * 0.5)))))
      : reward;

    const shadyEntry = Object.values(anomalies).find(
      (a) => a.kind === "shady" || a.kind === "contradiction" || a.kind === "bait"
    );

    return {
      id: isFinal ? "main_d7_final" : `q_${day}_${slot}_${Math.random().toString(36).slice(2, 6)}`,
      title, area: areaObj.id, areaCode: areaObj.code, areaDisplay, dateDisplay,
      headerStamp, headerAnom, serialTamperIdx, statusStamp, serialDupRole, serialDupCode, serialDupResolved: false,
      clientDupRole, officialNoticeType, officialNoticeRef, bodyLocked,
      client, clientStamp, rank, reward, rewardDisplaySuffix, rewardTamperIdx, rewardFootnote,
      sealVariant, text: bodyText, isFinal,
      isRare: useRare,
      rareId: useRare ? chosenRare.id : null,
      rareTier: useRare ? chosenRare.tier : null,
      rareWarning: useRare ? (chosenRare.warning || null) : null,
      isBait: isBaitSlot, baitType, baitRevealed: false, trueBaitRank, trueBaitReward,
      tags, revealedTags, isShady, shadyMemo: isShady ? (shadyEntry?.memo || "紙の裏にマルコ商会の封蝋跡が残っている") : null,
      shadyRevealed: false, inspected: false, inspectedStamp: null, anomalies, foundZones: [],
      dispatchReq: null, reqRevealed: false,
      missCount: 0, missedZones: [], assignedIds: [], supplies: [], preppedTag: null, declined: false,
    };
  });

  const shuffled = rawQuests.sort(() => Math.random() - 0.5);
  const withMismatch = applyTitleBodyMismatch(day, shuffled);
  return applyDispatchRequirement(day, withMismatch, ctxMeta);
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
  if (quest.isRare && quest.rareWarning) return quest.rareWarning;

  const { day = 1, allQuests = [] } = context;
  const candidates = [...NUANCE_POOLS.neutral];

  if (quest.isRare) {
    candidates.push("少し珍しい依頼ね。条件と文面をじっくり読んでから決めなさい。");
  }
  if (quest.reward >= 65) {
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
