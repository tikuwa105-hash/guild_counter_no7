import { AREAS, DANGER_TAGS, pick, randInt, rankVal } from "./quests";

export const HIDDEN_TRAITS = {
  hidden_ace: { label: "隠れ実力者", kind: "good", desc: "実力は表示ランクより2段階高い" },
  local_sense: { label: "現場勘", kind: "good", desc: "出身区画の現場では戦力+1" },
  connected: { label: "顔利き", kind: "good", desc: "二人組で出ると全員の雇い代が4G引き" },
  guardian: { label: "守り手", kind: "good", desc: "失敗時の負傷と信用割れを1度だけ防ぐ（内通工作は不可）" },
  caring: { label: "仲間思い", kind: "good", desc: "二人組で出ると連携+1＆連れの疲労を防ぐ" },
  thrifty: { label: "倹約家", kind: "good", desc: "雇い代が常に半額になる" },
  pro_finisher: { label: "仕事人", kind: "good", desc: "大成功時に報奨金+20Gが上乗せされる" },
  late_bloom: { label: "大器晩成", kind: "good", desc: "信頼2で戦力+1、信頼3で戦力+2に化ける" },
  iron_lungs: { label: "タフ", kind: "good", desc: "大成功なら疲労せず、成功でも疲れにくい" },
  lone_wolf: { label: "一匹狼", kind: "quirk", desc: "単独なら戦力+1、二人組だと息が合わず-1" },
  perfectionist: { label: "神経質", kind: "quirk", desc: "検分済みの依頼なら戦力+1、未検分だと-1" },
  fraud: { label: "ランク詐称", kind: "bad", desc: "実力は表示ランクより2段階低い" },
  old_wound: { label: "古傷・持病", kind: "bad", desc: "強敵または危険2つ以上の現場で戦力-2" },
  sticky: { label: "手癖が悪い", kind: "bad", desc: "成功しても報酬から15G抜き取られる" },
  collusion: { label: "商会の内通", kind: "bad", desc: "不審案件へ送ると内通工作で強制大失敗（負傷・信用-1・目+1／茶菓子や守り手無効）。通常案件では発動しない" },
};

// 名前と口調（ペルソナ）を一致させる名前プール
// - m_bold   : 男性・豪快（俺／〜ぜ・〜ぞ）
// - m_cool   : 男性・冷静（俺／〜だ・〜さ）
// - m_earnest: 男性・実直（自分・俺／〜です・〜ます）
// - f_ane    : 女性・姉御（私／〜わ・〜わよ）
// - f_polite : 女性・丁寧（私／〜です・〜ます）
// - f_bright : 女性・快活（あたし／〜よ・〜ね）
// - n_calm   : 中性・落ち着き（私／〜です・職人口調 ※ランダム生成名用）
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
        // 自動生成名は男女どちらにも読めるため、中性的な口調に固定して違和感を防ぐ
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

// ============================================================================
// ペルソナ別セリフバンク（7口調 × 各種状況・素性匂わせ・無害な紛らわし）
// ============================================================================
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
    redHerring: {
      nervous: "「おっと、なかなか手応えのありそうな票だな……気を引き締めていくぜ」",
      unchecked: "「一応聞くが、この依頼書に変な裏はないんだよな？ ま、任せるが」",
      reward: "「おお、ずいぶん景気のいい報酬じゃねえか！ 俄然やる気が出たぜ」",
    },
    hints: {
      fraud: [
        "「お、おい、本当に俺に任せるのか……？ いや、やれるけどよ」",
        "「へっ、こいつはちょっと荷が重くねえか……いや、なんでもねえ！」",
      ],
      lone_wolf_duo: [
        "「……誰かと組むのは、あまり性に合わねえんだがな」",
        "「足並み揃えるのは苦手なんだよな……まあ、従うが」",
      ],
      lone_wolf_solo: [
        "「おう、一人で行けるならそのほうが気楽でいいぜ」",
      ],
      perfectionist_uninspected: [
        "「……おい、この控えって本当に見落としはねえんだろうな？」",
        "「なんだか印の乾き方が気になるな……ちゃんと調べたのか？」",
      ],
      perfectionist_inspected: [
        "「きっちり裏取りが済んでるなら文句なしだ。行ってくるぜ」",
      ],
      old_wound: [
        "「……今日は少し冷えるな。荒事になりそうなら無理はできねえぞ」",
        "「ちっ、この手の現場は昔の傷がうずきやがるんだよな……」",
      ],
      sticky: [
        "「へぇ、ずいぶん羽振りのいい票だな……いや、独り言だぜ」",
        "「これだけ金が動く現場なら、落ちてる小銭くらい……おっと、冗談だ」",
      ],
      local_sense: [
        "「おっ、この区画か。裏道なら目を瞑っていても歩けるぜ」",
        "「地元みたいなもんだ。抜け道も番人の顔も頭に入ってるぞ」",
      ],
      hidden_ace: [
        "「へっ、この程度なら肩慣らしにもならねえな。任せとけ」",
        "「表のランクほどヤワじゃねえよ。きっちり片付けてくるぜ」",
      ],
      guardian: [
        "「万が一ヤバくなったら俺が前に出る。誰にも怪我はさせねえよ」",
      ],
      caring: [
        "「隣に無理はさせねえよ。ペースはこっちで合わせてやるさ」",
      ],
      thrifty: [
        "「雇い代は色をつけなくていいぜ。俺は安月給で十分だ」",
      ],
      pro_finisher: [
        "「やるからには文句なしの満点仕上げで持ち帰ってやるぜ」",
      ],
      iron_lungs: [
        "「連日でもへっちゃらだぜ。体力だけは誰にも負けねえからな」",
      ],
      connected: [
        "「この辺に顔が利く馴染みが多くてな。段取りは安く上げられるぜ」",
      ],
      late_bloom: [
        "「最近ようやく身体が馴染んできたぜ。今なら一皮むけた仕事ができるな」",
      ],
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
    redHerring: {
      nervous: "「少し骨の折れそうな案件だな……まあ、慎重に当たるとしよう」",
      unchecked: "「念のためだが、この票に書き落としはないんだろうな？」",
      reward: "「随分と条件のいい報酬だな。それだけ手がかかるってことか」",
    },
    hints: {
      fraud: [
        "「……俺にこれを回すのか？ まあ、やれと言うならやるが……」",
        "「少し見込み違いじゃないか……いや、なんでもない」",
      ],
      lone_wolf_duo: [
        "「……二人組か。本当は一人で動くほうが性に合うんだがな」",
        "「他人に歩調を合わせるのはあまり得意じゃないんだが……」",
      ],
      lone_wolf_solo: [
        "「単独か。気を遣わずに済む分、動きやすいな」",
      ],
      perfectionist_uninspected: [
        "「……この控え、細部まで確認は済んでるんだろうな？」",
        "「未検分のまま送り出されるのは、どうにも落ち着かないな」",
      ],
      perfectionist_inspected: [
        "「書類の裏が取れてるなら問題ない。綺麗に片付けてくるさ」",
      ],
      old_wound: [
        "「……天気が崩れそうだな。重い現場だと昔の古傷が響くんだ」",
        "「荒事続きだと、少し動きが鈍るかもしれないな……」",
      ],
      sticky: [
        "「悪くない額だな……現場に余り物でも転がってりゃいいんだが」",
        "「これだけ動く金なら、少しばかり端数が浮いても……いや、忘れろ」",
      ],
      local_sense: [
        "「その区画なら地理は頭に入ってる。近道を使わせてもらうさ」",
        "「馴染みの場所だな。見張りの死角もだいたい覚えてる」",
      ],
      hidden_ace: [
        "「この難度なら問題ない。表の査定ほど手間取らないさ」",
        "「見た目のランクよりはやれるつもりだ。安心していい」",
      ],
      guardian: [
        "「もし想定外が起きても、俺が殿を務める。信用は割らせない」",
      ],
      caring: [
        "「相方がバテないように段取りを組むさ。任せておけ」",
      ],
      thrifty: [
        "「雇い代は控えめで構わない。余計な贅沢はしない主義なんでな」",
      ],
      pro_finisher: [
        "「仕事は美しく終えるのが流儀だ。満額狙いでいくさ」",
      ],
      iron_lungs: [
        "「この程度で息は上がらない。明日も続けて出られるさ」",
      ],
      connected: [
        "「現地に顔が利く伝手がある。経費は少し浮かせられるはずだ」",
      ],
      late_bloom: [
        "「あんたの下で動くうちに、だいぶ勘が研ぎ澄まされてきたな」",
      ],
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
    redHerring: {
      nervous: "「なかなか手強そうな案件ですね……気を引き締めて臨みます」",
      unchecked: "「あの、念のため伺いますが、書類の不備はありませんよね？」",
      reward: "「ずいぶん立派な報酬ですね！ 期待に応えられるよう頑張ります」",
    },
    hints: {
      fraud: [
        "「えっ、これを自分にですか……？ あ、いえ、やってみますけど……」",
        "「ちょっと自分の手には余る気が……いえ、なんでもありません！」",
      ],
      lone_wolf_duo: [
        "「あの、二人組なんですね……実は一人で動くほうが落ち着くのですが」",
        "「誰かと一緒だと、かえって気を遣ってしまって……いえ、頑張ります」",
      ],
      lone_wolf_solo: [
        "「単独での手配ですね。自分のペースで動けるのでありがたいです」",
      ],
      perfectionist_uninspected: [
        "「あの、この書類まだ確認が終わっていないですよね……少し心配で」",
        "「検分前の票だと、どうしても細かいところが気になってしまって……」",
      ],
      perfectionist_inspected: [
        "「隅々まで確認済みですね。これなら迷わず仕事に集中できます」",
      ],
      old_wound: [
        "「すみません、今日は少し冷えるせいか昔の傷がうずいてしまって……」",
        "「重い現場だと古傷に響くことがあるので、気をつけて動きます」",
      ],
      sticky: [
        "「結構な額ですね……現場で余った小銭くらい、まあいいか……いえ、独り言です」",
        "「羽振りがいい依頼主ですね。少し多めにもらっても……冗談ですよ」",
      ],
      local_sense: [
        "「あ、そこは自分の地元なんです！ 近道なら任せてください」",
        "「よく知っている区画ですよ。土地勘を活かして手早く済ませます」",
      ],
      hidden_ace: [
        "「ランク表記は控えめですが、このくらいなら十分対応できますよ」",
        "「見た目の査定以上に鍛えてありますので、どうぞご安心ください」",
      ],
      guardian: [
        "「万が一危ない目に遭っても、自分が必ず盾になって守ります」",
      ],
      caring: [
        "「ご一緒する方が疲れないよう、力仕事は自分が引き受けますね」",
      ],
      thrifty: [
        "「雇い代は安く抑えてありますので、遠慮なく使ってやってください」",
      ],
      pro_finisher: [
        "「せっかく任せていただいたので、最高評価を目指して仕上げます！」",
      ],
      iron_lungs: [
        "「体力には自信があるんです。続けて出てもへばりませんよ！」",
      ],
      connected: [
        "「現場に知り合いが多いので、手配の費用は少し抑えられそうです」",
      ],
      late_bloom: [
        "「経験を積ませていただいたおかげで、前よりずっと動けるようになりました！」",
      ],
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
    redHerring: {
      nervous: "「ふぅん、なかなか骨がありそうな案件じゃない……気を引き締めましょ」",
      unchecked: "「念のため聞くけど、この書類に妙な落とし穴はないわよね？」",
      reward: "「あら、ずいぶん景気のいい額ね。やりがいがあるわ」",
    },
    hints: {
      fraud: [
        "「えっ、これを私に回すの……？ ま、まあ、やってやれないこともないけど……」",
        "「ちょっと私には重すぎない？ ……いえ、なんでもないわよ」",
      ],
      lone_wolf_duo: [
        "「……二人組ね。本当は一人で動いたほうが気楽なんだけど」",
        "「誰かにペースを合わせるの、あまり得意じゃないのよね……」",
      ],
      lone_wolf_solo: [
        "「単独でいいの？ ありがと、そのほうがのびのび動けるわ」",
      ],
      perfectionist_uninspected: [
        "「……ちょっと、この控え本当に確認しなくて大丈夫なの？」",
        "「未検分の紙を持たされるのは落ち着かないのよね……」",
      ],
      perfectionist_inspected: [
        "「ちゃんと裏を取ってくれてるのね。それなら気持ちよく行けるわ」",
      ],
      old_wound: [
        "「……今日は冷えるわね。荒事だと昔の傷が疼くのよ……」",
        "「あんまり派手に暴れる現場だと、古傷が言うことを聞かないかもね」",
      ],
      sticky: [
        "「あら、ずいぶん羽振りのいい票ね……少しくらい余得があっても、なんてね」",
        "「これだけ動くなら、端数くらいポケットに……うふふ、冗談よ」",
      ],
      local_sense: [
        "「あら、私の地元じゃない。裏通りなら庭みたいなものよ」",
        "「この区画は昔から知ってるの。近道を使って手早く済ませるわ」",
      ],
      hidden_ace: [
        "「この程度なら肩慣らしにもならないわ。ランク表記なんて飾りよ」",
        "「見た目ほどヤワじゃないわよ。綺麗に片付けてみせるわ」",
      ],
      guardian: [
        "「もし危なくなったら私が前に出るわ。怪我も信用割れもさせない」",
      ],
      caring: [
        "「隣の子が無理しないように見ておくわ。任せておきなさい」",
      ],
      thrifty: [
        "「雇い代は色をつけなくていいわよ。安く済むほうがいいでしょ？」",
      ],
      pro_finisher: [
        "「どうせやるなら最高評価で仕上げてあげるわ。期待してて」",
      ],
      iron_lungs: [
        "「これくらいでバテるほど柔じゃないわ。明日も出られるわよ」",
      ],
      connected: [
        "「あっちに顔見知りが多いのよ。経費は少し安く抑えられるはずだわ」",
      ],
      late_bloom: [
        "「最近ずいぶん勘が冴えてきたわ。今なら大仕事でもこなせそうよ」",
      ],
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
    redHerring: {
      nervous: "「なかなか手強そうなご依頼ですね……気を引き締めてまいります」",
      unchecked: "「念のためお伺いしますが、書類に不備などはございませんか？」",
      reward: "「ずいぶん立派な謝礼ですね。期待に沿えるよう頑張りますわ」",
    },
    hints: {
      fraud: [
        "「あ、あの……本当に私でよろしいのでしょうか？ いえ、務めますけれど……」",
        "「私には少し荷が重い気もいたしますが……いえ、なんでもありませんわ」",
      ],
      lone_wolf_duo: [
        "「……どなたかと組むのは、実はあまり得意ではなくて……」",
        "「お気を悪くされないでくださいね。一人で動くほうが落ち着くのです」",
      ],
      lone_wolf_solo: [
        "「一人での任務ですね。自分の呼吸で進められるので助かりますわ」",
      ],
      perfectionist_uninspected: [
        "「あの……こちらの控え、見落としがないか少し気になってしまいまして」",
        "「未検分のままですと、どうしても胸騒ぎがいたしますわ……」",
      ],
      perfectionist_inspected: [
        "「きちんと検分が済んでおりますのね。安心して向かえますわ」",
      ],
      old_wound: [
        "「……今日は少し冷え込みますね。激しい現場だと古傷が疼くことがありますの」",
        "「荒事になりそうでしたら、少しだけ気をつけて動きますね……」",
      ],
      sticky: [
        "「まあ、ずいぶん羽振りの良いご依頼ですね……うふふ、少し楽しみですわ」",
        "「これだけの謝礼ですもの、少し端数がこぼれても……あら、失礼いたしました」",
      ],
      local_sense: [
        "「そちらは私の育った区画ですわ。裏道までよく存じておりますの」",
        "「馴染みのある土地ですから、きっと手早く進められますわ」",
      ],
      hidden_ace: [
        "「このくらいでしたら大丈夫ですわ。見た目の等級より少しだけ心得がありますので」",
        "「どうぞご安心くださいませ。静かに、確実に片付けてまいりますわ」",
      ],
      guardian: [
        "「万が一のことがあっても、私が必ずお守りいたしますから」",
      ],
      caring: [
        "「ご一緒する方がお疲れにならないよう、私が気を配りますわね」",
      ],
      thrifty: [
        "「雇い代は控えめにしておりますので、どうぞ気兼ねなくお呼びください」",
      ],
      pro_finisher: [
        "「お任せいただいたからには、完璧な仕上がりでお届けいたしますわ」",
      ],
      iron_lungs: [
        "「見た目よりずっと丈夫なのですよ。連日のお仕事も平気ですわ」",
      ],
      connected: [
        "「現地に顔馴染みがございますので、諸経費は少し抑えられると思いますわ」",
      ],
      late_bloom: [
        "「信頼を重ねてきたおかげで、最近は不思議なほど調子が良いのですわ」",
      ],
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
    redHerring: {
      nervous: "「うわ、ちょっと手強そうな依頼だね……気合い入れていこ！」",
      unchecked: "「ねえねえ、この依頼書って変な罠とかないよね？ 大丈夫？」",
      reward: "「おおーっ、報酬いっぱいじゃん！ やる気出てきたよ！」",
    },
    hints: {
      fraud: [
        "「えっ、あたしにこれ任せるの！？ あ、あはは……だ、大丈夫かな……」",
        "「うーん、ちょっと荷が重い気が……いや、なんでもないよっ！」",
      ],
      lone_wolf_duo: [
        "「うーん、二人組かぁ……あたし一人で動くほうが気楽なんだけどな」",
        "「誰かに合わせるのってちょっと苦手なんだよね……まあ頑張るけど」",
      ],
      lone_wolf_solo: [
        "「やった、一人で行っていいんだ！ マイペースでいけるから楽ちんだよ」",
      ],
      perfectionist_uninspected: [
        "「ねえ、この控えまだ確認してないよね？ ちょっとモヤモヤするなぁ」",
        "「細かいところ見落としてないかな……ちゃんと調べてある？」",
      ],
      perfectionist_inspected: [
        "「ちゃんと検分してくれてるんだね！ それなら安心して行けるよ！」",
      ],
      old_wound: [
        "「うーん、今日はちょっと冷えるな……激しいと古傷が痛むんだよね」",
        "「荒事になりそうだと、ちょっと無理きかないかも……」",
      ],
      sticky: [
        "「うわぁ、ずいぶん羽振りがいいねぇ……端数くらい貰っちゃおうかな、なんちゃって」",
        "「お金がいっぱい動く現場だ〜……あ、今の独り言だからね！」",
      ],
      local_sense: [
        "「あ、そこあたしの地元だよ！ 抜け道ならぜんぶ知ってるんだから！」",
        "「庭みたいな場所だよ！ 誰より早く済ませてきちゃうね！」",
      ],
      hidden_ace: [
        "「えへへ、このくらい余裕だよ！ ランクの数字ほど弱くないからね！」",
        "「見た目に騙されちゃダメだよ？ サクッと片付けてきちゃうから！」",
      ],
      guardian: [
        "「もし危なくなったらあたしが守るからね！ 絶対けがさせないよ！」",
      ],
      caring: [
        "「隣の子がバテないように、あたしが多めに動くからね！」",
      ],
      thrifty: [
        "「あたしの雇い代、お安くしといたからね！ どんどん使ってよ！」",
      ],
      pro_finisher: [
        "「やるなら大成功狙いだよ！ キラッと仕上げてくるからね！」",
      ],
      iron_lungs: [
        "「あたし体力だけは無尽蔵だからね！ 連日でもピンピンしてるよ！」",
      ],
      connected: [
        "「そっちに知り合いがいっぱいいるんだ！ 経費もちょっと浮くはずだよ」",
      ],
      late_bloom: [
        "「最近すっごく調子いいんだよね！ なんだか一皮むけた気がするよ！」",
      ],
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
    redHerring: {
      nervous: "「なかなか骨の折れそうな案件ですね……慎重に当たります」",
      unchecked: "「念のため確認ですが、書類の記載に問題はありませんね？」",
      reward: "「随分と良い報酬ですね。気を引き締めて取り組みましょう」",
    },
    hints: {
      fraud: [
        "「……これを私に任せるのですか？ いや、やってみますが……」",
        "「少し見込み違いではないかと……いえ、こちらの話です」",
      ],
      lone_wolf_duo: [
        "「二人組ですか……本来は単独のほうが動きやすいのですが」",
        "「他人に合わせるのは少し苦手でして……まあ、従います」",
      ],
      lone_wolf_solo: [
        "「単独での手配ですね。自分の段取りで動けるので助かります」",
      ],
      perfectionist_uninspected: [
        "「……この控え、本当に見落としはないでしょうか」",
        "「未検分の書類だと、どうしても細かい点が気になってしまいますね」",
      ],
      perfectionist_inspected: [
        "「検分済みですね。裏が取れているなら迷わず動けます」",
      ],
      old_wound: [
        "「……冷える日は古傷が疼きましてね。重い現場だと少し不安です」",
        "「荒事が重なると古傷に響くので、慎重に動きます」",
      ],
      sticky: [
        "「ずいぶん羽振りの良い票ですね……少し余得でも、いや独り言です」",
        "「大きく動く案件ですね。端数くらい……失礼、冗談です」",
      ],
      local_sense: [
        "「その区画は土地勘があります。裏道を使って手早く済ませましょう」",
        "「馴染みのある現場ですね。地形は把握しています」",
      ],
      hidden_ace: [
        "「この難度なら問題ありません。表記のランクほど手間取りませんよ」",
        "「査定以上に動ける自負はあります。安心して任せてください」",
      ],
      guardian: [
        "「万が一のときは私が盾になります。負傷はさせません」",
      ],
      caring: [
        "「相方が無理をしないよう、こちらの負担を増やして調整します」",
      ],
      thrifty: [
        "「雇い代は控えめで構いません。質素な性分ですので」",
      ],
      pro_finisher: [
        "「やるからには満点の出来を目指しましょう」",
      ],
      iron_lungs: [
        "「体力には自信があります。続けて出動しても平気ですよ」",
      ],
      connected: [
        "「現地に顔が利く伝手があるので、経費は少し抑えられます」",
      ],
      late_bloom: [
        "「場数を踏むうちに手応えが出てきました。今なら良い仕事ができます」",
      ],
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

// 付け外しリセマラを防ぐ決定論ハッシュ（同じ依頼×冒険者×編成なら同じセリフ）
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

  // 6人の中でペルソナが偏りすぎないよう、前半4人は男女バランス良く割り当てる
  const personaOrder = [
    pick(["m_bold", "m_cool"]),
    pick(["f_ane", "f_bright"]),
    pick(["m_earnest", "m_cool"]),
    pick(["f_polite", "f_ane"]),
    null,
    null,
  ].sort(() => Math.random() - 0.5);

  const areaIds = AREAS.map((a) => a.id);
  const members = allPrimary.map((pTrait, idx) => {
    const pref = personaOrder[idx] ? [personaOrder[idx]] : null;
    const { name, persona } = generateUniqueAdvIdentity(usedNames, pref);
    const rank = rankList[idx];
    const [fLo, fHi] = RANK_FEE_RANGE[rank];
    const dualChance = idx >= 4 ? 0.65 : rank === "B" ? 0.45 : rank === "C" ? 0.28 : 0.1;
    const traits = [pTrait];
    if (Math.random() < dualChance) {
      const second = pick(["毒耐", "暗視", "浄化", "対強"].filter((t) => t !== pTrait));
      traits.push(second);
    }
    const voice = PERSONA_VOICES[persona] || PERSONA_VOICES.n_calm;
    return {
      id: `adv_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      persona,
      role: pick(ROLE_BY_TRAIT[pTrait]),
      rank,
      fee: randInt(fLo, fHi) + (traits.length > 1 ? 3 : 0),
      traits,
      home: pick(areaIds),
      pair: null,
      pairLabel: null,
      line: pick(voice.base),
      duoLine: pick(voice.duo),
      hidden: poolHidden[idx],
      inspected: false,
      status: "fresh",
      trust: 0,
      guardianUsed: false,
      lastOutcome: null,
      treatedByPotion: false,
    };
  });

  // 一匹狼（lone_wolf）は二人組と噛み合わないため縁持ちペア対象から除外（内通者はドラマ演出として対象のまま残す）
  const corePairCands = [0, 1, 2, 3].filter((i) => members[i].hidden !== "lone_wolf");
  const pIdxA = pick(corePairCands.length ? corePairCands : [0, 1, 2, 3]);
  const partnerCands = [0, 1, 2, 3, 4, 5].filter((i) => i !== pIdxA && members[i].hidden !== "lone_wolf");
  const pIdxB = pick(partnerCands.length ? partnerCands : [0, 1, 2, 3, 4, 5].filter((i) => i !== pIdxA));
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

export function createAceAdventurer(usedNamesSet) {
  const { name, persona } = generateUniqueAdvIdentity(usedNamesSet, ["m_cool", "m_bold", "f_ane"]);
  const voice = PERSONA_VOICES[persona] || PERSONA_VOICES.m_cool;
  return {
    id: `ace_${Date.now().toString(36)}`,
    name,
    persona,
    role: "剣",
    rank: "A",
    fee: 34,
    traits: ["対強", "暗視"],
    home: "北坑道",
    pair: null,
    pairLabel: null,
    line: voice.base[0],
    duoLine: voice.duo[0],
    hidden: null,
    inspected: true,
    status: "fresh",
    trust: 1,
    guardianUsed: false,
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
 * - 名前と口調（persona）を一致させる
 * - 「商会の内通（collusion）」は一切匂わせない
 * - その他の素性は条件が噛み合ったときだけ程よい確率でさりげなく匂わせる
 * - 素性なしの冒険者にも無害な紛らわしセリフを混ぜ、断定ゲーを防ぐ
 */
export function getAdvMemoryLine(adv, partner, quest = null, ctx = {}) {
  const voice = getVoice(adv);
  const qId = quest?.id || "none";
  const pId = partner?.id || "solo";
  const seedBase = `${ctx.day || 1}:${qId}:${adv.id}:${pId}:${adv.inspected ? 1 : 0}:${quest?.inspected ? 1 : 0}`;

  if (adv.status === "injured") {
    return detPick(voice.injured, `${seedBase}:injured`);
  }
  if (adv.treatedByPotion && detRoll(`${seedBase}:treatedRoll`) < 0.75) {
    return detPick(voice.treated, `${seedBase}:treated`);
  }

  // 依頼情報があるとき：素性のさりげない匂わせ（collusionは完全に除外！）
  if (quest && !ctx.isTut) {
    const activeTags = (quest.tags || []).filter((t) => t !== quest.preppedTag);
    const qRankV = rankVal(quest.rank);
    const advRankV = rankVal(adv.rank);
    const h = adv.hidden;

    // 1. 内通者（collusion）以外の素性ヒント（条件一致時に一定確率で発火）
    if (h && h !== "collusion") {
      let hintKey = null;
      let chance = adv.inspected ? 0.65 : 0.62;

      if (h === "fraud" && qRankV >= advRankV) {
        hintKey = "fraud";
        chance = adv.inspected ? 0.6 : 0.68;
      } else if (h === "lone_wolf") {
        if (partner) {
          hintKey = "lone_wolf_duo";
          chance = 0.72;
        } else if (qRankV >= 2) {
          hintKey = "lone_wolf_solo";
          chance = 0.45;
        }
      } else if (h === "perfectionist") {
        if (!quest.inspected) {
          hintKey = "perfectionist_uninspected";
          chance = 0.68;
        } else {
          hintKey = "perfectionist_inspected";
          chance = 0.45;
        }
      } else if (h === "old_wound" && (activeTags.includes("strong") || activeTags.length >= 2)) {
        hintKey = "old_wound";
        chance = 0.68;
      } else if (h === "sticky" && (quest.reward || 0) >= 70) {
        hintKey = "sticky";
        chance = 0.62;
      } else if (h === "local_sense" && adv.home === quest.area) {
        hintKey = "local_sense";
        chance = 0.75;
      } else if (h === "hidden_ace" && qRankV > advRankV) {
        hintKey = "hidden_ace";
        chance = 0.65;
      } else if (h === "guardian" && !adv.guardianUsed && (activeTags.length >= 1 || qRankV >= 3)) {
        hintKey = "guardian";
        chance = 0.55;
      } else if (h === "caring" && partner) {
        hintKey = "caring";
        chance = 0.6;
      } else if (h === "connected" && partner) {
        hintKey = "connected";
        chance = 0.55;
      } else if (h === "pro_finisher" && (quest.inspected || qRankV >= 2)) {
        hintKey = "pro_finisher";
        chance = 0.45;
      } else if (h === "late_bloom" && adv.trust >= 2) {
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

    // 2. 未開示の危険タグに対する「特効持ちの勘」（低確率30%・匂わせ程度）
    const revealed = new Set(quest.revealedTags || []);
    const unrevealedMatch = activeTags.find(
      (tk) => !revealed.has(tk) && DANGER_TAGS[tk] && (adv.traits || []).includes(DANGER_TAGS[tk].trait)
    );
    if (unrevealedMatch && voice.sense?.[unrevealedMatch] && detRoll(`${seedBase}:senseRoll`) < 0.3) {
      return voice.sense[unrevealedMatch];
    }

    // 3. 無害な紛らわしセリフ（未開示の通常・内通者にも混ぜて断定を防ぐ）
    if (!adv.inspected && (!h || h === "collusion") && detRoll(`${seedBase}:herringRoll`) < 0.16) {
      const cands = [];
      if (qRankV >= advRankV) cands.push(voice.redHerring.nervous);
      if (!quest.inspected) cands.push(voice.redHerring.unchecked);
      if ((quest.reward || 0) >= 70) cands.push(voice.redHerring.reward);
      if (cands.length > 0) {
        return detPick(cands, `${seedBase}:herring`);
      }
    }
  }

  // 4. 縁持ちペアの掛け合い
  if (partner && adv.pair === partner.id) {
    return detPick(voice.duo, `${seedBase}:duo`);
  }

  // 5. 前日の記憶・状態・信頼
  if (adv.lastOutcome === "injured" && detRoll(`${seedBase}:memInj`) < 0.55) {
    return detPick(voice.lastInjured, `${seedBase}:lastInjured`);
  }
  if (adv.lastOutcome === "baited" && detRoll(`${seedBase}:memBait`) < 0.55) {
    return detPick(voice.lastBaited, `${seedBase}:lastBaited`);
  }
  if (adv.status === "tired" && detRoll(`${seedBase}:tiredRoll`) < 0.55) {
    return detPick(voice.tired, `${seedBase}:tired`);
  }
  if (adv.trust >= 3 && detRoll(`${seedBase}:trustRoll`) < 0.5) {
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
  const partnerBonus = advs.length >= 2 ? Math.floor(Math.min(...effRanks) / 2) : 0;
  let synergy = advs.length >= 2 && relics.includes("rulebook") ? 1 : 0;
  if (advs.length >= 2 && advs.some((a) => a.hidden === "caring")) synergy += 1;
  const isBondedPair = advs.length >= 2 && advs[0].pair === advs[1].id;
  if (isBondedPair) synergy += 1;

  let bonus = advs.length === 1 && relics.includes("compass") ? 1 : 0;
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
  const eyePressure = eye >= 4 && q.isShady ? 1 : 0;
  const V = mainR + partnerBonus + synergy + bonus + gear + tonic + trustBonus;
  const T = rankVal(q.rank) + unhandled.length * 2 + pen + eyePressure;

  return {
    margin: collusion ? -9 : V - T,
    eyePressure,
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

/**
 * 表向きの見立て（余裕／堅実／五分／無謀）を返す。
 * ※ プレイヤーに見えている情報のみで計算する（未開示の危険タグ・未確認の隠れ素性・
 *    内通者工作・指定条件違反・未開示の陽動/不審は一切含めない）。
 */
export function estimatePartyVisible(q, advs, relics = [], eye = 0) {
  if (!q || !Array.isArray(advs) || advs.length === 0) return null;

  const visibleTags = (q.revealedTags || []).filter((t) => t !== q.preppedTag);
  const unhandled = visibleTags.filter(
    (t) => DANGER_TAGS[t] && !advs.some((a) => (a.traits || []).includes(DANGER_TAGS[t].trait))
  );

  const effRanks = advs.map((a) => {
    let r = rankVal(a.rank);
    if (a.inspected) {
      if (a.hidden === "hidden_ace") r += 2;
      if (a.hidden === "fraud") r = Math.max(1, r - 2);
    }
    if (a.status === "tired") r = Math.max(1, r - 1);
    return r;
  });

  const mainR = Math.max(...effRanks);
  const partnerBonus = advs.length >= 2 ? Math.floor(Math.min(...effRanks) / 2) : 0;
  let synergy = advs.length >= 2 && relics.includes("rulebook") ? 1 : 0;
  if (advs.length >= 2 && advs.some((a) => a.inspected && a.hidden === "caring")) synergy += 1;
  const isBondedPair = advs.length >= 2 && advs[0].pair === advs[1].id;
  if (isBondedPair) synergy += 1;

  let bonus = advs.length === 1 && relics.includes("compass") ? 1 : 0;
  let pen = 0;

  advs.forEach((a) => {
    if (!a.inspected) return;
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
    if (a.hidden === "old_wound" && (visibleTags.includes("strong") || visibleTags.length >= 2)) {
      pen += 2;
    }
  });

  const gear = (q.supplies || []).includes("gear") ? 2 : 0;
  const tonic = (q.supplies || []).includes("tonic_buff") ? 1 : 0;
  const trustBonus = advs.some((a) => a.trust >= 3) ? 1 : 0;
  const eyePressure = eye >= 4 && (q.shadyRevealed || q.baitRevealed) ? 1 : 0;
  const shownRank = q.baitRevealed && q.trueBaitRank ? q.trueBaitRank : q.rank;

  const V = mainR + partnerBonus + synergy + bonus + gear + tonic + trustBonus;
  const T = rankVal(shownRank) + unhandled.length * 2 + pen + eyePressure;
  const margin = V - T;
  const hasUnknowns = !q.inspected || advs.some((a) => !a.inspected);
  const knownCollusionRisk =
    (q.shadyRevealed || q.baitRevealed) &&
    q.isShady &&
    advs.some((a) => a.inspected && a.hidden === "collusion");

  if (knownCollusionRisk) {
    return {
      tier: "collusion",
      label: "内通危険",
      margin: -9,
      hasUnknowns: false,
      cls: "bg-[#8e2a2b] text-[#fde68a] border border-[#facc15]",
    };
  }

  if (margin >= 2) {
    return {
      tier: "easy",
      label: "余裕",
      margin,
      hasUnknowns,
      cls: "bg-[#1e4a50] text-[#5eead4] border border-[#2dd4bf]/60",
    };
  }
  if (margin === 1) {
    return {
      tier: "solid",
      label: "堅実",
      margin,
      hasUnknowns,
      cls: "bg-[#256d49] text-[#f5ecd7] border border-[#48a878]/60",
    };
  }
  if (margin === 0) {
    return {
      tier: "even",
      label: "五分",
      margin,
      hasUnknowns,
      cls: "bg-[#b88a3b]/30 text-[#5c3a0e] border border-[#b88a3b]",
    };
  }
  return {
    tier: "reckless",
    label: "無謀",
    margin,
    hasUnknowns,
    cls: "bg-[#8e2a2b] text-[#f5ecd7] border border-[#f87171]/60",
  };
}
