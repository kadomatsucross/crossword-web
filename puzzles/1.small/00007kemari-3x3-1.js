window.puzzles = window.puzzles || [];

/* カギは文面をもらってから設定する */
window.puzzles.push({
  id: "00007",
  type: "normal",
  category: "1.small",
  title: "00007 3×3クロスワード①",
  size: 3,

  grid: [
    ["ケ", "マ", "リ"],
    ["イ", "ニ", "ン"],
    ["ト", "シ", "ゴ"]
  ],

  numbers: [
    [1, 2, 3],
    [4, null, null],
    [5, null, null]
  ],

  wordLetters: [
    [null, "A", null],
    [null, null, "B"],
    ["C", null, null]
  ],

  finalWordHint: "A・B・Cの文字を順に読むと？",
  finalWordAnswer: "マント",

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
