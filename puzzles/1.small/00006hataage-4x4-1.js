window.puzzles = window.puzzles || [];

/* カギは文面をもらってから設定する */
window.puzzles.push({
  id: "00006",
  type: "normal",
  category: "1.small",
  title: "00006 4×4クロスワード①",
  size: 4,

  grid: [
    ["ハ", "タ", "ア", "ゲ"],
    ["イ", "ン", "カ", "ン"],
    ["カ", "イ", "サ", "イ"],
    ["イ", "ッ", "カ", "ン"]
  ],

  numbers: [
    [1, 2, 3, 4],
    [5, null, null, null],
    [6, null, null, null],
    [7, null, null, null]
  ],

  wordLetters: [
    [null, null, null, "C"],
    [null, null, null, "D"],
    [null, null, "A", null],
    ["B", null, null, null]
  ],

  finalWordHint: "A・B・C・Dの文字を順に読むと？",
  finalWordAnswer: "サイゲン",

  hints: {
    across: [
      "1. （カギ未設定）",
      "5. （カギ未設定）",
      "6. （カギ未設定）",
      "7. （カギ未設定）"
    ],
    down: [
      "1. （カギ未設定）",
      "2. （カギ未設定）",
      "3. （カギ未設定）",
      "4. （カギ未設定）"
    ]
  }
});
