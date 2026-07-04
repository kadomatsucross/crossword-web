# クロスワードWeb — CLAUDE.md

## プロジェクト概要

日本語クロスワードパズルのWebアプリ。静的ファイル（HTML / CSS / JS）のみで動作し、ビルドツール・フレームワーク・サーバー不要。

## ファイル構成

```
crossword-web/
├── index.html                  # トップページ（一覧 / カテゴリ選択へ）
├── search.html                 # パズル選択ページ
├── puzzle.html                 # 旧URL互換のリダイレクト（play/XXXXX.htmlへ）
├── style.css                   # 全ページ共通スタイル（:root のデザイントークン参照）
├── play/
│   ├── 00001.html              # パズル個別ページ（1問=1ファイル）
│   ├── 00002.html
│   └── 00003.html
├── scripts/
│   ├── main.js                 # 共通ロジック（ページ判定・パズル読み込み・検索）
│   ├── keyboard.js             # カスタムキーボード（フリック／50音／物理キーボード）
│   ├── normal.js               # 通常クロスワード処理
│   ├── cube.js                 # 立体クロスワード処理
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
index.html → search.html?mode=all|category → play/XXXXX.html
```

旧URL `puzzle.html?id=XXXXX` は `play/XXXXX.html` へリダイレクトされる。

### パズル登録の仕組み

各パズルファイルは `window.puzzles.push({...})` でグローバル配列に追記する。

- **個別ページ** (`play/XXXXX.html`): `<body data-puzzle-id="XXXXX">` を持ち、
  自分のデータファイルだけを `<script>` で読み込む
- **一覧** (`search.html`): 全パズルのデータファイルを `<script>` で読み込む

### パズルタイプ別処理

`window.PuzzleTypes` オブジェクトにタイプ名をキーとして登録する。

```js
window.PuzzleTypes.normal = { render, check, reset };
window.PuzzleTypes.gimmick = { render, check, reset };  // 闇鍋
window.PuzzleTypes.cube   = { render, check, reset };  // 立体
```

`main.js` が `puzzle.type` を見て対応ハンドラを呼び出す。

### カスタムキーボード（keyboard.js）

- `window.CrosswordKeyboard.initialize()` — 初期化（puzzle.htmlのみ）
- `window.CrosswordKeyboard.setHandlers({...})` — 入力ハンドラを登録
- `window.CrosswordKeyboard.show(targetElement)` — 表示
- `window.CrosswordKeyboard.hide()` — 非表示
- `window.CrosswordKeyboard.setLanguage("en" | "ja")` — キーボード言語切替。
  `main.js` がカテゴリ `6.english` のとき "en" を渡す。
  英語ではQWERTY配列になり、フリック/50音の切替ボタンは非表示。
  文字は大文字で入力される（データの `grid` も大文字で書くこと）
- フリック／50音グリッドを `localStorage` で記憶
- 物理キーボード対応: ローマ字→カタカナ変換（`kya`→キ+ャ等の複数文字は1マスずつ入力）、
  矢印キーでマス移動、Backspace/Deleteで削除、`-`で長音、Escで閉じる。
  パネル表示中のみ有効。メモ欄などへの通常入力は妨げない。
  英語モード時はローマ字変換せず、タイプした文字を大文字でそのまま入力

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

### 立体クロスワード（type: "cube"）

```js
window.puzzles.push({
  id: "00005",
  type: "cube",
  category: "4.cube",
  title: "タイトル",
  size: 3,                // N×N×N のN
  description: "ルール説明文",  // 省略可

  /*
   * 座標系: x=左→右 / y=手前(1)→奥(N) / z=下(1)→上(N)
   * 1層目 = 最上層（z=N）
   * grid は上の層から記述。各層は先頭行が y=N、先頭列が x=1
   * 読みの向き: x語 = x1→xN / y語 = yN→y1 / z語 = zN→z1
   */
  grid: [
    [ // z=N（1層目）
      ["ア", "オ", "イ"], // y=N
      ...
    ],
    ...
  ],

  // カギは方向別。固定座標2つで語を特定する。clue空文字は「未設定」表示
  clues: {
    x: [{ z: 3, y: 3, clue: "..." }, ...],
    y: [{ z: 3, x: 1, clue: "..." }, ...],
    z: [{ y: 3, x: 1, clue: "..." }, ...]
  }
});
```

- `keyLetters: [{ x, y, z, label, small? }]` でキーワード用のマス印（赤文字）を付けられる。
  `small: true` は半分サイズで表示され「その文字を小さくして読む」印。
  キーワード欄にはA〜Fの並びが自動表示される。`finalWordHint` / `finalWordAnswer` も利用可
- カギ番号は自動採番: 語の開始マス（x=1 / y=最大 / z=最大 のいずれか）に
  ①②…の通し番号を振り、盤面・カギ一覧・カギ表示バーに表示する
- 入力値は座標キーで一元管理され、平面（xy/zx/yz）や層を切り替えても同じマスは共有される
- 平面と層の選択はCSS 3Dの立方体UIで行う:
  立方体の面（上=xy・正面=zx・左=yz）をタップ → 分解図の板をタップで層選択。
  立方体のミニセルにも入力文字・選択ハイライトがリアルタイム反映される
- 盤面の各マスに座標ラベル (x,y,z) を表示
- カギ一覧（`#hintsBox`）はcube.jsが3方向グループで独自に描画する
- キーワード（finalWord）機能は未対応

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
2. 既存の `play/XXXXX.html` をコピーして新しいIDで作成し、以下の3箇所を変更
   - `<title>`（パズルタイトル）
   - `<body data-puzzle-id="XXXXX">`
   - 問題データの `<script src="../puzzles/...">`
3. `search.html` の `<script>` ブロックにデータファイルのタグを追加

## 注意事項

- **クロスワードのルール: 小文字と大文字を区別しない**（ゃ＝や、ッ＝ツ）。
  答え合わせ時に全エンジンで小文字→大文字に正規化して比較する
- **ビルド不要**。ブラウザで直接 `index.html` を開けば動作する
- スクリプトの読み込み順は重要: `keyboard.js` → `normal.js / yaminabe.js / cube.js` → `main.js`
- `search.html` の `<script>` に登録されていないパズルは一覧に表示されない
- CSS/JSのバージョンクエリ（`?v=YYYYMMDD-N`）はキャッシュバスティング用。変更時は更新する
- 配色・角丸・影は `style.css` 冒頭の `:root` デザイントークンで一元管理している
