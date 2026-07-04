# クロスワードWeb — CLAUDE.md

## プロジェクト概要

日本語クロスワードパズルのWebアプリ。静的ファイル（HTML / CSS / JS）のみで動作し、ビルドツール・フレームワーク・サーバー不要。

## ファイル構成

```
crossword-web/
├── index.html                  # トップページ（一覧 / カテゴリ選択へ）
├── search.html                 # パズル選択ページ
├── puzzle.html                 # パズルプレイページ
├── style.css                   # 全ページ共通スタイル
├── scripts/
│   ├── main.js                 # 共通ロジック（ページ判定・パズル読み込み・検索）
│   ├── keyboard.js             # カスタムキーボード（フリック／50音グリッド）
│   ├── normal.js               # 通常クロスワード処理
│   ├── cube.js                 # 立体クロスワード（未実装）
│   └── gimmick/
│       └── yaminabe.js         # 闇鍋クロスワード処理
└── puzzles/
    ├── 1.small/                # 小規模クロスワード
    │   ├── 00001summer-3x3-1.js
    │   └── 00002birthday-5x5-1.js
    └── 5.gimmick/              # ギミッククロスワード
        └── 00003yaminabe-3x3-1.js
```

## アーキテクチャ

### ページ遷移

```
index.html → search.html?mode=all|category → puzzle.html?id=XXXXX
```

### パズル登録の仕組み

各パズルファイルは `window.puzzles.push({...})` でグローバル配列に追記する。
`puzzle.html` と `search.html` の `<script>` タグにパズルファイルを追加することで認識される。

### パズルタイプ別処理

`window.PuzzleTypes` オブジェクトにタイプ名をキーとして登録する。

```js
window.PuzzleTypes.normal = { render, check, reset };
window.PuzzleTypes.gimmick = { render, check, reset };  // 闇鍋
window.PuzzleTypes.cube   = { render, check, reset };  // 未実装
```

`main.js` が `puzzle.type` を見て対応ハンドラを呼び出す。

### カスタムキーボード（keyboard.js）

- `window.CrosswordKeyboard.initialize()` — 初期化（puzzle.htmlのみ）
- `window.CrosswordKeyboard.setHandlers({...})` — 入力ハンドラを登録
- `window.CrosswordKeyboard.show(targetElement)` — 表示
- `window.CrosswordKeyboard.hide()` — 非表示
- フリック／50音グリッドを `localStorage` で記憶
- 物理キーボード対応: ローマ字→カタカナ変換（`kya`→キ+ャ等の複数文字は1マスずつ入力）、
  矢印キーでマス移動、Backspace/Deleteで削除、`-`で長音、Escで閉じる。
  パネル表示中のみ有効。メモ欄などへの通常入力は妨げない

### クリア状態の保存

`localStorage` のキー `cleared_${puzzle.id}` に `"true"` を保存。

### メモの保存

- normal: `normalMemo_${category}_${id}`
- gimmick: `gimmickMemo_${category}_${id}`

## パズルデータのフォーマット

### 通常クロスワード（type: "normal"）

```js
window.puzzles.push({
  id: "00001",           // 5桁ゼロ埋め推奨
  type: "normal",
  category: "1.small",  // カテゴリIDはフォルダ名と合わせる
  title: "00001 タイトル",
  size: 3,              // N×N のN

  grid: [               // 答え文字の2次元配列。黒マスはnull
    ["ア", "サ", "ヒ"],
    ["イ", "テ", "ザ"],
    ["コ", "イ", "シ"]
  ],

  numbers: [            // カギ番号の2次元配列。番号なしはnull
    [1, 2, 3],
    [4, null, null],
    [5, null, null]
  ],

  wordLetters: [        // キーワード用アルファベット。なしはnull
    ["A", "C", null],
    ["D", null, null],
    [null, null, "B"]
  ],

  finalWordHint: "ヒント文",  // キーワード欄のヒント（不要ならプロパティごと省略）
  finalWordAnswer: "アジサイ", // キーワードの答え

  hints: {
    across: ["1. ヨコのヒント", ...],
    down:   ["1. タテのヒント", ...]
  }
});
```

### 闇鍋クロスワード（type: "gimmick", gimmickType: "yaminabe"）

```js
window.puzzles.push({
  id: "00003",
  type: "gimmick",
  gimmickType: "yaminabe",
  category: "5.gimmick",
  title: "タイトル",
  size: 3,
  description: "ルール説明文",

  grid: [...],          // 答え文字の2次元配列

  numbers: [            // セル左上に表示する番号ラベル（①②③形式）
    ["①", "②", "③"],
    ["④", null, null],
    ["⑤", null, null]
  ],

  keyLetters: [         // キーワード用アルファベット
    [null, null, null],
    ["D", null, "B"],
    ["A", null, "C"]
  ],

  clues: {
    across: "ヨコの混合カギ文（1文）",
    down:   "タテの混合カギ文（1文）"
  },

  acrossAnswers: ["答え1", "答え2", "答え3"],
  downAnswers:   ["答え1", "答え2", "答え3"],

  finalWordHint:   "キーワードへの指示",
  finalWordAnswer: "キーワード"
});
```

## カテゴリ一覧

| id          | 名前                   |
|-------------|------------------------|
| 1.small     | 小規模クロスワード     |
| 2.medium    | 中規模クロスワード     |
| 3.large     | 大規模クロスワード     |
| 4.cube      | 立体クロスワード       |
| 5.gimmick   | ギミッククロスワード   |
| 6.english   | 英語クロスワード       |

## 新しいパズルを追加する手順

1. `puzzles/<カテゴリID>/` にJSファイルを作成（命名: `XXXXX<slug>.js`）
2. `puzzle.html` の `<!-- 問題データ -->` ブロックに `<script>` タグを追加
3. `search.html` の `<script>` ブロックにも同じタグを追加

## 注意事項

- **ビルド不要**。ブラウザで直接 `index.html` を開けば動作する
- スクリプトの読み込み順は重要: `keyboard.js` → `normal.js / yaminabe.js / cube.js` → `main.js`
- `puzzle.html` の `<script>` に登録されていないパズルは `puzzle.html` で表示されない
- `style.css` のバージョンクエリ（`?v=YYYYMMDD-N`）はキャッシュバスティング用。CSS変更時は更新する
