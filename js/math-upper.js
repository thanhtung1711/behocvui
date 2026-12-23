/* =========================================================================
   Bé Học Vui — KIỂU HỎI TOÁN LỚP 3–5 (gắn vào MathEngine trong math.js)
   -------------------------------------------------------------------------
   File này chỉ thêm kiểu hỏi mới, dùng lại khung câu hỏi của math.js qua
   MathEngine.extend(). Mỗi kiểu = 1 hàm sinh đề (generators) + 1 hàm vẽ
   (renderers). Tham số từng kiểu ghi ở comment đầu js/math-data.js.
   Luôn 3 lựa chọn, đúng 1 đáp án; mỗi addChoices() có `explain` = lời giải thích khi bé chọn sai.
   ========================================================================= */
(function () {
  "use strict";

  /** @type {any} */ (window).MathEngine.extend((/** @type {any} */ kit) => {
    const { range, pickOne, sampleRange, escapeHtml, capitalize, formatNumber, makeCard, addBlock,
      addChoices, numberChoices, expressionHtml, bigNear, EXTRA_SHAPES } = kit;
    const ui = () => kit.ui();
    /** @typedef {Record<string, any>} Problem */

    /* ----------------------------- Tiện ích chung ----------------------------- */
    /** @param {number} a @param {number} b @returns {number} */
    const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
    /** Trộn và lấy đúng 3 lựa chọn khác nhau (đáp án luôn có mặt)
     *  @param {any} answer @param {any[]} wrongs @returns {any[]} */
    function threeChoices(answer, wrongs) {
      const seen = new Set([String(answer)]);
      const result = [answer];
      wrongs.forEach((wrong) => {
        if (result.length < 3 && wrong !== null && wrong !== undefined && !seen.has(String(wrong))) {
          seen.add(String(wrong));
          result.push(wrong);
        }
      });
      return result;
    }
    /** Lựa chọn dạng chữ @param {string[]} texts */
    const textChoices = (texts) => texts.map((text) => ({ value: text, html: escapeHtml(text) }));
    /** Số thập phân viết kiểu Việt Nam: 2,45 (bỏ số 0 thừa ở cuối) @param {number} value */
    function formatDecimal(value) {
      const fixed = Number(value.toFixed(6));
      const [whole, fraction] = String(fixed).split(".");
      return formatNumber(whole) + (fraction ? "," + fraction : "");
    }
    /** Câu đọc to: "2,45" → "2 phẩy 45", bỏ dấu cách tách lớp @param {string} text */
    const sayText = (text) => text.replace(/(\d) (?=\d)/g, "$1").replace(/(\d),(\d)/g, "$1 phẩy $2");
    /** Số → mảng tính toán chính xác: làm tròn sai số dấu phẩy động @param {number} value */
    const clean = (value) => Number(value.toFixed(6));

    /* ---- Phân số ---- */
    /** @param {number} n @param {number} d @returns {number[]} */
    const reduce = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
    /** @param {number} n @param {number} d */
    const fracKey = (n, d) => n + "/" + d;
    /** @param {number} n @param {number} d */
    const fracHtml = (n, d) => (d === 1 ? '<span class="frac-whole">' + n + "</span>"
      : '<span class="frac"><span class="frac__n">' + n + '</span><span class="frac__d">' + d + "</span></span>");
    /** @param {number} n @param {number} d */
    const fracSay = (n, d) => (d === 1 ? String(n) : n + " phần " + d);
    /** Lựa chọn là phân số @param {number[][]} fractions */
    const fracChoices = (fractions) => fractions.map(([n, d]) => ({ value: fracKey(n, d), html: fracHtml(n, d) }));
    /** Phân số sai (đã rút gọn), khác GIÁ TRỊ đáp án @param {number[]} answer @param {number[][]} candidates */
    function wrongFractions(answer, candidates) {
      const value = answer[0] / answer[1];
      return candidates.filter(([n, d]) => n > 0 && d > 0 && Math.abs(n / d - value) > 1e-9).map(([n, d]) => reduce(n, d));
    }

    /* ---- Tên hàng ---- */
    const PLACE_NAMES = ["đơn vị", "chục", "trăm", "nghìn", "chục nghìn", "trăm nghìn", "triệu", "chục triệu", "trăm triệu"];
    const CLASS_NAMES = ["lớp đơn vị", "lớp nghìn", "lớp triệu"];
    /** @param {number} place  10, 100, 1000… */
    const placeName = (place) => PLACE_NAMES[Math.round(Math.log10(place))];

    /* ---- Chữ số La Mã ---- */
    /** @param {number} n */
    function roman(n) {
      const table = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
      let rest = n;
      let text = "";
      table.forEach(([value, symbol]) => { while (rest >= /** @type {number} */ (value)) { text += symbol; rest -= /** @type {number} */ (value); } });
      return text;
    }

    /* ---- Biểu thức: tính đúng thứ tự (nhân chia trước, trong ngoặc trước) ---- */
    /** @param {string} text  vd "12+3x(4-2)"; trả về NaN nếu chia không hết / ra số âm
     *  @param {boolean} [leftToRight]  true = tính lần lượt trái → phải (lỗi bé hay mắc) */
    function evaluate(text, leftToRight = false) {
      const tokens = text.match(/\d+|[-+x:()]/g) || [];
      let position = 0;
      /** @param {number} a @param {string} op @param {number} b */
      const apply = (a, op, b) => {
        if (op === "+") return a + b;
        if (op === "-") return a - b < 0 ? NaN : a - b;
        if (op === "x") return a * b;
        return b === 0 || a % b !== 0 ? NaN : a / b;
      };
      /** @returns {number} */
      const factor = () => {
        const token = tokens[position++];
        if (token === "(") { const value = expr(); position++; return value; }
        return Number(token);
      };
      /** @returns {number} */
      const term = () => {
        let value = factor();
        while (tokens[position] === "x" || tokens[position] === ":") value = apply(value, tokens[position++], factor());
        return value;
      };
      /** @returns {number} */
      const expr = () => {
        let value = leftToRight ? factor() : term();
        while (position < tokens.length && tokens[position] !== ")") {
          const op = tokens[position++];
          value = apply(value, op, leftToRight ? factor() : term());
        }
        return value;
      };
      return expr();
    }
    /** @param {string} text */
    const expressionText = (text) => text.replace(/x/g, " × ").replace(/:/g, " : ").replace(/\+/g, " + ")
      .replace(/-/g, " − ").replace(/\d+/g, (n) => formatNumber(n)).replace(/\s+/g, " ").replace(/\( /g, "(").replace(/ \)/g, ")").trim();
    /** @param {string} text */
    const expressionSay = (text) => text.replace(/x/g, " nhân ").replace(/:/g, " chia ").replace(/\+/g, " cộng ")
      .replace(/-/g, " trừ ").replace(/\(/g, " mở ngoặc ").replace(/\)/g, " đóng ngoặc ").replace(/\s+/g, " ").trim();

    /* ---- Hình vẽ SVG ---- */
    const INK = 'stroke="#364fc7" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"';
    /** @param {number} x @param {number} y @param {string} [color] */
    const point = (x, y, color = "#e03131") => '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.5" fill="' + color + '"/>';
    /** @param {number} x @param {number} y @param {string} text @param {number} [size] */
    const label = (x, y, text, size = 9) => '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + size +
      '" font-weight="800" text-anchor="middle" dominant-baseline="middle" fill="#212529" stroke="#fff" stroke-width="2.5" paint-order="stroke">' +
      escapeHtml(text) + "</text>";
    /** @param {string} body @param {string} [viewBox] @param {string} [className] */
    const svg = (body, viewBox = "0 0 100 100", className = "shape-svg") =>
      '<svg class="' + className + '" viewBox="' + viewBox + '">' + body + "</svg>";

    /** Góc có đỉnh, 2 cạnh; dấu góc vuông hoặc cung nhỏ. rotate: xoay cả hình (độ)
     *  @param {number} degrees @param {number} [rotate] */
    function angleSvg(degrees, rotate = 0) {
      const vx = degrees > 100 ? 52 : 26;
      const vy = 70;
      const length = degrees > 100 ? 42 : 62;
      const rad = degrees * Math.PI / 180;
      const ex = vx + length * Math.cos(rad);
      const ey = vy - length * Math.sin(rad);
      let mark;
      if (degrees === 90) {
        mark = '<polyline points="' + (vx + 10) + "," + vy + " " + (vx + 10) + "," + (vy - 10) + " " + vx + "," + (vy - 10) +
          '" stroke="#e03131" stroke-width="2" fill="none"/>';
      } else {
        const r = 12;
        mark = '<path d="M' + (vx + r) + "," + vy + " A" + r + "," + r + " 0 " + (degrees > 180 ? 1 : 0) + ",0 " +
          (vx + r * Math.cos(rad)).toFixed(1) + "," + (vy - r * Math.sin(rad)).toFixed(1) + '" stroke="#e03131" stroke-width="2" fill="none"/>';
      }
      return svg('<g transform="rotate(' + rotate + ' 50 55)"><polyline points="' + (vx + length) + "," + vy + " " + vx + "," + vy + " " +
        ex.toFixed(1) + "," + ey.toFixed(1) + '" ' + INK + "/>" + mark + point(vx, vy) + "</g>");
    }
    /** Góc đặt trên thước đo góc (vạch 10°, số 30° một) @param {number} degrees */
    function protractorSvg(degrees) {
      const cx = 50, cy = 78, r = 44;
      let ticks = "";
      for (let d = 0; d <= 180; d += 10) {
        const rad = d * Math.PI / 180;
        const inner = d % 30 === 0 ? r - 7 : r - 4;
        ticks += '<line x1="' + (cx + r * Math.cos(rad)).toFixed(1) + '" y1="' + (cy - r * Math.sin(rad)).toFixed(1) +
          '" x2="' + (cx + inner * Math.cos(rad)).toFixed(1) + '" y2="' + (cy - inner * Math.sin(rad)).toFixed(1) + '" stroke="#868e96" stroke-width="1"/>';
        if (d % 30 === 0) ticks += label(cx + (r - 13) * Math.cos(rad), cy - (r - 13) * Math.sin(rad), String(d), 6);
      }
      const rad = degrees * Math.PI / 180;
      const body = '<path d="M' + (cx - r) + "," + cy + " A" + r + "," + r + " 0 0,1 " + (cx + r) + "," + cy +
        ' Z" fill="#fff9db" stroke="#adb5bd" stroke-width="1"/>' + ticks +
        '<polyline points="' + (cx + r + 4) + "," + cy + " " + cx + "," + cy + " " + (cx + (r + 4) * Math.cos(rad)).toFixed(1) + "," +
        (cy - (r + 4) * Math.sin(rad)).toFixed(1) + '" ' + INK + "/>" + point(cx, cy);
      return svg(body, "0 20 100 66");
    }
    /** 2 đường thẳng: vuông góc / song song / cắt nhau @param {string} kind @param {number} rotate */
    function linesSvg(kind, rotate) {
      let body;
      if (kind === "perpendicular") body = '<line x1="10" y1="50" x2="90" y2="50" ' + INK + '/><line x1="50" y1="10" x2="50" y2="90" ' + INK + "/>" +
        '<polyline points="58,50 58,42 50,42" stroke="#e03131" stroke-width="2" fill="none"/>';
      else if (kind === "parallel") body = '<line x1="10" y1="35" x2="90" y2="35" ' + INK + '/><line x1="10" y1="65" x2="90" y2="65" ' + INK + "/>";
      else body = '<line x1="10" y1="50" x2="90" y2="50" ' + INK + '/><line x1="25" y1="85" x2="75" y2="15" ' + INK + "/>";
      return svg('<g transform="rotate(' + rotate + ' 50 50)">' + body + "</g>");
    }

    // Hình bình hành, hình thoi, hình thang (cho kiểu "shape" của math.js)
    Object.assign(EXTRA_SHAPES, {
      "parallelogram": (/** @type {string} */ style) => '<polygon points="26,24 94,24 74,76 6,76" ' + style + "/>",
      "rhombus":       (/** @type {string} */ style) => '<polygon points="50,8 82,50 50,92 18,50" ' + style + "/>",
      "trapezoid":     (/** @type {string} */ style) => '<polygon points="30,24 70,24 94,76 6,76" ' + style + "/>"
    });

    /** Hình có kích thước (chu vi, diện tích, thể tích) @param {Problem} p @param {string} unit */
    function figureSvg(p, unit) {
      const v = p.values;
      /** @param {number} n */
      const len = (n) => formatDecimal(n) + " " + unit;
      const fill = 'fill="#d0ebff" stroke="#364fc7" stroke-width="2.5" stroke-linejoin="round"';
      switch (p.shape) {
        case "rect": return svg('<rect x="12" y="25" width="76" height="46" ' + fill + "/>" + label(50, 18, len(v[0])) + label(97, 48, len(v[1]), 8), "-4 0 112 80");
        case "square": return svg('<rect x="25" y="14" width="50" height="50" ' + fill + "/>" + label(50, 72, len(v[0])), "0 0 100 80");
        case "triangle-sides": return svg('<polygon points="50,10 90,72 10,72" ' + fill + "/>" + label(22, 38, len(v[0]), 8) +
          label(78, 38, len(v[1]), 8) + label(50, 80, len(v[2]), 8), "-6 0 112 88");
        case "quad-sides": return svg('<polygon points="18,16 82,10 92,70 8,64" ' + fill + "/>" + label(50, 6, len(v[0]), 8) +
          label(100, 40, len(v[1]), 8) + label(50, 76, len(v[2]), 8) + label(0, 40, len(v[3]), 8), "-14 -4 128 88");
        case "triangle": return svg('<polygon points="30,12 90,72 8,72" ' + fill + '/><line x1="30" y1="12" x2="30" y2="72" stroke="#e03131" stroke-width="2" stroke-dasharray="4 3"/>' +
          '<polyline points="30,66 36,66 36,72" stroke="#e03131" stroke-width="1.5" fill="none"/>' +
          label(50, 81, "đáy " + len(v[0]), 8) + label(30, 40, "cao " + len(v[1]), 8), "-4 0 108 88");
        case "trapezoid": return svg('<polygon points="30,14 72,14 92,70 8,70" ' + fill + '/><line x1="30" y1="14" x2="30" y2="70" stroke="#e03131" stroke-width="2" stroke-dasharray="4 3"/>' +
          label(51, 6, len(v[0]), 8) + label(50, 80, len(v[1]), 8) + label(30, 42, "cao " + len(v[2]), 8), "-4 -4 108 92");
        case "circle": return svg('<circle cx="50" cy="45" r="34" ' + fill + '/><line x1="50" y1="45" x2="84" y2="45" stroke="#e03131" stroke-width="2.5"/>' +
          point(50, 45) + label(67, 37, "r = " + len(v[0]), 8), "0 6 100 80");
        case "box": return svg('<polygon points="10,34 70,34 70,74 10,74" ' + fill + '/><polygon points="10,34 30,16 90,16 70,34" fill="#a5d8ff" stroke="#364fc7" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<polygon points="70,34 90,16 90,56 70,74" fill="#74c0fc" stroke="#364fc7" stroke-width="2.5" stroke-linejoin="round"/>' +
          label(40, 84, len(v[0]), 8) + label(91, 70, len(v[1]), 8) + label(-2, 54, len(v[2]), 8), "-16 6 124 86");
        case "cube": return svg('<polygon points="16,34 62,34 62,80 16,80" ' + fill + '/><polygon points="16,34 34,16 80,16 62,34" fill="#a5d8ff" stroke="#364fc7" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<polygon points="62,34 80,16 80,62 62,80" fill="#74c0fc" stroke="#364fc7" stroke-width="2.5" stroke-linejoin="round"/>' +
          label(39, 90, len(v[0]), 8), "0 8 100 90");
        default: return "";
      }
    }
    /** Hình hộp, hình lập phương: khối 3D xoay được (js/solid3d.js), có ghi kích thước.
     *  @param {Problem} p @param {string} unit
     *  @param {string} [highlight] "lateral" = tô 4 mặt bên, "total" = tô cả 6 mặt (dùng trong lời giải thích) */
    function solidFigureHtml(p, unit, highlight) {
      const dims = p.shape === "box" ? p.values.join(",") : "1,1,1";
      if (highlight) {
        return '<span class="solid3d solid3d--mid" data-solid3d="' + p.shape + '" data-dims="' + dims +
          '" data-highlight="' + highlight + '"></span>';
      }
      // hình phẳng cũ nằm bên trong: máy không chạy được 3D thì vẫn hiện hình này
      return '<span class="solid3d solid3d--wide has-fallback" data-solid3d="' + p.shape + '" data-dims="' + dims +
        '" data-labels="' + p.values.map((/** @type {number} */ n) => formatDecimal(n) + " " + unit).join("|") + '">' +
        figureSvg(p, unit) + "</span>";
    }
    // Tên hình + câu hỏi cho kiểu "formula"
    /** @type {Record<string, string>} */
    const FIGURE_NAMES = {
      "rect": "hình chữ nhật", "square": "hình vuông", "triangle-sides": "hình tam giác", "quad-sides": "hình tứ giác",
      "triangle": "hình tam giác", "trapezoid": "hình thang", "circle": "hình tròn", "box": "hình hộp chữ nhật", "cube": "hình lập phương"
    };
    /** @type {Record<string, string>} */
    const ASK_NAMES = {
      "perimeter": "chu vi", "area": "diện tích", "volume": "thể tích",
      "lateral": "diện tích xung quanh", "total": "diện tích toàn phần"
    };
    // Kích thước mẫu cho từng hình (đủ ~10 câu / hình / câu hỏi)
    /** @type {Record<string, number[][]>} */
    const FIGURE_SIZES = {
      "rect": [[8, 5], [12, 7], [9, 4], [15, 6], [10, 8], [7, 3], [14, 9], [20, 11], [6, 5], [11, 4]],
      "square": [[5], [7], [9], [4], [12], [6], [8], [10], [3], [11]],
      "triangle-sides": [[5, 6, 7], [8, 8, 9], [10, 12, 14], [4, 5, 6], [9, 9, 9], [7, 11, 13], [12, 15, 20], [6, 8, 10]],
      "quad-sides": [[5, 6, 7, 8], [10, 12, 9, 11], [4, 7, 5, 6], [15, 10, 12, 8], [9, 9, 6, 6], [13, 7, 11, 5]],
      "triangle": [[8, 5], [12, 7], [10, 6], [9, 4], [14, 9], [6, 5], [16, 10], [11, 8], [7, 6], [20, 13]],
      "trapezoid": [[6, 10, 4], [8, 12, 5], [5, 9, 6], [10, 14, 7], [7, 11, 8], [4, 8, 3], [12, 18, 6], [9, 13, 10]],
      "circle": [[2], [3], [4], [5], [6], [10], [7], [8], [1], [9]],
      "box": [[5, 4, 3], [8, 6, 5], [10, 5, 4], [6, 3, 2], [7, 5, 4], [9, 4, 6], [12, 10, 5], [4, 3, 2]],
      "cube": [[3], [4], [5], [6], [2], [7], [8], [10], [9]]
    };
    /** Đáp án + 2 đáp án sai hay gặp (nhầm công thức) @param {string} shape @param {string} ask @param {number[]} v */
    function figureAnswers(shape, ask, v) {
      const [a, b, c] = v;
      const PI = 3.14;
      /** @type {Record<string, () => number[]>} */
      const table = {
        "rect:perimeter": () => [(a + b) * 2, a * b, a + b],
        "rect:area": () => [a * b, (a + b) * 2, a + b],
        "square:perimeter": () => [a * 4, a * a, a * 2],
        "square:area": () => [a * a, a * 4, a * 2],
        "triangle-sides:perimeter": () => [a + b + c, a + b, a * 3],
        "quad-sides:perimeter": () => [a + b + c + v[3], a + b + c, (a + b) * 2],
        "triangle:area": () => [a * b / 2, a * b, (a + b) / 2],
        "trapezoid:area": () => [(a + b) * c / 2, (a + b) * c, a * b / 2],
        "circle:perimeter": () => [clean(a * 2 * PI), clean(a * a * PI), clean(a * PI)],
        "circle:area": () => [clean(a * a * PI), clean(a * 2 * PI), clean(a * 2 * a * 2 * PI)],
        "box:volume": () => [a * b * c, (a + b) * 2 * c, a * b],
        "box:lateral": () => [(a + b) * 2 * c, (a + b) * 2 * c + 2 * a * b, a * b * c],
        "box:total": () => [(a + b) * 2 * c + 2 * a * b, (a + b) * 2 * c, a * b * c],
        "cube:volume": () => [a * a * a, a * a * 6, a * a * 4],
        "cube:lateral": () => [a * a * 4, a * a * 6, a * a * a],
        "cube:total": () => [a * a * 6, a * a * 4, a * a * a]
      };
      return table[shape + ":" + ask]();
    }

    /** Nhiệt kế (0–50 °C, vạch 1 độ, số 10 độ một) @param {number} value */
    function thermometerSvg(value) {
      const top = 8, bottom = 108;
      /** @param {number} t */
      const y = (t) => bottom - (t / 50) * (bottom - top);
      let ticks = "";
      for (let t = 0; t <= 50; t++) {
        const long = t % 10 === 0 ? 10 : t % 5 === 0 ? 7 : 4;
        ticks += '<line x1="46" y1="' + y(t).toFixed(1) + '" x2="' + (46 + long) + '" y2="' + y(t).toFixed(1) + '" stroke="#495057" stroke-width="' + (t % 10 === 0 ? 1.2 : 0.6) + '"/>';
        if (t % 10 === 0) ticks += '<text x="62" y="' + (y(t) + 3).toFixed(1) + '" font-size="8" font-weight="700" fill="#212529">' + t + "</text>";
      }
      return svg('<rect x="34" y="' + (top - 4) + '" width="12" height="' + (bottom - top + 8) + '" rx="6" fill="#fff" stroke="#868e96" stroke-width="1.5"/>' +
        '<rect x="37" y="' + y(value).toFixed(1) + '" width="6" height="' + (bottom - y(value) + 6).toFixed(1) + '" fill="#e03131"/>' +
        '<circle cx="40" cy="120" r="10" fill="#e03131" stroke="#868e96" stroke-width="1.5"/>' + ticks +
        '<text x="74" y="126" font-size="9" font-weight="800" fill="#212529">°C</text>', "20 0 70 134", "shape-svg thermometer-svg");
    }

    /* ======================================================================
       LỜI GIẢI THÍCH (hiện ở màn Kết quả khi bé chọn sai)
       Mỗi hàm trả về HTML ngắn; game.js đọc to bằng giọng tiếng Việt.
       ==================================================================== */
    const { chosenNumberNote, stepsHtml, longDivisionSteps } = kit;
    /** " Bé chọn <b>X</b> — ghi chú." @param {string} html @param {string} [note] */
    const chosenSays = (html, note) => " Bé chọn <b>" + html + "</b>" + (note ? " — " + note : "") + ".";
    /** @param {number} a @param {number} b */
    const lcm = (a, b) => a / gcd(a, b) * b;
    /** "3/4" → [3, 4] @param {any} key @returns {number[]} */
    const parseFrac = (key) => String(key).split("/").map(Number);
    /** Hai phân số có bằng nhau không @param {number[]} x @param {number[]} y */
    const sameFrac = (x, y) => x[0] * y[1] === y[0] * x[1];
    /** "2,45" (có thể có dấu cách tách lớp) → 2.45 @param {any} text */
    const parseDecimal = (text) => Number(String(text).replace(/[\s ]/g, "").replace(",", "."));
    /** Số chữ số ở phần thập phân @param {number} x */
    const decimalPlaces = (x) => (String(clean(x)).split(".")[1] || "").length;
    /** Viết đủ k chữ số phần thập phân: 13,7 → "13,70" @param {number} x @param {number} k */
    const padDecimal = (x, k) => formatNumber(clean(x).toFixed(k).split(".")[0]) + (k ? "," + clean(x).toFixed(k).split(".")[1] : "");
    /** Số bé chọn gấp / kém đáp án 10, 100, 1000 lần → ghi chú "đặt sai dấu phẩy" @param {number} chosen @param {number} answer */
    function tenfoldNote(chosen, answer) {
      for (const factor of [10, 100, 1000]) {
        if (Math.abs(chosen - answer * factor) < 1e-9) return "gấp " + factor + " lần đáp án đúng (đặt sai dấu phẩy / thừa chữ số 0)";
        if (Math.abs(chosen * factor - answer) < 1e-9) return "chỉ bằng 1/" + factor + " đáp án đúng (đặt sai dấu phẩy / thiếu chữ số 0)";
      }
      return "";
    }

    /** Biểu thức tính từng bước: ["12 + 6", "18"] (trong ngoặc trước, nhân chia trước) @param {string} text */
    function expressionSteps(text) {
      const tokens = text.match(/\d+|[-+x:()]/g) || [];
      const steps = [];
      for (let guard = 0; guard < 30 && tokens.length > 1; guard++) {
        const close = tokens.indexOf(")");
        const start = close >= 0 ? tokens.lastIndexOf("(", close) + 1 : 0;
        const end = close >= 0 ? close : tokens.length;
        const group = tokens.slice(start, end);
        let i = group.findIndex((token) => token === "x" || token === ":");
        if (i < 0) i = group.findIndex((token) => token === "+" || token === "-");
        if (i < 0) { tokens.splice(start - 1, 3, group[0]); continue; }   // (5) → 5
        const a = Number(group[i - 1]);
        const b = Number(group[i + 1]);
        const op = group[i];
        const value = op === "+" ? a + b : op === "-" ? a - b : op === "x" ? a * b : a / b;
        tokens.splice(start + i - 1, 3, String(value));
        if (close >= 0 && tokens[start - 1] === "(" && tokens[start + 1] === ")") tokens.splice(start - 1, 3, tokens[start]);
        steps.push(expressionText(tokens.join("")));
      }
      return steps;
    }

    /** XIV = 10 + (5 − 1) = 14 @param {number} n */
    function romanBreakdown(n) {
      const parts = [];
      for (let i = 0; i < Math.floor(n / 10); i++) parts.push("10");
      const ones = n % 10;
      if (ones === 4) parts.push("(5 − 1)");
      else if (ones === 9) parts.push("(10 − 1)");
      else {
        if (ones >= 5) parts.push("5");
        for (let i = 0; i < ones % 5; i++) parts.push("1");
      }
      return roman(n) + " = " + parts.join(" + ") + (parts.length > 1 || /\(/.test(parts[0]) ? " = " + n : "");
    }
    /** Giá trị 1 số La Mã @param {string} text */
    function romanValue(text) {
      /** @type {Record<string, number>} */
      const values = { I: 1, V: 5, X: 10, L: 50, C: 100 };
      let total = 0;
      for (let i = 0; i < text.length; i++) {
        const value = values[text[i]];
        total += value < (values[text[i + 1]] || 0) ? -value : value;
      }
      return total;
    }
    const ROMAN_RULE = "Chữ số La Mã: I = 1, V = 5, X = 10. Chữ số bé đứng bên phải chữ số lớn thì cộng thêm " +
      "(VI = 5 + 1 = 6), đứng bên trái thì trừ đi (IV = 5 − 1 = 4). ";

    /** "3 → hàng chục nghìn; 5 → hàng nghìn…" (in đậm chữ số đang hỏi) @param {number} n @param {number} [pos] */
    function placeMap(n, pos = -1) {
      const digits = String(n).split("");
      return "Trong số " + formatNumber(n) + ": " + digits.map((digit, i) => {
        const place = digits.length - 1 - i;
        const text = digit + " → hàng " + PLACE_NAMES[place];
        return place === pos ? "<b>" + text + "</b>" : text;
      }).join("; ") + ".";
    }

    /** Tên + đặc điểm từng loại góc @type {Record<string, string>} */
    const ANGLE_FACTS = {
      "nhọn": "bé hơn góc vuông (bé hơn 90°)",
      "vuông": "bằng 90°, hai cạnh tạo thành hình chữ L như góc trang vở (đặt ê ke vừa khít)",
      "tù": "lớn hơn góc vuông nhưng bé hơn góc bẹt (từ hơn 90° đến dưới 180°)",
      "bẹt": "bằng 180°, hai cạnh nằm thẳng hàng trên một đường thẳng"
    };
    /** @param {number} degrees */
    const angleKind = (degrees) => (degrees < 90 ? "nhọn" : degrees === 90 ? "vuông" : degrees < 180 ? "tù" : "bẹt");

    /** Hai đường thẳng @type {Record<string, string>} */
    const LINE_FACTS = {
      perpendicular: "hai đường thẳng <b>vuông góc</b> cắt nhau tạo thành 4 góc vuông (có dấu góc vuông ở chỗ cắt)",
      parallel: "hai đường thẳng <b>song song</b> không bao giờ cắt nhau, khoảng cách giữa chúng luôn bằng nhau",
      intersect: "hai đường thẳng <b>cắt nhau, không vuông góc</b> tạo thành góc nhọn và góc tù, không có góc vuông"
    };
    const CIRCLE_FACTS = "<b>Tâm</b> là điểm chính giữa hình tròn. <b>Bán kính</b> là đoạn thẳng nối tâm với một điểm " +
      "trên đường tròn. <b>Đường kính</b> là đoạn thẳng đi qua tâm, nối hai điểm trên đường tròn; đường kính dài gấp 2 lần bán kính.";

    /** Công thức + lỗi hay gặp cho kiểu "formula": [công thức, phép tính, ghi chú cho từng đáp án sai]
     *  @param {string} shape @param {string} ask @param {number[]} v @returns {[string, string, string[]]} */
    function figureFormula(shape, ask, v) {
      const f = formatDecimal;
      const [a, b, c, d] = v.map(f);
      /** @type {Record<string, [string, string, string[]]>} */
      const table = {
        "rect:perimeter": ["Chu vi hình chữ nhật = (chiều dài + chiều rộng) × 2", "(" + a + " + " + b + ") × 2",
          ["đó là diện tích (dài × rộng)", "mới cộng chiều dài với chiều rộng, quên nhân 2"]],
        "rect:area": ["Diện tích hình chữ nhật = chiều dài × chiều rộng", a + " × " + b,
          ["đó là chu vi", "phải nhân chiều dài với chiều rộng, không phải cộng"]],
        "square:perimeter": ["Chu vi hình vuông = cạnh × 4", a + " × 4", ["đó là diện tích (cạnh × cạnh)", "hình vuông có 4 cạnh, phải nhân 4"]],
        "square:area": ["Diện tích hình vuông = cạnh × cạnh", a + " × " + a, ["đó là chu vi (cạnh × 4)", "phải lấy cạnh nhân cạnh"]],
        "triangle-sides:perimeter": ["Chu vi hình tam giác = tổng độ dài 3 cạnh", a + " + " + b + " + " + c,
          ["quên cộng cạnh thứ ba", "các cạnh không bằng nhau nên phải cộng cả 3 cạnh"]],
        "quad-sides:perimeter": ["Chu vi hình tứ giác = tổng độ dài 4 cạnh", a + " + " + b + " + " + c + " + " + d,
          ["quên cộng cạnh thứ tư", "công thức (dài + rộng) × 2 chỉ dùng cho hình chữ nhật"]],
        "triangle:area": ["Diện tích hình tam giác = độ dài đáy × chiều cao : 2", a + " × " + b + " : 2",
          ["quên chia cho 2", "phải nhân đáy với chiều cao rồi chia 2"]],
        "trapezoid:area": ["Diện tích hình thang = (đáy lớn + đáy bé) × chiều cao : 2", "(" + a + " + " + b + ") × " + c + " : 2",
          ["quên chia cho 2", "phải lấy tổng hai đáy nhân chiều cao rồi chia 2"]],
        "circle:perimeter": ["Chu vi hình tròn = bán kính × 2 × 3,14", a + " × 2 × 3,14",
          ["đó là diện tích (r × r × 3,14)", "quên nhân bán kính với 2"]],
        "circle:area": ["Diện tích hình tròn = bán kính × bán kính × 3,14", a + " × " + a + " × 3,14",
          ["đó là chu vi (r × 2 × 3,14)", "nhầm bán kính thành đường kính"]],
        "box:volume": ["Thể tích hình hộp chữ nhật = chiều dài × chiều rộng × chiều cao", a + " × " + b + " × " + c,
          ["đó là diện tích xung quanh", "quên nhân với chiều cao"]],
        "box:lateral": ["Diện tích xung quanh hình hộp chữ nhật = (chiều dài + chiều rộng) × 2 × chiều cao", "(" + a + " + " + b + ") × 2 × " + c,
          ["đó là diện tích toàn phần (đã cộng thêm 2 mặt đáy)", "đó là thể tích"]],
        "box:total": ["Diện tích toàn phần = diện tích xung quanh + 2 mặt đáy = (dài + rộng) × 2 × cao + dài × rộng × 2",
          "(" + a + " + " + b + ") × 2 × " + c + " + " + a + " × " + b + " × 2",
          ["đó mới là diện tích xung quanh, còn thiếu 2 mặt đáy", "đó là thể tích"]],
        "cube:volume": ["Thể tích hình lập phương = cạnh × cạnh × cạnh", a + " × " + a + " × " + a,
          ["đó là diện tích toàn phần (6 mặt)", "đó là diện tích xung quanh (4 mặt)"]],
        "cube:lateral": ["Diện tích xung quanh hình lập phương = cạnh × cạnh × 4 (4 mặt bên)", a + " × " + a + " × 4",
          ["đó là diện tích toàn phần (6 mặt)", "đó là thể tích"]],
        "cube:total": ["Diện tích toàn phần hình lập phương = cạnh × cạnh × 6 (6 mặt)", a + " × " + a + " × 6",
          ["đó là diện tích xung quanh (chỉ 4 mặt)", "đó là thể tích"]]
      };
      return table[shape + ":" + ask];
    }

    /* ======================================================================
       SINH ĐỀ
       ==================================================================== */
    /** @type {Record<string, (topic: any) => Problem[]>} */
    const generators = {
      /* Phép chia có dư: 17 : 5 = 3 dư 2 */
      "div-remainder": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        (topic.divisors || range(2, 9)).forEach((/** @type {number} */ d) =>
          sampleRange(d + 1, topic.max || 99, 12).forEach((n) => list.push({ key: n + ":" + d, a: n, b: d })));
        return list;
      },

      /* Gấp lên / giảm đi một số lần; số lớn gấp mấy lần số bé */
      "times": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        const asks = topic.asks || ["up", "down", "ratio"];
        (topic.tables || range(2, 9)).forEach((/** @type {number} */ k) => range(2, 12).forEach((n) => {
          asks.forEach((/** @type {string} */ ask) => list.push({ key: ask + ":" + n + ":" + k, word: n + ":" + k, ask: ask, n: n, k: k }));
        }));
        return list;
      },

      /* Giá trị biểu thức (có ngoặc, nhân chia trước); letter = biểu thức chứa chữ */
      "expression": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        const [low, high] = topic.range || [2, 50];
        topic.forms.forEach((/** @type {string} */ form, formIndex) => {
          const letters = Array.from(new Set(form.match(/[a-d]/g) || []));
          let found = 0;
          for (let i = 0; i < 400 && found < 14; i++) {
            /** @type {Record<string, number>} */
            const values = {};
            letters.forEach((letter, j) => {
              const span = high - low + 1;
              values[letter] = low + ((i * (7 + j * 6) + j * 11 + formIndex * 5) * 2654435761 % 4294967296) % span;
            });
            const text = form.replace(/[a-d]/g, (letter) => String(values[letter]));
            const value = evaluate(text);
            if (!Number.isInteger(value) || value < 0 || value > (topic.max || 1000)) continue;
            if (list.some((problem) => problem.text === text)) continue;
            list.push({ key: text, text: text, form: form, values: values });
            found++;
          }
        });
        return list;
      },

      /* Làm tròn số đến hàng chục, trăm, nghìn… */
      "round": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        topic.places.forEach((/** @type {number} */ place) =>
          sampleRange(Math.max(topic.min, place), topic.max, 20).forEach((n) => {
            if (n % place !== 0) list.push({ key: n + ":" + place, n: n, place: place });
          }));
        return list;
      },

      /* Chữ số La Mã: đọc số / viết số */
      "roman": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        range(1, topic.romanMax || 20).forEach((n) => ["to-number", "to-roman"].forEach((ask) =>
          list.push({ key: ask + ":" + n, word: "roman:" + n, n: n, ask: ask })));
        return list;
      },

      /* Thế kỉ của 1 năm (thế kỉ viết chữ số La Mã) */
      "century": () => [1, 99, 100, 101, 938, 1010, 1288, 1428, 1789, 1802, 1945, 1975, 2000, 2001, 2025, 2045]
        .map((year) => ({ key: String(year), year: year })),

      /* Hàng, lớp; giá trị chữ số; viết số từ các hàng */
      "place-value": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        const numbers = sampleRange(topic.min, topic.max, 24);
        (topic.asks || ["place", "value", "from-parts"]).forEach((/** @type {string} */ ask, askIndex) => {
          numbers.forEach((n, i) => {
            const digits = String(n).split("").reverse();
            // chọn 1 hàng có chữ số khác 0 và chỉ xuất hiện 1 lần trong số
            const positions = digits.map((_d, pos) => pos)
              .filter((pos) => digits[pos] !== "0" && digits.filter((d) => d === digits[pos]).length === 1);
            if (ask === "from-parts") { list.push({ key: ask + ":" + n, word: String(n), n: n, ask: ask }); return; }
            if (!positions.length) return;
            const pos = positions[(i + askIndex) % positions.length];
            if (ask === "class" && digits.length < 7) return;
            list.push({ key: ask + ":" + n + ":" + pos, word: String(n), n: n, pos: pos, ask: ask });
          });
        });
        return list;
      },

      /* Số chẵn, số lẻ */
      "parity": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        sampleRange(topic.min || 10, topic.max || 1000, 30).forEach((n, i) => {
          const ask = i % 2 === 0 ? "even" : "odd";
          const answer = (n % 2 === 0) === (ask === "even") ? n : n + 1;
          list.push({ key: ask + ":" + answer, ask: ask, n: answer });
        });
        return list;
      },

      /* Đổi đơn vị đo: 3 m = ? cm, 250 cm = ? m, 3 m 5 cm = ? cm, 2,5 m = ? cm */
      "unit-convert": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        const maxRatio = topic.maxRatio || 1000;
        const groups = topic.unitGroups || [topic.units];
        groups.forEach((/** @type {any[][]} */ units, groupIndex) => {
          units.forEach((big, i) => units.slice(0, i).forEach((small) => {
            const ratio = big[1] / small[1];
            if (ratio > maxRatio) return;
            const pair = groupIndex + ":" + big[0] + ">" + small[0];
            [2, 3, 4, 5, 6, 7, 8, 9].forEach((k) => {
              list.push({ key: pair + ":down:" + k, word: pair + k, group: groupIndex, big: big, small: small, ask: "down", amount: k });
              list.push({ key: pair + ":up:" + k, word: pair + k, group: groupIndex, big: big, small: small, ask: "up", amount: k });
            });
            if (topic.compound) [[1, 5], [2, 15], [3, 7], [4, 25], [5, 40], [6, 9]].forEach(([k, m]) => {
              const rest = Math.round(m * ratio / 100) || m;
              if (rest < ratio) list.push({ key: pair + ":mix:" + k + ":" + rest, group: groupIndex, big: big, small: small, ask: "mix", amount: k, rest: rest });
            });
            if (topic.decimal && ratio % 10 === 0) [1.5, 2.5, 3.2, 0.5, 4.75, 0.25, 1.2, 2.05].forEach((k) => {
              if (!Number.isInteger(clean(k * ratio))) return;
              list.push({ key: pair + ":ddown:" + k, group: groupIndex, big: big, small: small, ask: "down", amount: k });
              list.push({ key: pair + ":dup:" + k, group: groupIndex, big: big, small: small, ask: "up", amount: k });
            });
          }));
        });
        return list;
      },

      /* Phân số: tô màu, so sánh, rút gọn, quy đồng, 4 phép tính, phân số của 1 số… */
      "fraction": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        const dens = topic.dens || [2, 3, 4, 5, 6, 8];
        (topic.asks || ["shade"]).forEach((/** @type {string} */ ask) => {
          /** @param {Problem} problem */
          const add = (problem) => list.push(Object.assign({ key: ask + ":" + problem.id, ask: ask }, problem));
          if (ask === "shade") dens.forEach((/** @type {number} */ d) => range(1, topic.unitOnly ? 1 : d - 1).forEach((n) =>
            add({ id: n + "/" + d, n: n, d: d })));
          if (ask === "of") dens.forEach((/** @type {number} */ d) => range(1, topic.unitOnly ? 1 : d - 1).forEach((n) =>
            [2, 3, 4, 5].forEach((m) => { if (gcd(n, d) === 1) add({ id: n + "/" + d + "x" + d * m, n: n, d: d, whole: d * m }); })));
          if (ask === "compare") dens.forEach((/** @type {number} */ d) => range(1, d - 1).forEach((n) => {
            if (n + 1 < d) add({ id: n + "/" + d + "?" + (n + 1) + "/" + d, a: [n, d], b: [n + 1, d] });        // cùng mẫu
            if (d + 1 <= 12) add({ id: n + "/" + d + "?" + n + "/" + (d + 1), a: [n, d], b: [n, d + 1] });   // cùng tử
            add({ id: n + "/" + d + "?" + n * 2 + "/" + d * 2, a: [n, d], b: [n * 2, d * 2] });              // bằng nhau
          }));
          if (ask === "simplify" || ask === "equal") dens.forEach((/** @type {number} */ d) => range(1, d - 1).forEach((n) => {
            if (gcd(n, d) !== 1) return;
            [2, 3, 4, 5].forEach((k) => add({ id: n * k + "/" + d * k, n: n, d: d, k: k }));
          }));
          if (["add", "sub", "mul", "div"].includes(ask)) dens.forEach((/** @type {number} */ d) => {
            const partners = topic.sameDen ? [d] : topic.multipleDen ? [d * 2, d * 3].filter((e) => e <= 12) : dens.filter((/** @type {number} */ e) => e !== d);
            partners.forEach((/** @type {number} */ e) => range(1, d - 1).forEach((n) => {
              const m = (n * 3 + e) % (e - 1 || 1) + 1;
              if (ask === "sub" && n / d <= m / e) return;
              if (ask === "add" && topic.properOnly && n / d + m / e >= 1) return;
              add({ id: n + "/" + d + ask + m + "/" + e, a: [n, d], b: [m, e] });
            }));
          });
          if (ask === "decimal") [10, 100, 1000].forEach((d) => [3, 7, 25, 9, 45, 125, 205, 61].forEach((n) => {
            if (n < d) add({ id: n + "/" + d, n: n, d: d });
          }));
          if (ask === "mixed") [[1, 1, 2], [2, 1, 3], [1, 3, 4], [3, 2, 5], [2, 3, 4], [4, 1, 2], [1, 5, 6], [3, 1, 4], [2, 2, 3], [5, 3, 8]]
            .forEach(([w, n, d]) => add({ id: w + "+" + n + "/" + d, w: w, n: n, d: d }));
          if (ask === "natural-div") [[3, 4], [5, 7], [2, 9], [7, 3], [8, 5], [1, 6], [4, 9], [9, 10], [6, 11], [12, 5]]
            .forEach(([a, b]) => add({ id: a + ":" + b, n: a, d: b }));
        });
        return list;
      },

      /* Số thập phân: hàng, viết số, so sánh, làm tròn, 4 phép tính, nhân chia với 10, 0,1… */
      "decimal": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        (topic.asks || ["place"]).forEach((/** @type {string} */ ask) => {
          /** @param {Problem} problem */
          const add = (problem) => list.push(Object.assign({ key: ask + ":" + problem.id, ask: ask }, problem));
          const samples = [2.45, 13.7, 0.86, 5.03, 27.5, 8.19, 60.42, 3.6, 14.08, 0.5, 9.75, 41.3, 7.28, 105.6];
          if (ask === "place" || ask === "from-parts") samples.forEach((x) => add({ id: String(x), x: x }));
          if (ask === "compare") samples.forEach((x, i) => {
            const variants = [[x, clean(Math.round(x * 10) / 10 + (i % 2 ? 0.1 : 0))], [x, x], [x, clean(x + 0.01)]];
            variants.forEach(([a, b], j) => add({ id: x + ":" + j, a: a, b: b }));
          });
          if (ask === "round") samples.forEach((x) => ["whole", "tenth"].forEach((to) => {
            if (to === "tenth" && Number.isInteger(clean(x * 10))) return;
            if (to === "whole" && Number.isInteger(x)) return;
            add({ id: x + ":" + to, x: x, to: to });
          }));
          if (ask === "add" || ask === "sub") samples.forEach((x, i) => {
            const y = samples[(i * 5 + 3) % samples.length];
            if (ask === "sub" && x === y) return;
            const [a, b] = ask === "sub" ? [Math.max(x, y), Math.min(x, y)] : [x, y];
            add({ id: a + ask + b, a: a, b: b });
          });
          if (ask === "mul") samples.forEach((x, i) => {
            add({ id: x + "x" + (i % 8 + 2), a: x, b: i % 8 + 2 });                    // nhân với số tự nhiên
            if (x < 20) add({ id: x + "x" + [0.5, 1.2, 2.5, 0.4][i % 4], a: x, b: [0.5, 1.2, 2.5, 0.4][i % 4] }); // nhân 2 số thập phân
          });
          if (ask === "div") [[2.4, 2], [7.5, 3], [12.6, 6], [0.84, 4], [9, 4], [21, 5], [3, 8], [4.5, 0.5], [7.2, 1.2], [6.25, 2.5],
            [16.8, 7], [0.9, 0.3], [18, 0.6], [5.4, 9], [1.2, 0.4], [8.4, 4], [3.6, 0.9], [25, 4], [7, 2], [9.6, 1.6],
            [0.72, 8], [13.5, 4.5], [2.1, 0.7], [11.2, 8], [6, 1.5]].forEach(([a, b]) => add({ id: a + ":" + b, a: a, b: b }));
          if (ask === "scale") samples.forEach((x, i) => {
            const factor = [10, 100, 1000, 0.1, 0.01][i % 5];
            ["x", ":"].forEach((op) => add({ id: x + op + factor, a: x, b: factor, op: op }));
          });
        });
        return list;
      },

      /* Góc: chọn góc vuông, gọi tên góc, đọc số đo trên thước đo góc */
      "angle": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        (topic.asks || ["right-pick"]).forEach((/** @type {string} */ ask) => {
          if (ask === "right-pick") range(0, 9).forEach((v) => list.push({ key: ask + ":" + v, ask: ask, variant: v }));
          if (ask === "kind") [30, 45, 60, 75, 90, 110, 120, 135, 150, 180].forEach((deg) => [0, 40].forEach((rot) =>
            list.push({ key: ask + ":" + deg + ":" + rot, ask: ask, degrees: deg, rotate: rot })));
          if (ask === "kind-pick") ["nhọn", "vuông", "tù", "bẹt"].forEach((kind) => range(0, 2).forEach((v) =>
            list.push({ key: ask + ":" + kind + ":" + v, ask: ask, kind: kind, variant: v })));
          if (ask === "degree") range(1, 18).forEach((k) => list.push({ key: ask + ":" + k * 10, ask: ask, degrees: k * 10 }));
        });
        return list;
      },

      /* Hai đường thẳng vuông góc / song song / cắt nhau */
      "lines-relation": () => {
        /** @type {Problem[]} */
        const list = [];
        ["perpendicular", "parallel", "intersect"].forEach((kind) => [0, 30, 60, 90, 120, 150].forEach((rotate) => {
          list.push({ key: "name:" + kind + ":" + rotate, ask: "name", kind: kind, rotate: rotate });
          if (kind !== "intersect") list.push({ key: "pick:" + kind + ":" + rotate, ask: "pick", kind: kind, rotate: rotate });
        }));
        return list;
      },

      /* Hình tròn: tâm, bán kính, đường kính */
      "circle-part": () => {
        /** @type {Problem[]} */
        const list = [];
        ["center", "radius", "diameter"].forEach((part) => [0, 45, 90, 135, 200].forEach((rotate) =>
          list.push({ key: "name:" + part + ":" + rotate, ask: "name", part: part, rotate: rotate })));
        [2, 3, 4, 5, 6, 7, 8, 9, 10, 12].forEach((r) => ["to-diameter", "to-radius"].forEach((ask) =>
          list.push({ key: ask + ":" + r, ask: ask, r: r })));
        return list;
      },

      /* Trung điểm của đoạn thẳng */
      "midpoint": () => {
        /** @type {Problem[]} */
        const list = [];
        range(0, 7).forEach((v) => list.push({ key: "pick:" + v, ask: "pick", variant: v }));
        [6, 8, 10, 12, 14, 16, 20, 24].forEach((length) => list.push({ key: "length:" + length, ask: "length", length: length }));
        return list;
      },

      /* Chu vi, diện tích, thể tích */
      "formula": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        topic.figures.forEach((/** @type {any} */ figure) => figure.asks.forEach((/** @type {string} */ ask) =>
          FIGURE_SIZES[figure.shape].forEach((values) => {
            const [answer] = figureAnswers(figure.shape, ask, values);
            if (!Number.isFinite(answer) || (!Number.isInteger(answer) && figure.shape !== "circle")) return;
            list.push({ key: figure.shape + ":" + ask + ":" + values.join("-"), word: figure.shape + values.join("-"),
              shape: figure.shape, ask: ask, values: values });
          })));
        return list;
      },

      /* Nhiệt kế */
      "thermometer": () => [18, 20, 22, 25, 27, 29, 30, 31, 33, 35, 36, 37, 38, 39, 40, 42, 15, 12, 8, 5]
        .map((t) => ({ key: String(t), t: t })),

      /* Cộng, trừ, nhân, chia số đo thời gian */
      "time-calc": (topic) => {
        /** @type {Problem[]} */
        const list = [];
        const pairs = [[2, 45, 1, 30], [3, 20, 1, 50], [1, 35, 2, 40], [4, 15, 2, 30], [5, 50, 3, 25], [2, 10, 1, 45],
          [6, 30, 2, 45], [3, 40, 2, 35], [1, 55, 1, 20], [7, 5, 3, 50]];
        (topic.ops || ["+", "-", "x", ":"]).forEach((/** @type {string} */ op) => pairs.forEach(([h1, m1, h2, m2], i) => {
          const [first, second] = [h1 * 60 + m1, h2 * 60 + m2];
          if (op === "+") list.push({ key: op + ":" + i, op: op, a: first, b: second });
          if (op === "-") list.push({ key: op + ":" + i, op: op, a: Math.max(first, second), b: Math.min(first, second) });
          if (op === "x") list.push({ key: op + ":" + i, op: op, a: (i % 3 + 1) * 60 + [15, 20, 25, 40, 12][i % 5], b: i % 3 + 2 });
          if (op === ":") {
            const k = i % 3 + 2;
            list.push({ key: op + ":" + i, op: op, a: k * ((i % 2 + 1) * 60 + [10, 15, 20, 25, 30][i % 5]), b: k });
          }
        }));
        return list;
      }
    };

    /* ======================================================================
       VẼ CÂU HỎI
       ==================================================================== */
    /** @param {number} minutes  tổng số phút @param {string} [big] @param {string} [small] */
    const timeLabel = (minutes, big = "giờ", small = "phút") => {
      const h = Math.floor(minutes / 60);
      const m = minutes % 60;
      return (h ? h + " " + big : "") + (h && m ? " " : "") + (m || !h ? m + " " + small : "");
    };
    /** "2 giờ 15 phút" → 135 @param {string} text */
    const timeLabelToMinutes = (text) => {
      const hours = /(\d+) giờ/.exec(text);
      const minutes = /(\d+) phút/.exec(text);
      return (hours ? Number(hours[1]) * 60 : 0) + (minutes ? Number(minutes[1]) : 0);
    };
    const BLANK = '<span class="num-box num-box--blank">?</span>';

    /** @type {Record<string, (playArea: HTMLElement, p: Problem, topic: any) => string>} */
    const renderers = {
      "div-remainder": (playArea, p) => {
        const q = Math.floor(p.a / p.b);
        const r = p.a % p.b;
        /** @param {number} quotient @param {number} rest */
        const text = (quotient, rest) => (rest ? quotient + " (dư " + rest + ")" : String(quotient));
        const card = makeCard(playArea, "Chọn kết quả đúng");
        addBlock(card, expressionHtml(String(p.a), ":", String(p.b), "?"), "expression");
        const choices = threeChoices(text(q, r), [
          q > 1 ? text(q - 1, r + p.b) : null,   // số dư lớn hơn số chia: sai thường gặp
          text(q, r + 1 < p.b ? r + 1 : r - 1), text(q + 1, r), text(q - 1, r)
        ].filter((choice) => choice && !/-|dư 0\)/.test(choice)));
        addChoices(card, textChoices(choices), text(q, r), {
          sayWhenCorrect: p.a + " chia " + p.b + " được " + q + (r ? ", dư " + r : ""),
          explain: (/** @type {string} */ chosen) => {
            const match = /^(\d+)(?: \(dư (\d+)\))?$/.exec(chosen) || [];
            const [cq, cr] = [Number(match[1]), Number(match[2] || 0)];
            const note = cr >= p.b ? "số dư " + cr + " không bé hơn số chia " + p.b + " nên vẫn còn chia tiếp được"
              : "thử lại: " + cq + " × " + p.b + (cr ? " + " + cr : "") + " = " + (cq * p.b + cr) + ", không bằng " + p.a;
            const how = q >= 10
              ? "Đặt tính rồi chia từ trái sang phải:<br>" + stepsHtml(longDivisionSteps(p.a, p.b)) + "<br>"
              : "Tìm số lớn nhất nhân với " + p.b + " mà không vượt quá " + p.a + ": " + p.b + " × " + q + " = " + q * p.b +
                ", còn " + p.b + " × " + (q + 1) + " = " + (q + 1) * p.b + " đã lớn hơn " + p.a + ". Nên thương là " + q +
                ", số dư là " + p.a + " − " + q * p.b + " = " + r + ". ";
            return how + "Vậy " + p.a + " : " + p.b + " = <b>" + text(q, r) + "</b>. (Số dư luôn bé hơn số chia.)" +
              chosenSays(escapeHtml(chosen), note);
          }
        });
        return p.a + " chia " + p.b + " được mấy, dư mấy?";
      },

      "times": (playArea, p) => {
        const big = p.n * p.k;
        /** @type {Record<string, [string, number, number[]]>} */
        const table = {
          "up":    ["Gấp " + p.n + " lên " + p.k + " lần được bao nhiêu?", big, [p.n + p.k, big + p.n, big - p.n]],
          "down":  ["Giảm " + big + " đi " + p.k + " lần được bao nhiêu?", p.n, [big - p.k, p.n + 1, p.n - 1]],
          "ratio": ["Số " + big + " gấp mấy lần số " + p.n + "?", p.k, [big - p.n, p.k + 1, p.k - 1]]
        };
        const [prompt, answer, wrongs] = table[p.ask];
        const card = makeCard(playArea, escapeHtml(prompt));
        /** @type {Record<string, string>} */
        const how = {
          "up": "Gấp " + p.n + " lên " + p.k + " lần nghĩa là lấy " + p.n + " nhân với " + p.k + ": " + p.n + " × " + p.k + " = <b>" + big + "</b>.",
          "down": "Giảm " + big + " đi " + p.k + " lần nghĩa là lấy " + big + " chia cho " + p.k + ": " + big + " : " + p.k + " = <b>" + p.n + "</b>.",
          "ratio": "Muốn biết số lớn gấp mấy lần số bé, ta lấy số lớn chia cho số bé: " + big + " : " + p.n + " = <b>" + p.k + "</b>. " +
            "Vậy " + big + " gấp " + p.k + " lần " + p.n + "."
        };
        /** @type {Record<string, [number, string]>} */
        const mistakes = {
          "up": [p.n + p.k, "đó là " + p.n + " + " + p.k + " (thêm " + p.k + " đơn vị), không phải gấp lên " + p.k + " lần"],
          "down": [big - p.k, "đó là " + big + " − " + p.k + " (bớt " + p.k + " đơn vị), không phải giảm đi " + p.k + " lần"],
          "ratio": [big - p.n, "đó là " + big + " − " + p.n + ": số lớn hơn số bé bao nhiêu đơn vị, không phải gấp mấy lần"]
        };
        addChoices(card, numberChoices(threeChoices(answer, wrongs.filter((n) => n > 0))), answer, {
          sayWhenCorrect: "Được " + answer + (p.ask === "ratio" ? " lần" : ""),
          explain: (/** @type {number} */ chosen) => how[p.ask] + (chosen === mistakes[p.ask][0]
            ? chosenSays(String(chosen), mistakes[p.ask][1]) : " " + chosenNumberNote(chosen, answer))
        });
        return prompt;
      },

      "expression": (playArea, p, topic) => {
        const answer = evaluate(p.text);
        const wrong = evaluate(p.text, true);   // tính lần lượt trái → phải: lỗi hay gặp
        let shownText = p.text;
        let intro = "Giá trị của biểu thức là:";
        let sayIntro = "Tính giá trị biểu thức ";
        if (topic.letter) {   // biểu thức chứa chữ: chữ a giữ nguyên, cho biết a = …
          shownText = p.form.replace(/[b-d]/g, (/** @type {string} */ letter) => String(p.values[letter]));
          intro = "Với a = " + formatNumber(p.values.a) + ", giá trị của biểu thức là:";
          sayIntro = "Với a bằng " + p.values.a + ", tính giá trị biểu thức ";
        }
        const card = makeCard(playArea, escapeHtml(intro));
        addBlock(card, '<span class="expression__num">' + escapeHtml(expressionText(shownText)) + "</span>", "expression expression--long");
        const near = answer >= 100 ? bigNear(answer) : [answer + 1, answer - 1, answer + 10];
        addChoices(card, numberChoices(threeChoices(answer, [Number.isInteger(wrong) && wrong >= 0 ? wrong : null].concat(near)
          .filter((n) => n === null || n >= 0))), answer, {
          sayWhenCorrect: "Bằng " + answer,
          explain: (/** @type {number} */ chosen) => {
            const steps = expressionSteps(p.text);
            steps[steps.length - 1] = "<b>" + steps[steps.length - 1] + "</b>";
            const letter = topic.letter ? "Thay a = " + formatNumber(p.values.a) + " vào biểu thức. " : "";
            const rule = /[(]/.test(p.text) ? "Tính trong ngoặc trước; rồi nhân, chia trước; " : "Nhân, chia trước; ";
            return letter + rule + "cộng, trừ sau (cùng loại thì làm từ trái sang phải):<br>" +
              expressionText(p.text) + " = " + steps.join(" = ") + "." +
              (chosen === wrong && wrong !== answer
                ? chosenSays(formatNumber(chosen), "đó là kết quả khi tính lần lượt từ trái sang phải, quên làm " +
                  (/[(]/.test(p.text) ? "trong ngoặc / " : "") + "nhân, chia trước")
                : " " + chosenNumberNote(chosen, answer));
          }
        });
        return sayIntro + expressionSay(shownText);
      },

      "round": (playArea, p) => {
        const down = Math.floor(p.n / p.place) * p.place;
        const up = down + p.place;
        const answer = p.n - down >= p.place / 2 ? up : down;
        const other = answer === up ? down : up;
        const prompt = "Làm tròn số " + formatNumber(p.n) + " đến hàng " + placeName(p.place) + " được số nào?";
        const card = makeCard(playArea, escapeHtml(prompt));
        const coarser = Math.round(p.n / (p.place * 10)) * p.place * 10;
        const look = Math.floor(p.n / (p.place / 10)) % 10;   // chữ số ngay bên phải hàng cần làm tròn
        addChoices(card, numberChoices(threeChoices(answer, [other, coarser, answer + p.place * 2])), answer, {
          sayWhenCorrect: "Làm tròn được " + answer,
          explain: (/** @type {number} */ chosen) => "Làm tròn đến hàng " + placeName(p.place) + ": nhìn chữ số hàng " +
            placeName(p.place / 10) + " (ngay bên phải) là <b>" + look + "</b>. Chữ số đó " +
            (look >= 5 ? "từ 5 trở lên thì làm tròn lên" : "bé hơn 5 thì làm tròn xuống") + ": " + formatNumber(p.n) + " → <b>" +
            formatNumber(answer) + "</b>. (" + formatNumber(p.n) + " nằm giữa " + formatNumber(down) + " và " + formatNumber(up) +
            ", gần " + formatNumber(answer) + " hơn.)" +
            (chosen === other ? chosenSays(formatNumber(chosen), "làm tròn sai chiều")
              : chosen === coarser ? chosenSays(formatNumber(chosen), "đó là làm tròn đến hàng " + placeName(p.place * 10))
                : " " + chosenNumberNote(chosen, answer))
        });
        return "Làm tròn số " + p.n + " đến hàng " + placeName(p.place);
      },

      "roman": (playArea, p) => {
        /** Số hay bị nhầm khi đọc ngược (IV ↔ VI, IX ↔ XI) @type {Record<number, number>} */
        const confused = { 4: 6, 6: 4, 9: 11, 11: 9 };
        const wrongNumbers = [confused[p.n] || null, p.n + 1, p.n - 1, p.n + 2].filter((n) => n === null || n > 0);
        if (p.ask === "to-number") {
          const card = makeCard(playArea, "Số La Mã này là số nào?");
          addBlock(card, '<span class="roman">' + roman(p.n) + "</span>", "q-big-text");
          addChoices(card, numberChoices(threeChoices(p.n, wrongNumbers)), p.n, {
            sayWhenCorrect: "Số " + p.n,
            explain: (/** @type {number} */ chosen) => ROMAN_RULE + "Ta có " + romanBreakdown(p.n).replace(/(\d+)$/, "<b>$1</b>") +
              "." + chosenSays(String(chosen), "số " + chosen + " viết là " + roman(chosen))
          });
          return "Số La Mã này là số nào?";
        }
        const prompt = "Số " + p.n + " viết bằng chữ số La Mã là:";
        const card = makeCard(playArea, escapeHtml(prompt));
        const choices = threeChoices(roman(p.n), wrongNumbers.map((n) => (n === null ? null : roman(n))));
        addChoices(card, choices.map((text) => ({ value: text, html: '<span class="roman">' + text + "</span>" })), roman(p.n), {
          sayWhenCorrect: "Đúng rồi",
          explain: (/** @type {string} */ chosen) => ROMAN_RULE + "Số " + p.n + " viết là <b>" + roman(p.n) + "</b> vì " +
            romanBreakdown(p.n) + "." + chosenSays(chosen, "đó là số " + romanBreakdown(romanValue(chosen)).split(" = ").pop())
        });
        return "Số " + p.n + " viết bằng chữ số La Mã thế nào?";
      },

      "century": (playArea, p) => {
        const century = Math.ceil(p.year / 100);
        const prompt = "Năm " + p.year + " thuộc thế kỉ nào?";
        const card = makeCard(playArea, escapeHtml(prompt));
        const choices = threeChoices(century, [century + 1, century - 1, century + 2].filter((c) => c > 0));
        /** @param {number} c */
        const span = (c) => "từ năm " + ((c - 1) * 100 + 1) + " đến năm " + c * 100;
        addChoices(card, choices.map((c) => ({ value: c, html: "Thế kỉ " + roman(c) })), century, {
          sayWhenCorrect: "Thế kỉ " + century,
          explain: (/** @type {number} */ chosen) => "Mỗi thế kỉ có 100 năm: thế kỉ I " + span(1) + ", thế kỉ II " + span(2) +
            ", … Năm " + p.year + " nằm trong khoảng " + span(century) + " nên thuộc <b>thế kỉ " + roman(century) + "</b> (thế kỉ " +
            century + ")." + (p.year % 100 === 0 ? " Chú ý: năm tròn trăm là năm <b>cuối cùng</b> của thế kỉ, chưa sang thế kỉ mới." : "") +
            chosenSays("Thế kỉ " + roman(chosen), "thế kỉ " + roman(chosen) + " gồm các năm " + span(chosen))
        });
        return prompt;
      },

      "place-value": (playArea, p) => {
        const text = formatNumber(p.n);
        const digits = String(p.n).split("").reverse();
        if (p.ask === "from-parts") {
          const parts = digits.map((d, pos) => (d === "0" ? "" : d + " " + PLACE_NAMES[pos])).filter(Boolean).reverse();
          const prompt = "Số gồm " + parts.join(", ") + " là:";
          const card = makeCard(playArea, escapeHtml(prompt));
          // sai: đổi chỗ 2 chữ số cạnh nhau / bỏ sót hàng có chữ số 0
          const swapped = String(p.n).split("");
          const i = swapped.findIndex((d, idx) => idx + 1 < swapped.length && d !== swapped[idx + 1]);
          if (i >= 0) [swapped[i], swapped[i + 1]] = [swapped[i + 1], swapped[i]];
          const noZero = Number(String(p.n).replace(/0/g, "")) || null;
          const swappedNumber = Number(swapped.join(""));
          addChoices(card, numberChoices(threeChoices(p.n, [swappedNumber, noZero !== p.n ? noZero : null,
            p.n + Math.pow(10, digits.length - 2), p.n - Math.pow(10, digits.length - 2)])), p.n, {
            sayWhenCorrect: "Số " + p.n,
            explain: (/** @type {number} */ chosen) => "Viết lần lượt các chữ số từ hàng cao nhất đến hàng đơn vị; " +
              "hàng nào không có thì viết chữ số 0: " + digits.slice().reverse().map((d, i) => d + " (" + PLACE_NAMES[digits.length - 1 - i] + ")").join(", ") +
              " → <b>" + text + "</b>." + (chosen === noZero ? chosenSays(formatNumber(chosen), "quên viết chữ số 0 ở hàng không có")
                : chosen === swappedNumber ? chosenSays(formatNumber(chosen), "viết nhầm thứ tự hai chữ số")
                  : " " + chosenNumberNote(chosen, p.n))
          });
          return prompt;
        }
        const digit = digits[p.pos];
        if (p.ask === "value") {
          const answer = Number(digit) * Math.pow(10, p.pos);
          const prompt = "Chữ số " + digit + " trong số " + text + " có giá trị là:";
          const card = makeCard(playArea, escapeHtml(prompt));
          addChoices(card, numberChoices(threeChoices(answer, [Number(digit) * Math.pow(10, p.pos + 1),
            p.pos > 0 ? Number(digit) * Math.pow(10, p.pos - 1) : null, Number(digit) * Math.pow(10, p.pos + 2)])), answer, {
            sayWhenCorrect: "Giá trị là " + answer,
            explain: (/** @type {number} */ chosen) => placeMap(p.n, p.pos) + " Chữ số " + digit + " ở hàng " + PLACE_NAMES[p.pos] +
              " nên có giá trị " + digit + (p.pos ? " × " + formatNumber(Math.pow(10, p.pos)) : "") + " = <b>" + formatNumber(answer) + "</b>." +
              chosenSays(formatNumber(chosen), "đó là giá trị khi chữ số " + digit + " đứng ở hàng " +
                PLACE_NAMES[Math.round(Math.log10(chosen / Number(digit)))])
          });
          return "Chữ số " + digit + " trong số " + p.n + " có giá trị là bao nhiêu?";
        }
        if (p.ask === "class") {
          const answer = CLASS_NAMES[Math.floor(p.pos / 3)];
          const prompt = "Chữ số " + digit + " trong số " + text + " thuộc lớp nào?";
          const card = makeCard(playArea, escapeHtml(prompt));
          addChoices(card, textChoices(CLASS_NAMES.map(capitalize)), capitalize(answer), {
            shuffle: false, sayWhenCorrect: capitalize(answer),
            explain: (/** @type {string} */ chosen) => "Tính từ phải sang trái, cứ 3 hàng là 1 lớp: lớp đơn vị (hàng đơn vị, chục, trăm), " +
              "lớp nghìn (hàng nghìn, chục nghìn, trăm nghìn), lớp triệu (hàng triệu, chục triệu, trăm triệu). " + placeMap(p.n, p.pos) +
              " Chữ số " + digit + " ở hàng " + PLACE_NAMES[p.pos] + " nên thuộc <b>" + answer + "</b>." + chosenSays(escapeHtml(chosen))
          });
          return "Chữ số " + digit + " trong số " + p.n + " thuộc lớp nào?";
        }
        const answer = PLACE_NAMES[p.pos];
        const prompt = "Chữ số " + digit + " trong số " + text + " thuộc hàng nào?";
        const card = makeCard(playArea, escapeHtml(prompt));
        const neighbors = [PLACE_NAMES[p.pos + 1], p.pos > 0 ? PLACE_NAMES[p.pos - 1] : null, PLACE_NAMES[p.pos + 2]];
        addChoices(card, textChoices(threeChoices("Hàng " + answer, neighbors.filter(Boolean).map((name) => "Hàng " + name))),
          "Hàng " + answer, {
            sayWhenCorrect: "Hàng " + answer,
            explain: (/** @type {string} */ chosen) => {
              const place = PLACE_NAMES.indexOf(chosen.replace("Hàng ", ""));
              return "Đọc tên hàng từ phải sang trái: đơn vị, chục, trăm, nghìn, chục nghìn… " + placeMap(p.n, p.pos) +
                " Vậy chữ số " + digit + " thuộc <b>hàng " + answer + "</b>." +
                chosenSays(escapeHtml(chosen), digits[place] ? "chữ số ở hàng " + PLACE_NAMES[place] + " là " + digits[place] : "")
            }
          });
        return "Chữ số " + digit + " trong số " + p.n + " thuộc hàng nào?";
      },

      "parity": (playArea, p) => {
        const word = p.ask === "even" ? "số chẵn" : "số lẻ";
        const prompt = "Số nào là " + word + "?";
        const card = makeCard(playArea, escapeHtml(prompt));
        /** @param {number} n */
        const parityOf = (n) => (n % 2 === 0 ? "số chẵn" : "số lẻ");
        addChoices(card, numberChoices([p.n, p.n + 1, p.n + 3]), p.n, {
          sayWhenCorrect: p.n + " là " + word,
          explain: (/** @type {number} */ chosen) => "Số chẵn có chữ số tận cùng là 0, 2, 4, 6, 8; số lẻ có chữ số tận cùng là " +
            "1, 3, 5, 7, 9. Số <b>" + formatNumber(p.n) + "</b> tận cùng là " + p.n % 10 + " nên là " + word + "." +
            chosenSays(formatNumber(chosen), "tận cùng là " + chosen % 10 + " nên là " + parityOf(chosen))
        });
        return prompt;
      },

      "unit-convert": (playArea, p) => {
        const ratio = p.big[1] / p.small[1];
        /** @param {any[]} unit */
        const sayUnit = (unit) => unit[2] || unit[0];
        let given;          // số đã cho (chữ hiển thị)
        let givenSay;
        let answer;         // số cần tìm
        let target;         // đơn vị cần đổi sang
        if (p.ask === "mix") {
          given = p.amount + " " + p.big[0] + " " + p.rest + " " + p.small[0];
          givenSay = p.amount + " " + sayUnit(p.big) + " " + p.rest + " " + sayUnit(p.small);
          answer = p.amount * ratio + p.rest;
          target = p.small;
        } else if (p.ask === "down") {
          given = formatDecimal(p.amount) + " " + p.big[0];
          givenSay = sayText(formatDecimal(p.amount)) + " " + sayUnit(p.big);
          answer = clean(p.amount * ratio);
          target = p.small;
        } else {
          given = formatDecimal(clean(p.amount * ratio)) + " " + p.small[0];
          givenSay = sayText(formatDecimal(clean(p.amount * ratio))) + " " + sayUnit(p.small);
          answer = p.amount;
          target = p.big;
        }
        const card = makeCard(playArea, "Số nào thay cho dấu ?");
        addBlock(card, '<span class="expression__num">' + escapeHtml(given) + '</span><span class="expression__op">=</span>' +
          BLANK + '<span class="expression__num">' + escapeHtml(target[0]) + "</span>", "expression expression--units");
        const powerOfTen = Number.isInteger(Math.log10(ratio));
        const wrongs = powerOfTen
          ? [clean(answer * 10), clean(answer / 10), clean(answer * 100), clean(answer / 100)]
          : [p.ask === "up" ? answer + 1 : clean(answer / ratio * 100), clean(answer + (p.ask === "up" ? 2 : ratio)), clean(Math.max(answer - ratio, answer / 2))];
        const choices = threeChoices(answer, wrongs.filter((n) => n > 0 && (Number.isInteger(n) || String(n).length < 8)));
        const f = formatDecimal;
        const fact = "1 " + p.big[0] + " = " + formatNumber(ratio) + " " + p.small[0] + ". ";
        const shift = powerOfTen && !Number.isInteger(p.ask === "up" ? answer : p.amount)
          ? " (" + (p.ask === "up" ? "chia cho " : "nhân với ") + formatNumber(ratio) + ": dời dấu phẩy sang " + (p.ask === "up" ? "trái " : "phải ") +
            Math.round(Math.log10(ratio)) + " chữ số)" : "";
        let how;
        if (p.ask === "mix") {
          how = "Đổi " + p.amount + " " + p.big[0] + " = " + p.amount + " × " + formatNumber(ratio) + " = " + formatNumber(p.amount * ratio) + " " +
            p.small[0] + ", rồi cộng thêm " + p.rest + " " + p.small[0] + ": " + formatNumber(p.amount * ratio) + " + " + p.rest + " = <b>" +
            formatNumber(answer) + "</b> " + p.small[0] + ".";
        } else if (p.ask === "down") {
          how = "Đổi từ đơn vị lớn sang đơn vị bé thì <b>nhân</b>: " + f(p.amount) + " × " + formatNumber(ratio) + " = <b>" + f(answer) + "</b>" +
            shift + ". Vậy " + escapeHtml(given) + " = " + f(answer) + " " + p.small[0] + ".";
        } else {
          how = "Đổi từ đơn vị bé sang đơn vị lớn thì <b>chia</b>: " + f(clean(p.amount * ratio)) + " : " + formatNumber(ratio) + " = <b>" + f(answer) +
            "</b>" + shift + ". Vậy " + escapeHtml(given) + " = " + f(answer) + " " + p.big[0] + ".";
        }
        addChoices(card, choices.map((n) => ({ value: n, html: '<span class="num-choice">' + formatDecimal(n) + "</span>" })), answer, {
          sayWhenCorrect: givenSay + " bằng " + sayText(formatDecimal(answer)) + " " + sayUnit(target),
          explain: (/** @type {number} */ chosen) => fact + how + chosenSays(f(chosen) + " " + target[0],
            (tenfoldNote(chosen, answer) ? tenfoldNote(chosen, answer).replace(/ \(.*\)/, "") + "; " : "") +
            "nhớ lại: " + fact.trim().replace(/\.$/, ""))
        });
        return givenSay + " bằng bao nhiêu " + sayUnit(target) + "?";
      },

      "fraction": (playArea, p, topic) => {
        /** @param {string} prompt @param {string} blockHtml @param {number[]} answer @param {number[][]} wrongs @param {string} say
         *  @param {(chosen: number[]) => string} explain */
        const ask = (prompt, blockHtml, answer, wrongs, say, explain) => {
          const card = makeCard(playArea, escapeHtml(prompt));
          if (blockHtml) addBlock(card, blockHtml, "expression");
          addChoices(card, fracChoices(threeChoices(fracKey(answer[0], answer[1]), wrongs.map(([n, d]) => fracKey(n, d)))
            .map((key) => key.split("/").map(Number))), fracKey(answer[0], answer[1]),
          { sayWhenCorrect: fracSay(answer[0], answer[1]), explain: (/** @type {string} */ chosen) => explain(parseFrac(chosen)) });
          return say;
        };
        /** Phân số bé chọn + ghi chú (nếu trùng 1 lỗi hay gặp) @param {number[]} chosen @param {Array<[number[], string]>} known */
        const chosenFrac = (chosen, known) => {
          const hit = known.find(([fraction]) => fraction[1] > 0 && sameFrac(fraction, chosen));
          return chosenSays(fracHtml(chosen[0], chosen[1]), hit ? hit[1] : "");
        };
        if (p.ask === "shade") {
          const card = makeCard(playArea, topic.unitOnly ? "Đã tô màu một phần mấy hình?" : "Phân số chỉ phần đã tô màu là:");
          const usePie = (p.n + p.d) % 2 === 0;
          let figure;
          if (usePie) {
            figure = range(0, p.d - 1).map((i) => {
              const a1 = i / p.d * 2 * Math.PI, a2 = (i + 1) / p.d * 2 * Math.PI;
              /** @param {number} a */
              const pt = (a) => (50 + 42 * Math.sin(a)).toFixed(1) + "," + (50 - 42 * Math.cos(a)).toFixed(1);
              return '<path d="M50,50 L' + pt(a1) + " A42,42 0 0,1 " + pt(a2) + ' Z" fill="' + (i < p.n ? "#ffa94d" : "#fff") + '" stroke="#495057" stroke-width="1.5"/>';
            }).join("");
            figure = svg(figure);
          } else {
            const w = 92 / p.d;
            figure = svg(range(0, p.d - 1).map((i) => '<rect x="' + (4 + i * w).toFixed(1) + '" y="30" width="' + w.toFixed(1) +
              '" height="40" fill="' + (i < p.n ? "#ffa94d" : "#fff") + '" stroke="#495057" stroke-width="1.5"/>').join(""));
          }
          addBlock(card, figure, "q-figure q-figure--shape");
          const answerKey = fracKey(p.n, p.d);
          const wrongs = topic.unitOnly
            ? [[1, p.d + 1], [1, p.d - 1], [1, p.d + 2]].filter(([, d]) => d >= 2)
            : [[p.d - p.n, p.d], [p.n, p.d - p.n], [p.n, p.d + 1], [p.d, p.n]];
          const choices = threeChoices(answerKey, wrongs.map(([n, d]) => fracKey(n, d)));
          addChoices(card, fracChoices(choices.map((key) => key.split("/").map(Number))), answerKey, {
            sayWhenCorrect: fracSay(p.n, p.d),
            explain: (/** @type {string} */ key) => {
              const chosen = parseFrac(key);
              return "Hình được chia thành <b>" + p.d + "</b> phần bằng nhau, đã tô màu <b>" + p.n + "</b> phần. Mẫu số là tổng số phần (" + p.d +
                "), tử số là số phần tô màu (" + p.n + ") → " + fracHtml(p.n, p.d) + "." + chosenFrac(chosen, [
                  [[p.d - p.n, p.d], "đó là phần <b>không</b> tô màu"], [[p.d, p.n], "đảo ngược tử số và mẫu số"],
                  [[p.n, p.d - p.n], "mẫu số phải là tổng số phần (" + p.d + "), không phải số phần không tô"],
                  [[1, chosen[1]], "hình được chia thành " + p.d + " phần chứ không phải " + chosen[1] + " phần"]]);
            }
          });
          return topic.unitOnly ? "Đã tô màu một phần mấy hình?" : "Phân số nào chỉ phần đã tô màu?";
        }
        if (p.ask === "of") {
          const answer = p.whole / p.d * p.n;
          const prompt = fracSay(p.n, p.d) + " của " + p.whole + " là bao nhiêu?";
          const card = makeCard(playArea, fracHtml(p.n, p.d) + " của " + p.whole + " là bao nhiêu?");
          const part = p.whole / p.d;
          addChoices(card, numberChoices(threeChoices(answer, [part, p.whole * p.n, answer + part, p.whole - answer, answer + 1, p.whole, answer + 2])), answer, {
            sayWhenCorrect: fracSay(p.n, p.d) + " của " + p.whole + " là " + answer,
            explain: (/** @type {number} */ chosen) => "Muốn tìm " + fracHtml(p.n, p.d) + " của " + p.whole + ", ta lấy " + p.whole + " chia cho " + p.d +
              (p.n > 1 ? " rồi nhân với " + p.n + ": " + p.whole + " : " + p.d + " = " + part + "; " + part + " × " + p.n + " = <b>" + answer + "</b>."
                : ": " + p.whole + " : " + p.d + " = <b>" + answer + "</b>.") +
              (chosen === part && p.n > 1 ? chosenSays(String(chosen), "đó mới là " + fracHtml(1, p.d) + " của " + p.whole + ", còn phải nhân với " + p.n)
                : chosen === p.whole - answer ? chosenSays(String(chosen), "đó là phần còn lại (" + p.whole + " − " + answer + ")")
                  : " " + chosenNumberNote(chosen, answer))
          });
          return prompt;
        }
        if (p.ask === "compare") {
          const swap = p.key.length % 2 === 0;
          const [left, right] = swap ? [p.b, p.a] : [p.a, p.b];
          const diff = left[0] * right[1] - right[0] * left[1];
          const answer = diff > 0 ? ">" : diff < 0 ? "<" : "=";
          const card = makeCard(playArea, "Chọn dấu &gt;, &lt; hay =");
          addBlock(card, fracHtml(left[0], left[1]) + BLANK + fracHtml(right[0], right[1]), "expression compare");
          /** @type {Record<string, string>} */
          const words = { ">": "lớn hơn", "<": "bé hơn", "=": "bằng" };
          addChoices(card, [">", "<", "="].map((sign) => ({ value: sign, html: '<span class="num-choice">' + escapeHtml(sign) + "</span>" })),
            answer, { shuffle: false,
              sayWhenCorrect: fracSay(left[0], left[1]) + " " + words[answer] + " " + fracSay(right[0], right[1]),
              explain: (/** @type {string} */ chosen) => {
                const L = fracHtml(left[0], left[1]);
                const R = fracHtml(right[0], right[1]);
                let why;
                if (answer === "=") {
                  const [big, small] = left[1] > right[1] ? [left, right] : [right, left];
                  const g = big[1] / small[1];
                  why = "Rút gọn " + fracHtml(big[0], big[1]) + ": chia cả tử số và mẫu số cho " + g + " được " + fracHtml(small[0], small[1]) +
                    ". Hai phân số bằng nhau.";
                } else if (left[1] === right[1]) {
                  why = "Hai phân số cùng mẫu số " + left[1] + ": phân số nào có <b>tử số lớn hơn</b> thì lớn hơn (" +
                    Math.max(left[0], right[0]) + " &gt; " + Math.min(left[0], right[0]) + ").";
                } else if (left[0] === right[0]) {
                  why = "Hai phân số cùng tử số " + left[0] + ": phân số nào có <b>mẫu số bé hơn</b> thì lớn hơn (chia thành ít phần hơn " +
                    "thì mỗi phần to hơn).";
                } else {
                  const m = lcm(left[1], right[1]);
                  why = "Quy đồng mẫu số " + m + ": " + L + " = " + fracHtml(left[0] * m / left[1], m) + "; " + R + " = " +
                    fracHtml(right[0] * m / right[1], m) + ". So sánh hai tử số.";
                }
                return why + " Vậy " + L + " <b>" + escapeHtml(answer) + "</b> " + R + "." + chosenSays(escapeHtml(chosen));
              } });
          return "So sánh " + fracSay(left[0], left[1]) + " và " + fracSay(right[0], right[1]);
        }
        if (p.ask === "simplify") {
          const big = [p.n * p.k, p.d * p.k];
          return ask("Rút gọn phân số thành phân số tối giản:", fracHtml(big[0], big[1]) + '<span class="expression__op">=</span>' + BLANK,
            [p.n, p.d], wrongFractions([p.n, p.d], [[p.n + 1, p.d], [p.n, p.d + 1], [big[0] - 1, big[1]], [p.d, p.n]]),
            "Rút gọn phân số " + fracSay(big[0], big[1]),
            (chosen) => "Tử số " + big[0] + " và mẫu số " + big[1] + " cùng chia hết cho " + p.k + " (số lớn nhất mà cả hai cùng chia hết). " +
              "Chia cả tử số và mẫu số cho " + p.k + ": " + big[0] + " : " + p.k + " = " + p.n + "; " + big[1] + " : " + p.k + " = " + p.d +
              " → <b>" + fracHtml(p.n, p.d) + "</b>. Phân số này không rút gọn được nữa nên là phân số tối giản." +
              chosenFrac(chosen, [[[p.d, p.n], "đảo ngược tử số và mẫu số"]]) +
              (sameFrac(chosen, [p.d, p.n]) ? "" : " Phân số đó không bằng " + fracHtml(big[0], big[1]) + " (phải chia cả tử và mẫu cho cùng một số)."));
        }
        if (p.ask === "equal") {
          const answer = p.n * p.k;
          const card = makeCard(playArea, "Số nào thay cho dấu ?");
          addBlock(card, fracHtml(p.n, p.d) + '<span class="expression__op">=</span><span class="frac"><span class="frac__n">' + BLANK +
            '</span><span class="frac__d">' + p.d * p.k + "</span></span>", "expression");
          addChoices(card, numberChoices(threeChoices(answer, [p.n + p.k, answer + 1, answer - 1, p.n * (p.k + 1)].filter((n) => n > 0))), answer, {
            sayWhenCorrect: fracSay(p.n, p.d) + " bằng " + fracSay(answer, p.d * p.k),
            explain: (/** @type {number} */ chosen) => "Mẫu số " + p.d + " nhân với " + p.k + " được " + p.d * p.k + ", nên tử số cũng phải nhân với " +
              p.k + ": " + p.n + " × " + p.k + " = <b>" + answer + "</b>. (Nhân cả tử số và mẫu số với cùng một số thì được phân số bằng nó.)" +
              (chosen === p.n + p.k ? chosenSays(String(chosen), "đó là " + p.n + " + " + p.k + " — phải nhân, không phải cộng")
                : " " + chosenNumberNote(chosen, answer))
          });
          return fracSay(p.n, p.d) + " bằng mấy phần " + p.d * p.k + "?";
        }
        if (["add", "sub", "mul", "div"].includes(p.ask)) {
          const [a, b] = p.a;
          const [c, d] = p.b;
          /** @type {Record<string, number[]>} */
          const results = { add: [a * d + c * b, b * d], sub: [a * d - c * b, b * d], mul: [a * c, b * d], div: [a * d, b * c] };
          const answer = reduce(results[p.ask][0], results[p.ask][1]);
          /** @type {Record<string, number[][]>} */
          const mistakes = {
            add: [[a + c, b + d], [answer[0] + 1, answer[1]], [a + c, Math.max(b, d)]],
            sub: [[Math.abs(a - c), Math.abs(b - d) || 1], [answer[0] + 1, answer[1]], [Math.abs(a - c) || 1, Math.max(b, d)]],
            mul: [[a * d, b * c], [a + c, b * d], [answer[0] + 1, answer[1]]],
            div: [[a * c, b * d], [b * c, a * d], [answer[0] + 1, answer[1]]]
          };
          /** @type {Record<string, string>} */
          const signs = { add: "+", sub: "−", mul: "×", div: ":" };
          /** @type {Record<string, string>} */
          const words = { add: "cộng", sub: "trừ", mul: "nhân", div: "chia" };
          const html = fracHtml(a, b) + '<span class="expression__op">' + signs[p.ask] +
            "</span>" + fracHtml(c, d) + '<span class="expression__op">=</span>' + BLANK;
          const extra = [[answer[0] + 2, answer[1]], [answer[0], answer[1] + 1], [answer[0] + 1, answer[1] + 1]];
          return ask("Kết quả (phân số tối giản) là:", html, answer, wrongFractions(answer, mistakes[p.ask].concat(extra)),
            fracSay(a, b) + " " + words[p.ask] + " " + fracSay(c, d) + " bằng bao nhiêu?", (chosen) => {
              const A = fracHtml(a, b);
              const C = fracHtml(c, d);
              let how;
              let raw;
              if (p.ask === "add" || p.ask === "sub") {
                const m = lcm(b, d);
                const [x, y] = [a * m / b, c * m / d];
                raw = [p.ask === "add" ? x + y : x - y, m];
                const sign = p.ask === "add" ? " + " : " − ";
                how = (b === d ? "Hai phân số cùng mẫu số: " + words[p.ask] + " hai tử số, giữ nguyên mẫu số: "
                  : "Quy đồng mẫu số (mẫu số chung " + m + "): " + A + " = " + fracHtml(x, m) + "; " + C + " = " + fracHtml(y, m) +
                    ". Rồi " + words[p.ask] + " hai tử số, giữ nguyên mẫu số: ") +
                  fracHtml(x, m) + sign + fracHtml(y, m);
              } else if (p.ask === "mul") {
                raw = [a * c, b * d];
                how = "Nhân tử số với tử số, mẫu số với mẫu số: " + A + " × " + C + " = " + fracHtml(a + " × " + c, b + " × " + d);
              } else {
                raw = [a * d, b * c];
                how = "Chia cho một phân số là nhân với phân số đảo ngược: " + A + " : " + C + " = " + A + " × " + fracHtml(d, c);
              }
              how += raw[0] === answer[0] && raw[1] === answer[1] ? " = <b>" + fracHtml(raw[0], raw[1]) + "</b>."
                : " = " + fracHtml(raw[0], raw[1]) + ". Rút gọn được <b>" + fracHtml(answer[0], answer[1]) + "</b>.";
              /** @type {Record<string, Array<[number[], string]>>} */
              const known = {
                add: [[[a + c, b + d], "cộng tử với tử và mẫu với mẫu là sai; chỉ cộng tử số khi hai phân số đã cùng mẫu số"]],
                sub: [[[Math.abs(a - c), Math.abs(b - d)], "trừ tử với tử và mẫu với mẫu là sai; chỉ trừ tử số khi hai phân số đã cùng mẫu số"]],
                mul: [[[a * d, b * c], "đó là phép chia (nhân với phân số đảo ngược)"], [[a + c, b * d], "cộng hai tử số thay vì nhân"]],
                div: [[[a * c, b * d], "đó là phép nhân; phép chia phải nhân với phân số đảo ngược của " + C],
                  [[b * c, a * d], "đảo ngược nhầm phân số thứ nhất"]]
              };
              return how + chosenFrac(chosen, known[p.ask]);
            });
        }
        if (p.ask === "decimal") {
          const answer = formatDecimal(p.n / p.d);
          const prompt = "Viết thành số thập phân:";
          const card = makeCard(playArea, prompt);
          addBlock(card, fracHtml(p.n, p.d) + '<span class="expression__op">=</span>' + BLANK, "expression");
          const choices = threeChoices(answer, [formatDecimal(p.n / p.d * 10), formatDecimal(p.n / p.d / 10), formatDecimal(p.n / p.d * 100)]);
          const zeros = Math.round(Math.log10(p.d));
          addChoices(card, textChoices(choices), answer, {
            sayWhenCorrect: sayText(answer),
            explain: (/** @type {string} */ chosen) => "Mẫu số " + p.d + " có " + zeros + " chữ số 0 nên phần thập phân có " + zeros + " chữ số" +
              (String(p.n).length < zeros ? " (thêm chữ số 0 vào trước " + p.n + " cho đủ " + zeros + " chữ số)" : "") + ": " +
              fracHtml(p.n, p.d) + " = <b>" + answer + "</b>." + chosenSays(escapeHtml(chosen), tenfoldNote(parseDecimal(chosen), p.n / p.d))
          });
          return "Viết " + fracSay(p.n, p.d) + " thành số thập phân";
        }
        if (p.ask === "mixed") {
          const answer = [p.w * p.d + p.n, p.d];
          const html = '<span class="mixed"><span class="frac-whole">' + p.w + "</span>" + fracHtml(p.n, p.d) + "</span>" +
            '<span class="expression__op">=</span>' + BLANK;
          return ask("Chuyển hỗn số thành phân số:", html, answer,
            [[p.w + p.n, p.d], [p.w * p.n + p.d, p.d], [answer[0] + 1, p.d]].filter(([n, d]) => n * answer[1] !== answer[0] * d),
            "Chuyển hỗn số " + p.w + " và " + fracSay(p.n, p.d) + " thành phân số",
            (chosen) => "Lấy phần nguyên nhân với mẫu số rồi cộng với tử số, được tử số mới; mẫu số giữ nguyên: " + p.w + " × " + p.d + " + " + p.n +
              " = " + answer[0] + " → <b>" + fracHtml(answer[0], p.d) + "</b>." + chosenFrac(chosen, [
                [[p.w + p.n, p.d], "quên nhân phần nguyên " + p.w + " với mẫu số " + p.d],
                [[p.w * p.n + p.d, p.d], "nhân nhầm phần nguyên với tử số"]]));
        }
        // natural-div: a : b viết thành phân số
        return ask("Viết thương thành phân số:", '<span class="expression__num">' + p.n + '</span><span class="expression__op">:</span>' +
          '<span class="expression__num">' + p.d + '</span><span class="expression__op">=</span>' + BLANK,
        [p.n, p.d], [[p.d, p.n], [p.n, p.n + p.d], [p.n + 1, p.d]].filter(([n, d]) => n * p.d !== p.n * d), p.n + " chia " + p.d + " viết thành phân số nào?",
        (chosen) => "Thương của phép chia có thể viết thành phân số: <b>số bị chia là tử số</b>, <b>số chia là mẫu số</b>. " + p.n + " : " + p.d +
          " = <b>" + fracHtml(p.n, p.d) + "</b>." + chosenFrac(chosen, [[[p.d, p.n], "đảo ngược tử số và mẫu số"]]));
      },

      "decimal": (playArea, p) => {
        /** @param {number} x */
        const f = formatDecimal;
        if (p.ask === "place" || p.ask === "from-parts") {
          const text = f(p.x);
          const [whole, fraction] = text.split(",");
          if (p.ask === "from-parts") {
            const names = ["phần mười", "phần trăm", "phần nghìn"];
            const parts = [whole + " đơn vị"].concat(fraction.split("").map((digit, i) => digit + " " + names[i]));
            const prompt = "Số thập phân gồm " + parts.join(", ") + " là:";
            const card = makeCard(playArea, escapeHtml(prompt));
            const wrongs = [whole + "," + fraction.split("").reverse().join(""), whole + ",0" + fraction,
              fraction.length > 1 ? whole + fraction.charAt(0) + "," + fraction.slice(1) : null, String(Number(whole) + 1) + "," + fraction];
            addChoices(card, textChoices(threeChoices(text, wrongs)), text, {
              sayWhenCorrect: sayText(text),
              explain: (/** @type {string} */ chosen) => "Viết phần nguyên " + whole + ", rồi dấu phẩy, rồi lần lượt chữ số hàng phần mười, " +
                "phần trăm, phần nghìn: <b>" + text + "</b>." + chosenSays(escapeHtml(chosen),
                chosen === wrongs[0] ? "viết ngược thứ tự các chữ số ở phần thập phân"
                  : chosen === wrongs[1] ? "thừa chữ số 0 ngay sau dấu phẩy, làm các chữ số lùi sang hàng khác"
                    : chosen === wrongs[2] ? "dấu phẩy đặt sai chỗ" : "phần nguyên sai")
            });
            return sayText(prompt);
          }
          const pos = fraction.length > 1 && fraction.charAt(1) !== fraction.charAt(0) && fraction.charAt(1) !== "0" ? 1 : 0;
          const digit = fraction.charAt(pos);
          const answer = pos === 0 ? "Hàng phần mười" : "Hàng phần trăm";
          const prompt = "Chữ số " + digit + " trong số " + text + " thuộc hàng nào?";
          const card = makeCard(playArea, escapeHtml(prompt));
          const names = ["phần mười", "phần trăm", "phần nghìn"];
          addChoices(card, textChoices(["Hàng phần mười", "Hàng phần trăm", "Hàng đơn vị"]), answer, {
            shuffle: false, sayWhenCorrect: answer,
            explain: (/** @type {string} */ chosen) => "Bên trái dấu phẩy là phần nguyên, bên phải là phần thập phân. Sau dấu phẩy: chữ số thứ nhất " +
              "thuộc hàng phần mười, thứ hai thuộc hàng phần trăm, thứ ba thuộc hàng phần nghìn. Trong số " + text + ": " +
              fraction.split("").map((d, i) => (i === pos ? "<b>" + d + " → hàng " + names[i] + "</b>" : d + " → hàng " + names[i])).join("; ") +
              ". Vậy chữ số " + digit + " thuộc <b>" + answer.toLowerCase() + "</b>." + chosenSays(escapeHtml(chosen))
          });
          return sayText(prompt);
        }
        if (p.ask === "compare") {
          const [left, right] = p.key.length % 2 ? [p.a, p.b] : [p.b, p.a];
          const answer = left > right ? ">" : left < right ? "<" : "=";
          const card = makeCard(playArea, "Chọn dấu &gt;, &lt; hay =");
          // 0,7 và 0,70: viết thêm số 0 ở cuối để thấy hai số bằng nhau
          const leftText = left === right ? f(left) + "0" : f(left);
          addBlock(card, '<span class="expression__num">' + leftText + "</span>" + BLANK + '<span class="expression__num">' + f(right) + "</span>", "expression compare");
          /** @type {Record<string, string>} */
          const words = { ">": "lớn hơn", "<": "bé hơn", "=": "bằng" };
          addChoices(card, [">", "<", "="].map((sign) => ({ value: sign, html: '<span class="num-choice">' + escapeHtml(sign) + "</span>" })), answer,
            { shuffle: false, sayWhenCorrect: sayText(leftText) + " " + words[answer] + " " + sayText(f(right)),
              explain: (/** @type {string} */ chosen) => {
                const done = " Vậy " + leftText + " <b>" + escapeHtml(answer) + "</b> " + f(right) + "." + chosenSays(escapeHtml(chosen));
                if (answer === "=") {
                  return "Viết thêm chữ số 0 vào bên phải phần thập phân thì giá trị không đổi: " + f(right) + " = " + leftText + "." + done;
                }
                const [wl, wr] = [Math.floor(left), Math.floor(right)];
                if (wl !== wr) return "So sánh phần nguyên trước: " + formatNumber(wl) + (wl > wr ? " &gt; " : " &lt; ") + formatNumber(wr) + "." + done;
                const k = Math.max(decimalPlaces(left), decimalPlaces(right));
                const [dl, dr] = [padDecimal(left, k).split(",")[1], padDecimal(right, k).split(",")[1]];
                const i = dl.split("").findIndex((digit, j) => digit !== dr[j]);
                const names = ["phần mười", "phần trăm", "phần nghìn"];
                return "Phần nguyên bằng nhau (" + formatNumber(wl) + "), so sánh tiếp phần thập phân từ trái sang phải" +
                  (i > 0 ? " (hàng phần mười giống nhau)" : "") + ". Ở hàng " + names[i] + ": " + dl[i] + (dl[i] > dr[i] ? " &gt; " : " &lt; ") + dr[i] + "." + done;
              } });
          return sayText("So sánh " + leftText + " và " + f(right));
        }
        if (p.ask === "round") {
          const unit = p.to === "whole" ? 1 : 0.1;
          const answer = clean(Math.round(clean(p.x / unit)) * unit);
          const other = clean(answer + (p.x > answer ? unit : -unit));
          const prompt = "Làm tròn số " + f(p.x) + " đến " + (p.to === "whole" ? "số tự nhiên gần nhất" : "hàng phần mười") + ":";
          const card = makeCard(playArea, escapeHtml(prompt));
          const coarse = p.to === "whole" ? clean(Math.floor(p.x * 10) / 10) : Math.round(p.x);
          const look = p.to === "whole" ? Math.floor(clean(p.x * 10)) % 10 : Math.floor(clean(p.x * 100)) % 10;
          addChoices(card, textChoices(threeChoices(f(answer), [f(other), f(coarse), f(clean(answer + unit * 2))])), f(answer), {
            sayWhenCorrect: sayText(f(answer)),
            explain: (/** @type {string} */ chosen) => "Làm tròn " + (p.to === "whole" ? "đến số tự nhiên: nhìn chữ số hàng phần mười"
              : "đến hàng phần mười: nhìn chữ số hàng phần trăm") + " là <b>" + look + "</b>. " +
              (look >= 5 ? "Chữ số đó từ 5 trở lên nên làm tròn lên" : "Chữ số đó bé hơn 5 nên làm tròn xuống") + ": " + f(p.x) + " → <b>" + f(answer) + "</b>." +
              chosenSays(escapeHtml(chosen), chosen === f(other) ? "làm tròn sai chiều"
                : chosen === f(coarse) ? (p.to === "whole" ? "đó là làm tròn đến hàng phần mười, chưa phải số tự nhiên" : "đó là làm tròn đến số tự nhiên") : "")
          });
          return sayText(prompt);
        }
        if (p.ask === "scale") {
          const answer = clean(p.op === "x" ? p.a * p.b : p.a / p.b);
          const card = makeCard(playArea, "Bằng mấy?");
          addBlock(card, expressionHtml(f(p.a), p.op, f(p.b), "?"), "expression");
          const wrongs = [clean(p.op === "x" ? p.a / p.b : p.a * p.b), clean(answer * 10), clean(answer / 10)];
          const toRight = (p.op === "x") === (p.b > 1);
          const places = Math.abs(Math.round(Math.log10(p.b)));
          const same = p.b < 1 ? " (" + (p.op === "x" ? "nhân với " + f(p.b) + " cũng như chia cho " : "chia cho " + f(p.b) + " cũng như nhân với ") +
            formatNumber(Math.round(1 / p.b)) + ")" : "";
          addChoices(card, textChoices(threeChoices(f(answer), wrongs.map(f))), f(answer), {
            sayWhenCorrect: sayText(f(answer)),
            explain: (/** @type {string} */ chosen) => (p.op === "x" ? "Nhân với " : "Chia cho ") + f(p.b) + same + ": dời dấu phẩy sang <b>" +
              (toRight ? "phải" : "trái") + "</b> " + places + " chữ số (thiếu chữ số thì viết thêm chữ số 0): " + f(p.a) + " → <b>" + f(answer) + "</b>." +
              chosenSays(escapeHtml(chosen), chosen === f(wrongs[0]) ? "dời dấu phẩy sai chiều"
                : chosen === f(wrongs[1]) ? "dời thừa 1 chữ số" : chosen === f(wrongs[2]) ? "dời thiếu 1 chữ số" : "")
          });
          return sayText(f(p.a) + (p.op === "x" ? " nhân " : " chia ") + f(p.b) + " bằng mấy?");
        }
        // add, sub, mul, div
        /** @type {Record<string, string>} */
        const ops = { add: "+", sub: "-", mul: "x", div: ":" };
        const op = ops[p.ask];
        const answer = clean(op === "+" ? p.a + p.b : op === "-" ? p.a - p.b : op === "x" ? p.a * p.b : p.a / p.b);
        const card = makeCard(playArea, "Bằng mấy?");
        addBlock(card, expressionHtml(f(p.a), op, f(p.b), "?"), "expression");
        const wrongs = [clean(answer * 10), clean(answer / 10), clean(answer + (answer >= 1 ? 1 : 0.1)), clean(answer + 0.1)];
        addChoices(card, textChoices(threeChoices(f(answer), wrongs.filter((n) => n > 0).map(f))), f(answer), {
          sayWhenCorrect: sayText(f(answer)),
          explain: (/** @type {string} */ chosen) => {
            const result = "<b>" + f(answer) + "</b>";
            let how;
            if (op === "+" || op === "-") {
              const k = Math.max(decimalPlaces(p.a), decimalPlaces(p.b));
              const [A, B] = [Math.round(p.a * Math.pow(10, k)), Math.round(p.b * Math.pow(10, k))];
              how = "Đặt tính sao cho dấu phẩy thẳng cột với dấu phẩy, các hàng thẳng cột nhau. Viết thêm chữ số 0 cho đủ " + k +
                " chữ số ở phần thập phân: " + padDecimal(p.a, k) + (op === "+" ? " + " : " − ") + padDecimal(p.b, k) + ". " +
                (op === "+" ? "Cộng" : "Trừ") + " như số tự nhiên: " + formatNumber(A) + (op === "+" ? " + " : " − ") + formatNumber(B) + " = " +
                formatNumber(op === "+" ? A + B : A - B) + ", rồi đặt dấu phẩy thẳng cột (" + k + " chữ số phần thập phân): " + result + ".";
            } else if (op === "x") {
              const k = decimalPlaces(p.a) + decimalPlaces(p.b);
              const [A, B] = [Math.round(p.a * Math.pow(10, decimalPlaces(p.a))), Math.round(p.b * Math.pow(10, decimalPlaces(p.b)))];
              how = "Nhân như số tự nhiên (tạm bỏ dấu phẩy): " + formatNumber(A) + " × " + formatNumber(B) + " = " + formatNumber(A * B) +
                ". Các thừa số có tất cả " + k + " chữ số ở phần thập phân nên đếm từ phải sang trái " + k + " chữ số rồi đặt dấu phẩy: " +
                result + (A * B % 10 === 0 ? " (bỏ chữ số 0 ở cuối phần thập phân)" : "") + ".";
            } else {
              const k = decimalPlaces(p.b);
              const shift = k ? "Số chia " + f(p.b) + " có " + k + " chữ số ở phần thập phân: dời dấu phẩy ở cả số bị chia và số chia sang phải " + k +
                " chữ số → " + f(clean(p.a * Math.pow(10, k))) + " : " + f(clean(p.b * Math.pow(10, k))) + ". " : "";
              how = shift + "Chia như số tự nhiên; khi chia xong phần nguyên mà còn dư thì viết dấu phẩy vào thương, thêm chữ số 0 " +
                "vào số dư rồi chia tiếp: " + f(p.a) + " : " + f(p.b) + " = " + result + ". Thử lại: " + f(answer) + " × " + f(p.b) + " = " + f(p.a) + ".";
            }
            const picked = parseDecimal(chosen);
            return how + chosenSays(escapeHtml(chosen), tenfoldNote(picked, answer) ||
              "lệch " + f(clean(Math.abs(picked - answer))) + " so với đáp án đúng");
          }
        });
        return sayText(f(p.a) + " " + { "+": "cộng", "-": "trừ", "x": "nhân", ":": "chia" }[op] + " " + f(p.b) + " bằng mấy?");
      },

      "angle": (playArea, p) => {
        /** @param {number} deg */
        const kindOf = (deg) => (deg < 90 ? "nhọn" : deg === 90 ? "vuông" : deg < 180 ? "tù" : "bẹt");
        const SAMPLE = { "nhọn": [40, 60, 30], "vuông": [90, 90, 90], "tù": [120, 140, 110], "bẹt": [180, 180, 180] };
        if (p.ask === "right-pick") {
          const wrongs = [[50, 130], [60, 120], [40, 150], [70, 110], [30, 135]][p.variant % 5];
          const rotate = [0, 20, -15, 35, 10, -30, 45, 0, 25, -20][p.variant];
          const card = makeCard(playArea, "Góc nào là góc vuông?");
          addChoices(card, [90].concat(wrongs).map((deg) => ({ value: deg, html: angleSvg(deg, rotate) })), 90, {
            kind: "picture", sayWhenCorrect: "Đây là góc vuông",
            explain: (/** @type {number} */ chosen) => "Góc vuông " + ANGLE_FACTS["vuông"] + ". Góc bé chọn " +
              (chosen < 90 ? "hẹp hơn góc vuông — đó là góc nhọn" : "rộng hơn góc vuông — đó là góc tù") +
              ". Mẹo: đặt góc vuông của ê ke vào đỉnh góc, góc nào khít đúng hai cạnh ê ke thì là góc vuông."
          });
          return "Góc nào là góc vuông?";
        }
        if (p.ask === "kind") {
          const answer = "Góc " + kindOf(p.degrees);
          const card = makeCard(playArea, "Đây là góc gì?");
          addBlock(card, angleSvg(p.degrees, p.rotate), "q-figure q-figure--shape");
          const others = ["nhọn", "vuông", "tù", "bẹt"].filter((kind) => kind !== kindOf(p.degrees)).map((kind) => "Góc " + kind);
          addChoices(card, textChoices(threeChoices(answer, others.slice(p.rotate ? 1 : 0).concat(others))), answer, {
            sayWhenCorrect: answer,
            explain: (/** @type {string} */ chosen) => {
              const picked = chosen.replace("Góc ", "");
              return "Góc này " + ANGLE_FACTS[angleKind(p.degrees)] + " nên là <b>" + answer.toLowerCase() + "</b>." +
                chosenSays(escapeHtml(chosen), "góc " + picked + " thì " + ANGLE_FACTS[picked]);
            }
          });
          return "Đây là góc gì?";
        }
        if (p.ask === "kind-pick") {
          const prompt = "Góc nào là góc " + p.kind + "?";
          const card = makeCard(playArea, escapeHtml(prompt));
          const otherKinds = ["nhọn", "vuông", "tù", "bẹt"].filter((kind) => kind !== p.kind);
          const picks = [p.kind, otherKinds[p.variant % 3], otherKinds[(p.variant + 1) % 3]];
          addChoices(card, picks.map((kind) => ({ value: kind, html: angleSvg(/** @type {any} */ (SAMPLE)[kind][p.variant], 0) })), p.kind, {
            kind: "picture", sayWhenCorrect: "Đây là góc " + p.kind,
            explain: (/** @type {string} */ chosen) => "Góc " + p.kind + " " + ANGLE_FACTS[p.kind] + "." +
              " Góc bé chọn là góc " + chosen + ": " + ANGLE_FACTS[chosen] + ". (So với góc vuông: hẹp hơn là góc nhọn, rộng hơn là góc tù.)"
          });
          return prompt;
        }
        // degree: đọc số đo góc trên thước
        const card = makeCard(playArea, "Góc này có số đo bao nhiêu độ?");
        addBlock(card, protractorSvg(p.degrees), "q-figure q-figure--wide");
        const wrongs = [180 - p.degrees, p.degrees + 10, p.degrees - 10, p.degrees - 20].filter((d) => d > 0 && d <= 180);
        addChoices(card, threeChoices(p.degrees, wrongs).map((d) => ({ value: d, html: '<span class="num-choice">' + d + "°</span>" })), p.degrees, {
          sayWhenCorrect: p.degrees + " độ",
          explain: (/** @type {number} */ chosen) => "Tâm thước trùng với đỉnh góc, cạnh nằm ngang đi qua vạch 0°. Đọc số ở vạch mà cạnh kia " +
            "đi qua, đếm từ vạch 0° (mỗi vạch nhỏ là 10°, số ghi cách 30°): <b>" + p.degrees + "°</b>." +
            chosenSays(chosen + "°", chosen === 180 - p.degrees ? "đó là đọc nhầm từ đầu bên kia của thước (180° − " + p.degrees + "°)"
              : "lệch " + Math.abs(chosen - p.degrees) + "° — đếm lại từng vạch 10°")
        });
        return "Góc này có số đo bao nhiêu độ?";
      },

      "lines-relation": (playArea, p) => {
        /** @type {Record<string, string>} */
        const names = { perpendicular: "Vuông góc", parallel: "Song song", intersect: "Cắt nhau, không vuông góc" };
        if (p.ask === "pick") {
          const word = p.kind === "parallel" ? "song song" : "vuông góc";
          const prompt = "Hình nào có hai đường thẳng " + word + "?";
          const card = makeCard(playArea, escapeHtml(prompt));
          addChoices(card, ["perpendicular", "parallel", "intersect"].map((kind, i) =>
            ({ value: kind, html: linesSvg(kind, (p.rotate + i * 30) % 180) })), p.kind, {
            kind: "picture", sayWhenCorrect: "Hai đường thẳng " + word,
            explain: (/** @type {string} */ chosen) => capitalize(LINE_FACTS[p.kind]) + ". Hình bé chọn có " + LINE_FACTS[chosen] + "."
          });
          return prompt;
        }
        const card = makeCard(playArea, "Hai đường thẳng này thế nào?");
        addBlock(card, linesSvg(p.kind, p.rotate), "q-figure q-figure--shape");
        addChoices(card, textChoices(Object.values(names)), names[p.kind], {
          shuffle: false, sayWhenCorrect: names[p.kind],
          explain: (/** @type {string} */ chosen) => {
            const picked = Object.keys(names).find((kind) => names[kind] === chosen) || "";
            return "Trong hình, " + LINE_FACTS[p.kind] + "." + chosenSays(escapeHtml(chosen), LINE_FACTS[picked]);
          }
        });
        return "Hai đường thẳng này vuông góc, song song hay cắt nhau?";
      },

      "circle-part": (playArea, p) => {
        if (p.ask === "to-diameter" || p.ask === "to-radius") {
          const toDiameter = p.ask === "to-diameter";
          const given = toDiameter ? p.r : p.r * 2;
          const answer = toDiameter ? p.r * 2 : p.r;
          const prompt = "Hình tròn có " + (toDiameter ? "bán kính " : "đường kính ") + given + " cm. " +
            (toDiameter ? "Đường kính" : "Bán kính") + " là bao nhiêu?";
          const card = makeCard(playArea, escapeHtml(prompt));
          addChoices(card, numberChoices(threeChoices(answer, toDiameter ? [p.r, p.r + 2, p.r * 3] : [p.r * 4, p.r + 2, p.r * 2]), " cm"), answer, {
            sayWhenCorrect: (toDiameter ? "Đường kính " : "Bán kính ") + answer + " xăng-ti-mét",
            explain: (/** @type {number} */ chosen) => "Đường kính dài gấp 2 lần bán kính. " + (toDiameter
              ? "Đường kính = bán kính × 2 = " + p.r + " × 2 = <b>" + answer + " cm</b>."
              : "Bán kính = đường kính : 2 = " + given + " : 2 = <b>" + answer + " cm</b>.") +
              chosenSays(chosen + " cm", chosen === given ? "đó là số đo đã cho" : (toDiameter ? chosen === p.r * 3 : chosen === p.r * 4)
                ? "đã nhân với " + (toDiameter ? 3 : 2) + " thay vì " + (toDiameter ? "nhân 2" : "chia 2") : "")
          });
          return prompt.replace(/cm/g, "xăng-ti-mét");
        }
        const rad = p.rotate * Math.PI / 180;
        const ax = 50 + 38 * Math.cos(rad), ay = 50 - 38 * Math.sin(rad);
        const bx = 50 - 38 * Math.cos(rad), by = 50 + 38 * Math.sin(rad);
        const red = 'stroke="#e03131" stroke-width="3.5"';
        let mark = "";
        if (p.part === "radius") mark = '<line x1="50" y1="50" x2="' + ax.toFixed(1) + '" y2="' + ay.toFixed(1) + '" ' + red + "/>" + point(ax, ay, "#364fc7");
        if (p.part === "diameter") mark = '<line x1="' + bx.toFixed(1) + '" y1="' + by.toFixed(1) + '" x2="' + ax.toFixed(1) + '" y2="' + ay.toFixed(1) + '" ' + red + "/>" +
          point(ax, ay, "#364fc7") + point(bx, by, "#364fc7");
        const figure = svg('<circle cx="50" cy="50" r="38" fill="#e7f5ff" stroke="#364fc7" stroke-width="2.5"/>' + mark +
          (p.part === "center" ? '<circle cx="50" cy="50" r="6" fill="#e03131"/>' : point(50, 50, "#364fc7")) + label(50, 62, "O", 9));
        const answer = { center: "Tâm", radius: "Bán kính", diameter: "Đường kính" }[/** @type {"center"} */ (p.part)];
        const prompt = p.part === "center" ? "Điểm màu đỏ là gì của hình tròn?" : "Đoạn thẳng màu đỏ là gì của hình tròn?";
        const card = makeCard(playArea, prompt);
        addBlock(card, figure, "q-figure q-figure--shape");
        addChoices(card, textChoices(["Tâm", "Bán kính", "Đường kính"]), answer, {
          shuffle: false, sayWhenCorrect: answer,
          explain: (/** @type {string} */ chosen) => CIRCLE_FACTS + " " + ({
            center: "Điểm màu đỏ nằm chính giữa nên là <b>tâm</b> O.",
            radius: "Đoạn màu đỏ đi từ tâm O ra tới đường tròn nên là <b>bán kính</b>.",
            diameter: "Đoạn màu đỏ đi qua tâm O, nối hai điểm trên đường tròn nên là <b>đường kính</b>."
          })[/** @type {"center"} */ (p.part)] + chosenSays(escapeHtml(chosen))
        });
        return prompt;
      },

      "midpoint": (playArea, p) => {
        if (p.ask === "length") {
          const prompt = "M là trung điểm của đoạn thẳng AB dài " + p.length + " cm. Đoạn AM dài bao nhiêu?";
          const card = makeCard(playArea, escapeHtml(prompt));
          addBlock(card, svg('<line x1="10" y1="30" x2="90" y2="30" ' + INK + "/>" + point(10, 30) + point(50, 30) + point(90, 30) +
            label(10, 16, "A") + label(50, 16, "M") + label(90, 16, "B") + label(50, 46, p.length + " cm", 8), "0 0 100 54"), "q-figure q-figure--wide");
          const answer = p.length / 2;
          addChoices(card, numberChoices(threeChoices(answer, [p.length, p.length * 2, answer + 1]), " cm"), answer, {
            sayWhenCorrect: "AM dài " + answer + " xăng-ti-mét",
            explain: (/** @type {number} */ chosen) => "M là trung điểm nên M chia đoạn AB thành hai đoạn dài bằng nhau: AM = MB. " +
              "Vậy AM = AB : 2 = " + p.length + " : 2 = <b>" + answer + " cm</b>." +
              chosenSays(chosen + " cm", chosen === p.length ? "đó là độ dài cả đoạn AB" : chosen === p.length * 2 ? "đã nhân 2 thay vì chia 2" : "")
          });
          return prompt.replace(/cm/g, "xăng-ti-mét");
        }
        const letters = [["M", "N", "P"], ["I", "K", "H"], ["O", "E", "G"], ["C", "D", "E"]][p.variant % 4];
        const offset = [22, 72, 30, 64, 26, 70, 35, 76][p.variant];
        const card = makeCard(playArea, "Điểm nào là trung điểm của đoạn thẳng AB?");
        addBlock(card, svg('<line x1="10" y1="40" x2="90" y2="40" ' + INK + "/>" + point(10, 40) + point(90, 40) + label(10, 26, "A") + label(90, 26, "B") +
          point(50, 40) + label(50, 26, letters[0]) + point(offset, 40) + label(offset, 54, letters[1]) +
          point(p.variant % 2 ? 40 : 60, 14) + label(p.variant % 2 ? 46 : 66, 10, letters[2]), "0 0 100 62"), "q-figure q-figure--wide");
        addChoices(card, textChoices(letters.map((letter) => "Điểm " + letter)), "Điểm " + letters[0], {
          sayWhenCorrect: "Điểm " + letters[0] + " là trung điểm của đoạn thẳng AB",
          explain: (/** @type {string} */ chosen) => "Trung điểm của đoạn thẳng AB phải thỏa mãn cả hai điều: nằm <b>trên</b> đoạn thẳng AB, " +
            "và cách đều hai đầu A, B (nằm chính giữa). Điểm <b>" + letters[0] + "</b> đúng cả hai điều." +
            chosenSays(escapeHtml(chosen), chosen === "Điểm " + letters[1] ? "điểm này nằm trên AB nhưng lệch về phía " +
              (offset < 50 ? "A" : "B") + ", không ở chính giữa" : "điểm này không nằm trên đoạn thẳng AB")
        });
        return "Điểm nào là trung điểm của đoạn thẳng A B?";
      },

      "formula": (playArea, p, topic) => {
        const unit = topic.lengthUnit || "cm";
        const unitSay = topic.lengthUnitSay || "xăng-ti-mét";
        const powerUnit = p.ask === "perimeter" ? unit : p.ask === "volume" ? unit + "³" : unit + "²";
        const powerSay = p.ask === "perimeter" ? unitSay : p.ask === "volume" ? unitSay + " khối" : unitSay + " vuông";
        const [answer, ...wrongs] = figureAnswers(p.shape, p.ask, p.values);
        const what = ASK_NAMES[p.ask] + " " + FIGURE_NAMES[p.shape];
        const prompt = capitalize(what) + " là:";
        const card = makeCard(playArea, escapeHtml(prompt));
        const isSolid = p.shape === "box" || p.shape === "cube";
        addBlock(card, isSolid ? solidFigureHtml(p, unit) : figureSvg(p, unit), "q-figure q-figure--wide");
        const choices = threeChoices(answer, wrongs.concat([clean(answer + (answer > 20 ? 10 : 2)), clean(answer * 2)]).filter((n) => n > 0));
        const [formula, calc, notes] = figureFormula(p.shape, p.ask, p.values);
        addChoices(card, choices.map((n) => ({ value: n, html: '<span class="num-choice">' + formatDecimal(n) + " " + powerUnit + "</span>" })), answer, {
          sayWhenCorrect: capitalize(what) + " là " + sayText(formatDecimal(answer)) + " " + powerSay,
          explain: (/** @type {number} */ chosen) => (isSolid && (p.ask === "lateral" || p.ask === "total") ? solidFigureHtml(p, unit, p.ask) : "") +
            formula + ".<br>" + capitalize(what) + ": " + calc + " = <b>" + formatDecimal(answer) + " " +
            powerUnit + "</b>." + chosenSays(formatDecimal(chosen) + " " + powerUnit,
            chosen === wrongs[0] ? notes[0] : chosen === wrongs[1] ? notes[1] : "")
        });
        return "Tính " + what + (p.shape === "circle" ? ", lấy pi bằng 3 phẩy 14" : "");
      },

      "thermometer": (playArea, p) => {
        const card = makeCard(playArea, "Nhiệt kế chỉ bao nhiêu độ C?");
        addBlock(card, thermometerSvg(p.t), "q-figure q-figure--thermo");
        addChoices(card, threeChoices(p.t, [p.t + 2, p.t - 2, p.t + 10, p.t - 10].filter((t) => t >= 0 && t <= 50))
          .map((t) => ({ value: t, html: '<span class="num-choice">' + t + " °C</span>" })), p.t, {
            sayWhenCorrect: p.t + " độ C",
            explain: (/** @type {number} */ chosen) => {
              const tens = Math.floor(p.t / 10) * 10;
              return "Mỗi vạch nhỏ là 1 °C; vạch dài có ghi số 0, 10, 20, 30… (vạch vừa ở giữa là 5, 15, 25…). Đầu cột màu đỏ " +
                (p.t === tens ? "dừng đúng ở vạch " + tens : "ở trên vạch " + tens + ", đếm thêm " + (p.t - tens) + " vạch nhỏ: " + tens + " + " +
                  (p.t - tens) + " = " + p.t) + ". Vậy nhiệt kế chỉ <b>" + p.t + " °C</b>." +
                chosenSays(chosen + " °C", Math.abs(chosen - p.t) === 10 ? "lệch 10 °C — đọc nhầm vạch có số" : "lệch " + Math.abs(chosen - p.t) +
                  " vạch nhỏ — đếm lại từng vạch");
            }
          });
        return "Nhiệt kế chỉ bao nhiêu độ C?";
      },

      "time-calc": (playArea, p) => {
        const answer = p.op === "+" ? p.a + p.b : p.op === "-" ? p.a - p.b : p.op === "x" ? p.a * p.b : p.a / p.b;
        const shownB = p.op === "x" || p.op === ":" ? String(p.b) : timeLabel(p.b);
        const card = makeCard(playArea, "Kết quả là:");
        addBlock(card, '<span class="expression__num">' + timeLabel(p.a) + '</span><span class="expression__op">' + { "+": "+", "-": "−", "x": "×", ":": ":" }[/** @type {"+"} */ (p.op)] +
          '</span><span class="expression__num">' + shownB + "</span>", "expression expression--long");
        // sai hay gặp: quên nhớ / quên mượn 1 giờ; lệch 10 phút
        const choices = threeChoices(timeLabel(answer), [timeLabel(answer - 60), timeLabel(answer + 60), timeLabel(answer + 10)]
          .filter((text) => !/-/.test(text)));
        addChoices(card, textChoices(choices), timeLabel(answer), {
          sayWhenCorrect: timeLabel(answer),
          explain: (/** @type {string} */ chosen) => {
            const [h1, m1] = [Math.floor(p.a / 60), p.a % 60];
            const [h2, m2] = [Math.floor(p.b / 60), p.b % 60];
            /** "2 giờ 85 phút" (bỏ "0 giờ") @param {number} h @param {number} m */
            const hm = (h, m) => (h ? h + " giờ " : "") + m + " phút";
            let how;
            if (p.op === "+") {
              how = "Cộng giờ với giờ, phút với phút: " + hm(h1 + h2, m1 + m2) + "." + (m1 + m2 >= 60
                ? " Vì " + (m1 + m2) + " phút = 1 giờ " + (m1 + m2 - 60) + " phút (60 phút = 1 giờ) nên được " : " Vậy được ");
            } else if (p.op === "-") {
              how = m1 >= m2 ? "Trừ giờ với giờ, phút với phút: " + hm(h1 - h2, m1 - m2) + ". Vậy được "
                : m1 + " phút không trừ được " + m2 + " phút, nên đổi 1 giờ = 60 phút: " + timeLabel(p.a) + " = " + hm(h1 - 1, m1 + 60) +
                  ". Rồi trừ giờ với giờ, phút với phút: " + hm(h1 - 1 - h2, m1 + 60 - m2) + ". Vậy được ";
            } else if (p.op === "x") {
              how = "Nhân giờ và phút với " + p.b + ": " + hm(h1 * p.b, m1 * p.b) + "." + (m1 * p.b >= 60
                ? " Vì " + m1 * p.b + " phút = " + timeLabel(m1 * p.b) + " nên được " : " Vậy được ");
            } else {
              how = "Đổi ra phút cho dễ chia: " + timeLabel(p.a) + " = " + p.a + " phút; " + p.a + " : " + p.b + " = " + answer + " phút = ";
            }
            const diff = Math.abs(timeLabelToMinutes(chosen) - answer);
            return how + "<b>" + timeLabel(answer) + "</b>." + chosenSays(escapeHtml(chosen),
              diff === 60 ? "lệch 1 giờ — quên đổi 60 phút = 1 giờ (nhớ hoặc mượn 1 giờ)" : diff === 10 ? "lệch 10 phút" : "");
          }
        });
        return timeLabel(p.a) + " " + { "+": "cộng", "-": "trừ", "x": "nhân", ":": "chia" }[/** @type {"+"} */ (p.op)] + " " + shownB + " bằng bao nhiêu?";
      }
    };

    return { generators: generators, renderers: renderers };
  });
})();
