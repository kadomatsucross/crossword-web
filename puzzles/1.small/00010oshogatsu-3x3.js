window.puzzles = window.puzzles || [];

window.puzzles.push({
  id: "00010",
  type: "normal",
  category: "1.small",
  title: "No.002 3×3クロスワード",
  size: 3,
  description: "お正月はABCに帰る",
  grid: [
    ["ヒ", "ノ", "ト"],
    ["ツ", "ウ", "カ"],
    ["ジ", "カ", "イ"]
  ],
  numbers: [
    [1, 2, 3],
    [4, null, null],
    [5, null, null]
  ],
  wordLetters: [
    [null, null, null],
    ["B", null, "C"],
    ["A", null, null]
  ],
  finalWordHint: "お正月はABCに帰る",
  finalWordAnswer: "ジッカ",
  hints: {
    across: [
      "1. 去年はひのえ、今年は？",
      "4. 最寄駅には急行が止まらない",
      "5. ○○のお正月は1年後"
    ],
    down: [
      "1. 今年の干支は？",
      "2. 両親は○○なので、お正月は七草の販売を手伝っている",
      "3. 帰省で田舎に帰るのでここの喧騒から離れられる"
    ]
  }
});
