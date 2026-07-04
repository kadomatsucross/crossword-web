window.PuzzleTypes = window.PuzzleTypes || {};

/*
 * 立体クロスワード（type: "cube"）
 *
 * 座標系（すべて1始まり）:
 *   x: 左→右 / y: 手前(1)→奥(3) / z: 下(1)→上(3)
 *   1層目 = 最上層（z=size）として表示する。
 *
 * データの grid は「上の層から」記述する:
 *   grid[0] = z=size の層、各層は先頭行が y=size、先頭列が x=1。
 *
 * 語の読み方向:
 *   x語 = x1→x3（左→右） / y語 = y3→y1（奥→手前） / z語 = z3→z1（上→下）
 *
 * 入力値は座標キー "x,y,z" で一元管理するため、
 * どの平面・層を表示していても同じマスには同じ文字が反映される。
 */
(function() {
  let puzzle = null;
  let size = 3;
  let values = {};
  let plane = "xy";
  let slice = 3;
  let activeWord = null;
  let currentCell = null;
  let memoSaveTimer = null;

  const DIRECTION_LABELS = {
    x: "ヨコ（x方向）",
    y: "タテ（y方向）",
    z: "上下（z方向）"
  };

  function axisValues(descending) {
    const list = [];

    for (let value = 1; value <= size; value += 1) {
      list.push(value);
    }

    if (descending) {
      list.reverse();
    }

    return list;
  }

  function layerName(z) {
    return `${size - z + 1}層目`;
  }

  function getViewConfig(planeName) {
    if (planeName === "xy") {
      return {
        label: "xy平面",
        sliceAxis: "z",
        sliceValues: axisValues(true),
        sliceLabel: layerName,
        colAxis: "x",
        colValues: axisValues(false),
        rowAxis: "y",
        rowValues: axisValues(true)
      };
    }

    if (planeName === "zx") {
      return {
        label: "zx平面",
        sliceAxis: "y",
        sliceValues: axisValues(true),
        sliceLabel: function(y) {
          return `y=${y}`;
        },
        colAxis: "x",
        colValues: axisValues(false),
        rowAxis: "z",
        rowValues: axisValues(true)
      };
    }

    return {
      label: "yz平面",
      sliceAxis: "x",
      sliceValues: axisValues(false),
      sliceLabel: function(x) {
        return `x=${x}`;
      },
      colAxis: "y",
      colValues: axisValues(true),
      rowAxis: "z",
      rowValues: axisValues(true)
    };
  }

  function coordKey(cell) {
    return `${cell.x},${cell.y},${cell.z}`;
  }

  function answerAt(cell) {
    return puzzle.grid[size - cell.z][size - cell.y][cell.x - 1];
  }

  function wordCells(dir, fixed) {
    const cells = [];

    if (dir === "x") {
      axisValues(false).forEach(function(x) {
        cells.push({ x: x, y: fixed.y, z: fixed.z });
      });
    } else if (dir === "y") {
      axisValues(true).forEach(function(y) {
        cells.push({ x: fixed.x, y: y, z: fixed.z });
      });
    } else {
      axisValues(true).forEach(function(z) {
        cells.push({ x: fixed.x, y: fixed.y, z: z });
      });
    }

    return cells.filter(function(cell) {
      return answerAt(cell) !== null;
    });
  }

  function wordLabel(dir, fixed) {
    if (dir === "x") {
      return `${layerName(fixed.z)}・y${fixed.y}`;
    }

    if (dir === "y") {
      return `${layerName(fixed.z)}・x${fixed.x}`;
    }

    return `x${fixed.x}・y${fixed.y}`;
  }

  function findClue(dir, fixed) {
    const list = (puzzle.clues && puzzle.clues[dir]) || [];

    const entry = list.find(function(candidate) {
      return ["x", "y", "z"].every(function(axis) {
        return (
          candidate[axis] === undefined ||
          fixed[axis] === undefined ||
          candidate[axis] === fixed[axis]
        );
      });
    });

    return entry && entry.clue ? entry.clue : "";
  }

  /* ===== 描画 ===== */

  function render(targetPuzzle) {
    puzzle = targetPuzzle;
    size = puzzle.size;
    values = {};
    plane = "xy";
    slice = size;
    activeWord = null;
    currentCell = null;

    puzzleTitle.textContent = puzzle.title;
    message.textContent = "";

    renderDescription();

    const keywordPanel = document.getElementById("keywordPanel");
    if (keywordPanel) {
      keywordPanel.classList.add("hidden");
    }

    crossword.style.display = "block";
    renderView();
    renderAllClues();
    setupMemo();
    updateActiveClueDisplay();

    if (window.CrosswordKeyboard) {
      window.CrosswordKeyboard.hide();
    }
  }

  function renderDescription() {
    const descriptionArea =
      document.getElementById("puzzleDescription");

    if (!descriptionArea) return;

    descriptionArea.innerHTML = "";

    if (!puzzle.description) {
      descriptionArea.classList.add("hidden");
      return;
    }

    const heading = document.createElement("h2");
    heading.textContent = "立体クロスワードとは？";

    const text = document.createElement("p");
    text.textContent = puzzle.description;

    descriptionArea.appendChild(heading);
    descriptionArea.appendChild(text);
    descriptionArea.classList.remove("hidden");
  }

  /* 平面タブ・層タブ・盤面・この面のカギを描画 */
  function renderView() {
    const view = getViewConfig(plane);

    crossword.innerHTML = "";

    /* 平面タブ */
    const planeTabs = document.createElement("div");
    planeTabs.className = "cube-tabs";

    ["xy", "zx", "yz"].forEach(function(planeName) {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "cube-tab";
      tab.textContent = getViewConfig(planeName).label;
      tab.classList.toggle("selected", planeName === plane);

      tab.addEventListener("click", function() {
        if (plane === planeName) return;
        plane = planeName;
        slice = getViewConfig(planeName).sliceValues[0];
        renderView();
        updateActiveClueDisplay();
      });

      planeTabs.appendChild(tab);
    });

    crossword.appendChild(planeTabs);

    /* 層タブ */
    const sliceTabs = document.createElement("div");
    sliceTabs.className = "cube-tabs";

    view.sliceValues.forEach(function(value) {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "cube-tab";
      tab.textContent = view.sliceLabel(value);
      tab.classList.toggle("selected", value === slice);

      tab.addEventListener("click", function() {
        if (slice === value) return;
        slice = value;
        renderView();
        updateActiveClueDisplay();
      });

      sliceTabs.appendChild(tab);
    });

    crossword.appendChild(sliceTabs);

    /* 盤面 */
    const grid = document.createElement("div");
    grid.className = "cube-grid";
    grid.style.gridTemplateColumns =
      `repeat(${size}, max-content)`;

    view.rowValues.forEach(function(rowValue) {
      view.colValues.forEach(function(colValue) {
        const cell = {};
        cell[view.sliceAxis] = slice;
        cell[view.rowAxis] = rowValue;
        cell[view.colAxis] = colValue;

        if (answerAt(cell) === null) {
          const blackCell = document.createElement("div");
          blackCell.className = "black";
          grid.appendChild(blackCell);
          return;
        }

        const wrapper = document.createElement("div");
        wrapper.className = "cell-wrapper";
        wrapper.dataset.coord = coordKey(cell);

        const coordLabel = document.createElement("span");
        coordLabel.className = "cell-coord";
        coordLabel.textContent = coordKey(cell);
        wrapper.appendChild(coordLabel);

        const input = document.createElement("input");
        input.className = "cell";
        input.readOnly = true;
        input.inputMode = "none";
        input.maxLength = 1;
        input.dataset.coord = coordKey(cell);
        input.value = values[coordKey(cell)] || "";

        input.addEventListener("click", function() {
          selectCell(cell, view);
          openKeyboard(input);
        });

        wrapper.appendChild(input);
        grid.appendChild(wrapper);
      });
    });

    crossword.appendChild(grid);

    /* この面のカギ */
    crossword.appendChild(buildViewClues(view));

    updateSelectionUI();
  }

  function buildViewClues(view) {
    const box = document.createElement("div");
    box.className = "cube-view-clues";

    const heading = document.createElement("h3");
    heading.textContent =
      `この面のカギ（${view.label}・${view.sliceLabel(slice)}）`;
    box.appendChild(heading);

    /* ヨコ方向（列方向の語）と タテ方向（行方向の語） */
    [
      { dir: view.colAxis, fixedAxis: view.rowAxis, values: view.rowValues },
      { dir: view.rowAxis, fixedAxis: view.colAxis, values: view.colValues }
    ].forEach(function(group) {
      const title = document.createElement("h4");
      title.textContent = DIRECTION_LABELS[group.dir];
      box.appendChild(title);

      const list = document.createElement("ul");

      group.values.forEach(function(value) {
        const fixed = {};
        fixed[view.sliceAxis] = slice;
        fixed[group.fixedAxis] = value;

        list.appendChild(createClueItem(group.dir, fixed));
      });

      box.appendChild(list);
    });

    return box;
  }

  /* カギ一覧（全方向） */
  function renderAllClues() {
    const hintsBox = document.getElementById("hintsBox");
    if (!hintsBox) return;

    hintsBox.innerHTML = "";

    const heading = document.createElement("h2");
    heading.textContent = "カギ一覧";
    hintsBox.appendChild(heading);

    const columns = document.createElement("div");
    columns.className = "cube-hint-columns";

    [
      { dir: "x", entries: allWordFixes("x") },
      { dir: "y", entries: allWordFixes("y") },
      { dir: "z", entries: allWordFixes("z") }
    ].forEach(function(group) {
      const section = document.createElement("section");

      const title = document.createElement("h3");
      title.textContent = DIRECTION_LABELS[group.dir];
      section.appendChild(title);

      const list = document.createElement("ul");

      group.entries.forEach(function(fixed) {
        list.appendChild(createClueItem(group.dir, fixed));
      });

      section.appendChild(list);
      columns.appendChild(section);
    });

    hintsBox.appendChild(columns);
  }

  function allWordFixes(dir) {
    const fixes = [];

    if (dir === "x") {
      axisValues(true).forEach(function(z) {
        axisValues(true).forEach(function(y) {
          fixes.push({ y: y, z: z });
        });
      });
    } else if (dir === "y") {
      axisValues(true).forEach(function(z) {
        axisValues(false).forEach(function(x) {
          fixes.push({ x: x, z: z });
        });
      });
    } else {
      axisValues(true).forEach(function(y) {
        axisValues(false).forEach(function(x) {
          fixes.push({ x: x, y: y });
        });
      });
    }

    return fixes;
  }

  function createClueItem(dir, fixed) {
    const item = document.createElement("li");
    item.dataset.dir = dir;
    item.dataset.fixed = JSON.stringify(fixed);

    const clue = findClue(dir, fixed);
    const label = `【${wordLabel(dir, fixed)}】`;

    if (clue) {
      item.textContent = `${label} ${clue}`;
    } else {
      item.textContent = `${label} （カギ未設定）`;
      item.classList.add("clue-missing");
    }

    item.addEventListener("click", function() {
      jumpToWord(dir, fixed);
    });

    return item;
  }

  /* ===== 選択・移動 ===== */

  function selectCell(cell, view) {
    const sameCell =
      currentCell && coordKey(currentCell) === coordKey(cell);

    let dir;

    if (sameCell && activeWord) {
      /* 同じマスをタップしたら向きを切り替える */
      dir =
        activeWord.dir === view.colAxis
          ? view.rowAxis
          : view.colAxis;
    } else {
      dir = view.colAxis;
    }

    setActiveWord(dir, cell);
    currentCell = cell;
    updateSelectionUI();
    updateActiveClueDisplay();
  }

  function setActiveWord(dir, cell) {
    const fixed = {};

    ["x", "y", "z"].forEach(function(axis) {
      if (axis !== dir) {
        fixed[axis] = cell[axis];
      }
    });

    activeWord = {
      dir: dir,
      fixed: fixed,
      cells: wordCells(dir, fixed)
    };
  }

  function jumpToWord(dir, fixed) {
    /* その語が見える平面・層に切り替える */
    if (dir === "z") {
      plane = "zx";
      slice = fixed.y;
    } else {
      plane = "xy";
      slice = fixed.z;
    }

    activeWord = {
      dir: dir,
      fixed: fixed,
      cells: wordCells(dir, fixed)
    };

    const firstEmpty =
      activeWord.cells.find(function(cell) {
        return !values[coordKey(cell)];
      }) || activeWord.cells[0];

    currentCell = firstEmpty;

    renderView();
    updateActiveClueDisplay();

    const input = getInputByCoord(currentCell);

    if (input) {
      openKeyboard(input);
    }
  }

  function moveCurrentCell(offset) {
    if (!activeWord || !currentCell) return;

    const index = activeWord.cells.findIndex(function(cell) {
      return coordKey(cell) === coordKey(currentCell);
    });

    const nextIndex = index + offset;

    if (nextIndex < 0 || nextIndex >= activeWord.cells.length) {
      return;
    }

    currentCell = activeWord.cells[nextIndex];
    updateSelectionUI();
  }

  /* ===== 入力 ===== */

  function openKeyboard(target) {
    if (!window.CrosswordKeyboard) return;

    window.CrosswordKeyboard.setHandlers({
      input: inputCharacter,
      delete: deleteCharacter,
      previous: function() {
        moveCurrentCell(-1);
      },
      next: function() {
        moveCurrentCell(1);
      },
      voicing: cycleVoicing,
      handVoicing: applyHandVoicing
    });

    window.CrosswordKeyboard.show(target);
  }

  function setValue(cell, char) {
    values[coordKey(cell)] = char;

    const input = getInputByCoord(cell);

    if (input) {
      input.value = char;
    }
  }

  function inputCharacter(char) {
    if (!currentCell) return;

    setValue(currentCell, char);
    moveCurrentCell(1);
  }

  function deleteCharacter() {
    if (!currentCell) return;

    if (values[coordKey(currentCell)]) {
      setValue(currentCell, "");
      return;
    }

    moveCurrentCell(-1);
    setValue(currentCell, "");
  }

  function cycleVoicing() {
    transformCurrentCharacter({
      カ: "ガ", ガ: "カ",
      キ: "ギ", ギ: "キ",
      ク: "グ", グ: "ク",
      ケ: "ゲ", ゲ: "ケ",
      コ: "ゴ", ゴ: "コ",
      サ: "ザ", ザ: "サ",
      シ: "ジ", ジ: "シ",
      ス: "ズ", ズ: "ス",
      セ: "ゼ", ゼ: "セ",
      ソ: "ゾ", ゾ: "ソ",
      タ: "ダ", ダ: "タ",
      チ: "ヂ", ヂ: "チ",
      ツ: "ヅ", ヅ: "ツ",
      テ: "デ", デ: "テ",
      ト: "ド", ド: "ト",
      ハ: "バ", バ: "パ", パ: "ハ",
      ヒ: "ビ", ビ: "ピ", ピ: "ヒ",
      フ: "ブ", ブ: "プ", プ: "フ",
      ヘ: "ベ", ベ: "ペ", ペ: "ヘ",
      ホ: "ボ", ボ: "ポ", ポ: "ホ",
      ウ: "ヴ", ヴ: "ウ"
    });
  }

  function applyHandVoicing() {
    transformCurrentCharacter({
      ハ: "パ", バ: "パ",
      ヒ: "ピ", ビ: "ピ",
      フ: "プ", ブ: "プ",
      ヘ: "ペ", ベ: "ペ",
      ホ: "ポ", ボ: "ポ"
    });
  }

  function transformCurrentCharacter(map) {
    if (!currentCell) return;

    let target = currentCell;

    /*
     * 入力直後はカーソルが次のマスに進んでいるため、
     * 現在マスが空なら直前のマスに適用する（スマホIMEと同じ挙動）
     */
    if (!values[coordKey(target)] && activeWord) {
      const index = activeWord.cells.findIndex(function(cell) {
        return coordKey(cell) === coordKey(target);
      });

      if (index > 0) {
        const previous = activeWord.cells[index - 1];

        if (values[coordKey(previous)]) {
          target = previous;
        }
      }
    }

    const current = values[coordKey(target)];

    if (current && map[current]) {
      setValue(target, map[current]);
    }
  }

  /* ===== 表示更新 ===== */

  function getInputByCoord(cell) {
    return document.querySelector(
      `.cell[data-coord="${coordKey(cell)}"]`
    );
  }

  function updateSelectionUI() {
    document
      .querySelectorAll("#crossword .cell-wrapper")
      .forEach(function(wrapper) {
        wrapper.classList.remove("active-clue", "current-cell");
      });

    document
      .querySelectorAll(".cube-view-clues li, #hintsBox li")
      .forEach(function(item) {
        item.classList.remove("selected-clue");
      });

    if (activeWord) {
      activeWord.cells.forEach(function(cell) {
        const wrapper = document.querySelector(
          `.cell-wrapper[data-coord="${coordKey(cell)}"]`
        );

        if (wrapper) {
          wrapper.classList.add("active-clue");
        }
      });

      const fixedJson = JSON.stringify(activeWord.fixed);

      document
        .querySelectorAll(".cube-view-clues li, #hintsBox li")
        .forEach(function(item) {
          if (
            item.dataset.dir === activeWord.dir &&
            item.dataset.fixed === fixedJson
          ) {
            item.classList.add("selected-clue");
          }
        });
    }

    if (currentCell) {
      const wrapper = document.querySelector(
        `.cell-wrapper[data-coord="${coordKey(currentCell)}"]`
      );

      if (wrapper) {
        wrapper.classList.add("current-cell");
      }
    }
  }

  function updateActiveClueDisplay() {
    const display =
      document.getElementById("activeClueDisplay");

    if (!display) return;

    if (!activeWord) {
      display.textContent = "マスまたはカギを選択してください";
      return;
    }

    const clue = findClue(activeWord.dir, activeWord.fixed);

    display.textContent =
      `${DIRECTION_LABELS[activeWord.dir]}` +
      `【${wordLabel(activeWord.dir, activeWord.fixed)}】` +
      `　${clue || "（カギ未設定）"}`;
  }

  /* ===== 判定 ===== */

  function check() {
    let allCorrect = true;

    axisValues(false).forEach(function(z) {
      axisValues(false).forEach(function(y) {
        axisValues(false).forEach(function(x) {
          const cell = { x: x, y: y, z: z };
          const answer = answerAt(cell);

          if (answer === null) return;

          const correct = values[coordKey(cell)] === answer;

          if (!correct) {
            allCorrect = false;
          }

          const wrapper = document.querySelector(
            `.cell-wrapper[data-coord="${coordKey(cell)}"]`
          );

          if (wrapper) {
            wrapper.classList.toggle("correct", correct);
            wrapper.classList.toggle("incorrect", !correct);
          }
        });
      });
    });

    if (allCorrect) {
      markPuzzleAsCleared(puzzle);
      message.textContent = "正解です！立体クロスワード完成！";
    } else {
      message.textContent =
        "まだ間違いがあります。（判定は全ての層に対して行われます）";
    }
  }

  function reset(targetPuzzle) {
    render(targetPuzzle);
  }

  /* ===== メモ ===== */

  function setupMemo() {
    const memo = document.getElementById("userMemo");
    const clearButton =
      document.getElementById("clearMemoButton");
    const status =
      document.getElementById("memoSaveStatus");

    if (!memo || !clearButton || !status) return;

    const key = `cubeMemo_${puzzle.category}_${puzzle.id}`;

    memo.value = localStorage.getItem(key) || "";
    status.textContent = memo.value ? "保存済み" : "";

    memo.oninput = function() {
      status.textContent = "保存中…";
      clearTimeout(memoSaveTimer);

      memoSaveTimer = setTimeout(function() {
        localStorage.setItem(key, memo.value);
        status.textContent = "保存済み";
      }, 300);
    };

    clearButton.onclick = function() {
      memo.value = "";
      localStorage.removeItem(key);
      status.textContent = "メモを消去しました";
    };
  }

  window.PuzzleTypes.cube = {
    render: render,
    check: check,
    reset: reset
  };
})();
