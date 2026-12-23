/* =========================================================================
   ENGINE MÔN TOÁN — sinh câu hỏi + vẽ câu hỏi. KHÔNG chứa nội dung.
   Nội dung (luật sinh đề) nằm ở js/math-data.js (window.MATH_DATA).
   game.js gọi:
     MathEngine.buildBank(topic)                 → ngân hàng câu hỏi của chủ đề
     MathEngine.render(question, topic, playArea, ui) → vẽ câu, trả về câu
                                                  cần đọc to (tiếng Việt)
   `ui` = các hàm dùng chung do game.js đưa vào (speak, answerQuestion,
   emojiHtml, shuffle…).
   -------------------------------------------------------------------------
   Thêm kiểu hỏi mới: viết 1 hàm trong GENERATORS (liệt kê các câu, mỗi câu
   có `key` duy nhất) + 1 hàm trong RENDERERS (vẽ câu bằng addChoices(), trả
   về câu đọc to), rồi khai báo tên kiểu trong `questionTypes` của chủ đề
   (math-data.js).
   Bé chọn 1 lần (như làm bài kiểm tra); câu sai hiện ở màn kết quả kèm lời
   giải thích: truyền `explain: (giá trị bé chọn) => "…HTML…"` cho addChoices().
   ========================================================================= */

(function () {
  "use strict";

  /** @typedef {Record<string, any>} MathTopic  1 chủ đề trong math-data.js */
  /** @typedef {{ key: string, word?: string, [field: string]: any }} Problem
   *  1 câu do GENERATORS sinh ra; word = nhóm để tránh hỏi trùng trong 1 lượt */
  /** @typedef {{ id: string, type: string, item: { word: string, emoji: string },
   *              problem: Problem }} MathQuestion */
  /**
   * @typedef {Object} Ui  hàm dùng chung từ game.js
   * @property {<T>(array: T[]) => T[]} shuffle
   * @property {(emoji: string) => string} emojiHtml
   * @property {(text: string) => void} speak
   * @property {(result: { correct: boolean, chosen?: Element | null, answer?: Element | null,
   *              explanation?: string }) => void} answerQuestion  bé đã chọn xong câu này
   */

  /** Ngân hàng mỗi chủ đề nhắm khoảng bấy nhiêu câu, chia đều cho các kiểu hỏi
   *  (mỗi kiểu ít nhất MIN_PROBLEMS_PER_TYPE); kiểu nào nhiều câu hơn thì lấy
   *  rải đều để vẫn đủ dạng (vd cộng với 0, cộng ra 10…) */
  const TARGET_PROBLEMS_PER_TOPIC = 60;
  const MIN_PROBLEMS_PER_TYPE = 20;

  /** @type {Ui} */
  let ui;

  /* ------------------------------ Tiện ích ------------------------------ */
  /** @param {number} from @param {number} to @returns {number[]} */
  function range(from, to) {
    const list = [];
    for (let n = from; n <= to; n++) list.push(n);
    return list;
  }
  /** @template T @param {T[]} list @returns {T} */
  function pickOne(list) {
    return list[Math.floor(Math.random() * list.length)];
  }
  // Mã băm của chuỗi (FNV-1a) — để chọn câu "ngẫu nhiên nhưng cố định"
  /** @param {string} text @returns {number} */
  function hashText(text) {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    // trộn bit lần cuối (murmur3 fmix) để chuỗi gần giống nhau vẫn ra số khác xa
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 0x85ebca6b) >>> 0;
    hash ^= hash >>> 13;
    hash = Math.imul(hash, 0xc2b2ae35) >>> 0;
    hash ^= hash >>> 16;
    return hash >>> 0;
  }
  // Lấy tối đa `limit` câu, chọn theo mã băm của key: trộn đều mọi dạng câu và
  // luôn ra cùng 1 tập (id câu không đổi giữa các lần mở game). Giữ thứ tự gốc.
  /** @param {Problem[]} list @param {number} limit @returns {Problem[]} */
  function pickStable(list, limit) {
    if (list.length <= limit) return list;
    const chosen = new Set(list.slice()
      .sort((first, second) => hashText(first.key) - hashText(second.key))
      .slice(0, limit));
    return list.filter((problem) => chosen.has(problem));
  }
  // Lấy tối đa `limit` phần tử rải đều (dùng cho danh sách cặp số)
  /** @template T @param {T[]} list @param {number} limit @returns {T[]} */
  function spreadEvenly(list, limit) {
    if (list.length <= limit) return list;
    const step = list.length / limit;
    return range(0, limit - 1).map((index) => list[Math.floor(index * step)]);
  }
  // `count` số khác `answer`, gần answer (±1, ±2…), nằm trong [low, high]
  /** @param {number} answer @param {number} count @param {number} low @param {number} high
   *  @param {number} [step]  khoảng cách giữa các số (vd 10 cho số tròn chục)
   *  @returns {number[]} */
  function nearNumbers(answer, count, low, high, step = 1) {
    const candidates = [];
    for (let distance = step; distance <= 20 * step; distance += step) {
      [answer - distance, answer + distance].forEach((n) => {
        if (n >= low && n <= high) candidates.push(n);
      });
    }
    return ui.shuffle(candidates.slice(0, 4)).slice(0, count);
  }
  /** 2 số sai cho đáp án lớn (≥ 100): lệch ở hàng đơn vị, chục, trăm… như lỗi tính hay gặp
   *  @param {number} answer @param {number} [low] @returns {number[]} */
  function bigNear(answer, low = 0) {
    if (answer < 100) return nearNumbers(answer, 2, low, Math.max(answer + 10, 20));
    const places = [1, 10, 100, 1000, 10000].filter((place) => place * 10 <= answer * 2);
    const candidates = [];
    places.forEach((place) => [answer + place, answer - place].forEach((n) => { if (n >= low) candidates.push(n); }));
    return ui.shuffle(candidates).slice(0, 2);
  }
  /** @param {string} text @returns {string} */
  function escapeHtml(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  /** Viết hoa chữ đầu câu @param {string} text @returns {string} */
  function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
  /** 2 đồ vật khác nhau trong danh sách @param {string[]} objects @returns {string[]} */
  function twoObjects(objects) {
    const [first, second] = ui.shuffle(objects);
    return [first, second || first];
  }

  /* ------------------------------ Khung câu hỏi ------------------------------ */
  /** @param {HTMLElement} playArea @param {string} promptHtml @returns {HTMLElement} */
  function makeCard(playArea, promptHtml) {
    const card = document.createElement("div");
    card.className = "q-card";
    card.innerHTML = '<div class="q-prompt">' + promptHtml + "</div>";
    playArea.appendChild(card);
    return card;
  }
  /** @param {HTMLElement} card @param {string} html @param {string} [className] */
  function addBlock(card, html, className) {
    const block = document.createElement("div");
    block.className = className || "";
    block.innerHTML = html;
    card.appendChild(block);
    return block;
  }

  /**
   * Danh sách lựa chọn. Bé bấm 1 lần là xong câu (chưa báo đúng/sai);
   * game.js ghi lại kết quả + lời giải thích để hiện sau khi Nộp bài.
   * @param {HTMLElement} card
   * @param {Array<{ value: string | number, html: string }>} choices
   * @param {string | number} answer
   * @param {{ kind?: "text" | "picture" | "group", sayWhenCorrect?: string, shuffle?: boolean,
   *           explain?: (chosenValue: any) => string }} [options]
   *   explain: lời giải thích (HTML) khi bé chọn sai; không có thì dùng câu
   *   "Đáp án đúng là …" + sayWhenCorrect (câu tóm tắt đáp án).
   */
  function addChoices(card, choices, answer, options = {}) {
    const kind = options.kind || "text";
    const list = document.createElement("div");
    list.className = kind === "text" ? "match-options math-options" : "pick-images";
    const ordered = options.shuffle === false ? choices : ui.shuffle(choices);
    const buttons = ordered.map((choice) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = kind === "text" ? "match-option" :
        "pick-image" + (kind === "group" ? " pick-image--group" : "");
      button.innerHTML = choice.html;
      list.appendChild(button);
      return { choice: choice, button: button };
    });
    const answerEntry = buttons.find((entry) => String(entry.choice.value) === String(answer));
    buttons.forEach(({ choice, button }) => button.addEventListener("click", () => {
      const correct = String(choice.value) === String(answer);
      ui.answerQuestion({
        correct: correct,
        chosen: button,
        answer: answerEntry ? answerEntry.button : null,
        explanation: correct ? "" : explanationFor(options, choice.value, answerEntry ? answerEntry.choice.html : "")
      });
    }));
    card.appendChild(list);
    return list;
  }
  /** @param {any} options @param {any} chosenValue @param {string} answerHtml @returns {string} */
  function explanationFor(options, chosenValue, answerHtml) {
    const detail = options.explain ? options.explain(chosenValue) : "";
    if (detail) return detail;
    return "Đáp án đúng là: <b>" + answerHtml + "</b>" +
      (options.sayWhenCorrect ? ". " + escapeHtml(capitalize(options.sayWhenCorrect)) + "." : ".");
  }
  /** Lựa chọn là số @param {number[]} numbers @param {string} [suffix] */
  function numberChoices(numbers, suffix = "") {
    return numbers.map((n) => ({ value: n, html: '<span class="num-choice">' + formatNumber(n) + suffix + "</span>" }));
  }
  // Số từ 10 000 trở lên viết tách lớp bằng dấu cách như SGK: 35 742.
  // (Chỉ để HIỂN THỊ — câu đọc to vẫn dùng số liền để giọng đọc đọc đúng.)
  /** @param {number | string} value @returns {string} */
  function formatNumber(value) {
    const text = String(value);
    if (!/^\d{5,}$/.test(text)) return text;
    return text.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  }

  /* ------------------------------ Lời giải thích (câu sai) ------------------------------
     Viết bằng HTML ngắn (<b>, <br>, hình emoji); đọc to bằng giọng tiếng Việt. */
  const PLACE_NAMES = ["đơn vị", "chục", "trăm", "nghìn", "chục nghìn", "trăm nghìn", "triệu", "chục triệu", "trăm triệu"];
  /** @type {Record<string, string>} */
  const SIGN_HTML = { ">": "&gt;", "<": "&lt;", "=": "=" };
  /** Số → các chữ số từ hàng đơn vị lên @param {number} n @returns {number[]} */
  function digitsFromOnes(n) {
    return String(n).split("").reverse().map(Number);
  }
  /** "1, 2, 3, 4" (đếm tới n) @param {number} n */
  function countingList(n) {
    return n === 0 ? "không có cái nào" : range(1, n).join(", ");
  }
  /** "Bé chọn 6 — lớn hơn đáp án đúng 1." @param {number} chosen @param {number} answer @param {string} [unit] */
  function chosenNumberNote(chosen, answer, unit = "") {
    const diff = Math.abs(Number(chosen) - answer);
    let note = "Bé chọn <b>" + formatNumber(chosen) + unit + "</b> — " +
      (Number(chosen) > answer ? "lớn hơn" : "nhỏ hơn") + " đáp án đúng " + formatNumber(diff) + unit;
    const power = [10, 100, 1000, 10000, 100000].indexOf(diff);
    if (power >= 0 && answer >= 10) note += " (sai ở hàng " + PLACE_NAMES[power + 1] + ")";
    return note + ".";
  }

  /** Cộng đặt tính, từng hàng từ phải sang trái @param {number} a @param {number} b @returns {string[]} */
  function columnAddSteps(a, b) {
    const da = digitsFromOnes(a);
    const db = digitsFromOnes(b);
    const length = Math.max(da.length, db.length);
    const steps = [];
    let carry = 0;
    for (let i = 0; i < length; i++) {
      const x = da[i] || 0;
      const y = db[i] || 0;
      const sum = x + y + carry;
      const isLast = i === length - 1;
      steps.push("Hàng " + PLACE_NAMES[i] + ": " + x + " + " + y + (carry ? " + 1 (nhớ)" : "") + " = " + sum +
        (sum >= 10 && !isLast ? ", viết " + (sum % 10) + " nhớ 1" : ", viết " + sum));
      carry = sum >= 10 ? 1 : 0;
    }
    return steps;
  }
  /** Trừ đặt tính (cách nói SGK: "… không trừ được …, lấy 1x trừ …, viết … nhớ 1") */
  /** @param {number} a @param {number} b @returns {string[]} */
  function columnSubSteps(a, b) {
    const da = digitsFromOnes(a);
    const db = digitsFromOnes(b);
    const steps = [];
    let borrow = 0;
    for (let i = 0; i < da.length; i++) {
      const x = da[i];
      const plain = db[i] || 0;
      const y = plain + borrow;
      if (i >= db.length && !borrow) {
        if (i < da.length - 1 || x > 0) steps.push("Hàng " + PLACE_NAMES[i] + ": hạ " + x + " xuống");
        continue;
      }
      let text = "Hàng " + PLACE_NAMES[i] + ": " + (borrow ? plain + " thêm 1 (nhớ) bằng " + y + "; " : "");
      if (x < y) {
        text += x + " không trừ được " + y + ", lấy " + (x + 10) + " trừ " + y + " bằng " + (x + 10 - y) + ", viết " + (x + 10 - y) + " nhớ 1";
        borrow = 1;
      } else {
        text += x + " trừ " + y + " bằng " + (x - y) + ", viết " + (x - y);
        borrow = 0;
      }
      steps.push(text);
    }
    return steps;
  }
  /** Nhân với số có 1 chữ số @param {number} a @param {number} b @returns {string[]} */
  function columnMulSteps(a, b) {
    const da = digitsFromOnes(a);
    const steps = [];
    let carry = 0;
    da.forEach((x, i) => {
      const product = x * b + carry;
      const isLast = i === da.length - 1;
      steps.push(b + " nhân " + x + " bằng " + (x * b) + (carry ? ", thêm " + carry + " (nhớ) bằng " + product : "") +
        (product >= 10 && !isLast ? ", viết " + (product % 10) + " nhớ " + Math.floor(product / 10) : ", viết " + product));
      carry = Math.floor(product / 10);
    });
    return steps;
  }
  /** Chia đặt tính, lần lượt từ trái sang phải @param {number} a @param {number} b @returns {string[]} */
  function longDivisionSteps(a, b) {
    const digits = String(a).split("").map(Number);
    const steps = [];
    let current = 0;
    let started = false;
    digits.forEach((digit, i) => {
      const before = current;
      current = current * 10 + digit;
      if (!started && current < b && i < digits.length - 1) return;   // lấy thêm chữ số
      const quotient = Math.floor(current / b);
      const rest = current - quotient * b;
      steps.push((started ? "Hạ " + digit + (before ? ", được " + current : "") + "; " : "") +
        current + " chia " + b + " được " + quotient + ", viết " + quotient + "; " +
        quotient + " nhân " + b + " bằng " + (quotient * b) + "; " + current + " trừ " + (quotient * b) + " bằng " + rest);
      started = true;
      current = rest;
    });
    return steps;
  }
  /** @param {string[]} steps @returns {string} */
  function stepsHtml(steps) {
    return steps.map((step) => "• " + step).join("<br>");
  }

  /** Cách tính 1 phép tính, hợp với cỡ số (đếm thêm, tách 10, đặt tính…)
   *  @param {number} a @param {string} op @param {number} b @returns {string} */
  function explainArithmetic(a, op, b) {
    const result = compute(a, op, b);
    const sign = opSign(op);
    const head = formatNumber(a) + " " + sign + " " + formatNumber(b);
    const done = "Vậy " + head + " = <b>" + formatNumber(result) + "</b>.";
    if (op === "+") {
      if (b === 0 || a === 0) return "Cộng một số với 0 thì kết quả bằng chính số đó. " + done;
      if (result <= 10) {
        const big = Math.max(a, b);
        const small = Math.min(a, b);
        return "Bắt đầu từ " + big + ", đếm thêm " + small + ": " + range(big + 1, result).join(", ") + ". " + done;
      }
      if (a < 10 && b < 10) {
        const big = Math.max(a, b);
        const small = Math.min(a, b);
        const need = 10 - big;
        return "Tách " + small + " = " + need + " + " + (small - need) + " để gộp cho đủ 10: " + big + " + " + need +
          " = 10, rồi 10 + " + (small - need) + " = " + result + ". " + done;
      }
      return "Đặt tính rồi cộng từ phải sang trái:<br>" + stepsHtml(columnAddSteps(a, b)) + "<br>" + done;
    }
    if (op === "-") {
      if (b === 0) return "Trừ đi 0 thì kết quả bằng chính số đó. " + done;
      if (a === b) return "Một số trừ đi chính nó thì bằng 0. " + done;
      if (a <= 10) return "Có " + a + ", bớt đi " + b + ": đếm lùi " + b + " bước từ " + a + ": " +
        range(result, a - 1).reverse().join(", ") + ". " + done;
      if (a < 20 && b < 10 && result < 10) {
        const first = a - 10;
        return "Tách " + b + " = " + first + " + " + (b - first) + ": " + a + " − " + first + " = 10, rồi 10 − " +
          (b - first) + " = " + result + ". " + done;
      }
      return "Đặt tính rồi trừ từ phải sang trái:<br>" + stepsHtml(columnSubSteps(a, b)) + "<br>" + done +
        " Thử lại: " + formatNumber(result) + " + " + formatNumber(b) + " = " + formatNumber(a) + ".";
    }
    if (op === "x") {
      if (a <= 10 && b <= 10) {
        return a + " × " + b + " nghĩa là " + a + " được lấy " + b + " lần: " +
          (b <= 6 && b > 1 ? range(1, b).map(() => a).join(" + ") + " = " + result + ". " : "nhẩm bảng nhân " + a + ". ") + done;
      }
      if ([10, 100, 1000].includes(b)) {
        return "Nhân với " + b + " chỉ cần viết thêm " + (String(b).length - 1) + " chữ số 0 vào bên phải " + formatNumber(a) + ". " + done;
      }
      if (b < 10) return "Đặt tính rồi nhân từ phải sang trái:<br>" + stepsHtml(columnMulSteps(a, b)) + "<br>" + done;
      const ones = b % 10;
      const rest = b - ones;
      return "Tách " + b + " = " + rest + " + " + ones + ": " + formatNumber(a) + " × " + ones + " = " + formatNumber(a * ones) +
        "; " + formatNumber(a) + " × " + rest + " = " + formatNumber(a * rest) + "; cộng lại: " + formatNumber(a * ones) + " + " +
        formatNumber(a * rest) + " = " + formatNumber(result) + ". " + done;
    }
    if (b <= 10 && result <= 10) {
      return "Nhẩm bảng nhân " + b + ": " + b + " × " + result + " = " + a + ", nên " + a + " : " + b + " = " + result + ". " + done;
    }
    return "Đặt tính rồi chia từ trái sang phải:<br>" + stepsHtml(longDivisionSteps(a, b)) + "<br>" + done +
      " Thử lại: " + formatNumber(result) + " × " + b + " = " + formatNumber(a) + ".";
  }

  /** Vì sao số này lớn hơn / bé hơn / bằng số kia @param {number} left @param {number} right @returns {string} */
  function explainCompare(left, right, signTip = true) {
    const sign = left > right ? ">" : left < right ? "<" : "=";
    const done = " Vậy " + formatNumber(left) + " <b>" + SIGN_HTML[sign] + "</b> " + formatNumber(right) + ".";
    if (left === right) return "Hai số giống hệt nhau nên bằng nhau." + done;
    const big = Math.max(left, right);
    const small = Math.min(left, right);
    const bigText = String(big);
    const smallText = String(small);
    let why;
    if (big <= 10) {
      why = "Khi đếm 1, 2, 3…, số " + big + " đứng sau số " + small + " nên " + big + " lớn hơn " + small + ".";
    } else if (bigText.length !== smallText.length) {
      why = "Số " + formatNumber(big) + " có " + bigText.length + " chữ số, số " + formatNumber(small) + " chỉ có " +
        smallText.length + " chữ số. Số nào có nhiều chữ số hơn thì lớn hơn.";
    } else {
      const position = bigText.split("").findIndex((digit, i) => digit !== smallText[i]);
      const place = PLACE_NAMES[bigText.length - 1 - position];
      why = "Hai số đều có " + bigText.length + " chữ số, so sánh từng hàng từ trái sang phải" +
        (position > 0 ? " (các hàng đầu giống nhau)" : "") + ". Ở hàng " + place + ": " + bigText[position] +
        " &gt; " + smallText[position] + " nên " + formatNumber(big) + " lớn hơn " + formatNumber(small) + ".";
    }
    return why + done + (signTip ? " (Mẹo: đầu nhọn của dấu &gt; / &lt; luôn chỉ vào số bé hơn.)" : "");
  }

  /** Đặc điểm hình phẳng / đường (để giải thích "vì sao là hình này") @type {Record<string, string>} */
  const SHAPE_FACTS = {
    circle: "tròn đều, không có cạnh, không có góc",
    square: "có 4 cạnh dài bằng nhau và 4 góc vuông",
    rectangle: "có 4 góc vuông, 2 cạnh dài bằng nhau và 2 cạnh ngắn bằng nhau",
    triangle: "có 3 cạnh và 3 góc",
    quadrilateral: "có 4 cạnh và 4 góc (các cạnh có thể dài ngắn khác nhau)",
    segment: "thẳng, có 2 đầu (2 điểm), không kéo dài thêm",
    line: "thẳng, kéo dài mãi về cả hai phía",
    curve: "cong, không thẳng",
    polyline: "gồm nhiều đoạn thẳng nối tiếp nhau, gấp khúc",
    parallelogram: "có 2 cặp cạnh đối diện song song và bằng nhau",
    rhombus: "có 4 cạnh bằng nhau, 2 cặp cạnh đối diện song song",
    trapezoid: "có đúng 1 cặp cạnh đối diện song song"
  };
  /** Đặc điểm khối (tên trong math-data.js) @type {Record<string, string>} */
  const SOLID_FACTS = {
    "khối lập phương": "có 6 mặt đều là hình vuông bằng nhau, như con xúc xắc",
    "khối vuông": "có 6 mặt đều là hình vuông bằng nhau, như con xúc xắc",
    "khối hộp chữ nhật": "có 6 mặt là hình chữ nhật, như cái hộp",
    "khối chữ nhật": "có 6 mặt là hình chữ nhật, như cái hộp",
    "khối trụ": "có 2 đáy là hình tròn, thân tròn dài, như lon nước",
    "khối cầu": "tròn đều về mọi phía, lăn được theo mọi hướng, như quả bóng"
  };
  /** Vị trí: mô tả bằng lời @type {Record<string, string>} */
  const RELATION_FACTS = {
    "trên": "nằm cao hơn, phía trên vật kia",
    "dưới": "nằm thấp hơn, phía dưới vật kia",
    "trước": "ở phía trước, gần mình hơn, che bớt vật kia",
    "sau": "ở phía sau, bị vật kia che bớt",
    "trong": "nằm bên trong vật kia",
    "ngoài": "nằm bên ngoài vật kia",
    "bên trái": "ở phía tay trái của vật kia",
    "bên phải": "ở phía tay phải của vật kia",
    "giữa": "nằm giữa hai vật"
  };
  /** Buổi trong ngày @type {Record<string, string>} */
  const DAY_TIME_FACTS = {
    "buổi sáng": "mặt trời mới mọc, bé thức dậy, ăn sáng",
    "buổi trưa": "mặt trời lên cao, nắng nhất, ăn trưa",
    "buổi chiều": "mặt trời sắp lặn, tan học về nhà",
    "buổi tối": "trời tối, có trăng sao, đi ngủ"
  };

  /* ------------------------------ Hình vẽ ------------------------------ */
  /** Nhóm `count` đồ vật (xếp hàng 5 như khung đếm) @param {number} count
   *  @param {string} emoji @param {number} [crossedOut] số vật cuối bị gạch (phép trừ) */
  function objectGroupHtml(count, emoji, crossedOut = 0) {
    let html = '<div class="obj-group' + (count > 5 ? " obj-group--wide" : "") + '">';
    for (let index = 0; index < count; index++) {
      const isCrossed = index >= count - crossedOut;
      html += '<span class="obj' + (isCrossed ? " obj--crossed" : "") + '">' + ui.emojiHtml(emoji) + "</span>";
    }
    if (count === 0) html += '<span class="obj obj--empty"></span>';
    return html + "</div>";
  }

  const SHAPE_COLORS = ["#ff6b6b", "#4dabf7", "#51cf66", "#fcc419", "#cc5de8", "#ff922b"];
  /** Tên khối → hình 3D xoay được do js/solid3d.js vẽ @type {Record<string, string>} */
  const SOLID_KINDS = {
    "khối lập phương": "cube", "khối vuông": "cube", "khối hộp chữ nhật": "box", "khối chữ nhật": "box",
    "khối trụ": "cylinder", "khối cầu": "sphere"
  };
  /** Ô giữ chỗ cho khối 3D (máy không chạy được 3D thì ô này ẩn, câu hỏi vẫn như cũ)
   *  @param {string} name tên khối @param {string} [extraClass] */
  function solid3dHtml(name, extraClass) {
    const kind = SOLID_KINDS[name];
    return kind ? '<span class="solid3d' + (extraClass ? " " + extraClass : "") + '" data-solid3d="' + kind + '"></span>' : "";
  }
  // Extra wrong answers for "what solid is this?" when a topic has fewer than 3 solids
  const SOLID_NAMES = ["khối lập phương", "khối hộp chữ nhật", "khối trụ", "khối cầu"];
  /** Hình phẳng vẽ SVG @param {string} shape @param {string} color @returns {string} */
  function shapeSvg(shape, color) {
    const style = 'fill="' + color + '" stroke="rgba(0,0,0,.25)" stroke-width="3"';
    let body = "";
    if (shape === "circle") body = '<circle cx="50" cy="50" r="40" ' + style + "/>";
    else if (shape === "square") body = '<rect x="12" y="12" width="76" height="76" rx="3" ' + style + "/>";
    else if (shape === "triangle") body = '<polygon points="50,10 92,86 8,86" ' + style + "/>";
    else if (shape === "quadrilateral") body = '<polygon points="18,20 84,12 92,80 8,72" ' + style + "/>";
    else if (shape in LINE_SHAPES) body = LINE_SHAPES[shape];
    else if (shape in EXTRA_SHAPES) body = EXTRA_SHAPES[shape](style);
    else body = '<rect x="4" y="24" width="92" height="52" rx="3" ' + style + "/>";
    return '<svg class="shape-svg" viewBox="0 0 100 100">' + body + "</svg>";
  }

  // Đường, đoạn (Toán 2, Bài 25–26): nét màu tối, điểm là chấm tròn
  const LINE_STYLE = 'stroke="#364fc7" stroke-width="4" fill="none" stroke-linecap="round"';
  /** @param {number} x @param {number} y */
  const dot = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#e03131"/>';
  /** Hình do file khác thêm vào (math-upper.js: hình bình hành, hình thoi…): style → nội dung SVG
   *  @type {Record<string, (style: string) => string>} */
  const EXTRA_SHAPES = {};
  /** @type {Record<string, string>} */
  const LINE_SHAPES = {
    "segment":  '<line x1="18" y1="60" x2="82" y2="40" ' + LINE_STYLE + "/>" + dot(18, 60) + dot(82, 40),
    "line":     '<line x1="0" y1="66" x2="100" y2="34" ' + LINE_STYLE + "/>" + dot(30, 56) + dot(70, 44),
    "curve":    '<path d="M8,70 C30,10 60,95 92,30" ' + LINE_STYLE + "/>",
    "polyline": '<polyline points="8,70 32,30 58,72 90,28" ' + LINE_STYLE + "/>" +
                dot(8, 70) + dot(32, 30) + dot(58, 72) + dot(90, 28)
  };

  /** Đồng hồ kim chỉ `hour` giờ `minute` phút @param {number} hour @param {number} [minute] @returns {string} */
  function clockSvg(hour, minute = 0) {
    let numbers = "";
    for (let n = 1; n <= 12; n++) {
      const angle = (n * 30 - 90) * Math.PI / 180;
      numbers += '<text x="' + (50 + 36 * Math.cos(angle)).toFixed(1) + '" y="' +
        (50 + 36 * Math.sin(angle) + 4).toFixed(1) + '" text-anchor="middle" font-size="11" ' +
        'font-weight="800" fill="#333">' + n + "</text>";
    }
    const hourAngle = (hour % 12) * 30 + minute * 0.5;
    return '<svg class="clock-svg" viewBox="0 0 100 100">' +
      '<circle cx="50" cy="50" r="46" fill="#fff" stroke="#ff922b" stroke-width="5"/>' + numbers +
      '<line x1="50" y1="50" x2="50" y2="26" stroke="#333" stroke-width="6" stroke-linecap="round" ' +
      'transform="rotate(' + hourAngle + ' 50 50)"/>' +
      '<line x1="50" y1="50" x2="50" y2="15" stroke="#e03131" stroke-width="3.5" stroke-linecap="round" ' +
      'transform="rotate(' + minute * 6 + ' 50 50)"/>' +
      '<circle cx="50" cy="50" r="4" fill="#333"/></svg>';
  }

  /** Bút chì nằm ngang, dài `lengthUnits` / `totalUnits` chiều rộng hình */
  /** @param {number} lengthUnits @param {number} totalUnits @param {string} color
   *  @param {number} [height] @returns {string} */
  function pencilSvg(lengthUnits, totalUnits, color, height = 20) {
    const width = 100 * lengthUnits / totalUnits;
    const tip = Math.min(8, width * 0.3);
    return '<svg class="pencil-svg" viewBox="0 0 100 ' + height + '" preserveAspectRatio="none">' +
      '<rect x="0" y="3" width="' + (width - tip).toFixed(2) + '" height="' + (height - 6) + '" fill="' + color + '"/>' +
      '<polygon points="' + (width - tip).toFixed(2) + ",3 " + width.toFixed(2) + "," + height / 2 + " " +
      (width - tip).toFixed(2) + "," + (height - 3) + '" fill="#f1c27d"/></svg>';
  }

  /** Thước kẻ có vạch cm, 0 → maxCm @param {number} maxCm @returns {string} */
  function rulerSvg(maxCm) {
    let marks = "";
    for (let cm = 0; cm <= maxCm; cm++) {
      const x = 2 + 96 * cm / maxCm;
      marks += '<line x1="' + x.toFixed(2) + '" y1="0" x2="' + x.toFixed(2) + '" y2="9" stroke="#333" stroke-width="0.5"/>' +
        '<text x="' + x.toFixed(2) + '" y="16" text-anchor="middle" font-size="5" font-weight="700" fill="#333">' + cm + "</text>";
    }
    return '<svg class="ruler-svg" viewBox="0 0 100 20"><rect x="0" y="0" width="100" height="20" rx="2" fill="#ffe066"/>' +
      marks + "</svg>";
  }

  /** Tháp `blocks` khối xếp chồng (so sánh cao – thấp) @param {number} blocks
   *  @param {number} maxBlocks @param {string} color */
  function towerHtml(blocks, maxBlocks, color) {
    let html = '<div class="tower" style="--max:' + maxBlocks + '">';
    for (let index = 0; index < blocks; index++) html += '<span class="tower__block" style="background:' + color + '"></span>';
    return html + "</div>";
  }

  /** Tấm trăm + que chục + khối đơn vị @param {number} tens @param {number} ones
   *  @param {number} [hundreds] */
  function baseTenHtml(tens, ones, hundreds = 0) {
    let html = '<div class="base-ten">';
    for (let index = 0; index < hundreds; index++) html += '<span class="base-ten__flat"></span>';
    for (let index = 0; index < tens; index++) html += '<span class="base-ten__rod"></span>';
    html += '<span class="base-ten__ones">';
    for (let index = 0; index < ones; index++) html += '<span class="base-ten__unit"></span>';
    return html + "</span></div>";
  }

  /* ------------------------------ Vị trí (tranh 2 vật) ------------------------------
     Toạ độ tâm (x, y) theo % khung, s = cỡ theo % chiều rộng khung, z = lớp trên/dưới */
  /** @type {Record<string, { thing: number[], ref: number[], ref2?: number[] }>} */
  const POSITION_LAYOUTS = {
    //              thing [x, y, s, z]   ref [x, y, s, z]
    "trên":     { thing: [50, 26, 30, 2], ref: [50, 70, 42, 1] },
    "dưới":     { thing: [50, 82, 24, 2], ref: [50, 36, 50, 1] },
    "trước":    { thing: [46, 74, 32, 2], ref: [50, 42, 54, 1] },
    "sau":      { thing: [66, 30, 30, 1], ref: [44, 58, 54, 2] },
    "trong":    { thing: [50, 58, 24, 2], ref: [50, 58, 60, 1] },
    "ngoài":    { thing: [84, 74, 22, 2], ref: [36, 58, 50, 1] },
    "bên trái": { thing: [22, 62, 28, 2], ref: [66, 55, 44, 1] },
    "bên phải": { thing: [78, 62, 28, 2], ref: [34, 55, 44, 1] },
    "giữa":     { thing: [50, 58, 28, 2], ref: [16, 58, 28, 1], ref2: [84, 58, 28, 1] }
  };
  /** Lựa chọn sai cho từng vị trí (cặp ngược + 1 vị trí không gây nhầm) */
  /** @type {Record<string, string[]>} */
  const POSITION_WRONG = {
    "trên": ["dưới", "bên trái"], "dưới": ["trên", "bên phải"],
    "trước": ["sau", "trên"], "sau": ["trước", "dưới"],
    "trong": ["ngoài", "dưới"], "ngoài": ["trong", "trên"],
    "bên trái": ["bên phải", "trên"], "bên phải": ["bên trái", "dưới"],
    "giữa": ["trên", "dưới"]
  };
  /** "trên" → "ở trên", "giữa" → "ở giữa" @param {string} relation */
  function relationLabel(relation) { return "ở " + relation; }

  /** @param {Record<string, string>} item @param {string} relation @returns {string} */
  function positionSceneHtml(item, relation) {
    const layout = POSITION_LAYOUTS[relation];
    /** @param {string} emoji @param {number[]} place */
    const placed = (emoji, place) =>
      '<span class="scene__obj" style="left:' + place[0] + "%;top:" + place[1] + "%;--s:" + place[2] +
      ";z-index:" + place[3] + '">' + ui.emojiHtml(emoji) + "</span>";
    return '<div class="scene">' + placed(item.ref, layout.ref) +
      (layout.ref2 ? placed(item.ref, layout.ref2) : "") + placed(item.thing, layout.thing) + "</div>";
  }

  /* =======================================================================
     GENERATORS — liệt kê các câu của 1 kiểu hỏi. Mỗi câu: { key, word?, ... }
     ===================================================================== */

  // Cặp số để so sánh: phạm vi nhỏ → mọi cặp hơn kém ≤ 3 (kể cả bằng nhau);
  // số hai chữ số → các cặp "khó" (cùng chục, đảo chữ số, cùng đơn vị, bằng nhau)
  /** @param {number} low @param {number} high @returns {number[][]} */
  function comparePairs(low, high) {
    /** @type {number[][]} */
    const pairs = [];
    if (high > 1000) {  // số có 4 chữ số trở lên: các cặp dễ nhầm
      const digits = String(high - 1).length;
      sampleRange(Math.max(low, Math.pow(10, digits - 2)), high - 1, 14).forEach((n) => {
        const text = String(n);
        const swapped = Number(text.slice(0, -2) + text.slice(-1) + text.slice(-2, -1));
        pairs.push([n, n]);
        pairs.push([Math.min(n, swapped), Math.max(n, swapped)]);
        pairs.push([n, n + Math.pow(10, text.length - 2)]);
        pairs.push([Math.floor(n / 10), n]);
      });
      return pairs.filter(([a, b]) => a >= low && b <= high && a > 0);
    }
    if (high > 100) {   // số có ba chữ số, số tròn trăm / tròn chục
      range(1, 9).forEach((h) => {
        const base = h * 100;
        pairs.push([base + 35, base + 53]);              // cùng trăm, đảo chục–đơn vị
        pairs.push([base + 42, base + 47]);              // cùng trăm, cùng chục
        pairs.push([base + 60, base + 60]);              // bằng nhau
        pairs.push([base + 40, base + 70]);              // tròn chục
        if (h < 9) pairs.push([base + 99, base + 100]);  // 199 – 200
        if (h < 9) pairs.push([base, base + 100]);       // tròn trăm
        if (h < 9) pairs.push([base + 25, base + 125]);  // khác trăm, cùng chục–đơn vị
      });
      return pairs.filter(([a, b]) => a >= low && b <= high);
    }
    if (high <= 20) {
      range(low, high).forEach((a) => {
        for (let gap = 0; gap <= 3; gap++) if (a + gap <= high) pairs.push([a, a + gap]);
      });
      return pairs;
    }
    range(1, 9).forEach((tens) => {
      pairs.push([tens * 10 + 3, tens * 10 + 7]);          // cùng chục
      pairs.push([tens * 10 + 5, tens * 10 + 8]);
      pairs.push([tens * 11, tens * 11]);                  // bằng nhau
      if (tens < 9) pairs.push([tens * 10 + 5, tens * 10 + 15]); // cùng đơn vị
      if (tens < 9) pairs.push([tens * 10 + tens + 1, (tens + 1) * 10 + tens]); // đảo chữ số: 12 – 21
    });
    return pairs.filter(([a, b]) => a >= low && b <= high);
  }

  /** Kết quả phép tính @param {number} a @param {string} op @param {number} b */
  function compute(a, op, b) {
    if (op === "+") return a + b;
    if (op === "-") return a - b;
    if (op === "x") return a * b;
    return a / b;
  }
  // Phép tính có nhớ (cộng) / có mượn (trừ) ở ít nhất 1 hàng không
  /** @param {number} a @param {string} op @param {number} b */
  function hasCarry(a, op, b) {
    for (let place = 1; place <= 100; place *= 10) {
      const digitA = Math.floor(a / place) % 10;
      const digitB = Math.floor(b / place) % 10;
      if (op === "+" ? digitA + digitB > 9 : digitA < digitB) return true;
    }
    return false;
  }
  // Các số có `digits` chữ số; số ba chữ số lấy thưa (mỗi 7 số 1 số) cho nhẹ
  /** @param {number} digits @returns {number[]} */
  function numbersWithDigits(digits) {
    if (digits === 1) return range(1, 9);
    if (digits === 2) return range(10, 99);
    if (digits === 3) return range(100, 999).filter((n) => n % 7 === 3);
    return sampleRange(Math.pow(10, digits - 1), Math.pow(10, digits) - 1, 60);
  }
  // Tối đa `count` số trong [low, high], rải đều + lệch nhẹ (tránh toàn số tròn), cố định
  /** @param {number} low @param {number} high @param {number} count @returns {number[]} */
  function sampleRange(low, high, count) {
    if (high < low) return [];
    if (high - low + 1 <= count) return range(low, high);
    const values = new Set();
    for (let i = 0; i < count; i++) {
      const n = low + Math.floor((high - low) * i / count) + (i * 7919) % Math.max(1, Math.floor((high - low) / count));
      values.add(Math.min(high, n));
    }
    return Array.from(values);
  }

  // Các cặp (a, b) của phép tính theo tham số chủ đề:
  //   × / : → bảng nhân / chia (tables, mặc định 2 và 5): t × k, (t × k) : t
  //   max ≤ 20 → mọi cặp trong phạm vi; crossTen = chỉ phép tính qua 10
  //   max > 20 → theo digits ("2+1", "3-3"…), carry = có nhớ, noCarry = không nhớ
  /** @param {MathTopic} topic @param {string} op @returns {number[][]} */
  function arithmeticPairs(topic, op) {
    const max = topic.max;
    /** @type {number[][]} */
    const pairs = [];
    if ((op === "x" || op === ":") && !(topic.digits || []).some((/** @type {string} */ form) => form.charAt(1) === op)) {
      (topic.tables || [2, 5]).forEach((/** @type {number} */ table) => range(1, 10).forEach((k) =>
        pairs.push(op === "x" ? [table, k] : [table * k, table])));
      return pairs;
    }
    if (op === "x" || op === ":") {
      // dạng "3x1" (số 3 chữ số × số 1 chữ số), "4:2", "3xT" (T = 10, 100, 1000)
      const limit = max || Infinity;
      topic.digits.filter((/** @type {string} */ form) => form.charAt(1) === op).forEach((/** @type {string} */ form) => {
        const digitsA = Number(form.charAt(0));
        const lowA = Math.pow(10, digitsA - 1);
        const highA = Math.pow(10, digitsA) - 1;
        const second = form.charAt(2) === "T" ? [10, 100, 1000]
          : numbersWithDigits(Number(form.charAt(2))).filter((n) => n >= 2).slice(0, 40);
        second.forEach((b) => {
          if (op === "x") {
            sampleRange(lowA, Math.min(highA, Math.floor(limit / b)), 12).forEach((a) => pairs.push([a, b]));
          } else {
            sampleRange(Math.ceil(lowA / b), Math.floor(Math.min(highA, limit) / b), 12)
              .forEach((quotient) => pairs.push([quotient * b, b]));
          }
        });
      });
      return pairs;
    }
    if (max <= 20) {
      range(0, max).forEach((a) => range(0, op === "+" ? max - a : a).forEach((b) => {
        if (topic.crossTen) {   // qua 10: 2 số một chữ số (cộng) / số 11–18 trừ số một chữ số (trừ)
          if (op === "+" && !(a <= 9 && b >= 2 && b <= 9 && a + b > 10)) return;
          if (op === "-" && !(a > 10 && b >= 2 && b <= 9 && a - b < 10)) return;
        }
        pairs.push([a, b]);
      }));
      return pairs;
    }
    const forms = (topic.digits || ["2" + op + "1", "2" + op + "2"]).filter((/** @type {string} */ form) => form.charAt(1) === op);
    const noCarry = !topic.carry && topic.noCarry !== false;
    forms.forEach((/** @type {string} */ form) => {
      const firstNumbers = numbersWithDigits(Number(form.charAt(0)));
      const secondNumbers = numbersWithDigits(Number(form.charAt(2)));
      firstNumbers.forEach((a) => secondNumbers.forEach((b) => {
        if (op === "+" && a + b > max) return;
        if (op === "-" && b > a) return;
        const carry = hasCarry(a, op, b);
        if (noCarry && carry) return;
        if (topic.carry && !carry) return;
        pairs.push([a, b]);
      }));
    });
    return pairs;
  }
  /** Các phép tính của chủ đề, vd op "+-" → ["+", "-"] @param {MathTopic} topic @returns {string[]} */
  function operatorsOf(topic) {
    return String(topic.op || "+").split("").filter((op) => "+-x:".includes(op));
  }

  /** @type {Record<string, (topic: MathTopic) => Problem[]>} */
  /** Counting problems: every number from min to max, twice, each time with a different object
   * @param {any} topic @param {number} min @returns {Problem[]} */
  function countProblems(topic, min) {
    /** @type {Problem[]} */
    const list = [];
    // 0 objects looks the same whatever the object → only once
    range(min, topic.max).forEach((n) => range(0, n === 0 ? 0 : 1).forEach((variant) => {
      const object = (n * 5 + variant * 7) % topic.objects.length;
      list.push({ key: n + ":" + topic.objects[object], n: n, object: object });
    }));
    return list;
  }

  /** @param {any} topic @param {Problem} p @returns {string} */
  function countObject(topic, p) {
    return typeof p.object === "number" ? topic.objects[p.object] : pickOne(topic.objects);
  }

  const GENERATORS = {
    /* each number twice, with 2 different objects (object index stored in the problem) */
    "count": (topic) => countProblems(topic, topic.min),
    "count-pick": (topic) => countProblems(topic, Math.max(1, topic.min)),

    "more-less": (topic) => {
      /** @type {Problem[]} */
      const list = [];
      comparePairs(topic.min, topic.max).forEach(([a, b]) => {
        if (a === b) list.push({ key: a + "-" + b + ":equal", word: a + "-" + b, a: a, b: b, ask: "equal" });
        else ["more", "less"].forEach((ask) =>
          list.push({ key: a + "-" + b + ":" + ask, word: a + "-" + b, a: a, b: b, ask: ask }));
      });
      return list;
    },
    "compare": (topic) => comparePairs(topic.min, topic.max)
      .map(([a, b]) => ({ key: a + "-" + b, a: a, b: b })),
    "compare-word": (topic) => comparePairs(topic.min, topic.max)
      .map(([a, b]) => ({ key: a + "-" + b, a: a, b: b })),

    "number-order": (topic) => {
      /** @type {Problem[]} */
      const list = [];
      const step = topic.step || 1;
      const low = Math.max(0, topic.min - 4 * step);
      const high = topic.max - 4 * step;
      // số lớn (Lớp 3+): chỉ lấy mẫu ~40 dãy thay vì duyệt hết
      const starts = high - low > 2000 ? sampleRange(low, high, 40).map((n) => n - n % step) : range(low, high);
      starts.forEach((start) => {
        if (start % step) return;
        range(0, 4).forEach((blank) => {
          const value = start + blank * step;
          if (value >= topic.min && value <= topic.max) list.push({ key: start + ":" + blank, start: start, blank: blank });
        });
      });
      return list;
    },
    "neighbor": (topic) => {
      /** @type {Problem[]} */
      const list = [];
      (topic.max - topic.min > 2000 ? sampleRange(topic.min, topic.max, 60) : range(topic.min, topic.max)).forEach((n) => {
        if (n + 1 <= topic.max) list.push({ key: "after:" + n, n: n, ask: "after" });
        if (n - 1 >= Math.max(0, topic.min - 1)) list.push({ key: "before:" + n, n: n, ask: "before" });
      });
      return list;
    },
    "split": (topic) => {
      /** @type {Problem[]} */
      const list = [];
      range(Math.max(2, topic.min), topic.max).forEach((total) =>
        range(1, total - 1).forEach((part) => list.push({ key: total + ":" + part, total: total, part: part })));
      return list;
    },
    "add": (topic) => arithmeticPairs(topic, "+").map(([a, b]) => ({ key: a + "+" + b, a: a, b: b, op: "+" })),
    "sub": (topic) => arithmeticPairs(topic, "-").map(([a, b]) => ({ key: a + "-" + b, a: a, b: b, op: "-" })),
    "mul": (topic) => arithmeticPairs(topic, "x").map(([a, b]) => ({ key: a + "x" + b, a: a, b: b, op: "x" })),
    "div": (topic) => arithmeticPairs(topic, ":").map(([a, b]) => ({ key: a + ":" + b, a: a, b: b, op: ":" })),
    "missing-number": (topic) => {
      /** @type {Problem[]} */
      const list = [];
      operatorsOf(topic).forEach((op) => arithmeticPairs(topic, op).forEach(([a, b]) => {
        [0, 1].forEach((hidden) => list.push({
          key: a + op + b + ":" + hidden, word: a + op + b, a: a, b: b, op: op, hidden: hidden
        }));
      }));
      return list;
    },
    "tens-ones": (topic) => {
      /** @type {Problem[]} */
      const list = [];
      const asks = topic.asks || ["to-number", "to-parts"];
      range(Math.max(10, topic.min), Math.min(999, topic.max)).forEach((n) =>
        asks.forEach((/** @type {string} */ ask) => list.push({ key: ask + ":" + n, word: String(n), n: n, ask: ask })));
      return list;
    },

    "shape": (topic) => {
      /** @type {Problem[]} */
      const list = [];
      topic.items.forEach((/** @type {any} */ item, index) => {
        list.push({ key: "name:" + item.shape, index: index, ask: "name" });
        list.push({ key: "pick:" + item.shape, index: index, ask: "pick" });
        item.examples.forEach((/** @type {string} */ example) =>
          list.push({ key: "example:" + item.shape + ":" + example, index: index, ask: "example", example: example }));
      });
      return list;
    },
    "solid": (topic) => {
      /** @type {Problem[]} */
      const list = [];
      topic.items.forEach((/** @type {any} */ item, index) => {
        item.examples.forEach((/** @type {string} */ example) => {
          list.push({ key: "pick:" + index + ":" + example, index: index, ask: "pick", example: example });
          list.push({ key: "name:" + index + ":" + example, index: index, ask: "name", example: example });
        });
      });
      return list;
    },
    "position": (topic) => {
      /** @type {Problem[]} */
      const list = [];
      topic.items.forEach((/** @type {any} */ item, index) => ["say", "pick"].forEach((ask) =>
        list.push({ key: ask + ":" + item.thing + item.ref + ":" + item.relation, index: index, ask: ask })));
      return list;
    },
    "pattern": (topic) => {
      /** @type {Problem[]} */
      const list = [];
      topic.patterns.forEach((/** @type {string} */ pattern) => topic.objects.forEach((/** @type {string} */ _object, start) =>
        list.push({ key: pattern + ":" + start, pattern: pattern, start: start })));
      return list;
    },
    "size": (topic) => {
      /** @type {Problem[]} */
      const list = [];
      topic.relations.forEach((/** @type {string} */ relation) => ["max", "min"].forEach((ask) =>
        range(0, 4).forEach((variant) =>
          list.push({ key: relation + ":" + ask + ":" + variant, relation: relation, ask: ask, variant: variant }))));
      return list;
    },
    "measure-cm": (topic) => range(topic.min, topic.max).map((n) => ({ key: String(n), n: n })),
    "clock": (topic) => {
      /** @type {Problem[]} */
      const list = [];
      topic.hours.forEach((/** @type {number} */ hour) => (topic.minutes || [0]).forEach((/** @type {number} */ minute) =>
        ["read", "pick"].forEach((ask) => list.push({
          key: ask + ":" + hour + (minute ? ":" + minute : ""), word: "clock" + hour + ":" + minute,
          hour: hour, minute: minute, ask: ask
        }))));
      return list;
    },
    "weekday": (topic) => {
      /** @type {Problem[]} */
      const list = [];
      topic.days.forEach((/** @type {string} */ _day, index) => ["next", "prev"].forEach((ask) =>
        list.push({ key: ask + ":" + index, index: index, ask: ask })));
      return list;
    },
    "day-time": (topic) => {
      /** @type {Problem[]} */
      const list = [];
      topic.items.forEach((/** @type {any} */ item, index) => ["name", "pick"].forEach((ask) =>
        list.push({ key: ask + ":" + item.emoji, index: index, ask: ask })));
      return list;
    }
  };

  /* =======================================================================
     RENDERERS — vẽ 1 câu, trả về câu đọc to (tiếng Việt)
     ===================================================================== */
  /** @type {Record<string, (playArea: HTMLElement, p: Problem, topic: MathTopic) => string>} */
  const RENDERERS = {
    /* ---- Đếm: xem nhóm → chọn số ---- */
    "count": (playArea, p, topic) => {
      const card = makeCard(playArea, "Có bao nhiêu?");
      const emoji = countObject(topic, p);
      addBlock(card, objectGroupHtml(p.n, emoji), "q-figure");
      const low = Math.max(0, topic.min - 2);
      addChoices(card, numberChoices([p.n].concat(nearNumbers(p.n, 2, low, topic.max + 2))), p.n, {
        sayWhenCorrect: "Có " + p.n,
        explain: (chosen) => "Chỉ tay vào từng " + ui.emojiHtml(emoji) + " và đếm: " + countingList(p.n) +
          ". Có tất cả <b>" + p.n + "</b>. " + chosenNumberNote(chosen, p.n) + " Nhớ mỗi hình chỉ đếm 1 lần, không bỏ sót."
      });
      return "Có bao nhiêu?";
    },

    /* ---- Đếm: nghe số → chọn nhóm ---- */
    "count-pick": (playArea, p, topic) => {
      const prompt = "Chọn nhóm có " + p.n;
      const card = makeCard(playArea, "Chọn nhóm có <span class=\"q-big-number\">" + p.n + "</span>");
      const emoji = countObject(topic, p);
      const counts = [p.n].concat(nearNumbers(p.n, 2, 1, Math.max(topic.max, 5)));
      addChoices(card, counts.map((n) => ({ value: n, html: objectGroupHtml(n, emoji) })), p.n, {
        kind: "group", sayWhenCorrect: "Đúng rồi, có " + p.n,
        explain: (chosen) => "Cần chọn nhóm có <b>" + p.n + "</b> " + ui.emojiHtml(emoji) + ". Nhóm bé chọn đếm được: " +
          countingList(chosen) + " — có " + chosen + ", " + (chosen > p.n ? "nhiều hơn " : "ít hơn ") + p.n + "."
      });
      return prompt;
    },

    /* ---- Nhiều hơn / ít hơn / bằng nhau ---- */
    "more-less": (playArea, p, topic) => {
      const swap = Math.random() < 0.5;
      const left = swap ? p.b : p.a;
      const right = swap ? p.a : p.b;
      const ask = p.ask === "equal" ? pickOne(["more", "less"]) : p.ask;
      const prompt = ask === "more" ? "Nhóm nào nhiều hơn?" : "Nhóm nào ít hơn?";
      const card = makeCard(playArea, prompt);
      const [leftEmoji, rightEmoji] = twoObjects(topic.objects);
      let answer = "=";
      if (left !== right) answer = (ask === "more") === (left > right) ? "L" : "R";
      addChoices(card, [
        { value: "L", html: objectGroupHtml(left, leftEmoji) },
        { value: "R", html: objectGroupHtml(right, rightEmoji) },
        { value: "=", html: '<span class="equal-label">Bằng nhau</span>' }
      ], answer, { kind: "group", shuffle: false,
        sayWhenCorrect: answer === "=" ? "Hai nhóm bằng nhau" : "Đúng rồi",
        explain: (chosen) => {
          const counts = "Nhóm bên trái có <b>" + left + "</b>, nhóm bên phải có <b>" + right + "</b>. ";
          if (answer === "=") return counts + "Hai nhóm có số lượng bằng nhau (nối mỗi cái bên trái với 1 cái bên phải thì " +
            "không thừa cái nào), nên chọn <b>Bằng nhau</b>.";
          const moreSide = left > right ? "bên trái" : "bên phải";
          const lessSide = left > right ? "bên phải" : "bên trái";
          return counts + Math.max(left, right) + " nhiều hơn " + Math.min(left, right) + " nên nhóm " + moreSide +
            " nhiều hơn, nhóm " + lessSide + " ít hơn. Câu hỏi hỏi nhóm <b>" + (ask === "more" ? "nhiều hơn" : "ít hơn") +
            "</b> → chọn nhóm " + (ask === "more" ? moreSide : lessSide) + "." +
            (chosen === "=" ? " Hai nhóm không bằng nhau vì " + left + " khác " + right + "." : "");
        } });
      return prompt;
    },

    /* ---- So sánh 2 số: chọn dấu / chọn chữ ---- */
    "compare": (playArea, p, topic) => renderCompare(playArea, p, topic, false),
    "compare-word": (playArea, p, topic) => renderCompare(playArea, p, topic, true),

    /* ---- Dãy số thiếu 1 số ---- */
    "number-order": (playArea, p, topic) => {
      const card = makeCard(playArea, "Số nào còn thiếu?");
      const step = topic.step || 1;
      const numbers = range(0, 4).map((index) => p.start + index * step);
      const answer = numbers[p.blank];
      addBlock(card, numbers.map((n, index) => index === p.blank
        ? '<span class="num-box num-box--blank">?</span>'
        : '<span class="num-box">' + formatNumber(n) + "</span>").join(""), "num-row");
      addChoices(card, numberChoices([answer].concat(nearNumbers(answer, 2, 0, Infinity, step))), answer, {
        explain: (chosen) => "Dãy số tăng dần, số sau hơn số trước " + step + " đơn vị. " + (p.blank > 0
          ? "Số đứng trước dấu ? là " + formatNumber(numbers[p.blank - 1]) + ", nên số cần điền là " +
            formatNumber(numbers[p.blank - 1]) + " + " + step + " = <b>" + formatNumber(answer) + "</b>."
          : "Số đứng sau dấu ? là " + formatNumber(numbers[1]) + ", nên số cần điền là " + formatNumber(numbers[1]) +
            " − " + step + " = <b>" + formatNumber(answer) + "</b>.") + " " + chosenNumberNote(chosen, answer)
      });
      return numbers.map((n, index) => (index === p.blank ? "mấy" : n)).join(", ") + ". Số nào còn thiếu?";
    },

    /* ---- Số liền trước / liền sau ---- */
    "neighbor": (playArea, p) => {
      const isAfter = p.ask === "after";
      const answer = isAfter ? p.n + 1 : p.n - 1;
      const prompt = "Số liền " + (isAfter ? "sau" : "trước") + " của " + p.n + " là số nào?";
      const card = makeCard(playArea, escapeHtml(prompt));
      const known = '<span class="num-box">' + formatNumber(p.n) + "</span>";
      const blank = '<span class="num-box num-box--blank">?</span>';
      addBlock(card, isAfter ? known + blank : blank + known, "num-row");
      addChoices(card, numberChoices([answer].concat(nearNumbers(answer, 2, 0, Math.max(101, answer + 5)))), answer, {
        sayWhenCorrect: "Số liền " + (isAfter ? "sau" : "trước") + " của " + p.n + " là " + answer,
        explain: (chosen) => (isAfter
          ? "Số liền sau là số đứng ngay sau khi đếm, lớn hơn 1 đơn vị: " + formatNumber(p.n) + " + 1 = <b>" + formatNumber(answer) + "</b>."
          : "Số liền trước là số đứng ngay trước khi đếm, nhỏ hơn 1 đơn vị: " + formatNumber(p.n) + " − 1 = <b>" + formatNumber(answer) + "</b>.") +
          (Number(chosen) === (isAfter ? p.n - 1 : p.n + 1)
            ? " Bé chọn " + formatNumber(chosen) + " — đó là số liền " + (isAfter ? "trước" : "sau") + " (nhầm chiều)."
            : " " + chosenNumberNote(chosen, answer))
      });
      return prompt;
    },

    /* ---- Mấy và mấy (tách số) ---- */
    "split": (playArea, p, topic) => {
      const rest = p.total - p.part;
      const prompt = p.total + " gồm " + p.part + " và mấy?";
      const card = makeCard(playArea, escapeHtml(prompt));
      if (topic.pictures && topic.objects) {
        const [firstEmoji, secondEmoji] = twoObjects(topic.objects);
        addBlock(card, objectGroupHtml(p.part, firstEmoji) + objectGroupHtml(rest, secondEmoji), "q-figure q-figure--row");
      }
      addBlock(card,
        '<div class="split__top">' + p.total + "</div>" +
        '<div class="split__legs"><span class="num-box">' + p.part + "</span>" +
        '<span class="num-box num-box--blank">?</span></div>', "split");
      addChoices(card, numberChoices([rest].concat(nearNumbers(rest, 2, 0, p.total))), rest, {
        sayWhenCorrect: p.total + " gồm " + p.part + " và " + rest,
        explain: (chosen) => p.total + " gồm " + p.part + " và <b>" + rest + "</b> vì " + p.part + " + " + rest + " = " + p.total +
          ". Bé chọn " + chosen + ": " + p.part + " + " + chosen + " = " + (p.part + Number(chosen)) + ", không phải " + p.total + "."
      });
      return prompt;
    },

    /* ---- Phép cộng / trừ ---- */
    "add": (playArea, p, topic) => renderArithmetic(playArea, p, topic),
    "sub": (playArea, p, topic) => renderArithmetic(playArea, p, topic),
    "mul": (playArea, p, topic) => renderArithmetic(playArea, p, topic),
    "div": (playArea, p, topic) => renderArithmetic(playArea, p, topic),

    /* ---- Điền số còn thiếu trong phép tính ---- */
    "missing-number": (playArea, p, topic) => {
      const result = compute(p.a, p.op, p.b);
      const parts = [p.a, p.b];
      const answer = parts[p.hidden];
      const shown = parts.map((n, index) => (index === p.hidden ? "?" : String(n)));
      const card = makeCard(playArea, "Số nào thay cho dấu ?");
      addBlock(card, expressionHtml(shown[0], p.op, shown[1], String(result)), "expression");
      const wrong = answer >= 100 ? bigNear(answer) : nearNumbers(answer, 2, 0, Math.max(topic.max || 0, answer + 5));
      addChoices(card, numberChoices([answer].concat(wrong)), answer, {
        sayWhenCorrect: p.a + " " + opWord(p.op) + " " + p.b + " bằng " + result,
        explain: (chosen) => {
          const known = parts[1 - p.hidden];
          const f = formatNumber;
          /** @type {Record<string, string>} */
          const rules = {
            "+0": "Muốn tìm số hạng chưa biết, lấy tổng trừ số hạng kia: " + f(result) + " − " + f(known),
            "+1": "Muốn tìm số hạng chưa biết, lấy tổng trừ số hạng kia: " + f(result) + " − " + f(known),
            "-0": "Muốn tìm số bị trừ, lấy hiệu cộng với số trừ: " + f(result) + " + " + f(known),
            "-1": "Muốn tìm số trừ, lấy số bị trừ trừ đi hiệu: " + f(known) + " − " + f(result),
            "x0": "Muốn tìm thừa số chưa biết, lấy tích chia cho thừa số kia: " + f(result) + " : " + f(known),
            "x1": "Muốn tìm thừa số chưa biết, lấy tích chia cho thừa số kia: " + f(result) + " : " + f(known),
            ":0": "Muốn tìm số bị chia, lấy thương nhân với số chia: " + f(result) + " × " + f(known),
            ":1": "Muốn tìm số chia, lấy số bị chia chia cho thương: " + f(known) + " : " + f(result)
          };
          const tried = p.hidden === 0 ? compute(Number(chosen), p.op, p.b) : compute(p.a, p.op, Number(chosen));
          return rules[p.op + p.hidden] + " = <b>" + f(answer) + "</b>.<br>Thử lại: " + f(p.a) + " " + opSign(p.op) + " " +
            f(p.b) + " = " + f(result) + " ✔. Với số bé chọn: " +
            (p.hidden === 0 ? f(chosen) + " " + opSign(p.op) + " " + f(p.b) : f(p.a) + " " + opSign(p.op) + " " + f(chosen)) +
            (Number.isInteger(tried) ? " = " + f(tried) + ", không bằng " + f(result) : " không chia hết, nên không được " + f(result)) + ".";
        }
      });
      return shown.map((part) => (part === "?" ? "mấy" : part)).join(" " + opWord(p.op) + " ") +
        " bằng " + result + "?";
    },

    /* ---- Chục và đơn vị ---- */
    "tens-ones": (playArea, p) => {
      if (p.n >= 100) return renderHundreds(playArea, p);
      const tens = Math.floor(p.n / 10);
      const ones = p.n % 10;
      /** @param {number} t @param {number} o */
      const partsText = (t, o) => t + " chục " + o + " đơn vị";
      if (p.ask === "to-number") {
        const prompt = tens + " chục và " + ones + " đơn vị là số nào?";
        const card = makeCard(playArea, escapeHtml(prompt));
        addBlock(card, baseTenHtml(tens, ones), "q-figure");
        const wrong = new Set();
        const reversed = ones * 10 + tens;
        if (ones > 0 && reversed !== p.n) wrong.add(reversed);
        nearNumbers(p.n, 4, 10, 99).concat([p.n + 10, p.n - 10]).forEach((n) => {
          if (wrong.size < 2 && n !== p.n && n >= 10 && n <= 99) wrong.add(n);
        });
        addChoices(card, numberChoices([p.n].concat(Array.from(wrong).slice(0, 2))), p.n, {
          sayWhenCorrect: tens + " chục và " + ones + " đơn vị là " + p.n,
          explain: (chosen) => tens + " chục là " + tens * 10 + ", thêm " + ones + " đơn vị: " + tens * 10 + " + " + ones +
            " = <b>" + p.n + "</b>. Khi viết số, chữ số hàng chục (" + tens + ") đứng trước, chữ số hàng đơn vị (" + ones +
            ") đứng sau. " + (Number(chosen) === reversed ? "Bé chọn " + chosen + " là viết ngược: đổi chỗ chục và đơn vị."
              : "Số " + chosen + " gồm " + partsText(Math.floor(chosen / 10), chosen % 10) + ".")
        });
        return prompt;
      }
      const prompt = "Số " + p.n + " gồm mấy chục và mấy đơn vị?";
      const card = makeCard(playArea, "Số <span class=\"q-big-number\">" + p.n + "</span> gồm:");
      const options = [[tens, ones]];
      if (ones > 0 && ones !== tens) options.push([ones, tens]);
      [[tens, ones + 1], [tens, ones - 1], [tens + 1, ones], [tens - 1, ones]].forEach(([t, o]) => {
        if (options.length < 3 && t >= 1 && t <= 9 && o >= 0 && o <= 9) options.push([t, o]);
      });
      addChoices(card, options.map(([t, o]) => ({ value: t + ":" + o, html: escapeHtml(partsText(t, o)) })),
        tens + ":" + ones, {
          sayWhenCorrect: "Số " + p.n + " gồm " + partsText(tens, ones),
          explain: (chosen) => {
            const [t, o] = String(chosen).split(":").map(Number);
            return "Trong số " + p.n + ": chữ số bên trái (" + tens + ") chỉ số chục, chữ số bên phải (" + ones +
              ") chỉ số đơn vị → <b>" + partsText(tens, ones) + "</b>. Bé chọn " + partsText(t, o) + " — đó là số " + (t * 10 + o) + ".";
          }
        });
      return prompt;
    },

    /* ---- Hình phẳng ---- */
    "shape": (playArea, p, topic) => {
      const item = topic.items[p.index];
      const others = ui.shuffle(topic.items.filter((/** @type {any} */ other) => other !== item)).slice(0, 2);
      const color = pickOne(SHAPE_COLORS);
      if (p.ask === "pick") {
        const prompt = "Chọn " + item.name;
        const card = makeCard(playArea, escapeHtml(capitalize(prompt)));
        addChoices(card, [item].concat(others).map((/** @type {any} */ shape) =>
          ({ value: shape.shape, html: shapeSvg(shape.shape, pickOne(SHAPE_COLORS)) })),
        item.shape, { kind: "picture", sayWhenCorrect: "Đây là " + item.name, explain: explainShape });
        return prompt;
      }
      const prompt = p.ask === "example" ? "Đồ vật này có dạng hình gì?" : "Đây là hình gì?";
      const card = makeCard(playArea, prompt);
      addBlock(card, p.ask === "example" ? ui.emojiHtml(p.example) : shapeSvg(item.shape, color),
        p.ask === "example" ? "q-emoji" : "q-figure q-figure--shape");
      addChoices(card, [item].concat(others).map((/** @type {any} */ shape) =>
        ({ value: shape.shape, html: escapeHtml(capitalize(shape.name)) })),
      item.shape, { sayWhenCorrect: capitalize(item.name), explain: explainShape });
      return prompt;

      /** @param {string} chosen  mã hình bé chọn */
      function explainShape(chosen) {
        const picked = topic.items.find((/** @type {any} */ other) => other.shape === chosen);
        /** @param {any} shape */
        const fact = (shape) => (SHAPE_FACTS[shape.shape] ? " " + SHAPE_FACTS[shape.shape] : "");
        return (p.ask === "example" ? "Đồ vật " + ui.emojiHtml(p.example) + " có dạng " : "Đây là ") + "<b>" + item.name +
          "</b>:" + fact(item) + "." + (picked ? " Còn " + picked.name + " thì" + fact(picked) + "." : "");
      }
    },

    /* ---- Hình khối ---- */
    "solid": (playArea, p, topic) => {
      const item = topic.items[p.index];
      const others = topic.items.filter((/** @type {any} */ other) => other !== item);
      if (p.ask === "pick") {
        const prompt = "Đồ vật nào có dạng " + item.name + "?";
        const card = makeCard(playArea, escapeHtml(prompt));
        addBlock(card, solid3dHtml(item.name, "solid3d--prompt"), "q-figure");
        const otherExamples = ui.shuffle([].concat(...others.map((/** @type {any} */ other) => other.examples)));
        const correctExample = p.example || pickOne(item.examples);
        addChoices(card, [{ value: "yes", html: ui.emojiHtml(correctExample) }].concat(
          otherExamples.slice(0, 2).map((/** @type {string} */ example) => ({ value: "no:" + example, html: ui.emojiHtml(example) }))),
        "yes", { kind: "picture", sayWhenCorrect: capitalize(item.name),
          explain: (chosen) => {
            const example = String(chosen).slice(3);
            const picked = others.find((/** @type {any} */ other) => other.examples.includes(example));
            return solid3dHtml(item.name) + capitalize(item.name) + " " + (SOLID_FACTS[item.name] || "") + ": " + ui.emojiHtml(correctExample) +
              " có dạng <b>" + item.name + "</b>." + (picked ? " Còn " + ui.emojiHtml(example) + " có dạng " + picked.name +
              " — " + (SOLID_FACTS[picked.name] || "") + "." : "");
          } });
        return prompt;
      }
      const prompt = "Đồ vật này có dạng khối gì?";
      const card = makeCard(playArea, prompt);
      addBlock(card, ui.emojiHtml(p.example), "q-emoji");
      // Topic with only 2 solids: borrow other solid names so there are always 3 choices
      const wrongNames = ui.shuffle(others.map((/** @type {any} */ other) => other.name)).concat(
        ui.shuffle(SOLID_NAMES.filter((name) => name !== item.name && !others.some((/** @type {any} */ other) => other.name === name))));
      addChoices(card, [item.name].concat(wrongNames.slice(0, 2)).map((name) =>
        ({ value: name, html: solid3dHtml(name) + escapeHtml(capitalize(name)) })),
      item.name, { sayWhenCorrect: capitalize(item.name),
        explain: (chosen) => solid3dHtml(item.name) + ui.emojiHtml(p.example) + " có dạng <b>" + item.name + "</b>: " + (SOLID_FACTS[item.name] || "") +
          ". Còn " + chosen + " thì " + (SOLID_FACTS[chosen] || "khác") + "." });
      return prompt;
    },

    /* ---- Vị trí ---- */
    "position": (playArea, p, topic) => {
      const item = topic.items[p.index];
      const wrongRelations = POSITION_WRONG[item.relation];
      if (p.ask === "pick") {
        const sentence = item.thingName + " " + relationLabel(item.relation) + " " + item.refName;
        const prompt = "Tranh nào: " + sentence + "?";
        const card = makeCard(playArea, escapeHtml(prompt));
        addChoices(card, [item.relation].concat(wrongRelations).map((relation) =>
          ({ value: relation, html: positionSceneHtml(item, relation) })),
        item.relation, { kind: "group", sayWhenCorrect: capitalize(sentence),
          explain: (chosen) => "“" + capitalize(sentence) + "” nghĩa là " + item.thingName + " " +
            RELATION_FACTS[item.relation].replace("vật kia", item.refName).replace("hai vật", item.refName) +
            ". Trong tranh bé chọn, " + item.thingName + " lại " + relationLabel(chosen) + " " + item.refName + "." });
        return "Chọn tranh: " + sentence;
      }
      const prompt = capitalize(item.thingName) + " ở đâu so với " + item.refName + "?";
      const card = makeCard(playArea, escapeHtml(prompt));
      addBlock(card, positionSceneHtml(item, item.relation), "q-figure q-figure--scene");
      addChoices(card, [item.relation].concat(wrongRelations).map((relation) =>
        ({ value: relation, html: escapeHtml(capitalize(relationLabel(relation))) })),
      item.relation, { sayWhenCorrect: capitalize(item.thingName) + " " + relationLabel(item.relation) + " " + item.refName,
        explain: (chosen) => "Nhìn tranh: " + item.thingName + " " + RELATION_FACTS[item.relation]
          .replace("vật kia", item.refName).replace("hai vật", item.refName) + ", nên " + item.thingName + " <b>" +
          relationLabel(item.relation) + "</b> " + item.refName + ". “" + capitalize(relationLabel(chosen)) + "” là khi " +
          item.thingName + " " + RELATION_FACTS[chosen].replace("vật kia", item.refName).replace("hai vật", item.refName) + "." });
      return prompt;
    },

    /* ---- Quy luật ---- */
    "pattern": (playArea, p, topic) => {
      const objects = topic.objects;
      /** @type {Record<string, string>} */
      const letterToObject = {
        A: objects[p.start % objects.length],
        B: objects[(p.start + 1) % objects.length],
        C: objects[(p.start + 2) % objects.length]
      };
      const unit = p.pattern.split("");
      const shownCount = unit.length * 2 + (p.start % unit.length); // 2 lượt đủ + vài vật
      const sequence = range(0, shownCount).map((index) => letterToObject[unit[index % unit.length]]);
      const answer = sequence.pop();
      const card = makeCard(playArea, "Tiếp theo là hình gì?");
      addBlock(card, sequence.map((emoji) => '<span class="pattern__item">' + ui.emojiHtml(emoji) + "</span>").join("") +
        '<span class="pattern__item pattern__item--blank">?</span>', "pattern");
      const choiceObjects = Array.from(new Set(unit.map((letter) => letterToObject[letter])));
      const extra = ui.shuffle(objects.filter((/** @type {string} */ emoji) => !choiceObjects.includes(emoji)));
      while (choiceObjects.length < 3 && extra.length) choiceObjects.push(extra.pop());
      const unitHtml = unit.map((letter) => ui.emojiHtml(letterToObject[letter])).join(" ");
      addChoices(card, choiceObjects.map((emoji) => ({ value: emoji, html: ui.emojiHtml(emoji) })), String(answer), {
        kind: "picture",
        explain: () => "Các hình lặp lại theo nhóm [ " + unitHtml + " ], hết nhóm thì bắt đầu lại từ đầu: [ " + unitHtml +
          " ] [ " + unitHtml + " ]… Hình cuối cùng là " + ui.emojiHtml(String(sequence[sequence.length - 1])) +
          ", nên tiếp theo phải là " + ui.emojiHtml(String(answer)) + "."
      });
      return "Tiếp theo là hình gì?";
    },

    /* ---- To – nhỏ, dài – ngắn, cao – thấp ---- */
    "size": (playArea, p, topic) => {
      const isMax = p.ask === "max";
      /** @type {Record<string, string[]>} */
      const words = { "to-nhỏ": ["to nhất", "nhỏ nhất"], "dài-ngắn": ["dài nhất", "ngắn nhất"], "cao-thấp": ["cao nhất", "thấp nhất"] };
      const word = words[p.relation][isMax ? 0 : 1];
      const prompt = "Chọn cái " + word;
      const card = makeCard(playArea, escapeHtml(prompt));
      /** @type {number[][]} */
      const sizeSets = [[1, 2, 3], [2, 3, 5], [1, 3, 4], [1, 2, 4], [2, 4, 5]];
      const sizes = sizeSets[p.variant % sizeSets.length];
      const answer = isMax ? Math.max(...sizes) : Math.min(...sizes);
      const color = SHAPE_COLORS[p.variant % SHAPE_COLORS.length];
      /** @param {number} size @returns {string} */
      let draw;
      if (p.relation === "to-nhỏ") {
        const emoji = (topic.bigObjects || ["🎈"])[p.variant % (topic.bigObjects || ["🎈"]).length];
        draw = (size) => '<span class="size-obj" style="--k:' + (0.3 + size * 0.14) + '">' + ui.emojiHtml(emoji) + "</span>";
      } else if (p.relation === "dài-ngắn") {
        draw = (size) => '<span class="size-pencil">' + pencilSvg(size + 1, 6, color) + "</span>";
      } else {
        draw = (size) => towerHtml(size + 1, 6, color);
      }
      /** @type {Record<string, string[]>} */
      const adjectives = { "to-nhỏ": ["to", "nhỏ"], "dài-ngắn": ["dài", "ngắn"], "cao-thấp": ["cao", "thấp"] };
      const adjective = adjectives[p.relation][isMax ? 0 : 1];
      addChoices(card, sizes.map((size) => ({ value: size, html: draw(size) })), answer, {
        kind: "group", sayWhenCorrect: "Đúng rồi, cái này " + word,
        explain: () => "So sánh cả 3 cái: cái <b>" + word + "</b> là cái " + adjective + " hơn cả hai cái còn lại. " +
          "Cái bé chọn chưa phải " + word + " vì vẫn còn cái " + adjective + " hơn nó."
      });
      return prompt;
    },

    /* ---- Đo độ dài bằng thước (cm) ---- */
    "measure-cm": (playArea, p, topic) => {
      const prompt = "Bút chì dài mấy xăng-ti-mét?";
      const card = makeCard(playArea, prompt);
      const scale = topic.max + 1;
      addBlock(card, '<div class="measure__pencil">' + pencilSvg(p.n, scale, pickOne(SHAPE_COLORS), 14) + "</div>" +
        rulerSvg(scale), "measure");
      addChoices(card, numberChoices([p.n].concat(nearNumbers(p.n, 2, 1, scale)), " cm"), p.n, {
        sayWhenCorrect: "Bút chì dài " + p.n + " xăng-ti-mét",
        explain: (chosen) => "Đầu bút chì đặt ở vạch 0, đầu nhọn chạm vạch <b>" + p.n + "</b> → bút chì dài " + p.n +
          " cm. Nếu dài " + chosen + " cm thì đầu nhọn phải chạm vạch " + chosen + "."
      });
      return prompt;
    },

    /* ---- Xem giờ đúng ---- */
    "clock": (playArea, p, topic) => {
      const hours = topic.hours || range(1, 12);
      if (p.minute || (topic.minutes && topic.minutes.length > 1)) return renderClockMinutes(playArea, p, topic);
      const wrongHours = ui.shuffle(hours.filter((/** @type {number} */ hour) => hour !== p.hour)).slice(0, 2);
      if (p.ask === "pick") {
        const prompt = "Đồng hồ nào chỉ " + p.hour + " giờ?";
        const card = makeCard(playArea, escapeHtml(prompt));
        addChoices(card, [p.hour].concat(wrongHours).map((hour) => ({ value: hour, html: clockSvg(hour) })), p.hour, {
          kind: "picture", sayWhenCorrect: p.hour + " giờ",
          explain: (chosen) => p.hour + " giờ đúng: kim ngắn (kim giờ) chỉ số <b>" + p.hour + "</b>, kim dài (kim phút) chỉ số 12. " +
            "Đồng hồ bé chọn có kim ngắn chỉ số " + chosen + " → " + chosen + " giờ."
        });
        return prompt;
      }
      const prompt = "Đồng hồ chỉ mấy giờ?";
      const card = makeCard(playArea, prompt);
      addBlock(card, clockSvg(p.hour), "q-figure q-figure--clock");
      addChoices(card, numberChoices([p.hour].concat(wrongHours), " giờ"), p.hour, {
        sayWhenCorrect: p.hour + " giờ",
        explain: () => "Kim dài (kim phút) chỉ số 12 nên là giờ đúng. Kim ngắn (kim giờ) chỉ số <b>" + p.hour +
          "</b> → " + p.hour + " giờ."
      });
      return prompt;
    },

    /* ---- Các ngày trong tuần ---- */
    "weekday": (playArea, p, topic) => {
      const days = topic.days;
      const count = days.length;
      const today = days[p.index];
      const isNext = p.ask === "next";
      const answer = days[(p.index + (isNext ? 1 : count - 1)) % count];
      const question = isNext ? "Ngày mai là thứ mấy?" : "Hôm qua là thứ mấy?";
      const card = makeCard(playArea, "Hôm nay là <b>" + escapeHtml(today) + "</b>.<br>" + question);
      addBlock(card, ui.emojiHtml("📅") + '<span class="day-card__name">' + escapeHtml(capitalize(today)) + "</span>", "day-card");
      const opposite = days[(p.index + (isNext ? count - 1 : 1)) % count];
      const others = ui.shuffle(days.filter((/** @type {string} */ day) => day !== answer && day !== opposite && day !== today));
      addChoices(card, [answer, opposite, others[0]].map((day) => ({ value: day, html: escapeHtml(capitalize(day)) })), answer, {
        sayWhenCorrect: (isNext ? "Ngày mai là " : "Hôm qua là ") + answer,
        explain: (chosen) => "Các ngày trong tuần lần lượt: " + days.join(" → ") + " → rồi lại " + days[0] + ". Hôm nay là " +
          today + " thì " + (isNext ? "ngày mai là ngày ngay sau" : "hôm qua là ngày ngay trước") + ": <b>" + answer + "</b>." +
          (chosen === opposite ? " Bé chọn " + chosen + " — đó là " + (isNext ? "hôm qua" : "ngày mai") + " (nhầm chiều)." : "")
      });
      return "Hôm nay là " + today + ". " + question;
    },

    /* ---- Buổi trong ngày ---- */
    "day-time": (playArea, p, topic) => {
      const item = topic.items[p.index];
      const otherNames = ui.shuffle(Array.from(new Set(topic.items.map((/** @type {any} */ other) => other.name)))
        .filter((name) => name !== item.name)).slice(0, 2);
      if (p.ask === "pick") {
        const prompt = "Tranh nào là " + item.name + "?";
        const card = makeCard(playArea, escapeHtml(prompt));
        const otherItems = otherNames.map((name) => pickOne(topic.items.filter((/** @type {any} */ other) => other.name === name)));
        addChoices(card, [item].concat(otherItems).map((/** @type {any} */ choice) =>
          ({ value: choice.name, html: ui.emojiHtml(choice.emoji) })), item.name,
        { kind: "picture", sayWhenCorrect: capitalize(item.name), explain: explainDayTime });
        return prompt;
      }
      const prompt = "Tranh này là buổi nào?";
      const card = makeCard(playArea, prompt);
      addBlock(card, ui.emojiHtml(item.emoji), "q-emoji");
      addChoices(card, [item.name].concat(otherNames).map((name) => ({ value: name, html: escapeHtml(capitalize(name)) })),
        item.name, { sayWhenCorrect: capitalize(item.name), explain: explainDayTime });
      return prompt;

      /** @param {string} chosen */
      function explainDayTime(chosen) {
        return "Tranh " + ui.emojiHtml(item.emoji) + " là <b>" + item.name + "</b>: " + (DAY_TIME_FACTS[item.name] || "") +
          ". Còn " + chosen + " là lúc " + (DAY_TIME_FACTS[chosen] || "") + ".";
      }
    }
  };

  /** @type {Record<string, string>} */
  const OP_WORDS = { "+": "cộng", "-": "trừ", "x": "nhân", ":": "chia" };
  /** @type {Record<string, string>} */
  const OP_SIGNS = { "+": "+", "-": "−", "x": "×", ":": ":" };
  /** @param {string} op */
  function opWord(op) { return OP_WORDS[op]; }
  /** Dấu hiển thị: "−" (dấu trừ thật), "×", ":" @param {string} op */
  function opSign(op) { return OP_SIGNS[op]; }

  /** "a + b = c" với ô "?" @param {string} a @param {string} op @param {string} b @param {string} c */
  function expressionHtml(a, op, b, c) {
    /** @param {string} value */
    const box = (value) => value === "?"
      ? '<span class="num-box num-box--blank">?</span>'
      : '<span class="expression__num">' + escapeHtml(formatNumber(value)) + "</span>";
    return box(a) + '<span class="expression__op">' + opSign(op) + "</span>" + box(b) +
      '<span class="expression__op">=</span>' + box(c);
  }

  /** @param {HTMLElement} playArea @param {Problem} p @param {MathTopic} topic @returns {string} */
  function renderArithmetic(playArea, p, topic) {
    const result = compute(p.a, p.op, p.b);
    const card = makeCard(playArea, "Bằng mấy?");
    if (topic.pictures && topic.objects && (p.op === "+" || p.op === "-") && Math.max(p.a, p.b, result) <= 10) {
      const emoji = pickOne(topic.objects);
      addBlock(card, p.op === "+"
        ? objectGroupHtml(p.a, emoji) + '<span class="expression__op">+</span>' + objectGroupHtml(p.b, emoji)
        : objectGroupHtml(p.a, emoji, p.b), "q-figure q-figure--row");
    }
    addBlock(card, expressionHtml(String(p.a), p.op, String(p.b), "?"), "expression");
    const wrong = result >= 100 ? bigNear(result) : nearNumbers(result, 2, 0, Math.max(topic.max || 0, result + 5, 10));
    addChoices(card, numberChoices([result].concat(wrong)), result, {
      sayWhenCorrect: p.a + " " + opWord(p.op) + " " + p.b + " bằng " + result,
      explain: (chosen) => explainArithmetic(p.a, p.op, p.b) + "<br>" + chosenNumberNote(chosen, result)
    });
    return p.a + " " + opWord(p.op) + " " + p.b + " bằng mấy?";
  }

  /** @param {HTMLElement} playArea @param {Problem} p @param {MathTopic} topic
   *  @param {boolean} useWords  true = chọn chữ (mẫu giáo), false = chọn dấu */
  function renderCompare(playArea, p, topic, useWords) {
    const swap = Math.random() < 0.5;
    const left = swap ? p.b : p.a;
    const right = swap ? p.a : p.b;
    const answer = left > right ? ">" : left < right ? "<" : "=";
    /** @type {Record<string, string>} */
    const words = { ">": "lớn hơn", "<": "bé hơn", "=": "bằng" };
    const card = makeCard(playArea, useWords ? "Số bên trái thế nào so với số bên phải?" : "Chọn dấu &gt;, &lt; hay =");
    const showPictures = useWords && topic.objects && Math.max(left, right) <= 10;
    const [leftEmoji, rightEmoji] = showPictures ? twoObjects(topic.objects) : ["", ""];
    /** @param {number} n @param {string} emoji */
    const side = (n, emoji) => '<div class="compare__side"><span class="expression__num">' + formatNumber(n) + "</span>" +
      (showPictures ? objectGroupHtml(n, emoji) : "") + "</div>";
    addBlock(card, side(left, leftEmoji) + '<span class="num-box num-box--blank">?</span>' + side(right, rightEmoji),
      "expression compare");
    addChoices(card, [">", "<", "="].map((sign) => ({
      value: sign, html: useWords ? escapeHtml(words[sign]) : '<span class="num-choice">' + escapeHtml(sign) + "</span>"
    })), answer, {
      shuffle: false,
      sayWhenCorrect: left + " " + words[answer] + " " + right,
      explain: (chosen) => explainCompare(left, right, !useWords) + (useWords ? " Nói: " + left + " <b>" + words[answer] + "</b> " + right +
        ". Bé chọn “" + words[chosen] + "” là chưa đúng." : " Bé chọn dấu “" + SIGN_HTML[chosen] + "” là chưa đúng.")
    });
    return "So sánh " + left + " và " + right;
  }

  /* =======================================================================
     KIỂU HỎI THÊM CHO LỚP 2 (Toán 2 KNTT) — tách riêng cho dễ đọc,
     gộp vào GENERATORS / RENDERERS ở cuối file.
     ===================================================================== */

  /** Tên thành phần phép tính (Bài 3, 38, 42) @type {Record<string, string[]>} */
  const TERM_NAMES = {
    "+": ["số hạng", "số hạng", "tổng"],
    "-": ["số bị trừ", "số trừ", "hiệu"],
    "x": ["thừa số", "thừa số", "tích"],
    ":": ["số bị chia", "số chia", "thương"]
  };
  /** Tên thứ theo Date.getDay() (0 = Chủ nhật) */
  const WEEKDAY_NAMES = ["Chủ nhật", "thứ Hai", "thứ Ba", "thứ Tư", "thứ Năm", "thứ Sáu", "thứ Bảy"];

  /** Số có 3 chữ số: tấm trăm, que chục, khối đơn vị @param {HTMLElement} playArea @param {Problem} p */
  function renderHundreds(playArea, p) {
    const h = Math.floor(p.n / 100);
    const t = Math.floor(p.n / 10) % 10;
    const o = p.n % 10;
    /** @param {number[]} digits */
    const partsText = ([a, b, c]) => a + " trăm " + b + " chục " + c + " đơn vị";
    /** @param {number[]} digits */
    const expandedText = ([a, b, c]) => [a * 100, b * 10, c].filter((n) => n > 0).join(" + ");
    // các bộ chữ số "gần đúng" làm lựa chọn sai: đảo chữ số, lệch 1
    /** @type {number[][]} */
    const wrongDigits = [];
    [[t, h, o], [h, o, t], [o, t, h], [h + 1, t, o], [h, t + 1, o], [h, t, o + 1], [h - 1, t, o]].forEach((digits) => {
      const value = digits[0] * 100 + digits[1] * 10 + digits[2];
      const valid = digits[0] >= 1 && digits[0] <= 9 && digits[1] >= 0 && digits[1] <= 9 && digits[2] >= 0 && digits[2] <= 9;
      if (valid && value !== p.n && wrongDigits.length < 2 &&
          !wrongDigits.some((other) => other.join() === digits.join())) wrongDigits.push(digits);
    });
    const toNumber = (/** @type {number[]} */ d) => d[0] * 100 + d[1] * 10 + d[2];
    if (p.ask === "to-number") {
      const prompt = partsText([h, t, o]) + " là số nào?";
      const card = makeCard(playArea, escapeHtml(capitalize(prompt)));
      addBlock(card, baseTenHtml(t, o, h), "q-figure");
      addChoices(card, numberChoices([p.n].concat(wrongDigits.map(toNumber))), p.n, {
        sayWhenCorrect: capitalize(partsText([h, t, o])) + " là " + p.n,
        explain: (chosen) => h + " trăm là " + h * 100 + ", " + t + " chục là " + t * 10 + ", " + o + " đơn vị là " + o + ": " +
          expandedText([h, t, o]) + " = <b>" + p.n + "</b>. Viết lần lượt chữ số hàng trăm, hàng chục, hàng đơn vị: " +
          h + ", " + t + ", " + o + ". Số bé chọn (" + chosen + ") gồm " + partsText(digitsFromOnes(Number(chosen)).reverse()) + "."
      });
      return prompt;
    }
    const isExpanded = p.ask === "expanded";
    const format = isExpanded ? expandedText : partsText;
    const prompt = isExpanded ? "Viết số " + p.n + " thành tổng" : "Số " + p.n + " gồm mấy trăm, mấy chục, mấy đơn vị?";
    const card = makeCard(playArea, (isExpanded ? "Viết số " : "Số ") + '<span class="q-big-number">' + p.n + "</span>" +
      (isExpanded ? " thành tổng:" : " gồm:"));
    addChoices(card, [[h, t, o]].concat(wrongDigits).map((digits) =>
      ({ value: toNumber(digits), html: escapeHtml(format(digits)) })), p.n, {
      sayWhenCorrect: p.n + (isExpanded ? " bằng " : " gồm ") + format([h, t, o]).replace(/\+/g, "cộng"),
      explain: (chosen) => "Số " + p.n + ": chữ số " + h + " ở hàng trăm, " + t + " ở hàng chục, " + o + " ở hàng đơn vị → <b>" +
        escapeHtml(format([h, t, o])) + "</b>. Lựa chọn của bé ứng với số " + chosen + ", không phải " + p.n + "."
    });
    return prompt;
  }

  /** Đồng hồ có phút (Bài 29) @param {HTMLElement} playArea @param {Problem} p @param {MathTopic} topic */
  function renderClockMinutes(playArea, p, topic) {
    /** @param {number} hour @param {number} minute */
    const label = (hour, minute) => hour + " giờ" + (minute ? " " + minute + " phút" : "");
    /** @type {number[][]} */
    const wrong = [];
    const nextHour = p.hour % 12 + 1;
    const prevHour = p.hour === 1 ? 12 : p.hour - 1;
    ui.shuffle((topic.minutes || [0]).filter((/** @type {number} */ m) => m !== p.minute)
      .map((/** @type {number} */ m) => [p.hour, m]))
      .concat([[nextHour, p.minute], [prevHour, p.minute]])
      .forEach((pair) => { if (wrong.length < 2) wrong.push(pair); });
    const answerLabel = label(p.hour, p.minute);
    const say = p.minute === 30 ? answerLabel + ", hay " + p.hour + " giờ rưỡi" : answerLabel;
    if (p.ask === "pick") {
      const prompt = "Đồng hồ nào chỉ " + answerLabel + "?";
      const card = makeCard(playArea, escapeHtml(prompt));
      addChoices(card, [[p.hour, p.minute]].concat(wrong).map(([hour, minute]) =>
        ({ value: label(hour, minute), html: clockSvg(hour, minute) })), answerLabel,
      { kind: "picture", sayWhenCorrect: say, explain: explainClock });
      return prompt;
    }
    const prompt = "Đồng hồ chỉ mấy giờ?";
    const card = makeCard(playArea, prompt);
    addBlock(card, clockSvg(p.hour, p.minute), "q-figure q-figure--clock");
    addChoices(card, [[p.hour, p.minute]].concat(wrong).map(([hour, minute]) =>
      ({ value: label(hour, minute), html: escapeHtml(label(hour, minute)) })), answerLabel,
    { sayWhenCorrect: say, explain: explainClock });
    return prompt;

    /** @param {string} chosen */
    function explainClock(chosen) {
      const minuteNumber = p.minute ? p.minute / 5 : 12;
      return "Kim ngắn (kim giờ) chỉ " + (p.minute ? "qua số " + p.hour + " một chút" : "số " + p.hour) + " → " + p.hour +
        " giờ. Kim dài (kim phút) chỉ số " + minuteNumber + " → " + (p.minute ? p.minute + " phút (mỗi số trên mặt đồng hồ ứng với 5 phút: " +
        minuteNumber + " × 5 = " + p.minute + ")" : "giờ đúng") + ". Vậy là <b>" + answerLabel + "</b>. Bé chọn " + chosen + ".";
    }
  }

  /** Cân đĩa: --tilt âm = bên trái nặng hơn @param {string} leftHtml @param {string} rightHtml @param {number} tilt */
  function balanceHtml(leftHtml, rightHtml, tilt) {
    return '<div class="balance" style="--tilt:' + tilt + 'deg"><div class="balance__beam">' +
      '<div class="balance__pan balance__pan--left">' + leftHtml + "</div>" +
      '<div class="balance__pan balance__pan--right">' + rightHtml + "</div></div>" +
      '<div class="balance__stand"></div></div>';
  }
  /** Quả cân: tách kg thành 5, 2, 1 @param {number} kg @returns {string} */
  function weightsHtml(kg) {
    let html = "";
    let rest = kg;
    [5, 2, 1].forEach((size) => {
      while (rest >= size) { html += '<span class="weight weight--' + size + '">' + size + "kg</span>"; rest -= size; }
    });
    return html;
  }
  /** Can / chai đựng nước, ghi dung tích @param {number} litres */
  function jugSvg(litres) {
    const height = 40 + litres * 10;
    return '<svg class="jug-svg" viewBox="0 0 40 ' + (height + 4) + '" style="height:' + (height * 1.8) + 'px">' +
      '<rect x="14" y="2" width="12" height="8" rx="2" fill="#adb5bd"/>' +
      '<rect x="4" y="10" width="32" height="' + (height - 8) + '" rx="7" fill="#d0ebff" stroke="#339af0" stroke-width="2"/>' +
      '<rect x="6" y="' + (18) + '" width="28" height="' + (height - 18) + '" rx="5" fill="#74c0fc"/>' +
      '<text x="20" y="' + (height / 2 + 15) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#1c3d5a">' +
      litres + " l</text></svg>";
  }
  /** Tờ tiền (hình đơn giản, không mô phỏng tiền thật) @param {{ value: number, color: string }} note */
  /** Biểu đồ hình quạt tròn: values là % (tổng 100)
   *  @param {any[]} categories @param {number[]} values @param {(c: any) => string} labelOf */
  function pieChartHtml(categories, values, labelOf) {
    const colors = ["#4dabf7", "#ff922b", "#69db7c", "#f783ac", "#ffd43b", "#9775fa"];
    let start = 0;
    const slices = values.map((value, i) => {
      const end = start + value / 100 * 2 * Math.PI;
      const point = (/** @type {number} */ angle) => (50 + 45 * Math.sin(angle)).toFixed(2) + "," + (50 - 45 * Math.cos(angle)).toFixed(2);
      const mid = (start + end) / 2;
      const path = '<path d="M50,50 L' + point(start) + " A45,45 0 " + (end - start > Math.PI ? 1 : 0) + ",1 " + point(end) +
        ' Z" fill="' + colors[i % colors.length] + '" stroke="#fff" stroke-width="1"/>' +
        '<text x="' + (50 + 28 * Math.sin(mid)).toFixed(1) + '" y="' + (52 - 28 * Math.cos(mid)).toFixed(1) +
        '" font-size="8" font-weight="800" text-anchor="middle" fill="#212529">' + value + "%</text>";
      start = end;
      return path;
    }).join("");
    const legend = categories.map((/** @type {any} */ c, i) =>
      '<span class="pie-legend__item"><i style="background:' + colors[i % colors.length] + '"></i>' + labelOf(c) + "</span>").join("");
    return '<div class="pie-chart"><svg viewBox="0 0 100 100">' + slices + '</svg><div class="pie-legend">' + legend + "</div></div>";
  }

  function noteHtml(note) {
    return '<span class="note" style="background:' + note.color + '"><b>' + formatNumber(note.value) + "</b><small>đồng</small></span>";
  }

  /** Cách giải bài toán có lời văn kiểu đặc biệt (template.solve trong data).
   *  Số trong numbers theo đúng thứ tự {a}, {b}, {c}… của câu. @type {Record<string, (...n: number[]) => number>} */
  const SOLVERS = {
    "sum-diff-big":    (sum, diff) => (sum + diff) / 2,       // tổng – hiệu → số lớn
    "sum-diff-small":  (sum, diff) => (sum - diff) / 2,       // tổng – hiệu → số bé
    "sum-ratio-small": (sum, m, n) => sum / (m + n) * m,      // tổng – tỉ (bé/lớn = m/n)
    "sum-ratio-big":   (sum, m, n) => sum / (m + n) * n,
    "diff-ratio-small": (diff, m, n) => diff / (n - m) * m,   // hiệu – tỉ
    "diff-ratio-big":  (diff, m, n) => diff / (n - m) * n,
    "average":         (...values) => values.reduce((total, v) => total + v, 0) / values.length,
    "unit-rate":       (total, parts, wanted) => total / parts * wanted, // rút về đơn vị
    "percent-of":      (percent, whole) => whole * percent / 100,       // p% của x
    "percent-ratio":   (part, whole) => part / whole * 100,             // a là bao nhiêu % của b
    "map-scale":       (scale, length) => scale * length / 100,         // tỉ lệ 1:scale, length cm → m
    "map-length":      (scale, km) => km * 100000 / scale,              // km thật → cm trên bản đồ
    "speed":           (distance, time) => distance / time,
    "distance":        (speed, time) => speed * time,
    "time":            (distance, speed) => distance / speed
  };

  /** Cách giải từng dạng SOLVERS (cùng thứ tự số như SOLVERS) @type {Record<string, (n: number[]) => string>} */
  const SOLVER_STEPS = {
    "sum-diff-big":    ([sum, diff]) => "Số lớn = (tổng + hiệu) : 2 = (" + f(sum) + " + " + f(diff) + ") : 2 = " + f((sum + diff) / 2) + ".",
    "sum-diff-small":  ([sum, diff]) => "Số bé = (tổng − hiệu) : 2 = (" + f(sum) + " − " + f(diff) + ") : 2 = " + f((sum - diff) / 2) + ".",
    "sum-ratio-small": ([sum, m, n]) => ratioSteps("Tổng", sum, m + n, m + " + " + n, m, "Số bé"),
    "sum-ratio-big":   ([sum, m, n]) => ratioSteps("Tổng", sum, m + n, m + " + " + n, n, "Số lớn"),
    "diff-ratio-small": ([diff, m, n]) => ratioSteps("Hiệu", diff, n - m, n + " − " + m, m, "Số bé"),
    "diff-ratio-big":  ([diff, m, n]) => ratioSteps("Hiệu", diff, n - m, n + " − " + m, n, "Số lớn"),
    "average":         (values) => "Trung bình cộng = tổng các số : số các số = (" + values.map(f).join(" + ") + ") : " +
      values.length + " = " + f(values.reduce((t, v) => t + v, 0)) + " : " + values.length + " = " + f(SOLVERS.average(...values)) + ".",
    "unit-rate":       ([total, parts, wanted]) => "Rút về đơn vị: 1 phần là " + f(total) + " : " + parts + " = " + f(total / parts) +
      ". " + wanted + " phần là " + f(total / parts) + " × " + wanted + " = " + f(total / parts * wanted) + ".",
    "percent-of":      ([percent, whole]) => percent + "% của " + f(whole) + " = " + f(whole) + " × " + percent + " : 100 = " +
      f(whole * percent / 100) + ".",
    "percent-ratio":   ([part, whole]) => "Tỉ số phần trăm = " + f(part) + " : " + f(whole) + " × 100 = " + f(part / whole * 100) + "%.",
    "map-scale":       ([scale, length]) => "Tỉ lệ 1 : " + f(scale) + " nghĩa là 1 cm trên bản đồ ứng với " + f(scale) +
      " cm ngoài thực tế. Độ dài thật: " + length + " × " + f(scale) + " = " + f(length * scale) + " cm = " + f(length * scale / 100) +
      " m (chia cho 100 để đổi cm ra m).",
    "map-length":      ([scale, km]) => "Đổi ra xăng-ti-mét: " + km + " km = " + f(km * 100000) + " cm. Độ dài trên bản đồ: " +
      f(km * 100000) + " : " + f(scale) + " = " + f(km * 100000 / scale) + " cm.",
    "speed":           ([distance, time]) => "Vận tốc = quãng đường : thời gian = " + distance + " : " + time + " = " + distance / time + " (km/giờ).",
    "distance":        ([speed, time]) => "Quãng đường = vận tốc × thời gian = " + speed + " × " + time + " = " + speed * time + " (km).",
    "time":            ([distance, speed]) => "Thời gian = quãng đường : vận tốc = " + distance + " : " + speed + " = " + distance / speed + " (giờ)."
  };
  /** @param {number} n */
  function f(n) { return formatNumber(n); }
  /** Bài toán tổng – tỉ / hiệu – tỉ (vẽ sơ đồ đoạn thẳng) */
  /** @param {string} kind @param {number} value @param {number} parts @param {string} partsText @param {number} take @param {string} name */
  function ratioSteps(kind, value, parts, partsText, take, name) {
    return "Vẽ sơ đồ: " + (kind === "Tổng" ? "tổng" : "hiệu") + " số phần bằng nhau là " + partsText + " = " + parts + " (phần). " +
      "Giá trị 1 phần: " + f(value) + " : " + parts + " = " + f(value / parts) + ". " + name + ": " + f(value / parts) + " × " + take +
      " = " + f(value / parts * take) + ".";
  }
  /** Gợi ý chọn phép tính cho bài toán 1 bước @type {Record<string, string>} */
  const OP_HINTS = {
    "+": "Gộp lại / thêm vào / nhiều hơn → làm phép cộng",
    "-": "Bớt đi / còn lại / ít hơn → làm phép trừ",
    "x": "Có nhiều nhóm bằng nhau → làm phép nhân",
    ":": "Chia đều thành các phần bằng nhau → làm phép chia"
  };
  /** Lời giải bài toán có lời văn @param {any} template @param {number[]} numbers @param {string[]} ops
   *  @param {number} answer @returns {string} */
  function explainWordProblem(template, numbers, ops, answer) {
    const result = " Đáp số: <b>" + f(answer) + (template.unit ? " " + escapeHtml(template.unit) : "") + "</b>.";
    if (template.solve) return SOLVER_STEPS[template.solve](numbers) + result;
    if (ops.length === 1) {
      return OP_HINTS[ops[0]] + ": " + f(numbers[0]) + " " + opSign(ops[0]) + " " + f(numbers[1]) + " = " + f(answer) + "." + result;
    }
    let value = numbers[0];
    const steps = ops.map((op, i) => {
      const next = compute(value, op, numbers[i + 1]);
      const text = "Bước " + (i + 1) + ": " + f(value) + " " + opSign(op) + " " + f(numbers[i + 1]) + " = " + f(next);
      value = next;
      return text;
    });
    return "Giải bằng " + ops.length + " bước tính:<br>" + steps.join("<br>") + "<br>" + result.trim();
  }

  function GRADE2_GENERATORS() {
    /** @type {Record<string, (topic: MathTopic) => Problem[]>} */
    const generators = {
      /* Tia số: 11 vạch, 1 vạch có dấu ? */
      "number-line": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        range(topic.min, topic.max - 10).forEach((start) => {
          if (start % 10) return;
          range(1, 9).forEach((position) => {
            if (position !== 5) list.push({ key: start + ":" + position, start: start, position: position });
          });
        });
        return list;
      },
      /* Thành phần phép tính */
      "term-name": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        operatorsOf(topic).forEach((op) => spreadEvenly(arithmeticPairs(topic, op), 5).forEach(([a, b]) =>
          range(0, 2).forEach((position) => list.push({
            key: a + op + b + ":" + position, word: a + op + b, a: a, b: b, op: op, position: position
          }))));
        return list;
      },
      /* Hơn, kém nhau bao nhiêu */
      "difference": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        arithmeticPairs(topic, "-").forEach(([a, b]) => {
          if (b === 0 || a === b) return;
          ["more", "less"].forEach((ask) => list.push({ key: a + "-" + b + ":" + ask, word: a + "-" + b, a: a, b: b, ask: ask }));
        });
        return list;
      },
      /* Bài toán có lời văn: mỗi mẫu câu × vài cặp số */
      "word-problem": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        topic.problems.forEach((/** @type {any} */ template, index) => {
          if (template.numbers) {   // bài nhiều bước: số ghi sẵn trong data
            template.numbers.forEach((/** @type {number[]} */ numbers) =>
              list.push({ key: index + ":" + numbers.join(","), index: index, numbers: numbers }));
            return;
          }
          const pairs = arithmeticPairs(Object.assign({}, topic, template), template.op)
            .filter(([a, b]) => a > 0 && b > 0 && compute(a, template.op, b) > 0);
          spreadEvenly(pairs, 6).forEach(([a, b]) =>
            list.push({ key: index + ":" + a + template.op + b, index: index, a: a, b: b }));
        });
        return list;
      },
      /* Cân đĩa: đọc số kg / so sánh nặng – nhẹ */
      "weigh": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        topic.objects.forEach((/** @type {any} */ _object, index) => range(0, 2).forEach((variant) => {
          const kg = 2 + (index * 3 + variant * 3) % 8;
          list.push({ key: "read:" + index + ":" + kg, index: index, kg: kg, ask: "read" });
        }));
        topic.objects.forEach((/** @type {any} */ _object, left) => {
          const right = (left + 1) % topic.objects.length;
          ["L", "R", "="].forEach((tilt) => ["heavy", "light"].forEach((ask) => {
            if (tilt === "=" && ask === "light") return;
            list.push({ key: "cmp:" + left + ":" + right + ":" + tilt + ":" + ask, left: left, right: right, tilt: tilt, ask: ask });
          }));
        });
        return list;
      },
      /* Lít: đếm tổng số lít trong các can / chai */
      "liters": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        range(1, topic.max || 10).forEach((total) => {
          if (total <= 6) list.push({ key: total + ":ones", total: total, mixed: false });
          if (total >= 3) list.push({ key: total + ":mixed", total: total, mixed: true });
        });
        return list;
      },
      /* Độ dài đường gấp khúc */
      "polyline-length": () => range(0, 29).map((index) => {
        const count = 2 + index % 3;
        return { key: String(index), lengths: range(0, count - 1).map((j) => 2 + (index * 7 + j * 5) % 8) };
      }),
      /* Lịch tháng: ngày … là thứ mấy / tháng có bao nhiêu ngày */
      "month-calendar": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        (topic.months || range(1, 12)).forEach((/** @type {number} */ month) => {
          list.push({ key: month + ":count", month: month, ask: "count" });
          [(month * 3) % 7 + 1, (month * 5) % 7 + 9, (month * 2) % 7 + 17].forEach((day) =>
            list.push({ key: month + ":" + day, month: month, day: day, ask: "weekday" }));
        });
        return list;
      },
      /* Phép nhân bằng các nhóm đồ vật */
      "mul-groups": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        (topic.groupSizes || [2, 3, 4, 5]).forEach((/** @type {number} */ size) => range(2, 5).forEach((groups) =>
          ["expr", "total"].forEach((ask) => list.push({
            key: size + "x" + groups + ":" + ask, word: size + "x" + groups, size: size, groups: groups, ask: ask
          }))));
        return list;
      },
      /* Phép chia: chia đều vào các đĩa */
      "div-groups": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        (topic.tables || [2, 5]).forEach((/** @type {number} */ plates) => range(1, 5).forEach((each) =>
          list.push({ key: plates * each + ":" + plates, plates: plates, each: each })));
        return list;
      },
      /* Tiền Việt Nam: tính tổng / chọn tờ tiền */
      "money": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        const values = topic.notes.map((/** @type {any} */ note) => note.value);
        values.forEach((/** @type {number} */ value) => list.push({ key: "pick:" + value, value: value, ask: "pick" }));
        const maxTotal = topic.maxTotal || 1000;
        values.forEach((/** @type {number} */ a, i) => values.slice(i).forEach((/** @type {number} */ b, j) => {
          if (a + b <= maxTotal) list.push({ key: "sum:" + a + "+" + b, values: [a, b], ask: "sum" });
          values.slice(i + j).forEach((/** @type {number} */ c) => {
            if (a + b + c <= maxTotal) list.push({ key: "sum:" + a + "+" + b + "+" + c, values: [a, b, c], ask: "sum" });
          });
        }));
        return list;
      },
      /* Biểu đồ tranh */
      "picture-graph": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        const categories = topic.categories;
        // 6 bảng số liệu, mỗi loại 1 số khác nhau (có đúng 1 loại nhiều nhất / ít nhất)
        const tables = topic.tables || [[3, 5, 2, 4, 6, 7], [6, 2, 4, 3, 7, 5], [2, 4, 7, 5, 3, 6],
                        [5, 3, 6, 2, 4, 7], [4, 7, 3, 6, 5, 2], [7, 4, 5, 2, 6, 3]];
        tables.forEach((table, variant) => {
          const counts = categories.map((/** @type {any} */ _category, i) => table[i % table.length]);
          categories.forEach((/** @type {any} */ _category, i) =>
            list.push({ key: variant + ":count:" + i, counts: counts, index: i, ask: "count" }));
          const max = Math.max(...counts);
          const min = Math.min(...counts);
          if (counts.filter((c) => c === max).length === 1) list.push({ key: variant + ":most", counts: counts, ask: "most" });
          if (counts.filter((c) => c === min).length === 1) list.push({ key: variant + ":least", counts: counts, ask: "least" });
        });
        return list;
      },
      /* Chắc chắn, có thể, không thể */
      "chance": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        topic.bags.forEach((/** @type {string[]} */ _bag, bagIndex) => topic.colors.forEach((/** @type {any} */ color) =>
          list.push({ key: bagIndex + ":" + color.name, bagIndex: bagIndex, colorName: color.name })));
        return list;
      },
      /* Câu hỏi soạn sẵn trong data (đơn vị đo, đổi đơn vị…) */
      "quiz": (topic) => topic.quiz.map((/** @type {any} */ _item, index) => ({ key: String(index), index: index }))
    };
    return generators;
  }

  function GRADE2_RENDERERS() {
    /** @type {Record<string, (playArea: HTMLElement, p: Problem, topic: MathTopic) => string>} */
    const renderers = {
      "number-line": (playArea, p, topic) => {
        const answer = p.start + p.position;
        const card = makeCard(playArea, "Số nào ở chỗ dấu ?");
        let marks = "";
        range(0, 10).forEach((i) => {
          const x = 5 + i * 8.6;
          marks += '<line x1="' + x + '" y1="7" x2="' + x + '" y2="15" stroke="#333" stroke-width="0.8"/>';
          if (i === p.position) {
            marks += '<rect x="' + (x - 4.5) + '" y="17" width="9" height="8" rx="1.5" fill="#fff3c4" stroke="#ffb703" stroke-width="0.8"/>' +
              '<text x="' + x + '" y="23.3" text-anchor="middle" font-size="6" font-weight="800" fill="#b08400">?</text>';
          } else if (i === 0 || i === 5 || i === 10) {
            marks += '<text x="' + x + '" y="23.5" text-anchor="middle" font-size="5.5" font-weight="800" fill="#333">' + (p.start + i) + "</text>";
          }
        });
        addBlock(card, '<svg class="number-line" viewBox="0 0 100 27"><line x1="2" y1="11" x2="96" y2="11" stroke="#333" stroke-width="1"/>' +
          '<polygon points="99,11 94,8.5 94,13.5" fill="#333"/>' + marks + "</svg>", "q-figure");
        const mark = p.position <= 2 ? 0 : p.position <= 7 ? 5 : 10;   // vạch có ghi số gần dấu ? nhất
        const gap = p.position - mark;
        addChoices(card, numberChoices([answer].concat(nearNumbers(answer, 2, topic.min, topic.max))), answer, {
          sayWhenCorrect: "Số " + answer,
          explain: (chosen) => "Trên tia số, hai vạch liền nhau hơn kém nhau 1. Dấu ? nằm bên " + (gap > 0 ? "phải" : "trái") +
            " vạch số " + (p.start + mark) + ", cách " + Math.abs(gap) + " vạch → " + (p.start + mark) + (gap > 0 ? " + " : " − ") +
            Math.abs(gap) + " = <b>" + answer + "</b>. " + chosenNumberNote(chosen, answer)
        });
        return "Trên tia số, số nào ở chỗ dấu hỏi?";
      },

      "term-name": (playArea, p) => {
        const result = compute(p.a, p.op, p.b);
        const numbers = [p.a, p.b, result];
        const answer = TERM_NAMES[p.op][p.position];
        const card = makeCard(playArea, "Số được tô màu gọi là gì?");
        addBlock(card, numbers.map((n, index) =>
          '<span class="expression__num' + (index === p.position ? " is-highlight" : "") + '">' + n + "</span>" +
          (index === 0 ? '<span class="expression__op">' + opSign(p.op) + "</span>" : "") +
          (index === 1 ? '<span class="expression__op">=</span>' : "")).join(""), "expression");
        const names = Array.from(new Set(TERM_NAMES[p.op]));
        ui.shuffle(Object.keys(TERM_NAMES).filter((op) => op !== p.op)).forEach((op) => {
          if (names.length < 3) names.push(pickOne(TERM_NAMES[op]));
        });
        const [first, second, third] = TERM_NAMES[p.op];
        addChoices(card, names.map((name) => ({ value: name, html: escapeHtml(capitalize(name)) })), answer, {
          sayWhenCorrect: "Số " + numbers[p.position] + " là " + answer,
          explain: () => "Trong phép " + opWord(p.op) + " " + p.a + " " + opSign(p.op) + " " + p.b + " = " + result + ": " +
            (first === second ? p.a + " và " + p.b + " gọi là " + first : p.a + " là " + first + ", " + p.b + " là " + second) +
            ", " + result + " gọi là " + third + ". Số được tô màu là " + numbers[p.position] + " → <b>" + answer + "</b>."
        });
        return "Trong phép tính " + p.a + " " + opWord(p.op) + " " + p.b + " bằng " + result +
          ", số " + numbers[p.position] + " gọi là gì?";
      },

      "difference": (playArea, p, topic) => {
        const answer = p.a - p.b;
        const prompt = p.ask === "more" ? p.a + " hơn " + p.b + " bao nhiêu?" : p.b + " kém " + p.a + " bao nhiêu?";
        const card = makeCard(playArea, escapeHtml(prompt));
        if (topic.objects && p.a <= 10) {
          const emoji = pickOne(topic.objects);
          addBlock(card, '<div class="diff-rows">' + objectGroupHtml(p.a, emoji) + objectGroupHtml(p.b, emoji) + "</div>", "q-figure");
        }
        addChoices(card, numberChoices([answer].concat(nearNumbers(answer, 2, 1, Math.max(p.a, answer + 3)))), answer, {
          sayWhenCorrect: p.ask === "more" ? p.a + " hơn " + p.b + " là " + answer : p.b + " kém " + p.a + " là " + answer,
          explain: (chosen) => "Muốn biết " + (p.ask === "more" ? p.a + " hơn " + p.b : p.b + " kém " + p.a) +
            " bao nhiêu, lấy số lớn trừ số bé: " + p.a + " − " + p.b + " = <b>" + answer + "</b>. " + chosenNumberNote(chosen, answer)
        });
        return prompt;
      },

      "word-problem": (playArea, p, topic) => {
        const template = topic.problems[p.index];
        // numbers = [a, b, c…]; ops = phép tính lần lượt từ trái sang (bài nhiều bước)
        const numbers = p.numbers || [p.a, p.b];
        const ops = template.ops || [template.op];
        const answer = template.solve ? SOLVERS[template.solve](...numbers)
          : ops.reduce((/** @type {number} */ value, /** @type {string} */ op, /** @type {number} */ i) =>
            compute(value, op, numbers[i + 1]), numbers[0]);
        const letters = ["a", "b", "c", "d"];
        let plainText = template.text;
        let html = escapeHtml(template.text);
        numbers.forEach((/** @type {number} */ n, /** @type {number} */ i) => {
          plainText = plainText.replace("{" + letters[i] + "}", String(n));
          html = html.replace("{" + letters[i] + "}", "<b>" + formatNumber(n) + "</b>");
        });
        const card = makeCard(playArea, ui.emojiHtml(template.emoji));
        card.querySelector(".q-prompt").classList.add("q-prompt--emoji");
        addBlock(card, html, "word-problem");
        const step = answer >= 1000 ? 100 : answer >= 100 ? 10 : 1;
        addChoices(card, numberChoices([answer].concat(nearNumbers(answer, 2, 0, Math.max(answer * 2, 20), step)), " " + template.unit),
          answer, {
            sayWhenCorrect: "Đáp số: " + answer + " " + template.unit,
            explain: (chosen) => explainWordProblem(template, numbers, ops, answer) + "<br>" +
              chosenNumberNote(chosen, answer, template.unit ? " " + template.unit : "")
          });
        return plainText;
      },

      "weigh": (playArea, p, topic) => {
        if (p.ask === "read") {
          const object = topic.objects[p.index];
          const prompt = capitalize(object.name) + " nặng mấy ki-lô-gam?";
          const card = makeCard(playArea, escapeHtml(prompt));
          addBlock(card, balanceHtml(ui.emojiHtml(object.emoji), weightsHtml(p.kg), 0), "q-figure");
          const weights = [];
          let rest = p.kg;
          [5, 2, 1].forEach((size) => { while (rest >= size) { weights.push(size); rest -= size; } });
          addChoices(card, numberChoices([p.kg].concat(nearNumbers(p.kg, 2, 1, 12)), " kg"), p.kg, {
            sayWhenCorrect: capitalize(object.name) + " nặng " + p.kg + " ki-lô-gam",
            explain: (chosen) => "Cân thăng bằng (hai đĩa ngang nhau) nên " + object.name + " nặng bằng các quả cân bên kia: " +
              weights.map((kg) => kg + " kg").join(" + ") + " = <b>" + p.kg + " kg</b>. " + chosenNumberNote(chosen, p.kg, " kg")
          });
          return prompt;
        }
        const left = topic.objects[p.left];
        const right = topic.objects[p.right];
        const tilt = p.tilt === "L" ? -9 : p.tilt === "R" ? 9 : 0;
        const prompt = p.ask === "heavy" ? "Vật nào nặng hơn?" : "Vật nào nhẹ hơn?";
        const card = makeCard(playArea, prompt);
        addBlock(card, balanceHtml(ui.emojiHtml(left.emoji), ui.emojiHtml(right.emoji), tilt), "q-figure");
        let answer = "=";
        if (p.tilt !== "=") answer = (p.ask === "heavy") === (p.tilt === "L") ? "L" : "R";
        addChoices(card, [
          { value: "L", html: ui.emojiHtml(left.emoji) },
          { value: "R", html: ui.emojiHtml(right.emoji) },
          { value: "=", html: '<span class="equal-label">Nặng bằng nhau</span>' }
        ], answer, { kind: "picture", shuffle: false,
          explain: () => {
            if (p.tilt === "=") return "Hai đĩa cân ngang nhau (cân thăng bằng) → " + left.name + " và " + right.name +
              " <b>nặng bằng nhau</b>.";
            const heavy = p.tilt === "L" ? left : right;
            const light = p.tilt === "L" ? right : left;
            return "Đĩa cân nào bị kéo thấp xuống thì vật trên đĩa đó nặng hơn. Đĩa bên " + (p.tilt === "L" ? "trái" : "phải") +
              " thấp hơn → " + heavy.name + " " + ui.emojiHtml(heavy.emoji) + " nặng hơn, " + light.name + " " +
              ui.emojiHtml(light.emoji) + " nhẹ hơn. Câu hỏi hỏi vật <b>" + (p.ask === "heavy" ? "nặng hơn" : "nhẹ hơn") + "</b>.";
          } });
        return prompt;
      },

      "liters": (playArea, p) => {
        /** @type {number[]} */
        const jugs = [];
        let rest = p.total;
        (p.mixed ? [5, 2, 1] : [1]).forEach((size) => { while (rest >= size) { jugs.push(size); rest -= size; } });
        const prompt = "Có tất cả mấy lít nước?";
        const card = makeCard(playArea, prompt);
        addBlock(card, jugs.map(jugSvg).join(""), "q-figure q-figure--row jugs");
        addChoices(card, numberChoices([p.total].concat(nearNumbers(p.total, 2, 1, 12)), " l"), p.total, {
          sayWhenCorrect: "Có " + p.total + " lít nước",
          explain: (chosen) => "Cộng số lít ghi trên các can: " + jugs.map((litres) => litres + " l").join(" + ") + " = <b>" +
            p.total + " l</b>. " + chosenNumberNote(chosen, p.total, " l")
        });
        return prompt;
      },

      "polyline-length": (playArea, p) => {
        const lengths = p.lengths;
        const answer = lengths.reduce((/** @type {number} */ sum, /** @type {number} */ n) => sum + n, 0);
        const prompt = "Đường gấp khúc dài bao nhiêu xăng-ti-mét?";
        const card = makeCard(playArea, "Độ dài đường gấp khúc là bao nhiêu?");
        const step = 90 / lengths.length;
        const points = range(0, lengths.length).map((i) => [5 + i * step, i % 2 ? 12 : 44]);
        let svg = '<svg class="polyline-svg" viewBox="0 0 100 60"><polyline points="' +
          points.map((point) => point.join(",")).join(" ") + '" stroke="#364fc7" stroke-width="2.2" fill="none" stroke-linejoin="round"/>';
        points.forEach(([x, y]) => { svg += '<circle cx="' + x + '" cy="' + y + '" r="2" fill="#e03131"/>'; });
        lengths.forEach((/** @type {number} */ length, i) => {
          const [x1, y1] = points[i];
          const [x2, y2] = points[i + 1];
          // số đo đặt giữa đoạn, viền trắng để nổi trên nét vẽ
          svg += '<text x="' + ((x1 + x2) / 2).toFixed(1) + '" y="' + ((y1 + y2) / 2 + 2).toFixed(1) +
            '" text-anchor="middle" font-size="6" font-weight="800" fill="#e8590c" stroke="#fff" stroke-width="2" ' +
            'paint-order="stroke">' + length + " cm</text>";
        });
        addBlock(card, svg + "</svg>", "q-figure");
        addChoices(card, numberChoices([answer].concat(nearNumbers(answer, 2, 2, 40)), " cm"), answer, {
          sayWhenCorrect: lengths.join(" cộng ") + " bằng " + answer + " xăng-ti-mét",
          explain: (chosen) => "Độ dài đường gấp khúc bằng tổng độ dài các đoạn thẳng của nó: " + lengths.join(" + ") +
            " = <b>" + answer + " cm</b>. " + chosenNumberNote(chosen, answer, " cm")
        });
        return prompt;
      },

      "month-calendar": (playArea, p, topic) => {
        const year = topic.year || new Date().getFullYear();
        const daysInMonth = new Date(year, p.month, 0).getDate();
        const firstColumn = (new Date(year, p.month - 1, 1).getDay() + 6) % 7; // cột 0 = thứ Hai
        let grid = '<div class="calendar__title">Tháng ' + p.month + " năm " + year + '</div><div class="calendar__grid">' +
          ["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((name) => '<span class="calendar__head">' + name + "</span>").join("");
        for (let i = 0; i < firstColumn; i++) grid += "<span></span>";
        range(1, daysInMonth).forEach((day) => {
          grid += '<span class="calendar__day' + (day === p.day ? " is-highlight" : "") + '">' + day + "</span>";
        });
        grid += "</div>";
        if (p.ask === "count") {
          const prompt = "Tháng " + p.month + " có bao nhiêu ngày?";
          const card = makeCard(playArea, escapeHtml(prompt));
          addBlock(card, grid, "calendar");
          const options = [daysInMonth];
          [30, 31, 28, 29].forEach((n) => { if (options.length < 3 && !options.includes(n)) options.push(n); });
          addChoices(card, numberChoices(options, " ngày"), daysInMonth, {
            sayWhenCorrect: "Tháng " + p.month + " có " + daysInMonth + " ngày",
            explain: () => "Nhìn tờ lịch: ngày cuối cùng của tháng " + p.month + " là ngày " + daysInMonth + ", nên tháng " + p.month +
              " có <b>" + daysInMonth + " ngày</b>. (Tháng 4, 6, 9, 11 có 30 ngày; tháng 2 có 28 hoặc 29 ngày; các tháng còn lại có 31 ngày.)"
          });
          return prompt;
        }
        const weekday = new Date(year, p.month - 1, p.day).getDay();
        const answer = WEEKDAY_NAMES[weekday];
        const prompt = "Ngày " + p.day + " tháng " + p.month + " là thứ mấy?";
        const card = makeCard(playArea, escapeHtml(prompt));
        addBlock(card, grid, "calendar");
        const wrong = [WEEKDAY_NAMES[(weekday + 1) % 7], WEEKDAY_NAMES[(weekday + 6) % 7]];
        const column = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][weekday];
        addChoices(card, [answer].concat(wrong).map((name) => ({ value: name, html: escapeHtml(capitalize(name)) })), answer, {
          sayWhenCorrect: "Ngày " + p.day + " tháng " + p.month + " là " + answer,
          explain: (chosen) => "Tìm ô số " + p.day + " trên tờ lịch rồi nhìn lên đầu cột của ô đó: cột “" + column + "” nghĩa là <b>" +
            answer + "</b>. " + capitalize(chosen) + " là cột bên " + (chosen === wrong[0] ? "phải" : "trái") + " cạnh đó."
        });
        return prompt;
      },

      "mul-groups": (playArea, p, topic) => {
        const emoji = pickOne(topic.objects);
        const groupsHtml = range(1, p.groups).map(() => '<div class="group-box">' + objectGroupHtml(p.size, emoji) + "</div>").join("");
        const total = p.size * p.groups;
        if (p.ask === "expr") {
          const prompt = "Mỗi nhóm có " + p.size + ", có " + p.groups + " nhóm. Chọn phép tính đúng";
          const card = makeCard(playArea, escapeHtml(prompt));
          addBlock(card, groupsHtml, "q-figure q-figure--row");
          const otherGroups = p.groups === 2 ? 3 : p.groups - 1;
          addChoices(card, [
            { value: "ok", html: p.size + " × " + p.groups },
            { value: "add", html: p.size + " + " + p.groups },
            { value: "off", html: p.size + " × " + otherGroups }
          ], "ok", { sayWhenCorrect: p.size + " được lấy " + p.groups + " lần, ta viết " + p.size + " nhân " + p.groups,
            explain: (chosen) => "Có " + p.groups + " nhóm, mỗi nhóm " + p.size + " → " + p.size + " được lấy " + p.groups +
              " lần, ta viết <b>" + p.size + " × " + p.groups + "</b>. " + (chosen === "add"
                ? p.size + " + " + p.groups + " là cộng số đồ vật 1 nhóm với số nhóm — không đúng ý nghĩa."
                : p.size + " × " + otherGroups + " là " + otherGroups + " nhóm, nhưng ở đây có " + p.groups + " nhóm.") });
          return prompt;
        }
        const prompt = "Có tất cả bao nhiêu?";
        const card = makeCard(playArea, prompt);
        addBlock(card, groupsHtml, "q-figure q-figure--row");
        addBlock(card, expressionHtml(String(p.size), "x", String(p.groups), "?"), "expression");
        addChoices(card, numberChoices([total].concat(nearNumbers(total, 2, 1, 50))), total, {
          sayWhenCorrect: p.size + " nhân " + p.groups + " bằng " + total,
          explain: (chosen) => p.size + " × " + p.groups + " nghĩa là " + p.size + " được lấy " + p.groups + " lần: " +
            range(1, p.groups).map(() => p.size).join(" + ") + " = <b>" + total + "</b>. " + chosenNumberNote(chosen, total)
        });
        return p.size + " nhân " + p.groups + " bằng mấy?";
      },

      "div-groups": (playArea, p, topic) => {
        const emoji = pickOne(topic.objects);
        const total = p.plates * p.each;
        const prompt = "Chia đều " + total + " vào " + p.plates + " đĩa. Mỗi đĩa có mấy?";
        const card = makeCard(playArea, escapeHtml(prompt));
        addBlock(card, objectGroupHtml(total, emoji), "q-figure");
        addBlock(card, range(1, p.plates).map(() => '<span class="plate"></span>').join(""), "plates");
        addChoices(card, numberChoices([p.each].concat(nearNumbers(p.each, 2, 1, 10))), p.each, {
          sayWhenCorrect: total + " chia " + p.plates + " bằng " + p.each,
          explain: (chosen) => "Chia đều " + total + " vào " + p.plates + " đĩa: " + total + " : " + p.plates + " = <b>" + p.each +
            "</b>, vì " + p.each + " × " + p.plates + " = " + total + ". Nếu mỗi đĩa có " + chosen + " thì " + p.plates +
            " đĩa có " + chosen + " × " + p.plates + " = " + Number(chosen) * p.plates + ", không phải " + total + "."
        });
        return prompt;
      },

      "money": (playArea, p, topic) => {
        const notes = topic.notes;
        /** @param {number} value */
        const noteOf = (value) => notes.find((/** @type {any} */ note) => note.value === value);
        if (p.ask === "pick") {
          const prompt = "Tờ tiền nào là " + p.value + " đồng?";
          const card = makeCard(playArea, escapeHtml("Tờ tiền nào là " + formatNumber(p.value) + " đồng?"));
          const others = ui.shuffle(notes.filter((/** @type {any} */ note) => note.value !== p.value)).slice(0, 2);
          addChoices(card, [noteOf(p.value)].concat(others).map((/** @type {any} */ note) =>
            ({ value: note.value, html: noteHtml(note) })), p.value, { kind: "group", sayWhenCorrect: p.value + " đồng",
            explain: (chosen) => "Nhìn số ghi trên tờ tiền: tờ <b>" + formatNumber(p.value) + " đồng</b> có ghi số " +
              formatNumber(p.value) + ". Tờ bé chọn ghi " + formatNumber(chosen) + " đồng." });
          return prompt;
        }
        const total = p.values.reduce((/** @type {number} */ sum, /** @type {number} */ n) => sum + n, 0);
        const prompt = "Có tất cả bao nhiêu tiền?";
        const card = makeCard(playArea, prompt);
        addBlock(card, p.values.map((/** @type {number} */ value) => noteHtml(noteOf(value))).join(""), "q-figure q-figure--row");
        const step = Math.min(...notes.map((/** @type {any} */ note) => note.value));
        addChoices(card, numberChoices([total].concat(nearNumbers(total, 2, step, topic.maxTotal || 1000, step)), " đồng"), total, {
          sayWhenCorrect: "Có tất cả " + total + " đồng",
          explain: (chosen) => "Cộng số tiền ghi trên các tờ: " + p.values.map(formatNumber).join(" + ") + " = <b>" +
            formatNumber(total) + " đồng</b>. " + chosenNumberNote(chosen, total, " đồng")
        });
        return prompt;
      },

      "picture-graph": (playArea, p, topic) => {
        const categories = topic.categories;
        const scale = topic.scale || 1;   // vd 10: mỗi đơn vị trên biểu đồ = 10
        const values = p.counts.map((/** @type {number} */ count) => count * scale);
        /** @param {any} category */
        const labelOf = (category) => (category.emoji ? ui.emojiHtml(category.emoji) + " " : "") + escapeHtml(capitalize(category.name));
        let graph;
        if (topic.display === "table") {          // bảng số liệu (Lớp 3)
          graph = '<table class="data-table"><tr>' + categories.map((/** @type {any} */ c) => "<th>" + labelOf(c) + "</th>").join("") +
            "</tr><tr>" + values.map((/** @type {number} */ v) => "<td>" + formatNumber(v) + "</td>").join("") + "</tr></table>";
        } else if (topic.display === "bar") {     // biểu đồ cột (Lớp 4)
          const maxValue = Math.max(...values);
          graph = '<div class="bar-chart">' + categories.map((/** @type {any} */ c, i) =>
            '<div class="bar-chart__col"><span class="bar-chart__value">' + formatNumber(values[i]) + '</span>' +
            '<span class="bar-chart__bar" style="height:' + Math.round(values[i] / maxValue * 140) + 'px"></span>' +
            '<span class="bar-chart__label">' + labelOf(c) + "</span></div>").join("") + "</div>";
        } else if (topic.display === "pie") {     // biểu đồ hình quạt tròn (Lớp 5), số liệu là %
          graph = pieChartHtml(categories, values, labelOf);
        } else {                                  // biểu đồ tranh (Lớp 2)
          graph = categories.map((/** @type {any} */ category, i) =>
            '<div class="pg-row"><span class="pg-label">' + escapeHtml(capitalize(category.name)) + '</span><span class="pg-icons">' +
            range(1, p.counts[i]).map(() => ui.emojiHtml(category.emoji)).join("") + "</span></div>").join("");
        }
        const graphClass = topic.display ? "graph-box" : "picture-graph";
        if (p.ask === "count") {
          const category = categories[p.index];
          const answer = values[p.index];
          const prompt = (topic.countQuestion || "Có bao nhiêu {name}?").replace("{name}", category.name);
          const card = makeCard(playArea, escapeHtml(prompt));
          addBlock(card, graph, graphClass);
          const step = topic.step || scale;
          const where = topic.display === "table" ? "Trong bảng, ô dưới “" + escapeHtml(category.name) + "” ghi"
            : topic.display === "bar" ? "Cột “" + escapeHtml(category.name) + "” ghi"
            : topic.display === "pie" ? "Phần “" + escapeHtml(category.name) + "” ghi"
            : "Hàng “" + escapeHtml(category.name) + "” có " + p.counts[p.index] + " hình" + (scale > 1 ? ", mỗi hình là " + scale +
              ": " + p.counts[p.index] + " × " + scale + " =" : " →");
          addChoices(card, numberChoices([answer].concat(nearNumbers(answer, 2, step, Math.max(9 * scale, answer + 2 * step), step)), topic.suffix || ""), answer, {
            sayWhenCorrect: capitalize(category.name) + ": " + answer + (topic.suffix || ""),
            explain: (chosen) => where + " <b>" + formatNumber(answer) + (topic.suffix || "") + "</b>. " +
              chosenNumberNote(chosen, answer, topic.suffix || "")
          });
          return prompt;
        }
        const target = p.ask === "most" ? Math.max(...p.counts) : Math.min(...p.counts);
        const answerIndex = p.counts.indexOf(target);
        const prompt = p.ask === "most" ? "Loại nào có nhiều nhất?" : "Loại nào có ít nhất?";
        const card = makeCard(playArea, prompt);
        addBlock(card, graph, graphClass);
        const others = ui.shuffle(categories.map((/** @type {any} */ _c, i) => i).filter((i) => i !== answerIndex)).slice(0, 2);
        const withEmoji = categories.every((/** @type {any} */ c) => c.emoji);
        addChoices(card, [answerIndex].concat(others).map((i) => ({
          value: i, html: withEmoji ? ui.emojiHtml(categories[i].emoji) : escapeHtml(capitalize(categories[i].name))
        })), answerIndex, { kind: withEmoji ? "picture" : "text", sayWhenCorrect: capitalize(categories[answerIndex].name),
          explain: (chosen) => "So sánh số liệu: " + categories.map((/** @type {any} */ c, i) => escapeHtml(c.name) + " " +
            formatNumber(values[i])).join(", ") + ". Số " + (p.ask === "most" ? "lớn" : "nhỏ") + " nhất là " +
            formatNumber(values[answerIndex]) + " → <b>" + escapeHtml(categories[answerIndex].name) + "</b>. Bé chọn " +
            escapeHtml(categories[chosen].name) + " (" + formatNumber(values[chosen]) + ")." });
        return prompt;
      },

      "chance": (playArea, p, topic) => {
        const bag = topic.bags[p.bagIndex];
        const color = topic.colors.find((/** @type {any} */ c) => c.name === p.colorName);
        const matches = bag.filter((/** @type {string} */ name) => name === p.colorName).length;
        const answer = matches === bag.length ? "Chắc chắn" : matches === 0 ? "Không thể" : "Có thể";
        const prompt = "Lấy 1 quả bóng trong hộp: … lấy được bóng màu " + color.name + "?";
        const card = makeCard(playArea, "Lấy 1 quả bóng trong hộp.<br><b>…</b> lấy được bóng <span style=\"color:" +
          color.css + '">màu ' + escapeHtml(color.name) + "</span>?");
        addBlock(card, bag.map((/** @type {string} */ name) => '<span class="ball" style="background:' +
          topic.colors.find((/** @type {any} */ c) => c.name === name).css + '"></span>').join(""), "ball-box");
        addChoices(card, ["Chắc chắn", "Có thể", "Không thể"].map((word) => ({ value: word, html: word })), answer, {
          shuffle: false, sayWhenCorrect: answer + " lấy được bóng màu " + color.name,
          explain: () => "Hộp có " + bag.length + " quả bóng, " + (matches ? "trong đó " + matches + " quả màu " + color.name
            : "không có quả nào màu " + color.name) + ". " +
            (matches === bag.length ? "Tất cả đều màu " + color.name + " nên lấy quả nào cũng được màu đó → <b>Chắc chắn</b>."
              : matches === 0 ? "Vậy <b>Không thể</b> lấy được bóng màu " + color.name + "."
              : "Có quả màu " + color.name + " và có quả màu khác, nên có lúc lấy được, có lúc không → <b>Có thể</b>.")
        });
        return "Lấy 1 quả bóng trong hộp. Chắc chắn, có thể, hay không thể lấy được bóng màu " + color.name + "?";
      },

      "quiz": (playArea, p, topic) => {
        const item = topic.quiz[p.index];
        const card = makeCard(playArea, escapeHtml(item.q));
        if (item.emoji) addBlock(card, ui.emojiHtml(item.emoji), "q-emoji q-emoji--small");
        addChoices(card, [item.answer].concat(item.wrong).map((/** @type {string} */ text) =>
          ({ value: text, html: escapeHtml(text) })), item.answer, {
          sayWhenCorrect: item.sayAnswer || item.answer,
          explain: () => item.why ? "Đáp án đúng: <b>" + escapeHtml(item.answer) + "</b>. " + escapeHtml(item.why) : ""
        });
        return item.say || item.q;
      }
    };
    return renderers;
  }

  Object.assign(GENERATORS, GRADE2_GENERATORS());
  Object.assign(RENDERERS, GRADE2_RENDERERS());

  /* =======================================================================
     API cho game.js
     ===================================================================== */
  /** @type {any} */ (window).MathEngine = {
    /**
     * Gắn thêm kiểu hỏi từ file khác (vd js/math-upper.js cho Lớp 3–5).
     * factory(kit) trả về { generators, renderers }; kit = các hàm dùng chung.
     * @param {(kit: any) => { generators: Record<string, Function>, renderers: Record<string, Function> }} factory
     */
    extend(factory) {
      const added = factory({
        ui: () => ui, range, pickOne, sampleRange, spreadEvenly, nearNumbers, escapeHtml, capitalize,
        formatNumber, makeCard, addBlock, addChoices, numberChoices, compute, arithmeticPairs,
        operatorsOf, comparePairs, expressionHtml, opWord, opSign, shapeSvg, EXTRA_SHAPES, bigNear, SOLVERS,
        chosenNumberNote, stepsHtml, explainArithmetic, explainCompare, longDivisionSteps
      });
      Object.assign(GENERATORS, added.generators);
      Object.assign(RENDERERS, added.renderers);
    },

    /** Ngân hàng câu hỏi của 1 chủ đề
     *  @param {MathTopic} topic @returns {MathQuestion[]} */
    buildBank(topic) {
      /** @type {MathQuestion[]} */
      const bank = [];
      const types = topic.questionTypes || [];
      const limitPerType = Math.max(MIN_PROBLEMS_PER_TYPE, Math.ceil(TARGET_PROBLEMS_PER_TOPIC / types.length));
      types.forEach((/** @type {string} */ type) => {
        const generate = GENERATORS[type];
        if (!generate) return;
        // bỏ câu trùng key (vd cặp số lặp lại khi lấy mẫu số lớn)
        const seen = new Set();
        const problems = generate(topic).filter((/** @type {Problem} */ problem) =>
          !seen.has(problem.key) && Boolean(seen.add(problem.key)));
        pickStable(problems, limitPerType).forEach((problem) => bank.push({
          id: type + ":" + problem.key,
          type: type,
          item: { word: problem.word || type + ":" + problem.key, emoji: "" },
          problem: problem
        }));
      });
      return bank;
    },

    /** Vẽ 1 câu hỏi; trả về câu để đọc to
     *  @param {MathQuestion} question @param {MathTopic} topic
     *  @param {HTMLElement} playArea @param {Ui} sharedUi @returns {string} */
    render(question, topic, playArea, sharedUi) {
      ui = sharedUi;
      const renderer = RENDERERS[question.type];
      if (!renderer) return "";
      return renderer(playArea, question.problem, topic);
    }
  };
})();
