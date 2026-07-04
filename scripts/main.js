window.PuzzleTypes = window.PuzzleTypes || {};
window.puzzles = window.puzzles || [];

const categories = [
  { id: "1.small", name: "小規模クロスワード", icon: "🌱", tone: "tone-green" },
  { id: "2.medium", name: "中規模クロスワード", icon: "🌿", tone: "tone-blue" },
  { id: "3.large", name: "大規模クロスワード", icon: "🌳", tone: "tone-purple" },
  { id: "4.cube", name: "立体クロスワード", icon: "🧊", tone: "tone-cyan" },
  { id: "5.gimmick", name: "ギミッククロスワード", icon: "🎲", tone: "tone-pink" },
  { id: "6.english", name: "英語クロスワード", icon: "🔤", tone: "tone-orange" }
];

function getCategoryById(categoryId) {
  return categories.find(function(category) {
    return category.id === categoryId;
  });
}

function createSelectionIcon(category) {
  const icon = document.createElement("span");
  icon.className =
    "selection-icon " + (category ? category.tone : "");
  icon.textContent = category ? category.icon : "🧩";
  icon.setAttribute("aria-hidden", "true");
  return icon;
}

const puzzleTitle = document.getElementById("puzzleTitle");
const crossword = document.getElementById("crossword");
const acrossHints = document.getElementById("acrossHints");
const downHints = document.getElementById("downHints");
const finalWordArea = document.getElementById("finalWordArea");
const message = document.getElementById("message");
const checkButton = document.getElementById("checkButton");
const resetButton = document.getElementById("resetButton");

let currentPuzzle = null;

function getUrlParameters() {
  return new URLSearchParams(window.location.search);
}

function getPuzzleById(id) {
  return window.puzzles.find(function(puzzle) {
    return String(puzzle.id) === String(id);
  });
}

function sortPuzzlesByTitle(targetPuzzles) {
  return targetPuzzles.slice().sort(function(a, b) {
    return String(a.title).localeCompare(String(b.title), "ja", {
      numeric: true,
      sensitivity: "base"
    });
  });
}

function getPuzzleStorageKey(puzzle) {
  return `cleared_${puzzle.id}`;
}

function markPuzzleAsCleared(puzzle) {
  localStorage.setItem(getPuzzleStorageKey(puzzle), "true");
}

function isPuzzleCleared(puzzle) {
  return localStorage.getItem(getPuzzleStorageKey(puzzle)) === "true";
}

function initializeSearchPage() {
  const mode =
    getUrlParameters().get("mode") === "category"
      ? "category"
      : "all";

  const pageTitle = document.getElementById("searchPageTitle");
  const categorySection = document.getElementById("categorySection");
  const categoryList = document.getElementById("categoryList");
  const puzzleListSection =
    document.getElementById("puzzleListSection");
  const puzzleList = document.getElementById("puzzleList");
  const listTitle = document.getElementById("listTitle");
  const backButton =
    document.getElementById("backToCategoriesButton");

  function showCategories() {
    pageTitle.textContent = "カテゴリから探す";
    categorySection.classList.remove("hidden");
    puzzleListSection.classList.add("hidden");
    categoryList.innerHTML = "";

    categories.forEach(function(category) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "selection-button";

      button.appendChild(createSelectionIcon(category));

      const label = document.createElement("span");
      label.className = "selection-text";
      label.textContent = category.name;
      button.appendChild(label);

      button.addEventListener("click", function() {
        showCategoryPuzzles(category);
      });

      categoryList.appendChild(button);
    });
  }

  function showCategoryPuzzles(category) {
    const targetPuzzles = sortPuzzlesByTitle(
      window.puzzles.filter(function(puzzle) {
        return puzzle.category === category.id;
      })
    );

    categorySection.classList.add("hidden");
    puzzleListSection.classList.remove("hidden");
    backButton.classList.remove("hidden");
    listTitle.textContent = category.name;

    renderPuzzleList(targetPuzzles, puzzleList, {
      from: "category",
      categoryId: category.id
    });
  }

  function showAllPuzzles() {
    pageTitle.textContent = "一覧から探す";
    categorySection.classList.add("hidden");
    puzzleListSection.classList.remove("hidden");
    backButton.classList.add("hidden");
    listTitle.textContent = "クロスワード一覧";

    renderPuzzleList(
      sortPuzzlesByTitle(window.puzzles),
      puzzleList,
      { from: "all", categoryId: "" }
    );
  }

  backButton.addEventListener("click", showCategories);

  if (mode === "category") {
    showCategories();
  } else {
    showAllPuzzles();
  }
}

function renderPuzzleList(targetPuzzles, listElement, options) {
  listElement.innerHTML = "";

  if (targetPuzzles.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-message";
    emptyMessage.textContent = "このカテゴリにはまだ問題がありません。";
    listElement.appendChild(emptyMessage);
    return;
  }

  targetPuzzles.forEach(function(puzzle) {
    const link = document.createElement("a");
    link.className = "selection-button puzzle-link";

    link.appendChild(
      createSelectionIcon(getCategoryById(puzzle.category))
    );

    const label = document.createElement("span");
    label.className = "selection-text";
    label.textContent = puzzle.title;
    link.appendChild(label);

    const url = new URL(
      `play/${puzzle.id}.html`,
      window.location.href
    );
    url.searchParams.set("from", options.from);

    if (options.categoryId) {
      url.searchParams.set("category", options.categoryId);
    }

    link.href = url.pathname + url.search;

    if (isPuzzleCleared(puzzle)) {
      link.classList.add("cleared");
    }

    listElement.appendChild(link);
  });
}

function initializePuzzlePage() {
  const params = getUrlParameters();
  const backLink = document.getElementById("backToSearchLink");

  if (params.get("from") === "category") {
    /* ページ内に書かれた相対パスを保ったままモードだけ変える */
    backLink.href = backLink
      .getAttribute("href")
      .replace("mode=all", "mode=category");
    backLink.setAttribute("aria-label", "カテゴリに戻る");
    backLink.title = "カテゴリに戻る";
  }

  /* 個別ページ（play/XXXXX.html）は body の data-puzzle-id を持つ */
  currentPuzzle = getPuzzleById(
    document.body.dataset.puzzleId || params.get("id")
  );

  if (!currentPuzzle) {
    puzzleTitle.textContent = "問題が見つかりません";
    message.textContent =
      "問題IDか、問題ファイルの読み込みを確認してください。";
    return;
  }

  document.title =
    `${currentPuzzle.title} | かどまつのクロスワード置き場`;

  if (window.CrosswordKeyboard) {
    window.CrosswordKeyboard.initialize();

    /* 英語カテゴリでは英語キーボードに切り替える */
    window.CrosswordKeyboard.setLanguage(
      currentPuzzle.category === "6.english" ? "en" : "ja"
    );
  }

  renderCurrentPuzzle();

  checkButton.addEventListener("click", checkCurrentPuzzleAnswer);
  resetButton.addEventListener("click", resetCurrentPuzzle);

  /* カギ一覧などから盤面（選択中のマス）へ戻るボタン */
  const scrollButton =
    document.getElementById("scrollToBoardButton");

  if (scrollButton) {
    scrollButton.addEventListener("click", function() {
      const target =
        document.querySelector(".cell-wrapper.current-cell") ||
        document.getElementById("crossword");

      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
      }
    });
  }
}

function getCurrentPuzzleHandler() {
  if (!currentPuzzle) return null;
  return window.PuzzleTypes[currentPuzzle.type] || null;
}

function renderCurrentPuzzle() {
  const handler = getCurrentPuzzleHandler();

  if (!handler || typeof handler.render !== "function") {
    message.textContent = "未対応のクロスワードタイプです。";
    return;
  }

  handler.render(currentPuzzle);
}

function checkCurrentPuzzleAnswer() {
  const handler = getCurrentPuzzleHandler();

  if (!handler || typeof handler.check !== "function") {
    message.textContent = "答え合わせに対応していません。";
    return;
  }

  handler.check(currentPuzzle);
}

function resetCurrentPuzzle() {
  const handler = getCurrentPuzzleHandler();

  if (handler && typeof handler.reset === "function") {
    handler.reset(currentPuzzle);
  } else {
    renderCurrentPuzzle();
  }
}

const page = document.body.dataset.page;

if (page === "search") {
  initializeSearchPage();
}

if (page === "puzzle") {
  initializePuzzlePage();
}
