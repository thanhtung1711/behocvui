/* =========================================================================
   ENGINE môn Khám phá (window.ScienceEngine) — sinh câu hỏi + vẽ câu hỏi + lời
   giải thích. NỘI DUNG nằm ở js/science-data.js (window.SCIENCE_DATA).
   Môn An toàn giao thông (js/traffic-data.js) cũng dùng engine này.
   Cùng giao diện với MathEngine, VietEngine: buildBank(topic),
   render(question, topic, playArea, ui) → trả về câu để đọc to.
   -------------------------------------------------------------------------
   Kiểu hỏi (cách ghi nội dung: xem đầu file science-data.js):
     "pick"  : "Con vật nào biết bay?" → chọn 1 trong 3 hình (có tên)
     "gap"   : chuỗi thiếu 1 chỗ (cỏ → ? → cáo) → chọn 1 trong 3 hình
     "quiz"  : câu soạn sẵn, 3 lựa chọn chữ
     "sort"  : xếp hình vào 2 nhóm, rồi bấm "Xong". Hình đang chọn có viền
               cam; chạm nhóm → hình vào nhóm; chạm hình trong nhóm → lấy ra.
               Mẫu giáo (ui.readGroups): chạm nhóm → đọc tên nhóm, đọc hết
               hình mới vào nhóm
     "order" : chạm hình theo thứ tự đúng (3–4 bước), rồi bấm "Xong"; chạm ô
               đã xếp → lấy ra
   ========================================================================= */
(function () {
  "use strict";

  /** @type {any} */
  let ui = null; // hàm dùng chung do game.js truyền vào

  const READ_GROUP_LIMIT_MS = 5000; // giọng đọc bị kẹt → vẫn cho hình vào nhóm

  /* ---------- Tiện ích ---------- */
  /** @param {string} text */
  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  /** @param {string} text */
  function capitalize(text) { return text.charAt(0).toUpperCase() + text.slice(1); }
  /** @param {string} text @returns {number} */
  function hashText(text) {
    let hash = 5381;
    for (let i = 0; i < text.length; i++) hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
    return hash;
  }
  /** Thứ tự cố định theo mã băm (câu hỏi luôn giống nhau) @param {string[]} list @param {string} seed @returns {string[]} */
  function stableOrder(list, seed) {
    return list.slice().sort((a, b) => hashText(seed + a) - hashText(seed + b) || (a < b ? -1 : 1));
  }
  /** @param {any} topic @param {string} word */
  function itemOf(topic, word) {
    const item = topic.items.find((/** @type {any} */ candidate) => candidate.word === word);
    if (!item) throw new Error("không có “" + word + "” trong items");
    return item;
  }
  /** Hình + tên (từ không có hình thì chỉ có tên) @param {any} topic @param {string} word @returns {string} */
  function pictureHtml(topic, word) {
    const item = itemOf(topic, word);
    const name = '<span class="kp-name">' + escapeHtml(word) + "</span>";
    if (!item.emoji && !item.image) return name;
    // noName: tên sẽ lộ đáp án (vd biển báo) → chỉ hiện hình
    return '<span class="kp-pic">' + ui.emojiHtml(item.emoji, item.image) + "</span>" + (item.noName ? "" : name);
  }
  /** "cỏ là thức ăn của thỏ, thỏ là thức ăn của cáo" @param {string[]} list @param {string} link */
  function linkedText(list, link) {
    return list.slice(1).map((word, i) => escapeHtml(list[i]) + " " + link + " " + escapeHtml(word)).join(", ");
  }

  /* ---------- Vẽ ---------- */
  /** @param {string} tag @param {string} className @param {string} [html] @returns {HTMLElement} */
  function element(tag, className, html) {
    const node = document.createElement(tag);
    if (tag === "button") /** @type {HTMLButtonElement} */ (node).type = "button";
    node.className = className;
    if (html) node.innerHTML = html;
    return node;
  }
  /** @param {HTMLElement} playArea @param {string} prompt */
  function makeCard(playArea, prompt) {
    const card = element("div", "q-card", '<div class="q-prompt">' + escapeHtml(prompt) + "</div>");
    playArea.appendChild(card);
    return card;
  }
  /** 3 nút lựa chọn @param {HTMLElement} card @param {string[]} options @param {string} answer
   *  @param {(option: string) => string} html @param {boolean} pictures @param {(chosen: string) => string} explain */
  function addChoices(card, options, answer, html, pictures, explain) {
    const list = element("div", pictures ? "pick-images" : "match-options kp-texts");
    /** @type {string[]} */
    const shuffled = ui.shuffle(options);
    const buttons = shuffled.map((option) => {
      const button = element("button", pictures ? "pick-image kp-choice" : "match-option", html(option));
      list.appendChild(button);
      return button;
    });
    const answerButton = buttons[shuffled.indexOf(answer)];
    buttons.forEach((button, i) => button.addEventListener("click", () => {
      const correct = shuffled[i] === answer;
      ui.answerQuestion({ correct, chosen: button, answer: answerButton, explanation: correct ? "" : explain(shuffled[i]) });
    }));
    card.appendChild(list);
  }
  /** Nút "Xong", ẩn tới khi xếp đủ @param {() => void} onDone */
  function doneButton(onDone) {
    const button = element("button", "btn-primary spell-done", "Xong ✔");
    button.hidden = true;
    button.addEventListener("click", onDone);
    return button;
  }

  /* ---------- Sinh câu hỏi ---------- */
  /** @type {Record<string, (topic: any) => any[]>} */
  const GENERATORS = {
    "pick": (topic) => (topic.picks || []).flatMap((/** @type {any} */ pick) => pick.yes.map((/** @type {string} */ word) =>
      ({ key: pick.q + word, word, answer: word, pick, wrong: stableOrder(pick.no, pick.q + word).slice(0, 2) }))),
    "gap": (topic) => (topic.gaps || []).map((/** @type {any} */ gap) =>
      ({ key: gap.list.join(">") + ":" + gap.answer, word: gap.answer, gap })),
    "quiz": (topic) => (topic.quiz || []).map((/** @type {any} */ quiz) => ({ key: quiz.q, word: quiz.answer, quiz })),
    // mỗi câu lấy số hình bằng nhau từ 2 nhóm, không trùng hình giữa các câu
    "sort": (topic) => (topic.sorts || []).flatMap((/** @type {any} */ sort) => {
      const perGroup = (topic.sortSize || 4) / 2;
      const names = Object.keys(sort.groups);
      const pools = names.map((name) => stableOrder(sort.groups[name], sort.q));
      const rounds = Math.floor(Math.min(...pools.map((pool) => pool.length)) / perGroup);
      return Array.from({ length: rounds }, (_, round) => {
        const parts = pools.map((pool) => pool.slice(round * perGroup, (round + 1) * perGroup));
        return { key: sort.q + round, word: sort.q + round, sort, names, parts };
      });
    }),
    "order": (topic) => (topic.orders || []).flatMap((/** @type {any} */ order) => order.lists.map((/** @type {string[]} */ list) =>
      ({ key: order.q + list.join(">"), word: list.join(">"), order, list })))
  };

  /* ---------- Vẽ câu hỏi ---------- */
  /** @type {Record<string, (playArea: HTMLElement, p: any, topic: any) => string>} */
  /** Ô giữ chỗ quả địa cầu 3D (js/solid3d.js tự vẽ vào)
   *  @param {string} figure "globe" hoặc "globe-<equator|vietnam|zones|daynight>"
   *  @param {string} sizeClass @param {string} fallbackHtml */
  function globeHtml(figure, sizeClass, fallbackHtml) {
    return '<span class="solid3d ' + sizeClass + '" data-solid3d="globe" data-highlight="' +
      escapeHtml(figure.replace(/^globe-?/, "")) + '">' + fallbackHtml + "</span>";
  }

  const RENDERERS = {
    "pick": (playArea, p, topic) => {
      const card = makeCard(playArea, p.pick.q);
      addChoices(card, [p.answer].concat(p.wrong), p.answer, (word) => pictureHtml(topic, word), true, (chosen) =>
        escapeHtml(p.pick.why) + " Ở đây, đáp án là <b>" + escapeHtml(p.answer) + "</b>, không phải " + escapeHtml(chosen) + ".");
      return p.pick.q;
    },

    "gap": (playArea, p, topic) => {
      const { list, answer, wrong } = p.gap;
      const prompt = topic.gapPrompt;
      const card = makeCard(playArea, prompt);
      card.appendChild(element("div", "kp-chain", list.map((/** @type {string} */ word) =>
        word === "?" ? '<span class="kp-step kp-step--blank">?</span>' : '<span class="kp-step">' + pictureHtml(topic, word) + "</span>")
        .join('<span class="kp-arrow">→</span>')));
      const full = list.map((/** @type {string} */ word) => word === "?" ? answer : word);
      addChoices(card, [answer].concat(wrong), answer, (word) => pictureHtml(topic, word), true, () =>
        capitalize(linkedText(full, topic.gapLink)) + ". Chỗ còn thiếu là <b>" + escapeHtml(answer) + "</b>.");
      return prompt;
    },

    "quiz": (playArea, p) => {
      const { q, emoji, image, answer, wrong, why, figure, whyFigure } = p.quiz;
      const card = makeCard(playArea, q);
      if (figure) {
        // quả địa cầu xoay được; máy không có 3D thì hiện ảnh emoji bên trong
        card.appendChild(element("div", "q-figure", globeHtml(figure, "solid3d--prompt has-fallback",
          '<span class="q-emoji q-emoji--small">' + ui.emojiHtml(emoji || "🌍") + "</span>")));
      } else if (emoji || image) {
        card.appendChild(element("div", "q-emoji q-emoji--small", ui.emojiHtml(emoji || "", image)));
      }
      addChoices(card, [answer].concat(wrong), answer, escapeHtml, false, () =>
        (whyFigure ? globeHtml(whyFigure, "solid3d--mid", "") : "") + escapeHtml(why));
      return q;
    },

    "sort": (playArea, p, topic) => {
      const { sort, names, parts } = p;
      const card = makeCard(playArea, sort.q);
      card.appendChild(element("div", "q-hint", "Chạm hình, rồi chạm nhóm"));
      const board = element("div", "kp-sort");
      const tray = element("div", "kp-tray");
      const buckets = names.map((/** @type {string} */ name, /** @type {number} */ i) =>
        element("div", "kp-bucket kp-bucket--" + i, '<div class="kp-bucket__name">' + escapeHtml(name) + "</div>"));
      const words = ui.shuffle([].concat(...parts));
      const done = doneButton(() => {
        const correct = tiles.every((/** @type {HTMLElement} */ tile, /** @type {number} */ i) =>
          parts[buckets.indexOf(tile.parentElement)].includes(words[i]));
        ui.answerQuestion({ correct, chosen: board, answer: null, explanation: correct ? "" : escapeHtml(sort.why) + " " +
          names.map((/** @type {string} */ name, /** @type {number} */ i) => "<b>" + escapeHtml(name) + "</b>: " + parts[i].map(escapeHtml).join(", ")).join(". ") + "." });
      });
      /** Hình đang chọn = hình có viền cam trong khay @param {HTMLElement | null} [tile] */
      const select = (tile) => {
        tiles.forEach((/** @type {HTMLElement} */ other) => other.classList.remove("is-selected"));
        const next = tile || /** @type {HTMLElement | null} */ (tray.firstElementChild);
        if (next) next.classList.add("is-selected");
        done.hidden = Boolean(next);
        tray.hidden = !next;
      };
      const tiles = words.map((/** @type {string} */ word) => {
        const tile = element("button", "kp-tile", pictureHtml(topic, word));
        tile.dataset.group = String(parts.findIndex((/** @type {string[]} */ part) => part.includes(word))); // cho công cụ chơi thử tự động
        tile.addEventListener("click", (event) => {
          event.stopPropagation();
          if (tile.parentElement !== tray) tray.appendChild(tile);
          select(tile);
        });
        tray.appendChild(tile);
        return tile;
      });
      /** Lần đọc tên nhóm đang chạy @type {{ bucket: HTMLElement } | null} */
      let reading = null;
      /** @param {{ bucket: HTMLElement } | null} next */
      const setReading = (next) => {
        reading = next;
        buckets.forEach((/** @type {HTMLElement} */ bucket) => bucket.classList.toggle("is-reading", Boolean(next) && next.bucket === bucket));
      };
      buckets.forEach((/** @type {HTMLElement} */ bucket, /** @type {number} */ i) => {
        bucket.addEventListener("click", () => {
          const tile = tray.querySelector(".is-selected");
          const moveTile = () => {
            if (!tile || tile.parentElement !== tray) return;
            bucket.appendChild(tile);
            select(tray.querySelector(".is-selected")); // giữ hình bé vừa chọn trong lúc nghe đọc
          };
          if (!ui.readGroups) return moveTile();
          if (reading && reading.bucket === bucket) return; // bấm liên tục → không đọc lại từ đầu
          const turn = { bucket };
          setReading(turn);
          /** @param {boolean} finished false = bị ngắt giữa chừng → hình ở lại khay */
          const onEnd = (finished) => {
            if (reading !== turn) return;
            setReading(null);
            if (finished) moveTile();
          };
          ui.speak(names[i], onEnd);
          setTimeout(() => onEnd(true), READ_GROUP_LIMIT_MS);
        });
        board.appendChild(bucket);
      });
      select();
      card.append(tray, board, done);
      return sort.q;
    },

    "order": (playArea, p, topic) => {
      const { order, list } = p;
      const card = makeCard(playArea, order.q);
      card.appendChild(element("div", "q-hint", "Chạm từng hình theo thứ tự"));
      const board = element("div", "kp-chain kp-order");
      const tray = element("div", "kp-tray");
      const slots = list.map((/** @type {string} */ _word, /** @type {number} */ i) => {
        if (i) board.appendChild(element("span", "kp-arrow", "→"));
        const slot = element("div", "kp-step kp-step--slot");
        board.appendChild(slot);
        return slot;
      });
      const words = ui.shuffle(list);
      const refresh = () => {
        const full = slots.every((/** @type {HTMLElement} */ slot) => slot.firstElementChild);
        done.hidden = !full;
        tray.hidden = full;
      };
      const done = doneButton(() => {
        const correct = slots.every((/** @type {HTMLElement} */ slot, /** @type {number} */ i) =>
          words[tiles.indexOf(slot.firstElementChild)] === list[i]);
        ui.answerQuestion({ correct, chosen: board, answer: null, explanation: correct ? "" :
          (order.why ? escapeHtml(order.why) + " " : "") + "Thứ tự đúng: <b>" + list.map(escapeHtml).join(" → ") + "</b>." +
          (order.link ? " " + capitalize(linkedText(list, order.link)) + "." : "") });
      });
      const tiles = words.map((/** @type {string} */ word) => {
        const tile = element("button", "kp-tile", pictureHtml(topic, word));
        tile.dataset.order = String(list.indexOf(word)); // cho công cụ chơi thử tự động
        tile.addEventListener("click", () => {
          if (tile.parentElement !== tray) tray.appendChild(tile);
          else slots.find((/** @type {HTMLElement} */ slot) => !slot.firstElementChild).appendChild(tile);
          refresh();
        });
        tray.appendChild(tile);
        return tile;
      });
      card.append(board, tray, done);
      return order.q;
    }
  };

  /** @type {any} */ (window).ScienceEngine = {
    /** Ngân hàng câu hỏi của 1 chủ đề, id ổn định @param {any} topic @returns {any[]} */
    buildBank(topic) {
      return (topic.questionTypes || []).flatMap((/** @type {string} */ type) => !GENERATORS[type] ? [] :
        GENERATORS[type](topic).map((problem) => ({
          id: type + ":" + problem.key, type, item: { word: problem.word, emoji: "" }, problem
        })));
    },
    /** Vẽ 1 câu hỏi; trả về câu để đọc to
     *  @param {any} question @param {any} topic @param {HTMLElement} playArea @param {any} sharedUi @returns {string} */
    render(question, topic, playArea, sharedUi) {
      ui = sharedUi;
      const renderer = RENDERERS[question.type];
      return renderer ? renderer(playArea, question.problem, topic) : "";
    }
  };
})();
