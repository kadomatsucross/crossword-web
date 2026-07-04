(function() {
  const FLICK_DISTANCE = 24;

  const FLICK_KEY_GROUPS = [
    { center: "ア", left: "イ", up: "ウ", right: "エ", down: "オ" },
    { center: "カ", left: "キ", up: "ク", right: "ケ", down: "コ" },
    { center: "サ", left: "シ", up: "ス", right: "セ", down: "ソ" },
    { center: "タ", left: "チ", up: "ツ", right: "テ", down: "ト" },
    { center: "ナ", left: "ニ", up: "ヌ", right: "ネ", down: "ノ" },
    { center: "ハ", left: "ヒ", up: "フ", right: "ヘ", down: "ホ" },
    { center: "マ", left: "ミ", up: "ム", right: "メ", down: "モ" },
    { center: "ヤ", left: "", up: "ユ", right: "", down: "ヨ" },
    { center: "ラ", left: "リ", up: "ル", right: "レ", down: "ロ" },
    { center: "ワ", left: "ヲ", up: "ン", right: "ー", down: "" }
  ];

  /* 50音表と同じ向き（ア〜ワ行を横に並べ、縦に段） */
  const GRID_KANA_ROWS = [
    ["ア", "カ", "サ", "タ", "ナ", "ハ", "マ", "ヤ", "ラ", "ワ"],
    ["イ", "キ", "シ", "チ", "ニ", "ヒ", "ミ", "ユ", "リ", "ヲ"],
    ["ウ", "ク", "ス", "ツ", "ヌ", "フ", "ム", "ヨ", "ル", "ン"],
    ["エ", "ケ", "セ", "テ", "ネ", "ヘ", "メ", "", "レ", "ー"],
    ["オ", "コ", "ソ", "ト", "ノ", "ホ", "モ", "", "ロ", ""]
  ];

  /* 物理キーボード用ローマ字→カタカナ変換表 */
  const ROMAJI_TABLE = {
    a: "ア", i: "イ", u: "ウ", e: "エ", o: "オ",
    ka: "カ", ki: "キ", ku: "ク", ke: "ケ", ko: "コ",
    sa: "サ", si: "シ", shi: "シ", su: "ス", se: "セ", so: "ソ",
    ta: "タ", ti: "チ", chi: "チ", tu: "ツ", tsu: "ツ",
    te: "テ", to: "ト",
    na: "ナ", ni: "ニ", nu: "ヌ", ne: "ネ", no: "ノ",
    ha: "ハ", hi: "ヒ", hu: "フ", fu: "フ", he: "ヘ", ho: "ホ",
    ma: "マ", mi: "ミ", mu: "ム", me: "メ", mo: "モ",
    ya: "ヤ", yu: "ユ", yo: "ヨ",
    ra: "ラ", ri: "リ", ru: "ル", re: "レ", ro: "ロ",
    wa: "ワ", wo: "ヲ", nn: "ン",
    ga: "ガ", gi: "ギ", gu: "グ", ge: "ゲ", go: "ゴ",
    za: "ザ", zi: "ジ", ji: "ジ", zu: "ズ", ze: "ゼ", zo: "ゾ",
    da: "ダ", di: "ヂ", du: "ヅ", de: "デ", do: "ド",
    ba: "バ", bi: "ビ", bu: "ブ", be: "ベ", bo: "ボ",
    pa: "パ", pi: "ピ", pu: "プ", pe: "ペ", po: "ポ",
    vu: "ヴ",
    kya: "キャ", kyu: "キュ", kyo: "キョ",
    sha: "シャ", shu: "シュ", sho: "ショ",
    sya: "シャ", syu: "シュ", syo: "ショ",
    cha: "チャ", chu: "チュ", cho: "チョ",
    tya: "チャ", tyu: "チュ", tyo: "チョ",
    nya: "ニャ", nyu: "ニュ", nyo: "ニョ",
    hya: "ヒャ", hyu: "ヒュ", hyo: "ヒョ",
    mya: "ミャ", myu: "ミュ", myo: "ミョ",
    rya: "リャ", ryu: "リュ", ryo: "リョ",
    gya: "ギャ", gyu: "ギュ", gyo: "ギョ",
    ja: "ジャ", ju: "ジュ", jo: "ジョ",
    jya: "ジャ", jyu: "ジュ", jyo: "ジョ",
    zya: "ジャ", zyu: "ジュ", zyo: "ジョ",
    bya: "ビャ", byu: "ビュ", byo: "ビョ",
    pya: "ピャ", pyu: "ピュ", pyo: "ピョ",
    fa: "ファ", fi: "フィ", fe: "フェ", fo: "フォ",
    va: "ヴァ", vi: "ヴィ", ve: "ヴェ", vo: "ヴォ",
    la: "ァ", li: "ィ", lu: "ゥ", le: "ェ", lo: "ォ",
    xa: "ァ", xi: "ィ", xu: "ゥ", xe: "ェ", xo: "ォ",
    lya: "ャ", lyu: "ュ", lyo: "ョ",
    xya: "ャ", xyu: "ュ", xyo: "ョ",
    ltu: "ッ", xtu: "ッ", ltsu: "ッ"
  };

  /* 英語キーボード（QWERTY配列） */
  const ENGLISH_KEY_ROWS = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["Z", "X", "C", "V", "B", "N", "M"]
  ];

  let handlers = {};
  let initialized = false;
  let language = "ja";
  let activeFlickKey = null;
  let flickStartX = 0;
  let flickStartY = 0;
  let flickPreview = null;
  let romajiBuffer = "";

  function initialize() {
    if (initialized) return;
    initialized = true;

    const closeButton = document.getElementById("closeKeyboardButton");
    const flickButton = document.getElementById("flickModeButton");
    const gridButton = document.getElementById("gridModeButton");

    if (closeButton) {
      closeButton.addEventListener("click", hide);
    }

    if (flickButton) {
      flickButton.addEventListener("click", function() {
        localStorage.setItem("preferredNormalKeyboard", "flick");
        render();
      });
    }

    if (gridButton) {
      gridButton.addEventListener("click", function() {
        localStorage.setItem("preferredNormalKeyboard", "grid");
        render();
      });
    }

    document.addEventListener("keydown", handlePhysicalKey);

    render();
    hide();
  }

  function setHandlers(nextHandlers) {
    handlers = nextHandlers || {};
  }

  /* "en"で英語QWERTY、それ以外はかなキーボード */
  function setLanguage(nextLanguage) {
    language = nextLanguage === "en" ? "en" : "ja";
    romajiBuffer = "";

    if (initialized) {
      render();
    }
  }

  function show(targetElement) {
    const panel = document.getElementById("keyboardPanel");

    if (!panel) return;

    panel.classList.remove("hidden");
    document.body.classList.add("keyboard-open");

    if (targetElement) {
      window.setTimeout(function() {
        scrollTargetAboveKeyboard(targetElement);
      }, 50);
    }
  }

  function hide() {
    const panel = document.getElementById("keyboardPanel");

    if (panel) {
      panel.classList.add("hidden");
    }

    document.body.classList.remove("keyboard-open");
    romajiBuffer = "";
    hideFlickPreview();
  }

  function getMode() {
    const saved = localStorage.getItem("preferredNormalKeyboard");

    if (saved === "flick" || saved === "grid") {
      return saved;
    }

    const touchPrimary = window.matchMedia(
      "(pointer: coarse) and (hover: none)"
    ).matches;

    return touchPrimary ? "flick" : "grid";
  }

  function render() {
    const keyboard = document.getElementById("customKeyboard");
    if (!keyboard) return;

    keyboard.innerHTML = "";

    if (language === "en") {
      keyboard.className = "custom-keyboard english-keyboard";
      updateModeButtons(null);
      renderEnglishKeyboard(keyboard);
      return;
    }

    const mode = getMode();
    keyboard.className = `custom-keyboard ${mode}-keyboard`;

    updateModeButtons(mode);

    if (mode === "flick") {
      renderFlickKeyboard(keyboard);
    } else {
      renderGridKeyboard(keyboard);
      renderControlRow(keyboard);
    }
  }

  function updateModeButtons(mode) {
    const flickButton = document.getElementById("flickModeButton");
    const gridButton = document.getElementById("gridModeButton");
    const modeArea = document.querySelector(".keyboard-mode-area");

    /* 英語ではフリック/50音の切替は意味がないため隠す */
    if (modeArea) {
      modeArea.classList.toggle("hidden", mode === null);
    }

    if (flickButton) {
      flickButton.classList.toggle("selected", mode === "flick");
    }

    if (gridButton) {
      gridButton.classList.toggle("selected", mode === "grid");
    }
  }

  function renderEnglishKeyboard(keyboard) {
    ENGLISH_KEY_ROWS.forEach(function(row, rowIndex) {
      const rowElement = document.createElement("div");
      rowElement.className = `qwerty-row qwerty-row-${rowIndex + 1}`;

      row.forEach(function(char) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "kana-key letter-key";
        button.textContent = char;

        button.addEventListener("click", function() {
          callHandler("input", char);
        });

        rowElement.appendChild(button);
      });

      if (rowIndex === ENGLISH_KEY_ROWS.length - 1) {
        const deleteButton = createControlButton("⌫", function() {
          callHandler("delete");
        });
        deleteButton.classList.add("qwerty-delete");
        rowElement.appendChild(deleteButton);
      }

      keyboard.appendChild(rowElement);
    });

    const controlRow = document.createElement("div");
    controlRow.className = "keyboard-control-row english-control-row";

    controlRow.appendChild(
      createControlButton("←", function() {
        callHandler("previous");
      })
    );

    controlRow.appendChild(
      createControlButton("→", function() {
        callHandler("next");
      })
    );

    keyboard.appendChild(controlRow);
  }

  function renderGridKeyboard(keyboard) {
    GRID_KANA_ROWS.forEach(function(row) {
      const rowElement = document.createElement("div");
      rowElement.className = "kana-grid-row";

      row.forEach(function(char) {
        rowElement.appendChild(createKanaButton(char));
      });

      keyboard.appendChild(rowElement);
    });
  }

  function renderFlickKeyboard(keyboard) {
    const layout = document.createElement("div");
    layout.className = "flick-layout";

    /* スマホ標準の12キー配置。左列=ナビ、右列=削除・長音 */
    const cells = [
      { control: "previous", label: "←" },
      { kana: "ア" },
      { kana: "カ" },
      { kana: "サ" },
      { utility: "delete", label: "削除" },

      { control: "next", label: "→" },
      { kana: "タ" },
      { kana: "ナ" },
      { kana: "ハ" },
      { utility: "input", value: "ー", label: "ー" },

      {},
      { kana: "マ" },
      { kana: "ヤ" },
      { kana: "ラ" },
      {},

      {},
      { utility: "voicing", label: "゛゜" },
      { kana: "ワ" },
      {},
      {}
    ];

    cells.forEach(function(cell) {
      if (cell.kana) {
        const group = FLICK_KEY_GROUPS.find(function(candidate) {
          return candidate.center === cell.kana;
        });

        layout.appendChild(createFlickGroupButton(group));
        return;
      }

      if (cell.control) {
        layout.appendChild(
          createControlButton(cell.label, function() {
            callHandler(cell.control);
          })
        );
        return;
      }

      if (cell.utility) {
        layout.appendChild(
          createUtilityButton(cell.label, function() {
            callHandler(cell.utility, cell.value);
          })
        );
        return;
      }

      const spacer = document.createElement("div");
      spacer.className = "flick-spacer";
      layout.appendChild(spacer);
    });

    keyboard.appendChild(layout);
  }

  function createFlickGroupButton(group) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "flick-key";
    button.textContent = group.center;

    button.addEventListener("pointerdown", function(event) {
      event.preventDefault();

      activeFlickKey = {
        button: button,
        group: group,
        pointerId: event.pointerId,
        direction: "center"
      };

      flickStartX = event.clientX;
      flickStartY = event.clientY;

      button.setPointerCapture(event.pointerId);
      showFlickPreview(button, group, "center");
    });

    button.addEventListener("pointermove", function(event) {
      if (
        !activeFlickKey ||
        activeFlickKey.button !== button ||
        activeFlickKey.pointerId !== event.pointerId
      ) {
        return;
      }

      const direction = getFlickDirection(
        event.clientX - flickStartX,
        event.clientY - flickStartY
      );

      activeFlickKey.direction = direction;
      showFlickPreview(button, group, direction);
    });

    button.addEventListener("pointerup", function(event) {
      if (
        !activeFlickKey ||
        activeFlickKey.button !== button ||
        activeFlickKey.pointerId !== event.pointerId
      ) {
        return;
      }

      const char = group[activeFlickKey.direction];

      hideFlickPreview();
      activeFlickKey = null;

      if (char) {
        callHandler("input", char);
      }
    });

    button.addEventListener("pointercancel", function() {
      hideFlickPreview();
      activeFlickKey = null;
    });

    return button;
  }

  function createUtilityButton(label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "flick-key flick-utility-key";
    button.textContent = label;
    button.addEventListener("click", onClick);
    return button;
  }

  function createKanaButton(char) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "kana-key";
    button.textContent = char;

    if (!char) {
      button.disabled = true;
      button.classList.add("empty-key");
      return button;
    }

    button.addEventListener("click", function() {
      callHandler("input", char);
    });

    return button;
  }

  function renderControlRow(keyboard) {
    const row = document.createElement("div");
    row.className = "keyboard-control-row";

    row.appendChild(
      createControlButton("←", function() {
        callHandler("previous");
      })
    );

    row.appendChild(
      createControlButton("→", function() {
        callHandler("next");
      })
    );

    row.appendChild(
      createControlButton("゛", function() {
        callHandler("voicing");
      })
    );

    row.appendChild(
      createControlButton("゜", function() {
        callHandler("handVoicing");
      })
    );

    row.appendChild(
      createControlButton("削除", function() {
        callHandler("delete");
      })
    );

    keyboard.appendChild(row);
  }

  function createControlButton(label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "keyboard-control-key";
    button.textContent = label;
    button.addEventListener("click", onClick);
    return button;
  }

  function callHandler(name, value) {
    if (typeof handlers[name] === "function") {
      handlers[name](value);
    }
  }

  /* ===== 物理キーボード（ローマ字）入力 ===== */

  function handlePhysicalKey(event) {
    if (event.key === "Escape") {
      hide();
      return;
    }

    const panel = document.getElementById("keyboardPanel");
    if (!panel || panel.classList.contains("hidden")) return;

    if (event.ctrlKey || event.metaKey || event.altKey) return;

    /* メモ欄などへの通常入力は妨げない */
    const target = event.target;
    if (
      target &&
      (target.tagName === "TEXTAREA" ||
        (target.tagName === "INPUT" &&
          !target.classList.contains("cell") &&
          !target.classList.contains("final-word-input")))
    ) {
      return;
    }

    const key = event.key;

    if (key === "Backspace") {
      event.preventDefault();

      if (romajiBuffer) {
        romajiBuffer = romajiBuffer.slice(0, -1);
      } else {
        callHandler("delete");
      }
      return;
    }

    if (key === "Delete") {
      event.preventDefault();
      romajiBuffer = "";
      callHandler("delete");
      return;
    }

    if (key === "ArrowLeft" || key === "ArrowUp") {
      event.preventDefault();
      flushPendingN();
      callHandler("previous");
      return;
    }

    if (key === "ArrowRight" || key === "ArrowDown") {
      event.preventDefault();
      flushPendingN();
      callHandler("next");
      return;
    }

    if (key === "Enter") {
      event.preventDefault();
      flushPendingN();
      return;
    }

    if (language === "ja" && (key === "-" || key === "ー")) {
      event.preventDefault();
      flushPendingN();
      emitKana("ー");
      return;
    }

    if (/^[a-zA-Z]$/.test(key)) {
      event.preventDefault();

      /* 英語はローマ字変換せず大文字でそのまま入力 */
      if (language === "en") {
        emitKana(key.toUpperCase());
        return;
      }

      romajiBuffer += key.toLowerCase();
      consumeRomajiBuffer();
    }
  }

  function consumeRomajiBuffer() {
    while (romajiBuffer.length > 0) {
      if (ROMAJI_TABLE[romajiBuffer]) {
        emitKana(ROMAJI_TABLE[romajiBuffer]);
        romajiBuffer = "";
        return;
      }

      /* まだ変換候補の途中なら次のキーを待つ */
      if (isRomajiPrefix(romajiBuffer)) return;

      /* 促音: kk → ッ + k */
      if (
        romajiBuffer.length >= 2 &&
        romajiBuffer[0] === romajiBuffer[1] &&
        romajiBuffer[0] !== "n" &&
        /[bcdfghjklmpqrstvwxyz]/.test(romajiBuffer[0])
      ) {
        emitKana("ッ");
        romajiBuffer = romajiBuffer.slice(1);
        continue;
      }

      /* 撥音: n + 子音 → ン */
      if (romajiBuffer[0] === "n") {
        emitKana("ン");
        romajiBuffer = romajiBuffer.slice(1);
        continue;
      }

      /* 変換できない先頭文字は捨てる */
      romajiBuffer = romajiBuffer.slice(1);
    }
  }

  /* IMEと同様、保留中の単独nをンとして確定する */
  function flushPendingN() {
    if (romajiBuffer === "n") {
      emitKana("ン");
    }

    romajiBuffer = "";
  }

  function isRomajiPrefix(text) {
    return Object.keys(ROMAJI_TABLE).some(function(key) {
      return key.length > text.length && key.indexOf(text) === 0;
    });
  }

  function emitKana(text) {
    Array.from(text).forEach(function(char) {
      callHandler("input", char);
    });
  }

  function getFlickDirection(dx, dy) {
    if (Math.abs(dx) < FLICK_DISTANCE && Math.abs(dy) < FLICK_DISTANCE) {
      return "center";
    }

    if (Math.abs(dx) > Math.abs(dy)) {
      return dx < 0 ? "left" : "right";
    }

    return dy < 0 ? "up" : "down";
  }

  function showFlickPreview(button, group, selectedDirection) {
    hideFlickPreview();

    const preview = document.createElement("div");
    preview.className = "flick-preview";

    ["center", "left", "up", "right", "down"].forEach(function(direction) {
      const item = document.createElement("span");
      item.className = `flick-preview-${direction}`;
      item.textContent = group[direction];

      if (!group[direction]) {
        item.classList.add("empty");
      }

      if (direction === selectedDirection && group[direction]) {
        item.classList.add("selected");
      }

      preview.appendChild(item);
    });

    document.body.appendChild(preview);

    const rect = button.getBoundingClientRect();
    preview.style.left = `${rect.left + rect.width / 2}px`;
    preview.style.top = `${rect.top + rect.height / 2}px`;

    flickPreview = preview;
  }

  function hideFlickPreview() {
    if (flickPreview) {
      flickPreview.remove();
      flickPreview = null;
    }
  }

  function scrollTargetAboveKeyboard(target) {
    const panel = document.getElementById("keyboardPanel");

    if (!panel || panel.classList.contains("hidden")) {
      return;
    }

    const targetRect = target.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();

    if (targetRect.bottom > panelRect.top - 16) {
      window.scrollBy({
        top: targetRect.bottom - panelRect.top + 32,
        behavior: "smooth"
      });
    }
  }

  window.CrosswordKeyboard = {
    initialize: initialize,
    setHandlers: setHandlers,
    setLanguage: setLanguage,
    show: show,
    hide: hide
  };
})();
