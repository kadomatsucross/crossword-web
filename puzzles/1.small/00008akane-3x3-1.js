window.puzzles = window.puzzles || [];

/* カギは文面をもらってから設定する */
window.puzzles.push({
  id: "00008",
  type: "normal",
  category: "1.small",
  title: "00008 3×3クロスワード②",
  size: 3,

  grid: [
    ["ア", "カ", "ネ"],
    ["タ", "イ", "ハ"],
    ["マ", "ロ", "ン"]
  ],

  numbers: [
    [1, 2, 3],
    [4, null, null],
    [5, null, null]
  ],

  wordLetters: [
    ["A", null, null],
    [null, null, "C"],
    [null, "B", null]
  ],

  finalWordHint: "A・B・Cの文字を順に読むと？",
  finalWordAnswer: "アロハ",

  hints: {
    across: [
      "1. （カギ未設定）",
      "4. （カギ未設定）",
      "5. （カギ未設定）"
    ],
    down: [
      "1. （カギ未設定）",
      "2. （カギ未設定）",
      "3. （カギ未設定）"
    ]
  }
});
