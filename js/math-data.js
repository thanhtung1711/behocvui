/* =========================================================================
   NỘI DUNG MÔN TOÁN (DATA) — tách rời khỏi engine (js/math.js + js/game.js)
   -------------------------------------------------------------------------
   Toán dạy bằng TIẾNG VIỆT, bám sách "Toán" bộ KẾT NỐI TRI THỨC VỚI CUỘC SỐNG
   (NXB Giáo dục Việt Nam) — người dùng đã xác nhận đúng bộ này. Mẫu giáo chưa
   có sách → theo Chương trình Giáo dục mầm non, "Làm quen với toán" (5–6 tuổi).

   Khác môn Tiếng Anh: câu hỏi Toán SINH TỰ ĐỘNG từ "luật" khai báo ở đây
   (vd cộng trong phạm vi 10 → mọi cặp a + b ≤ 10). Engine liệt kê đủ các câu
   theo luật → "ngân hàng câu hỏi" hữu hạn, id câu ổn định (vd "add:3+4") →
   dùng lại cơ chế lưu tiến độ seen/wrong, ưu tiên hỏi lại câu sai.
   Mỗi chủ đề lấy ~60 câu (chia đều các kiểu hỏi; kiểu nào nhiều câu hơn thì
   chọn ngẫu nhiên nhưng cố định theo mã câu) cho vừa sức.
   Chủ đề không sinh được (hình, khối, vị trí…) thì liệt kê `items`.

   Cấu trúc:
     MATH_DATA = {
       "<level-key>": {                 // trùng level-key môn Tiếng Anh
         label, color,
         topics: {
           "<topic-key>": {
             label:  tên chủ đề,
             icon:   emoji biểu tượng,
             source: "kntt" (sách Kết nối tri thức) | "mn" (chương trình mầm non)
             unit:   nhãn trên thẻ, vd "Bài 10"
             questionTypes: [kiểu hỏi...]   // xem bảng KIỂU HỎI dưới đây
             <tham số của kiểu hỏi>         // vd min, max, objects, items
           }
         }
       }
     }

   -------------------------------------------------------------------------
   KIỂU HỎI (render trong js/math.js; luôn 3 lựa chọn, bấm chạm)
   -------------------------------------------------------------------------
   count          Xem N đồ vật → chọn số N.            Tham số: min, max, objects
   count-pick     Nghe/đọc số N → chọn nhóm có N vật.   Tham số: min, max, objects
   more-less      2 nhóm vật → chọn nhóm NHIỀU hơn / ÍT hơn / "Bằng nhau".
                                                       Tham số: min, max, objects
   compare        "a ? b" → chọn dấu >, <, =.           Tham số: min, max
   compare-word   Như compare nhưng chọn chữ "lớn hơn / bé hơn / bằng" (mẫu giáo).
                  Có `objects` thì vẽ thêm nhóm đồ vật dưới mỗi số.
   number-order   Dãy 5 số liên tiếp thiếu 1 số → chọn số còn thiếu.
                  Tham số: min, max, step (vd 10 = dãy số tròn chục)
   neighbor       Số liền trước / liền sau của n.      Tham số: min, max
   split          "Mấy và mấy": n gồm a và mấy?         Tham số: min, max,
                  pictures (true = vẽ 2 nhóm đồ vật), objects
   add / sub      Phép cộng / trừ → chọn kết quả.      Tham số:
                    max      : số lớn nhất trong phép tính (phạm vi)
                    pictures : true = kèm hình đồ vật (chỉ khi ≤ 10)
                    crossTen : (max ≤ 20) true = chỉ phép tính qua 10 (9 + 5, 14 − 6)
                    noCarry  : (max > 20) true = không nhớ (mặc định); false = cả hai
                    carry    : (max > 20) true = chỉ phép tính có nhớ
                    digits   : (max > 20) dạng phép tính "<chữ số><dấu><chữ số>":
                               "2+1" (2 chữ số cộng 1 chữ số), "2+2", "3-3"…
   mul / div      Bảng nhân / bảng chia → chọn kết quả. Tham số: tables (vd [2, 5])
   missing-number Phép tính thiếu 1 số (? + 3 = 8, 9 − ? = 4, ? × 2 = 10).
                  Tham số như add/sub/mul/div + op: chuỗi các dấu "+", "-", "x", ":"
                  (vd "+-" = cả cộng và trừ)
   tens-ones      "3 chục và 5 đơn vị" ↔ số 35; số ≥ 100: trăm–chục–đơn vị.
                  Tham số: min, max, asks ("to-number" | "to-parts" | "expanded"
                  = viết thành tổng 300 + 40 + 5)
   shape          Xem hình → chọn tên / nghe tên → chọn hình / đồ vật → tên hình.
                  items: [{ name, shape: circle|square|triangle|rectangle, examples }]
   solid          Đồ vật → chọn tên khối / tên khối → chọn đồ vật.
                  items: [{ name, examples }]
   position       Tranh 2 vật → chọn vị trí / vị trí → chọn tranh.
                  items: [{ thing, thingName, ref, refName, relation }]
                  relation: trên | dưới | trước | sau | trong | ngoài |
                            bên trái | bên phải | giữa
   pattern        Dãy lặp quy luật (🍎🍌🍎🍌?) → chọn vật tiếp theo.
                  Tham số: objects, patterns ("AB", "AAB", "ABB", "ABC")
   size           3 vật → chọn to nhất / nhỏ nhất, dài nhất / ngắn nhất,
                  cao nhất / thấp nhất. Tham số: relations ("to-nhỏ" | "dài-ngắn"
                  | "cao-thấp"), bigObjects (emoji cho "to-nhỏ").
                  Dài–ngắn: engine vẽ bút chì; cao–thấp: vẽ tháp khối xếp chồng.
   measure-cm     Bút chì đặt trên thước kẻ → chọn độ dài (cm). Tham số: min, max
   clock          Đồng hồ kim (engine vẽ SVG) giờ đúng → chọn "3 giờ" và ngược lại.
                                                       Tham số: hours
   weekday        "Hôm nay là thứ Hai. Ngày mai là thứ mấy?" (và hôm qua). Dùng days
   day-time       Tranh → buổi sáng / trưa / chiều / tối (và ngược lại).
                  items: [{ name, emoji }] — cần ≥ 3 tên buổi khác nhau
   --- thêm cho Lớp 2 ---
   number-line    Tia số 11 vạch, 1 vạch "?" → chọn số.  Tham số: min, max
   term-name      Tô màu 1 số trong phép tính → chọn tên (số hạng, tổng, số bị trừ,
                  số trừ, hiệu, thừa số, tích, số bị chia, số chia, thương). Tham số: op…
   difference     "15 hơn 9 bao nhiêu?" / "9 kém 15 bao nhiêu?". Tham số như sub
   word-problem   Bài toán có lời văn. problems: [{ text (có {a}, {b}), op, unit, emoji }]
                  + tham số như add/sub (max, crossTen…) để chọn cặp số
   weigh          Cân đĩa: đọc số kg / vật nào nặng hơn, nhẹ hơn.
                  objects: [{ emoji, name }]
   liters         Can, chai ghi 1 l / 2 l / 5 l → tổng số lít. Tham số: max
   polyline-length Đường gấp khúc có số đo từng đoạn → độ dài (cm)
   month-calendar Lịch tháng: ngày … là thứ mấy / tháng có mấy ngày. Tham số: year
   mul-groups     Các nhóm đồ vật → chọn phép nhân / tính tổng. groupSizes, objects
   div-groups     Chia đều đồ vật vào các đĩa → mỗi đĩa mấy. tables, objects
   money          Tiền Việt Nam: tính tổng / chọn tờ tiền. notes: [{ value, color }]
   picture-graph  Biểu đồ tranh: đếm 1 loại / loại nhiều nhất, ít nhất.
                  categories: [{ emoji, name }]
   chance         Hộp bóng màu → chắc chắn / có thể / không thể. colors, bags
   quiz           Câu hỏi soạn sẵn: quiz: [{ q, answer, wrong: [2 lựa chọn sai],
                  emoji?, say? (câu đọc to), sayAnswer? (đọc đáp án),
                  why? (lời giải thích hiện khi bé làm sai) }]
                  word-problem còn có: numbers: [[a, b, c…]] (bộ số ghi sẵn) + ops
                  (phép tính làm lần lượt) hoặc solve (cách giải đặc biệt trong
                  SOLVERS của math.js: sum-diff-*, sum-ratio-*, diff-ratio-*,
                  average, unit-rate, percent-of, percent-ratio, map-scale,
                  map-length, speed, distance, time)
   picture-graph  còn có: display "table" | "bar" | "pie", scale, tables,
                  countQuestion, step, suffix
   --- thêm cho Lớp 3–5 (js/math-upper.js) ---
   div-remainder  Phép chia có dư.               divisors, max
   times          Gấp lên / giảm đi / gấp mấy lần. asks, tables
   expression     Giá trị biểu thức (nhân chia trước, ngoặc trước).
                  forms (vd "(a+b)xc"), range [nhỏ, lớn], max; letter: true =
                  biểu thức chứa chữ (giữ chữ a, cho biết a = …)
   round          Làm tròn số. places (vd [10, 100]), min, max
   roman          Chữ số La Mã. romanMax (mặc định 20)
   century        Năm … thuộc thế kỉ nào (thế kỉ viết số La Mã)
   place-value    Hàng, lớp, giá trị chữ số, viết số từ các hàng.
                  asks ("place" | "value" | "class" | "from-parts"), min, max
   parity         Số chẵn, số lẻ. min, max
   unit-convert   Đổi đơn vị: units [[tên, số đơn vị nhỏ nhất, cách đọc]] hoặc
                  unitGroups; maxRatio; compound (3 m 5 cm); decimal (2,5 m)
   fraction       Phân số. asks: shade, of, compare, simplify, equal, add, sub,
                  mul, div, decimal, mixed, natural-div; dens; unitOnly (một
                  phần mấy); sameDen / multipleDen (cộng trừ)
   decimal        Số thập phân. asks: place, from-parts, compare, round, add,
                  sub, mul, div, scale (× : 10, 100, 0,1…)
   angle          Góc. asks: right-pick, kind, kind-pick, degree (thước đo góc)
   lines-relation Hai đường thẳng vuông góc / song song / cắt nhau
   circle-part    Tâm, bán kính, đường kính
   midpoint       Trung điểm đoạn thẳng
   formula        Chu vi / diện tích / thể tích. figures: [{ shape, asks }];
                  shape: rect, square, triangle-sides, quad-sides, triangle,
                  trapezoid, circle (π = 3,14), box, cube; asks: perimeter,
                  area, volume, lateral, total; lengthUnit (mặc định "cm")
   thermometer    Đọc nhiệt kế (°C)
   time-calc      Cộng, trừ, nhân, chia số đo thời gian. ops
   (add/sub/mul/div/missing-number thêm digits "4+4", "5x1", "3:2", "3xT"
    (T = 10, 100, 1000) cho số nhiều chữ số; compare, number-order, neighbor
    tự lấy mẫu khi phạm vi số lớn)

   Đọc to: engine đọc câu hỏi bằng giọng TIẾNG VIỆT (speechSynthesis, "vi-VN").
   Máy không có giọng Việt → vẫn chơi được bằng hình/chữ.
   Hình đồ vật dùng ảnh Fluent Emoji trong assets/images/emoji/ (đã kiểm tra:
   mọi emoji ở đây đều có ảnh). Hình phẳng, đồng hồ, thước, bút chì, tháp khối,
   que chục: engine tự vẽ, không cần ảnh.
   KHÔNG dùng hình gây nhầm: vd hình tròn không lấy ⚽ (quả bóng là KHỐI cầu),
   hình vuông không lấy 🎲 (là khối lập phương).

   -------------------------------------------------------------------------
   NGUỒN
   -------------------------------------------------------------------------
   - Toán 1 KNTT: mục lục 10 chủ đề / 41 bài lấy từ vietjack.com (trang giáo án
     + giải SGK Toán 1 Kết nối tri thức), đọc qua bản tóm tắt tự động → nên
     đối chiếu sách thật. Bài "Luyện tập chung" / "Ôn tập" không tách chủ đề
     riêng (gộp vào chủ đề "Ôn tập cuối năm").
   - Toán 2 KNTT: mục lục 14 chủ đề / 75 bài lấy từ vietjack.com (trang Toán 2
     Kết nối tri thức + Vở bài tập Toán 2), đọc qua tóm tắt tự động → nên đối
     chiếu sách thật.
   - Toán 3, Toán 5 KNTT: mục lục từ vietjack.com (toan-3-kn, toan-5-kn), đọc
     nguyên văn trang. Toán 4 KNTT: vietjack.com/toan-4-kn qua bản tóm tắt
     tự động (trang bị cắt) → kém chắc chắn hơn. Tất cả nên đối chiếu sách thật.
   - Mẫu giáo: nội dung "Làm quen với toán" 5–6 tuổi theo hiểu biết chung về
     Chương trình GDMN (chưa đối chiếu văn bản gốc của Bộ).
   ========================================================================= */

(function () {
  "use strict";

  /** Bộ đồ vật để đếm — chỉ dùng emoji ĐÃ có ảnh trong assets/images/emoji */
  const COUNT_OBJECTS = ["🍎", "🐟", "⭐", "🦆", "🍌", "🎈", "🐞", "🚗", "🌸", "🍓", "🦋", "🥕"];

  const FLAT_SHAPES = [
    { name: "hình tròn",     shape: "circle",    examples: ["🍽️", "🍊", "🥞", "🍪", "🪙"] },
    { name: "hình vuông",    shape: "square",    examples: ["🖼️", "🪟", "🟧"] },
    { name: "hình tam giác", shape: "triangle",  examples: ["📐", "🍕"] },
    { name: "hình chữ nhật", shape: "rectangle", examples: ["🚪", "📱", "📕", "📺"] }
  ];

  const POSITIONS_BASIC = [
    { thing: "🐱", thingName: "con mèo", ref: "🪑", refName: "cái ghế",   relation: "trên" },
    { thing: "🐱", thingName: "con mèo", ref: "🪑", refName: "cái ghế",   relation: "dưới" },
    { thing: "🐶", thingName: "con chó", ref: "🏠", refName: "ngôi nhà",  relation: "trước" },
    { thing: "🐶", thingName: "con chó", ref: "🏠", refName: "ngôi nhà",  relation: "sau" },
    { thing: "🍎", thingName: "quả táo", ref: "🧺", refName: "cái giỏ",   relation: "trong" },
    { thing: "🍎", thingName: "quả táo", ref: "🧺", refName: "cái giỏ",   relation: "ngoài" },
    { thing: "🦆", thingName: "con vịt", ref: "🌳", refName: "cái cây",   relation: "bên trái" },
    { thing: "🦆", thingName: "con vịt", ref: "🌳", refName: "cái cây",   relation: "bên phải" },
    { thing: "🐵", thingName: "con khỉ", ref: "🛏️", refName: "cái giường", relation: "trên" },
    { thing: "🐵", thingName: "con khỉ", ref: "🛏️", refName: "cái giường", relation: "dưới" },
    { thing: "🚗", thingName: "ô tô", ref: "🏫", refName: "trường học", relation: "bên trái" },
    { thing: "🚗", thingName: "ô tô", ref: "🏫", refName: "trường học", relation: "bên phải" },
    { thing: "🥕", thingName: "củ cà rốt", ref: "🥣", refName: "cái bát", relation: "trong" },
    { thing: "🥕", thingName: "củ cà rốt", ref: "🥣", refName: "cái bát", relation: "ngoài" },
    { thing: "🐔", thingName: "con gà", ref: "🏠", refName: "ngôi nhà", relation: "bên trái" },
    { thing: "🐔", thingName: "con gà", ref: "🏠", refName: "ngôi nhà", relation: "bên phải" }
  ];

  // Đơn vị đo cho kiểu "unit-convert": [tên viết, số đơn vị nhỏ nhất, cách đọc]
  const LENGTH_UNITS = [["mm", 1, "mi-li-mét"], ["cm", 10, "xăng-ti-mét"], ["dm", 100, "đề-xi-mét"],
                        ["m", 1000, "mét"], ["km", 1000000, "ki-lô-mét"]];
  const MASS_UNITS = [["g", 1, "gam"], ["kg", 1000, "ki-lô-gam"], ["yến", 10000, "yến"],
                      ["tạ", 100000, "tạ"], ["tấn", 1000000, "tấn"]];
  const VOLUME_UNITS = [["ml", 1, "mi-li-lít"], ["l", 1000, "lít"]];
  const AREA_UNITS = [["mm²", 1, "mi-li-mét vuông"], ["cm²", 100, "xăng-ti-mét vuông"],
                      ["dm²", 10000, "đề-xi-mét vuông"], ["m²", 1000000, "mét vuông"]];
  const TIME_UNITS = [["giây", 1, "giây"], ["phút", 60, "phút"], ["giờ", 3600, "giờ"]];
  // Hộp bóng cho kiểu "chance" (Lớp 3)
  const CHANCE_COLORS = [
    { name: "đỏ",   css: "#e03131" },
    { name: "xanh", css: "#1c7ed6" },
    { name: "vàng", css: "#fcc419" }
  ];
  const CHANCE_BAGS = [
    ["đỏ", "đỏ", "đỏ", "đỏ"],
    ["xanh", "xanh", "xanh"],
    ["đỏ", "xanh", "đỏ", "xanh"],
    ["vàng", "vàng", "đỏ"],
    ["đỏ", "xanh", "vàng"],
    ["xanh", "xanh", "vàng", "vàng"],
    ["đỏ", "đỏ", "đỏ", "xanh"],
    ["vàng", "vàng", "vàng"]
  ];

  /** @type {any} */ (window).MATH_DATA = {

    /* ================= MẪU GIÁO — Làm quen với toán (5–6 tuổi) ================= */
    "mau-giao": {
      label: "Mẫu giáo",
      color: "#ff8fab",
      topics: {
        "count-1-5": {
          label: "Đếm đến 5", icon: "🖐️", source: "mn", unit: "Số đếm",
          questionTypes: ["count", "count-pick"],
          min: 1, max: 5, objects: COUNT_OBJECTS
        },
        "count-6-10": {
          label: "Đếm đến 10", icon: "🔟", source: "mn", unit: "Số đếm",
          questionTypes: ["count", "count-pick"],
          min: 6, max: 10, objects: COUNT_OBJECTS
        },
        "number-order": {
          label: "Thứ tự số", icon: "🪜", source: "mn", unit: "Số đếm",
          questionTypes: ["number-order", "neighbor"],
          min: 1, max: 10
        },
        "more-less": {
          label: "Nhiều hơn – ít hơn", icon: "⚖️", source: "mn", unit: "So sánh",
          questionTypes: ["more-less", "compare-word"],
          min: 1, max: 10, objects: COUNT_OBJECTS
        },
        "join-split": {
          label: "Gộp – tách nhóm", icon: "🤲", source: "mn", unit: "Số đếm",
          questionTypes: ["split", "add"],
          min: 2, max: 6, pictures: true, objects: COUNT_OBJECTS
        },
        "shapes": {
          label: "Hình phẳng", icon: "🔷", source: "mn", unit: "Hình",
          questionTypes: ["shape"],
          items: FLAT_SHAPES
        },
        "solids": {
          label: "Khối", icon: "🧊", source: "mn", unit: "Hình",
          questionTypes: ["solid"],
          items: [
            { name: "khối cầu",      examples: ["⚽", "🏀", "🎾", "🌍"] },
            { name: "khối trụ",      examples: ["🥫", "🥁", "🕯️", "🧻"] },
            { name: "khối vuông",    examples: ["🎲", "🧊"] },
            { name: "khối chữ nhật", examples: ["📦", "🎁"] }
          ]
        },
        "positions": {
          label: "Vị trí", icon: "🧭", source: "mn", unit: "Định hướng",
          questionTypes: ["position"],
          items: POSITIONS_BASIC
        },
        "patterns": {
          label: "Quy luật", icon: "🔁", source: "mn", unit: "Tư duy",
          questionTypes: ["pattern"],
          objects: ["🍎", "🍌", "⭐", "🌸", "🐟", "🎈"],
          patterns: ["AB", "AAB", "ABB", "ABC"]
        },
        "sizes": {
          label: "To – nhỏ, dài – ngắn", icon: "📏", source: "mn", unit: "So sánh",
          questionTypes: ["size"],
          relations: ["to-nhỏ", "dài-ngắn", "cao-thấp"],
          bigObjects: ["🐘", "🍎", "🎈"]
        },
        "day-time": {
          label: "Buổi trong ngày", icon: "🌅", source: "mn", unit: "Thời gian",
          questionTypes: ["day-time"],
          items: [
            { name: "buổi sáng", emoji: "🌅" },
            { name: "buổi sáng", emoji: "🍳" },
            { name: "buổi sáng", emoji: "🐓" },
            { name: "buổi trưa", emoji: "🌞" },
            { name: "buổi trưa", emoji: "🍱" },
            { name: "buổi chiều", emoji: "🌆" },
            { name: "buổi chiều", emoji: "🌇" },
            { name: "buổi tối",  emoji: "🌙" },
            { name: "buổi tối",  emoji: "🛌" },
            { name: "buổi tối",  emoji: "🌃" }
          ]
        }
      }
    },

    /* ============ LỚP 1 — Toán 1, Kết nối tri thức với cuộc sống ============ */
    "lop-1": {
      label: "Lớp 1",
      color: "#ffb703",
      topics: {
        /* ----- Tập 1 · Chủ đề 1: Các số từ 0 đến 10 ----- */
        "numbers-0-5": {
          label: "Các số 0 – 5", icon: "5️⃣", source: "kntt", unit: "Bài 1",
          questionTypes: ["count", "count-pick"],
          min: 0, max: 5, objects: COUNT_OBJECTS
        },
        "numbers-6-10": {
          label: "Các số 6 – 10", icon: "🔟", source: "kntt", unit: "Bài 2",
          questionTypes: ["count", "count-pick", "number-order"],
          min: 6, max: 10, objects: COUNT_OBJECTS
        },
        "more-less-equal": {
          label: "Nhiều hơn, ít hơn, bằng nhau", icon: "⚖️", source: "kntt", unit: "Bài 3",
          questionTypes: ["more-less"],
          min: 1, max: 10, objects: COUNT_OBJECTS
        },
        "compare-10": {
          label: "So sánh số", icon: "🐊", source: "kntt", unit: "Bài 4",
          questionTypes: ["compare", "neighbor"],
          min: 0, max: 10
        },
        "split-10": {
          label: "Mấy và mấy", icon: "🤲", source: "kntt", unit: "Bài 5",
          questionTypes: ["split"],
          min: 2, max: 10, pictures: true, objects: COUNT_OBJECTS
        },

        /* ----- Chủ đề 2: Làm quen với một số hình phẳng ----- */
        "flat-shapes": {
          label: "Hình phẳng", icon: "🔷", source: "kntt", unit: "Bài 7",
          questionTypes: ["shape"],
          items: FLAT_SHAPES
        },

        /* ----- Chủ đề 3: Phép cộng, phép trừ trong phạm vi 10 ----- */
        "add-10": {
          label: "Phép cộng trong phạm vi 10", icon: "➕", source: "kntt", unit: "Bài 10",
          questionTypes: ["add", "missing-number"],
          op: "+", max: 10, pictures: true, objects: COUNT_OBJECTS
        },
        "sub-10": {
          label: "Phép trừ trong phạm vi 10", icon: "➖", source: "kntt", unit: "Bài 11",
          questionTypes: ["sub", "missing-number"],
          op: "-", max: 10, pictures: true, objects: COUNT_OBJECTS
        },
        "add-sub-table-10": {
          label: "Bảng cộng, bảng trừ", icon: "🧮", source: "kntt", unit: "Bài 12",
          questionTypes: ["add", "sub", "missing-number"],
          op: "+-", max: 10
        },

        /* ----- Chủ đề 4: Làm quen với một số hình khối ----- */
        "cube-box": {
          label: "Khối lập phương, khối hộp", icon: "🧊", source: "kntt", unit: "Bài 14",
          questionTypes: ["solid", "count", "quiz"],
          min: 3, max: 9, objects: ["🎲", "📦"],
          quiz: [
            { q: "Khối ru-bích có dạng khối gì?", answer: "Khối lập phương", wrong: ["Khối hộp chữ nhật", "Khối cầu"],
              why: "Khối ru-bích có các mặt đều là hình vuông bằng nhau nên là khối lập phương." },
            { q: "Tủ lạnh có dạng khối gì?", answer: "Khối hộp chữ nhật", wrong: ["Khối lập phương", "Khối cầu"],
              why: "Tủ lạnh cao hơn chiều rộng, có mặt là hình chữ nhật nên là khối hộp chữ nhật." },
            { q: "Viên gạch xây nhà có dạng khối gì?", answer: "Khối hộp chữ nhật", wrong: ["Khối lập phương", "Khối cầu"],
              why: "Viên gạch xây nhà dài hơn chiều rộng, có mặt là hình chữ nhật nên là khối hộp chữ nhật." },
            { q: "Bể cá có mặt trước là hình chữ nhật. Bể cá có dạng khối gì?", answer: "Khối hộp chữ nhật", wrong: ["Khối lập phương", "Khối cầu"],
              why: "Bể cá có mặt là hình chữ nhật nên là khối hộp chữ nhật. Khối lập phương thì mọi mặt đều là hình vuông." },
            { q: "Các mặt của khối lập phương là hình gì?", answer: "Hình vuông", wrong: ["Hình tròn", "Hình tam giác"],
              why: "Bé nhìn con xúc xắc: mặt nào cũng là hình vuông." },
            { q: "Mặt của khối hộp chữ nhật thường là hình gì?", answer: "Hình chữ nhật", wrong: ["Hình tròn", "Hình tam giác"],
              why: "Bé nhìn hộp sữa: các mặt của hộp là hình chữ nhật." }
          ],
          items: [
            { name: "khối lập phương",   examples: ["🎲", "🧊"] },
            { name: "khối hộp chữ nhật", examples: ["📦", "🧃", "📚"] }
          ]
        },
        "positions": {
          label: "Vị trí, định hướng", icon: "🧭", source: "kntt", unit: "Bài 15",
          questionTypes: ["position"],
          items: POSITIONS_BASIC.concat([
            { thing: "🚗", thingName: "ô tô", ref: "🚌", refName: "hai xe buýt", relation: "giữa" },
            { thing: "🐰", thingName: "con thỏ", ref: "🌳", refName: "hai cái cây", relation: "giữa" }
          ])
        },

        /* ----- Tập 2 · Chủ đề 6: Các số đến 100 ----- */
        "two-digit": {
          label: "Số có hai chữ số", icon: "🔢", source: "kntt", unit: "Bài 21",
          questionTypes: ["tens-ones"],
          min: 10, max: 99
        },
        "compare-100": {
          label: "So sánh số có hai chữ số", icon: "🐊", source: "kntt", unit: "Bài 22",
          questionTypes: ["compare"],
          min: 10, max: 99
        },
        "table-100": {
          label: "Bảng các số từ 1 đến 100", icon: "💯", source: "kntt", unit: "Bài 23",
          questionTypes: ["number-order", "neighbor"],
          min: 1, max: 100
        },

        /* ----- Chủ đề 7: Độ dài và đo độ dài ----- */
        "longer-shorter": {
          label: "Dài hơn, ngắn hơn", icon: "📏", source: "kntt", unit: "Bài 25",
          questionTypes: ["size"],
          relations: ["dài-ngắn", "cao-thấp"]
        },
        "centimetre": {
          label: "Xăng-ti-mét", icon: "📐", source: "kntt", unit: "Bài 26–27",
          questionTypes: ["measure-cm", "quiz"],
          min: 2, max: 15,
          quiz: [
            { q: "3 cm + 4 cm = ?", say: "3 xăng-ti-mét cộng 4 xăng-ti-mét bằng bao nhiêu?", answer: "7 cm", wrong: ["6 cm", "8 cm"], sayAnswer: "7 xăng-ti-mét",
              why: "Cộng hai số đo cùng đơn vị xăng-ti-mét: 3 + 4 = 7, rồi viết cm ở sau." },
            { q: "5 cm + 5 cm = ?", say: "5 xăng-ti-mét cộng 5 xăng-ti-mét bằng bao nhiêu?", answer: "10 cm", wrong: ["9 cm", "0 cm"], sayAnswer: "10 xăng-ti-mét",
              why: "Cộng hai số đo: 5 + 5 = 10, rồi viết cm ở sau. 0 cm là trừ nhầm." },
            { q: "2 cm + 6 cm = ?", say: "2 xăng-ti-mét cộng 6 xăng-ti-mét bằng bao nhiêu?", answer: "8 cm", wrong: ["7 cm", "4 cm"], sayAnswer: "8 xăng-ti-mét",
              why: "Cộng hai số đo: 2 + 6 = 8, rồi viết cm ở sau. 4 cm là trừ nhầm." },
            { q: "9 cm − 4 cm = ?", say: "9 xăng-ti-mét trừ 4 xăng-ti-mét bằng bao nhiêu?", answer: "5 cm", wrong: ["6 cm", "4 cm"], sayAnswer: "5 xăng-ti-mét",
              why: "Trừ hai số đo: 9 − 4 = 5, rồi viết cm ở sau." },
            { q: "8 cm − 3 cm = ?", say: "8 xăng-ti-mét trừ 3 xăng-ti-mét bằng bao nhiêu?", answer: "5 cm", wrong: ["11 cm", "4 cm"], sayAnswer: "5 xăng-ti-mét",
              why: "Trừ hai số đo: 8 − 3 = 5, rồi viết cm ở sau. 11 cm là cộng nhầm." },
            { q: "10 cm − 7 cm = ?", say: "10 xăng-ti-mét trừ 7 xăng-ti-mét bằng bao nhiêu?", answer: "3 cm", wrong: ["4 cm", "2 cm"], sayAnswer: "3 xăng-ti-mét",
              why: "Trừ hai số đo: 10 − 7 = 3, rồi viết cm ở sau." },
            { q: "Bút chì dài 8 cm, cục tẩy dài 3 cm. Bút chì dài hơn cục tẩy bao nhiêu cm?", emoji: "✏️", say: "Bút chì dài 8 xăng-ti-mét, cục tẩy dài 3 xăng-ti-mét. Bút chì dài hơn cục tẩy bao nhiêu xăng-ti-mét?", answer: "5 cm", wrong: ["11 cm", "6 cm"], sayAnswer: "5 xăng-ti-mét",
              why: "Muốn biết dài hơn bao nhiêu thì làm phép trừ: 8 − 3 = 5 (cm). 11 cm là cộng nhầm." },
            { q: "Sợi dây dài 10 cm, cắt đi 4 cm. Sợi dây còn lại bao nhiêu cm?", say: "Sợi dây dài 10 xăng-ti-mét, cắt đi 4 xăng-ti-mét. Sợi dây còn lại bao nhiêu xăng-ti-mét?", answer: "6 cm", wrong: ["14 cm", "5 cm"], sayAnswer: "6 xăng-ti-mét",
              why: "Cắt đi là bớt đi nên làm phép trừ: 10 − 4 = 6 (cm). 14 cm là cộng nhầm." },
            { q: "Nối băng giấy dài 5 cm với băng giấy dài 4 cm. Cả hai băng dài bao nhiêu cm?", say: "Nối băng giấy dài 5 xăng-ti-mét với băng giấy dài 4 xăng-ti-mét. Cả hai băng dài bao nhiêu xăng-ti-mét?", answer: "9 cm", wrong: ["1 cm", "8 cm"], sayAnswer: "9 xăng-ti-mét",
              why: "Nối lại là gộp vào nên làm phép cộng: 5 + 4 = 9 (cm). 1 cm là trừ nhầm." },
            { q: "Băng đỏ dài 7 cm, băng xanh dài 9 cm. Băng nào dài hơn?", say: "Băng đỏ dài 7 xăng-ti-mét, băng xanh dài 9 xăng-ti-mét. Băng nào dài hơn?", answer: "Băng xanh", wrong: ["Băng đỏ", "Dài bằng nhau"],
              why: "So sánh hai số đo: 9 lớn hơn 7, nên băng xanh dài hơn." },
            { q: "Bút chì mới dài khoảng bao nhiêu?", emoji: "✏️", answer: "18 cm", wrong: ["1 cm", "100 cm"], sayAnswer: "18 xăng-ti-mét",
              why: "1 cm chỉ bằng khoảng bề rộng ngón tay bé, còn 100 cm gần bằng chiều cao em nhỏ. Bút chì mới dài khoảng 18 cm." },
            { q: "Xăng-ti-mét viết tắt là gì?", answer: "cm", wrong: ["kg", "l"],
              why: "Xăng-ti-mét viết tắt là cm. Còn kg là ki-lô-gam (đo cân nặng), l là lít (đo nước, sữa)." },
            { q: "Muốn đo độ dài bút chì, bé dùng gì?", answer: "Thước kẻ", wrong: ["Cái cân", "Đồng hồ"],
              why: "Thước kẻ có vạch xăng-ti-mét để đo độ dài. Cái cân đo nặng nhẹ, đồng hồ xem giờ." },
            { q: "Khi đo, bé đặt một đầu bút chì vào vạch số mấy?", emoji: "📏", answer: "Số 0", wrong: ["Số 1", "Số 10"],
              why: "Đặt một đầu bút chì vào vạch 0 thì đầu kia chỉ đúng số xăng-ti-mét." }
          ]
        },

        /* ----- Chủ đề 8: Phép cộng, phép trừ (không nhớ) trong phạm vi 100 ----- */
        "add-100": {
          label: "Cộng không nhớ (phạm vi 100)", icon: "➕", source: "kntt", unit: "Bài 29–30",
          questionTypes: ["add", "missing-number"],
          op: "+", max: 99, noCarry: true, digits: ["2+1", "2+2"]
        },
        "sub-100": {
          label: "Trừ không nhớ (phạm vi 100)", icon: "➖", source: "kntt", unit: "Bài 31–32",
          questionTypes: ["sub", "missing-number"],
          op: "-", max: 99, noCarry: true, digits: ["2-1", "2-2"]
        },

        /* ----- Chủ đề 9: Thời gian, giờ và lịch ----- */
        "clock": {
          label: "Xem giờ đúng", icon: "🕰️", source: "kntt", unit: "Bài 34",
          questionTypes: ["clock"],
          hours: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        },
        "weekdays": {
          label: "Các ngày trong tuần", icon: "📅", source: "kntt", unit: "Bài 35–36",
          questionTypes: ["weekday", "quiz"],
          quiz: [
            { q: "Một tuần có mấy ngày?", answer: "7 ngày", wrong: ["5 ngày", "6 ngày"],
              why: "Đếm: thứ Hai, thứ Ba, thứ Tư, thứ Năm, thứ Sáu, thứ Bảy, Chủ nhật. Tất cả có 7 ngày." },
            { q: "Ngày nào ngay sau thứ Bảy và là ngày nghỉ cuối tuần?", answer: "Chủ nhật", wrong: ["thứ Sáu", "thứ Hai"],
              why: "Sau thứ Bảy là Chủ nhật. Đó là ngày nghỉ cuối tuần." },
            { q: "Sau Chủ nhật, ngày đầu tiên đi học là thứ mấy?", answer: "thứ Hai", wrong: ["thứ Ba", "thứ Bảy"],
              why: "Sau Chủ nhật là thứ Hai, ngày đầu tuần đi học." },
            { q: "Ngày nào ở giữa thứ Ba và thứ Năm?", answer: "thứ Tư", wrong: ["thứ Hai", "thứ Sáu"],
              why: "Đọc theo thứ tự: thứ Ba, thứ Tư, thứ Năm. Ở giữa là thứ Tư." },
            { q: "Ngày nào ở giữa thứ Sáu và Chủ nhật?", answer: "thứ Bảy", wrong: ["thứ Năm", "thứ Hai"],
              why: "Đọc theo thứ tự: thứ Sáu, thứ Bảy, Chủ nhật. Ở giữa là thứ Bảy." },
            { q: "Hôm nay là thứ Hai. Ngày kia là thứ mấy?", answer: "thứ Tư", wrong: ["thứ Ba", "thứ Năm"],
              why: "Ngày kia là 2 ngày nữa: ngày mai là thứ Ba, ngày kia là thứ Tư." },
            { q: "Hôm nay là thứ Năm. Ngày kia là thứ mấy?", answer: "thứ Bảy", wrong: ["thứ Sáu", "Chủ nhật"],
              why: "Ngày kia là 2 ngày nữa: ngày mai là thứ Sáu, ngày kia là thứ Bảy." },
            { q: "Hôm nay là thứ Sáu. Hôm kia là thứ mấy?", answer: "thứ Tư", wrong: ["thứ Năm", "thứ Ba"],
              why: "Hôm kia là 2 ngày trước: hôm qua là thứ Năm, hôm kia là thứ Tư." },
            { q: "Hôm nay là thứ Ba. Hôm kia là thứ mấy?", answer: "Chủ nhật", wrong: ["thứ Hai", "thứ Bảy"],
              why: "Hôm kia là 2 ngày trước: hôm qua là thứ Hai, hôm kia là Chủ nhật." },
            { q: "Hôm qua là thứ Ba. Hôm nay là thứ mấy?", answer: "thứ Tư", wrong: ["thứ Hai", "thứ Năm"],
              why: "Hôm nay là ngày ngay sau hôm qua. Sau thứ Ba là thứ Tư." },
            { q: "Ngày mai là thứ Sáu. Hôm nay là thứ mấy?", answer: "thứ Năm", wrong: ["thứ Bảy", "thứ Tư"],
              why: "Hôm nay là ngày ngay trước ngày mai. Trước thứ Sáu là thứ Năm." },
            { q: "Bé đi học từ thứ Hai đến hết thứ Sáu. Bé đi học mấy ngày?", emoji: "🎒", answer: "5 ngày", wrong: ["4 ngày", "6 ngày"],
              why: "Đếm cả ngày đầu và ngày cuối: thứ Hai, thứ Ba, thứ Tư, thứ Năm, thứ Sáu. Có 5 ngày." },
            { q: "Bé nghỉ học thứ Bảy và Chủ nhật. Bé nghỉ mấy ngày?", answer: "2 ngày", wrong: ["1 ngày", "3 ngày"],
              why: "Đếm: thứ Bảy, Chủ nhật. Có 2 ngày." },
            { q: "Hôm nay là thứ Tư. Đúng 1 tuần sau là thứ mấy?", answer: "thứ Tư", wrong: ["thứ Năm", "thứ Ba"],
              why: "Một tuần có 7 ngày. Sau đúng 7 ngày, tên ngày lặp lại, nên vẫn là thứ Tư." }
          ],
          days: ["thứ Hai", "thứ Ba", "thứ Tư", "thứ Năm", "thứ Sáu", "thứ Bảy", "Chủ nhật"]
        },

        /* ----- Chủ đề 5 + 10: Ôn tập (trộn các kiểu trên) ----- */
        "review": {
          label: "Ôn tập cuối năm", icon: "🏆", source: "kntt", unit: "Bài 38–41",
          questionTypes: ["compare", "add", "sub", "missing-number", "clock"],
          op: "+-", min: 0, max: 99, noCarry: true,
          hours: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
        }
      }
    },

    /* ============ LỚP 2 — Toán 2, Kết nối tri thức với cuộc sống ============
       Mục lục: 14 chủ đề / 75 bài (vietjack, đọc qua tóm tắt tự động — nên đối
       chiếu sách thật). Bài "Luyện tập chung", "Thực hành và trải nghiệm" gộp
       vào bài học liền trước; "Ôn tập học kì 1 / cuối năm" → chủ đề Ôn tập. */
    "lop-2": {
      label: "Lớp 2",
      color: "#fb8500",
      topics: {
        /* ----- Tập 1 · Chủ đề 1: Ôn tập và bổ sung ----- */
        "numbers-100": {
          label: "Số đến 100, tia số", icon: "💯", source: "kntt", unit: "Bài 1–2",
          questionTypes: ["number-line", "neighbor", "compare"],
          min: 0, max: 100
        },
        "terms": {
          label: "Số hạng, tổng – số bị trừ, số trừ, hiệu", icon: "🏷️", source: "kntt", unit: "Bài 3",
          questionTypes: ["term-name"],
          op: "+-", max: 99, noCarry: true
        },
        "more-less-by": {
          label: "Hơn, kém nhau bao nhiêu", icon: "🪜", source: "kntt", unit: "Bài 4",
          questionTypes: ["difference"],
          max: 20, objects: COUNT_OBJECTS
        },

        /* ----- Chủ đề 2: Phép cộng, phép trừ trong phạm vi 20 ----- */
        "add-20": {
          label: "Phép cộng (qua 10) trong phạm vi 20", icon: "➕", source: "kntt", unit: "Bài 7–8",
          questionTypes: ["add", "missing-number"],
          op: "+", max: 20, crossTen: true
        },
        "word-add-sub": {
          label: "Bài toán thêm, bớt", icon: "🍊", source: "kntt", unit: "Bài 9",
          questionTypes: ["word-problem"],
          max: 20,
          // {a}, {b} = 2 số engine tự điền; op = phép tính ra đáp số; unit = đơn vị đáp số
          problems: [
            { text: "Trong sân có {a} con gà, có thêm {b} con gà chạy vào. Hỏi trong sân có tất cả bao nhiêu con gà?",
              op: "+", unit: "con gà", emoji: "🐔" },
            { text: "Mẹ có {a} quả cam, mẹ mua thêm {b} quả cam. Hỏi mẹ có tất cả bao nhiêu quả cam?",
              op: "+", unit: "quả cam", emoji: "🍊" },
            { text: "Trong bể có {a} con cá, người ta vớt ra {b} con cá. Hỏi trong bể còn lại bao nhiêu con cá?",
              op: "-", unit: "con cá", emoji: "🐟" },
            { text: "Lan có {a} quả bóng bay, Lan cho bạn {b} quả. Hỏi Lan còn lại bao nhiêu quả bóng bay?",
              op: "-", unit: "quả bóng", emoji: "🎈" }
          ]
        },
        "sub-20": {
          label: "Phép trừ (qua 10) trong phạm vi 20", icon: "➖", source: "kntt", unit: "Bài 11–12",
          questionTypes: ["sub", "missing-number"],
          op: "-", max: 20, crossTen: true
        },
        "word-more-less": {
          label: "Bài toán nhiều hơn, ít hơn", icon: "🌸", source: "kntt", unit: "Bài 13",
          questionTypes: ["word-problem"],
          max: 20,
          problems: [
            { text: "Mai có {a} bông hoa, Hà có nhiều hơn Mai {b} bông hoa. Hỏi Hà có bao nhiêu bông hoa?",
              op: "+", unit: "bông hoa", emoji: "🌸" },
            { text: "Nam có {a} viên bi, Việt có nhiều hơn Nam {b} viên bi. Hỏi Việt có bao nhiêu viên bi?",
              op: "+", unit: "viên bi", emoji: "🎱" },
            { text: "Tổ Một có {a} bạn, tổ Hai có ít hơn tổ Một {b} bạn. Hỏi tổ Hai có bao nhiêu bạn?",
              op: "-", unit: "bạn", emoji: "👧" },
            { text: "Đàn vịt có {a} con, đàn gà có ít hơn đàn vịt {b} con. Hỏi đàn gà có bao nhiêu con?",
              op: "-", unit: "con", emoji: "🦆" }
          ]
        },

        /* ----- Chủ đề 3: Làm quen với khối lượng, dung tích ----- */
        "kilogram": {
          label: "Ki-lô-gam", icon: "⚖️", source: "kntt", unit: "Bài 15",
          questionTypes: ["weigh", "quiz"],
          objects: [
            { emoji: "🍉", name: "quả dưa hấu" },
            { emoji: "🍍", name: "quả dứa" },
            { emoji: "🥥", name: "quả dừa" },
            { emoji: "📚", name: "chồng sách" },
            { emoji: "🐱", name: "con mèo" }
          ],
          // q = câu hiện trên màn, say = câu đọc to (nếu khác q), sayAnswer = đọc đáp án
          quiz: [
            { q: "5 kg + 3 kg = ?", say: "5 ki-lô-gam cộng 3 ki-lô-gam bằng bao nhiêu?",
              answer: "8 kg", wrong: ["7 kg", "9 kg"], sayAnswer: "8 ki-lô-gam",
              why: "Cộng hai số đo cùng đơn vị kg: cộng hai số 5 + 3 = 8, rồi viết kg ở sau." },
            { q: "12 kg − 4 kg = ?", say: "12 ki-lô-gam trừ 4 ki-lô-gam bằng bao nhiêu?",
              answer: "8 kg", wrong: ["6 kg", "16 kg"], sayAnswer: "8 ki-lô-gam",
              why: "Trừ hai số đo cùng đơn vị kg: 12 − 4 = 8, rồi viết kg ở sau. 16 kg là đã cộng nhầm." },
            { q: "Ki-lô-gam viết tắt là gì?", answer: "kg", wrong: ["l", "cm"], sayAnswer: "k g",
              why: "Ki-lô-gam (đơn vị đo cân nặng) viết tắt là kg. Còn l là lít (đo nước), cm là xăng-ti-mét (đo độ dài)." },
            { q: "Bao gạo 10 kg, đã ăn hết 3 kg. Còn lại bao nhiêu?", emoji: "🍚",
              say: "Bao gạo 10 ki-lô-gam, đã ăn hết 3 ki-lô-gam. Còn lại bao nhiêu?",
              answer: "7 kg", wrong: ["13 kg", "6 kg"], sayAnswer: "7 ki-lô-gam",
              why: "Ăn hết là bớt đi nên làm phép trừ: 10 − 3 = 7 (kg). 13 kg là cộng nhầm." }
          ]
        },
        "litre": {
          label: "Lít", icon: "🥛", source: "kntt", unit: "Bài 16–17",
          questionTypes: ["liters", "quiz"],
          max: 10,
          quiz: [
            { q: "3 l + 4 l = ?", say: "3 lít cộng 4 lít bằng bao nhiêu?", answer: "7 l", wrong: ["6 l", "8 l"], sayAnswer: "7 lít",
              why: "Cộng hai số đo cùng đơn vị lít: 3 + 4 = 7, rồi viết l ở sau." },
            { q: "10 l − 5 l = ?", say: "10 lít trừ 5 lít bằng bao nhiêu?", answer: "5 l", wrong: ["4 l", "15 l"], sayAnswer: "5 lít",
              why: "Trừ hai số đo cùng đơn vị lít: 10 − 5 = 5, rồi viết l ở sau. 15 l là cộng nhầm." },
            { q: "Lít viết tắt là gì?", answer: "l", wrong: ["kg", "cm"], sayAnswer: "l",
              why: "Lít (đơn vị đo nước, sữa…) viết tắt là l. Còn kg là ki-lô-gam (đo cân nặng), cm là xăng-ti-mét (đo độ dài)." },
            { q: "Can có 10 l nước, rót ra 4 l. Trong can còn lại bao nhiêu?", emoji: "🥛",
              say: "Can có 10 lít nước, rót ra 4 lít. Trong can còn lại bao nhiêu?",
              answer: "6 l", wrong: ["14 l", "5 l"], sayAnswer: "6 lít",
              why: "Rót ra là bớt đi nên làm phép trừ: 10 − 4 = 6 (l). 14 l là cộng nhầm." },
            { q: "6 l + 9 l = ?", say: "6 lít cộng 9 lít bằng bao nhiêu?", answer: "15 l", wrong: ["14 l", "16 l"], sayAnswer: "15 lít",
              why: "Cộng hai số đo cùng đơn vị lít: 6 + 9 = 15, rồi viết l ở sau." },
            { q: "17 l − 8 l = ?", say: "17 lít trừ 8 lít bằng bao nhiêu?", answer: "9 l", wrong: ["10 l", "11 l"], sayAnswer: "9 lít",
              why: "Trừ hai số đo cùng đơn vị lít: 17 − 8 = 9, rồi viết l ở sau." },
            { q: "15 l + 5 l = ?", say: "15 lít cộng 5 lít bằng bao nhiêu?", answer: "20 l", wrong: ["10 l", "19 l"], sayAnswer: "20 lít",
              why: "Cộng hai số đo: 15 + 5 = 20, rồi viết l ở sau. 10 l là trừ nhầm." },
            { q: "5 l + 3 l − 2 l = ?", say: "5 lít cộng 3 lít trừ 2 lít bằng bao nhiêu?", answer: "6 l", wrong: ["10 l", "8 l"], sayAnswer: "6 lít",
              why: "Tính từ trái sang phải: 5 + 3 = 8, rồi 8 − 2 = 6 (l). 8 l là quên trừ 2, 10 l là cộng nhầm." },
            { q: "Xô đựng 8 l nước, can đựng 5 l nước. Cả hai đựng bao nhiêu lít nước?", emoji: "💧", say: "Xô đựng 8 lít nước, can đựng 5 lít nước. Cả hai đựng bao nhiêu lít nước?", answer: "13 l", wrong: ["3 l", "12 l"], sayAnswer: "13 lít",
              why: "Hỏi cả hai thì làm phép cộng: 8 + 5 = 13 (l). 3 l là trừ nhầm." },
            { q: "Can đựng 10 l nước, ấm đựng 2 l nước. Can đựng nhiều hơn ấm bao nhiêu lít?", emoji: "💧", say: "Can đựng 10 lít nước, ấm đựng 2 lít nước. Can đựng nhiều hơn ấm bao nhiêu lít?", answer: "8 l", wrong: ["12 l", "7 l"], sayAnswer: "8 lít",
              why: "Hỏi nhiều hơn bao nhiêu thì làm phép trừ: 10 − 2 = 8 (l). 12 l là cộng nhầm." },
            { q: "Thùng có 20 l nước, đã dùng 5 l. Trong thùng còn lại bao nhiêu lít nước?", emoji: "💧", say: "Thùng có 20 lít nước, đã dùng 5 lít. Trong thùng còn lại bao nhiêu lít nước?", answer: "15 l", wrong: ["25 l", "10 l"], sayAnswer: "15 lít",
              why: "Đã dùng là bớt đi nên làm phép trừ: 20 − 5 = 15 (l). 25 l là cộng nhầm." },
            { q: "Buổi sáng bán 9 l sữa, buổi chiều bán 6 l sữa. Cả ngày bán bao nhiêu lít sữa?", emoji: "🥛", say: "Buổi sáng bán 9 lít sữa, buổi chiều bán 6 lít sữa. Cả ngày bán bao nhiêu lít sữa?", answer: "15 l", wrong: ["3 l", "14 l"], sayAnswer: "15 lít",
              why: "Cả ngày là gộp sáng và chiều: 9 + 6 = 15 (l). 3 l là trừ nhầm." },
            { q: "Can có 7 l nước. Đổ thêm bao nhiêu lít để có 10 l?", emoji: "💧", say: "Can có 7 lít nước. Đổ thêm bao nhiêu lít để có 10 lít?", answer: "3 l", wrong: ["17 l", "4 l"], sayAnswer: "3 lít",
              why: "Lấy số lít cần có trừ số lít đang có: 10 − 7 = 3 (l)." },
            { q: "Can đỏ đựng được 5 l, can xanh đựng được 3 l. Can nào đựng được nhiều hơn?", say: "Can đỏ đựng được 5 lít, can xanh đựng được 3 lít. Can nào đựng được nhiều hơn?", answer: "Can đỏ", wrong: ["Can xanh", "Bằng nhau"],
              why: "So sánh hai số đo: 5 lớn hơn 3, nên can đỏ đựng được nhiều hơn." },
            { q: "Đo lượng nước trong can, ta dùng đơn vị nào?", answer: "Lít", wrong: ["Xăng-ti-mét", "Ki-lô-gam"],
              why: "Lít dùng để đo lượng nước, sữa, dầu… Xăng-ti-mét đo độ dài, ki-lô-gam đo cân nặng." },
            { q: "Một xô nước xách tay đựng khoảng bao nhiêu lít?", emoji: "💧", answer: "10 l", wrong: ["100 l", "1000 l"], sayAnswer: "10 lít",
              why: "Xô nước xách tay đựng khoảng 10 l. 100 l là cả một thùng lớn, không ai xách tay nổi." }
          ]
        },

        /* ----- Chủ đề 4: Phép cộng, phép trừ (có nhớ) trong phạm vi 100 ----- */
        "add-carry-100": {
          label: "Cộng có nhớ (phạm vi 100)", icon: "➕", source: "kntt", unit: "Bài 19–20",
          questionTypes: ["add", "missing-number"],
          op: "+", max: 100, carry: true, digits: ["2+1", "2+2"]
        },
        "sub-carry-100": {
          label: "Trừ có nhớ (phạm vi 100)", icon: "➖", source: "kntt", unit: "Bài 22–23",
          questionTypes: ["sub", "missing-number"],
          op: "-", max: 100, carry: true, digits: ["2-1", "2-2"]
        },

        /* ----- Chủ đề 5: Làm quen với hình phẳng ----- */
        "lines": {
          label: "Đoạn thẳng, đường gấp khúc, tứ giác", icon: "〰️", source: "kntt", unit: "Bài 25–26",
          questionTypes: ["shape", "polyline-length"],
          items: [
            { name: "đoạn thẳng",     shape: "segment",       examples: [] },
            { name: "đường thẳng",    shape: "line",          examples: [] },
            { name: "đường cong",     shape: "curve",         examples: [] },
            { name: "đường gấp khúc", shape: "polyline",      examples: [] },
            { name: "hình tứ giác",   shape: "quadrilateral", examples: [] }
          ]
        },

        /* ----- Chủ đề 6: Ngày – giờ, giờ – phút, ngày – tháng ----- */
        "hours-minutes": {
          label: "Ngày – giờ, giờ – phút", icon: "⏰", source: "kntt", unit: "Bài 29",
          questionTypes: ["clock", "quiz"],
          hours: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
          minutes: [0, 15, 30],
          quiz: [
            { q: "1 ngày có bao nhiêu giờ?", answer: "24 giờ", wrong: ["12 giờ", "60 giờ"],
              why: "Một ngày (cả ngày lẫn đêm) có 24 giờ: kim giờ chạy 2 vòng đồng hồ, mỗi vòng 12 giờ, 12 + 12 = 24." },
            { q: "1 giờ có bao nhiêu phút?", answer: "60 phút", wrong: ["30 phút", "100 phút"],
              why: "Một giờ có 60 phút: kim phút chạy đúng 1 vòng đồng hồ là 60 phút." },
            { q: "13 giờ còn gọi là mấy giờ chiều?", answer: "1 giờ chiều", wrong: ["3 giờ chiều", "11 giờ chiều"],
              why: "Giờ buổi chiều lớn hơn 12 thì trừ đi 12: 13 − 12 = 1, nên 13 giờ là 1 giờ chiều." },
            { q: "15 giờ còn gọi là mấy giờ chiều?", answer: "3 giờ chiều", wrong: ["5 giờ chiều", "1 giờ chiều"],
              why: "Giờ buổi chiều lớn hơn 12 thì trừ đi 12: 15 − 12 = 3, nên 15 giờ là 3 giờ chiều." },
            { q: "8 giờ tối còn gọi là mấy giờ?", answer: "20 giờ", wrong: ["18 giờ", "8 giờ"],
              why: "Giờ buổi tối thì cộng thêm 12: 8 + 12 = 20, nên 8 giờ tối là 20 giờ." },
            { q: "7 giờ tối còn gọi là mấy giờ?", answer: "19 giờ", wrong: ["17 giờ", "21 giờ"],
              why: "Giờ buổi tối thì cộng thêm 12: 7 + 12 = 19, nên 7 giờ tối là 19 giờ." }
          ]
        },
        "calendar": {
          label: "Ngày – tháng, xem lịch", icon: "📆", source: "kntt", unit: "Bài 30–31",
          questionTypes: ["month-calendar"],
          year: 2027
        },

        /* ----- Tập 2 · Chủ đề 8: Phép nhân, phép chia ----- */
        "multiply": {
          label: "Phép nhân; thừa số, tích", icon: "✖️", source: "kntt", unit: "Bài 37–38",
          questionTypes: ["mul-groups", "term-name"],
          op: "x", tables: [2, 5], groupSizes: [2, 3, 4, 5], objects: COUNT_OBJECTS
        },
        "table-mul-2-5": {
          label: "Bảng nhân 2, bảng nhân 5", icon: "✖️", source: "kntt", unit: "Bài 39–40",
          questionTypes: ["mul", "missing-number"],
          op: "x", tables: [2, 5]
        },
        "divide": {
          label: "Phép chia; số bị chia, số chia, thương", icon: "➗", source: "kntt", unit: "Bài 41–42",
          questionTypes: ["div-groups", "term-name"],
          op: ":", tables: [2, 5], objects: COUNT_OBJECTS
        },
        "table-div-2-5": {
          label: "Bảng chia 2, bảng chia 5", icon: "➗", source: "kntt", unit: "Bài 43–44",
          questionTypes: ["div", "missing-number"],
          op: ":", tables: [2, 5]
        },

        /* ----- Chủ đề 9: Làm quen với hình khối ----- */
        "cylinder-sphere": {
          label: "Khối trụ, khối cầu", icon: "🥫", source: "kntt", unit: "Bài 46",
          questionTypes: ["solid"],
          items: [
            { name: "khối trụ",          examples: ["🥫", "🥁", "🕯️", "🧻"] },
            { name: "khối cầu",          examples: ["⚽", "🏀", "🎾", "🌍"] },
            { name: "khối lập phương",   examples: ["🎲", "🧊"] },
            { name: "khối hộp chữ nhật", examples: ["📦", "📚"] }
          ]
        },

        /* ----- Chủ đề 10: Các số trong phạm vi 1000 ----- */
        "hundreds": {
          label: "Trăm, nghìn; số tròn chục, tròn trăm", icon: "🔢", source: "kntt", unit: "Bài 48–50",
          questionTypes: ["number-order", "compare", "quiz"],
          min: 100, max: 1000, step: 10,
          quiz: [
            { q: "10 đơn vị = ?", answer: "1 chục", wrong: ["1 trăm", "10 chục"],
              why: "Gộp 10 đơn vị lại thành 1 chục (như 10 khối nhỏ ghép thành 1 que chục)." },
            { q: "10 chục = ?", answer: "1 trăm", wrong: ["1 nghìn", "1 chục"],
              why: "Gộp 10 chục lại thành 1 trăm (10 que chục ghép thành 1 tấm trăm): 10 × 10 = 100." },
            { q: "10 trăm = ?", answer: "1 nghìn", wrong: ["1 trăm", "10 nghìn"],
              why: "Gộp 10 trăm lại thành 1 nghìn: 10 × 100 = 1000." },
            { q: "Số nào là số tròn trăm?", answer: "400", wrong: ["410", "404"],
              why: "Số tròn trăm có 2 chữ số tận cùng là 00, như 100, 200, 400. Số 410 và 404 không có 00 ở cuối." },
            { q: "Số nào là số tròn chục?", answer: "250", wrong: ["255", "205"],
              why: "Số tròn chục có chữ số tận cùng là 0, như 250. Số 255 và 205 tận cùng là 5 nên không phải." },
            { q: "Số tròn trăm liền sau 600 là số nào?", answer: "700", wrong: ["610", "601"],
              why: "Các số tròn trăm đếm lần lượt: 100, 200, …, 600, 700. Số tròn trăm ngay sau 600 là 700 (thêm 100)." }
          ]
        },
        "three-digit": {
          label: "Số có ba chữ số", icon: "3️⃣", source: "kntt", unit: "Bài 51–53",
          questionTypes: ["tens-ones", "compare"],
          asks: ["to-number", "to-parts", "expanded"],
          min: 100, max: 999
        },

        /* ----- Chủ đề 11: Độ dài và đơn vị đo độ dài. Tiền Việt Nam ----- */
        "length-units": {
          label: "Đề-xi-mét, mét, ki-lô-mét", icon: "📏", source: "kntt", unit: "Bài 55, 57",
          questionTypes: ["quiz"],
          quiz: [
            { q: "1 dm = ? cm", say: "1 đề-xi-mét bằng bao nhiêu xăng-ti-mét?",
              answer: "10 cm", wrong: ["100 cm", "1 cm"], sayAnswer: "10 xăng-ti-mét",
              why: "1 đề-xi-mét bằng 10 xăng-ti-mét (đo trên thước: từ vạch 0 đến vạch 10)." },
            { q: "1 m = ? dm", say: "1 mét bằng bao nhiêu đề-xi-mét?",
              answer: "10 dm", wrong: ["100 dm", "1 dm"], sayAnswer: "10 đề-xi-mét",
              why: "1 mét bằng 10 đề-xi-mét." },
            { q: "1 m = ? cm", say: "1 mét bằng bao nhiêu xăng-ti-mét?",
              answer: "100 cm", wrong: ["10 cm", "1000 cm"], sayAnswer: "100 xăng-ti-mét",
              why: "1 m = 10 dm, mỗi dm = 10 cm, nên 1 m = 10 × 10 = 100 cm." },
            { q: "1 km = ? m", say: "1 ki-lô-mét bằng bao nhiêu mét?",
              answer: "1000 m", wrong: ["100 m", "10 m"], sayAnswer: "1000 mét",
              why: "1 ki-lô-mét bằng 1000 mét." },
            { q: "3 dm + 4 dm = ?", say: "3 đề-xi-mét cộng 4 đề-xi-mét bằng bao nhiêu?",
              answer: "7 dm", wrong: ["7 cm", "1 dm"], sayAnswer: "7 đề-xi-mét",
              why: "Cộng hai số đo cùng đơn vị dm: 3 + 4 = 7, giữ nguyên đơn vị dm (không đổi thành cm)." },
            { q: "50 m − 20 m = ?", say: "50 mét trừ 20 mét bằng bao nhiêu?",
              answer: "30 m", wrong: ["70 m", "30 km"], sayAnswer: "30 mét",
              why: "Trừ hai số đo cùng đơn vị mét: 50 − 20 = 30, giữ nguyên đơn vị m (không đổi thành km)." },
            { q: "Bút chì dài khoảng bao nhiêu?", emoji: "✏️",
              answer: "15 cm", wrong: ["15 m", "15 km"], sayAnswer: "15 xăng-ti-mét",
              why: "Bút chì cầm vừa tay, dài khoảng 15 xăng-ti-mét. 15 m dài bằng cả ngôi nhà, 15 km là cả quãng đường dài — quá lớn." },
            { q: "Gang tay của em dài khoảng bao nhiêu?", emoji: "🖐️",
              answer: "1 dm", wrong: ["1 m", "1 km"], sayAnswer: "1 đề-xi-mét",
              why: "Gang tay em dài khoảng 1 đề-xi-mét (10 cm). 1 m dài gấp 10 lần, 1 km thì rất xa." },
            { q: "Cửa ra vào cao khoảng bao nhiêu?", emoji: "🚪",
              answer: "2 m", wrong: ["2 cm", "2 km"], sayAnswer: "2 mét",
              why: "Cửa cao hơn người lớn một chút, khoảng 2 mét. 2 cm thì nhỏ như hạt đậu, 2 km thì quá xa." },
            { q: "Hươu cao cổ cao khoảng bao nhiêu?", emoji: "🦒",
              answer: "5 m", wrong: ["5 cm", "5 km"], sayAnswer: "5 mét",
              why: "Hươu cao cổ cao khoảng 5 mét (cao hơn cả cửa nhà). 5 cm thì nhỏ như ngón tay, 5 km là quãng đường dài." },
            { q: "Quãng đường từ nhà em đến thành phố dài khoảng bao nhiêu?", emoji: "🛣️",
              answer: "20 km", wrong: ["20 cm", "20 dm"], sayAnswer: "20 ki-lô-mét",
              why: "Quãng đường giữa các nơi đo bằng ki-lô-mét (km), khoảng 20 km. cm và dm chỉ dùng đo đồ vật nhỏ." },
            { q: "Đơn vị nào dài nhất?", answer: "km", wrong: ["m", "dm"], sayAnswer: "ki-lô-mét",
              why: "Xếp từ ngắn đến dài: cm < dm < m < km. 1 km = 1000 m, nên km dài nhất." },
            { q: "2 dm = ? cm", say: "2 đề-xi-mét bằng bao nhiêu xăng-ti-mét?",
              answer: "20 cm", wrong: ["2 cm", "200 cm"], sayAnswer: "20 xăng-ti-mét",
              why: "1 dm = 10 cm, nên 2 dm = 10 cm + 10 cm = 20 cm." },
            { q: "30 cm = ? dm", say: "30 xăng-ti-mét bằng bao nhiêu đề-xi-mét?",
              answer: "3 dm", wrong: ["30 dm", "300 dm"], sayAnswer: "3 đề-xi-mét",
              why: "Cứ 10 cm là 1 dm. 30 cm = 10 cm + 10 cm + 10 cm, nên 30 cm = 3 dm." },
            { q: "10 dm = ? m", say: "10 đề-xi-mét bằng bao nhiêu mét?",
              answer: "1 m", wrong: ["10 m", "100 m"], sayAnswer: "1 mét",
              why: "1 m = 10 dm, nên 10 dm gộp lại đúng bằng 1 m." },
            { q: "4 m + 5 m = ?", say: "4 mét cộng 5 mét bằng bao nhiêu?",
              answer: "9 m", wrong: ["9 dm", "1 m"], sayAnswer: "9 mét",
              why: "Cộng hai số đo cùng đơn vị mét: 4 + 5 = 9, giữ nguyên đơn vị m. 1 m là trừ nhầm." },
            { q: "8 dm − 3 dm = ?", say: "8 đề-xi-mét trừ 3 đề-xi-mét bằng bao nhiêu?",
              answer: "5 dm", wrong: ["11 dm", "5 cm"], sayAnswer: "5 đề-xi-mét",
              why: "Trừ hai số đo cùng đơn vị dm: 8 − 3 = 5, giữ nguyên đơn vị dm. 11 dm là cộng nhầm." },
            { q: "1 m ? 90 cm", say: "1 mét so với 90 xăng-ti-mét: lớn hơn, bé hơn hay bằng nhau?",
              answer: ">", wrong: ["<", "="], sayAnswer: "lớn hơn",
              why: "Đổi về cùng đơn vị: 1 m = 100 cm. 100 cm > 90 cm, nên 1 m > 90 cm." },
            { q: "Chiếc giường dài khoảng bao nhiêu?", emoji: "🛏️",
              answer: "2 m", wrong: ["2 dm", "2 km"], sayAnswer: "2 mét",
              why: "Giường đủ cho người lớn nằm, dài khoảng 2 mét. 2 dm chỉ bằng 2 gang tay, 2 km là cả quãng đường dài." },
            { q: "Quyển vở dài khoảng bao nhiêu?", emoji: "📒",
              answer: "2 dm", wrong: ["2 m", "2 km"], sayAnswer: "2 đề-xi-mét",
              why: "Quyển vở dài khoảng 2 gang tay, tức là khoảng 2 dm (20 cm). 2 m dài bằng chiếc giường, 2 km thì rất xa." }
          ]
        },
        "money": {
          label: "Tiền Việt Nam", icon: "💰", source: "kntt", unit: "Bài 56",
          questionTypes: ["money", "quiz"],
          // tờ tiền vẽ đơn giản (màu + mệnh giá), không mô phỏng tiền thật
          notes: [
            { value: 100,  color: "#b2f2bb" },
            { value: 200,  color: "#ffd8a8" },
            { value: 500,  color: "#a5d8ff" },
            { value: 1000, color: "#d0bfff" }
          ],
          quiz: [
            { q: "1 tờ 1000 đồng đổi được mấy tờ 500 đồng?", answer: "2 tờ", wrong: ["5 tờ", "10 tờ"],
              why: "Đếm thêm 500: 500, 1000. Đếm 2 lần thì đủ 1000 đồng." },
            { q: "1 tờ 1000 đồng đổi được mấy tờ 200 đồng?", answer: "5 tờ", wrong: ["2 tờ", "4 tờ"],
              why: "Đếm thêm 200: 200, 400, 600, 800, 1000. Đếm 5 lần thì đủ 1000 đồng." },
            { q: "1 tờ 1000 đồng đổi được mấy tờ 100 đồng?", answer: "10 tờ", wrong: ["5 tờ", "2 tờ"],
              why: "Đếm thêm 100: 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000. Đếm 10 lần thì đủ 1000 đồng." },
            { q: "1 tờ 500 đồng đổi được mấy tờ 100 đồng?", answer: "5 tờ", wrong: ["4 tờ", "2 tờ"],
              why: "Đếm thêm 100: 100, 200, 300, 400, 500. Đếm 5 lần thì đủ 500 đồng." },
            { q: "1 tờ 200 đồng đổi được mấy tờ 100 đồng?", answer: "2 tờ", wrong: ["1 tờ", "3 tờ"],
              why: "Đếm thêm 100: 100, 200. Đếm 2 lần thì đủ 200 đồng." },
            { q: "2 tờ 500 đồng đổi được 1 tờ nào?", answer: "1000 đồng", wrong: ["500 đồng", "200 đồng"],
              why: "500 + 500 = 1000, nên đổi được 1 tờ 1000 đồng." },
            { q: "2 tờ 200 đồng và 1 tờ 100 đồng đổi được 1 tờ nào?", answer: "500 đồng", wrong: ["200 đồng", "1000 đồng"],
              why: "200 + 200 + 100 = 500, nên đổi được 1 tờ 500 đồng." },
            { q: "Trong các tờ 200 đồng, 500 đồng, 1000 đồng, tờ nào có giá trị lớn nhất?", answer: "1000 đồng", wrong: ["500 đồng", "200 đồng"],
              why: "So sánh các số: 1000 lớn hơn 500, 500 lớn hơn 200. Lớn nhất là 1000 đồng." },
            { q: "Trong các tờ 100 đồng, 200 đồng, 500 đồng, tờ nào có giá trị bé nhất?", answer: "100 đồng", wrong: ["200 đồng", "500 đồng"],
              why: "So sánh các số: 100 bé hơn 200, 200 bé hơn 500. Bé nhất là 100 đồng." },
            { q: "Bé có 500 đồng, mua kẹo hết 200 đồng. Bé còn lại bao nhiêu tiền?", emoji: "🍬", answer: "300 đồng", wrong: ["700 đồng", "200 đồng"],
              why: "Mua hết là bớt đi nên làm phép trừ: 500 − 200 = 300 (đồng). 700 đồng là cộng nhầm." },
            { q: "Bé có 1000 đồng, mua tẩy hết 600 đồng. Bé còn lại bao nhiêu tiền?", answer: "400 đồng", wrong: ["600 đồng", "500 đồng"],
              why: "Làm phép trừ: 1000 − 600 = 400 (đồng). 600 đồng là số tiền đã tiêu." },
            { q: "Bút giá 500 đồng, tẩy giá 400 đồng. Mua cả hai hết bao nhiêu tiền?", emoji: "✏️", answer: "900 đồng", wrong: ["100 đồng", "800 đồng"],
              why: "Mua cả hai thì làm phép cộng: 500 + 400 = 900 (đồng). 100 đồng là trừ nhầm." },
            { q: "Bé có 500 đồng, muốn mua nhãn vở giá 700 đồng. Bé còn thiếu bao nhiêu tiền?", answer: "200 đồng", wrong: ["1200 đồng", "300 đồng"],
              why: "Lấy giá tiền trừ số tiền đang có: 700 − 500 = 200 (đồng). 1200 đồng là cộng nhầm." }
          ]
        },

        /* ----- Chủ đề 12: Phép cộng, phép trừ trong phạm vi 1000 ----- */
        "add-1000": {
          label: "Phép cộng trong phạm vi 1000", icon: "➕", source: "kntt", unit: "Bài 59–60",
          questionTypes: ["add", "missing-number"],
          op: "+", max: 1000, noCarry: false, digits: ["3+1", "3+2", "3+3"]
        },
        "sub-1000": {
          label: "Phép trừ trong phạm vi 1000", icon: "➖", source: "kntt", unit: "Bài 61–62",
          questionTypes: ["sub", "missing-number"],
          op: "-", max: 1000, noCarry: false, digits: ["3-1", "3-2", "3-3"]
        },

        /* ----- Chủ đề 13: Làm quen với yếu tố thống kê, xác suất ----- */
        "picture-graph": {
          label: "Kiểm đếm, biểu đồ tranh", icon: "📊", source: "kntt", unit: "Bài 64–65",
          questionTypes: ["picture-graph"],
          categories: [
            { emoji: "🐔", name: "con gà" },
            { emoji: "🦆", name: "con vịt" },
            { emoji: "🐰", name: "con thỏ" },
            { emoji: "🐷", name: "con lợn" }
          ]
        },
        "chance": {
          label: "Chắc chắn, có thể, không thể", icon: "🎱", source: "kntt", unit: "Bài 66",
          questionTypes: ["chance"],
          colors: [
            { name: "đỏ",   css: "#e03131" },
            { name: "xanh", css: "#1c7ed6" },
            { name: "vàng", css: "#fcc419" }
          ],
          bags: [
            ["đỏ", "đỏ", "đỏ", "đỏ"],
            ["xanh", "xanh", "xanh"],
            ["đỏ", "xanh", "đỏ", "xanh"],
            ["vàng", "vàng", "đỏ"],
            ["đỏ", "xanh", "vàng"],
            ["vàng", "vàng", "vàng", "vàng", "vàng"],
            ["xanh", "xanh", "xanh", "đỏ"],
            ["vàng", "vàng", "xanh"],
            ["đỏ", "đỏ", "vàng", "vàng"],
            ["vàng", "xanh", "đỏ", "đỏ"]
          ]
        },

        /* ----- Chủ đề 7 + 14: Ôn tập (trộn các kiểu trên) ----- */
        "review": {
          label: "Ôn tập cuối năm", icon: "🏆", source: "kntt", unit: "Bài 68–75",
          questionTypes: ["compare", "add", "sub", "mul", "div", "clock"],
          op: "+-x:", min: 100, max: 1000, noCarry: false,
          digits: ["2+2", "3+3", "2-2", "3-3"], tables: [2, 5],
          hours: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], minutes: [0, 15, 30]
        }
      }
    },

    /* ===================== LỚP 3 — Toán 3 Kết nối tri thức =====================
       Mục lục (16 chủ đề / 81 bài) lấy từ vietjack.com/toan-3-kn, đọc nguyên văn.
       Bài "Luyện tập chung", "Thực hành và trải nghiệm" gộp vào bài liền trước. */
    "lop-3": {
      label: "Lớp 3",
      color: "#e85d04",
      topics: {
        /* ----- Tập 1 · Chủ đề 1: Ôn tập và bổ sung ----- */
        "review-1000": {
          label: "Ôn tập số, cộng trừ trong phạm vi 1000", icon: "🔢", source: "kntt", unit: "Bài 1–2",
          questionTypes: ["compare", "add", "sub"],
          min: 100, max: 1000, noCarry: false, digits: ["3+3", "3+2", "3-3", "3-2"]
        },
        "find-terms": {
          label: "Tìm thành phần trong phép cộng, phép trừ", icon: "🔍", source: "kntt", unit: "Bài 3",
          questionTypes: ["missing-number"],
          op: "+-", max: 1000, noCarry: false, digits: ["3+2", "3+3", "3-2", "3-3"]
        },
        "table-3-4": {
          label: "Bảng nhân, bảng chia 3 và 4", icon: "✖️", source: "kntt", unit: "Bài 4–6",
          questionTypes: ["mul", "div", "missing-number"],
          op: "x:", tables: [3, 4]
        },
        "geometry-review": {
          label: "Ôn tập hình học và đo lường", icon: "📏", source: "kntt", unit: "Bài 7–8",
          questionTypes: ["formula", "quiz"],
          figures: [{ shape: "triangle-sides", asks: ["perimeter"] }, { shape: "quad-sides", asks: ["perimeter"] }],
          quiz: [
            { q: "1 m bằng bao nhiêu cm?", answer: "100 cm", wrong: ["10 cm", "1000 cm"], say: "1 mét bằng bao nhiêu xăng-ti-mét?", why: "1 m = 10 dm, mà 1 dm = 10 cm, nên 1 m = 10 × 10 = 100 cm. (Cái thước kẻ dài 1 m có 100 vạch xăng-ti-mét.)" },
            { q: "1 dm bằng bao nhiêu cm?", answer: "10 cm", wrong: ["100 cm", "1 cm"], say: "1 đề-xi-mét bằng bao nhiêu xăng-ti-mét?", why: "1 dm = 10 cm: một gang tay người lớn dài khoảng 2 dm. Đơn vị liền nhau (dm và cm) gấp nhau 10 lần." },
            { q: "1 km bằng bao nhiêu m?", answer: "1000 m", wrong: ["100 m", "10 m"], say: "1 ki-lô-mét bằng bao nhiêu mét?", why: "Ki-lô nghĩa là \"nghìn\": 1 km = 1000 m, giống 1 kg = 1000 g. Đi bộ 1 km mất khoảng 15 phút." },
            { q: "Hình tứ giác có mấy cạnh?", answer: "4 cạnh", wrong: ["3 cạnh", "5 cạnh"], why: "\"Tứ\" nghĩa là bốn: hình tứ giác có 4 cạnh và 4 góc (4 đỉnh)." },
            { q: "Hình tam giác có mấy đỉnh?", answer: "3 đỉnh", wrong: ["4 đỉnh", "2 đỉnh"], why: "\"Tam\" nghĩa là ba: hình tam giác có 3 cạnh, 3 góc và 3 đỉnh." },
            { q: "Hình tứ giác có mấy đỉnh?", answer: "4 đỉnh", wrong: ["3 đỉnh", "5 đỉnh"],
              why: "\"Tứ\" nghĩa là bốn: hình tứ giác có 4 cạnh và 4 đỉnh." },
            { q: "3 m bằng bao nhiêu cm?", say: "3 mét bằng bao nhiêu xăng-ti-mét?", answer: "300 cm", wrong: ["30 cm", "3000 cm"], sayAnswer: "300 xăng-ti-mét",
              why: "1 m = 100 cm, nên 3 m = 3 × 100 = 300 cm." },
            { q: "5 dm bằng bao nhiêu cm?", say: "5 đề-xi-mét bằng bao nhiêu xăng-ti-mét?", answer: "50 cm", wrong: ["500 cm", "5 cm"], sayAnswer: "50 xăng-ti-mét",
              why: "1 dm = 10 cm, nên 5 dm = 5 × 10 = 50 cm." },
            { q: "2 km bằng bao nhiêu m?", say: "2 ki-lô-mét bằng bao nhiêu mét?", answer: "2000 m", wrong: ["200 m", "20 m"], sayAnswer: "2000 mét",
              why: "1 km = 1000 m, nên 2 km = 2 × 1000 = 2000 m." },
            { q: "1 m bằng bao nhiêu dm?", say: "1 mét bằng bao nhiêu đề-xi-mét?", answer: "10 dm", wrong: ["100 dm", "1 dm"], sayAnswer: "10 đề-xi-mét",
              why: "1 m = 10 dm. Nhầm với 100 là số xăng-ti-mét: 1 m = 100 cm." },
            { q: "1 m 20 cm bằng bao nhiêu cm?", say: "1 mét 20 xăng-ti-mét bằng bao nhiêu xăng-ti-mét?", answer: "120 cm", wrong: ["21 cm", "30 cm"], sayAnswer: "120 xăng-ti-mét",
              why: "1 m = 100 cm, nên 1 m 20 cm = 100 + 20 = 120 cm." },
            { q: "So sánh 1 m và 90 cm.", say: "So sánh 1 mét và 90 xăng-ti-mét.", answer: "1 m dài hơn", wrong: ["90 cm dài hơn", "Dài bằng nhau"], sayAnswer: "1 mét dài hơn",
              why: "Đổi về cùng đơn vị: 1 m = 100 cm. 100 cm dài hơn 90 cm, nên 1 m dài hơn." },
            { q: "Cửa ra vào lớp học cao khoảng bao nhiêu?", emoji: "🚪", answer: "2 m", wrong: ["2 dm", "2 km"], sayAnswer: "2 mét",
              why: "2 dm chỉ bằng khoảng một gang tay người lớn, 2 km là cả một quãng đường dài. Cửa cao khoảng 2 m." },
            { q: "Đường gấp khúc có ba đoạn dài 12 cm, 8 cm và 10 cm. Đường gấp khúc dài bao nhiêu cm?", say: "Đường gấp khúc có ba đoạn dài 12 xăng-ti-mét, 8 xăng-ti-mét và 10 xăng-ti-mét. Đường gấp khúc dài bao nhiêu xăng-ti-mét?", answer: "30 cm", wrong: ["20 cm", "22 cm"], sayAnswer: "30 xăng-ti-mét",
              why: "Cộng độ dài cả ba đoạn: 12 + 8 + 10 = 30 (cm). 20 cm là quên đoạn 10 cm, 22 cm là quên đoạn 8 cm." },
            { q: "Hình tam giác có ba cạnh đều dài 6 cm. Chu vi hình tam giác là bao nhiêu cm?", say: "Hình tam giác có ba cạnh đều dài 6 xăng-ti-mét. Chu vi hình tam giác là bao nhiêu xăng-ti-mét?", answer: "18 cm", wrong: ["12 cm", "24 cm"], sayAnswer: "18 xăng-ti-mét",
              why: "Chu vi là tổng độ dài các cạnh: 6 + 6 + 6 = 18 (cm). 12 cm là mới cộng 2 cạnh." },
            { q: "Hình tứ giác có bốn cạnh đều dài 5 cm. Chu vi hình tứ giác là bao nhiêu cm?", say: "Hình tứ giác có bốn cạnh đều dài 5 xăng-ti-mét. Chu vi hình tứ giác là bao nhiêu xăng-ti-mét?", answer: "20 cm", wrong: ["15 cm", "25 cm"], sayAnswer: "20 xăng-ti-mét",
              why: "Chu vi là tổng độ dài các cạnh: 5 + 5 + 5 + 5 = 20 (cm). 15 cm là mới cộng 3 cạnh." }
          ]
        },

        /* ----- Chủ đề 2: Bảng nhân, bảng chia ----- */
        "table-6-7": {
          label: "Bảng nhân, bảng chia 6 và 7", icon: "✖️", source: "kntt", unit: "Bài 9–10",
          questionTypes: ["mul", "div", "missing-number"],
          op: "x:", tables: [6, 7]
        },
        "table-8-9": {
          label: "Bảng nhân, bảng chia 8 và 9", icon: "➗", source: "kntt", unit: "Bài 11–12",
          questionTypes: ["mul", "div", "missing-number"],
          op: "x:", tables: [8, 9]
        },
        "find-factors": {
          label: "Tìm thành phần trong phép nhân, phép chia", icon: "🔍", source: "kntt", unit: "Bài 13",
          questionTypes: ["missing-number"],
          op: "x:", tables: [2, 3, 4, 5, 6, 7, 8, 9]
        },
        "one-part": {
          label: "Một phần mấy", icon: "🍕", source: "kntt", unit: "Bài 14–15",
          questionTypes: ["fraction"],
          asks: ["shade", "of"], unitOnly: true, dens: [2, 3, 4, 5, 6, 7, 8, 9]
        },

        /* ----- Chủ đề 3: Làm quen với hình phẳng, hình khối ----- */
        "midpoint-circle": {
          label: "Trung điểm; hình tròn: tâm, bán kính, đường kính", icon: "⭕", source: "kntt", unit: "Bài 16–17",
          questionTypes: ["midpoint", "circle-part"]
        },
        "angles-shapes": {
          label: "Góc vuông; hình chữ nhật, hình vuông", icon: "📐", source: "kntt", unit: "Bài 18–20",
          questionTypes: ["angle", "shape"],
          asks: ["right-pick"],
          items: [
            { name: "hình tam giác",  shape: "triangle",      examples: [] },
            { name: "hình tứ giác",   shape: "quadrilateral", examples: [] },
            { name: "hình chữ nhật",  shape: "rectangle",     examples: ["🚪", "📱"] },
            { name: "hình vuông",     shape: "square",        examples: ["🖼️", "🪟"] }
          ]
        },
        "cube-box": {
          label: "Khối lập phương, khối hộp chữ nhật", icon: "🧊", source: "kntt", unit: "Bài 21–22",
          questionTypes: ["solid", "quiz"],
          items: [
            { name: "khối lập phương",   examples: ["🎲", "🧊"] },
            { name: "khối hộp chữ nhật", examples: ["📦", "📚", "🧃"] },
            { name: "khối trụ",          examples: ["🥫", "🥁", "🕯️"] },
            { name: "khối cầu",          examples: ["⚽", "🏀", "🎾"] }
          ],
          quiz: [
            { q: "Khối lập phương có mấy mặt?", answer: "6 mặt", wrong: ["4 mặt", "8 mặt"], why: "Khối lập phương (như con xúc xắc) có 6 mặt: trên, dưới, trước, sau, trái, phải." },
            { q: "Khối lập phương có mấy đỉnh?", answer: "8 đỉnh", wrong: ["6 đỉnh", "12 đỉnh"], why: "Khối lập phương có 8 đỉnh: 4 đỉnh ở mặt trên và 4 đỉnh ở mặt dưới." },
            { q: "Khối lập phương có mấy cạnh?", answer: "12 cạnh", wrong: ["8 cạnh", "6 cạnh"], why: "Khối lập phương có 12 cạnh: 4 cạnh ở mặt trên, 4 cạnh ở mặt dưới và 4 cạnh đứng nối hai mặt." },
            { q: "Khối hộp chữ nhật có mấy mặt?", answer: "6 mặt", wrong: ["4 mặt", "5 mặt"], why: "Khối hộp chữ nhật (như hộp sữa, viên gạch) có 6 mặt: trên, dưới, trước, sau, trái, phải." },
            { q: "Các mặt của khối lập phương là hình gì?", answer: "Hình vuông", wrong: ["Hình tam giác", "Hình tròn"], why: "Khối lập phương có 6 mặt đều là hình vuông bằng nhau." },
            { q: "Khối hộp chữ nhật có mấy đỉnh?", answer: "8 đỉnh", wrong: ["4 đỉnh", "6 đỉnh"], why: "Khối hộp chữ nhật có 8 đỉnh: 4 đỉnh ở mặt trên và 4 đỉnh ở mặt dưới." },
            { q: "Khối hộp chữ nhật có mấy cạnh?", answer: "12 cạnh", wrong: ["8 cạnh", "10 cạnh"], why: "Khối hộp chữ nhật có 12 cạnh: 4 cạnh ở mặt trên, 4 cạnh ở mặt dưới và 4 cạnh đứng." },
            { q: "Các mặt của khối hộp chữ nhật là hình gì?", answer: "Hình chữ nhật", wrong: ["Hình tròn", "Hình tam giác"], why: "Các mặt của khối hộp chữ nhật đều là hình chữ nhật (không có mặt tròn hay tam giác)." },
            { q: "Các cạnh của khối lập phương thế nào?", answer: "Dài bằng nhau", wrong: ["Dài khác nhau", "Có cạnh cong"], why: "Khối lập phương có 12 cạnh dài bằng nhau, vì mọi mặt đều là hình vuông bằng nhau." }
          ]
        },

        /* ----- Chủ đề 4: Phép nhân, phép chia trong phạm vi 100 ----- */
        "mul-2digit": {
          label: "Nhân số có hai chữ số với số có một chữ số", icon: "✖️", source: "kntt", unit: "Bài 23",
          questionTypes: ["mul", "missing-number"],
          op: "x", max: 100, digits: ["2x1"]
        },
        "times": {
          label: "Gấp lên, giảm đi một số lần; gấp mấy lần", icon: "🔁", source: "kntt", unit: "Bài 24, 27, 39",
          questionTypes: ["times"],
          asks: ["up", "down", "ratio"], tables: [2, 3, 4, 5, 6, 7, 8, 9]
        },
        "div-remainder": {
          label: "Phép chia hết, phép chia có dư", icon: "🍬", source: "kntt", unit: "Bài 25",
          questionTypes: ["div-remainder"],
          divisors: [2, 3, 4, 5, 6, 7, 8, 9], max: 80
        },
        "div-2digit": {
          label: "Chia số có hai chữ số cho số có một chữ số", icon: "➗", source: "kntt", unit: "Bài 26",
          questionTypes: ["div", "missing-number"],
          op: ":", max: 99, digits: ["2:1"]
        },
        "two-step": {
          label: "Bài toán giải bằng hai bước tính", icon: "🧮", source: "kntt", unit: "Bài 28–29",
          questionTypes: ["word-problem"],
          // numbers = các bộ số điền vào {a} {b} {c}; ops = 2 phép tính làm lần lượt
          problems: [
            { text: "Cửa hàng có {a} kg gạo, đã bán {b} kg, sau đó nhập thêm {c} kg. Hỏi cửa hàng có bao nhiêu ki-lô-gam gạo?",
              ops: ["-", "+"], unit: "kg", emoji: "🍚",
              numbers: [[85, 30, 25], [64, 18, 40], [120, 75, 35], [96, 46, 50], [72, 27, 15], [150, 90, 48]] },
            { text: "Mỗi hộp có {a} cái bánh. Mẹ mua {b} hộp, cả nhà đã ăn {c} cái. Hỏi còn lại bao nhiêu cái bánh?",
              ops: ["x", "-"], unit: "cái bánh", emoji: "🍪",
              numbers: [[6, 4, 9], [8, 3, 5], [5, 7, 12], [9, 4, 10], [7, 5, 8], [4, 8, 11]] },
            { text: "Có {a} quyển vở chia đều cho {b} bạn, sau đó mỗi bạn được thưởng thêm {c} quyển. Hỏi mỗi bạn có bao nhiêu quyển vở?",
              ops: [":", "+"], unit: "quyển vở", emoji: "📒",
              numbers: [[24, 4, 3], [35, 5, 2], [42, 6, 4], [28, 7, 5], [36, 9, 3], [48, 8, 2]] },
            { text: "Lan có {a} nhãn vở, Lan mua thêm {b} nhãn vở rồi chia đều cho {c} bạn. Hỏi mỗi bạn được bao nhiêu nhãn vở?",
              ops: ["+", ":"], unit: "nhãn vở", emoji: "🏷️",
              numbers: [[18, 6, 4], [20, 15, 5], [25, 11, 6], [30, 12, 7], [17, 19, 9], [22, 18, 8]] }
          ]
        },

        /* ----- Chủ đề 5: mm, g, ml, nhiệt độ ----- */
        "mm-g-ml": {
          label: "Mi-li-mét, gam, mi-li-lít", icon: "📏", source: "kntt", unit: "Bài 30–32",
          questionTypes: ["unit-convert", "quiz"],
          unitGroups: [LENGTH_UNITS.slice(0, 4), MASS_UNITS.slice(0, 2), VOLUME_UNITS],
          maxRatio: 1000,
          quiz: [
            { q: "Quả trứng gà cân nặng khoảng bao nhiêu?", answer: "50 g", wrong: ["50 kg", "5 kg"], emoji: "🥚", why: "Quả trứng gà nhẹ, cầm vừa tay: khoảng 50 g. 50 kg là cân nặng của một người lớn, 5 kg là cả một túi gạo nhỏ." },
            { q: "Một thìa nước chứa khoảng bao nhiêu?", answer: "5 ml", wrong: ["5 l", "500 l"], emoji: "🥄", why: "Một thìa (muỗng) nhỏ chứa khoảng 5 ml. 1 l = 1000 ml là cả một chai nước to, nên 5 l hay 500 l là quá nhiều." },
            { q: "Bút chì dài khoảng bao nhiêu?", answer: "15 cm", wrong: ["15 mm", "15 m"], emoji: "✏️", why: "Bút chì dài khoảng một gang tay trẻ em: 15 cm. 15 mm chỉ bằng đốt ngón tay, 15 m dài hơn cả lớp học." }
          ]
        },
        "temperature": {
          label: "Nhiệt độ, độ C", icon: "🌡️", source: "kntt", unit: "Bài 33–35",
          questionTypes: ["thermometer", "quiz"],
          quiz: [
            { q: "Nhiệt độ cơ thể người khỏe mạnh khoảng bao nhiêu?", answer: "37 °C", wrong: ["20 °C", "50 °C"], say: "Nhiệt độ cơ thể người khỏe mạnh khoảng bao nhiêu độ C?", sayAnswer: "37 độ C", why: "Người khỏe mạnh có nhiệt độ cơ thể khoảng 37 °C. Cao hơn khoảng 38 °C trở lên là bị sốt." },
            { q: "Nước đá đang tan có nhiệt độ khoảng bao nhiêu?", answer: "0 °C", wrong: ["10 °C", "37 °C"], emoji: "🧊", say: "Nước đá đang tan có nhiệt độ khoảng bao nhiêu độ C?", sayAnswer: "0 độ C", why: "Nước đá đang tan có nhiệt độ khoảng 0 °C — đó là mốc 0 trên nhiệt kế. 37 °C là nhiệt độ cơ thể người." },
            { q: "Trời nóng hơn khi nhiệt độ là:", answer: "35 °C", wrong: ["25 °C", "15 °C"], emoji: "☀️", say: "Trời nóng hơn khi nhiệt độ là bao nhiêu?", sayAnswer: "35 độ C", why: "Số độ càng lớn thì càng nóng: 35 °C > 25 °C > 15 °C. Vậy 35 °C là nóng nhất." }
          ]
        },

        /* ----- Chủ đề 6: Phép nhân, phép chia trong phạm vi 1000 ----- */
        "mul-div-1000": {
          label: "Nhân, chia số có ba chữ số với số có một chữ số", icon: "✖️", source: "kntt", unit: "Bài 36–37",
          questionTypes: ["mul", "div", "missing-number"],
          op: "x:", max: 1000, digits: ["3x1", "3:1"]
        },
        "expression": {
          label: "Biểu thức số; tính giá trị biểu thức", icon: "🧮", source: "kntt", unit: "Bài 38, 40",
          questionTypes: ["expression"],
          forms: ["a+b-c", "a+bxc", "a-bxc", "a:b+c", "(a+b)xc", "(a-b):c", "axb-c", "a-b:c"],
          range: [2, 60], max: 1000
        },

        /* ----- Tập 2 · Chủ đề 8: Các số đến 10 000 ----- */
        "numbers-10000": {
          label: "Các số có bốn chữ số; so sánh", icon: "🔢", source: "kntt", unit: "Bài 45–46",
          questionTypes: ["place-value", "compare", "neighbor"],
          asks: ["from-parts", "value", "place"], min: 1000, max: 9999
        },
        "roman-round": {
          label: "Chữ số La Mã; làm tròn số", icon: "🏛️", source: "kntt", unit: "Bài 47–49",
          questionTypes: ["roman", "round"],
          romanMax: 20, places: [10, 100], min: 100, max: 9999
        },

        /* ----- Chủ đề 9: Chu vi, diện tích ----- */
        "perimeter": {
          label: "Chu vi tam giác, tứ giác, hình chữ nhật, hình vuông", icon: "📐", source: "kntt", unit: "Bài 50",
          questionTypes: ["formula"],
          figures: [
            { shape: "triangle-sides", asks: ["perimeter"] }, { shape: "quad-sides", asks: ["perimeter"] },
            { shape: "rect", asks: ["perimeter"] }, { shape: "square", asks: ["perimeter"] }
          ]
        },
        "area": {
          label: "Diện tích hình chữ nhật, hình vuông; cm²", icon: "🟩", source: "kntt", unit: "Bài 51–53",
          questionTypes: ["formula"],
          figures: [{ shape: "rect", asks: ["area", "perimeter"] }, { shape: "square", asks: ["area", "perimeter"] }]
        },

        /* ----- Chủ đề 10: Cộng, trừ, nhân, chia trong phạm vi 10 000 ----- */
        "add-sub-10000": {
          label: "Phép cộng, phép trừ trong phạm vi 10 000", icon: "➕", source: "kntt", unit: "Bài 54–55",
          questionTypes: ["add", "sub", "missing-number"],
          op: "+-", max: 10000, noCarry: false, digits: ["4+4", "4+3", "4-4", "4-3"]
        },
        "mul-div-10000": {
          label: "Nhân, chia số có bốn chữ số với số có một chữ số", icon: "✖️", source: "kntt", unit: "Bài 56–58",
          questionTypes: ["mul", "div"],
          max: 10000, digits: ["4x1", "4:1"]
        },

        /* ----- Chủ đề 11–12: Các số đến 100 000; cộng, trừ ----- */
        "numbers-100000": {
          label: "Các số có năm chữ số; so sánh, làm tròn", icon: "🔢", source: "kntt", unit: "Bài 59–62",
          questionTypes: ["place-value", "compare", "round"],
          asks: ["from-parts", "value", "place"], min: 10000, max: 99999, places: [1000, 10000]
        },
        "add-sub-100000": {
          label: "Phép cộng, phép trừ trong phạm vi 100 000", icon: "➕", source: "kntt", unit: "Bài 63–65",
          questionTypes: ["add", "sub", "missing-number"],
          op: "+-", max: 100000, noCarry: false, digits: ["5+5", "5+4", "5-5", "5-4"]
        },

        /* ----- Chủ đề 13: Đồng hồ, tháng – năm, tiền Việt Nam ----- */
        "clock-calendar": {
          label: "Xem đồng hồ; tháng – năm", icon: "⏰", source: "kntt", unit: "Bài 66–67",
          questionTypes: ["clock", "month-calendar", "quiz"],
          hours: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], minutes: [5, 10, 20, 25, 35, 40, 45, 50, 55],
          year: 2028,
          quiz: [
            { q: "Một năm có bao nhiêu tháng?", answer: "12 tháng", wrong: ["10 tháng", "24 tháng"], why: "Một năm có 12 tháng: từ tháng 1 đến tháng 12." },
            { q: "Tháng nào có 31 ngày?", answer: "Tháng 7", wrong: ["Tháng 4", "Tháng 9"], why: "Các tháng có 31 ngày: 1, 3, 5, 7, 8, 10, 12. Tháng 4, 6, 9, 11 chỉ có 30 ngày. Mẹo: nắm tay lại, đếm lần lượt các tháng trên khớp xương nhô lên và chỗ lõm giữa hai khớp; tháng nào rơi vào khớp nhô lên thì có 31 ngày." },
            { q: "Tháng nào có 30 ngày?", answer: "Tháng 6", wrong: ["Tháng 5", "Tháng 8"], why: "Các tháng có 30 ngày: 4, 6, 9, 11. Tháng 5 và tháng 8 có 31 ngày." },
            { q: "Tháng 2 năm 2028 có bao nhiêu ngày?", answer: "29 ngày", wrong: ["28 ngày", "30 ngày"], why: "Tháng 2 thường có 28 ngày, nhưng năm nhuận thì có 29 ngày. Năm 2028 chia hết cho 4 (2028 : 4 = 507) nên là năm nhuận → tháng 2 có 29 ngày." },
            { q: "Tháng 12 có bao nhiêu ngày?", answer: "31 ngày", wrong: ["30 ngày", "28 ngày"], why: "Tháng 12 có 31 ngày (các tháng 31 ngày: 1, 3, 5, 7, 8, 10, 12)." }
          ]
        },
        "money": {
          label: "Tiền Việt Nam", icon: "💰", source: "kntt", unit: "Bài 68–69",
          questionTypes: ["money"],
          maxTotal: 100000,
          // tờ tiền vẽ đơn giản (màu + mệnh giá), không mô phỏng tiền thật
          notes: [
            { value: 1000,   color: "#d0bfff" },
            { value: 2000,   color: "#ffd8a8" },
            { value: 5000,   color: "#a5d8ff" },
            { value: 10000,  color: "#ffec99" },
            { value: 20000,  color: "#b2f2bb" },
            { value: 50000,  color: "#fcc2d7" }
          ]
        },

        /* ----- Chủ đề 14: Nhân, chia trong phạm vi 100 000 ----- */
        "mul-div-100000": {
          label: "Nhân, chia số có năm chữ số với số có một chữ số", icon: "➗", source: "kntt", unit: "Bài 70–72",
          questionTypes: ["mul", "div"],
          max: 100000, digits: ["5x1", "5:1"]
        },

        /* ----- Chủ đề 15: Thống kê, xác suất ----- */
        "data-table": {
          label: "Bảng số liệu", icon: "📊", source: "kntt", unit: "Bài 73, 75",
          questionTypes: ["picture-graph"],
          display: "table",
          countQuestion: "Có bao nhiêu bạn thích {name}?",
          categories: [
            { emoji: "⚽", name: "bóng đá" },
            { emoji: "🏸", name: "cầu lông" },
            { emoji: "🏊", name: "bơi" },
            { emoji: "♟️", name: "cờ vua" }
          ],
          tables: [[12, 8, 5, 9], [7, 15, 10, 4], [9, 6, 14, 11], [16, 10, 7, 12], [5, 13, 9, 8], [11, 4, 12, 15]]
        },
        "chance": {
          label: "Khả năng xảy ra của một sự kiện", icon: "🎱", source: "kntt", unit: "Bài 74",
          questionTypes: ["chance", "quiz"],
          colors: CHANCE_COLORS,
          bags: CHANCE_BAGS,
          quiz: [
            { q: "Gieo một con xúc xắc. Khả năng ra mặt 7 chấm là gì?", emoji: "🎲", answer: "Không thể", wrong: ["Chắc chắn", "Có thể"],
              why: "Xúc xắc chỉ có các mặt 1, 2, 3, 4, 5, 6 chấm, không có mặt 7 chấm, nên không thể xảy ra." },
            { q: "Gieo một con xúc xắc. Khả năng ra mặt 6 chấm là gì?", emoji: "🎲", answer: "Có thể", wrong: ["Chắc chắn", "Không thể"],
              why: "Xúc xắc có mặt 6 chấm nhưng còn 5 mặt khác, nên có thể ra 6 chấm, không chắc chắn." },
            { q: "Gieo một con xúc xắc. Khả năng ra mặt ít hơn 7 chấm là gì?", emoji: "🎲", answer: "Chắc chắn", wrong: ["Có thể", "Không thể"],
              why: "Các mặt có 1, 2, 3, 4, 5, 6 chấm, mặt nào cũng ít hơn 7 chấm, nên chắc chắn xảy ra." },
            { q: "Tung một đồng xu. Khả năng ra mặt sấp là gì?", emoji: "🪙", answer: "Có thể", wrong: ["Chắc chắn", "Không thể"],
              why: "Đồng xu có mặt sấp và mặt ngửa, nên có thể ra mặt sấp, cũng có thể ra mặt ngửa." },
            { q: "Hôm nay là thứ Hai. Khả năng ngày mai là thứ Ba là gì?", answer: "Chắc chắn", wrong: ["Có thể", "Không thể"],
              why: "Sau thứ Hai luôn là thứ Ba, nên chắc chắn xảy ra." },
            { q: "Khả năng tháng 2 có 31 ngày là gì?", answer: "Không thể", wrong: ["Chắc chắn", "Có thể"],
              why: "Tháng 2 chỉ có 28 hoặc 29 ngày, nên không thể có 31 ngày." }
          ]
        },

        /* ----- Chủ đề 7 + 16: Ôn tập ----- */
        "review": {
          label: "Ôn tập cuối năm", icon: "🏆", source: "kntt", unit: "Bài 76–81",
          questionTypes: ["compare", "add", "sub", "mul", "div", "formula"],
          min: 10000, max: 100000, noCarry: false,
          digits: ["5+4", "5-4", "4x1", "4:1"],
          figures: [{ shape: "rect", asks: ["perimeter", "area"] }, { shape: "square", asks: ["perimeter", "area"] }]
        }
      }
    },

    /* ===================== LỚP 4 — Toán 4 Kết nối tri thức =====================
       Mục lục (13 chủ đề / 73 bài) lấy từ vietjack.com/toan-4-kn qua bản tóm
       tắt tự động (trang bị cắt) → chưa chắc đúng từng tên bài, nên đối chiếu sách. */
    "lop-4": {
      label: "Lớp 4",
      color: "#d00000",
      topics: {
        /* ----- Tập 1 · Chủ đề 1: Ôn tập và bổ sung ----- */
        "review-100000": {
          label: "Ôn tập số và phép tính đến 100 000", icon: "🔢", source: "kntt", unit: "Bài 1–2",
          questionTypes: ["compare", "add", "sub", "mul", "div"],
          min: 10000, max: 100000, noCarry: false, digits: ["5+5", "5-4", "4x1", "5:1"]
        },
        "even-odd": {
          label: "Số chẵn, số lẻ", icon: "🔢", source: "kntt", unit: "Bài 3",
          questionTypes: ["parity"],
          min: 10, max: 100000
        },
        "letter-expression": {
          label: "Biểu thức chứa chữ", icon: "🔤", source: "kntt", unit: "Bài 4",
          questionTypes: ["expression"],
          letter: true,
          forms: ["a+b", "a-b", "axb", "a+bxc", "(a+b)xc", "a:b+c", "axb-c", "a-b+c"],
          range: [2, 90], max: 5000
        },
        "three-step": {
          label: "Bài toán giải bằng ba bước tính", icon: "🧮", source: "kntt", unit: "Bài 5–6",
          questionTypes: ["word-problem"],
          problems: [
            { text: "Cửa hàng có {a} bao gạo, mỗi bao {b} kg. Đã bán {c} kg, số gạo còn lại chia đều vào {d} túi. Hỏi mỗi túi có bao nhiêu ki-lô-gam gạo?",
              ops: ["x", "-", ":"], unit: "kg", emoji: "🍚",
              numbers: [[5, 40, 80, 6], [8, 25, 40, 5], [6, 50, 60, 8], [4, 45, 30, 5], [9, 30, 70, 4], [7, 20, 20, 6]] },
            { text: "Mỗi hàng trồng {a} cây, trồng {b} hàng. Sau đó trồng thêm {c} cây rồi chia đều cho {d} tổ chăm sóc. Hỏi mỗi tổ chăm sóc bao nhiêu cây?",
              ops: ["x", "+", ":"], unit: "cây", emoji: "🌳",
              numbers: [[12, 5, 20, 8], [15, 4, 12, 6], [9, 8, 18, 5], [14, 6, 16, 4], [11, 7, 23, 5], [16, 3, 12, 6]] },
            { text: "Một xe chở {a} thùng hàng, mỗi thùng nặng {b} kg. Xe dỡ {c} kg ở kho thứ nhất và {d} kg ở kho thứ hai. Hỏi trên xe còn lại bao nhiêu ki-lô-gam hàng?",
              ops: ["x", "-", "-"], unit: "kg", emoji: "🚚",
              numbers: [[20, 15, 120, 90], [12, 25, 100, 80], [30, 12, 150, 110], [16, 20, 75, 125], [25, 18, 200, 140], [14, 30, 160, 95]] },
            { text: "Thư viện có {a} cuốn truyện, mua thêm {b} cuốn rồi xếp đều vào {c} kệ. Sau đó mỗi kệ cho mượn {d} cuốn. Hỏi mỗi kệ còn lại bao nhiêu cuốn truyện?",
              ops: ["+", ":", "-"], unit: "cuốn", emoji: "📚",
              numbers: [[120, 40, 8, 5], [150, 30, 6, 12], [96, 24, 5, 9], [200, 50, 10, 8], [135, 45, 9, 6], [170, 70, 8, 10]] },
            { text: "Cửa hàng có {a} quả trứng, đã bán {b} quả. Số trứng còn lại xếp vào các hộp, mỗi hộp {c} quả. Mỗi hộp bán {d} nghìn đồng. Hỏi bán hết các hộp đó thu được bao nhiêu nghìn đồng?",
              ops: ["-", ":", "x"], unit: "nghìn đồng", emoji: "🥚",
              numbers: [[200, 80, 10, 35], [150, 30, 10, 30], [180, 60, 6, 20], [96, 36, 10, 32], [240, 90, 10, 34], [130, 50, 10, 36]] }
          ]
        },

        /* ----- Chủ đề 2: Góc và đơn vị đo góc ----- */
        "angles": {
          label: "Đo góc; góc nhọn, góc tù, góc bẹt", icon: "📐", source: "kntt", unit: "Bài 7–9",
          questionTypes: ["angle"],
          asks: ["kind", "kind-pick", "degree"]
        },

        /* ----- Chủ đề 3: Số có nhiều chữ số ----- */
        "big-numbers": {
          label: "Số có sáu chữ số; hàng và lớp; lớp triệu", icon: "🔢", source: "kntt", unit: "Bài 10–12",
          questionTypes: ["place-value"],
          asks: ["place", "value", "class", "from-parts"], min: 100000, max: 999999999
        },
        "round-compare-big": {
          label: "Làm tròn, so sánh số có nhiều chữ số; dãy số tự nhiên", icon: "⚖️", source: "kntt", unit: "Bài 13–16",
          questionTypes: ["round", "compare", "number-order"],
          min: 100000, max: 9999999, places: [1000, 10000, 100000]
        },

        /* ----- Chủ đề 4: Một số đơn vị đo đại lượng ----- */
        "mass-units": {
          label: "Yến, tạ, tấn", icon: "⚖️", source: "kntt", unit: "Bài 17",
          questionTypes: ["unit-convert", "quiz"],
          units: MASS_UNITS.slice(1), maxRatio: 1000, compound: true,
          quiz: [
            { q: "Con voi nặng khoảng bao nhiêu?", answer: "5 tấn", wrong: ["5 kg", "5 yến"], emoji: "🐘", why: "Con voi rất to, nặng khoảng 5 tấn (1 tấn = 1000 kg). 5 kg chỉ bằng con mèo to, 5 yến = 50 kg bằng một người lớn." },
            { q: "Bao gạo to nặng khoảng bao nhiêu?", answer: "5 yến", wrong: ["5 tấn", "5 g"], emoji: "🍚", why: "Bao gạo to nặng khoảng 5 yến = 50 kg (1 yến = 10 kg). 5 tấn nặng như con voi, 5 g nhẹ như một thìa đường." },
            { q: "Con gà nặng khoảng bao nhiêu?", answer: "2 kg", wrong: ["2 tạ", "2 tấn"], emoji: "🐔", why: "Con gà nặng khoảng 2 kg. 2 tạ = 200 kg (nặng hơn con lợn to), 2 tấn = 2000 kg (nặng như ô tô)." }
          ]
        },
        "area-units": {
          label: "Đề-xi-mét vuông, mét vuông, mi-li-mét vuông", icon: "🟩", source: "kntt", unit: "Bài 18",
          questionTypes: ["unit-convert"],
          units: AREA_UNITS, maxRatio: 100, compound: true
        },
        "time-units": {
          label: "Giây, thế kỉ", icon: "⏱️", source: "kntt", unit: "Bài 19–21",
          questionTypes: ["unit-convert", "century"],
          unitGroups: [TIME_UNITS, [["năm", 1, "năm"], ["thế kỉ", 100, "thế kỉ"]]], maxRatio: 100, compound: true
        },

        /* ----- Chủ đề 5: Phép cộng và phép trừ ----- */
        "add-sub-big": {
          label: "Cộng, trừ các số có nhiều chữ số", icon: "➕", source: "kntt", unit: "Bài 22–23",
          questionTypes: ["add", "sub", "missing-number"],
          op: "+-", max: 1000000, noCarry: false, digits: ["6+6", "6+5", "6-6", "6-5"]
        },
        "add-properties": {
          label: "Tính chất giao hoán, kết hợp của phép cộng", icon: "🔄", source: "kntt", unit: "Bài 24",
          questionTypes: ["expression", "quiz"],
          forms: ["a+b+c", "(a+b)+c", "a+(b+c)", "a+b-c"], range: [15, 400], max: 2000,
          quiz: [
            { q: "a + b = b + ?", answer: "a", wrong: ["b", "0"], say: "a cộng b bằng b cộng mấy?", why: "Tính chất giao hoán: đổi chỗ các số hạng thì tổng không thay đổi. a + b = b + a." },
            { q: "(a + b) + c = a + (b + ?)", answer: "c", wrong: ["a", "b"], say: "a cộng b, cộng c bằng a cộng, b cộng mấy?", why: "Tính chất kết hợp: cộng tổng hai số với số thứ ba bằng cộng số thứ nhất với tổng hai số còn lại: (a + b) + c = a + (b + c)." },
            { q: "245 + 368 = 368 + ?", answer: "245", wrong: ["368", "613"], why: "Đổi chỗ các số hạng thì tổng không đổi (tính chất giao hoán): 245 + 368 = 368 + 245." },
            { q: "a + 0 = ?", answer: "a", wrong: ["0", "1"], say: "a cộng 0 bằng mấy?", why: "Bất kì số nào cộng với 0 cũng bằng chính số đó: a + 0 = a." }
          ]
        },
        "sum-difference": {
          label: "Tìm hai số khi biết tổng và hiệu", icon: "⚖️", source: "kntt", unit: "Bài 25–26",
          questionTypes: ["word-problem"],
          problems: [
            { text: "Tổng của hai số là {a}, hiệu của hai số là {b}. Tìm số lớn.", solve: "sum-diff-big", unit: "", emoji: "🔢",
              numbers: [[50, 10], [84, 16], [120, 30], [96, 24], [150, 50], [72, 8]] },
            { text: "Tổng của hai số là {a}, hiệu của hai số là {b}. Tìm số bé.", solve: "sum-diff-small", unit: "", emoji: "🔢",
              numbers: [[60, 20], [90, 14], [110, 40], [78, 12], [200, 64], [56, 6]] },
            { text: "Lớp 4A có {a} học sinh, số bạn nam nhiều hơn số bạn nữ {b} bạn. Hỏi lớp có bao nhiêu bạn nữ?",
              solve: "sum-diff-small", unit: "bạn nữ", emoji: "👧", numbers: [[32, 4], [30, 2], [36, 6], [34, 2], [28, 4], [40, 8]] },
            { text: "Hai thùng có tất cả {a} lít dầu, thùng thứ nhất nhiều hơn thùng thứ hai {b} lít. Hỏi thùng thứ nhất có bao nhiêu lít dầu?",
              solve: "sum-diff-big", unit: "lít", emoji: "🛢️", numbers: [[80, 20], [100, 16], [64, 10], [150, 30], [90, 12], [120, 26]] }
          ]
        },

        /* ----- Chủ đề 6: Đường thẳng vuông góc, song song ----- */
        "perpendicular-parallel": {
          label: "Hai đường thẳng vuông góc, song song", icon: "➕", source: "kntt", unit: "Bài 27–30",
          questionTypes: ["lines-relation"]
        },
        "parallelogram-rhombus": {
          label: "Hình bình hành, hình thoi", icon: "🔷", source: "kntt", unit: "Bài 31–32",
          questionTypes: ["shape", "quiz"],
          items: [
            { name: "hình bình hành", shape: "parallelogram", examples: [] },
            { name: "hình thoi",      shape: "rhombus",       examples: [] },
            { name: "hình chữ nhật",  shape: "rectangle",     examples: [] },
            { name: "hình vuông",     shape: "square",        examples: [] }
          ],
          quiz: [
            { q: "Hình bình hành có mấy cặp cạnh đối diện song song?", answer: "2 cặp", wrong: ["1 cặp", "Không có"], why: "Hình bình hành có 2 cặp cạnh đối diện song song: cạnh trên song song cạnh dưới, cạnh trái song song cạnh phải." },
            { q: "Hình thoi có 4 cạnh thế nào?", answer: "Bằng nhau", wrong: ["Khác nhau", "Chỉ 2 cạnh bằng nhau"], why: "Hình thoi có 4 cạnh dài bằng nhau (và hai cặp cạnh đối diện song song)." },
            { q: "Hai đường chéo của hình thoi thế nào?", answer: "Vuông góc với nhau", wrong: ["Song song", "Không cắt nhau"], why: "Hai đường chéo của hình thoi vuông góc với nhau và cắt nhau tại trung điểm của mỗi đường." },
            { q: "Hình bình hành có hai cặp cạnh đối diện thế nào?", answer: "Song song và bằng nhau", wrong: ["Vuông góc", "Không bằng nhau"], why: "Hình bình hành có hai cặp cạnh đối diện song song và bằng nhau." },
            { q: "Hình vuông có phải là hình thoi không?", answer: "Có", wrong: ["Không", "Chỉ khi cạnh dài 1 cm"], why: "Có. Hình thoi là hình có 4 cạnh bằng nhau; hình vuông cũng có 4 cạnh bằng nhau (lại thêm 4 góc vuông) nên hình vuông là một hình thoi đặc biệt." },
            { q: "Hình thoi có mấy cạnh?", answer: "4 cạnh", wrong: ["3 cạnh", "6 cạnh"], why: "Hình thoi là một hình tứ giác nên có 4 cạnh (dài bằng nhau)." },
            { q: "Hình nào có 4 góc vuông?", answer: "Hình chữ nhật", wrong: ["Hình thoi", "Hình bình hành"], why: "Hình chữ nhật có 4 góc vuông. Hình thoi và hình bình hành (không phải hình chữ nhật) có góc nhọn và góc tù." },
            { q: "Hình bình hành có mấy cạnh?", answer: "4 cạnh", wrong: ["3 cạnh", "5 cạnh"], why: "Hình bình hành là một hình tứ giác nên có 4 cạnh." },
            { q: "Hình thoi có mấy cặp cạnh đối diện song song?", answer: "2 cặp", wrong: ["1 cặp", "Không có"], why: "Hình thoi có 2 cặp cạnh đối diện song song (giống hình bình hành) và 4 cạnh bằng nhau." },
            { q: "Hình thoi có cạnh 5 cm. Mỗi cạnh còn lại dài bao nhiêu?", answer: "5 cm", wrong: ["10 cm", "20 cm"], why: "Hình thoi có 4 cạnh bằng nhau, nên mỗi cạnh đều dài 5 cm." },
            { q: "Hình bình hành có cạnh dài 8 cm. Cạnh đối diện với nó dài bao nhiêu?", answer: "8 cm", wrong: ["4 cm", "16 cm"], why: "Hình bình hành có các cạnh đối diện bằng nhau, nên cạnh đối diện cũng dài 8 cm." },
            { q: "Hình chữ nhật có phải là hình bình hành không?", answer: "Có", wrong: ["Không", "Chỉ khi có 4 cạnh bằng nhau"], why: "Có. Hình chữ nhật có 2 cặp cạnh đối diện song song và bằng nhau — đúng là hình bình hành (đặc biệt vì có 4 góc vuông)." },
            { q: "Hình nào có 4 cạnh bằng nhau?", answer: "Hình thoi", wrong: ["Hình bình hành", "Hình chữ nhật"], why: "Hình thoi có 4 cạnh bằng nhau. Hình bình hành và hình chữ nhật chỉ có các cạnh đối diện bằng nhau." },
            { q: "Hai đường chéo của hình bình hành cắt nhau tại đâu?", answer: "Trung điểm của mỗi đường", wrong: ["Một đỉnh", "Không cắt nhau"], why: "Hai đường chéo của hình bình hành cắt nhau tại trung điểm của mỗi đường (điểm chính giữa mỗi đường chéo)." }
          ]
        },

        /* ----- Tập 2 · Chủ đề 8: Phép nhân và phép chia ----- */
        "mul-div-1digit": {
          label: "Nhân, chia với số có một chữ số", icon: "✖️", source: "kntt", unit: "Bài 38–39",
          questionTypes: ["mul", "div", "missing-number"],
          op: "x:", max: 1000000, digits: ["5x1", "6x1", "5:1", "6:1"]
        },
        "mul-div-10": {
          label: "Nhân, chia với 10, 100, 1000; tính chất phép nhân", icon: "🔟", source: "kntt", unit: "Bài 40–42",
          questionTypes: ["mul", "div", "expression"],
          max: 1000000, digits: ["3xT", "2xT", "5:T", "6:T"],
          forms: ["axb+axc", "ax(b+c)", "axbxc", "(a+b)xc"], range: [2, 30]
        },
        "mul-2digit": {
          label: "Nhân với số có hai chữ số", icon: "✖️", source: "kntt", unit: "Bài 43",
          questionTypes: ["mul", "missing-number"],
          op: "x", max: 1000000, digits: ["2x2", "3x2"]
        },
        "div-2digit": {
          label: "Chia cho số có hai chữ số", icon: "➗", source: "kntt", unit: "Bài 44–45",
          questionTypes: ["div", "missing-number"],
          op: ":", max: 100000, digits: ["3:2", "4:2"]
        },
        "average-unit": {
          label: "Số trung bình cộng; rút về đơn vị", icon: "📊", source: "kntt", unit: "Bài 46–48",
          questionTypes: ["word-problem"],
          problems: [
            { text: "Tìm số trung bình cộng của các số {a}, {b} và {c}.", solve: "average", unit: "", emoji: "🔢",
              numbers: [[12, 15, 18], [25, 30, 41], [40, 52, 64], [7, 9, 14], [36, 48, 51], [100, 120, 110]] },
            { text: "Ba bạn cân nặng lần lượt {a} kg, {b} kg và {c} kg. Hỏi trung bình mỗi bạn cân nặng bao nhiêu ki-lô-gam?",
              solve: "average", unit: "kg", emoji: "⚖️", numbers: [[30, 34, 32], [28, 35, 33], [36, 30, 30], [29, 31, 36], [40, 35, 33], [27, 32, 34]] },
            { text: "Có {b} hộp bút như nhau chứa tất cả {a} cái bút. Hỏi {c} hộp như thế có bao nhiêu cái bút?",
              solve: "unit-rate", unit: "cái bút", emoji: "🖊️", numbers: [[48, 4, 7], [60, 5, 8], [36, 3, 9], [72, 6, 5], [90, 9, 4], [56, 7, 6]] },
            { text: "Mua {b} quyển vở hết {a} đồng. Hỏi mua {c} quyển vở như thế hết bao nhiêu tiền?",
              solve: "unit-rate", unit: "đồng", emoji: "📒", numbers: [[24000, 3, 5], [40000, 5, 8], [36000, 4, 6], [21000, 3, 7], [56000, 8, 3], [45000, 9, 4]] }
          ]
        },

        /* ----- Chủ đề 9: Thống kê, xác suất ----- */
        "bar-chart": {
          label: "Dãy số liệu, biểu đồ cột", icon: "📊", source: "kntt", unit: "Bài 49–52",
          questionTypes: ["picture-graph", "quiz"],
          display: "bar", scale: 10,
          countQuestion: "{name} trồng được bao nhiêu cây?",
          categories: [{ name: "Lớp 4A" }, { name: "Lớp 4B" }, { name: "Lớp 4C" }, { name: "Lớp 4D" }],
          quiz: [
            { q: "Tung đồng xu 10 lần: 6 lần mặt sấp. Có mấy lần mặt ngửa?", answer: "4 lần", wrong: ["6 lần", "10 lần"], emoji: "🪙", why: "Mỗi lần tung ra sấp hoặc ngửa. Số lần ngửa = tổng số lần tung − số lần sấp = 10 − 6 = 4 lần." },
            { q: "Gieo xúc xắc 20 lần: 5 lần ra mặt 6 chấm. Mặt 6 chấm xuất hiện mấy lần?", answer: "5 lần", wrong: ["6 lần", "20 lần"], emoji: "🎲", why: "Đề bài đã cho: có 5 lần ra mặt 6 chấm, nên mặt 6 chấm xuất hiện 5 lần (số 6 là số chấm, 20 là tổng số lần gieo)." },
            { q: "Dãy số liệu: 32, 35, 30, 33. Số lớn nhất là:", answer: "35", wrong: ["33", "32"], why: "So sánh các số: 30 < 32 < 33 < 35. Số lớn nhất là 35." }
          ]
        },

        /* ----- Chủ đề 10–12: Phân số ----- */
        "fraction-concept": {
          label: "Khái niệm phân số; phân số và phép chia", icon: "🍕", source: "kntt", unit: "Bài 53–54",
          questionTypes: ["fraction"],
          asks: ["shade", "natural-div"], dens: [2, 3, 4, 5, 6, 8]
        },
        "fraction-simplify": {
          label: "Rút gọn, quy đồng, so sánh phân số", icon: "⚖️", source: "kntt", unit: "Bài 55–59",
          questionTypes: ["fraction"],
          asks: ["simplify", "equal", "compare"], dens: [2, 3, 4, 5, 6, 7, 8, 9]
        },
        "fraction-add-sub": {
          label: "Cộng, trừ phân số", icon: "➕", source: "kntt", unit: "Bài 60–62",
          questionTypes: ["fraction"],
          asks: ["add", "sub"], dens: [2, 3, 4, 5, 6], multipleDen: true
        },
        "fraction-mul-div": {
          label: "Nhân, chia phân số; phân số của một số", icon: "✖️", source: "kntt", unit: "Bài 63–66",
          questionTypes: ["fraction"],
          asks: ["mul", "div", "of"], dens: [2, 3, 4, 5, 6, 7]
        },

        /* ----- Chủ đề 7 + 13: Ôn tập ----- */
        "review": {
          label: "Ôn tập cuối năm", icon: "🏆", source: "kntt", unit: "Bài 67–73",
          questionTypes: ["compare", "mul", "div", "fraction", "angle"],
          min: 100000, max: 9999999, digits: ["3x2", "4:2"],
          asks: ["compare", "add", "kind"], dens: [2, 3, 4, 5, 6], sameDen: true
        }
      }
    },

    /* ===================== LỚP 5 — Toán 5 Kết nối tri thức =====================
       Mục lục (12 chủ đề / 75 bài) lấy từ vietjack.com/toan-5-kn, đọc nguyên văn. */
    "lop-5": {
      label: "Lớp 5",
      color: "#9d0208",
      topics: {
        /* ----- Tập 1 · Chủ đề 1: Ôn tập và bổ sung ----- */
        "review-natural": {
          label: "Ôn tập số tự nhiên và các phép tính", icon: "🔢", source: "kntt", unit: "Bài 1–2",
          questionTypes: ["compare", "add", "sub", "mul", "div"],
          min: 100000, max: 9999999, noCarry: false, digits: ["6+6", "6-5", "3x2", "4:2"]
        },
        "fraction-review": {
          label: "Ôn tập phân số; cộng, trừ phân số khác mẫu", icon: "🍕", source: "kntt", unit: "Bài 3, 5–6",
          questionTypes: ["fraction"],
          asks: ["compare", "simplify", "add", "sub", "mul", "div"], dens: [2, 3, 4, 5, 6]
        },
        "decimal-fraction-mixed": {
          label: "Phân số thập phân; hỗn số", icon: "🔟", source: "kntt", unit: "Bài 4, 7",
          questionTypes: ["fraction"],
          asks: ["decimal", "mixed", "equal"], dens: [2, 4, 5, 10]
        },
        "geometry-measure": {
          label: "Ôn tập hình học và đo lường", icon: "📏", source: "kntt", unit: "Bài 8–9",
          questionTypes: ["formula", "unit-convert"],
          figures: [{ shape: "rect", asks: ["perimeter", "area"] }, { shape: "square", asks: ["area"] }],
          unitGroups: [LENGTH_UNITS, MASS_UNITS], maxRatio: 1000, compound: true
        },

        /* ----- Chủ đề 2: Số thập phân ----- */
        "decimal-concept": {
          label: "Khái niệm số thập phân; so sánh", icon: "🔢", source: "kntt", unit: "Bài 10–11",
          questionTypes: ["decimal"],
          asks: ["from-parts", "place", "compare"]
        },
        "decimal-units": {
          label: "Viết số đo đại lượng dưới dạng số thập phân", icon: "📏", source: "kntt", unit: "Bài 12",
          questionTypes: ["unit-convert"],
          unitGroups: [[["cm", 1, "xăng-ti-mét"], ["m", 100, "mét"], ["km", 100000, "ki-lô-mét"]],
                       [["g", 1, "gam"], ["kg", 1000, "ki-lô-gam"]], [["kg", 1, "ki-lô-gam"], ["tấn", 1000, "tấn"]]],
          maxRatio: 1000, decimal: true
        },
        "decimal-round": {
          label: "Làm tròn số thập phân", icon: "🎯", source: "kntt", unit: "Bài 13–14",
          questionTypes: ["decimal"],
          asks: ["round"]
        },

        /* ----- Chủ đề 3: Đơn vị đo diện tích ----- */
        "area-units": {
          label: "Ki-lô-mét vuông, héc-ta; bảng đơn vị diện tích", icon: "🗺️", source: "kntt", unit: "Bài 15–18",
          questionTypes: ["unit-convert"],
          unitGroups: [[["m²", 1, "mét vuông"], ["ha", 10000, "héc-ta"], ["km²", 1000000, "ki-lô-mét vuông"]], AREA_UNITS.slice(1)],
          maxRatio: 10000, decimal: true
        },

        /* ----- Chủ đề 4: Các phép tính với số thập phân ----- */
        "decimal-add-sub": {
          label: "Cộng, trừ số thập phân", icon: "➕", source: "kntt", unit: "Bài 19–20",
          questionTypes: ["decimal"],
          asks: ["add", "sub"]
        },
        "decimal-mul": {
          label: "Nhân số thập phân", icon: "✖️", source: "kntt", unit: "Bài 21",
          questionTypes: ["decimal"],
          asks: ["mul"]
        },
        "decimal-div": {
          label: "Chia số thập phân", icon: "➗", source: "kntt", unit: "Bài 22",
          questionTypes: ["decimal"],
          asks: ["div"]
        },
        "decimal-scale": {
          label: "Nhân, chia với 10; 100; 1000 hoặc 0,1; 0,01…", icon: "🔟", source: "kntt", unit: "Bài 23–24",
          questionTypes: ["decimal"],
          asks: ["scale"]
        },

        /* ----- Chủ đề 5: Hình phẳng, chu vi và diện tích ----- */
        "triangle-trapezoid": {
          label: "Diện tích hình tam giác, hình thang", icon: "📐", source: "kntt", unit: "Bài 25–26",
          questionTypes: ["formula", "shape"],
          figures: [{ shape: "triangle", asks: ["area"] }, { shape: "trapezoid", asks: ["area"] }],
          items: [
            { name: "hình tam giác",  shape: "triangle",      examples: [] },
            { name: "hình thang",     shape: "trapezoid",     examples: [] },
            { name: "hình bình hành", shape: "parallelogram", examples: [] },
            { name: "hình thoi",      shape: "rhombus",       examples: [] }
          ]
        },
        "circle": {
          label: "Đường tròn; chu vi, diện tích hình tròn", icon: "⭕", source: "kntt", unit: "Bài 27–29",
          questionTypes: ["formula", "circle-part"],
          figures: [{ shape: "circle", asks: ["perimeter", "area"] }]
        },

        /* ----- Tập 2 · Chủ đề 7: Tỉ số và các bài toán liên quan ----- */
        "ratio-percent": {
          label: "Tỉ số, tỉ số phần trăm", icon: "💯", source: "kntt", unit: "Bài 36, 40–41",
          questionTypes: ["word-problem"],
          problems: [
            { text: "Lớp 5A có {b} học sinh, trong đó {a}% là học sinh nữ. Hỏi lớp có bao nhiêu học sinh nữ?",
              solve: "percent-of", unit: "học sinh", emoji: "👧", numbers: [[50, 32], [25, 36], [40, 30], [75, 28], [20, 35], [60, 40]] },
            { text: "Tìm {a}% của {b}.", solve: "percent-of", unit: "", emoji: "💯",
              numbers: [[10, 250], [25, 80], [50, 64], [20, 150], [75, 120], [5, 400]] },
            { text: "Một lớp có {b} học sinh, trong đó có {a} học sinh giỏi. Số học sinh giỏi chiếm bao nhiêu phần trăm số học sinh cả lớp?",
              solve: "percent-ratio", unit: "%", emoji: "🏅", numbers: [[10, 40], [15, 30], [8, 32], [9, 36], [14, 35], [12, 25]] },
            { text: "Tỉ số phần trăm của {a} và {b} là bao nhiêu?", solve: "percent-ratio", unit: "%", emoji: "💯",
              numbers: [[3, 4], [1, 5], [7, 20], [9, 10], [18, 25], [6, 50]] }
          ]
        },
        "map-scale": {
          label: "Tỉ lệ bản đồ", icon: "🗺️", source: "kntt", unit: "Bài 37",
          questionTypes: ["word-problem"],
          problems: [
            { text: "Bản đồ vẽ theo tỉ lệ 1 : {a}. Quãng đường trên bản đồ dài {b} cm. Hỏi quãng đường thật dài bao nhiêu mét?",
              solve: "map-scale", unit: "m", emoji: "🗺️",
              numbers: [[1000, 5], [10000, 3], [500, 8], [2000, 6], [100000, 2], [5000, 4], [20000, 7], [1000, 12],
                        [500, 6], [2000, 9], [10000, 5], [5000, 7]] },
            { text: "Quãng đường thật dài {b} km. Trên bản đồ tỉ lệ 1 : {a}, quãng đường đó dài bao nhiêu xăng-ti-mét?",
              solve: "map-length", unit: "cm", emoji: "📍",
              numbers: [[100000, 5], [500000, 20], [1000000, 30], [200000, 8], [50000, 2], [100000, 12], [1000000, 40], [200000, 14],
                        [500000, 35], [100000, 9], [200000, 10], [50000, 3]] }
          ]
        },
        "sum-diff-ratio": {
          label: "Tìm hai số khi biết tổng (hiệu) và tỉ số", icon: "⚖️", source: "kntt", unit: "Bài 38–39, 44",
          questionTypes: ["word-problem"],
          problems: [
            { text: "Tổng của hai số là {a}. Số bé bằng {b}/{c} số lớn. Tìm số bé.", solve: "sum-ratio-small", unit: "", emoji: "🔢",
              numbers: [[45, 2, 3], [60, 1, 4], [72, 3, 5], [56, 3, 4], [90, 4, 5], [84, 5, 7]] },
            { text: "Tổng của hai số là {a}. Số bé bằng {b}/{c} số lớn. Tìm số lớn.", solve: "sum-ratio-big", unit: "", emoji: "🔢",
              numbers: [[40, 3, 5], [99, 2, 7], [64, 3, 5], [120, 1, 3], [35, 2, 5], [150, 2, 3]] },
            { text: "Hiệu của hai số là {a}. Số bé bằng {b}/{c} số lớn. Tìm số bé.", solve: "diff-ratio-small", unit: "", emoji: "🔢",
              numbers: [[20, 3, 5], [18, 1, 4], [30, 2, 7], [24, 5, 8], [12, 2, 3], [45, 4, 9]] },
            { text: "Hiệu của hai số là {a}. Số bé bằng {b}/{c} số lớn. Tìm số lớn.", solve: "diff-ratio-big", unit: "", emoji: "🔢",
              numbers: [[16, 3, 5], [27, 2, 5], [40, 3, 7], [15, 1, 4], [36, 5, 9], [10, 3, 4]] }
          ]
        },

        /* ----- Chủ đề 8–9: Thể tích; hình khối ----- */
        "volume-units": {
          label: "Thể tích; cm³, dm³, m³", icon: "🧊", source: "kntt", unit: "Bài 45–48",
          questionTypes: ["unit-convert", "quiz"],
          units: [["cm³", 1, "xăng-ti-mét khối"], ["dm³", 1000, "đề-xi-mét khối"], ["m³", 1000000, "mét khối"]],
          maxRatio: 1000, decimal: true,
          quiz: [
            { q: "1 dm³ bằng bao nhiêu lít?", answer: "1 lít", wrong: ["10 lít", "1000 lít"], say: "1 đề-xi-mét khối bằng bao nhiêu lít?", why: "1 dm³ là hình lập phương cạnh 1 dm, chứa vừa đúng 1 lít nước: 1 dm³ = 1 lít." },
            { q: "Hình lập phương cạnh 1 cm có thể tích là:", answer: "1 cm³", wrong: ["6 cm³", "1 cm²"], say: "Hình lập phương cạnh 1 xăng-ti-mét có thể tích là bao nhiêu?", sayAnswer: "1 xăng-ti-mét khối", why: "Thể tích = cạnh × cạnh × cạnh = 1 × 1 × 1 = 1 cm³. Thể tích đo bằng cm³ (khối), còn cm² là đơn vị diện tích; 6 cm² là diện tích toàn phần (6 mặt)." }
          ]
        },
        "box-cube": {
          label: "Diện tích xung quanh, toàn phần, thể tích hình hộp, hình lập phương", icon: "📦", source: "kntt", unit: "Bài 49–55",
          questionTypes: ["formula"],
          figures: [{ shape: "box", asks: ["lateral", "total", "volume"] }, { shape: "cube", asks: ["lateral", "total", "volume"] }]
        },

        /* ----- Chủ đề 10: Thời gian, vận tốc, chuyển động đều ----- */
        "time-units": {
          label: "Các đơn vị đo thời gian", icon: "⏱️", source: "kntt", unit: "Bài 56",
          questionTypes: ["unit-convert", "century"],
          unitGroups: [[["phút", 1, "phút"], ["giờ", 60, "giờ"]], [["giờ", 1, "giờ"], ["ngày", 24, "ngày"]],
                       [["tháng", 1, "tháng"], ["năm", 12, "năm"]]],
          maxRatio: 60, decimal: true
        },
        "time-calc": {
          label: "Cộng, trừ, nhân, chia số đo thời gian", icon: "⏰", source: "kntt", unit: "Bài 57–58",
          questionTypes: ["time-calc"],
          ops: ["+", "-", "x", ":"]
        },
        "speed": {
          label: "Vận tốc, quãng đường, thời gian", icon: "🚗", source: "kntt", unit: "Bài 59–62",
          questionTypes: ["word-problem"],
          problems: [
            { text: "Một ô tô đi quãng đường {a} km hết {b} giờ. Hỏi vận tốc của ô tô là bao nhiêu?", solve: "speed", unit: "km/giờ", emoji: "🚗",
              numbers: [[120, 3], [150, 3], [90, 2], [200, 4], [135, 3], [240, 5], [180, 4], [100, 2], [210, 5]] },
            { text: "Một người đi xe đạp với vận tốc {a} km/giờ trong {b} giờ. Hỏi người đó đi được bao nhiêu ki-lô-mét?", solve: "distance", unit: "km", emoji: "🚲",
              numbers: [[12, 3], [15, 2], [14, 4], [16, 3], [18, 2], [13, 5], [12, 4], [15, 3], [17, 2]] },
            { text: "Một xe máy đi quãng đường {a} km với vận tốc {b} km/giờ. Hỏi xe máy đi hết bao nhiêu giờ?", solve: "time", unit: "giờ", emoji: "🛵",
              numbers: [[90, 30], [120, 40], [105, 35], [160, 40], [84, 42], [150, 50], [135, 45], [180, 36], [100, 25]] }
          ]
        },

        /* ----- Chủ đề 11: Thống kê, xác suất ----- */
        "pie-chart": {
          label: "Biểu đồ hình quạt tròn", icon: "🥧", source: "kntt", unit: "Bài 63–67",
          questionTypes: ["picture-graph", "quiz"],
          display: "pie", step: 5, suffix: "%",
          countQuestion: "Bao nhiêu phần trăm học sinh thích {name}?",
          categories: [{ name: "bóng đá" }, { name: "cầu lông" }, { name: "bơi" }, { name: "cờ vua" }],
          tables: [[45, 25, 20, 10], [30, 40, 10, 20], [15, 35, 25, 25], [20, 15, 50, 15], [25, 10, 30, 35], [40, 20, 25, 15]],
          quiz: [
            { q: "Tung đồng xu 20 lần, có 12 lần mặt sấp. Tỉ số số lần mặt sấp và tổng số lần tung là:", answer: "12/20", wrong: ["8/20", "12/8"], emoji: "🪙",
              say: "Tung đồng xu 20 lần, có 12 lần mặt sấp. Tỉ số số lần mặt sấp và tổng số lần tung là bao nhiêu?", sayAnswer: "12 phần 20", why: "Tỉ số = số lần mặt sấp : tổng số lần tung = 12 : 20, viết là 12/20. (8/20 là tỉ số của mặt ngửa; 12/8 là so sấp với ngửa.)" },
            { q: "Gieo xúc xắc 30 lần, có 5 lần ra mặt 1 chấm. Tỉ số số lần ra mặt 1 chấm và tổng số lần gieo là:", answer: "5/30", wrong: ["1/30", "25/30"], emoji: "🎲",
              say: "Gieo xúc xắc 30 lần, có 5 lần ra mặt 1 chấm. Tỉ số số lần ra mặt 1 chấm và tổng số lần gieo là bao nhiêu?", sayAnswer: "5 phần 30", why: "Tỉ số = số lần ra mặt 1 chấm : tổng số lần gieo = 5 : 30, viết là 5/30. (25/30 là số lần KHÔNG ra mặt 1 chấm.)" }
          ]
        },

        /* ----- Chủ đề 6 + 12: Ôn tập ----- */
        "review": {
          label: "Ôn tập cuối năm", icon: "🏆", source: "kntt", unit: "Bài 68–75",
          questionTypes: ["decimal", "fraction", "formula", "time-calc"],
          asks: ["add", "mul", "compare"], dens: [2, 3, 4, 5, 6],
          figures: [{ shape: "triangle", asks: ["area"] }, { shape: "box", asks: ["volume"] }, { shape: "circle", asks: ["area"] }],
          ops: ["+", "-"]
        }
      }
    }
  };

  /* ---------- Thử thách cùng bố mẹ (màn Kết quả) ----------
     Thứ tự ưu tiên: `challenges` trong topic → `byTopic["<cấp>/<chủ đề>"]` →
     `byType[<kiểu hỏi đầu tiên của chủ đề>]` + `general`. */
  const ASK_PARENTS = "Bé tự nghĩ 1 câu giống bài vừa học rồi đố bố mẹ. Bố mẹ trả lời, bé chấm đúng sai và giải thích nhé!";
  /** @type {any} */ (window).MATH_CHALLENGES = {
    general: [
      "Kể cho bố mẹ nghe hôm nay bé học được điều gì mới nhé!",
      ASK_PARENTS
    ],
    /* Câu riêng cho từng chủ đề — khoá "<cấp>/<chủ đề>" (ưu tiên hơn byType) */
    byTopic: {
      // ----- Mẫu giáo -----
      "mau-giao/count-1-5": ["Đếm số ngón tay trên một bàn tay của bố (hoặc mẹ) rồi nói to cho cả nhà nghe.", "Lấy ra đúng 3 cái thìa (hoặc 3 món đồ chơi) đưa cho mẹ nhé!"],
      "mau-giao/count-6-10": ["Đếm xem nhà mình có mấy đôi dép ở cửa ra vào.", "Cùng bố mẹ đếm các bậc cầu thang (hoặc các bước chân từ cửa đến giường)."],
      "mau-giao/number-order": ["Bố mẹ xếp 5 món đồ chơi thành hàng, bé chỉ đâu là món thứ nhất, thứ hai, thứ ba.", "Đếm to từ 1 đến 10 cùng bố mẹ, rồi đếm ngược từ 10 về 1."],
      "mau-giao/more-less": ["Bố mẹ lấy 2 đĩa kẹo, bé đoán đĩa nào nhiều hơn rồi cùng đếm để kiểm tra.", "So xem trong nhà số ghế nhiều hơn hay số người nhiều hơn."],
      "mau-giao/join-split": ["Lấy 5 viên kẹo, chia cho bé và mẹ theo nhiều cách: 1 và 4, 2 và 3…", "Gộp đồ chơi của bé và của anh chị (hoặc bạn) lại rồi đếm tất cả."],
      "mau-giao/shapes": ["Tìm trong nhà 1 đồ vật hình tròn và 1 đồ vật hình vuông rồi chỉ cho bố mẹ xem.", "Cùng bố mẹ vẽ hình tròn, hình vuông, hình tam giác lên giấy."],
      "mau-giao/solids": ["Tìm trong nhà 1 quả bóng (khối cầu) và 1 cái hộp (khối hộp) đưa bố mẹ xem.", "Lăn thử quả bóng và cái hộp: cái nào lăn được, cái nào không?"],
      "mau-giao/positions": ["Bố mẹ giấu 1 món đồ chơi, bé tìm rồi nói nó ở trên, dưới, trong hay ngoài cái gì.", "Bé đặt gấu bông ở trước, sau, bên trái, bên phải cái ghế theo lời bố mẹ nói."],
      "mau-giao/patterns": ["Xếp đồ chơi theo quy luật (ví dụ: xe – gấu – xe – gấu…) rồi đố bố mẹ món tiếp theo.", "Vỗ tay theo nhịp \"1 cái – 2 cái – 1 cái – 2 cái\" cùng bố mẹ."],
      "mau-giao/sizes": ["Xếp giày của cả nhà từ to đến nhỏ.", "So chiều cao của bé với bố mẹ: ai cao nhất, ai thấp nhất?"],
      "mau-giao/day-time": ["Kể cho bố mẹ nghe buổi sáng, buổi trưa, buổi tối bé làm những gì.", "Nhìn ra cửa sổ rồi nói bây giờ là buổi nào trong ngày."],
      // ----- Lớp 1 -----
      "lop-1/numbers-0-5": ["Bố mẹ giơ ngón tay, bé nói nhanh có mấy ngón (từ 0 đến 5).", "Tìm trong nhà thứ gì có đúng 4 cái (ví dụ: 4 chân bàn) rồi chỉ cho bố mẹ."],
      "lop-1/numbers-6-10": ["Đếm số cái bát (hoặc cái cốc) trong tủ cùng bố mẹ.", "Xếp 10 món đồ chơi thành hàng rồi đếm từ 1 đến 10."],
      "lop-1/more-less-equal": ["Bày bát và thìa lên bàn: số bát và số thìa có bằng nhau không?", "Bé và mẹ mỗi người bốc 1 nắm hạt, đếm xem ai nhiều hơn."],
      "lop-1/compare-10": ["Bố mẹ nói 2 số, bé nói số nào lớn hơn.", "Tìm 2 số nhà (hoặc số trên lịch), bé so sánh số nào lớn hơn."],
      "lop-1/split-10": ["Lấy 10 que (hoặc bút), chia thành 2 nhóm theo nhiều cách, nói cho bố mẹ nghe: 10 gồm 3 và 7…", "Chơi \"đôi bạn số 10\": bố mẹ nói 4, bé nói ngay 6."],
      "lop-1/flat-shapes": ["Tìm trong nhà đồ vật hình chữ nhật, hình tròn, hình tam giác rồi chỉ cho bố mẹ.", "Dùng que tăm xếp thành hình tam giác và hình vuông."],
      "lop-1/add-10": ["Dùng kẹo làm phép cộng: có 3 cái, mẹ cho thêm 2 cái, tất cả mấy cái?", "Đố bố mẹ 1 phép cộng trong phạm vi 10, bé chấm đúng sai."],
      "lop-1/sub-10": ["Có 7 cái bánh, ăn 2 cái, còn mấy cái? Làm thật bằng đồ chơi cho bố mẹ xem.", "Đố bố mẹ 1 phép trừ trong phạm vi 10, bé chấm đúng sai."],
      "lop-1/add-sub-table-10": ["Đọc bảng cộng trong phạm vi 10 cho bố mẹ nghe.", "Bố mẹ hỏi nhanh: 5 + 3? 9 − 4? Bé trả lời nhanh nhất có thể."],
      "lop-1/cube-box": ["Tìm trong nhà 1 khối lập phương (như xúc xắc) và 1 khối hộp chữ nhật (như hộp sữa).", "Xếp các hộp trong nhà thành tháp, xem xếp được cao mấy tầng."],
      "lop-1/positions": ["Bố mẹ đặt đồ vật, bé nói nó ở bên trái hay bên phải, trên hay dưới.", "Bé hướng dẫn bố mẹ đi từ phòng khách đến bếp: rẽ trái, đi thẳng…"],
      "lop-1/two-digit": ["Tìm số có hai chữ số trên lịch, đồng hồ, bao bì… rồi đọc cho bố mẹ nghe.", "Dùng que tính bó thành chục để xếp số 25 cho bố mẹ xem."],
      "lop-1/compare-100": ["Bé và bố mẹ mỗi người nói tuổi của mình: ai nhiều tuổi hơn?", "Bố mẹ nói 2 số có hai chữ số, bé nói số nào lớn hơn và vì sao."],
      "lop-1/table-100": ["Đếm to từ 1 đến 100 cùng bố mẹ (đếm thêm 10 cho nhanh: 10, 20, 30…).", "Bố mẹ nói 1 số, bé nói số liền trước và số liền sau."],
      "lop-1/longer-shorter": ["So 2 cái bút trong hộp bút: cái nào dài hơn?", "So xem gang tay của bé hay của bố mẹ dài hơn."],
      "lop-1/centimetre": ["Dùng thước đo chiều dài cái bút chì và cục tẩy, nói cho bố mẹ nghe mấy xăng-ti-mét.", "Đo chiều dài ngón tay của bé và của bố mẹ."],
      "lop-1/add-100": ["Tính tổng tuổi của bé và mẹ (cộng không nhớ) rồi nhờ mẹ kiểm tra.", "Đố bố mẹ 1 phép cộng số có hai chữ số, bé chấm đúng sai."],
      "lop-1/sub-100": ["Mẹ hơn bé bao nhiêu tuổi? Cùng tính bằng phép trừ.", "Đố bố mẹ 1 phép trừ số có hai chữ số, bé chấm đúng sai."],
      "lop-1/clock": ["Xem đồng hồ nhà mình lúc bé đi ngủ và lúc bé thức dậy, nói cho bố mẹ nghe là mấy giờ.", "Bố mẹ nói 1 giờ đúng (ví dụ 3 giờ), bé chỉ vị trí kim giờ và kim phút."],
      "lop-1/weekdays": ["Hỏi bố mẹ hôm nay là thứ mấy, rồi nói ngày mai là thứ mấy.", "Kể cho bố mẹ nghe thứ mấy bé đi học, thứ mấy bé được nghỉ."],
      "lop-1/review": ["Kể cho bố mẹ nghe cả năm học bé thích bài Toán nào nhất.", "Đố bố mẹ 3 câu toán bé đã học trong năm, bé chấm đúng sai."],
      // ----- Lớp 2 -----
      "lop-2/numbers-100": ["Vẽ tia số từ 0 đến 20 lên giấy, rồi đánh dấu tuổi của từng người trong nhà.", "Bố mẹ nói 1 số, bé nói số đó gồm mấy chục và mấy đơn vị."],
      "lop-2/terms": ["Đố bố mẹ 1 phép cộng, rồi hỏi: đâu là số hạng, đâu là tổng?", "Đố bố mẹ 1 phép trừ, rồi hỏi: đâu là số bị trừ, số trừ, hiệu?"],
      "lop-2/more-less-by": ["Tính xem bố hơn mẹ bao nhiêu tuổi (hoặc mẹ hơn bé bao nhiêu tuổi).", "Đếm số sách của bé và của anh chị, ai nhiều hơn và nhiều hơn bao nhiêu quyển?"],
      "lop-2/add-20": ["Dùng 20 hạt đậu làm phép cộng qua 10 (ví dụ 8 + 5) cho bố mẹ xem: gộp cho đủ 10 trước.", "Đố bố mẹ 1 phép cộng qua 10, bé chấm đúng sai."],
      "lop-2/word-add-sub": ["Nghĩ 1 bài toán thêm – bớt về đồ chơi của bé rồi đố bố mẹ giải.", "Mẹ mua thêm hoa quả: trước có mấy quả, mua thêm mấy quả, có tất cả bao nhiêu? Cùng đếm thật."],
      "lop-2/sub-20": ["Có 13 cái kẹo, cho bạn 5 cái, còn mấy cái? Làm thật bằng đồ vật cho bố mẹ xem.", "Đố bố mẹ 1 phép trừ qua 10, bé chấm đúng sai."],
      "lop-2/word-more-less": ["Nghĩ 1 bài toán \"nhiều hơn, ít hơn\" về người trong nhà rồi đố bố mẹ.", "Bé có mấy cái bút? Mẹ có nhiều hơn bé 2 cái thì mẹ có mấy cái? Cùng đếm kiểm tra."],
      "lop-2/kilogram": ["Cùng bố mẹ đọc số ki-lô-gam ghi trên bao gạo, túi đường trong nhà.", "Cầm thử quả cam và quả bưởi, đoán quả nào nặng hơn rồi cân (nếu nhà có cân)."],
      "lop-2/litre": ["Đọc số lít ghi trên chai nước, chai dầu ăn trong nhà.", "Dùng cốc đong xem 1 chai nước rót được mấy cốc."],
      "lop-2/add-carry-100": ["Tính tổng tuổi của bố và mẹ, rồi nhờ bố mẹ kiểm tra.", "Đố bố mẹ 1 phép cộng có nhớ, bé chấm và giải thích cách nhớ."],
      "lop-2/sub-carry-100": ["Tính xem bé còn mấy năm nữa thì 18 tuổi.", "Đố bố mẹ 1 phép trừ có nhớ, bé chấm và giải thích cách mượn."],
      "lop-2/lines": ["Dùng thước vẽ 1 đường gấp khúc 3 đoạn rồi đo độ dài cả đường.", "Tìm trong nhà các đồ vật có dạng hình tứ giác."],
      "lop-2/hours-minutes": ["Xem đồng hồ lúc bé ăn tối: mấy giờ mấy phút?", "Cùng bố mẹ bấm giờ xem bé đánh răng hết mấy phút."],
      "lop-2/calendar": ["Tìm trên lịch ngày sinh nhật của từng người trong nhà.", "Xem lịch tháng này có bao nhiêu ngày, có mấy ngày Chủ nhật."],
      "lop-2/multiply": ["Bày bát đũa cho cả nhà: mỗi người 2 chiếc đũa, cả nhà cần mấy chiếc? Viết thành phép nhân.", "Đếm số chân của 3 cái ghế bằng phép nhân."],
      "lop-2/table-mul-2-5": ["Đọc thuộc bảng nhân 2 và bảng nhân 5 cho bố mẹ nghe.", "Đếm số ngón tay của cả nhà bằng cách đếm thêm 5: 5, 10, 15…"],
      "lop-2/divide": ["Chia đều 10 cái kẹo cho 2 người, mỗi người mấy cái? Viết thành phép chia.", "Chia đều đồ chơi vào các hộp, rồi nói phép chia tương ứng."],
      "lop-2/table-div-2-5": ["Đọc thuộc bảng chia 2 và bảng chia 5 cho bố mẹ nghe.", "Bố mẹ hỏi nhanh: 15 : 5? 18 : 2? Bé trả lời nhanh nhất có thể."],
      "lop-2/cylinder-sphere": ["Tìm trong nhà đồ vật dạng khối trụ (lon, cốc) và khối cầu (bóng, quả cam).", "Lăn thử khối trụ và khối cầu xem khác nhau thế nào."],
      "lop-2/hundreds": ["Tìm các số tròn trăm trên bao bì, tờ tiền… rồi đọc cho bố mẹ nghe.", "Đếm thêm 100 từ 100 đến 1000 cùng bố mẹ."],
      "lop-2/three-digit": ["Tìm số có ba chữ số quanh nhà (số trang sách, số nhà…) rồi nói số trăm, số chục, số đơn vị.", "Bố mẹ nói 2 số có ba chữ số, bé so sánh và giải thích."],
      "lop-2/length-units": ["Dùng thước dây (hoặc bước chân) đo chiều dài căn phòng của bé khoảng mấy mét.", "Hỏi bố mẹ từ nhà đến trường khoảng mấy ki-lô-mét."],
      "lop-2/money": ["Cùng bố mẹ xem các tờ tiền trong ví, đọc mệnh giá từng tờ.", "Chơi bán hàng: bé bán, bố mẹ mua, cùng tính tiền."],
      "lop-2/add-1000": ["Đố bố mẹ 1 phép cộng số có ba chữ số, bé đặt tính và chấm.", "Cộng số trang của 2 quyển sách bé đang đọc."],
      "lop-2/sub-1000": ["Quyển sách có bao nhiêu trang, bé đã đọc bao nhiêu trang, còn lại bao nhiêu trang?", "Đố bố mẹ 1 phép trừ số có ba chữ số, bé đặt tính và chấm."],
      "lop-2/picture-graph": ["Hỏi cả nhà thích quả gì nhất, rồi vẽ biểu đồ tranh.", "Đếm số đồ chơi mỗi loại của bé (xe, gấu, bóng…) rồi vẽ biểu đồ tranh."],
      "lop-2/chance": ["Bỏ 3 viên bi đỏ vào túi, đố bố mẹ: lấy ra 1 viên chắc chắn, có thể hay không thể là màu xanh?", "Nói 1 việc chắc chắn xảy ra, 1 việc có thể xảy ra và 1 việc không thể xảy ra ngày mai."],
      "lop-2/review": ["Kể cho bố mẹ nghe bé thích bài Toán nào nhất năm lớp 2.", "Đố bố mẹ 3 câu toán đã học trong năm, bé chấm đúng sai."],
      // ----- Lớp 3 -----
      "lop-3/review-1000": ["Đố bố mẹ 1 phép cộng và 1 phép trừ trong phạm vi 1000, bé chấm đúng sai.", "Đọc số trang của các quyển sách trong nhà, xếp từ ít đến nhiều."],
      "lop-3/find-terms": ["Bé nghĩ 1 số, cộng thêm 5 rồi nói kết quả. Bố mẹ đoán số bé nghĩ (rồi đổi vai).", "Đố bố mẹ: số nào cộng 25 thì được 60? Bé giải thích cách tìm."],
      "lop-3/table-3-4": ["Đọc thuộc bảng nhân, chia 3 và 4 cho bố mẹ nghe.", "Đếm số chân của các con vật bằng phép nhân với 4 (ví dụ 3 con mèo)."],
      "lop-3/geometry-review": ["Đo độ dài 3 cạnh của 1 tấm thiệp hình tam giác (hoặc vẽ 1 tam giác) rồi tính chu vi.", "Tìm trong nhà các đồ vật có dạng hình tứ giác."],
      "lop-3/table-6-7": ["Đọc thuộc bảng nhân, chia 6 và 7 cho bố mẹ nghe.", "1 tuần có 7 ngày: tính xem 4 tuần có bao nhiêu ngày."],
      "lop-3/table-8-9": ["Đọc thuộc bảng nhân, chia 8 và 9 cho bố mẹ nghe.", "Đố bố mẹ 3 phép tính trong bảng nhân 8, 9, bé chấm đúng sai."],
      "lop-3/find-factors": ["Bé nghĩ 1 số, nhân với 3 rồi nói kết quả. Bố mẹ đoán số bé nghĩ (rồi đổi vai).", "Có 24 cái kẹo chia đều vào các túi, mỗi túi 6 cái thì được mấy túi?"],
      "lop-3/one-part": ["Gấp đôi 1 tờ giấy, rồi gấp tư: chỉ cho bố mẹ đâu là một phần hai, một phần tư.", "Chia 1 quả cam (bố mẹ cắt) thành các phần bằng nhau, nói mỗi phần là một phần mấy."],
      "lop-3/midpoint-circle": ["Dùng thước tìm trung điểm của cạnh quyển vở rồi đánh dấu.", "Úp cái cốc lên giấy vẽ 1 hình tròn, chỉ cho bố mẹ tâm và bán kính (ước lượng)."],
      "lop-3/angles-shapes": ["Dùng góc của tờ giấy để kiểm tra các góc vuông trong nhà (góc bàn, góc cửa).", "Tìm trong nhà 2 đồ vật hình vuông và 2 đồ vật hình chữ nhật."],
      "lop-3/cube-box": ["Tìm 1 hộp giấy trong nhà, đếm số mặt, số cạnh, số đỉnh cho bố mẹ xem.", "Mở dẹt 1 hộp giấy cũ xem các mặt là hình gì."],
      "lop-3/mul-2digit": ["Mỗi tháng có khoảng 30 ngày: tính xem 3 tháng có khoảng bao nhiêu ngày.", "Đố bố mẹ 1 phép nhân số có hai chữ số với số có một chữ số, bé đặt tính và chấm."],
      "lop-3/times": ["Tuổi của bố (hoặc mẹ) gấp mấy lần tuổi của bé? Cùng tính.", "Bé có 4 cái bút, nếu gấp lên 3 lần thì có mấy cái?"],
      "lop-3/div-remainder": ["Chia 17 cái kẹo cho 3 người, mỗi người mấy cái, còn thừa mấy cái? Làm thật cho bố mẹ xem.", "Đố bố mẹ 1 phép chia có dư, bé chấm và nhắc: số dư phải bé hơn số chia."],
      "lop-3/div-2digit": ["Chia đều số trang sách cần đọc trong tuần cho 7 ngày, mỗi ngày đọc mấy trang?", "Đố bố mẹ 1 phép chia số có hai chữ số, bé đặt tính và chấm."],
      "lop-3/two-step": ["Nghĩ 1 bài toán hai bước về đi chợ cùng mẹ rồi đố bố mẹ giải.", "Cả nhà có mấy người, mỗi người ăn 2 quả chuối, nhà có 10 quả thì còn mấy quả?"],
      "lop-3/mm-g-ml": ["Đọc số gam, số mi-li-lít ghi trên hộp sữa, gói bánh trong nhà.", "Dùng thước đo độ dày quyển sách khoảng mấy mi-li-mét."],
      "lop-3/temperature": ["Cùng bố mẹ xem dự báo thời tiết hôm nay bao nhiêu độ C.", "Nếu nhà có nhiệt kế, đo nhiệt độ cơ thể của bé cùng bố mẹ."],
      "lop-3/mul-div-1000": ["Mỗi ngày đi bộ 125 bước ra sân, 4 ngày đi bao nhiêu bước? Cùng tính.", "Đố bố mẹ 1 phép nhân hoặc chia số có ba chữ số, bé đặt tính và chấm."],
      "lop-3/expression": ["Viết 1 biểu thức có cả cộng và nhân, đố bố mẹ tính (nhớ: nhân chia trước, cộng trừ sau).", "Tính tiền mua 3 cái bút và 1 quyển vở bằng 1 biểu thức."],
      "lop-3/numbers-10000": ["Tìm số có bốn chữ số quanh nhà (năm sinh, số trên hoá đơn…) rồi đọc cho bố mẹ nghe.", "Bố mẹ nói 2 số có bốn chữ số, bé so sánh và giải thích."],
      "lop-3/roman-round": ["Tìm số La Mã trên mặt đồng hồ hoặc trong sách rồi đọc cho bố mẹ nghe.", "Làm tròn giá tiền của 1 món đồ trong nhà đến hàng nghìn."],
      "lop-3/perimeter": ["Đo chiều dài và chiều rộng mặt bàn học rồi tính chu vi.", "Đi quanh 1 tấm thảm (hoặc cái giường), đo và tính chu vi."],
      "lop-3/area": ["Đếm số viên gạch vuông lát nền trong 1 góc phòng để ước lượng diện tích.", "Đo quyển vở rồi tính diện tích bìa vở bằng xăng-ti-mét vuông."],
      "lop-3/add-sub-10000": ["Cộng số tiền của 2 món đồ trên hoá đơn đi chợ cùng bố mẹ.", "Đố bố mẹ 1 phép cộng hoặc trừ trong phạm vi 10 000, bé đặt tính và chấm."],
      "lop-3/mul-div-10000": ["Mỗi gói bánh giá 2500 đồng, mua 3 gói hết bao nhiêu tiền?", "Đố bố mẹ 1 phép nhân hoặc chia số có bốn chữ số, bé đặt tính và chấm."],
      "lop-3/numbers-100000": ["Đọc các số có năm chữ số trên hoá đơn điện, nước cùng bố mẹ.", "Làm tròn số tiền trên hoá đơn đến hàng chục nghìn."],
      "lop-3/add-sub-100000": ["Cộng tiền điện và tiền nước tháng này trên hoá đơn cùng bố mẹ.", "Đố bố mẹ 1 phép cộng hoặc trừ trong phạm vi 100 000, bé đặt tính và chấm."],
      "lop-3/clock-calendar": ["Xem đồng hồ và nói giờ chính xác đến phút lúc bé đi ngủ.", "Tìm trên lịch xem tháng nào có 30 ngày, tháng nào có 31 ngày."],
      "lop-3/money": ["Chơi bán hàng: bé tính tiền và trả lại tiền thừa cho bố mẹ.", "Cùng bố mẹ xem các tờ tiền, xếp từ mệnh giá bé đến lớn."],
      "lop-3/mul-div-100000": ["Tính xem 1 năm nhà mình dùng hết bao nhiêu tiền nước nếu mỗi tháng như nhau.", "Đố bố mẹ 1 phép nhân hoặc chia số có năm chữ số, bé đặt tính và chấm."],
      "lop-3/data-table": ["Hỏi cả nhà mỗi người ngủ mấy tiếng, ghi thành bảng số liệu.", "Ghi lại số trang bé đọc mỗi ngày trong tuần thành bảng."],
      "lop-3/chance": ["Tung 1 đồng xu 10 lần cùng bố mẹ, ghi lại số lần sấp, số lần ngửa.", "Gieo xúc xắc: đố bố mẹ có thể ra mặt 7 chấm không?"],
      "lop-3/review": ["Kể cho bố mẹ nghe bé thích bài Toán nào nhất năm lớp 3.", "Đố bố mẹ 3 câu toán đã học trong năm, bé chấm và giải thích."],
      // ----- Lớp 4 -----
      "lop-4/review-100000": ["Đố bố mẹ 1 phép tính với số có năm chữ số, bé đặt tính và chấm.", "Đọc các số lớn trên hoá đơn trong nhà và so sánh."],
      "lop-4/even-odd": ["Tìm số nhà của mình và hàng xóm: số chẵn hay số lẻ?", "Đếm số người trong nhà, số ghế, số cửa: số nào chẵn, số nào lẻ?"],
      "lop-4/letter-expression": ["Viết biểu thức tính tiền mua a quyển vở, mỗi quyển 8000 đồng, rồi thay a = 3, a = 5.", "Đố bố mẹ tính giá trị của 1 biểu thức chứa chữ do bé nghĩ."],
      "lop-4/three-step": ["Nghĩ 1 bài toán ba bước về đi chợ cùng mẹ rồi đố bố mẹ giải.", "Cả nhà đi chơi: tính tiền vé, tiền ăn rồi tổng số tiền cần mang."],
      "lop-4/angles": ["Mở cửa ra các góc khác nhau, đố bố mẹ: góc nhọn, góc vuông hay góc tù?", "Tìm trong nhà 1 góc nhọn, 1 góc vuông và 1 góc tù."],
      "lop-4/big-numbers": ["Hỏi bố mẹ dân số Việt Nam khoảng bao nhiêu, rồi đọc số đó theo hàng và lớp.", "Đọc số tiền lớn trên hoá đơn hoặc giấy tờ, nói chữ số hàng triệu là mấy."],
      "lop-4/round-compare-big": ["Làm tròn giá tiền của chiếc xe đạp (hoặc tivi) đến hàng triệu.", "So sánh dân số của 2 tỉnh, thành phố cùng bố mẹ."],
      "lop-4/mass-units": ["Hỏi bố mẹ bé nặng bao nhiêu ki-lô-gam, rồi đổi ra yến.", "Đoán xem con voi, ô tô nặng khoảng mấy tấn, rồi cùng tìm hiểu."],
      "lop-4/area-units": ["Hỏi bố mẹ diện tích căn nhà (hoặc căn phòng) khoảng bao nhiêu mét vuông.", "Đo cạnh 1 viên gạch lát nền rồi tính diện tích bằng đề-xi-mét vuông."],
      "lop-4/time-units": ["Bấm giờ xem bé chạy từ phòng khách đến cửa mất mấy giây.", "Năm sinh của ông bà thuộc thế kỉ nào? Cùng tính."],
      "lop-4/add-sub-big": ["Cộng tiền điện các tháng trên hoá đơn cùng bố mẹ.", "Đố bố mẹ 1 phép cộng hoặc trừ số có nhiều chữ số, bé đặt tính và chấm."],
      "lop-4/add-properties": ["Cộng nhanh giá 4 món đồ bằng cách ghép các số tròn trăm, tròn nghìn với nhau.", "Đố bố mẹ tính nhanh 25 + 37 + 75 rồi giải thích cách ghép."],
      "lop-4/sum-difference": ["Tổng tuổi bố và mẹ là bao nhiêu, bố hơn mẹ mấy tuổi? Dùng cách tổng – hiệu tìm lại tuổi từng người.", "Nghĩ 1 bài toán tổng – hiệu về đồ chơi rồi đố bố mẹ giải."],
      "lop-4/perpendicular-parallel": ["Tìm trong nhà 2 đường vuông góc (cạnh bàn) và 2 đường song song (thanh cửa sổ).", "Vẽ 2 đường thẳng song song bằng thước và ê-ke cho bố mẹ xem."],
      "lop-4/parallelogram-rhombus": ["Tìm trong nhà (hoặc trên gạch hoa, hoạ tiết) hình bình hành, hình thoi.", "Dùng que tính xếp hình thoi và hình bình hành cho bố mẹ xem."],
      "lop-4/mul-div-1digit": ["Mỗi ngày bé ngủ 9 tiếng, 1 tuần bé ngủ bao nhiêu tiếng?", "Đố bố mẹ 1 phép nhân hoặc chia với số có một chữ số, bé đặt tính và chấm."],
      "lop-4/mul-div-10": ["Tính nhanh: 1 gói kẹo 1000 đồng, mua 10 gói, 100 gói hết bao nhiêu tiền?", "Đố bố mẹ nhân, chia nhẩm với 10, 100, 1000."],
      "lop-4/mul-2digit": ["Mỗi tháng nhà mình dùng hết bao nhiêu tiền nước? Nhân với 12 để biết cả năm.", "Đố bố mẹ 1 phép nhân với số có hai chữ số, bé đặt tính và chấm."],
      "lop-4/div-2digit": ["Chia đều số tiền tiết kiệm cho 12 tháng, mỗi tháng bao nhiêu?", "Đố bố mẹ 1 phép chia cho số có hai chữ số, bé đặt tính và chấm."],
      "lop-4/average-unit": ["Ghi số trang bé đọc 5 ngày liền, rồi tính trung bình mỗi ngày đọc mấy trang.", "Tính chiều cao trung bình của cả nhà cùng bố mẹ."],
      "lop-4/bar-chart": ["Hỏi cả nhà mỗi người thích môn thể thao nào, rồi vẽ biểu đồ cột.", "Ghi số giờ bé ngủ mỗi ngày trong tuần, vẽ biểu đồ cột."],
      "lop-4/fraction-concept": ["Bố mẹ cắt 1 cái bánh thành nhiều phần bằng nhau, bé nói phần bé ăn là phân số nào.", "Gấp tờ giấy thành 8 phần bằng nhau, tô 3 phần và đọc phân số."],
      "lop-4/fraction-simplify": ["Gấp giấy để thấy 2 phần 4 bằng 1 phần 2, rồi giải thích cho bố mẹ.", "Đố bố mẹ rút gọn 1 phân số do bé nghĩ."],
      "lop-4/fraction-add-sub": ["Bé ăn 1 phần 4 cái bánh, mẹ ăn 2 phần 4, cả hai ăn mấy phần cái bánh?", "Đố bố mẹ 1 phép cộng phân số, bé chấm đúng sai."],
      "lop-4/fraction-mul-div": ["Nhà có 12 quả trứng, đã dùng 1 phần 3. Đã dùng mấy quả?", "Đố bố mẹ tìm phân số của một số, ví dụ 3 phần 4 của 20."],
      "lop-4/review": ["Kể cho bố mẹ nghe bé thích bài Toán nào nhất năm lớp 4.", "Đố bố mẹ 3 câu toán đã học trong năm, bé chấm và giải thích."],
      // ----- Lớp 5 -----
      "lop-5/review-natural": ["Đố bố mẹ 1 phép tính với số tự nhiên lớn, bé đặt tính và chấm.", "Đọc các số lớn trên báo hoặc tin tức cùng bố mẹ."],
      "lop-5/fraction-review": ["Bé ăn 1 phần 2 cái bánh, em ăn 1 phần 3. Cả hai ăn bao nhiêu phần cái bánh?", "Đố bố mẹ cộng 2 phân số khác mẫu, bé chấm và giải thích quy đồng."],
      "lop-5/decimal-fraction-mixed": ["Đo chiều cao của bé rồi viết thành hỗn số mét (ví dụ 1 và 35 phần 100 mét).", "Đố bố mẹ đổi 1 phân số thành phân số thập phân."],
      "lop-5/geometry-measure": ["Đo căn phòng của bé rồi tính chu vi và diện tích.", "Đổi các số đo trong nhà (chiều dài bàn, giường) sang mét và xăng-ti-mét."],
      "lop-5/decimal-concept": ["Tìm các số thập phân trên bao bì, hoá đơn, cân sức khoẻ rồi đọc cho bố mẹ nghe.", "Bé và bố mẹ cân, so sánh cân nặng viết bằng số thập phân."],
      "lop-5/decimal-units": ["Đo chiều cao của bé rồi viết bằng mét dưới dạng số thập phân.", "Đọc cân nặng trên bao bì (gam) rồi đổi ra ki-lô-gam."],
      "lop-5/decimal-round": ["Làm tròn cân nặng của bé đến hàng đơn vị.", "Làm tròn giá xăng (hoặc giá 1 món đồ) đến hàng nghìn đồng."],
      "lop-5/decimal-add-sub": ["Cộng cân nặng của bé và của bố (viết số thập phân) cùng bố mẹ.", "Đố bố mẹ 1 phép cộng hoặc trừ số thập phân, bé chấm và nhắc thẳng hàng dấu phẩy."],
      "lop-5/decimal-mul": ["Mỗi ki-lô-gam táo giá bao nhiêu, mua 1,5 kg hết bao nhiêu tiền? Cùng tính.", "Đố bố mẹ 1 phép nhân số thập phân, bé chấm đúng sai."],
      "lop-5/decimal-div": ["Chia đều 1 chai nước 1,5 lít ra 6 cốc, mỗi cốc bao nhiêu lít?", "Đố bố mẹ 1 phép chia số thập phân, bé chấm đúng sai."],
      "lop-5/decimal-scale": ["Đố bố mẹ nhân nhẩm 2,35 × 10, × 100, × 1000.", "Đổi chiều dài cái bàn từ mét sang xăng-ti-mét bằng cách dời dấu phẩy."],
      "lop-5/area-units": ["Cùng bố mẹ tìm diện tích tỉnh, thành phố mình ở (km²).", "Hỏi bố mẹ 1 sân bóng đá rộng khoảng bao nhiêu mét vuông, đổi ra héc-ta."],
      "lop-5/triangle-trapezoid": ["Vẽ 1 hình tam giác lên giấy, đo đáy và chiều cao rồi tính diện tích.", "Tìm trong nhà đồ vật có dạng hình thang (túi xách, chậu cây…)."],
      "lop-5/circle": ["Đo đường kính đáy cái nồi (hoặc cái đĩa) rồi tính chu vi.", "Lấy dây quấn quanh miệng cốc, đo dây rồi so với đường kính × 3,14."],
      "lop-5/ratio-percent": ["Đọc nhãn giảm giá (ví dụ giảm 20%) khi đi siêu thị và tính giá mới cùng bố mẹ.", "Lớp bé có bao nhiêu bạn nữ trên tổng số bạn? Viết thành tỉ số phần trăm."],
      "lop-5/map-scale": ["Xem bản đồ cùng bố mẹ, đọc tỉ lệ và tính khoảng cách thật giữa 2 nơi.", "Vẽ sơ đồ phòng của bé theo tỉ lệ (ví dụ 1 cm ứng với 1 m)."],
      "lop-5/sum-diff-ratio": ["Tuổi mẹ gấp mấy lần tuổi bé? Nghĩ 1 bài toán tổng – tỉ từ đó rồi đố bố mẹ.", "Chia kẹo cho 2 người theo tỉ số 2 : 3, mỗi người được mấy cái?"],
      "lop-5/volume-units": ["Đo 1 hộp giấy rồi tính thể tích bằng xăng-ti-mét khối.", "Đọc dung tích tủ lạnh (lít) rồi đổi ra đề-xi-mét khối."],
      "lop-5/box-cube": ["Đo 1 hộp quà rồi tính diện tích giấy cần để gói kín hộp.", "Tính thể tích bể cá (hoặc thùng nước) trong nhà cùng bố mẹ."],
      "lop-5/time-units": ["Tính xem bé đã sống được khoảng bao nhiêu tháng, bao nhiêu ngày.", "Năm sinh của ông bà thuộc thế kỉ nào? Cùng tính."],
      "lop-5/time-calc": ["Ghi giờ bé bắt đầu và kết thúc làm bài tập, tính xem hết bao lâu.", "Mỗi ngày bé đọc sách 25 phút, 1 tuần bé đọc bao nhiêu giờ, bao nhiêu phút?"],
      "lop-5/speed": ["Hỏi bố mẹ đi xe từ nhà đến trường mất bao lâu, đường dài bao nhiêu, rồi tính vận tốc.", "Bấm giờ bé đi bộ 100 mét, tính vận tốc đi bộ của bé."],
      "lop-5/pie-chart": ["Chia 1 ngày (24 giờ) của bé: ngủ, học, chơi… rồi vẽ biểu đồ hình quạt.", "Hỏi cả nhà thích màu gì, rồi vẽ biểu đồ hình quạt tròn."],
      "lop-5/review": ["Kể cho bố mẹ nghe bé thích bài Toán nào nhất ở tiểu học.", "Đố bố mẹ 3 câu toán đã học trong năm, bé chấm và giải thích."]
    },
    byType: {
      "count": ["Đếm xem nhà mình có mấy cái ghế (hoặc mấy cái bát), rồi nói cho bố mẹ nghe."],
      "count-pick": ["Lấy ra đúng 5 món đồ chơi, rồi nhờ bố mẹ đếm lại xem bé lấy đúng chưa."],
      "more-less": ["Chia kẹo (hoặc hạt) thành 2 nhóm, đố bố mẹ nhóm nào nhiều hơn rồi cùng đếm để kiểm tra."],
      "compare": ["Bé và bố mẹ mỗi người bốc vài hạt đậu, đếm xem ai nhiều hơn, ai ít hơn."],
      "number-order": ["Bố mẹ nói 3 số bất kì, bé xếp chúng từ bé đến lớn rồi đọc to nhé!"],
      "neighbor": ["Bố mẹ nói 1 số, bé nói ngay số liền trước và số liền sau nhé!"],
      "split": ["Lấy 10 món đồ chơi, chia thành 2 nhóm theo nhiều cách khác nhau, rồi nói cho bố mẹ nghe."],
      "add": [ASK_PARENTS, "Lấy kẹo (hoặc hạt) ra làm phép cộng cho bố mẹ xem: thêm vào rồi đếm tất cả."],
      "sub": [ASK_PARENTS, "Lấy kẹo (hoặc hạt) ra làm phép trừ cho bố mẹ xem: bớt đi rồi đếm phần còn lại."],
      "mul": [ASK_PARENTS, "Đọc thuộc lòng bảng nhân vừa học cho bố mẹ nghe nhé!"],
      "div": [ASK_PARENTS, "Chia đều kẹo cho cả nhà, xem mỗi người được mấy cái."],
      "word-problem": ["Cùng bố mẹ nghĩ 1 bài toán có lời văn về đồ vật trong nhà (ví dụ: nhà có 4 quả cam, ăn 1 quả…) rồi giải nhé."],
      "shape": ["Tìm trong nhà 3 đồ vật có dạng hình tròn, hình vuông hoặc hình chữ nhật rồi chỉ cho bố mẹ xem."],
      "solid": ["Tìm trong nhà 1 đồ vật dạng khối cầu và 1 đồ vật dạng khối hộp rồi đưa bố mẹ xem."],
      "position": ["Chơi cùng bố mẹ: bố mẹ đặt 1 món đồ chơi, bé nói nó ở trên, dưới, trước hay sau cái gì."],
      "pattern": ["Xếp đồ chơi (hoặc bút màu) theo 1 quy luật, đố bố mẹ đoán món tiếp theo."],
      "size": ["Tìm 3 món đồ trong nhà rồi xếp từ nhỏ đến to (hoặc từ ngắn đến dài) cho bố mẹ xem."],
      "measure-cm": ["Dùng thước kẻ đo chiều dài quyển vở và cái bút của bé, rồi nói cho bố mẹ nghe."],
      "polyline-length": ["Dùng thước kẻ đo chiều dài quyển vở và cái bút của bé, rồi nói cho bố mẹ nghe."],
      "clock": ["Xem đồng hồ ở nhà bây giờ là mấy giờ, rồi nói cho bố mẹ nghe."],
      "time-calc": ["Hỏi bố mẹ mấy giờ đi làm, mấy giờ về, rồi tính xem bố mẹ đi làm bao lâu."],
      "weekday": ["Hỏi bố mẹ hôm nay là thứ mấy, rồi nói ngày mai và hôm qua là thứ mấy."],
      "month-calendar": ["Tìm ngày sinh nhật của bé trên lịch nhà mình, xem ngày đó là thứ mấy."],
      "day-time": ["Kể cho bố mẹ nghe buổi sáng, buổi trưa, buổi tối bé thường làm gì."],
      "weigh": ["Cầm thử 2 món đồ trong nhà, đoán món nào nặng hơn, rồi nhờ bố mẹ kiểm tra cùng."],
      "liters": ["Cùng bố mẹ xem chai nước, can nước trong nhà ghi bao nhiêu lít."],
      "money": ["Cùng bố mẹ xem tờ tiền thật, đọc số tiền ghi trên đó."],
      "picture-graph": ["Hỏi cả nhà thích quả gì, rồi vẽ thành biểu đồ tranh."],
      "chance": ["Bỏ vài viên bi (hoặc kẹo) vào túi, đố bố mẹ: lấy ra 1 viên có chắc chắn được màu đỏ không?"],
      "fraction": ["Cùng bố mẹ chia 1 cái bánh (hoặc tờ giấy) thành các phần bằng nhau, rồi nói mỗi phần là mấy phần mấy."],
      "decimal": ["Tìm trên bao bì đồ ăn trong nhà các số đo có dấu phẩy rồi đọc cho bố mẹ nghe."],
      "unit-convert": ["Tìm trên bao bì đồ ăn trong nhà các số đo (kg, g, l, ml) rồi đọc cho bố mẹ nghe."],
      "thermometer": ["Cùng bố mẹ xem dự báo thời tiết hôm nay bao nhiêu độ C."],
      "angle": ["Tìm trong nhà các góc vuông (góc bàn, góc cửa…) rồi chỉ cho bố mẹ xem."],
      "lines-relation": ["Tìm trong nhà 2 đường song song và 2 đường vuông góc rồi chỉ cho bố mẹ xem."],
      "formula": ["Đo chiều dài và chiều rộng mặt bàn học, rồi cùng bố mẹ tính chu vi."],
      "circle-part": ["Tìm trong nhà 1 đồ vật hình tròn, chỉ cho bố mẹ đâu là tâm, đâu là đường kính."],
      "roman": ["Tìm số La Mã quanh mình (mặt đồng hồ, sách…) rồi đọc cho bố mẹ nghe."],
      "century": ["Hỏi bố mẹ năm sinh của ông bà, rồi nói năm đó thuộc thế kỉ nào."]
    }
  };
})();
