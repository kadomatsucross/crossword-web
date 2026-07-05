window.puzzles = window.puzzles || [];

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
      "1. 昔あったサッカーみたいな遊び",
      "4. 民法643条にて規定される、当事者の一方が法律行為を行うことを相手方に委託し、相手がこれを受諾することによって成立する契約",
      "5. 弟と１歳差なので、弟が生まれたときの記憶はない"
    ],
    down: [
      "1. 羊毛から作られてたものが一般的だけど最近は化学繊維も増えてきている",
      "2. 正距方位図法である地点から真左は？",
      "3. ニュートンや白雪姫から連想されるものは？"
    ]
  }
});
