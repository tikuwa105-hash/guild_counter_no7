export const SCENE_IMAGES = {
  day1_meet: "/images/scene_day1_meet.jpg",
  day4_coffee: "/images/scene_day4_coffee.jpg",
  day5_vaud: "/images/scene_day5_vaud.jpg",
  prequel_rain: "/images/scene_prequel_rain.jpg",
  ending_dawn: "/images/scene_ending_dawn.jpg",
};

export const ENDING_CATS = [
  { id: "TRUTH", label: "真実" },
  { id: "ORG", label: "経営" },
  { id: "CHLOE", label: "クロエ" },
  { id: "FIELD", label: "仲間" },
  { id: "SPEC", label: "特別" },
  { id: "CLOSE", label: "閉鎖" },
];

const mkE = (id, cat, title, hint, epilogue, sceneKey = null) => ({
  id,
  cat,
  title,
  hint,
  epilogue,
  sceneKey,
});

export const ENDINGS = [
  mkE("T01", "TRUTH", "封蝋の向こう側", "証拠を揃え最終案件を突破する", "積み上げた証拠が二年間の不正を暴き、マルコ商会との癒着が公になった。クロエはようやく肩の荷を下ろし、隣で微笑んだ。", "ending_dawn"),
  mkE("T02", "TRUTH", "完全なる告発状", "多くの証拠と高い本部の目を越える", "地味な書類の照合が査察会議を動かした。第七窓口は以後、正式な特別監査窓口として昇格した。", "ending_dawn"),
  mkE("T03", "TRUTH", "静かなる立証", "本部の目を抑えたまま証拠を残す", "騒ぎ立てず、確実に逃げ道を塞いだ。誰の暮らしも壊さず、不正だけが静かに切り離された。", "ending_dawn"),
  mkE("T04", "TRUTH", "睨まれた先で", "厳しい監視下で証拠を積み上げる", "査察局の監視を潜り抜け、真実の書類を机に並べた。レオンハルトの余裕が初めて崩れた朝だった。", "day5_vaud"),
  mkE("T05", "TRUTH", "二年の雨上がり", "最終案件を完遂し過去を越える", "「あの日冷めた珈琲の続きを、今なら淹れられそう」――二年前の雨は、静かに窓の外で上がっていた。", "ending_dawn"),
  mkE("T06", "TRUTH", "残された糸口", "わずかな証拠を手に七日を終える", "全容解明には届かなかったが、確かな糸口が次の調査へ繋がった。"),
  mkE("O01", "ORG", "査察局長との密約", "本部の目が高いまま体制内に残る", "騒ぎを最小限に抑えた手腕を評価され、以後、内側から目を光らせる役目を任された。", "day5_vaud"),
  mkE("O02", "ORG", "堅実なる黒字窓口", "大きな窓口収支を築く", "吹き溜まりと呼ばれた窓口が、本部も一目置く黒字部門へと生まれ変わった。"),
  mkE("O03", "ORG", "綱渡りの七日間", "信用印をひとつだけ残し完遂", "割れかけた信用印が、ぎりぎりの踏ん張りを物語っていた。"),
  mkE("O04", "ORG", "商会との冷たい取引", "最後の査察同行を見送る", "穏便な決着の裏で、少しだけ後味の悪さが机に残った。"),
  mkE("O05", "ORG", "変わらぬ日常の印", "堅実に七日間の窓口を守る", "綺麗に綴じられた台帳に、終業の封蝋が押された。明日もまた、この窓口が開く。"),
  mkE("C01", "CHLOE", "背中を預ける相棒", "失敗なくクロエとの絆を深める", "「あんたが隣に来てから、ここも悪くないって思えるようになったわ」", "day4_coffee"),
  mkE("C02", "CHLOE", "雨上がりの珈琲", "クロエの信頼を得て完遂する", "「明日の朝の珈琲、ちゃんと淹れておくわ。遅刻しないでよ」", "ending_dawn"),
  mkE("C03", "CHLOE", "予想を超えた後輩", "鋭い書類検分を何度も決める", "「……ふん、見直したわよ。もう私の小言もいらないんじゃない？」"),
  mkE("C04", "CHLOE", "償いの終わり", "割れた信用を取り戻し完遂する", "ずっと自分を責めていたクロエが、ようやく前を向いて羽根ペンを置いた。"),
  mkE("C05", "CHLOE", "皮肉の定位置", "賑やかなやり取りのまま完遂", "「また印影が少し斜めよ。……ま、暇つぶしにはちょうどいいけど」"),
  mkE("F01", "FIELD", "名配役の伝説", "数多くの大成功を収める", "誰をどの現場へ送り出すか。第七窓口の見立ては酒場中の伝説になった。"),
  mkE("F02", "FIELD", "無傷の帰還簿", "一人も負傷させずに完遂する", "無事に帰ってきて初めて、受付の仕事は終わる。常連からの差し入れで机が賑わった。"),
  mkE("F03", "FIELD", "掘り出し物の達人", "仲間の隠れた長所を見つけ出す", "隠れた才能を拾い上げた常連たちが、窓口の一番の財産になった。"),
  mkE("F04", "FIELD", "相棒の絆と連携", "絆のある二人組の連携を成功させる", "息の合った相棒同士の連携は、多くの若手たちの憧れとなった。"),
  mkE("F05", "FIELD", "酒場の頼れる窓口", "深く信頼する冒険者を育てる", "「第七窓口なら安心だ」――そんな噂が街の隅々まで広がっていった。"),
  mkE("S01", "SPEC", "監査無傷の勲章", "特別業務『緊急特別監査』を完遂", "厳しい条件を完遂した手腕に、ヴァルト査察局長も静かに頷いた。"),
  mkE("S02", "SPEC", "一斉摘発の朝", "特別業務『偽造依頼・一斉摘発』を完遂", "内通者2名を見抜いて5日間を制圧し、歪んだ取引の流れを正した。"),
  mkE("S03", "SPEC", "消された名簿の先へ", "特別業務『外伝：消された名簿』を完遂", "セドリックと共に辿った古い名簿は静かに閉じられ、新しい朝を迎えた。", "prequel_rain"),
  mkE("S04", "SPEC", "筆頭受付の称号", "最高難度の筆頭査定を突破する", "最高難度の筆頭査定を制した第七窓口に、ギルド最高位の称号が贈られた。"),
  mkE("S05", "SPEC", "崖っぷちの大逆転", "信用印を修復して完遂する", "何度も追い詰められながら、見事に盤面をひっくり返した七日間だった。"),
  mkE("X01", "CLOSE", "序盤失墜の閉鎖", "前半で信用印をすべて失う", "相次ぐ失態で信用印がすべて割れ、第七窓口は閉鎖を言い渡された。"),
  mkE("X02", "CLOSE", "査察局による接収", "特別監査の目標未達", "基準未達により、第七窓口の全記録は査察局に接収された。"),
  mkE("X03", "CLOSE", "負傷続出の閉鎖", "仲間への負傷が重なり信用0", "無理な編成が続き、負傷が重なったことで窓口が停止した。"),
  mkE("X04", "CLOSE", "商会工作による閉鎖", "内通者の工作で信用0", "内通者の工作を防ぎきれず、信用を失って窓口が閉ざされた。"),
  mkE("X05", "CLOSE", "業務放棄の閉鎖", "すべての依頼を見送り信用0", "依頼をすべて見送ったことで信用を失い、窓口は閉じられた。"),
  mkE("X06", "CLOSE", "静かなる幕引き", "後半で力尽き窓口が閉じる", "あと一歩というところで、第七窓口の灯は静かに落とされた。"),
];

/**
 * ランダム生成を壊さない「日替わり傾向（出現率補正）」
 * 固定の1枚を決め打ちせず、その日の物語テーマと検分ギミックを同期させる。
 */
export const DAY_QUEST_TENDENCIES = {
  1: { shadyBoost: 0.0, baitChance: 0.0, contradictionBias: ["area", "client", "none_same_area"] },
  2: { shadyBoost: 0.08, baitChance: 0.35, contradictionBias: ["serial", "area", "client"] },
  3: { shadyBoost: 0.1, baitChance: 0.65, contradictionBias: ["area", "serial", "none_same_area"] },
  4: { shadyBoost: 0.12, baitChance: 0.6, contradictionBias: ["serial", "client", "area"] },
  5: { shadyBoost: 0.15, baitChance: 0.65, contradictionBias: ["client", "serial", "area"] },
  6: { shadyBoost: 0.16, baitChance: 0.7, contradictionBias: ["serial", "area", "client"] },
  7: { shadyBoost: 0.14, baitChance: 0.55, contradictionBias: ["area", "serial", "client"] },
};

export const STORY_DAYS = {
  1: {
    chapter: "第1幕：冷めた珈琲と最初の綻び",
    sceneKey: "day1_meet",
    speaker: "クロエ",
    mood: "warn",
    intro: "吹き溜まりの第七窓口へようこそ。毎朝4件届くけど受けられるのは3件まで。怪しい箇所は直接押さえなさい。",
    introReturning: "また戻ってきたのね。……今回も、書類の裏にある綻びを見逃さないでちょうだい。",
  },
  2: {
    chapter: "第2幕：二重の帳簿",
    sceneKey: null,
    speaker: "クロエ",
    mood: "smug",
    intro: "今朝、窓口の敷居に二重の足跡があったわ。控番号の重複や名義の食い違いが増えてきそうよ。",
  },
  3: {
    chapter: "第3幕：封鎖線と釣り餌",
    sceneKey: null,
    speaker: "クロエ",
    mood: "warn",
    intro: "北坑道の封鎖の噂が街を回っているわ。高すぎる報酬や大げさな文面には、腕利きを釘付けにする罠が混ざるわよ。",
  },
  4: {
    chapter: "第4幕：二年前の遺留品",
    sceneKey: "day4_coffee",
    speaker: "クロエ",
    mood: "soft",
    intro: "……少しはマシになったみたいね。ほら、冷める前に飲みなさい。二年前の事故の控が、また動き始めているわ。",
  },
  5: {
    chapter: "第5幕：査問の朝",
    sceneKey: "day5_vaud",
    speaker: "クロエ",
    mood: "shock",
    intro: "査察局が本腰を入れてきたわ。内部にマルコ商会と通じる影があるなら、今日のうちにケリをつける必要がある。",
  },
  6: {
    chapter: "第6幕：包囲網と羽根ペン",
    sceneKey: null,
    speaker: "クロエ",
    mood: "warn",
    intro: "本部の目が光りすぎているわ。ここで引けば二年前と同じ――明日の査察同行までに、残せる証拠を揃えなさい。",
  },
  7: {
    chapter: "最終幕：封蝋の向こう側",
    sceneKey: "day4_coffee",
    speaker: "クロエ",
    mood: "soft",
    intro: "いよいよ最終日ね。封鎖線の向こうに何が眠っているか、あんたの目で確かめてきなさい。",
  },
};

export function getMorningStory(modeId, day, { totalClears = 0 } = {}) {
  if (modeId === "prequel") {
    const isCedricTurn = day % 2 === 0;
    return {
      chapter: `外伝・第${day}日：消された名簿`,
      sceneKey: day === 1 ? "prequel_rain" : null,
      speaker: isCedricTurn ? "セドリック" : "クロエ",
      mood: isCedricTurn ? "normal" : "smug",
      text: isCedricTurn
        ? "控番号の規則が乱れている票がある。雨に濡れる前に片付けるぞ。"
        : `二年前・第${day}日。セドリックと追った名簿の違和感を見抜きなさい。`,
    };
  }
  if (modeId === "audit") {
    return {
      chapter: `特別監査・第${day}日`,
      sceneKey: day === 1 ? "day5_vaud" : null,
      speaker: "クロエ",
      mood: "smug",
      text: `特別監査・第${day}日。雇い代を差し引いた収支で240Gを示してみせるわよ。`,
    };
  }
  if (modeId === "forgery") {
    return {
      chapter: `一斉摘発・第${day}日`,
      sceneKey: day === 1 ? "day5_vaud" : null,
      speaker: "クロエ",
      mood: "warn",
      text: `一斉摘発・第${day}日。内通者2名と陽動の細工に気をつけなさい。`,
    };
  }

  const entry = STORY_DAYS[day] || STORY_DAYS[1];
  const text =
    day === 1 && totalClears > 0 && entry.introReturning
      ? entry.introReturning
      : entry.intro;

  return {
    chapter: entry.chapter,
    sceneKey: entry.sceneKey,
    speaker: entry.speaker,
    mood: entry.mood,
    text,
  };
}

export function getEveningStory({ modeId, day, maxDays, recordsCount = 0, eye = 0, credit = 4, failsToday = 0 }) {
  if (credit <= 0) {
    return {
      speaker: "クロエ",
      mood: "shock",
      text: "……信用印が尽きたわ。第七窓口の灯は、ここで落とされるみたいね。",
    };
  }
  if (modeId === "prequel") {
    return {
      speaker: "セドリック",
      mood: "normal",
      text: recordsCount >= 3
        ? "悪くない収穫だ。この控えがあれば、上の連中も黙ってはいない。"
        : "まだ足りない。消された名簿の痕跡を、もう一歩掘り起こす必要がある。",
    };
  }
  if (day >= maxDays) {
    return {
      speaker: "クロエ",
      mood: recordsCount >= 3 ? "soft" : "normal",
      text: recordsCount >= 3
        ? "証拠は揃ったわね。……さあ、封蝋の向こう側へ行きましょう。"
        : "七日間、お疲れさま。残った記録も、きっと次の朝へ繋がるわ。",
    };
  }
  if (eye >= 4) {
    return {
      speaker: "クロエ",
      mood: "shock",
      text: "本部の目が張り付いているわ……明日からは、踏み込むタイミングを誤らないで。",
    };
  }
  if (failsToday > 0) {
    return {
      speaker: "クロエ",
      mood: "warn",
      text: "傷を負わせてしまったわね。明日の朝は、誰を休ませるかよく考えなさい。",
    };
  }
  if (recordsCount >= 3 && day >= 4) {
    return {
      speaker: "クロエ",
      mood: "soft",
      text: "証拠が繋がってきたわね。……あんたが来てから、この机も少しだけ息ができるわ。",
    };
  }
  return {
    speaker: "クロエ",
    mood: "smug",
    text: `第${day}日の控えは閉じたわ。集めた証拠は${recordsCount}件――油断しないで、明日も書類を見比べなさい。`,
  };
}
