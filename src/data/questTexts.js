// src/data/questTexts.js
// 1000回遊んでも被りにくい合成テキスト＆「矛盾として成立する」状況ペア専用モジュール


export const QUEST_STYLES = [
  {
    id: "official",
    mode: "noun",
    lead: (sub, noun) => `一、標記の件。${sub}での${noun}を至急手配ありたし。`,
    cluePrefix: "二、特記：",
    flavorPrefix: "備考：",
  },
  {
    id: "gritty",
    mode: "verb",
    lead: (sub, verb) => `頼む、${sub}で${verb}くれ。こっちは猫の手も借りたいくらい人手が足りねえんだ。`,
    cluePrefix: "",
    flavorPrefix: "",
  },
  {
    id: "bounty",
    mode: "verb",
    lead: (sub, verb) => `値切りはしない。その代わり、${sub}で${verb}もらいたい。`,
    cluePrefix: "",
    flavorPrefix: "なお、",
  },
  {
    id: "terse",
    mode: "noun",
    lead: (sub, noun) => `${sub}での${noun}を頼む。急ぎだ。`,
    cluePrefix: "",
    flavorPrefix: "",
  },
  {
    id: "polite",
    mode: "verb",
    lead: (sub, verb) => `どうかお力をお貸しください。${sub}で${verb}いただきたいのです。`,
    cluePrefix: "",
    flavorPrefix: "",
  },
  {
    id: "relay",
    mode: "noun",
    lead: (sub, noun) => `前担当が不在につき第7窓口へ回送。${sub}での${noun}をお願いしたい。`,
    cluePrefix: "申し送り：",
    flavorPrefix: "",
  },
  {
    id: "familiar",
    mode: "verb",
    lead: (sub, verb) => `いつも世話になってるな。今日は${sub}で${verb}くれる人を探してるんだ。`,
    cluePrefix: "",
    flavorPrefix: "",
  },
  {
    id: "ledger",
    mode: "noun",
    lead: (sub, noun) => `【作業内容】${sub}での${noun}。`,
    cluePrefix: "【現地情報】",
    flavorPrefix: "【補足】",
  },
  {
    id: "urgent_slip",
    mode: "noun",
    lead: (sub, noun) => `至急便。${sub}の件、${noun}を本日中に済ませてほしい。`,
    cluePrefix: "注意：",
    flavorPrefix: "",
  },
  {
    id: "rookie_memo",
    mode: "verb",
    lead: (sub, verb) => `すみません、先輩に言われて書いてます。${sub}で${verb}もらえませんか。`,
    cluePrefix: "聞いた話では、",
    flavorPrefix: "あと、",
  },
  {
    id: "tavern_note",
    mode: "verb",
    lead: (sub, verb) => `酒場で噂になっていた件だ。${sub}で${verb}くれる手を求めている。`,
    cluePrefix: "",
    flavorPrefix: "ちなみに、",
  },
  {
    id: "shift_change",
    mode: "noun",
    lead: (sub, noun) => `交代制の穴埋め依頼。${sub}での${noun}を引き継いでほしい。`,
    cluePrefix: "引き継ぎ事項：",
    flavorPrefix: "補足：",
  },
  {
    id: "concise_order",
    mode: "noun",
    lead: (sub, noun) => `依頼：${sub}／${noun}。完了後は控えに受領印をもらうこと。`,
    cluePrefix: "現況：",
    flavorPrefix: "",
  },
  {
    id: "apologetic",
    mode: "verb",
    lead: (sub, verb) => `度々で恐縮ですが、${sub}で${verb}いただくことは可能でしょうか。`,
    cluePrefix: "一点お伝えします。",
    flavorPrefix: "",
  },
  {
    id: "field_report",
    mode: "noun",
    lead: (sub, noun) => `現場より直接連絡あり。${sub}にて${noun}を要する。`,
    cluePrefix: "報告：",
    flavorPrefix: "追伸：",
  },
  {
    id: "quiet_ask",
    mode: "verb",
    lead: (sub, verb) => `あまり騒ぎにはしたくない。静かに${sub}で${verb}もらえると助かる。`,
    cluePrefix: "",
    flavorPrefix: "それと、",
  },
];

export const HAZARD_CLUE_BANK = {
  poison: {
    leads: [
      "先に入った人足が",
      "下見に向かった者が",
      "奥を覗いた見習いが",
      "作業を切り上げた職人が",
      "巡回員が",
      "荷を運び込んだ係が",
      "鍵を開けただけの当番が",
      "様子を見に下りた男が",
      "昨日入った測量手が",
      "交代で出たばかりの者が",
      "入口で待機していた使いが",
      "通気口を調べた技師が",
    ],
    symptoms: [
      "喉を押さえて戻ったきり声が出ないらしい。",
      "急に咳き込み、半日ほど寝込んでしまった。",
      "持ち込んだ銀貨が黒く変色していたという。",
      "目がしみる甘い臭いが抜けないと零していた。",
      "濡れ布を口に巻かないと長居できないそうだ。",
      "唇の端が痺れると言って早退してしまった。",
      "鼻血が止まらなくなり、医務室へ運ばれた。",
      "持っていた革袋の金具が錆び付いていた。",
      "吐き気が酷く、階段の途中で座り込んだという。",
      "水で洗っても手の赤みが引かないそうだ。",
      "息を吸うたびに胸が焼けるように痛むらしい。",
      "油膜のような霧が床に這っていたと証言している。",
    ],
    asides: [
      "帰還後のうがい薬はこちらで用意する。",
      "カナリアの籠を借りていくよう言伝てがある。",
      "風下に立たないよう申し送りがある。",
      "濡らした手拭いを多めに持参されたし。",
      "解毒の煎じ薬は詰所で受け取れる。",
      "異臭を感じたらすぐ外へ退避してほしい。",
      "息を詰めて通れる距離ではない。",
      "",
      "",
    ],
  },
  dark: {
    leads: [
      "奥の区画は",
      "例の現場は",
      "入口から十歩も入ると",
      "霧が溜まる一帯は",
      "天井の低い通路は",
      "階段を下りた先は",
      "窓のない倉庫内は",
      "壁の向こうの回廊は",
      "夕刻以降の現場は",
      "水路沿いの暗渠は",
      "仕切りの奥の部屋は",
      "屋根が落ちかけた区画は",
    ],
    symptoms: [
      "持ち込んだ松明がすぐ落ちてしまうらしい。",
      "油壺をいつもの倍は食うとのことだ。",
      "先遣が方角を見失い、壁伝いに戻った。",
      "提灯の火が心細く、足元が覚束ないそうだ。",
      "案内綱を手放すなと前の係から言伝てがある。",
      "自分の手のひらすら見えないほど深い闇だという。",
      "影が幾重にも重なり、距離感が狂うらしい。",
      "灯りを掲げても三歩先で光が途切れるそうだ。",
      "蝋燭の火が青く揺れてすぐ消えてしまう。",
      "曲がり角が多く、目印がないと戻れない。",
      "床の段差が見えず、二人が足を挫いた。",
      "明かり取りの格子が完全に塞がっている。",
    ],
    asides: [
      "予備の火打ち石を忘れるなと添え書きがある。",
      "目の利く者を回してくれると助かる。",
      "荷札の字すら読みにくいらしい。",
      "白墨で印を付けながら進むよう言われている。",
      "仲間と声を掛け合いながら進むのが安心だ。",
      "角灯のガラスを拭いてから持参されたし。",
      "足元の水たまりに注意が必要だ。",
      "",
      "",
    ],
  },
  curse: {
    leads: [
      "戻ってきた作業員が",
      "現場を片付けた者が",
      "調査役が",
      "立ち会った書記が",
      "棚に触れた者が",
      "掃除を頼まれた下働きが",
      "封印を見に行った係が",
      "鐘のそばで待った者が",
      "帳簿を数えただけの男が",
      "扉に手をかけた見習いが",
      "古い箱を運んだ人足が",
      "夜番に立った警備が",
    ],
    symptoms: [
      "同じうわ言を繰り返し、鏡を怖がっている。",
      "懐中時計だけ逆回りに進み始めたらしい。",
      "誰もいない奥から名を呼ばれたと言い張る。",
      "箱の中身を数えるなと青ざめて書き残した。",
      "古い札が剥がれてから鈴の音が止まらないという。",
      "影の向きが灯りと合っていないと震えていた。",
      "濡れてもいないのに足跡が二重に残るらしい。",
      "同じ部屋を三度続けて歩かされたと証言している。",
      "耳鳴りのように古い祈りの声が響くそうだ。",
      "触れた指先から氷のように冷えてしまった。",
      "置いたはずの鍵が毎回反対側に動いている。",
      "蝋燭の炎が一斉に真横へ倒れたという。",
    ],
    asides: [
      "作業前に塩を三つまみ置いてから触れろとのこと。",
      "鏡を背にして動けと奇妙な注意書きがある。",
      "名を呼ばれても返事をするなと申し送りがある。",
      "古い護符は絶対に剥がさないでほしい。",
      "祈り手の同行を勧めると書記官が添えている。",
      "振り返らずに退室するのが昔からの習わしだ。",
      "音を立てずに済ませろとの注意がある。",
      "",
      "",
    ],
  },
  strong: {
    leads: [
      "前回の見回りは",
      "先発の護衛班は",
      "腕利きが",
      "荷役が",
      "巡察隊が",
      "交代要員が",
      "門番の詰め所から出た組は",
      "臨時に雇った傭兵が",
      "資材を運んだ馬車が",
      "夜間警備の二人が",
      "様子見に入った斥候が",
      "鉄扉を確認した鍛冶が",
    ],
    symptoms: [
      "道具だけ残して命からがら退却してきた。",
      "石柱に背丈より高い爪痕が残っていた。",
      "荷馬車の車輪を砕かれて逃げ帰ったらしい。",
      "剣の刃を途中で折られて戻ったと報告がある。",
      "奥から響く重い足音に気圧されて引き返した。",
      "厚い樫の扉が内側からへし折られていた。",
      "鉄の柵が紙のように曲げられていたという。",
      "盾ごと吹き飛ばされて腕を痛めたそうだ。",
      "鳴き声だけで馬が暴れ出し、近づけなかった。",
      "石畳が叩き割られた跡が点々と続いている。",
      "一撃で荷台が真っ二つにされたと騒ぎになっている。",
      "通常の捕獲網では引きちぎられてしまった。",
    ],
    asides: [
      "予備の担架だけ先に確認しておいてくれ。",
      "鉄盾の貸出枠を調べておいてくれ。",
      "逃げ道を一本空けておけと申し送りがある。",
      "一人では荷が重い相手らしい。",
      "前衛を張れる腕利きがいたほうが安心だ。",
      "退却の合図は笛三回で統一してくれ。",
      "荷の回収より身の安全を優先して構わない。",
      "",
      "",
    ],
  },
};

export const FLAVOR_LINES = [
  "昨夜の雨で道がぬかるんでいるので、靴だけ気をつけてほしい。",
  "鍵は少し固いが、右へ二度回せば開く。",
  "昼過ぎは市場が混み合うので、裏通りから回ると早い。",
  "お礼代わりに、焼きたての黒パンをひと斤持たせるつもりだ。",
  "入口の三毛猫は機嫌がいいと道案内をするらしい。",
  "休憩は石段になる点だけ容赦してほしい。",
  "前回の担当が忘れた革手袋があれば、ついでに持ち帰ってくれ。",
  "風が強い日は控えの紙が飛びやすいので注意されたし。",
  "終わったら表通りの茶屋で一杯、こちらのツケにして構わない。",
  "帰り道だけ少し上り坂になる。",
  "門限の鐘が鳴る前に戻れれば助かる。",
  "隣の鍛冶屋がうるさい時間帯なので声は大きめに。",
  "水筒は井戸で汲み直していける。",
  "石畳が苔で滑るところが二箇所ある。",
  "受付印の朱肉が乾きにくい紙質なので汚さないよう頼む。",
  "昼の鐘のあと、荷車が三台ほど通る予定だ。",
  "見習いの字が少し読みにくいかもしれない。",
  "入口の戸車は油を差したばかりで静かに開く。",
  "裏口の番犬はパンの耳をやればすぐ懐く。",
  "荷物の紐は解かずにそのまま運んでほしい。",
  "近くに薬草を干す軒先があるので踏まないよう注意。",
  "夕方になると急に冷え込むので上着があると良い。",
  "控えは二つ折りにせず平たいまま持ち帰ってくれ。",
  "道中の案内板が一つ傾いているので見落とさないように。",
  "詰所の湯呑みは勝手に使って構わない。",
  "今日は定期市で通りが賑わっている。",
  "橋のたもとで検問があるかもしれないが控えを見せれば通れる。",
  "終わったら表札を「済」に裏返しておいてほしい。",
  "ペン先の予備は机の右引き出しに入っている。",
  "帰りにパン屋の角を曲がると近道だ。",
];

export const ATMOSPHERE_LINES = [
  "朝から小雨が続いており紙端が湿っている。",
  "港の霧が市街まで流れ込んでいる。",
  "祭りの準備で通りが賑わっている。",
  "査察局の巡回強化で窓口がピリピリしている。",
  "風が強く、封蝋皿が冷めやすい。",
  "朝から澄み渡る青空が広がっている。",
  "曇り空で昼でも少し薄暗い。",
  "石畳が朝露でしっとり濡れている。",
  "遠くで教会区の鐘が鳴り響いている。",
  "定期市の荷車がひっきりなしに通り過ぎる。",
  "昨夜からの風がようやく収まりつつある。",
  "午後は雲が厚くなりそうな気配だ。",
];

// ※ 案件名×本文の食い違いペア（TITLE_BODY_MISMATCH_PAIRS）は
//   単一ソース管理のため src/data/quests.js 側へ統合済み。

export function pickFrom(arr, rng = Math.random) {
  return arr[Math.floor(rng() * arr.length)];
}

export function buildHazardClueText(tagKey, tier = "med", rng = Math.random) {
  const pool = HAZARD_CLUE_BANK[tagKey];
  if (!pool) return null;
  const asides = tier === "easy" ? pool.asides.filter(Boolean) : pool.asides;
  const aside = pickFrom(asides, rng);
  if (tier === "weird" && rng() < 0.3) {
    const pure = pool.asides.filter(Boolean);
    return pure.length ? pickFrom(pure, rng) : null;
  }
  const base = `${pickFrom(pool.leads, rng)}${pickFrom(pool.symptoms, rng)}`;
  return aside ? `${base}${aside}` : base;
}

export function composeQuestBodyText({
  styleIdx = 0,
  subLoc,
  actionObj,
  clue,
  clues,
  flavor,
  atmosphere,
  extraLine,
  rng = Math.random,
}) {
  const style = QUEST_STYLES[styleIdx % QUEST_STYLES.length];
  const lead = style.mode === "verb"
    ? style.lead(subLoc, actionObj.verb)
    : style.lead(subLoc, actionObj.noun);

  const parts = [lead];
  const clueList = Array.isArray(clues)
    ? clues.filter(Boolean)
    : clue
    ? [clue]
    : [];
  clueList.forEach((c, idx) => {
    parts.push(idx === 0 && style.cluePrefix ? `${style.cluePrefix}${c}` : c);
  });
  if (atmosphere && rng() < 0.45) parts.push(atmosphere);
  if (flavor && (style.id === "terse" ? rng() < 0.35 : rng() < 0.78)) {
    parts.push(style.flavorPrefix ? `${style.flavorPrefix}${flavor}` : flavor);
  }
  if (extraLine) parts.push(extraLine);

  // 二重句点や不自然な空白を軽く正規化
  return parts.join(" ").replace(/。。+/g, "。").replace(/\s+/g, " ").trim();
}
