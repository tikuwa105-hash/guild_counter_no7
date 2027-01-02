import { DAY_QUEST_TENDENCIES } from "./story";
import {
  ATMOSPHERE_LINES,
  FLAVOR_LINES,
  QUEST_STYLES,
  SAFE_FIELD_NOTES,
  buildAreaClosureScenario,
  buildClientNoBringScenario,
  buildHazardClueText,
  buildSerialDupMemo,
  composeQuestBodyText,
  pickFrom,
} from "./questTexts";
import { RARE_DOCS, RARE_TIER_META } from "./rareQuests";

export { RARE_DOCS, RARE_TIER_META };

export const RANKS = ["E", "D", "C", "B", "A", "S"];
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

// Sランクは規格外（基準表外・特例査定）のため、RANK_REWARD_RANGES（5列基準表）には含めない
const S_REWARD_RANGE = [185, 235];

export function rankRewardRange(r) {
  if (r === "S") return S_REWARD_RANGE;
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
  { id: "magnifier", cat: "検分", name: "真鍮の拡大鏡", desc: "直接検分の的中ごとに +10G（1日3回まで）。【調べる◆】の1日上限も +1 回" },
  { id: "inkwell", cat: "査察", name: "上質なインク壺", desc: "見抜いた不審・陽動の却下／通報／陽動回避で +15G。不審突破時も +15G 上乗せ" },
  { id: "audit_mirror", cat: "査察", name: "査察控えの写し", desc: "平穏営業で目-2・目3以上の罰金/賠償-10G・通報謝礼 +15G・目4〜5厳戒時の不審難度+1を無効化" },
  { id: "ledger_abacus", cat: "支給", name: "商会の算盤", desc: "支給品の購入枠が1日4回になり、気付け薬湯以外の支給品がすべて10G引き" },
  { id: "medbox", cat: "支給", name: "常備の救急箱", desc: "気付け薬湯が半額（15G）＆1日2回まで。薬湯補強を付けた依頼が大成功すると報奨 +15G" },
  { id: "compass", cat: "編成", name: "古びた羅針盤", desc: "単独派遣で戦力 +1。単独派遣で大成功すると報奨 +15G" },
  { id: "rulebook", cat: "編成", name: "連携の規約書", desc: "二人組派遣で連携 +1。二人組で大成功すると報奨 +10G" },
  { id: "contract_clip", cat: "業務", name: "真鍮の契約クリップ", desc: "指定条件を未検分から表示＆指定手当 +30G。指定条件を達成して成功すると参加者の昇格進捗 +1" },
];

export const SUPPLIES = [
  { id: "tonic", name: "気付け薬湯", baseCost: 30, float: "+薬湯補強", desc: "負傷・疲労の常連1名を全快＋信頼+1 ／ またはこの依頼に戦力+1＆疲労無効" },
  { id: "inquiry", name: "身元照会状", baseCost: 35, float: "+身元照会", desc: "AP0で常連1名が「潔白か内通か」のみ即時確認（特性・信頼・疲労は変化しない）" },
  { id: "gear", name: "特注装備", baseCost: 40, float: "+特注装備(戦力+2)", desc: "この依頼の戦力を +2 底上げする（格上突破・大成功狙い）" },
  { id: "treat", name: "極上の差し入れ", baseCost: 40, float: "+差し入れ(育成▲)", desc: "この依頼を成功すると参加者全員の信頼 +2・昇格進捗 +1" },
  { id: "scout", name: "先遣の案内状", baseCost: 45, float: "+先遣案内", desc: "AP0でこの依頼の開示済み危険タグを1つ消去（対象タグがなければ戦力 +1）" },
];

export const ASSESSMENT_RANKS = [
  {
    rank: 1, roman: "I", name: "標準査定", stamps: 4, startGold: 115, upkeep: 30, upkeepStep: 10, lateUpkeepStep: 25,
    startEye: 0, moleCount: 1, investigateCap: null, reqChance: 0.35,
    shady: 0.34, extraTag: 0.18, baitScale: 0.5, mismatchChance: 0.2, contraCleanBonus: 0.34, maxShadyCap: 2,
    desc: "信用4・不審最大2件・調べる無制限でサクサク進められる入門査定。検分・育成・支給品の気持ちよさを掴め。",
  },
  {
    rank: 2, roman: "II", name: "実務査定", stamps: 4, startGold: 110, upkeep: 40, upkeepStep: 14, lateUpkeepStep: 30,
    startEye: 0, moleCount: 1, investigateCap: null, reqChance: 0.48,
    shady: 0.46, extraTag: 0.3, baitScale: 0.65, mismatchChance: 0.3, contraCleanBonus: 0.2, maxShadyCap: 3,
    desc: "不審最大3件・後半に高難度依頼と納付金が増加。査察通報と陽動対応の見極めが効く実務査定。",
  },
  {
    rank: 3, roman: "III", name: "厳格査定", stamps: 4, startGold: 105, upkeep: 50, upkeepStep: 18, lateUpkeepStep: 35,
    startEye: 0, moleCount: 1, investigateCap: 2, reqChance: 0.6,
    shady: 0.56, extraTag: 0.44, baitScale: 0.76, mismatchChance: 0.4, contraCleanBonus: 0.1, maxShadyCap: 3,
    desc: "ここから調べる1日2回制限＆最終案件が規格外Sへ昇格。自分の目と支給品でしっかり稼ぎ切れ。",
  },
  {
    rank: 4, roman: "IV", name: "特務査定", stamps: 3, startGold: 100, upkeep: 60, upkeepStep: 22, lateUpkeepStep: 40,
    startEye: 1, moleCount: 1, investigateCap: 2, reqChance: 0.72,
    shady: 0.68, extraTag: 0.58, baitScale: 0.85, mismatchChance: 0.5, contraCleanBonus: 0.04, maxShadyCap: 3,
    desc: "信用3・本部の目1開始・調べる1日2回の上級査定。3件フル稼働と監視管理の両立が生命線。",
  },
  {
    rank: 5, roman: "V", name: "筆頭査定", stamps: 3, startGold: 100, upkeep: 65, upkeepStep: 26, lateUpkeepStep: 45,
    startEye: 2, moleCount: 2, investigateCap: 2, reqChance: 0.84,
    shady: 0.8, extraTag: 0.72, baitScale: 0.92, mismatchChance: 0.6, contraCleanBonus: 0, maxShadyCap: 4,
    desc: "最高難度。本部の目2開始・内通者2名潜伏・調べる1日2回・後半急騰の重納付を突破し筆頭結末を掴め。",
  },
];

export function getDailyUpkeep(day, modeId, rankCfg) {
  const op = modeId !== "main" ? SPECIAL_OPS.find((s) => s.id === modeId) : null;
  const base = op?.upkeep ?? rankCfg?.upkeep ?? 30;
  const step = op?.upkeepStep ?? rankCfg?.upkeepStep ?? 10;
  const lateStep = op?.lateUpkeepStep ?? rankCfg?.lateUpkeepStep ?? 0;
  const d = day || 1;
  return base + Math.max(0, d - 1) * step + Math.max(0, d - 4) * lateStep;
}

export const SPECIAL_OPS = [
  { id: "prequel", title: "外伝：消された名簿", days: 7, stamps: 3, startGold: 105, upkeep: 40, upkeepStep: 12, lateUpkeepStep: 20, startEye: 0, goalText: "証拠 3件以上", moleCount: 1, badge: "7日間・セドリック", desc: "二年前の北坑道事故。クロエと元相棒セドリックが追った名簿の闇を辿り、7日間で証拠3件以上を集める。" },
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
  { name: "匿名希望", memo: "匿名依頼：正規の受付規則では匿名での持ち込みは認められない" },
  { name: "有志一同", memo: "名義曖昧：出資元の組織も代表者名も不明なまま起票されている" },
  { name: "某所・窓口係", memo: "所属不明：どこの組合・管轄から出されたのか特定できない名義だ" },
  { name: "先日の依頼人", memo: "名義不備：具体的な所属と役職が書かれておらず承認印もない" },
  { name: "（判読不能）", memo: "記載不備：依頼人欄が意図的に掠れさせられており名義が読めない" },
  { name: "紹介者経由", memo: "名義曖昧：仲介任せで本来の依頼主が伏せられた不審な票だ" },
  { name: "裏口受付", memo: "非正規名義：正規の依頼人ではなく経路名だけが書かれている" },
  { name: "名乗り不要", memo: "無記名依頼：身元を明かすことを拒んでおり正規手続きに反する" },
];

const CLIENT_PERSONA_MISMATCH = [
  "追伸、当方は表通りのパン屋の女将だが直接届けに来た。",
  "※差し出しは角の鍛冶屋・親方より（組合には内緒だ）。",
  "なお私は通りがかりの旅商なので、組合へは問い合わせるな。",
  "※実のところ酒場の常連同士で出し合った頼みだ、内密に頼む。",
  "追伸、裏路地の仕立屋の主人だが組合の名を借りて出している。",
  "※私個人の頼みだ。所属の役場には通していないので口外無用。",
  "なお差し出しは市場の魚屋・三男坊より。組合には知らせるな。",
  "※これは隣町の行商人仲間で集めた依頼だ、公式帳簿には載せるな。",
  "追伸、表の宿屋の女将が個人的に出した頼みごとだと思ってくれ。",
  "※実は角の古書店主だ。組合印は知り合いから借りて押しておいた。",
  "なお当方は隠居した元船乗りで、組合の役員ではない。",
  "※酒場「赤錨亭」の常連有志より。役所へ照会するのはやめてくれ。",
  "追伸、私は馬車宿の厩番だ。上の書記には内緒で回してほしい。",
  "※差し出しは裏通りの靴職人より。名義欄は便宜上そう書いただけだ。",
  "なおこれは画廊の旦那からの内密な私用だ、組合へは報告するな。",
  "※表の薬種商の番頭だが、店の名は伏せて出してある。",
  "追伸、通り向かいの花屋の娘が頼みに来た件だ。役人には黙っておけ。",
  "※実を言うと時計職人の個人依頼でね、組合には届けていないんだ。",
  "なお当方は旅回りの楽師一座だ。正式な組合員ではない点だけ含んでおけ。",
  "※差し出しは川沿いの渡し守より。組織名義は体裁のために借りた。",
  "追伸、実は古道具屋の隠居が自腹で出している。組合の予算ではない。",
  "※裏門の焼き栗売りより。書記官に聞かれても私の名は出すなよ。",
  "なお私は荷馬車の個人御者だ。組合の決裁は通さず直接持ち込んだ。",
  "※これは下町の大家同士で頼んだ私用だ、公式の記録に残すな。",
  "ちなみに差し出しは表通りの菓子屋の主人だ、組合へは伏せておいてくれ。",
  "実のところ隣町の羊毛仲買人が個人的に頼んだ件でね、役場には通していない。",
  "念のため言うと当方は酒場の給仕頭だ、名義欄は顔見知りの組合名を借りた。",
  "内密だが、これは川岸の製粉屋の親方が自腹で出した頼みごとだ。",
  "追伸、表の染物屋の職人から直に持ち込んだ件だ。組合長には言うなよ。",
  "※実を言うと通りの八百屋の女将が個人的に頼んだ仕事だ、帳簿へ載せるな。",
  "なお私は市場の肉屋の二代目だ。正式な組合の依頼ではない点だけ含んでおけ。",
  "ちなみにこれは橋のたもとの茶屋の亭主からの私用だ、役所へ照会するな。",
  "※差し出しは裏通りの製本職人より。急ぎゆえ組合の書式だけ借りて書いた。",
  "実のところ、隠居した元馬車屋の旦那が道楽で出した頼みなんだ。",
  "追伸、当方は南門の材木商の手代だが、店にも組合にも内緒で回している。",
  "内密だが、広場の大道芸人仲間でお金を出し合った私的な依頼だ。",
  "なお差し出しは路地裏の帽子屋の主人より。組織名義は便宜上借りただけだ。",
  "※これは港通りの帆布職人が個人的に頼んだ件だ、組合の決裁は通っていない。",
  "ちなみに私は表通りの額縁屋の丁稚だ。親方の私用なので役場へは黙っておけ。",
  "実のところ下町の浴場主から直に頼まれた仕事だ、公式名義は体裁だけだ。",
  "念のため言うと、差し出しは川向こうの養蜂家だ。組合の役員ではないぞ。",
  "追伸、裏通りの蝋燭屋の女将が個人で持ち込んだ件だ、書記官には内緒にしろ。",
  "※これは表通りの珈琲屋の亭主からの私用だ、組合の帳面には付けないでくれ。",
  "なお当方は旅の絵描きだ。組合の肩書きは宿の主人に言われて書き添えただけだ。",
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
  { noun: "筆頭級限定の特命制圧", verb: "窓口いちばんの看板戦力を投入して" },
  { noun: "歴戦の猛者のみ許される緊急踏査", verb: "B級以上の主力を最優先で張り付けて" },
  { noun: "破格謝礼つきの大物警戒任務", verb: "最高ランクの熟練者を即座に回して" },
  { noun: "王都随一の精鋭向け特別検分", verb: "若手はお断り、一番強い切り札を送り込んで" },
  { noun: "特等報酬の緊急掃討作戦", verb: "エース格を一日まるごと押さえて向かわせて" },
  { noun: "最高位冒険者限定の極秘警戒", verb: "一番頼りになる主力をここに釘付けにして" },
  { noun: "名声保証の難関突破下見", verb: "実績あるベテラン勢を総動員して" },
  { noun: "特別予算枠での大規模掃討検分", verb: "窓口自慢の上位陣を至急張り付けて" },
  { noun: "最精鋭限定の特別警戒任務", verb: "新米は省いて一番の腕利きだけを回して" },
  { noun: "特級査定並みの緊急現地確認", verb: "格の高い主力級を今すぐ総動員して" },
  { noun: "一線級のみ参加可の大規模検分", verb: "上位ランクの顔役を最優先で張り付けて" },
  { noun: "破格予算つきの特別掃討下見", verb: "一番頼れるエース格を一日丸ごと割いて" },
  { noun: "王都筆頭級向けの極秘護衛", verb: "下位陣ではなく看板の熟練者を送り込んで" },
  { noun: "歴戦組限定の緊急境界制圧", verb: "実績十分な上位戦力だけをここへ集めて" },
  { noun: "特別功労つきの最前線偵察", verb: "窓口の切り札を迷わずこちらへ投入して" },
  { noun: "一流冒険者限定の特命調査", verb: "並の若手では話にならん、筆頭格を回して" },
  { noun: "超高額見込みの緊急警備下見", verb: "最上位のベテランを最優先で押さえて" },
  { noun: "名誉保証の特級現場踏査", verb: "一番強い主力陣を朝から張り付けて" },
  { noun: "別格謝礼つきの重要拠点検分", verb: "エース級を他の案件より優先して寄越して" },
  { noun: "上級者限定の特別巡察作戦", verb: "手慣れの上位勢をまるごとこちらへ回して" },
];

const BOOST_BOASTS = [
  { noun: "表に出せない別口手当付きの回収", verb: "条件どおり静かに済ませて" },
  { noun: "実額精算の緊急護送", verb: "端数切り上げで精算するから運んで" },
  { noun: "内密案件の確認作業", verb: "口が堅い者に回して" },
  { noun: "追加謝礼ありの夜間検分", verb: "無事に戻れば上乗せで払うから引き受けて" },
  { noun: "別枠報奨の付く控え回収", verb: "成果次第で謝礼を弾むから丁寧に片付けて" },
  { noun: "荷主直払いの追加手当付き検品", verb: "表書き以上に礼を出すから確実に通して" },
  { noun: "実費＋特別謝礼の密使同行", verb: "無事届けば別袋で上乗せするから付き添って" },
  { noun: "成功報奨付きの急ぎ棚卸し", verb: "滞りなく終えれば祝儀を上乗せするから済ませて" },
  { noun: "別口座精算の書簡引き取り", verb: "定刻どおり持ち帰れば増額で精算するから回って" },
  { noun: "上乗せ特約つきの機材回収", verb: "傷つけず戻せば特別手当を付けるから回収して" },
  { noun: "内輪精算の優先確認業務", verb: "表の数字は控えめだが現場払いで色をつけるからこなして" },
  { noun: "完遂祝儀つきの夜間立ち会い", verb: "きっちり務めてくれれば後から上積みするから立ち会って" },
  { noun: "現場払いの別枠手当付き検品", verb: "無事に終えれば別封筒で色を付けるから検めて" },
  { noun: "非公開謝礼つきの資材引き取り", verb: "表書きは控えめだが完遂後に弾むから引き取って" },
  { noun: "成果上乗せありの急ぎ照合", verb: "穴なく済ませれば追加で精算するから照合して" },
  { noun: "別勘定精算の極秘書類回収", verb: "無事に持ち帰れば別途で謝礼を足すから回収して" },
  { noun: "荷主直渡しの祝儀付き運搬", verb: "傷なく届ければ表の額以上に払うから運んで" },
  { noun: "裏予算枠での優先巡察業務", verb: "定刻どおり仕上げれば増額で報いるから巡察して" },
  { noun: "特別報奨つきの内密棚卸し", verb: "手際よく片付ければ後から上乗せするから数えて" },
  { noun: "端数切り上げ精算の急便護衛", verb: "遅れず着けば別口の手当を添えるから見届けて" },
  { noun: "成功加算ありの保管庫点検", verb: "滞りなく戻れば色をつけて精算するから点検して" },
  { noun: "別帳簿払いの優先荷受け代行", verb: "きっちり受け取れば追加祝儀を出すから代行して" },
  { noun: "完遂加算つきの静かな見回り", verb: "騒がず終わらせれば実額を弾むから見回って" },
  { noun: "直払い特約つきの緊急検分", verb: "表の数字以上に現場で上積みするから検分して" },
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
  { title: "鍵束の所在確認", noun: "予備鍵束の員数確認と返却", verb: "予備の鍵束が揃っているか確かめて", areas: null },
  { title: "備品台帳の突合", noun: "保管庫の備品と台帳の突合", verb: "保管庫の備品を台帳と突き合わせて", areas: null },
  { title: "老朽扉の蝶番点検", noun: "軋む扉の蝶番と閂の点検", verb: "軋む扉の蝶番と閂を確かめて", areas: null },
  { title: "定期便の荷受け代行", noun: "定期便で届く木箱の荷受け", verb: "定期便の木箱を受け取って控えを取って", areas: null },
  { title: "古びた掲示の張り替え", noun: "傷んだ掲示板の張り替え作業", verb: "古びた掲示紙を新しいものへ張り替えて", areas: null },
  { title: "雨樋の詰まり清掃", noun: "落ち葉で詰まった雨樋の清掃", verb: "詰まりかけた雨樋の落ち葉を払って", areas: null },
  { title: "空き樽の整理と数え直し", noun: "納屋に積まれた空き樽の整理", verb: "納屋の空き樽を並べて数え直して", areas: null },
  { title: "境界杭の傾き測量", noun: "傾き始めた境界杭の位置測量", verb: "傾いた境界杭の位置を測り直して", areas: null },
  { title: "書簡袋の急ぎ配達", noun: "封をした組合書簡袋の配達", verb: "組合の書簡袋を先方へ届けて", areas: null },
  { title: "荷車の車軸油差し", noun: "予備荷車の車軸点検と注油", verb: "予備荷車の車軸を確かめて油を差して", areas: null },
  { title: "詰所ストーブの煙突点検", noun: "詰所煙突の煤溜まり確認", verb: "詰所の煙突に煤が詰まっていないか見て", areas: null },
  { title: "古い図面の回収運搬", noun: "現地控え室の古い区画図面回収", verb: "現地控え室に置いた古い図面を持ち帰って", areas: null },
  { title: "排水弁の詰まり点検", noun: "詰まりかけた排水弁の点検", verb: "詰まりかけた排水弁を見て", areas: ["北坑道", "旧市街"] },
  { title: "坑道標識の塗り直し", noun: "薄れた坑道標識の書き直し", verb: "かすれた坑道標識を確認して", areas: ["北坑道"] },
  { title: "支柱楔の緩み確認", noun: "坑道支柱の楔と当て木の確認", verb: "支柱の楔が緩んでいないか確かめて", areas: ["北坑道"] },
  { title: "鉱石見本袋の回収", noun: "試掘班が残した鉱石見本の回収", verb: "試掘班の鉱石見本袋を運んできて", areas: ["北坑道"] },
  { title: "トロッコ車輪の点検", noun: "待機中の鉱車車輪の異常確認", verb: "待機中の鉱車の車輪を点検して", areas: ["北坑道"] },
  { title: "カモメに奪われた目録捜索", noun: "カモメに持ち去られた荷札の回収", verb: "カモメが運んだ荷札を取り戻して", areas: ["港湾"] },
  { title: "係留鎖の錆び確認", noun: "潮で錆びた係留鎖の点検", verb: "潮で傷んだ係留鎖を点検して", areas: ["港湾"] },
  { title: "防波堤の波除け板点検", noun: "高波で緩んだ波除け板の点検", verb: "防波堤の波除け板が外れていないか見て", areas: ["港湾"] },
  { title: "塩樽の封緘確認", noun: "船積み前の塩樽の封緘点検", verb: "船積み前の塩樽の蓋と封を確かめて", areas: ["港湾"] },
  { title: "桟橋の浮き板補修確認", noun: "踏み外しやすい桟橋板の箇所確認", verb: "浮き上がった桟橋の板を印付けして", areas: ["港湾"] },
  { title: "鳩の巣の引っ越し手配", noun: "軒下にできた鳩の巣の移設", verb: "軒下の鳩の巣をそっと移して", areas: ["旧市街", "教会区"] },
  { title: "石畳の陥没測量", noun: "沈み始めた石畳の寸法計測", verb: "沈みかけた石畳の広さを測って", areas: ["旧市街"] },
  { title: "古井戸の滑車点検", noun: "旧区画井戸の滑車と釣瓶の点検", verb: "古い井戸の滑車と綱の傷みを見て", areas: ["旧市街"] },
  { title: "街灯支柱の傾き確認", noun: "裏通りの古い街灯支柱の点検", verb: "傾き始めた街灯の支柱を確かめて", areas: ["旧市街"] },
  { title: "時計塔の分銅記録確認", noun: "時計塔裏の整備控え帳の確認", verb: "時計塔裏の整備控えを書き写して", areas: ["旧市街"] },
  { title: "行方不明の賛美歌集捜索", noun: "書架から消えた賛美歌集の捜索", verb: "見当たらない賛美歌集を捜して", areas: ["教会区"] },
  { title: "蝋燭倉庫の棚卸し", noun: "儀礼用蝋燭の在庫数え", verb: "儀礼用蝋燭の在庫を数えて", areas: ["教会区"] },
  { title: "長椅子の木釘補修確認", noun: "礼拝堂長椅子のぐらつき点検", verb: "礼拝堂の長椅子に緩みがないか見て", areas: ["教会区"] },
  { title: "写本棚の防虫香入れ替え", noun: "書庫棚の防虫香袋の交換作業", verb: "書庫の古い防虫香を新しい袋へ替えて", areas: ["教会区"] },
  { title: "鐘楼扉の閂点検", noun: "鐘楼別棟の扉と錠前の確認", verb: "鐘楼別棟の扉と錠前を確かめて", areas: ["教会区"] },
  { title: "道標の苔落とし", noun: "苔むした古い道標の清掃と確認", verb: "古い道標の苔を落として確かめて", areas: ["王都郊外"] },
  { title: "風車小屋の羽根点検", noun: "軋み始めた風車の羽根確認", verb: "軋み始めた風車の羽根を見て", areas: ["王都郊外"] },
  { title: "街道柵の緩み見回り", noun: "馬車道脇の木柵の傷み確認", verb: "街道沿いの木柵に外れがないか見回って", areas: ["王都郊外"] },
  { title: "水飲み場の樋清掃", noun: "関所脇の水飲み場の落ち葉清掃", verb: "関所脇の水飲み場の樋を掃いて", areas: ["王都郊外"] },
  { title: "干し草納屋の湿気確認", noun: "馬車宿の干し草納屋の通気確認", verb: "干し草納屋に湿気が溜まっていないか見て", areas: ["王都郊外"] },
  { title: "石橋の排水口清掃", noun: "石橋脇の雨水排水口の泥払い", verb: "石橋の排水口に溜まった砂利を払って", areas: ["王都郊外"] },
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
      memo: buildSerialDupMemo(sharedSerial),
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
      { str: `第7窓口・写-${areaObj.code}-${day}${num}`, note: "正規「控」ではなく「写-」表記の複写票" },
      { str: `第7窓口・再-${areaObj.code}-${day}${num}`, note: "正規「控」ではなく「再-」表記の非正規票" },
      { str: `第7窓口・控-${areaObj.code}-${num}`, note: "控番号の桁抜け（正規は3桁）" },
      { str: `第7窓口・控-${areaObj.code}-${day}${num}4`, note: "控番号が4桁に書き足されている" },
      { str: `第7窓口・控-${areaObj.code}-${day}O${num % 10}`, note: "数字の0が英字「O」にすり替えられている" },
      { str: `第7窓口・控-${areaObj.code}${day}${num}`, note: "エリアコードと番号の間のハイフンが抜けている" },
      { str: `第7窓口・控-${day}${num}-${areaObj.code}`, note: "エリアコードと控番号の並び順が逆になっている" },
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
  // 迷い犬・動物系
  {
    matchTitle: "迷い犬の保護",
    bodyOverride: "迷い込んだ飼い猫を捜してほしい。赤い首輪の留め具が目印になるはずだ。",
    memo: "表題と本文の食い違い：案件名は「迷い犬の保護」だが、本文は「飼い猫の捜索」になっている",
  },
  {
    matchTitle: "迷い犬の保護",
    bodyOverride: "小屋から逃げ出した飼い山羊を追い戻してほしい。縄は入口の杭に掛けてある。",
    memo: "表題と本文の食い違い：案件名は「迷い犬の保護」だが、本文は「飼い山羊の追い戻し」になっている",
  },
  {
    matchTitle: "野良猫被害の片付け",
    bodyOverride: "裏庭を荒らした野良犬を柵の外へ追い出してほしい。木戸の隙間から入ったらしい。",
    memo: "表題と本文の食い違い：案件名は「野良猫被害の片付け」だが、本文は「野良犬の追い出し」になっている",
  },
  {
    matchTitle: "野良猫被害の片付け",
    bodyOverride: "軒下に積まれた空の麻袋を別の倉庫へ運び出してほしい。点数だけ控えへ書いてくれ。",
    memo: "表題と本文の食い違い：案件名は「野良猫被害の片付け」だが、本文は「空き麻袋の運び出し」になっている",
  },
  // 薬草・採取系
  {
    matchTitle: "薬草採取と検分",
    bodyOverride: "倉庫に届いた積荷と荷札の点数を照合してほしい。荷崩れがないかもあわせて確認してくれ。",
    memo: "表題と本文の食い違い：案件名は「薬草採取と検分」だが、本文は「積荷と荷札の照合」になっている",
  },
  {
    matchTitle: "薬草採取と検分",
    bodyOverride: "すでに乾燥済みの薬草束を市場の薬屋へ配達してほしい。道中の採取は一切不要だ。",
    memo: "表題と本文の食い違い：案件名は「薬草採取と検分」だが、本文は「乾燥薬草の配達（採取不要）」になっている",
  },
  {
    matchTitle: "薬草採取と検分",
    bodyOverride: "畑の縁に伸びた雑草を刈り払って処分してほしい。薬草類は抜かずに残すこと。",
    memo: "表題と本文の食い違い：案件名は「薬草採取と検分」だが、本文は「雑草の刈り払い処分」になっている",
  },
  // 見回り・時間帯系
  {
    matchTitle: "夜間倉庫の見回り",
    bodyOverride: "昼間の搬入立ち会いをお願いしたい。正午すぎに荷車が三台入る予定だ。",
    memo: "表題と本文の食い違い：案件名は「夜間倉庫の見回り」だが、本文は「昼間の搬入立ち会い」になっている",
  },
  {
    matchTitle: "夜間倉庫の見回り",
    bodyOverride: "早朝の市場開きに合わせて露店の場所割りを手伝ってほしい。倉庫へは立ち寄らない。",
    memo: "表題と本文の食い違い：案件名は「夜間倉庫の見回り」だが、本文は「早朝の露店場所割り」になっている",
  },
  {
    matchTitle: "夜間倉庫の見回り",
    bodyOverride: "空き倉庫の棚をすべて解体して廃材を搬出してほしい。見回りの必要はない。",
    memo: "表題と本文の食い違い：案件名は「夜間倉庫の見回り」だが、本文は「倉庫棚の解体・廃材搬出」になっている",
  },
  // 荷馬車・搬入搬出系
  {
    matchTitle: "荷馬車の経路護衛",
    bodyOverride: "厩舎に残った空の荷馬車を解体し、車輪だけ鍛冶屋へ運んでほしい。",
    memo: "表題と本文の食い違い：案件名は「荷馬車の経路護衛」だが、本文は「荷馬車の解体と車輪運搬」になっている",
  },
  {
    matchTitle: "荷馬車の経路護衛",
    bodyOverride: "運河を通る艀舟の荷揚げ作業を手伝ってほしい。陸路の馬車は今日は出ない。",
    memo: "表題と本文の食い違い：案件名は「荷馬車の経路護衛」だが、本文は「運河艀舟の荷揚げ作業」になっている",
  },
  {
    matchTitle: "資材搬入の立ち会い",
    bodyOverride: "老朽化した木箱と古鉄を区画外へ搬出・処分してほしい。新規の搬入予定はない。",
    memo: "表題と本文の食い違い：案件名は「資材搬入の立ち会い」だが、本文は「廃材の搬出・処分（搬入なし）」になっている",
  },
  {
    matchTitle: "資材搬入の立ち会い",
    bodyOverride: "帳場の古い出納控えを二年分まとめて書き写してほしい。現場の荷動きは今日はない。",
    memo: "表題と本文の食い違い：案件名は「資材搬入の立ち会い」だが、本文は「帳簿の書き写し作業」になっている",
  },
  // 異音・巡察・境界系
  {
    matchTitle: "異音の出所調査",
    bodyOverride: "資材の搬入に立ち会ってほしい。荷下ろしの順番だけ控えておいてくれ。",
    memo: "表題と本文の食い違い：案件名は「異音の出所調査」だが、本文は「資材搬入の立ち会い」になっている",
  },
  {
    matchTitle: "異音の出所調査",
    bodyOverride: "表通りの看板を新しいペンキで塗り直してほしい。文字の下書きは板に引いてある。",
    memo: "表題と本文の食い違い：案件名は「異音の出所調査」だが、本文は「看板のペンキ塗り直し」になっている",
  },
  {
    matchTitle: "境界線の巡察確認",
    bodyOverride: "古い道標の苔を落として清掃してほしい。境界線までは足を伸ばさなくてよい。",
    memo: "表題と本文の食い違い：案件名は「境界線の巡察確認」だが、本文は「道標の苔落とし清掃」になっている",
  },
  {
    matchTitle: "境界線の巡察確認",
    bodyOverride: "詰所の机と椅子を二階へ運び上げて配置換えしてほしい。外回りは不要だ。",
    memo: "表題と本文の食い違い：案件名は「境界線の巡察確認」だが、本文は「詰所の家具配置換え」になっている",
  },
  // 積荷・遺失物・案内板・雨漏り系
  {
    matchTitle: "積荷目録の照合",
    bodyOverride: "古い荷札をすべて剥がして焼却炉へ処分してほしい。点数の照合は済ませなくてよい。",
    memo: "表題と本文の食い違い：案件名は「積荷目録の照合」だが、本文は「荷札の剥がし・焼却処分」になっている",
  },
  {
    matchTitle: "積荷目録の照合",
    bodyOverride: "屋根の雨樋に詰まった枯れ葉を掃き落としてほしい。倉庫の荷には一切触れるな。",
    memo: "表題と本文の食い違い：案件名は「積荷目録の照合」だが、本文は「雨樋の枯れ葉清掃」になっている",
  },
  {
    matchTitle: "遺失物の回収",
    bodyOverride: "雨漏りしている箇所の応急確認をしてほしい。天井板の傷みも確かめてくれ。",
    memo: "表題と本文の食い違い：案件名は「遺失物の回収」だが、本文は「雨漏り箇所の点検」になっている",
  },
  {
    matchTitle: "遺失物の回収",
    bodyOverride: "新調した測量具を現地の詰所へ納品して受領印をもらってきてくれ。忘れ物の捜索ではない。",
    memo: "表題と本文の食い違い：案件名は「遺失物の回収」だが、本文は「新品測量具の納品」になっている",
  },
  {
    matchTitle: "案内板の掛け直し",
    bodyOverride: "係留鎖の傷み具合を点検してほしい。金具の緩みもあわせて見ておいてくれ。",
    memo: "表題と本文の食い違い：案件名は「案内板の掛け直し」だが、本文は「係留鎖の点検」になっている",
  },
  {
    matchTitle: "案内板の掛け直し",
    bodyOverride: "古くなった案内板を柱ごと引き抜いて完全に撤去してほしい。再設置は行わない。",
    memo: "表題と本文の食い違い：案件名は「案内板の掛け直し」だが、本文は「案内板の完全撤去」になっている",
  },
  {
    matchTitle: "雨漏り箇所の点検",
    bodyOverride: "井戸の滑車に新しい油を差して綱の張り具合を見てほしい。屋根へは上らなくてよい。",
    memo: "表題と本文の食い違い：案件名は「雨漏り箇所の点検」だが、本文は「井戸滑車の整備」になっている",
  },
  {
    matchTitle: "雨漏り箇所の点検",
    bodyOverride: "晴天続きで乾いた花壇と植え込みへ水を撒いてほしい。屋内の確認は不要だ。",
    memo: "表題と本文の食い違い：案件名は「雨漏り箇所の点検」だが、本文は「花壇への水撒き」になっている",
  },
  // 新規汎用アクション対応
  {
    matchTitle: "鍵束の所在確認",
    bodyOverride: "壊れた錠前を扉から外して鍛冶屋へ修理に出してほしい。予備鍵の数え直しではない。",
    memo: "表題と本文の食い違い：案件名は「鍵束の所在確認」だが、本文は「壊れた錠前の修理持ち込み」になっている",
  },
  {
    matchTitle: "鍵束の所在確認",
    bodyOverride: "帳場の引き出しに溜まった古い領収書を年代順に綴じ直してほしい。",
    memo: "表題と本文の食い違い：案件名は「鍵束の所在確認」だが、本文は「古い領収書の綴じ直し」になっている",
  },
  {
    matchTitle: "備品台帳の突合",
    bodyOverride: "新しい机と椅子を木工所から引き取って運び込んでほしい。既存備品の確認は後日でよい。",
    memo: "表題と本文の食い違い：案件名は「備品台帳の突合」だが、本文は「新調家具の引き取り運搬」になっている",
  },
  {
    matchTitle: "備品台帳の突合",
    bodyOverride: "中庭の石畳に生えた雑草を抜き取って掃き清めてほしい。保管庫の鍵は開けなくてよい。",
    memo: "表題と本文の食い違い：案件名は「備品台帳の突合」だが、本文は「中庭の草抜き清掃」になっている",
  },
  {
    matchTitle: "老朽扉の蝶番点検",
    bodyOverride: "窓枠のガラス拭きとカーテン洗いをお願いしたい。扉の金具はすでに直してある。",
    memo: "表題と本文の食い違い：案件名は「老朽扉の蝶番点検」だが、本文は「窓ガラスとカーテンの清掃」になっている",
  },
  {
    matchTitle: "老朽扉の蝶番点検",
    bodyOverride: "裏門の扉を丸ごと外して新しい鉄門へ据え替える手伝いをしてほしい。",
    memo: "表題と本文の食い違い：案件名は「老朽扉の蝶番点検」だが、本文は「鉄門への全面交換工事」になっている",
  },
  {
    matchTitle: "定期便の荷受け代行",
    bodyOverride: "こちらで荷造りした発送用の木箱を駅馬車乗り場まで持ち込んで発送手続きしてほしい。",
    memo: "表題と本文の食い違い：案件名は「定期便の荷受け代行」だが、本文は「発送荷物の持ち込み手続き」になっている",
  },
  {
    matchTitle: "定期便の荷受け代行",
    bodyOverride: "郵便馬車の時刻表を写し取って掲示板へ書き出してほしい。荷物の受け取りは今日はない。",
    memo: "表題と本文の食い違い：案件名は「定期便の荷受け代行」だが、本文は「時刻表の書き出し」になっている",
  },
  {
    matchTitle: "古びた掲示の張り替え",
    bodyOverride: "掲示板そのものを解体して倉庫へ片付けてほしい。新しい紙は貼らないこと。",
    memo: "表題と本文の食い違い：案件名は「古びた掲示の張り替え」だが、本文は「掲示板の解体・撤去」になっている",
  },
  {
    matchTitle: "古びた掲示の張り替え",
    bodyOverride: "通りに配る回覧ビラを三百枚まとめて折って束ねてほしい。外での作業はない。",
    memo: "表題と本文の食い違い：案件名は「古びた掲示の張り替え」だが、本文は「配布ビラの折り・結束作業」になっている",
  },
  {
    matchTitle: "雨樋の詰まり清掃",
    bodyOverride: "地下貯水槽の水位を測って帳面へ記入してほしい。屋根の雨樋は先月済ませたばかりだ。",
    memo: "表題と本文の食い違い：案件名は「雨樋の詰まり清掃」だが、本文は「地下貯水槽の水位計測」になっている",
  },
  {
    matchTitle: "空き樽の整理と数え直し",
    bodyOverride: "塩漬け魚がぎっしり詰まった出荷用の樽を荷車へ積み込んでほしい。空き樽は触るな。",
    memo: "表題と本文の食い違い：案件名は「空き樽の整理と数え直し」だが、本文は「出荷用塩漬け魚樽の積み込み」になっている",
  },
  {
    matchTitle: "空き樽の整理と数え直し",
    bodyOverride: "壊れた木樽を薪割りして詰所の暖炉用に束ねてほしい。数え直す必要はない。",
    memo: "表題と本文の食い違い：案件名は「空き樽の整理と数え直し」だが、本文は「壊れた樽の薪割り」になっている",
  },
  {
    matchTitle: "境界杭の傾き測量",
    bodyOverride: "石橋の欄干に新しい白ペンキを塗ってほしい。境界杭の測量は別班へ回した。",
    memo: "表題と本文の食い違い：案件名は「境界杭の傾き測量」だが、本文は「石橋欄干のペンキ塗り」になっている",
  },
  {
    matchTitle: "書簡袋の急ぎ配達",
    bodyOverride: "先方が保管している古い書簡束を引き取って窓口へ持ち帰ってほしい。こちらから渡す物はない。",
    memo: "表題と本文の食い違い：案件名は「書簡袋の急ぎ配達」だが、本文は「先方からの書簡回収（配達なし）」になっている",
  },
  {
    matchTitle: "書簡袋の急ぎ配達",
    bodyOverride: "切れた羽根ペンとインク瓶を文具店へ買い出しに行ってほしい。手紙の配達は済んでいる。",
    memo: "表題と本文の食い違い：案件名は「書簡袋の急ぎ配達」だが、本文は「文具の買い出し」になっている",
  },
  {
    matchTitle: "荷車の車軸油差し",
    bodyOverride: "荷馬の蹄鉄を打ち替えるため鍛冶場まで馬を引いていってほしい。荷車は今日は使わない。",
    memo: "表題と本文の食い違い：案件名は「荷車の車軸油差し」だが、本文は「荷馬の蹄鉄打ち替え同行」になっている",
  },
  {
    matchTitle: "詰所ストーブの煙突点検",
    bodyOverride: "詰所の井戸水を汲んで防火用の水桶を満杯にしてほしい。煙突掃除は冬前まで不要だ。",
    memo: "表題と本文の食い違い：案件名は「詰所ストーブの煙突点検」だが、本文は「防火水桶への水汲み」になっている",
  },
  {
    matchTitle: "古い図面の回収運搬",
    bodyOverride: "新しく描き上げた区画図面を現地の掲示枠へ額装して飾ってきてほしい。古い図面は残したままでよい。",
    memo: "表題と本文の食い違い：案件名は「古い図面の回収運搬」だが、本文は「新規図面の額装・掲示」になっている",
  },
  // 北坑道系
  {
    matchTitle: "排水弁の詰まり点検",
    bodyOverride: "儀礼用蝋燭の在庫を数えてほしい。箱ごとの員数確認で構わない。",
    memo: "表題と本文の食い違い：案件名は「排水弁の詰まり点検」だが、本文は「蝋燭の棚卸し」になっている",
  },
  {
    matchTitle: "排水弁の詰まり点検",
    bodyOverride: "坑口休憩所の囲炉裏へ薪を運び入れて積み上げてほしい。水路側へは入らない。",
    memo: "表題と本文の食い違い：案件名は「排水弁の詰まり点検」だが、本文は「休憩所への薪運び」になっている",
  },
  {
    matchTitle: "坑道標識の塗り直し",
    bodyOverride: "カモメに奪われた荷札を回収してほしい。波打ち際を重点的に探してくれ。",
    memo: "表題と本文の食い違い：案件名は「坑道標識の塗り直し」だが、本文は「波打ち際での荷札回収」になっている",
  },
  {
    matchTitle: "坑道標識の塗り直し",
    bodyOverride: "トロッコの軌道脇に落ちた小石を箒で掃き寄せてほしい。標識板の塗り替えは不要だ。",
    memo: "表題と本文の食い違い：案件名は「坑道標識の塗り直し」だが、本文は「軌道脇の小石清掃」になっている",
  },
  {
    matchTitle: "支柱楔の緩み確認",
    bodyOverride: "休憩所に届いた干し肉と麦パンの配給袋を班ごとに仕分けてほしい。",
    memo: "表題と本文の食い違い：案件名は「支柱楔の緩み確認」だが、本文は「食料配給袋の仕分け」になっている",
  },
  {
    matchTitle: "鉱石見本袋の回収",
    bodyOverride: "新しい鶴嘴とシャベルを鍛冶場から坑口倉庫へ納品してほしい。見本袋はまだ揃っていない。",
    memo: "表題と本文の食い違い：案件名は「鉱石見本袋の回収」だが、本文は「新規採掘道具の納品」になっている",
  },
  {
    matchTitle: "トロッコ車輪の点検",
    bodyOverride: "倉庫の棚に並んだ作業帽と革手袋の数を数えて台帳へ記してほしい。鉱車には触れなくてよい。",
    memo: "表題と本文の食い違い：案件名は「トロッコ車輪の点検」だが、本文は「作業帽・手袋の在庫数え」になっている",
  },
  // 港湾系
  {
    matchTitle: "カモメに奪われた目録捜索",
    bodyOverride: "船底に溜まった雨水を柄杓で汲み出してほしい。書類の紛失は先ほど解決した。",
    memo: "表題と本文の食い違い：案件名は「カモメに奪われた目録捜索」だが、本文は「船底の雨水汲み出し」になっている",
  },
  {
    matchTitle: "カモメに奪われた目録捜索",
    bodyOverride: "倉庫の軒先へ新しい鳩除け網を張り渡してほしい。目録探しは別件だ。",
    memo: "表題と本文の食い違い：案件名は「カモメに奪われた目録捜索」だが、本文は「軒先の網張り作業」になっている",
  },
  {
    matchTitle: "係留鎖の錆び確認",
    bodyOverride: "荷揚げしたばかりの羊毛袋を等級別に仕分けて並べてほしい。係留設備は昨日は確認済みだ。",
    memo: "表題と本文の食い違い：案件名は「係留鎖の錆び確認」だが、本文は「羊毛袋の等級仕分け」になっている",
  },
  {
    matchTitle: "防波堤の波除け板点検",
    bodyOverride: "税関事務所の古い机に蜜蝋ワックスを塗って磨き上げてほしい。屋外の防波堤へは行かなくてよい。",
    memo: "表題と本文の食い違い：案件名は「防波堤の波除け板点検」だが、本文は「事務所机のワックス磨き」になっている",
  },
  {
    matchTitle: "塩樽の封緘確認",
    bodyOverride: "空になった酒樽を荷車へ積んで醸造所へ返却してほしい。塩樽の出荷は来週だ。",
    memo: "表題と本文の食い違い：案件名は「塩樽の封緘確認」だが、本文は「空き酒樽の醸造所返却」になっている",
  },
  {
    matchTitle: "桟橋の浮き板補修確認",
    bodyOverride: "港湾組合の掲示板に明日の潮見表を清書して貼り出してほしい。桟橋の板は見なくてよい。",
    memo: "表題と本文の食い違い：案件名は「桟橋の浮き板補修確認」だが、本文は「潮見表の清書・掲示」になっている",
  },
  // 旧市街系
  {
    matchTitle: "鳩の巣の引っ越し手配",
    bodyOverride: "中庭の排水溝に溜まった落ち葉を熊手で浚ってほしい。軒下の鳥の巣には触れるな。",
    memo: "表題と本文の食い違い：案件名は「鳩の巣の引っ越し手配」だが、本文は「中庭排水溝の落ち葉掃除」になっている",
  },
  {
    matchTitle: "石畳の陥没測量",
    bodyOverride: "荷馬車の搬入路を護衛してほしい。交差点の前後まで付き添ってくれ。",
    memo: "表題と本文の食い違い：案件名は「石畳の陥没測量」だが、本文は「荷馬車の護衛」になっている",
  },
  {
    matchTitle: "石畳の陥没測量",
    bodyOverride: "通りの並木に付いた枯れ枝を剪定鋏で切り落として片付けてほしい。路面の測量は不要だ。",
    memo: "表題と本文の食い違い：案件名は「石畳の陥没測量」だが、本文は「並木の枯れ枝剪定」になっている",
  },
  {
    matchTitle: "古井戸の滑車点検",
    bodyOverride: "自治会集会所の窓掛けを洗濯して干し直してほしい。井戸周りはすでに別の職人が済ませた。",
    memo: "表題と本文の食い違い：案件名は「古井戸の滑車点検」だが、本文は「集会所窓掛けの洗濯」になっている",
  },
  {
    matchTitle: "街灯支柱の傾き確認",
    bodyOverride: "市場の空き区画に露店用の木枠を六台並べて設置してほしい。街灯の確認は来月だ。",
    memo: "表題と本文の食い違い：案件名は「街灯支柱の傾き確認」だが、本文は「露店木枠の設置作業」になっている",
  },
  {
    matchTitle: "時計塔の分銅記録確認",
    bodyOverride: "古書店の倉庫から寄贈本を二箱運んで図書館へ届けてほしい。時計塔へは入らなくてよい。",
    memo: "表題と本文の食い違い：案件名は「時計塔の分銅記録確認」だが、本文は「寄贈本の図書館運搬」になっている",
  },
  // 教会区系
  {
    matchTitle: "行方不明の賛美歌集捜索",
    bodyOverride: "軋み始めた風車の羽根を確認してほしい。風の強い日は無理をしないように。",
    memo: "表題と本文の食い違い：案件名は「賛美歌集の捜索」だが、本文は「風車の羽根点検」になっている",
  },
  {
    matchTitle: "行方不明の賛美歌集捜索",
    bodyOverride: "礼拝堂の前庭に季節の花苗を二十株ほど植え替えてほしい。書架の捜索は不要だ。",
    memo: "表題と本文の食い違い：案件名は「賛美歌集の捜索」だが、本文は「前庭の花苗植え替え」になっている",
  },
  {
    matchTitle: "蝋燭倉庫の棚卸し",
    bodyOverride: "使い終えた祭壇用の白布を洗濯場へ運んで枚数控えを取ってきてほしい。倉庫の在庫は数えなくてよい。",
    memo: "表題と本文の食い違い：案件名は「蝋燭倉庫の棚卸し」だが、本文は「祭壇用白布の洗濯運搬」になっている",
  },
  {
    matchTitle: "長椅子の木釘補修確認",
    bodyOverride: "救護院の薬棚に届いた包帯と晒布を寸法別に畳んで収納してほしい。礼拝堂の長椅子は見なくてよい。",
    memo: "表題と本文の食い違い：案件名は「長椅子の木釘補修確認」だが、本文は「包帯と晒布の収納作業」になっている",
  },
  {
    matchTitle: "写本棚の防虫香入れ替え",
    bodyOverride: "中庭の石像に付いた鳥の糞を水拭きで洗い落としてほしい。書庫の棚には入らない。",
    memo: "表題と本文の食い違い：案件名は「写本棚の防虫香入れ替え」だが、本文は「中庭石像の水拭き清掃」になっている",
  },
  {
    matchTitle: "鐘楼扉の閂点検",
    bodyOverride: "聖歌隊の練習用譜面台を礼拝堂から別棟へ十脚運んでほしい。扉の点検は別の日に回す。",
    memo: "表題と本文の食い違い：案件名は「鐘楼扉の閂点検」だが、本文は「譜面台の運搬作業」になっている",
  },
  // 王都郊外系
  {
    matchTitle: "道標の苔落とし",
    bodyOverride: "街道沿いの茶屋へ注文済みの小麦袋を三袋届けてほしい。道標の清掃は不要だ。",
    memo: "表題と本文の食い違い：案件名は「道標の苔落とし」だが、本文は「茶屋への小麦袋配達」になっている",
  },
  {
    matchTitle: "風車小屋の羽根点検",
    bodyOverride: "挽き終わった小麦粉の袋を荷馬車へ積み込んで市場へ送り出してほしい。羽根には触れなくてよい。",
    memo: "表題と本文の食い違い：案件名は「風車小屋の羽根点検」だが、本文は「小麦粉袋の積み込み作業」になっている",
  },
  {
    matchTitle: "街道柵の緩み見回り",
    bodyOverride: "関所の待合室にある木製ベンチを新しい塗料で塗り直してほしい。街道の木柵は回らなくてよい。",
    memo: "表題と本文の食い違い：案件名は「街道柵の緩み見回り」だが、本文は「待合室ベンチの塗装作業」になっている",
  },
  {
    matchTitle: "水飲み場の樋清掃",
    bodyOverride: "隣の牧草地から逃げた子羊を柵の中へ戻してほしい。水飲み場の掃除は今朝終えている。",
    memo: "表題と本文の食い違い：案件名は「水飲み場の樋清掃」だが、本文は「逃げた子羊の保護」になっている",
  },
  {
    matchTitle: "干し草納屋の湿気確認",
    bodyOverride: "馬車宿の木製看板を新しいペンキで塗り直してほしい。納屋の中へは立ち寄らなくてよい。",
    memo: "表題と本文の食い違い：案件名は「干し草納屋の湿気確認」だが、本文は「木製看板のペンキ塗り直し」になっている",
  },
  {
    matchTitle: "石橋の排水口清掃",
    bodyOverride: "川岸の柳並木の下草を鎌で刈り揃えてほしい。石橋の排水口は先ほど通水を確認した。",
    memo: "表題と本文の食い違い：案件名は「石橋の排水口清掃」だが、本文は「川岸の下草刈り」になっている",
  },
  // 既存1件のみの26案件へ2パターン目を追加（全50案件すべて2パターン以上）
  {
    matchTitle: "雨樋の詰まり清掃",
    bodyOverride: "中庭の花壇へ新しい腐葉土を運び入れて耕してほしい。屋根の雨樋には登らなくてよい。",
    memo: "表題と本文の食い違い：案件名は「雨樋の詰まり清掃」だが、本文は「花壇の土入れ・耕作」になっている",
  },
  {
    matchTitle: "境界杭の傾き測量",
    bodyOverride: "詰所の棚に眠っている古い測量鎖を磨いて油紙へ包み直してほしい。外での測量は不要だ。",
    memo: "表題と本文の食い違い：案件名は「境界杭の傾き測量」だが、本文は「測量鎖の手入れ・梱包」になっている",
  },
  {
    matchTitle: "荷車の車軸油差し",
    bodyOverride: "倉庫に積まれた空き麻袋を五十枚ずつ束ねて荷札を付けてほしい。荷車の整備は来週だ。",
    memo: "表題と本文の食い違い：案件名は「荷車の車軸油差し」だが、本文は「空き麻袋の結束作業」になっている",
  },
  {
    matchTitle: "詰所ストーブの煙突点検",
    bodyOverride: "詰所の床板へ蜜蝋ワックスを塗り広げて磨き上げてほしい。ストーブ周りには触れなくてよい。",
    memo: "表題と本文の食い違い：案件名は「詰所ストーブの煙突点検」だが、本文は「床板のワックス磨き」になっている",
  },
  {
    matchTitle: "古い図面の回収運搬",
    bodyOverride: "製図用の木製定規とコンパスを文具屋から買い足して届けてほしい。図面の運搬は済んでいる。",
    memo: "表題と本文の食い違い：案件名は「古い図面の回収運搬」だが、本文は「製図用具の買い出し」になっている",
  },
  {
    matchTitle: "支柱楔の緩み確認",
    bodyOverride: "坑口脇の掲示板に明日の交代勤務表を清書して貼り出してほしい。支柱の確認は別班だ。",
    memo: "表題と本文の食い違い：案件名は「支柱楔の緩み確認」だが、本文は「勤務表の清書・掲示」になっている",
  },
  {
    matchTitle: "鉱石見本袋の回収",
    bodyOverride: "詰所の湯沸かし窯へ使う薪を裏の小屋から運び込んで積んでほしい。見本袋の回収は明日だ。",
    memo: "表題と本文の食い違い：案件名は「鉱石見本袋の回収」だが、本文は「詰所への薪運び」になっている",
  },
  {
    matchTitle: "トロッコ車輪の点検",
    bodyOverride: "休憩所の長机を二卓とも修理場へ運んで脚のがたつきを直してもらってくれ。鉱車は使わない。",
    memo: "表題と本文の食い違い：案件名は「トロッコ車輪の点検」だが、本文は「長机の修理持ち込み」になっている",
  },
  {
    matchTitle: "係留鎖の錆び確認",
    bodyOverride: "税関の待合所にある木製ベンチの座面を鉋で削って整えてほしい。桟橋の鎖は見なくてよい。",
    memo: "表題と本文の食い違い：案件名は「係留鎖の錆び確認」だが、本文は「待合所ベンチの木工補修」になっている",
  },
  {
    matchTitle: "防波堤の波除け板点検",
    bodyOverride: "港湾組合の備品室から新しい麻縄を十巻ほど荷車へ積み込んでほしい。防波堤へは行かない。",
    memo: "表題と本文の食い違い：案件名は「防波堤の波除け板点検」だが、本文は「麻縄の荷車積み込み」になっている",
  },
  {
    matchTitle: "塩樽の封緘確認",
    bodyOverride: "荷揚げ場の石畳にこぼれた麦粒を箒で掃き集めて片付けてほしい。塩樽の検査は昨日終えた。",
    memo: "表題と本文の食い違い：案件名は「塩樽の封緘確認」だが、本文は「荷揚げ場の清掃作業」になっている",
  },
  {
    matchTitle: "桟橋の浮き板補修確認",
    bodyOverride: "倉庫の奥に積まれた帆布の予備を広げて湿気がないか風を通してほしい。桟橋の確認は不要だ。",
    memo: "表題と本文の食い違い：案件名は「桟橋の浮き板補修確認」だが、本文は「予備帆布の風通し作業」になっている",
  },
  {
    matchTitle: "鳩の巣の引っ越し手配",
    bodyOverride: "表通りの石段に溜まった砂利を掃き出して水で洗い流してほしい。軒下の巣はそのままでよい。",
    memo: "表題と本文の食い違い：案件名は「鳩の巣の引っ越し手配」だが、本文は「表通り石段の水洗い清掃」になっている",
  },
  {
    matchTitle: "古井戸の滑車点検",
    bodyOverride: "自治会の掲示板へ今月の清掃当番表を鋲で留めて回ってほしい。井戸の点検は不要だ。",
    memo: "表題と本文の食い違い：案件名は「古井戸の滑車点検」だが、本文は「清掃当番表の掲示作業」になっている",
  },
  {
    matchTitle: "街灯支柱の傾き確認",
    bodyOverride: "裏通りの空き地に積まれた古瓦を荷車へ載せて資材置き場へ運んでほしい。街灯は見なくてよい。",
    memo: "表題と本文の食い違い：案件名は「街灯支柱の傾き確認」だが、本文は「古瓦の運搬作業」になっている",
  },
  {
    matchTitle: "時計塔の分銅記録確認",
    bodyOverride: "書記局の古い棚から白紙の台帳を五冊まとめて運んできてほしい。整備記録の確認は別件だ。",
    memo: "表題と本文の食い違い：案件名は「時計塔の分銅記録確認」だが、本文は「白紙台帳の運搬」になっている",
  },
  {
    matchTitle: "蝋燭倉庫の棚卸し",
    bodyOverride: "中庭の植え込みの伸びた枝を剪定して束ねてほしい。倉庫の在庫数えは来週へ回した。",
    memo: "表題と本文の食い違い：案件名は「蝋燭倉庫の棚卸し」だが、本文は「中庭植え込みの剪定作業」になっている",
  },
  {
    matchTitle: "長椅子の木釘補修確認",
    bodyOverride: "回廊の床石を濡れ雑巾で一通り拭き上げてほしい。長椅子の修繕は大工がすでに終えている。",
    memo: "表題と本文の食い違い：案件名は「長椅子の木釘補修確認」だが、本文は「回廊の床拭き清掃」になっている",
  },
  {
    matchTitle: "写本棚の防虫香入れ替え",
    bodyOverride: "書記室の空になったインク瓶を洗って木箱へ並べてほしい。書庫の防虫香はそのままでよい。",
    memo: "表題と本文の食い違い：案件名は「写本棚の防虫香入れ替え」だが、本文は「空きインク瓶の洗浄整理」になっている",
  },
  {
    matchTitle: "鐘楼扉の閂点検",
    bodyOverride: "管理室の棚に積まれた古新聞の束を紐で縛って物置へ移してほしい。扉の確認は不要だ。",
    memo: "表題と本文の食い違い：案件名は「鐘楼扉の閂点検」だが、本文は「古新聞の結束・移動」になっている",
  },
  {
    matchTitle: "道標の苔落とし",
    bodyOverride: "街道沿いの荷馬車待合所にある水桶へ新鮮な水を汲み足してほしい。道標には触れなくてよい。",
    memo: "表題と本文の食い違い：案件名は「道標の苔落とし」だが、本文は「待合所の水桶補充」になっている",
  },
  {
    matchTitle: "風車小屋の羽根点検",
    bodyOverride: "小屋の脇に積んである空き小麦袋を数えて荷台へ戻してほしい。風車の羽根は今朝確認済だ。",
    memo: "表題と本文の食い違い：案件名は「風車小屋の羽根点検」だが、本文は「空き小麦袋の回収」になっている",
  },
  {
    matchTitle: "街道柵の緩み見回り",
    bodyOverride: "関所裏の物置から予備の干し草束を三つ運んで厩舎へ入れてほしい。木柵の見回りは済んでいる。",
    memo: "表題と本文の食い違い：案件名は「街道柵の緩み見回り」だが、本文は「厩舎への干し草運び」になっている",
  },
  {
    matchTitle: "水飲み場の樋清掃",
    bodyOverride: "関所前の案内看板を乾いた布で拭き上げて文字を見やすくしてほしい。水飲み場は別班が担当だ。",
    memo: "表題と本文の食い違い：案件名は「水飲み場の樋清掃」だが、本文は「案内看板の拭き清掃」になっている",
  },
  {
    matchTitle: "干し草納屋の湿気確認",
    bodyOverride: "厩舎の床に敷く新しい藁を荷車から下ろして積み上げてほしい。干し草納屋へは入らなくてよい。",
    memo: "表題と本文の食い違い：案件名は「干し草納屋の湿気確認」だが、本文は「敷き藁の荷下ろし作業」になっている",
  },
  {
    matchTitle: "石橋の排水口清掃",
    bodyOverride: "橋のたもとの馬繋ぎ杭に新しい縄を結び直してほしい。排水口の清掃は先週済ませている。",
    memo: "表題と本文の食い違い：案件名は「石橋の排水口清掃」だが、本文は「馬繋ぎ杭の縄張り替え」になっている",
  },
];

const DYN_MISMATCH_TEMPLATES = [
  (noun) => `${noun}を優先して進めてほしい。現場の控えは後でまとめる。`,
  (noun) => `急ぎで${noun}をお願いしたい。終わったら番頭へ一声掛けてくれ。`,
  (noun) => `本日の用件は${noun}だ。道具は詰所の棚に揃えてある。`,
  (noun) => `現場に着いたらそのまま${noun}に取り掛かってほしい。`,
  (noun) => `予定が変わったため、今日は${noun}だけ済ませて戻ってくれ。`,
  (noun) => `手配をお願いしたいのは${noun}の件だ。受領印を忘れずにもらってきてくれ。`,
  (noun) => `人手が足りず困っている。${noun}を本日中に片付けてもらえないだろうか。`,
  (noun) => `先方からの要望により、${noun}を実施して報告してほしい。`,
  (noun) => `他班からの引き継ぎ案件だ。${noun}を滞りなく進めてくれ。`,
  (noun) => `作業内容は${noun}になる。段取りはいつもの手順で構わない。`,
  (noun) => `現地へ着き次第、${noun}から先に片付けてもらいたい。`,
  (noun) => `先ほど段取りが差し替わった。本日は${noun}を進めてくれ。`,
  (noun) => `今回の手配分は${noun}一式だ。完了後に控えへ印をもらって戻れ。`,
  (noun) => `番頭からの申し送りだ。優先して${noun}を済ませてほしい。`,
  (noun) => `細かい確認は省いてよい、まずは${noun}だけ確実に終わらせてくれ。`,
  (noun) => `本日中に${noun}をやり切ってほしい。必要な道具は現地に置いてある。`,
  (noun) => `急な差し替えで悪いが、こちらの枠は${noun}として動いてくれ。`,
  (noun) => `窓口の控えどおり、現地にて${noun}を実施して報告されたし。`,
  (noun) => `他区画の都合で予定が変わり、今日は${noun}をお願いする運びになった。`,
  (noun) => `頼みたい用向きは${noun}だ。手隙のうちにさっと済ませてきてくれ。`,
];

function applyTitleBodyMismatch(day, dayQuests, opts = {}) {
  const chance = opts.mismatchChance ?? 0.35;
  const maxShadyCap = opts.maxShadyCap ?? 4;
  const curShadyCount = dayQuests.filter((q) => q.isShady).length;
  if (day < 2 || dayQuests.length < 1 || curShadyCount >= maxShadyCap || Math.random() > chance) return dayQuests;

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
      const pairs = TITLE_BODY_MISMATCH_PAIRS.filter((p) => p.matchTitle === bareTitle);
      return { q, idx, bareTitle, pairs };
    })
    .filter(({ q, pairs }) => pairs.length > 0 && isEligible(q));

  if (candidates.length > 0 && Math.random() < 0.78) {
    const { idx: targetIdx, pairs } = pickFrom(candidates);
    const pair = pickFrom(pairs);
    // 通常票と文字数帯を揃えるため、高確率で無害な現地メモを1文添える
    const bodyText = Math.random() < 0.78
      ? appendSentenceClean(pair.bodyOverride, pickFrom(SAFE_FIELD_NOTES))
      : pair.bodyOverride;
    return dayQuests.map((q, idx) => {
      if (idx !== targetIdx) return q;
      const nextAnomalies = { ...(q.anomalies || {}) };
      nextAnomalies.body = { kind: "contradiction", memo: pair.memo };
      return {
        ...q,
        text: bodyText,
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
  const baseText = pickFrom(DYN_MISMATCH_TEMPLATES)(otherAct.noun);
  const text = Math.random() < 0.78
    ? appendSentenceClean(baseText, pickFrom(SAFE_FIELD_NOTES))
    : baseText;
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
        "先方の都合により、同行者は付けず必ず1名単独で伺うこと。",
        "通路が一人幅しかないため、必ず1名のみで済ませるよう指定する。",
        "騒ぎを大きくしたくないので、今回の派遣は必ず1名限定とする。",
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
        "規約上、単独での立ち入りは不可のため必ず2名で組ませること。",
        "作業と見張りを分担する必要があるため、必ず2名体制を条件とする。",
        "重荷の受け渡しがあるため、必ず2名揃って現地へ入ってほしい。",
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
        `前回と同じ担当者との約束がある。必ず「${adv.name}」を入れて派遣されたし。`,
        `依頼主が顔を覚えているため、必ず「${adv.name}」を向かわせることを条件とする。`,
        `引き継ぎの手間を省きたいため、今回は必ず「${adv.name}」を含めて編成してほしい。`,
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
        `現地に専門の者が不在のため、必ず［${role}］役を入れて向かわせること。`,
        `手順の都合上、役割［${role}］の経験者が必須だ。必ず編成へ加えてくれ。`,
        `先方の規定により、［${role}］を担える者を必ず1名以上含めることを条件とする。`,
      ]),
    };
  }
  return null;
}

function applyDispatchRequirement(day, dayQuests, ctxMeta = {}) {
  if (day < 2 || dayQuests.length < 1) return dayQuests;
  const availableAdvs = Array.isArray(ctxMeta.availableAdvs) ? ctxMeta.availableAdvs : [];
  if (availableAdvs.length === 0) return dayQuests;

  // 2日目以降は査定に応じた確率で1日1件まで指定条件付き依頼を混ぜる
  const reqChance = ctxMeta.reqChance ?? 0.55;
  if (Math.random() > reqChance) return dayQuests;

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
  // B・A・Sランク（実ランク含む）には「1名のみ」指定を付けない（E〜Cかつタグ1以下のみ）
  const soloEligible = eligible.filter(({ q }) => {
    const effRank = q.trueBaitRank && rankVal(q.trueBaitRank) > rankVal(q.rank) ? q.trueBaitRank : q.rank;
    return rankVal(effRank) <= 3 && (q.tags?.length || 0) <= 1;
  });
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
  const shadyChance = Math.min(0.95, (rankCfg.shady ?? 0.5) + (tendency.shadyBoost || 0));
  const isFinalDay = (modeId === "main" || modeId === "prequel") && day === 7;
  const baseShadyCap = rankCfg.maxShadyCap ?? 3;
  // 1〜4日目（5日目査問前）は通常業務での全件不審を抑制し、内通者未特定時の理不尽な事故を防ぐ
  const maxShadyCap = modeId === "forgery"
    ? 4
    : isFinalDay
    ? Math.min(3, baseShadyCap)
    : modeId === "main" && day <= 4
    ? Math.min(3, baseShadyCap)
    : baseShadyCap;
  const contradictionPool = tendency.contradictionBias || ["area", "serial", "client", "none_same_area"];
  let contradictionType = pick(contradictionPool);
  if (
    modeId === "main" &&
    contradictionType !== "none_same_area" &&
    (rankCfg.contraCleanBonus || 0) > 0 &&
    Math.random() < rankCfg.contraCleanBonus
  ) {
    contradictionType = "none_same_area";
  }

  // 7日目の最終案件は本編・外伝ともに北坑道・第3縦坑に固定のため、同日の封鎖矛盾と被らないよう北坑道を除外
  const sharedArea = isFinalDay && contradictionType === "area"
    ? pick(AREAS.filter((a) => a.id !== "北坑道"))
    : pick(AREAS);
  const areaClosure = buildAreaClosureScenario(sharedArea);
  const sharedSubsShuffled = [...sharedArea.subs].sort(() => Math.random() - 0.5);
  const usedSerials = new Set();
  const sharedSerial = nextUniqueSerial(sharedArea.code, day, usedSerials);
  const sharedClient = genClientForArea(sharedArea);
  const clientNoBring = buildClientNoBringScenario(sharedClient);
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

  const baseBaitProb = modeId !== "main" ? (day === 2 ? 1 : 0.55) : (tendency.baitChance ?? 0.62);
  const baitProb = Math.min(0.9, baseBaitProb * (modeId === "main" ? (rankCfg.baitScale ?? 1) : 1));
  const slot1WillBeShady = contradictionType !== "none_same_area";
  const slot2IsFinal = isFinalDay;
  const spawnBait = !slot2IsFinal && day >= 2 && (slot1WillBeShady ? 1 : 0) < maxShadyCap && Math.random() < baitProb;
  const slot2NonBaitShady = !slot2IsFinal && !spawnBait && (slot1WillBeShady ? 1 : 0) < maxShadyCap && Math.random() < shadyChance * 0.72;
  const shadyBeforeSlot3 = (slot1WillBeShady ? 1 : 0) + (spawnBait || slot2NonBaitShady ? 1 : 0);

  const clearedRareSet = ctxMeta.clearedRareIds instanceof Set
    ? ctxMeta.clearedRareIds
    : new Set(Array.isArray(ctxMeta.clearedRareIds) ? ctxMeta.clearedRareIds : []);
  const seenRareSet = ctxMeta.seenRareIds instanceof Set
    ? ctxMeta.seenRareIds
    : new Set(Array.isArray(ctxMeta.seenRareIds) ? ctxMeta.seenRareIds : []);

  const condCtx = {
    eye: currentEye,
    maxTrust: ctxMeta.maxTrust || 0,
    day,
    totalClears: ctxMeta.totalClears || 0,
    diffRank: rankCfg?.rank || 1,
    recordsCount: ctxMeta.recordsCount || 0,
    credit: ctxMeta.credit ?? 4,
    maxCredit: ctxMeta.maxCredit ?? 4,
    gold: ctxMeta.gold ?? 95,
    relicsCount: ctxMeta.relicsCount || 0,
    modeId,
  };

  // 特別依頼（レア枠）は通常業務（modeId === "main"）でのみ出現させる（外伝では完全オフ）
  const rareCandidates = modeId === "main"
    ? RARE_DOCS.filter((r) => {
        if (usedRareSet.has(r.id)) return false;
        if (day < 6 && r.rank === "S") return false;
        if (contradictionType === "area" && r.area === sharedArea.id && r.subLoc === areaClosure.sub) return false;
        return r.cond(condCtx);
      })
    : [];

  const isSpecificRare = (r) => Boolean(r.condHint && !/^[1-7]日目〜$/.test(r.condHint));

  const pickUnclearedWeighted = (list) => {
    const weights = list.map((r) => {
      let w = seenRareSet.has(r.id) ? 1.0 : 2.2;
      if (isSpecificRare(r)) w *= 1.75;
      if (r.rank === "S") w *= 1.45;
      if ((r.tags?.length || 0) >= 3) w *= 1.25;
      return w;
    });
    const total = weights.reduce((a, b) => a + b, 0);
    let roll = Math.random() * total;
    for (let i = 0; i < list.length; i += 1) {
      roll -= weights[i];
      if (roll <= 0) return list[i];
    }
    return list[list.length - 1];
  };

  let chosenRare = null;
  if (rareCandidates.length > 0) {
    // 不審枠上限に達している日は、可能な限り通常（clean）レアから抽選して査定別の不審数を守る
    const cleanRares = shadyBeforeSlot3 >= maxShadyCap ? rareCandidates.filter((r) => !r.shady) : [];
    const rarePool = cleanRares.length > 0 ? cleanRares : rareCandidates;
    const unclearedCands = rarePool.filter((r) => !clearedRareSet.has(r.id));
    const clearedCands = rarePool.filter((r) => clearedRareSet.has(r.id));
    // 未達成枠が残っているうちは出現率をわずかに上げ（65%）、全達成後は通常（50%）
    const spawnProb = unclearedCands.length > 0 ? 0.72 : 0.55;
    if (Math.random() < spawnProb) {
      if (unclearedCands.length === 0) {
        chosenRare = pick(clearedCands);
      } else if (clearedCands.length === 0) {
        chosenRare = pickUnclearedWeighted(unclearedCands);
      } else {
        // 残り1〜2個になっても沼らないよう、最低65%〜最大88%の確率で未達成プールから抽選
        const unclearedRatio = unclearedCands.length / rarePool.length;
        const pickUnclearedProb = Math.max(unclearedRatio, Math.min(0.88, 0.65 + unclearedRatio * 0.25));
        chosenRare = Math.random() < pickUnclearedProb
          ? pickUnclearedWeighted(unclearedCands)
          : pick(clearedCands);
      }
    }
  }

  const pickActionForArea = (areaId) => {
    const matched = QUEST_ACTIONS.filter((a) => (!a.areas || a.areas.includes(areaId)) && !usedTitles.has(a.title));
    const fallback = QUEST_ACTIONS.filter((a) => !a.areas || a.areas.includes(areaId));
    const chosen = pick(matched.length ? matched : fallback);
    usedTitles.add(chosen.title);
    return chosen;
  };

  // 日別の4枠ランク配分を事前設計（後半はしっかり歯ごたえを出つつ、4件全B+の詰みだけは回避）
  const rankLv = rankCfg.rank || 1;
  const highAssessment = rankLv >= 4;
  const midPlusAssessment = rankLv >= 3;
  const allowRandomS = day >= 6;
  const isHeavyRank = (r) => r === "B" || r === "A" || r === "S";
  const isLightRank = (r) => r === "E" || r === "D" || r === "C";
  const slotRanks = [null, null, null, null];

  // 1. 目玉枠（slot 2）：最終案件 / 陽動 / 通常高難度
  if (modeId === "prequel" && day === 7) {
    slotRanks[2] = "A";
  } else if (modeId === "main" && day === 7) {
    slotRanks[2] = rankLv >= 3 ? "S" : "A";
  } else if (spawnBait) {
    slotRanks[2] = day <= 2
      ? pick(["C", "B"])
      : allowRandomS
      ? pick(["B", "A", "S"])
      : pick(["B", "A"]);
  } else if (day <= 2) {
    slotRanks[2] = "C";
  } else if (day <= 4) {
    slotRanks[2] = "B";
  } else if (day === 5) {
    slotRanks[2] = Math.random() < (highAssessment ? 0.75 : midPlusAssessment ? 0.55 : 0.45) ? "A" : "B";
  } else {
    slotRanks[2] = Math.random() < (highAssessment ? 0.5 : 0.35) ? "S" : "A";
  }

  // 2. レア枠（slot 3）が確定している場合はそのランクを尊重
  if (chosenRare) {
    slotRanks[3] = chosenRare.rank;
  }

  // 3. 残りの通常枠（slot 0, 1, および非レア時の slot 3）をバランス配分
  const openSlots = [0, 1, 3].filter((s) => slotRanks[s] === null);
  const heavyAlready = [slotRanks[2], slotRanks[3]].filter(isHeavyRank).length;
  const hasLightRare = isLightRank(slotRanks[3]);

  if (day <= 2) {
    openSlots.forEach((s) => {
      slotRanks[s] = pick(["E", "D"]);
    });
  } else if (day <= 4) {
    // 3〜4日目：3日目はD〜C中心、4日目はC主体＋査定に応じてBをもう1枠追加可
    const shuffledOpen = [...openSlots].sort(() => Math.random() - 0.5);
    shuffledOpen.forEach((s, idx) => {
      if (idx === 0 && day === 4 && heavyAlready < 2 && Math.random() < (highAssessment ? 0.55 : midPlusAssessment ? 0.35 : 0.2)) {
        slotRanks[s] = "B";
      } else {
        slotRanks[s] = day === 4 && Math.random() < 0.7 ? "C" : pick(["D", "C"]);
      }
    });
  } else if (day === 5) {
    // 5日目：査定I〜IIIはB以上最大2件・C最低2件、査定IV〜VはB以上最大3件・C最低1件
    const shuffledOpen = [...openSlots].sort(() => Math.random() - 0.5);
    const maxHeavy = highAssessment ? 3 : 2;
    const minLight = 4 - maxHeavy;
    const needLight = Math.max(0, minLight - (hasLightRare ? 1 : 0));
    const maxExtraHeavy = Math.min(Math.max(0, maxHeavy - heavyAlready), Math.max(0, shuffledOpen.length - needLight));
    let addedHeavy = 0;

    shuffledOpen.forEach((s) => {
      if (addedHeavy < maxExtraHeavy && Math.random() < (addedHeavy === 0 ? 0.85 : 0.55)) {
        slotRanks[s] = highAssessment && Math.random() < 0.2 ? "A" : "B";
        addedHeavy += 1;
      } else {
        slotRanks[s] = rankLv <= 2 && Math.random() < 0.2 ? "D" : "C";
      }
    });
  } else {
    // 6〜7日目：通常枠からDを撤去し、Cを最低1枠（査定Iは2枠）保証しつつB/A/Sを最大3件まで並べる
    const shuffledOpen = [...openSlots].sort(() => Math.random() - 0.5);
    const maxHeavy = rankLv >= 2 ? 3 : 2;
    const minLight = rankLv >= 2 ? 1 : 2;
    const needLight = Math.max(0, minLight - (hasLightRare ? 1 : 0));
    const maxExtraHeavy = Math.min(Math.max(0, maxHeavy - heavyAlready), Math.max(0, shuffledOpen.length - needLight));
    let addedHeavy = 0;

    shuffledOpen.forEach((s) => {
      if (addedHeavy < maxExtraHeavy) {
        const wantHeavyProb = (heavyAlready + addedHeavy < 2)
          ? 0.9
          : (highAssessment ? 0.75 : midPlusAssessment ? 0.55 : 0.35);
        if (Math.random() < wantHeavyProb) {
          slotRanks[s] = Math.random() < (highAssessment ? 0.3 : midPlusAssessment ? 0.18 : 0.1) ? "A" : "B";
          addedHeavy += 1;
          return;
        }
      }
      slotRanks[s] = "C";
    });
  }

  const rawQuests = [0, 1, 2, 3].map((slot) => {
    const isMainFinal = modeId === "main" && day === 7 && slot === 2;
    const isPrequelFinal = modeId === "prequel" && day === 7 && slot === 2;
    const isFinal = isMainFinal || isPrequelFinal;
    const isBaitSlot = spawnBait && slot === 2 && !isFinal;
    const useRare = Boolean(chosenRare && slot === 3 && !isFinal);

    const areaObj = isFinal
      ? AREAS.find((a) => a.id === "北坑道") || AREAS[0]
      : useRare
      ? AREAS.find((a) => a.id === chosenRare.area) || pick(AREAS)
      : slot === 0 || slot === 1 || (slot === 3 && Math.random() < 0.35)
      ? sharedArea
      : pick(AREAS);

    const subLoc = isFinal
      ? "第3縦坑"
      : useRare
      ? chosenRare.subLoc
      : slot === 1 && contradictionType === "area"
      ? areaClosure.sub
      : contradictionType === "none_same_area" && areaObj.id === sharedArea.id
      ? slot === 0 ? sharedSubsShuffled[0] : slot === 1 ? sharedSubsShuffled[1] : sharedSubsShuffled[2] || pick(sharedSubsShuffled)
      : contradictionType === "area" && areaObj.id === sharedArea.id
      ? pick(areaObj.subs.filter((s) => s !== areaClosure.sub))
      : pick(areaObj.subs);

    const rank = slotRanks[slot];

    const allTagKeys = Object.keys(DANGER_TAGS);
    let tags = [];
    if (isPrequelFinal) tags = ["dark", "poison"];
    else if (isMainFinal) tags = ["dark", "curse"];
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
    let reward = isPrequelFinal ? 155 : isMainFinal ? (rank === "S" ? 200 : 160) : useRare ? chosenRare.reward : randStep5(lo, hi);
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
    let bodyLocked = useRare || isFinal;

    let client = isPrequelFinal
      ? "採掘組合・現場監督"
      : isMainFinal
      ? "坑道保全部・封鎖線監督"
      : genClientForArea(areaObj);
    if (!isFinal && (slot === 0 || slot >= 2) && contradictionType === "client" && client === sharedClient) {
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
    const title = isPrequelFinal
      ? "北坑道：第3縦坑・封鎖直前の名簿回収"
      : isMainFinal
      ? "北坑道：第3縦坑・封鎖線突破査察"
      : useRare
      ? `${areaObj.id}：${chosenRare.title}`
      : `${areaObj.id}：${chosenAction.title}`;
    const FINAL_CLIMAX_TEXT =
      "二年前の落盤事故以来、厳重に閉ざされてきた第3縦坑の封鎖線を、今夜ついに公式査察で開ける。書類に不備はない正真正銘の最終案件だが、奥には二年前の真実と危険がそのまま眠っている。最奥は松明の火がすぐ落ちる漆黒の闇で、誰もいないはずの坑夫歌と骨まで凍える冷気が満ちている。覚悟ある精鋭を送り、封鎖線の向こう側を見届けろ。";
    const PREQUEL_FINAL_TEXT =
      "先月の落盤事故の現場となった第3縦坑が、上層部の通達で今夜ついに完全封鎖される。通達に不備はないが、公式の犠牲者名簿から削られた坑夫たちの認識札と出役控えが、奥の詰所に残されたままだという密報が届いた。坑内は松明の火がすぐ落ちる漆黒の闇で、割れ目から銀貨が黒ずむ毒ガスが滲んでいる。蓋をされる前に名簿の原本を持ち帰れ。";
    const clueList = useRare || isFinal ? [] : tags.map((t) => buildHazardClueText(t, tier, Math.random, { compact: tags.length >= 2 })).filter(Boolean);
    const flavorText = Math.random() < 0.42 ? pickFrom(FLAVOR_LINES) : null;
    const extraAtmo = Math.random() < 0.12 ? pickFrom(ATMOSPHERE_LINES) : null;
    let bodyText = isPrequelFinal
      ? PREQUEL_FINAL_TEXT
      : isMainFinal
      ? FINAL_CLIMAX_TEXT
      : useRare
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
    if (isFinal) {
      revealedTags = [...tags];
    } else if (useRare && chosenRare.tier === "high_risk" && tags.length >= 3) {
      revealedTags = [tags[0], tags[1]];
    } else if (useRare && chosenRare.tier === "high_risk" && tags.length >= 2) {
      revealedTags = [tags[0]];
    } else if (slot === 2 && !isBaitSlot && tags.length === 2 && Math.random() < 0.25) {
      revealedTags = [tags[0], tags[1]];
    } else if (tags.length >= 1 && Math.random() < 0.35) {
      revealedTags = [tags[0]];
    }

    if (slot === 0) {
      if (contradictionType === "area") {
        bodyText = appendSentenceClean(bodyText, areaClosure.notice);
        bodyLocked = true;
        officialNoticeType = "area";
        officialNoticeRef = areaClosure.sub;
      } else if (contradictionType === "serial") {
        headerStamp = `第7窓口・控-${sharedSerial}`;
        serialDupRole = "real";
        serialDupCode = sharedSerial;
      } else if (contradictionType === "client") {
        bodyText = appendSentenceClean(bodyText, clientNoBring.notice);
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
        areaDisplay = `${areaObj.id}・${areaClosure.sub}`;
        anomalies.date_area = { kind: "contradiction", memo: areaClosure.memo };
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
          memo: clientNoBring.memo,
        };
      }
      if (tags.length > 0 && revealedTags.length < tags.length) {
        anomalies.body = { kind: "hazard", tags: [...tags], memo: `本文の記述から【${tags.map((t) => DANGER_TAGS[t].label).join("・")}】を察知した` };
      }
      if (contradictionType === "serial" || Math.random() < 0.65) {
        const extraCands = ["seal", "client", "header_stamp", "reward", "date_area"].filter(
          (z) => !anomalies[z] && !(contradictionType === "client" && z === "client") && !(rank === "S" && z === "reward")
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
      const secondTell = pick(rank === "S" ? ["seal", "header_stamp", "client", "date_area"] : ["seal", "header_stamp", "reward", "client", "date_area"]);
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
        isShady = false;
        sealVariant = "normal";
      } else if (slot2NonBaitShady) {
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
        const makeSuspect = shadyBeforeSlot3 < maxShadyCap && (modeId === "forgery" || Math.random() < shadyChance * 0.8);
        if (makeSuspect) {
          isShady = true;
          const z = pick(rank === "S" ? ["seal", "header_stamp", "client", "date_area"] : ["reward", "seal", "header_stamp", "client", "date_area"]);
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
        ? Math.min(rank === "S" ? 280 : 220, Math.max(reward + 25, randStep5(lo + 25, hi + 40)))
        : Math.max(15, randStep5(15, Math.min(40, Math.max(20, Math.floor(reward * 0.5)))))
      : reward;

    const shadyEntry = Object.values(anomalies).find(
      (a) => a.kind === "shady" || a.kind === "contradiction" || a.kind === "bait"
    );

    return {
      id: isPrequelFinal ? "prequel_d7_final" : isMainFinal ? "main_d7_final" : `q_${day}_${slot}_${Math.random().toString(36).slice(2, 6)}`,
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
      shadyRevealed: false, inspected: isFinal, inspectedStamp: isFinal ? "hazard" : null, anomalies, foundZones: [],
      dispatchReq: null, reqRevealed: false,
      missCount: 0, missedZones: [], assignedIds: [], supplies: [], preppedTag: null, declined: false, reported: false,
    };
  });

  const shuffled = rawQuests.sort(() => Math.random() - 0.5);
  const withMismatch = applyTitleBodyMismatch(day, shuffled, {
    mismatchChance: modeId === "main" ? (rankCfg.mismatchChance ?? 0.35) : 0.38,
    maxShadyCap,
  });
  return applyDispatchRequirement(day, withMismatch, { ...ctxMeta, reqChance: modeId === "main" ? (rankCfg.reqChance ?? 0.55) : 0.55 });
}

const NUANCE_POOLS = {
  neutral: [
    "……さっきの便と比べると、印の乾き方が少し違う気がするわね。",
    "文面は整ってるけど、こういう穏やかな票ほど見落としが出やすいのよ。",
    "昼と夜で人の出入りが変わる区画ね。今日の段取り次第で表情が変わるわ。",
    "表題と本文、ちゃんと最後まで読み比べてから印を押しなさいよ。",
    "他の控えと並べてみると、案外つまらない食い違いが浮き上がるものよ。",
    "紙の手触りは悪くないけど、書式の細かい癖までは信用しすぎないでね。",
    "一見ふつうの票ほど、名義や日付を流し読みしやすいのよ。",
    "控番号の並びやハイフンの位置まで、たまに雑な偽造が紛れるから油断しないで。",
    "追伸や末尾の一文にだけ本音がポロッと出てる票もあるわよ。",
    "依頼人の肩書きと本文の口ぶり、ちゃんと同一人物に見えるか確かめてね。",
  ],
  reward: [
    "高めの報酬が並んでるけど、裏が取れてない案件は後で跳ねることがあるわ。",
    "数字の丸め方が少し気にかかるわね。ただの端数処理かもしれないけれど。",
    "基準額と見比べて高すぎたり安すぎたりしないか、一応頭に入れておきなさい。",
    "報酬が良いときほど、雇い代や賠償で足元を掬われやすいのよね。",
    "やけに景気のいい文面は、主力を釣り出す罠か別口手当かのどっちかね。",
    "安すぎる提示額も要注意よ。中抜きか、裏に別の勘定が隠れてることがあるわ。",
    "儲け話に見えても、支給品や雇い代を差し引いた手取りで計算しなさい。",
  ],
  area: [
    "この辺りの区画は、封鎖や再編の噂が混ざって書類が荒れやすいのよね。",
    "現場の空気と台帳の言葉が噛み合うかどうかは、送り出してみないと分からないわ。",
    "同じ区画の票が並んでる日は、別の控えの通達まで見落とさないでね。",
    "承認印の紋章と控番号の頭文字、ちゃんと噛み合ってるか見ておいて。",
    "その区画に土地勘のある子を当てると、雇い代も浮くし疲労も気にならないわよ。",
    "組合の休業連絡が別の票に載ってないか、一通りタブを見比べておきなさい。",
    "管轄違いの承認印はパッと見で馴染んじゃうから、紋章の形まで確認するのよ。",
  ],
  hazard: [
    "行間が少し重たいわ。罠かもしれないし、ただの書き手癖かもしれない。",
    "備えを厚くするか、APを温存するか……あんたの腹ひとつね。",
    "申し送りの一文は、ただの世間話か現場の警告か、ちゃんと中身で読み分けなさい。",
    "短く書かれた票でも、さらっと危ないことが紛れてる場合があるわよ。",
    "現地メモのセリフ回しに、毒や暗闇のサインが紛れ込んでないかよく読んでね。",
    "対策できない危険が見えたら、事前手配か先遣の案内状で先に芽を摘む手もあるわ。",
    "人数や役割の指定条件が末尾に混ざってないかも、忘れずに目を通しなさいよ。",
    "見落としが怖いときは、無理に直感で押さず【調べる◆】で裏を取るのも堅実よ。",
  ],
};

export function buildChloeNuance(quest, context = {}) {
  if (!quest) return "書類を見比べなさい。";
  if (quest.isFinal) {
    if (quest.declined) {
      return "……そう、第3縦坑の査察は見送るのね。無理に命を散らすよりは賢明かもしれない……でも、これで二年前の真実には手が届かなくなるわよ。";
    }
    if (quest.rank === "S") {
      return "……ついに来たわね。二年前のあの日から閉ざされたままだった第3縦坑――書類に偽造はない、正真正銘の公式査察で、しかも規格外の『S』よ。奥の暗闇と呪いも確認済みだわ。暗視と浄化、特注装備まで総動員して、封鎖線の向こう側を暴いてきなさい！";
    }
    return "……来たわね。二年前のあの日から、ずっと閉ざされたままだった第3縦坑の査察票よ。書類に不備はない、奥の暗闇と呪いも確認済みだわ。暗視と浄化、備えを惜しまず送り出して――封鎖線の向こう側を暴いてきなさい！";
  }
  if (quest.reported) return "査察局へ回す控えよ。証拠は手元に残らないけど、監視の目は少し緩むわ。";
  if (quest.declined) return "却下済みの控えよ。余計なAPは使わなくていいわ。";
  if (quest.isRare && quest.rareWarning) return quest.rareWarning;

  const { day = 1, allQuests = [] } = context;

  if (quest.rank === "S") {
    return "……規格外の『S』よ。基準表にも載らない特例案件だから、主力と備えを惜しむなら迷わず見送りなさい。";
  }
  if (quest.isRare && quest.rareTier === "intrigue") {
    return "……なんだか妙な匂いのする特別票ね。書類の隅まで見比べてから腹を決めなさい。";
  }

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
