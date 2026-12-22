/* =========================================================================
   NỘI DUNG môn Tiếng Việt (window.VIET_DATA). Engine: js/vi.js.
   -------------------------------------------------------------------------
   Lộ trình:
     - Mẫu giáo (🧸 "Làm quen chữ cái"): 29 chữ cái chia 12 nhóm như chương
       trình mầm non (o ô ơ · a ă â · e ê · u ư · i t c · b d đ · l m n ·
       h k · p q · g y · s x · v r). Theo hiểu biết chung, chưa đối chiếu
       văn bản của Bộ.
     - Lớp 1 (📗 Tiếng Việt 1 – Kết nối tri thức, Tập 1 = học âm, vần):
       các bài âm/vần gộp 3–4 bài/chủ đề (bỏ bài kể chuyện 5, 10, 15…).
       Tập 2 là bài đọc hiểu (có bản quyền) → không đưa vào. Mục lục lấy từ
       vietjack (VBT Tiếng Việt 1) + loigiaihay, đọc qua bản tóm tắt tự động
       → nên đối chiếu sách thật.
     - Lớp 2 (📗 Tiếng Việt 2 – KNTT, Tập 1: 32 bài, Tập 2: 30 bài): gộp 4 bài
       /chủ đề. Bài lẻ chỉ có bài đọc + chữ hoa; chính tả + luyện từ và câu
       nằm ở bài chẵn. Câu, cụm từ TỰ SOẠN (không chép bài đọc có bản quyền),
       bám điểm chính tả / từ loại / kiểu câu / dấu câu của từng bài (vietjack,
       đọc qua bản tóm tắt tự động → nên đối chiếu sách thật). Cách ghi
       spelling / words / sentences / punctuation / marks / alphabet: xem
       khối "LỚP 2" trong js/vi.js.
     - Lớp 3 (📗 Tiếng Việt 3 – KNTT, Tập 1: 32 bài, Tập 2: 30 bài): cùng cách
       làm Lớp 2, thêm purposes (câu kể/hỏi/cảm/khiến), comparisons (so sánh),
       synonyms/antonyms, questionParts (Ở đâu? Khi nào? Bằng gì? Để làm gì?
       Vì sao?) — xem khối "LỚP 3" trong js/vi.js.
     - Lớp 4 (📗 Tiếng Việt 4 – KNTT): chỉ phần Luyện từ và câu (nằm ở bài lẻ;
       sách không còn mục chính tả). Mục lục đọc nguyên văn từ vietjack. 17
       chủ đề, câu tự soạn. Cách ghi: khối "LỚP 4" trong js/vi.js.
   -------------------------------------------------------------------------
   Mỗi chủ đề:
     label, icon (emoji), source ("mn" | "kntt"), unit (nhãn trên thẻ),
     questionTypes (kiểu hỏi — xem đầu js/vi.js),
     Mẫu giáo: letters = [chữ cái của chủ đề]
     Lớp 1   : sounds  = [âm đầu / vần của chủ đề] (bắt đầu bằng nguyên âm = vần)
               tones   = dấu thanh đã học (không ghi = đủ 6 thanh)
               spellingRules: true → bài chính tả (cho phép c/k, g/gh, ng/ngh
               làm lựa chọn sai cho nhau)
     items = [{ word, emoji?, image?, letter?, sound? }]
       - word  : từ viết thường, dấu thanh kiểu mới (hoà, khoẻ, thuỷ)
       - emoji : hình (bỏ trống = từ không vẽ được → chỉ dùng câu nghe/điền)
       - image : ảnh riêng trong assets/images/ (vd "clipart/crow.svg")
       - letter: (Mẫu giáo) chữ trọng tâm khi từ có nhiều chữ của chủ đề
       - sound : (Lớp 1) âm/vần trọng tâm, ghi khi engine đoán sai
   Quy tắc hình: trong 1 cấp, 1 hình chỉ dùng cho 1 từ; không dùng hình gây
   nhầm (vd 🐓 gà trống ≠ 🐔 gà).
   ========================================================================= */
(function () {
  "use strict";

  const MG_TYPES = ["listen-letter", "letter-picture", "find-letter"];
  const L1_TYPES = ["pick-word", "listen-pick-image", "missing-sound", "listen-pick-word"];

  /** @type {any} */ (window).VIET_DATA = {
    "mau-giao": {
      label: "Mẫu giáo",
      color: "#ffa8a8",
      topics: {
        "o-o-o": {
          label: "Chữ o, ô, ơ", icon: "⭕", source: "mn", unit: "Nhóm 1",
          questionTypes: MG_TYPES, letters: ["o", "ô", "ơ"],
          items: [
            { word: "bò", emoji: "🐄" }, { word: "chó", emoji: "🐶" }, { word: "voi", emoji: "🐘" },
            { word: "ong", emoji: "🐝" }, { word: "ô", emoji: "☂️" }, { word: "ô tô", emoji: "🚗" },
            { word: "tôm", emoji: "🦐" }, { word: "ốc", emoji: "🐌" }, { word: "ớt", emoji: "🌶️" },
            { word: "nơ", emoji: "🎀" }, { word: "bơ", emoji: "🥑" }, { word: "dơi", emoji: "🦇" }
          ]
        },
        "a-a-a": {
          label: "Chữ a, ă, â", icon: "🐔", source: "mn", unit: "Nhóm 2",
          questionTypes: MG_TYPES, letters: ["a", "ă", "â"],
          items: [
            { word: "gà", emoji: "🐔" }, { word: "cá", emoji: "🐟" }, { word: "lá", emoji: "🍃" },
            { word: "khăn", emoji: "🧣" }, { word: "trăng", emoji: "🌙" }, { word: "răng", emoji: "🦷" },
            { word: "tắm", emoji: "🛁" }, { word: "cân", emoji: "⚖️" }, { word: "ấm", emoji: "🫖" },
            { word: "gấu", emoji: "🐻" }, { word: "mây", emoji: "☁️" }
          ]
        },
        "e-e": {
          label: "Chữ e, ê", icon: "🐐", source: "mn", unit: "Nhóm 3",
          questionTypes: MG_TYPES, letters: ["e", "ê"],
          items: [
            { word: "mèo", emoji: "🐱" }, { word: "kem", emoji: "🍦" }, { word: "kéo", emoji: "✂️" },
            { word: "bé", emoji: "👶" }, { word: "dê", emoji: "🐐" }, { word: "ghế", emoji: "🪑" },
            { word: "nến", emoji: "🕯️" }, { word: "lê", emoji: "🍐" }
          ]
        },
        "u-u": {
          label: "Chữ u, ư", icon: "🐢", source: "mn", unit: "Nhóm 4",
          questionTypes: MG_TYPES, letters: ["u", "ư"],
          items: [
            { word: "rùa", emoji: "🐢" }, { word: "mũ", emoji: "🧢" }, { word: "cua", emoji: "🦀" },
            { word: "bút", emoji: "🖊️" }, { word: "dưa hấu", emoji: "🍉", letter: "ư" },
            { word: "ngựa", emoji: "🐴" }, { word: "sư tử", emoji: "🦁" }, { word: "cửa", emoji: "🚪" },
            { word: "trứng", emoji: "🥚" }, { word: "mưa", emoji: "🌧️" }
          ]
        },
        "i-t-c": {
          label: "Chữ i, t, c", icon: "🐦", source: "mn", unit: "Nhóm 5",
          questionTypes: MG_TYPES, letters: ["i", "t", "c"],
          items: [
            { word: "chim", emoji: "🐦", letter: "i" }, { word: "mì", emoji: "🍜" }, { word: "kính", emoji: "👓" },
            { word: "táo", emoji: "🍎" }, { word: "tay", emoji: "✋" }, { word: "tivi", emoji: "📺", letter: "t" },
            { word: "cáo", emoji: "🦊" }, { word: "cú", emoji: "🦉" }, { word: "cà rốt", emoji: "🥕", letter: "c" }
          ]
        },
        "b-d-d": {
          label: "Chữ b, d, đ", icon: "🦋", source: "mn", unit: "Nhóm 6",
          questionTypes: MG_TYPES, letters: ["b", "d", "đ"],
          items: [
            { word: "bướm", emoji: "🦋" }, { word: "bánh mì", emoji: "🍞" }, { word: "bóng", emoji: "⚽" },
            { word: "dê", emoji: "🐐" }, { word: "dừa", emoji: "🥥" }, { word: "dâu", emoji: "🍓" },
            { word: "đồng hồ", emoji: "⏰" }, { word: "đu quay", emoji: "🎡" }, { word: "đàn", emoji: "🎸" }
          ]
        },
        "l-m-n": {
          label: "Chữ l, m, n", icon: "🐷", source: "mn", unit: "Nhóm 7",
          questionTypes: MG_TYPES, letters: ["l", "m", "n"],
          items: [
            { word: "lợn", emoji: "🐷", letter: "l" }, { word: "lửa", emoji: "🔥" }, { word: "lạc", emoji: "🥜" },
            { word: "máy bay", emoji: "✈️" }, { word: "mặt trời", emoji: "☀️" }, { word: "mèo", emoji: "🐱" },
            { word: "nho", emoji: "🍇" }, { word: "nấm", emoji: "🍄" }, { word: "nai", emoji: "🦌" }
          ]
        },
        "h-k": {
          label: "Chữ h, k", icon: "🐯", source: "mn", unit: "Nhóm 8",
          questionTypes: MG_TYPES, letters: ["h", "k"],
          items: [
            { word: "hoa", emoji: "🌸" }, { word: "hổ", emoji: "🐯" }, { word: "hành", emoji: "🧅" },
            { word: "kem", emoji: "🍦" }, { word: "kéo", emoji: "✂️" }, { word: "kiến", emoji: "🐜" },
            { word: "kẹo", emoji: "🍬" }
          ]
        },
        "p-q": {
          label: "Chữ p, q", icon: "🎁", source: "mn", unit: "Nhóm 9",
          questionTypes: MG_TYPES, letters: ["p", "q"],
          items: [
            { word: "đèn pin", emoji: "🔦" }, { word: "xe đạp", emoji: "🚲" }, { word: "dép", emoji: "🩴" },
            { word: "pin", emoji: "🔋" }, { word: "quà", emoji: "🎁" }, { word: "quần", emoji: "👖" },
            { word: "quạt", emoji: "🪭" }, { word: "quạ", emoji: "🐦‍⬛", image: "clipart/crow.svg" }
          ]
        },
        "g-y": {
          label: "Chữ g, y", icon: "🪞", source: "mn", unit: "Nhóm 10",
          questionTypes: MG_TYPES, letters: ["g", "y"],
          items: [
            { word: "gà", emoji: "🐔" }, { word: "gấu", emoji: "🐻" }, { word: "gương", emoji: "🪞" },
            { word: "giày", emoji: "👟", letter: "g" }, { word: "máy bay", emoji: "✈️", letter: "y" },
            { word: "váy", emoji: "👗" }, { word: "cây", emoji: "🌳" },
            { word: "y tá", emoji: "🧑‍⚕️", image: "clipart/nurse.svg" }
          ]
        },
        "s-x": {
          label: "Chữ s, x", icon: "⭐", source: "mn", unit: "Nhóm 11",
          questionTypes: MG_TYPES, letters: ["s", "x"],
          items: [
            { word: "sao", emoji: "⭐" }, { word: "sữa", emoji: "🥛" }, { word: "sóc", emoji: "🐿️" },
            { word: "sách", emoji: "📕" }, { word: "xoài", emoji: "🥭" }, { word: "xà phòng", emoji: "🧼" },
            { word: "xe buýt", emoji: "🚌" }, { word: "xương", emoji: "🦴" }
          ]
        },
        "v-r": {
          label: "Chữ v, r", icon: "🦆", source: "mn", unit: "Nhóm 12",
          questionTypes: MG_TYPES, letters: ["v", "r"],
          items: [
            { word: "voi", emoji: "🐘" }, { word: "vịt", emoji: "🦆" }, { word: "váy", emoji: "👗" },
            { word: "vở", emoji: "📓" }, { word: "rùa", emoji: "🐢" }, { word: "rắn", emoji: "🐍" },
            { word: "rổ", emoji: "🧺" }, { word: "rồng", emoji: "🐉" }, { word: "răng", emoji: "🦷" }
          ]
        }
      }
    },

    "lop-1": {
      label: "Lớp 1",
      color: "#ffd43b",
      topics: {
        "bai-1-4": {
          label: "a, b, c, e, ê · dấu huyền, sắc", icon: "👵", source: "kntt", unit: "Bài 1–4",
          questionTypes: L1_TYPES, sounds: ["a", "b", "c", "e", "ê"], tones: ["ngang", "huyền", "sắc"],
          items: [
            { word: "bà", emoji: "👵" }, { word: "bé", emoji: "👶" }, { word: "cá", emoji: "🐟" },
            { word: "cà", emoji: "🍆" }, { word: "ba" }, { word: "bê" }, { word: "bế" }, { word: "bè" },
            { word: "ca" }, { word: "be bé" }
          ]
        },
        "bai-6-9": {
          label: "o, ô, d, đ, ơ · dấu hỏi, nặng, ngã", icon: "🐄", source: "kntt", unit: "Bài 6–9",
          questionTypes: L1_TYPES, sounds: ["o", "ô", "d", "đ", "ơ"],
          items: [
            { word: "bò", emoji: "🐄" }, { word: "cỏ", emoji: "🌿" }, { word: "dê", emoji: "🐐" },
            { word: "đá", emoji: "🪨" }, { word: "bơ", emoji: "🥑" }, { word: "bố", emoji: "👨" },
            { word: "ô", emoji: "☂️" }, { word: "cô", emoji: "🧑‍🏫" }, { word: "đỗ", emoji: "🫘" },
            { word: "cổ" }, { word: "bờ" }, { word: "dỗ" }, { word: "đò" }, { word: "cờ" }, { word: "cọ" }, { word: "đố" }
          ]
        },
        "bai-11-14": {
          label: "i, k, h, l, u, ư, ch, kh", icon: "🐵", source: "kntt", unit: "Bài 11–14",
          questionTypes: L1_TYPES, sounds: ["i", "k", "h", "l", "u", "ư", "ch", "kh"],
          items: [
            { word: "khỉ", emoji: "🐵" }, { word: "chó", emoji: "🐶" }, { word: "lá", emoji: "🍃" },
            { word: "lê", emoji: "🍐" }, { word: "hổ", emoji: "🐯" }, { word: "cú", emoji: "🦉" },
            { word: "kì đà", emoji: "🦎" }, { word: "bút chì", emoji: "✏️" },
            { word: "hồ", emoji: "🏞️", image: "clipart/lake.png" },
            { word: "chú" }, { word: "khế" }, { word: "kẻ" }, { word: "chữ" }, { word: "củ" }, { word: "lọ" },
            { word: "kho" }, { word: "lũ" }
          ]
        },
        "bai-16-19": {
          label: "m, n, g, gi, gh, nh, ng, ngh", icon: "🏠", source: "kntt", unit: "Bài 16–19",
          questionTypes: L1_TYPES, sounds: ["m", "n", "g", "gi", "gh", "nh", "ng", "ngh"],
          items: [
            { word: "mẹ", emoji: "👩" }, { word: "mũ", emoji: "🧢" }, { word: "nơ", emoji: "🎀" },
            { word: "gà", emoji: "🐔" }, { word: "ghế", emoji: "🪑" }, { word: "giỏ", emoji: "🧺" },
            { word: "nho", emoji: "🍇" }, { word: "nhà", emoji: "🏠" }, { word: "ngô", emoji: "🌽" },
            { word: "gió", emoji: "🌬️" }, { word: "ngủ", emoji: "😴" },
            { word: "ngõ" }, { word: "nghé" }, { word: "nghỉ" }, { word: "gỗ" }, { word: "nhổ" }, { word: "giá" }
          ]
        },
        "bai-21-24": {
          label: "r, s, t, tr, th, ia, ua, ưa", icon: "🐢", source: "kntt", unit: "Bài 21–24",
          questionTypes: L1_TYPES, sounds: ["r", "s", "t", "tr", "th", "ia", "ua", "ưa"],
          items: [
            { word: "rùa", emoji: "🐢" }, { word: "thỏ", emoji: "🐰" }, { word: "trà", emoji: "🍵" },
            { word: "cua", emoji: "🦀" }, { word: "dưa hấu", emoji: "🍉" }, { word: "mưa", emoji: "🌧️" },
            { word: "ngựa", emoji: "🐴" }, { word: "cửa", emoji: "🚪" }, { word: "lửa", emoji: "🔥" },
            { word: "thìa", emoji: "🥄" }, { word: "sữa", emoji: "🥛" }, { word: "sổ", emoji: "📒" },
            { word: "sư tử", emoji: "🦁" },
            { word: "rễ" }, { word: "tủ" }, { word: "tía tô" }, { word: "rổ rá" }
          ]
        },
        "bai-26-28": {
          label: "ph, qu, v, x, y", icon: "⛴️", source: "kntt", unit: "Bài 26–28",
          questionTypes: L1_TYPES, sounds: ["ph", "qu", "v", "x", "y"],
          items: [
            { word: "phở", emoji: "🍜" }, { word: "phà", emoji: "⛴️" }, { word: "quà", emoji: "🎁" },
            { word: "quạ", emoji: "🐦‍⬛", image: "clipart/crow.svg" }, { word: "vở", emoji: "📓" },
            { word: "vẽ", emoji: "🎨" }, { word: "voi", emoji: "🐘" },
            { word: "y tá", emoji: "🧑‍⚕️", image: "clipart/nurse.svg" },
            { word: "quê" }, { word: "phố" }, { word: "ví" }, { word: "xa" }, { word: "xẻ" }, { word: "quế" },
            { word: "xe" }, { word: "vó" }
          ]
        },
        "chinh-ta-1": {
          label: "Chính tả c/k, g/gh, ng/ngh", icon: "✏️", source: "kntt", unit: "Bài 29",
          questionTypes: L1_TYPES, sounds: ["c", "k", "g", "gh", "ng", "ngh"], spellingRules: true,
          items: [
            { word: "cá", emoji: "🐟" }, { word: "kem", emoji: "🍦" }, { word: "kính", emoji: "👓" },
            { word: "kiến", emoji: "🐜" }, { word: "kéo", emoji: "✂️" }, { word: "gà", emoji: "🐔" },
            { word: "ghế", emoji: "🪑" }, { word: "gấu", emoji: "🐻" }, { word: "ngô", emoji: "🌽" },
            { word: "ngựa", emoji: "🐴" }, { word: "ngủ", emoji: "😴" },
            { word: "cò" }, { word: "cổ" }, { word: "gỗ" }, { word: "ghi" }, { word: "gồ ghề" },
            { word: "nghé" }, { word: "nghỉ" }, { word: "kẻ" }, { word: "ghẹ" }
          ]
        },
        "bai-31-34": {
          label: "Vần an, ăn, ân, on, ôn, ơn, en, ên, in, un, am, ăm, âm", icon: "🍊", source: "kntt", unit: "Bài 31–34",
          questionTypes: L1_TYPES,
          sounds: ["an", "ăn", "ân", "on", "ôn", "ơn", "en", "ên", "in", "un", "am", "ăm", "âm"],
          items: [
            { word: "cam", emoji: "🍊" }, { word: "khăn", emoji: "🧣" }, { word: "cân", emoji: "⚖️" },
            { word: "lợn", emoji: "🐷" }, { word: "nhện", emoji: "🕷️" }, { word: "đèn", emoji: "💡" },
            { word: "giun", emoji: "🪱" }, { word: "kèn", emoji: "🎺" }, { word: "đàn", emoji: "🎸" },
            { word: "nến", emoji: "🕯️" }, { word: "rắn", emoji: "🐍" }, { word: "ấm", emoji: "🫖" },
            { word: "nấm", emoji: "🍄" }, { word: "bốn", emoji: "4️⃣" },
            { word: "tằm" }, { word: "chăm" }, { word: "lặn" }, { word: "sơn" }, { word: "phun" }, { word: "mận" },
            { word: "con" }, { word: "pin" }
          ]
        },
        "bai-36-39": {
          label: "Vần om, ôm, ơm, em, êm, im, um, ai, ay, ây, oi, ôi, ơi", icon: "🦐", source: "kntt", unit: "Bài 36–39",
          questionTypes: L1_TYPES,
          sounds: ["om", "ôm", "ơm", "em", "êm", "im", "um", "ai", "ay", "ây", "oi", "ôi", "ơi"],
          items: [
            { word: "tôm", emoji: "🦐" }, { word: "cơm", emoji: "🍚" }, { word: "kem", emoji: "🍦" },
            { word: "đêm", emoji: "🌃" }, { word: "chim", emoji: "🐦" }, { word: "tai", emoji: "👂" },
            { word: "tay", emoji: "✋" }, { word: "máy bay", emoji: "✈️" }, { word: "cây", emoji: "🌳" },
            { word: "mây", emoji: "☁️" }, { word: "voi", emoji: "🐘" }, { word: "chổi", emoji: "🧹" },
            { word: "bơi", emoji: "🏊" }, { word: "dơi", emoji: "🦇" }, { word: "nai", emoji: "🦌" },
            { word: "chùm" }, { word: "bờm" }, { word: "khóm" }, { word: "thơm" }, { word: "ôm" }, { word: "gối" },
            { word: "lim dim" }
          ]
        },
        "bai-41-44": {
          label: "Vần ui, ưi, ao, eo, au, âu, êu, iu, ưu", icon: "⛰️", source: "kntt", unit: "Bài 41–44",
          questionTypes: L1_TYPES, sounds: ["ui", "ưi", "ao", "eo", "au", "âu", "êu", "iu", "ưu"],
          items: [
            { word: "núi", emoji: "⛰️" }, { word: "túi", emoji: "👜" }, { word: "mũi", emoji: "👃" },
            { word: "sao", emoji: "⭐" }, { word: "táo", emoji: "🍎" }, { word: "mèo", emoji: "🐱" },
            { word: "kéo", emoji: "✂️" }, { word: "kẹo", emoji: "🍬" }, { word: "gấu", emoji: "🐻" },
            { word: "trâu", emoji: "🐃" }, { word: "lều", emoji: "⛺" }, { word: "cừu", emoji: "🐑" },
            { word: "cầu", emoji: "🌉" }, { word: "câu cá", emoji: "🎣" },
            { word: "gửi" }, { word: "ngửi" }, { word: "rau" }, { word: "cau" }, { word: "rìu" }, { word: "lựu" },
            { word: "kêu" }, { word: "địu" }
          ]
        },
        "bai-46-49": {
          label: "Vần ac, ăc, âc, oc, ôc, uc, ưc, at, ăt, ât, ot, ôt, ơt", icon: "🐿️", source: "kntt", unit: "Bài 46–49",
          questionTypes: L1_TYPES,
          sounds: ["ac", "ăc", "âc", "oc", "ôc", "uc", "ưc", "at", "ăt", "ât", "ot", "ôt", "ơt"],
          items: [
            { word: "lạc", emoji: "🥜" }, { word: "sóc", emoji: "🐿️" }, { word: "ốc", emoji: "🐌" },
            { word: "hoa cúc", emoji: "🌼" }, { word: "mực", emoji: "🦑" }, { word: "hát", emoji: "🎤" },
            { word: "bát", emoji: "🥣" }, { word: "mắt", emoji: "👁️" }, { word: "mật ong", emoji: "🍯" },
            { word: "cà rốt", emoji: "🥕" }, { word: "ớt", emoji: "🌶️" }, { word: "quạt", emoji: "🪭" },
            { word: "vợt", emoji: "🏸" },
            { word: "nhặt" }, { word: "đất" }, { word: "ngọt" }, { word: "bột" }, { word: "vác" }, { word: "học" },
            { word: "thác" }, { word: "lật đật" }, { word: "mắc áo" }, { word: "quả gấc" }
          ]
        },
        "bai-51-54": {
          label: "Vần et, êt, it, ut, ưt, ap, ăp, âp, op, ôp, ơp", icon: "🦜", source: "kntt", unit: "Bài 51–54",
          questionTypes: L1_TYPES, sounds: ["et", "êt", "it", "ut", "ưt", "ap", "ăp", "âp", "op", "ôp", "ơp"],
          items: [
            { word: "vẹt", emoji: "🦜" }, { word: "tết", emoji: "🧧" }, { word: "vịt", emoji: "🦆" },
            { word: "bút", emoji: "🖊️" }, { word: "tháp", emoji: "🗼" }, { word: "xe đạp", emoji: "🚲" },
            { word: "cặp", emoji: "🎒" }, { word: "hộp", emoji: "📦" }, { word: "chớp", emoji: "⚡" },
            { word: "mứt" }, { word: "nứt" }, { word: "két" }, { word: "dệt" }, { word: "mít" }, { word: "sạp" },
            { word: "nắp" }, { word: "tập" }, { word: "họp" }, { word: "góp" }, { word: "lớp" }
          ]
        },
        "bai-56-59": {
          label: "Vần ep, êp, ip, up, anh, ênh, inh, ach, êch, ich, ang, ăng, âng", icon: "🍋", source: "kntt", unit: "Bài 56–59",
          questionTypes: L1_TYPES,
          sounds: ["ep", "êp", "ip", "up", "anh", "ênh", "inh", "ach", "êch", "ich", "ang", "ăng", "âng"],
          items: [
            { word: "dép", emoji: "🩴" }, { word: "chanh", emoji: "🍋" }, { word: "bánh mì", emoji: "🍞" },
            { word: "kính", emoji: "👓" }, { word: "sách", emoji: "📕" }, { word: "ếch", emoji: "🐸" },
            { word: "lịch", emoji: "📅" }, { word: "thang", emoji: "🪜" }, { word: "trăng", emoji: "🌙" },
            { word: "răng", emoji: "🦷" }, { word: "kịch", emoji: "🎭" },
            { word: "bếp" }, { word: "nhịp" }, { word: "búp" }, { word: "kênh" }, { word: "bệnh" }, { word: "xinh" },
            { word: "thích" }, { word: "măng" }, { word: "tầng" }, { word: "nâng" }
          ]
        },
        "bai-61-64": {
          label: "Vần ong, ông, ung, ưng, iêc, iên, iêp, iêng, iêm, yên, iêt, iêu, yêu", icon: "🪁", source: "kntt", unit: "Bài 61–64",
          questionTypes: L1_TYPES,
          sounds: ["ong", "ông", "ung", "ưng", "iêc", "iên", "iêp", "iêng", "iêm", "yên", "iêt", "iêu", "yêu"],
          items: [
            { word: "ong", emoji: "🐝" }, { word: "bóng", emoji: "⚽" }, { word: "trống", emoji: "🥁" },
            { word: "rồng", emoji: "🐉" }, { word: "trứng", emoji: "🥚" }, { word: "xiếc", emoji: "🎪" },
            { word: "biển", emoji: "🌊" }, { word: "điện thoại", emoji: "📱" }, { word: "viết", emoji: "✍️" },
            { word: "diều", emoji: "🪁" }, { word: "yêu", emoji: "❤️" },
            { word: "chiêng" }, { word: "kiếm" }, { word: "tiếp" }, { word: "yên" }, { word: "liềm" }, { word: "chiếc" },
            { word: "gừng" }, { word: "súng" }, { word: "tiết" }
          ]
        },
        "bai-66-69": {
          label: "Vần uôi, uôm, uôc, uôt, uôn, uông, ươi, ươu", icon: "🍌", source: "kntt", unit: "Bài 66–69",
          questionTypes: L1_TYPES, sounds: ["uôi", "uôm", "uôc", "uôt", "uôn", "uông", "ươi", "ươu"],
          items: [
            { word: "chuối", emoji: "🍌" }, { word: "ruồi", emoji: "🪰" }, { word: "thuốc", emoji: "💊" },
            { word: "chuột", emoji: "🐭" }, { word: "chuông", emoji: "🔔" }, { word: "xuồng", emoji: "🛶" },
            { word: "cười", emoji: "😊" }, { word: "mười", emoji: "🔟" },
            { word: "hươu" }, { word: "buổi" }, { word: "nhuộm" }, { word: "cuốc" }, { word: "tuốt" }, { word: "muốn" },
            { word: "cuộn" }, { word: "luống" }, { word: "tưới" }, { word: "lưới" }, { word: "bướu" }
          ]
        },
        "bai-71-74": {
          label: "Vần ươc, ươt, ươm, ươp, ươn, ương, oa, oe", icon: "🦋", source: "kntt", unit: "Bài 71–74",
          questionTypes: L1_TYPES, sounds: ["ươc", "ươt", "ươm", "ươp", "ươn", "ương", "oa", "oe"],
          items: [
            { word: "thước", emoji: "📏" }, { word: "nước", emoji: "💧" }, { word: "lướt ván", emoji: "🏄" },
            { word: "bướm", emoji: "🦋" }, { word: "vườn", emoji: "🏡" }, { word: "giường", emoji: "🛏️" },
            { word: "gương", emoji: "🪞" }, { word: "đường", emoji: "🛣️" }, { word: "hoa", emoji: "🌸" },
            { word: "khoẻ", emoji: "💪" },
            { word: "ướt" }, { word: "lược" }, { word: "mướp" }, { word: "lươn" }, { word: "xoa" }, { word: "xoè" },
            { word: "ướp" }, { word: "chích choè" }
          ]
        },
        "bai-76-79": {
          label: "Vần oan, oăn, oat, oăt, oai, uê, uy, uân, uât, uyên, uyêt", icon: "⛵", source: "kntt", unit: "Bài 76–79",
          questionTypes: L1_TYPES,
          sounds: ["oan", "oăn", "oat", "oăt", "oai", "uê", "uy", "uân", "uât", "uyên", "uyêt"],
          items: [
            { word: "khoai", emoji: "🍠" }, { word: "xoài", emoji: "🥭" }, { word: "thuyền", emoji: "⛵" },
            { word: "tuyết", emoji: "❄️" }, { word: "tàu thuỷ", emoji: "🚢" }, { word: "huân chương", emoji: "🏅" },
            { word: "hoan hô", emoji: "👏" },
            { word: "toán" }, { word: "ngoan" }, { word: "xoăn" }, { word: "hoạt" }, { word: "nhọn hoắt" },
            { word: "thuê" }, { word: "xuân" }, { word: "luật" }, { word: "khuyết" }, { word: "chuyện" }, { word: "khuy" }
          ]
        }
      }
    },
    "lop-2": {
      label: "Lớp 2",
      color: "#fb8500",
      topics: {
        "t1-bai-1-4": {
          label: "Bảng chữ cái · Từ chỉ sự vật, hoạt động", icon: "🎒", source: "kntt", unit: "Tập 1 · Bài 1–4",
          questionTypes: ["alphabet", "find-word-class", "pick-sentence"],
          alphabet: ["a", "i"], pickTypes: ["gt"],
          words: {
            sv: ["cặp sách", "bút chì", "quyển vở", "cô giáo", "bảng đen", "cái ghế", "khăn mặt", "đồng hồ"],
            hd: ["đọc sách", "viết bài", "chải đầu", "rửa mặt", "quét nhà", "tưới cây", "đánh răng", "học bài"]
          },
          sentences: {
            gt: ["Em | là học sinh lớp 2.", "Bạn Lan | là lớp trưởng.", "Mẹ em | là cô giáo.", "Bố em | là bác sĩ.",
              "Đây | là cặp sách của em.", "Chú mèo này | là bạn của em.", "Cái bàn này | là bàn học của em.", "Bà em | là người kể chuyện hay nhất."]
          }
        },
        "t1-bai-5-8": {
          label: "Bảng chữ cái · Từ chỉ đặc điểm · Câu nêu hoạt động", icon: "🌱", source: "kntt", unit: "Tập 1 · Bài 5–8",
          questionTypes: ["alphabet", "find-word-class", "classify-word", "pick-sentence"],
          alphabet: ["k", "x"], pickTypes: ["hd", "gt"],
          words: {
            sv: ["con voi", "cây xấu hổ", "quả bóng", "cái vợt", "mái tóc", "đôi mắt"],
            hd: ["nhổ cỏ", "nhặt lá", "chơi bóng", "tập thể dục", "nhảy dây", "ngắm nhìn"],
            dd: ["mượt mà", "đen láy", "bầu bĩnh", "cao lớn", "xanh biếc", "lóng lánh"]
          },
          sentences: {
            gt: ["Bạn Minh | là thủ môn của đội bóng.", "Đây | là cây xấu hổ."],
            hd: ["Hai bạn | đang chơi bóng bàn.", "Các bạn | đang nhảy dây.", "Chú voi | đang nhổ cỏ.", "Em | đang tưới cây.",
              "Bé Na | đang vẽ tranh.", "Mèo con | đang đuổi bướm."]
          }
        },
        "t1-bai-9-12": {
          label: "c/k, ch/tr, g/gh, s/x · Ai làm gì?", icon: "⏰", source: "kntt", unit: "Tập 1 · Bài 9–12",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "sentence-type"],
          spelling: ["cái {k|c|kh}éo", "thước {k|c|kh}ẻ", "{c|k|kh}ặp sách", "đeo {k|c|kh}ính", "con {c|k|kh}ua",
            "{gh|g|ng}ế đá", "cái {gh|g|ngh}im", "đàn {g|gh|ng}à",
            "{x|s|ch}inh xắn", "học {s|x|th}inh", "{s|x|ch}ân trường", "quả {x|s|ch}oài",
            "{tr|ch|th}ống trường", "{ch|tr|th}ăm chỉ", "{tr|ch|t}ang sách", "{ch|tr|th}ơi đùa",
            "{nghỉ|nghĩ|nghị} hè", "{vẽ|vẻ|vé} tranh", "{nhỏ|nhõ|nhọ} bé"],
          words: {
            sv: ["thời khoá biểu", "thước kẻ", "cái ghim", "bàn ghế", "cục tẩy", "chiếc cặp"],
            hd: ["vẽ tranh", "hát", "đọc thơ", "viết chữ", "giơ tay", "xếp hàng"],
            dd: ["chậm", "nhanh", "mới tinh", "nhọn", "dài", "dẻo"]
          },
          sentences: {
            gt: ["Cô Mai | là cô giáo lớp em.", "Thứ Hai | là ngày đầu tuần."],
            hd: ["Các bạn | đang tập thể dục.", "Em | viết bài vào vở.", "Cô giáo | giảng bài.", "Lan | đọc thơ cho cả lớp nghe."],
            dd: ["Chiếc cặp | mới tinh.", "Bút chì | rất nhọn.", "Sân trường | rộng thênh thang."]
          }
        },
        "t1-bai-13-16": {
          label: "ng/ngh, r/d/gi, l/n, an/ang · Dấu chấm, dấu chấm hỏi", icon: "🎨", source: "kntt", unit: "Tập 1 · Bài 13–16",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "punctuation"],
          marks: [".", "?"],
          spelling: ["{ngh|ng|nh}e nhạc", "{ng|ngh|nh}ày mai", "{ngh|ng|nh}ỉ ngơi", "bắp {ng|ngh|nh}ô",
            "con {r|d|gi}ùa", "quả {d|r|gi}ưa", "{d|r|gi}ạy dỗ", "{gi|d|r}ấy trắng",
            "{n|l|nh}ắng vàng", "{l|n|nh}á cây", "{n|l|nh}ồi cơm",
            "cái b{àn|àng|ành}", "cái b{ảng|ản|ảnh}", "v{ầng|ần|ằng} trăng", "v{ân|âng|ăn} tay", "uốn n{ắn|ắng|ấn}"],
          words: {
            sv: ["lọ mực", "trống trường", "cuốn sách", "bút mực", "tranh vẽ"],
            hd: ["mở sách", "đọc truyện", "tô màu", "vẽ", "đánh trống"],
            dd: ["thẳng tắp", "trắng tinh", "nhọn hoắt", "tím ngắt", "sạch sẽ", "gọn gàng"]
          },
          punctuation: ["Hôm nay lớp em học vẽ{.}", "Bạn có thích học vẽ không{?}", "Cậu muốn tớ giúp gì nào{?}",
            "Trường của bạn ở đâu{?}", "Em đọc truyện cổ tích{.}", "Ai là lớp trưởng lớp bạn{?}",
            "Mẹ mua cho em một cuốn sách mới{.}", "Bao giờ bạn đi học vẽ{?}"]
        },
        "t1-bai-17-20": {
          label: "c/k, g/gh, iu/ưu, iêu/ươu, en/eng · Dấu chấm than", icon: "🐞", source: "kntt", unit: "Tập 1 · Bài 17–20",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "punctuation"],
          marks: [".", "?", "!"],
          spelling: ["con {c|k|kh}ông", "con {k|c|kh}iến", "{gh|g|ngh}i nhớ", "{g|gh|ng}ấu bông",
            "r{íu|ứu|iếu} rít", "nâng n{iu|ưu|iêu}", "l{ưu|iu|ươu} luyến", "b{ưu|iu|ươu} thiếp",
            "con h{ươu|iêu|iu}", "chim kh{ướu|iếu|ứu}", "đà đ{iểu|ưởu|ỉu}",
            "dế m{èn|èng|ènh}", "l{eng|en|anh} keng", "mái h{iên|iêng|ên}", "s{iêng|iên|ên} năng"],
          words: {
            sv: ["dế mèn", "bưu thiếp", "con kiến", "cánh diều", "con hươu"],
            hd: ["nhường bạn", "giúp đỡ", "chia sẻ", "vui đùa", "gọi bạn"],
            dd: ["hiền lành", "chăm chỉ", "tươi vui", "siêng năng", "tốt bụng"]
          },
          punctuation: ["Ôi, chú dế mèn này đáng yêu quá{!}", "Chà, cánh diều bay cao quá{!}", "A, mẹ về rồi{!}",
            "Bạn có nhớ tớ không{?}", "Ôi, tớ nhớ cậu quá{!}", "Hôm qua, tớ nhận được bưu thiếp của cậu{.}",
            "Dế mèn sống ở đâu{?}", "Em và Lan là bạn thân{.}"]
        },
        "t1-bai-21-24": {
          label: "ng/ngh, ch/tr, d/gi · Ai thế nào? · Dấu phẩy", icon: "🪁", source: "kntt", unit: "Tập 1 · Bài 21–24",
          questionTypes: ["spell-fill", "find-word-class", "sentence-type", "pick-sentence", "punctuation"],
          pickTypes: ["dd"], marks: [",", ".", "?"],
          spelling: ["{ngh|ng|nh}iêng ngả", "ngó {ngh|ng|nh}iêng", "viên {ng|ngh|nh}ọc", "con {ngh|ng|nh}é",
            "{tr|ch|th}ung thu", "{ch|tr|th}ung sức", "{ch|tr|th}ong chóng", "{tr|ch|th}ong xanh", "{ch|tr|th}uồn chuồn",
            "{d|gi|r}a dẻ", "{gi|d|r}a đình", "{gi|d|r}a vị", "cặp {d|gi|r}a"],
          words: {
            sv: ["búp bê", "gấu bông", "máy bay", "con diều", "chong chóng"],
            hd: ["thả diều", "nặn", "xếp hình", "chơi trốn tìm", "lắp ráp"],
            dd: ["mềm mại", "ngộ nghĩnh", "sặc sỡ", "xinh xắn", "vui nhộn"]
          },
          sentences: {
            gt: ["Gấu bông | là đồ chơi em thích nhất."],
            hd: ["Các bạn | thả diều trên đê.", "Em | nặn con thỏ bằng đất."],
            dd: ["Chú gấu bông | rất mềm mại.", "Bé búp bê | thật ngộ nghĩnh.", "Chiếc chong chóng | xanh đỏ sặc sỡ.",
              "Trò chơi rồng rắn | thật vui nhộn.", "Bầu trời | trong xanh."]
          },
          punctuation: ["Em thích ô tô{,} máy bay và búp bê.", "Các bạn đá bóng{,} đá cầu, nhảy dây trên sân trường.",
            "Bé có gấu bông{,} lê-gô và chong chóng.", "Chú hề có mũi đỏ{,} tóc xanh.", "Mẹ mua cho em bóng bay{,} kẹo và bánh."]
        },
        "t1-bai-25-28": {
          label: "iên/yên/uyên, r/d/gi, ai/ay, l/n · Gia đình", icon: "🏠", source: "kntt", unit: "Tập 1 · Bài 25–28",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "sentence-type", "punctuation"],
          marks: [".", "?", "!"],
          spelling: ["mái h{iên|yên|uyên}", "lặng {yên|iên|uyên}", "chim vành kh{uyên|iên|yên}", "con th{uyền|iền|yền}",
            "{r|d|gi}éo gọi", "{gi|d|r}eo hạt", "{r|d|gi}eo vui",
            "đôi v{ai|ay|ây}", "cái v{áy|ái|ấy}", "bàn t{ay|ai|ây}", "đôi gi{ày|ài|ầy}", "ch{ải|ảy|ẩy} tóc",
            "bàn {l|n|nh}à", "nón {l|n|nh}á", "{l|n|nh}ẵng hoa", "{n|l|nh}ấu cơm"],
          words: {
            sv: ["ông bà", "cậu", "dì", "căn nhà", "bàn là"],
            hd: ["chăm sóc", "quan tâm", "nấu cơm", "đón em", "kể chuyện"],
            dd: ["kiên nhẫn", "vui tính", "nghiêm khắc", "hiền hậu", "dịu dàng"]
          },
          sentences: {
            gt: ["Dì Hoa | là em gái của mẹ.", "Cậu Nam | là em trai của mẹ."],
            hd: ["Bố | dạy em học bài.", "Mẹ | nấu cơm cho cả nhà."],
            dd: ["Đôi mắt em bé | đen láy.", "Mái tóc của mẹ | mượt mà.", "Giọng nói của bố | trầm ấm.", "Bà em | rất hiền hậu."]
          },
          punctuation: ["Bố ơi, con yêu bố lắm{!}", "Mẹ đi làm về chưa{?}", "Bà kể chuyện cổ tích cho em nghe{.}",
            "Ôi, chiếc váy mẹ mua đẹp quá{!}", "Khi nào bố về{?}", "Cả nhà em cùng ăn cơm tối{.}"]
        },
        "t1-bai-29-32": {
          label: "ch/tr, iu/ưu · Từ chỉ hoạt động · Dấu phẩy", icon: "👴", source: "kntt", unit: "Tập 1 · Bài 29–32",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "sentence-type", "punctuation"],
          marks: [",", ".", "?"],
          spelling: ["quả {tr|ch|th}ứng", "đánh {tr|ch|th}ống", "{ch|tr|th}ữ viết", "gà {ch|tr|th}oai", "{ch|tr|th}ơi cờ",
            "d{ịu|ựu|iệu} dàng", "phụng ph{ịu|ựu|iệu}", "s{ưu|iu|ươu} tầm", "t{ựu|ịu|ượu} trường"],
          words: {
            sv: ["cái bếp", "cái quạt", "bàn cờ", "mắc áo", "cửa sổ"],
            hd: ["tưới cây", "nhặt rau", "nấu ăn", "đánh cờ", "che chở", "đùm bọc"],
            dd: ["cẩn thận", "khéo léo", "lễ phép", "ngoan ngoãn"]
          },
          sentences: {
            gt: ["Ông nội | là người em yêu quý nhất."],
            hd: ["Ông | đang đánh cờ.", "Bà | đang nhặt rau.", "Chị | giúp mẹ quét nhà.", "Em | tưới cây cùng ông."],
            dd: ["Ông em | rất khéo léo."]
          },
          punctuation: ["Em giúp bà nhặt rau{,} quét nhà.", "Anh chị em phải yêu thương{,} nhường nhịn nhau.",
            "Trong bếp có nồi{,} chảo và bát đĩa.", "Ông dạy em chơi cờ{,} thả diều và câu cá.", "Ông ơi, ông đi đâu đấy{?}"]
        },
        "t2-bai-1-4": {
          label: "c/k, ch/tr, g/gh, s/x, ut/uc · Bốn mùa, Tết", icon: "🌸", source: "kntt", unit: "Tập 2 · Bài 1–4",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "sentence-type", "punctuation"],
          marks: [".", "?", "!"],
          spelling: ["{c|k|kh}ầu khỉ", "{k|c|kh}iến lửa", "{ch|tr|th}e mưa", "{tr|ch|th}ải nghiệm", "bánh {ch|tr|th}ưng",
            "{gh|g|ng}é thăm", "{g|gh|ng}ói bánh", "{x|s|ch}uân về", "{s|x|ch}ao sáng",
            "b{út|úc|ướt} chì", "c{úc|út|ước} áo", "ch{úc|út|ướt} mừng"],
          words: {
            sv: ["bánh chưng", "lá dong", "hoa đào", "cành mai", "câu đối"],
            hd: ["gói bánh", "luộc bánh", "rửa lá", "chúc Tết", "trang trí"],
            dd: ["ấm áp", "nóng bức", "lành lạnh", "khô hanh", "mát mẻ"]
          },
          sentences: {
            gt: ["Tết | là ngày vui nhất trong năm."],
            hd: ["Cả nhà | quây quần gói bánh chưng.", "Bố | treo câu đối đỏ."],
            dd: ["Mùa xuân | ấm áp.", "Mùa hè | nóng bức.", "Mùa thu | mát mẻ.", "Mùa đông | lạnh giá.", "Hoa đào | đỏ thắm."]
          },
          punctuation: ["Bạn thích mùa nào nhất{?}", "Ở miền Bắc, mùa đông trời lạnh{.}", "Ôi, hoa đào nở đẹp quá{!}",
            "Tết này nhà bạn có gói bánh chưng không{?}", "Mùa thu, lá vàng rơi đầy sân{.}", "Chà, bánh chưng thơm quá{!}"]
        },
        "t2-bai-5-8": {
          label: "ng/ngh, r/d/gi, l/n, iêt/iêc · Thiên nhiên", icon: "🌾", source: "kntt", unit: "Tập 2 · Bài 5–8",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "sentence-type", "punctuation"],
          marks: [".", "?", "!"],
          spelling: ["{ngh|ng|nh}ỉ trưa", "thơm {ng|ngh|nh}át", "ngọt {ng|ngh|nh}ào", "{gi|d|r}ăng màn", "{r|d|gi}ải thảm",
            "{gi|d|r}ó mát", "{l|n|nh}i ti", "ở {l|n|nh}ại", "xanh {n|l|nh}on", "{n|l|nh}ương lúa",
            "xanh b{iếc|iết|ếch}", "tha th{iết|iếc|ít}", "phụ h{uynh|uych|inh}"],
          words: {
            sv: ["luỹ tre", "nương lúa", "dòng sông", "ngôi sao", "bầu trời", "cây ngô"],
            hd: ["bón phân", "bắt sâu", "gặt lúa", "vun gốc", "tỉa lá"],
            dd: ["vàng óng", "lấp lánh", "trong xanh", "mênh mông", "quanh co"]
          },
          sentences: {
            gt: ["Lúa | là cây lương thực chính của nước ta."],
            hd: ["Bác nông dân | đang gặt lúa.", "Mẹ | bắt sâu cho cây."],
            dd: ["Bầu trời | trong xanh.", "Cánh đồng lúa | vàng óng.", "Biển | rộng mênh mông.", "Những ngôi sao | lấp lánh."]
          },
          punctuation: ["Cây lúa cần gì để lớn lên{?}", "Bác nông dân cày ruộng{.}", "Chà, cánh đồng lúa đẹp quá{!}",
            "Em cùng bà ra đồng{.}", "Dòng sông chảy về đâu{?}", "Ôi, ngôi sao sáng quá{!}"]
        },
        "t2-bai-9-12": {
          label: "uya/uyu, iêu/ươu, uôc/uôt, d/gi · Con vật", icon: "🦌", source: "kntt", unit: "Tập 2 · Bài 9–12",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "sentence-type", "punctuation"],
          marks: [".", "?", "!"],
          spelling: ["thức kh{uya|uyu|ia}", "khúc kh{uỷu|uỷa|ỉu}", "d{iều|ườu|ìu} hâu", "h{ươu|iêu|iu} sao",
            "con ch{uột|uộc|ột}", "bạch t{uộc|uột|ộc}", "chim c{uốc|uốt|ước}",
            "quả {d|gi|r}ừa", "{gi|d|r}ó thổi", "cấp c{ứu|íu|ướu}", "th{ướt|ước|ứt} tha"],
          words: {
            sv: ["khủng long", "cú mèo", "đà điểu", "bạch tuộc", "con dê"],
            hd: ["xoè cánh", "huơ vòi", "gáy", "bơi", "đục thân cây"],
            dd: ["hung dữ", "nhanh nhẹn", "to lớn", "chậm chạp", "tinh nghịch"]
          },
          sentences: {
            hd: ["Chim công | xoè cánh múa.", "Chú voi | huơ vòi.", "Gà trống | gáy ò ó o.", "Chim gõ kiến | đục thân cây."],
            dd: ["Lông gà con | vàng óng.", "Sừng dê | rất nhọn.", "Đôi mắt cú mèo | rất tinh."],
            gt: ["Khủng long | là loài vật sống từ rất lâu rồi."]
          },
          punctuation: ["Khủng long sống cách đây bao lâu{?}", "Ôi, con công đẹp quá{!}", "Đà điểu chạy rất nhanh{.}",
            "Con vật nào có cái vòi dài{?}", "Chà, chú voi to quá{!}", "Bé thích con vật nào nhất{?}"]
        },
        "t2-bai-13-16": {
          label: "ng/ngh, tr/ch, êt/êch, oanh/oach, s/x · Dấu phẩy", icon: "🌿", source: "kntt", unit: "Tập 2 · Bài 13–16",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "sentence-type", "punctuation"],
          marks: [",", ".", "?"],
          spelling: ["{ngh|ng|nh}ìn sao", "{ng|ngh|nh}ọn cỏ", "{tr|ch|th}ốn tìm", "{ch|tr|th}im sẻ",
            "T{ết|ếch|ít} đến", "con {ếch|ết|ích}", "mới t{oanh|oach|anh}", "chim {oanh|oach|anh}",
            "ốc {s|x|ch}ên", "{x|s|ch}ương rồng", "con {thỏ|thõ|thọ}", "{khoẻ|khoẽ|khoé} mạnh"],
          words: {
            sv: ["cánh cam", "ốc sên", "đom đóm", "xương rồng", "chổi tre", "sao biển"],
            hd: ["quét sân", "dạo bộ", "thả", "hái hoa", "trồng cây"],
            dd: ["xanh mướt", "mới toanh", "nhỏ xíu", "chăm chỉ"]
          },
          sentences: {
            hd: ["Chị lao công | quét sạch đường phố.", "Em | tưới nước cho cây.", "Ốc sên | bò trên lá cây.",
              "Nhện | giăng tơ trên cành cây."],
            dd: ["Cỏ non | xanh mướt.", "Đom đóm | nhỏ xíu."]
          },
          punctuation: ["Em tưới nước{,} bắt sâu cho cây.", "Ông trồng cam{,} bưởi và nhãn trong vườn.",
            "Trong vườn có ốc sên{,} đom đóm và cánh cam.", "Không hái hoa{,} bẻ cành nơi công viên.", "Cánh cam đi đâu thế{?}"]
        },
        "t2-bai-17-20": {
          label: "d/gi, ch/tr, eo/oe, ên/ênh · Dấu câu", icon: "📚", source: "kntt", unit: "Tập 2 · Bài 17–20",
          questionTypes: ["spell-fill", "find-word-class", "sentence-type", "punctuation"],
          marks: [".", "?", "!", ","],
          sentences: {
            gt: ["Thư viện | là nơi có rất nhiều sách.", "Bồ câu | là loài chim từng được dùng để đưa thư."],
            hd: ["Bạn Nam | gửi thư cho ông bà.", "Các bạn | đọc sách trong thư viện."],
            dd: ["Thư viện | rất yên tĩnh.", "Chú bồ câu | trắng muốt."]
          },
          spelling: ["{d|gi|r}ìu dắt", "{d|gi|r}u dương", "{gi|d|r}ảng giải", "{gi|d|r}ữ gìn", "{ch|tr|th}iếc lá", "{tr|ch|th}ong nhà",
            "chim chích ch{oè|èo|è}", "x{oè|èo|è} cánh", "b{ến|ếnh|ín} tàu", "m{ênh|ên|anh} mông"],
          words: {
            sv: ["bức thư", "điện thoại", "thư viện", "bồ câu", "tạp chí", "máy tính"],
            hd: ["gửi thư", "gọi điện", "trò chuyện", "bắt tay", "vẫy tay", "cúi chào"]
          },
          punctuation: ["Đèn sáng quá{!}", "Ôi, thư viện rộng thật{!}", "Sách{,} báo, tạp chí đều được xếp gọn gàng trên giá.",
            "Bạn đã gửi thư cho ông bà chưa{?}", "Bồ câu mang thư đi rất xa{.}", "Em gọi điện thoại cho bà{.}",
            "Chào bạn, bạn tên là gì{?}", "Các bạn bắt tay{,} vẫy tay chào nhau."]
        },
        "t2-bai-21-24": {
          label: "d/gi, s/x, iu/ưu, im/iêm · Nghề nghiệp", icon: "🌊", source: "kntt", unit: "Tập 2 · Bài 21–24",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "sentence-type", "punctuation"],
          marks: [".", "?", "!"],
          spelling: ["{d|gi|r}ang tay", "{gi|d|r}ỏi giang", "tranh {gi|d|r}ành", "{s|x|ch}ầu riêng", "con {s|x|ch}ò",
            "xe c{ứu|íu|ướu} thương", "con c{ừu|ìu|ườu}", "cái đ{ịu|ựu|iệu}",
            "đàn ch{im|iêm|um}", "hồng x{iêm|im|êm}", "đứng ngh{iêm|im|êm}", "liên t{iếp|íp|ếp}"],
          words: {
            sv: ["ngư dân", "thợ lặn", "thuỷ thủ", "bộ đội", "bác sĩ", "công nhân"],
            hd: ["tuần tra", "đánh cá", "chữa bệnh", "canh giữ", "lái tàu"],
            dd: ["cần cù", "anh dũng", "thân thiện", "dũng cảm"]
          },
          sentences: {
            gt: ["Bố em | là bộ đội hải quân.", "Chú Ba | là ngư dân.", "Mẹ bạn Hà | là y tá."],
            hd: ["Các chú bộ đội | tuần tra trên biển.", "Ngư dân | ra khơi đánh cá.", "Bác sĩ | khám bệnh cho em."],
            dd: ["Người dân Việt Nam | rất cần cù.", "Các chú hải quân | rất dũng cảm."]
          },
          punctuation: ["Các chú bộ đội tuần tra để làm gì{?}", "Bố ơi, con nhớ bố nhiều lắm{!}", "Thợ lặn làm việc dưới biển{.}",
            "Ngư dân ra khơi lúc nào{?}", "Mẹ em là bác sĩ{.}", "Ôi, chú bộ đội trông thật oai{!}"]
        },
        "t2-bai-25-28": {
          label: "ch/tr, iu/iêu, it/uyt, in/inh · Đất nước, biển đảo", icon: "🐢", source: "kntt", unit: "Tập 2 · Bài 25–28",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "sentence-type", "punctuation"],
          marks: [",", ".", "?"],
          spelling: ["{ch|tr|th}ợ phiên", "bầu {tr|ch|th}ời", "nước {tr|ch|th}ong veo",
            "cái r{ìu|iều|ừu}", "hạt t{iêu|iu|êu}", "hạt đ{iều|ìu|ều}",
            "đen k{ịt|ụt|ệt}", "xe b{uýt|ít|út}", "h{uýt|ít|út} sáo",
            "đèn p{in|inh|un}", "máy t{ính|ín|ếnh}", "cái k{ính|ín|ênh}"],
          words: {
            sv: ["san hô", "rùa biển", "cá heo", "nón lá", "áo dài", "hòn đảo"],
            hd: ["bơi lội", "khám phá", "tham quan", "ngắm cảnh"],
            dd: ["kềnh càng", "rực rỡ", "tươi đẹp", "nổi tiếng", "hùng vĩ"]
          },
          sentences: {
            gt: ["Hà Nội | là thủ đô của nước ta.", "Trường Sa | là quần đảo của Việt Nam.", "Phở | là món ăn nổi tiếng của Việt Nam."],
            hd: ["Chú rùa biển | bơi giữa đám san hô.", "Cá heo | nhảy lên khỏi mặt nước.", "Các bạn | tham quan Văn Miếu."],
            dd: ["Rạn san hô | rực rỡ sắc màu.", "Biển đảo quê em | thật tươi đẹp."]
          },
          punctuation: ["Cá hề{,} cá ngựa, sao biển len lỏi giữa rừng san hô.", "Nước ta có nhiều cảnh đẹp như vịnh Hạ Long{,} Sa Pa, Phong Nha.",
            "Quê em có lúa{,} ngô và khoai.", "Bạn đã đến Hà Nội bao giờ chưa{?}", "Ở biển có cá heo{,} rùa biển và san hô."]
        },
        "t2-bai-29-30": {
          label: "Ôn tập cuối năm", icon: "🚜", source: "kntt", unit: "Tập 2 · Bài 29–30",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "sentence-type", "pick-sentence", "punctuation"],
          marks: [".", "?", "!", ","],
          spelling: ["v{ầng|ần|ằng} dương", "hiền h{oà|à|ào}", "{ngh|ng|nh}ề nông", "{l|n|nh}àng quê", "{s|x|ch}ông ngòi",
            "{ch|tr|th}âu chấu", "{g|gh|ng}ồ ghề", "{c|k|kh}ày ruộng", "gieo {mạ|mả|mã}", "{x|s|ch}anh mướt"],
          words: {
            sv: ["cánh đồng", "con trâu", "cây đa", "bờ tre", "con cò"],
            hd: ["cày ruộng", "gieo mạ", "chăn trâu", "phơi thóc", "gặt lúa"],
            dd: ["hiền hoà", "bát ngát", "cong cong", "xum xuê", "xanh mướt"]
          },
          sentences: {
            gt: ["Ông ấy | là bác sĩ.", "Họ | là công nhân."],
            hd: ["Bác nông dân | đang cày ruộng.", "Họ | đang gieo mạ.", "Bạn nhỏ | chăn trâu trên đồng."],
            dd: ["Cánh đồng | xanh mướt.", "Mặt hồ | trong xanh.", "Cây đa đầu làng | xum xuê."]
          },
          punctuation: ["Người đàn ông đang làm gì{?}", "Ôi, cánh đồng lúa chín đẹp quá{!}", "Quê em ở Thái Bình{.}",
            "Bà trồng rau{,} trồng hoa trong vườn.", "Bạn có muốn về quê không{?}", "Trên cánh đồng có trâu{,} có bò và cò trắng."]
        }
      }
    },
    "lop-3": {
      label: "Lớp 3",
      color: "#2a9d8f",
      topics: {
        "t1-bai-1-4": {
          label: "c/k, g/gh · Từ chỉ đặc điểm", icon: "🐿️", source: "kntt", unit: "Tập 1 · Bài 1–4",
          questionTypes: ["spell-fill", "find-word-class", "classify-word"],
          spelling: ["cái {k|c|kh}ìm", "{k|c|kh}ẹo dừa", "{c|k|kh}ửa sổ", "{c|k|kh}ân nặng", "{k|c|kh}ính lúp",
            "{gh|g|ng}i chép", "{g|gh|ng}à gô", "báo {g|gh|ng}ấm", "{gh|g|ng}ế gỗ", "con {g|gh|ng}ấu", "cây {g|gh|ng}ậy"],
          words: {
            sv: ["bác nông dân", "con trâu", "cánh rừng", "bãi biển", "con sóc"],
            hd: ["gặt lúa", "gặm cỏ", "nhặt vỏ sò", "ngắm hoàng hôn", "leo núi"],
            dd: ["vàng ươm", "trắng muốt", "nhỏ xíu", "cao nghều", "thơm ngát", "mặn chát"]
          }
        },
        "t1-bai-5-8": {
          label: "ng/ngh, ch/tr · Từ chỉ hoạt động · Dấu hai chấm", icon: "🍳", source: "kntt", unit: "Tập 1 · Bài 5–8",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "punctuation"],
          marks: [":", ",", "."],
          spelling: ["{ngh|ng|nh}e ngóng", "{ng|ngh|nh}ơ ngác", "{ngh|ng|nh}ĩ ngợi", "{ng|ngh|nh}ười lớn", "{ngh|ng|nh}ề nghiệp",
            "{tr|ch|th}ung thành", "{ch|tr|th}ung cư", "{tr|ch|th}ung tâm", "tập {tr|ch|th}ung", "{tr|ch|th}ung bình"],
          words: {
            sv: ["rau cải", "cái chảo", "con dao", "nồi canh", "đĩa cá"],
            hd: ["hái rau", "xào rau", "thái thịt", "rửa bát", "câu cá"],
            dd: ["oi bức", "mát lạnh", "giòn tan", "thơm phức"]
          },
          punctuation: ["Mẹ mua nhiều thứ{:} rau, thịt, cá và trứng.", "Mùa hè, em được đi nhiều nơi{:} biển, núi, quê nội.",
            "Trong vườn có đủ loại hoa{:} hồng, cúc, lan, huệ.", "Em chuẩn bị đồ đi biển{:} mũ, kính, áo phao.",
            "Em biết xào rau{,} luộc trứng và nấu cơm.", "Nhà bà có gà{,} vịt, ngan và ngỗng."]
        },
        "t1-bai-9-12": {
          label: "s/x, hỏi/ngã, r/d/gi, an/ang · Câu hỏi", icon: "🏫", source: "kntt", unit: "Tập 1 · Bài 9–12",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "sentence-purpose"],
          spelling: ["{x|s|ch}e máy", "con {s|x|ch}óc", "cửa {s|x|ch}ổ", "đội {mũ|mủ|mú}", "{vẫy|vẩy|vấy} tay", "cối {giã|giả|giá} gạo",
            "{gi|d|r}ao hàng", "{gi|d|r}à nua", "{r|d|gi}ao bán", "con {d|r|gi}ao", "ca {d|r|gi}ao",
            "s{áng|án|ắng} sớm", "cầu th{ang|an|ăng}", "l{an|ang|anh} can"],
          words: {
            sv: ["thầy giáo", "bác lao công", "hành lang", "sân trường", "phấn trắng"],
            hd: ["giảng bài", "lau bảng", "tưới hoa", "xếp sách"],
            dd: ["khúc khuỷu", "bằng phẳng", "trơn trượt", "ngoằn ngoèo", "rộng rãi"]
          },
          purposes: {
            ke: ["Con đường đến trường của em rất dài.", "Sáng nay, cô giáo giảng bài mới.", "Bạn Hoa ngồi cạnh em.", "Em đã làm xong bài tập."],
            hoi: ["Bạn đã làm xong bài tập chưa?", "Ai đã giúp bạn lau bảng?", "Vì sao hôm nay bạn đi học muộn?",
              "Trường bạn có mấy dãy nhà?", "Bạn thích học môn gì nhất?"]
          }
        },
        "t1-bai-13-16": {
          label: "l/n, ăn/ăng, ân/âng · Câu kể, câu cảm", icon: "📖", source: "kntt", unit: "Tập 1 · Bài 13–16",
          questionTypes: ["spell-fill", "find-word-class", "sentence-purpose", "punctuation"],
          marks: [".", "!", "?"],
          spelling: ["{l|n|nh}ù lù", "{l|n|nh}ăn đều", "{n|l|nh}ét chữ", "{l|n|nh}ung linh", "{n|l|nh}ụ cười",
            "l{ăn|ăng|ăm} tăn", "v{ằng|ằn|ầng} vặc", "m{ăng|ăn|anh} non",
            "{ch|tr|th}ân thành", "tr{ân|âng|ăn} trọng", "trào d{âng|ân|ăng}", "d{ân|âng|ăn} số", "{ch|tr|th}ân dung"],
          words: {
            sv: ["thư viện", "từ điển", "giá sách", "thẻ thư viện"],
            hd: ["mượn sách", "trả sách", "đọc truyện", "ghi chép"]
          },
          purposes: {
            ke: ["Thư viện trường em có rất nhiều sách.", "Tớ là bút chì nâu.", "Bạn Nam đọc sách trong giờ ra chơi.", "Chiều nay, lớp em vào thư viện."],
            cam: ["Quyển từ điển này hữu ích quá!", "Bạn ấy đọc nhiều sách lắm!", "Thư viện trường mình rộng thật!",
              "Chao ôi, cuốn truyện này hay quá!", "Ôi, bút chì nâu cao và nhọn quá!"]
          },
          punctuation: ["Thư viện đóng cửa muộn thế{!}", "Hôm nay bạn mượn sách gì{?}", "Em mượn một cuốn truyện cổ tích{.}",
            "Ôi, bức tranh đẹp quá{!}", "Bạn đã vào Đội chưa{?}", "Chủ nhật này, lớp em đi tham quan{.}"]
        },
        "t1-bai-17-20": {
          label: "iêu/ươu, en/eng, s/x · Câu kể, cảm, khiến · Dấu hai chấm", icon: "🎁", source: "kntt", unit: "Tập 1 · Bài 17–20",
          questionTypes: ["spell-fill", "sentence-purpose", "punctuation"],
          marks: [":", ".", "!"],
          spelling: ["thả d{iều|ườu|ìu}", "h{ươu|iêu|iu} cao cổ", "hoa loa k{èn|èng|ènh}", "thợ r{èn|èng|ành}", "giấy kh{en|eng|anh}",
            "kêu r{eng|en|ang} reng", "{ch|tr|th}en chúc", "{s|x|ch}ôi nổi", "{x|s|ch}ôi gấc", "lịch {s|x|ch}ử", "{x|s|ch}ét xử", "{gi|r|d}ọt nước"],
          purposes: {
            ke: ["Chị cắm cúi viết thêm vào tấm thiệp.", "Mẹ em là người đảm đang.", "Cả nhà em quây quần bên mâm cơm."],
            cam: ["A, bố đẹp trai quá!", "Ôi, tấm thiệp xinh quá!", "Chao ôi, món canh mẹ nấu ngon thật!"],
            khien: ["Con hãy dọn bàn học đi!", "Em đừng nghịch kéo nhé!", "Chúng mình cùng làm thiệp tặng mẹ nào!", "Chị ơi, giúp em gấp quần áo với!"]
          },
          punctuation: ["Hoa giấy có một điều lạ{:} hoa rụng mà vẫn còn tươi.", "Nhà em có bốn người{:} bố, mẹ, em và bé Na.",
            "Chú sóc có bộ lông rất đẹp{:} lưng xám, bụng đỏ.", "Mẹ dặn em{:} đi học về phải rửa tay.",
            "Ôi, căn nhà mới rộng quá{!}", "Bà nội em năm nay đã bảy mươi tuổi{.}"]
        },
        "t1-bai-21-24": {
          label: "uôn/uông, ươn/ương, r/d/gi · So sánh", icon: "🐶", source: "kntt", unit: "Tập 1 · Bài 21–24",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "comparison", "pick-comparison"],
          spelling: ["c{uốn|uống|ướn} phăng", "c{uồn|uồng|ồn} cuộn", "rau m{uống|uốn|ướng}", "c{uống|uốn|ống} quýt", "vào ch{uồng|uồn|ồng}",
            "con đ{ường|ườn|ừng}", "hoa hướng d{ương|ươn|ưng}", "v{ườn|ường|ừn} rau",
            "{r|d|gi}au xanh", "quả {d|r|gi}ứa", "{gi|d|r}àn mướp", "hàng {r|d|gi}ào"],
          words: {
            sv: ["chú chó", "cá vàng", "con thỏ", "chiếc ti vi", "bàn ghế"],
            hd: ["đẩy xe", "nắm tay", "dắt em", "cho cá ăn"],
            dd: ["dài", "thẳng", "rộng", "khoẻ", "rộn ràng"]
          },
          comparisons: ["{Mặt trăng} tròn như {cái đĩa}.", "{Tàu cau} xoè ra như {bàn tay}.", "{Cánh diều} nhỏ xíu như {con bướm}.",
            "{Mái tóc của bà} trắng như {bông}.", "{Em bé} ngủ ngon như {chú mèo con}.", "{Đôi mắt em bé} sáng như {sao}.",
            "{Bàn tay ông} sần sùi như {vỏ cây}."]
        },
        "t1-bai-25-28": {
          label: "ch/tr, ăn/ăng, l/n · Từ trái nghĩa · Câu khiến", icon: "🌞", source: "kntt", unit: "Tập 1 · Bài 25–28",
          questionTypes: ["spell-fill", "word-meaning", "sentence-purpose"],
          spelling: ["tiếng {tr|ch|th}ống", "{ch|tr|th}ào hỏi", "buổi {tr|ch|th}ưa", "{tr|ch|th}ên cao", "buổi {ch|tr|th}iều",
            "con tr{ăn|ăng|ân}", "búp m{ăng|ăn|anh}", "mặt tr{ăng|ăn|âng}", "tung t{ăng|ăn|anh}",
            "{l|n|nh}ặng im", "{n|l|nh}ặng trĩu", "{l|n|nh}a đà"],
          antonyms: [["vui", "buồn"], ["nóng", "lạnh"], ["đẹp", "xấu"], ["cao", "thấp"], ["sạch", "bẩn"], ["nhanh", "chậm"],
            ["khoẻ", "yếu"], ["siêng năng", "lười biếng"]],
          purposes: {
            ke: ["Nam đi học.", "Sáng nay trời mưa to.", "Chú công nhân đang làm đường."],
            hoi: ["Mấy giờ bạn đi học?", "Nam đi học chưa?", "Vì sao bạn khóc?", "Bao giờ chúng mình đi tham quan?"],
            khien: ["Các con hãy giữ trật tự!", "Em đừng chạy ngoài hành lang nhé!", "Bạn ơi, cho mình mượn cái bút với!", "Cả lớp mở sách ra nào!"]
          }
        },
        "t1-bai-29-32": {
          label: "s/x, ao/au · Sự vật, hoạt động · So sánh âm thanh", icon: "🌊", source: "kntt", unit: "Tập 1 · Bài 29–32",
          questionTypes: ["spell-fill", "find-word-class", "classify-word", "comparison", "pick-comparison"],
          spelling: ["ngôi {s|x|ch}ao", "{x|s|ch}ao xuyến", "yến {s|x|ch}ào", "{x|s|ch}ếp hàng", "{x|s|ch}ô đẩy", "cây {s|x|ch}ào",
            "con t{àu|ào|àn}", "cái đ{ầu|ào|ầm}", "c{ao|au|ai} vút", "r{au|ao|âu} muống"],
          words: {
            sv: ["sóng biển", "đèn biển", "đoàn tàu", "hải đăng", "con dã tràng"],
            hd: ["thức dậy", "cõng", "đứng gác", "thổi"],
            dd: ["chậm chạp", "tinh nhanh", "đen sạm", "khéo tay"]
          },
          comparisons: ["{Tiếng suối} trong như {tiếng hát}.", "{Tiếng ve} râm ran như {dàn đồng ca}.", "{Tiếng sóng} rì rào như {lời ru}.",
            "{Tiếng chim} líu lo như {tiếng sáo}.", "{Tiếng gà gáy} vang như {tiếng kèn}.", "{Tiếng còi tàu} vang như {tiếng sấm}."]
        },
        "t2-bai-1-4": {
          label: "tr/ch, s/x, at/ac · Từ đồng nghĩa · Câu cảm, câu khiến", icon: "🌧️", source: "kntt", unit: "Tập 2 · Bài 1–4",
          questionTypes: ["spell-fill", "word-meaning", "sentence-purpose"],
          spelling: ["{tr|ch|th}uyền tin", "dây {ch|tr|th}uyền", "{ch|tr|th}uyền cành", "bóng {ch|tr|th}uyền", "{tr|ch|th}uyền hình",
            "{s|x|ch}inh sôi", "{x|s|ch}ào xạc", "{s|x|ch}an sẻ", "{s|x|ch}áng sủa",
            "th{ác|át|ắc} nước", "t{ạc|ạt|ặc} tượng", "v{ạt|ạc|ặt} áo"],
          synonyms: [["hiền lành", "hiền hậu"], ["xa xôi", "xa tít"], ["yêu quý", "yêu mến"], ["gọn gàng", "ngăn nắp"],
            ["trắng tinh", "trắng phau"], ["xinh xắn", "xinh đẹp"], ["chăm chỉ", "siêng năng"]],
          purposes: {
            ke: ["Bầu trời hôm nay trong xanh.", "Cơn mưa rào vừa tạnh.", "Cóc lên thiên đình kiện Trời."],
            cam: ["Trời ơi, nóng quá!", "Chao ôi, bầu trời xanh thật!", "Ôi, cơn mưa mát quá!"],
            khien: ["Hãy đội mũ khi ra ngoài trời nắng!", "Các bạn đừng tắm mưa nhé!", "Con mặc áo mưa vào đi!"]
          }
        },
        "t2-bai-5-8": {
          label: "ât/âc, r/d/gi, in/inh · So sánh · Ở đâu? Khi nào?", icon: "🐘", source: "kntt", unit: "Tập 2 · Bài 5–8",
          questionTypes: ["spell-fill", "comparison", "pick-comparison", "question-part"],
          spelling: ["quả g{ấc|ất|ắc}", "b{ậc|ật|ặc} thềm", "lật đ{ật|ậc|ặt}", "mặt đ{ất|ấc|ắt}",
            "{r|d|gi}ong biển", "thong {d|r|gi}ong", "{d|r|gi}ứt khoát", "thược {d|r|gi}ược",
            "m{ịn|ịnh|ìn} màng", "cục p{in|inh|un}", "t{in|inh|un} tưởng", "b{inh|in|anh} lính"],
          comparisons: ["{Cây gạo} sừng sững như {một tháp đèn}.", "{Trăng tháng Tám} tròn như {quả bưởi}.", "{Hoa gạo} đỏ rực như {ngọn lửa}.",
            "{Đàn voi} to như {những quả đồi nhỏ}.", "{Lá cọ} xoè ra như {chiếc ô}.", "{Dòng thác} trắng xoá như {dải lụa}."],
          questionParts: {
            "Ở đâu?": ["Gấu đang uống nước [ở suối].", "[Trên cây gạo], chim chóc ríu rít.", "Đàn voi sống [trong rừng sâu].",
              "Bé Lan ngồi đọc sách [dưới gốc cây]."],
            "Khi nào?": ["[Mùa xuân], cây gạo nở hoa đỏ rực.", "[Sáng sớm], đàn chim bay đi kiếm mồi.",
              "Chúng em đi cắm trại [vào chủ nhật tuần trước].", "[Tối nay], cả nhà em đi xem phim."]
          }
        },
        "t2-bai-9-12": {
          label: "l/n, hỏi/ngã, iu/ưu · Đồng nghĩa · Bằng gì?", icon: "🍎", source: "kntt", unit: "Tập 2 · Bài 9–12",
          questionTypes: ["spell-fill", "word-meaning", "question-part", "punctuation"],
          marks: [":", ".", "?"],
          spelling: ["quả {l|n|nh}ựu", "{n|l|nh}ăm cánh", "{n|l|nh}ở hoa", "{bụ|bũ|bủ} bẫm", "{khoẻ|khoẽ|khoé} khoắn", "{phẳng|phẵng|phắng} phiu",
            "{nghĩ|nghỉ|nghị} ngợi", "{vẫy|vẩy|vấy} vùng", "h{iu|ưu|iêu} hiu", "s{ưu|iu|ươu} tập", "l{iu|ưu|iêu} riu"],
          synonyms: [["chăm chỉ", "cần cù"], ["kiên nhẫn", "kiên trì"], ["to lớn", "khổng lồ"], ["vui vẻ", "vui tươi"], ["nhỏ bé", "bé nhỏ"]],
          questionParts: {
            "Bằng gì?": ["Cái túi này được làm [bằng giấy].", "Bạn nhỏ đánh răng [bằng bàn chải].", "Cô giáo viết bài [bằng phấn trắng].",
              "Bà đan chiếc khăn [bằng len].", "Em đi học [bằng xe đạp]."],
            "Ở đâu?": ["Mèo nằm sưởi nắng [bên cửa sổ]."],
            "Khi nào?": ["[Hằng sáng], ông em tập thể dục."]
          },
          punctuation: ["Cô giáo dặn cả lớp{:} ngày mai mang theo bút màu.", "Ông em có nhiều dụng cụ làm vườn{:} cuốc, xẻng, kéo, bình tưới.",
            "Bạn Lan có ba sở thích{:} đọc sách, vẽ tranh và hát.", "Bạn có thích tập thể dục buổi sáng không{?}", "Thỏ con mang quả hồng về cho bà{.}"]
        },
        "t2-bai-13-16": {
          label: "s/x, v/d, r/d/gi · Câu hỏi, câu kể", icon: "📱", source: "kntt", unit: "Tập 2 · Bài 13–16",
          questionTypes: ["spell-fill", "sentence-purpose", "punctuation"],
          marks: [".", "?", "!"],
          spelling: ["cá {s|x|ch}ấu", "{x|s|ch}ót xa", "{x|s|ch}ấu xí", "cái {x|s|ch}ẻng", "cái {v|d|r}í", "con {v|d|r}ịt", "{v|d|r}ất vả",
            "quả {d|v|r}âu", "{d|v|gi}ữ dằn", "{d|v|gi}ân tộc", "{r|d|gi}án cá", "con {gi|d|r}án", "{d|r|gi}án tem"],
          purposes: {
            ke: ["Các bạn học sinh nói chuyện lễ phép với thầy cô.", "An và Minh đang gọi điện thoại cho nhau.",
              "Mèo con đi câu cá bên bờ sông.", "Bác thợ rèn làm việc rất vất vả."],
            hoi: ["Bạn đang làm gì đấy?", "Ngày như thế nào là đẹp?", "Cháu đã biết phi ngựa chưa?", "Ai đang gọi điện thoại cho tớ thế?",
              "Bạn có muốn học nghề mộc không?"]
          },
          punctuation: ["A lô, ai đấy ạ{?}", "Tớ là Minh đây{.}", "Bao giờ bạn về quê{?}", "Mèo con ngồi câu cá bên hồ{.}", "Bạn có khoẻ không{?}"]
        },
        "t2-bai-17-20": {
          label: "ch/tr, ươc/ươt · Đồng nghĩa, so sánh · Câu cảm, khiến", icon: "⛰️", source: "kntt", unit: "Tập 2 · Bài 17–20",
          questionTypes: ["spell-fill", "word-meaning", "comparison", "pick-comparison", "sentence-purpose"],
          spelling: ["nắng {ch|tr|th}iều", "thuỷ {tr|ch|th}iều", "{ch|tr|th}e chở", "{tr|ch|th}ở thành", "{ch|tr|th}ở hàng",
            "đi ng{ược|ượt|ực} về xuôi", "đi tr{ước|ướt|ức} về sau", "non xanh n{ước|ướt|ức} biếc", "v{ượt|ược|ựt} núi băng rừng"],
          synonyms: [["im lặng", "yên tĩnh"], ["đất nước", "non sông"], ["nổi tiếng", "lừng danh"], ["vui mừng", "hân hoan"],
            ["mênh mông", "bao la"], ["chăm chỉ", "siêng năng"]],
          comparisons: ["{Dòng sông} uốn lượn như {dải lụa}.", "{Ngọn núi} sừng sững như {người khổng lồ}.", "{Mặt hồ} phẳng lặng như {tấm gương}.",
            "{Ruộng bậc thang} như {những bậc cầu thang khổng lồ}.", "{Nước sông Hương} xanh biếc như {ngọc}.", "{Đất nước ta} cong cong như {chữ S}."],
          purposes: {
            ke: ["Sông Hương chảy qua thành phố Huế.", "Hà Nội là thủ đô của Việt Nam."],
            cam: ["Vịnh Hạ Long đẹp quá!", "Chao ôi, núi quê tôi hùng vĩ thật!", "Ôi, sông Hương thơ mộng làm sao!"],
            khien: ["Các em hãy giữ gìn tiếng Việt trong sáng!", "Chúng mình cùng hát bài Quốc ca nào!", "Đừng vứt rác xuống dòng sông nhé!"]
          }
        },
        "t2-bai-21-24": {
          label: "s/x, ch/tr · Dấu câu trong lời nói · 4 kiểu câu", icon: "🛖", source: "kntt", unit: "Tập 2 · Bài 21–24",
          questionTypes: ["spell-fill", "sentence-purpose", "punctuation"],
          marks: [":", "?", "!", "."],
          spelling: ["{s|x|ch}ơ lược", "{s|x|ch}ơ đồ", "{x|s|ch}ơ xác", "{x|s|ch}ơ dừa", "{x|s|ch}ơ mướp",
            "{ch|tr|th}ú ý", "chăm {ch|tr|th}ú", "{tr|ch|th}ú ẩn", "hỗ {tr|ch|th}ợ", "hội {ch|tr|th}ợ", "{tr|ch|th}ợ giúp"],
          purposes: {
            ke: ["Nhà rông là ngôi nhà chung của buôn làng.", "Hai Bà Trưng là những nữ anh hùng."],
            hoi: ["Nhà rông dùng để làm gì?", "Hội Lim diễn ra vào mùa nào?"],
            cam: ["Ôi, mái nhà rông cao vút quá!", "Chà, lễ hội vui quá!"],
            khien: ["Các cháu hãy học thật giỏi nhé!", "Bạn kể cho tớ nghe chuyện Hai Bà Trưng đi!"]
          },
          punctuation: ["Cô giáo hỏi{:} “Hôm nay ai trực nhật?”", "Mẹ dặn{:} “Con nhớ đội mũ nhé!”", "Bạn Nam reo lên{:} “A, mưa rồi!”",
            "Bé hỏi mẹ: “Nhà rông dùng để làm gì{?}”", "Ông bảo: “Cháu ngoan lắm{!}”", "Bác hỏi: “Chú được mấy cháu{?}”"]
        },
        "t2-bai-25-28": {
          label: "r/d/gi · Dấu hai chấm, dấu phẩy · Để làm gì?", icon: "🤖", source: "kntt", unit: "Tập 2 · Bài 25–28",
          questionTypes: ["spell-fill", "question-part", "sentence-purpose", "punctuation"],
          marks: [":", ",", "."],
          spelling: ["{r|d|gi}ành mạch", "{d|r|gi}ành dụm", "tranh {gi|r|d}ành", "{gi|r|d}ành chiến thắng", "{r|d|gi}ác thải",
            "{d|r|gi}ọn dẹp", "{gi|d|r}ảm bớt", "{r|d|gi}ừng xanh", "quàng kh{ăn|ăng|ân}", "biêng b{iếc|iết|ếch}"],
          questionParts: {
            "Để làm gì?": ["Rô-bốt được tạo ra [để giúp đỡ con người].", "Em tắt điện [để tiết kiệm năng lượng].",
              "Chúng em trồng cây [để Trái Đất thêm xanh].", "Bác sĩ ở lại vùng biển [để chữa bệnh cho người nghèo]."],
            "Vì sao?": ["[Vì trời mưa], trận đấu phải hoãn lại.", "Cây héo [vì thiếu nước]."]
          },
          purposes: {
            ke: ["Bà nhờ cháu đi chợ mua tương."],
            hoi: ["Bà ơi, bát nào đựng tương?"],
            cam: ["Trời, nước hồ trong xanh quá!"],
            khien: ["Cháu mua giúp bà một chai nước mắm nhé!", "Chúng ta hãy bỏ rác đúng nơi quy định!"]
          },
          punctuation: ["Rô-bốt có thể làm nhiều việc{:} quét nhà, nấu ăn, trông em.", "Ở Ô-lim-pích có nhiều môn thể thao{:} bơi, chạy, nhảy xa.",
            "Em làm nhiều việc để bảo vệ Trái Đất{:} tắt điện, tiết kiệm nước, trồng cây.", "Bà mua tương{,} mắm và muối.",
            "Trái Đất có biển{,} sông, núi và rừng.", "Chúng ta không xả rác{,} không chặt phá rừng."]
        },
        "t2-bai-29-30": {
          label: "Ôn tập cuối năm", icon: "🌍", source: "kntt", unit: "Tập 2 · Bài 29–30",
          questionTypes: ["spell-fill", "word-meaning", "comparison", "question-part", "sentence-purpose", "punctuation"],
          marks: [".", "?", "!", ",", ":"],
          spelling: ["{s|x|ch}a mạc", "đại {d|r|gi}ương", "{l|n|nh}ãng phí", "{ch|tr|th}ặt phá", "túi {n|l|nh}i lông",
            "{ngh|ng|nh}iên cứu", "{ch|tr|th}ăm sóc", "{x|s|ch}anh tươi"],
          antonyms: [["giữ gìn", "phá hoại"], ["sạch sẽ", "bẩn thỉu"], ["tiết kiệm", "lãng phí"], ["rộng", "hẹp"]],
          synonyms: [["bảo vệ", "giữ gìn"]],
          comparisons: ["{Trái Đất} tròn như {quả bóng}.", "{Rừng xanh} như {lá phổi của Trái Đất}.", "{Đại dương} xanh thẳm như {bầu trời}."],
          questionParts: {
            "Ở đâu?": ["Bác sĩ Y-éc-xanh sống [ở Nha Trang]."],
            "Để làm gì?": ["Chúng em nhặt rác [để giữ sạch sân trường]."],
            "Khi nào?": ["[Ngày mai], lớp em đi trồng cây."]
          },
          purposes: {
            ke: ["Trái Đất là ngôi nhà chung của chúng ta."],
            hoi: ["Chúng ta cần làm gì để bảo vệ Trái Đất?"],
            cam: ["Ôi, khu rừng này xanh mát quá!"],
            khien: ["Các bạn đừng xả rác bừa bãi nhé!"]
          },
          punctuation: ["Em yêu những cánh rừng{,} dòng sông và biển cả.", "Ôi, bầu trời trong xanh quá{!}",
            "Bạn đã làm gì cho Trái Đất hôm nay{?}", "Trên Trái Đất có nhiều loài vật{:} hổ, voi, cá heo, chim cánh cụt."]
        }
      }


    },
    "lop-4": {
      label: "Lớp 4",
      color: "#e76f51",
      topics: {
        "t1-danh-tu": {
          label: "Danh từ", icon: "📚", source: "kntt", unit: "Tập 1 · Bài 1, 5",
          questionTypes: ["noun-group", "odd-word", "word-in-sentence", "fill-word"],
          nouns: {
            nguoi: ["bác sĩ", "học sinh", "ông nội", "ca sĩ"],
            convat: ["chim sẻ", "cá chép", "con trâu", "con ong"],
            dovat: ["thước kẻ", "cái trống", "quyển vở", "xe đạp"],
            cay: ["cây bàng", "hoa hồng", "khóm tre", "cây lúa"],
            hientuong: ["cơn mưa", "cơn bão", "cầu vồng", "sấm sét"],
            thoigian: ["buổi sáng", "mùa hè", "hôm qua", "tháng ba"]
          },
          askClasses: ["sv"],
          taggedSentences: ["{sv:Dòng sông} {hd:chảy} {dd:êm đềm}.", "{sv:Vầng trăng} {dd:tròn} {hd:toả} ánh sáng xuống sân.",
            "{sv:Cơn gió} {hd:thổi} {dd:mát rượi}.", "Bé {hd:vẽ} {sv:ngôi nhà} {dd:xinh xắn}.",
            "{sv:Học sinh} {hd:xếp hàng} {dd:ngay ngắn}.", "Mẹ {hd:cắm} {sv:hoa hồng} {dd:đỏ thắm} vào lọ.",
            "{sv:Con thuyền} {dd:nhỏ bé} {hd:lướt} trên mặt hồ.", "Ông {hd:kể} cho em nghe những {sv:câu chuyện} {dd:thú vị}.",
            "{sv:Mùa xuân} {hd:đến}, cây cối {dd:xanh tươi}.", "Chú thợ {hd:xây} {sv:bức tường} {dd:vững chắc}."],
          fillWords: [
            { t: "{Cầu vồng|Sấm|Gió} bảy sắc hiện ra sau cơn mưa.", why: "Hiện tượng có bảy sắc màu là cầu vồng." },
            { t: "{Gió|Nắng|Sương} thổi làm lá cây bay xào xạc.", why: "Chỉ có gió mới thổi." },
            { t: "{Sấm|Nắng|Sương} nổ đùng đoàng làm em bé giật mình.", why: "Hiện tượng phát ra tiếng nổ là sấm." },
            { t: "{Bác sĩ|Thợ xây|Phi công} khám bệnh cho mọi người.", why: "Người khám bệnh là bác sĩ." },
            { t: "{Bác nông dân|Cô ca sĩ|Chú phi công} gặt lúa trên cánh đồng.", why: "Gặt lúa là việc của bác nông dân." },
            { t: "Em dùng {thước kẻ|cục tẩy|hộp bút} để đo chiều dài quyển vở.", why: "Đồ vật dùng để đo độ dài là thước kẻ." },
            { t: "{Mùa đông|Mùa hè|Mùa thu} đến, trời rét buốt, ai cũng mặc áo thật ấm.", why: "Mùa có trời rét buốt là mùa đông." },
            { t: "{Đàn ong|Đàn bò|Đàn cá} bay đi hút mật hoa.", why: "Con vật biết bay và hút mật hoa là ong." }
          ]
        },
        "t1-danh-tu-rieng": {
          label: "Danh từ chung, danh từ riêng", icon: "🗺️", source: "kntt", unit: "Tập 1 · Bài 3",
          questionTypes: ["word-group", "quiz"],
          groupSets: [{ prompt: "Từ này thuộc nhóm nào?", groups: {
            "Danh từ riêng chỉ người": ["Kim Đồng", "Võ Thị Sáu", "Trần Quốc Toản", "Nguyễn Hiền", "Lê Lợi"],
            "Danh từ riêng chỉ địa danh": ["Hà Nội", "Đà Nẵng", "Sa Pa", "Hạ Long", "Việt Nam"],
            "Danh từ chung": ["thành phố", "học sinh", "dòng sông", "ngọn núi", "đất nước"]
          } }],
          quiz: [
            { q: "Cách viết nào đúng?", answer: "Nguyễn Thị Minh Khai", wrong: ["Nguyễn thị Minh Khai", "nguyễn Thị Minh Khai"], why: "Tên người Việt Nam viết hoa chữ cái đầu của mọi tiếng." },
            { q: "Cách viết nào đúng?", answer: "Lương Thế Vinh", wrong: ["Lương thế Vinh", "Lương thế vinh"], why: "Tên người Việt Nam viết hoa chữ cái đầu của mọi tiếng." },
            { q: "Cách viết nào đúng?", answer: "Trần Hưng Đạo", wrong: ["Trần hưng đạo", "Trần Hưng đạo"], why: "Tên người Việt Nam viết hoa chữ cái đầu của mọi tiếng." },
            { q: "Cách viết nào đúng?", answer: "Hải Phòng", wrong: ["Hải phòng", "hải phòng"], why: "Hải Phòng là tên riêng của một thành phố, viết hoa cả hai tiếng." },
            { q: "Cách viết nào đúng?", answer: "sông Bạch Đằng", wrong: ["sông Bạch đằng", "sông bạch đằng"], why: "“sông” là danh từ chung nên không viết hoa, “Bạch Đằng” là tên riêng nên viết hoa cả hai tiếng." },
            { q: "Cách viết nào đúng?", answer: "núi Bà Đen", wrong: ["núi bà đen", "núi Bà đen"], why: "“núi” là danh từ chung, “Bà Đen” là tên riêng nên viết hoa cả hai tiếng." },
            { q: "Cách viết nào đúng?", answer: "hồ Hoàn Kiếm", wrong: ["hồ Hoàn kiếm", "hồ hoàn kiếm"], why: "“hồ” là danh từ chung, “Hoàn Kiếm” là tên riêng nên viết hoa cả hai tiếng." },
            { q: "Cách viết nào đúng?", answer: "tỉnh Lào Cai", wrong: ["tỉnh Lào cai", "tỉnh lào cai"], why: "“tỉnh” là danh từ chung, “Lào Cai” là tên riêng nên viết hoa cả hai tiếng." },
            { q: "Từ nào trong câu là danh từ riêng?", text: "Mùa hè, cả nhà Lan đi tắm biển.", answer: "Lan", wrong: ["mùa hè", "biển"], why: "“Lan” là tên riêng của một người. “mùa hè”, “biển” là danh từ chung." },
            { q: "Từ nào trong câu là danh từ riêng?", text: "Thủ đô của nước ta là Hà Nội.", answer: "Hà Nội", wrong: ["thủ đô", "nước"], why: "“Hà Nội” là tên riêng của một thành phố. “thủ đô”, “nước” là danh từ chung." },
            { q: "Từ nào trong câu là danh từ riêng?", text: "Dòng sông Hương chảy qua thành phố.", answer: "Hương", wrong: ["dòng sông", "thành phố"], why: "“Hương” là tên riêng của dòng sông. “dòng sông”, “thành phố” là danh từ chung." },
            { q: "Từ nào trong câu là danh từ riêng?", text: "Chú mèo nhà em tên là Mướp.", answer: "Mướp", wrong: ["chú mèo", "nhà"], why: "“Mướp” là tên riêng đặt cho một con mèo nên được viết hoa." },
            { q: "Từ nào trong câu là danh từ riêng?", text: "Anh Kim Đồng làm liên lạc cho bộ đội.", answer: "Kim Đồng", wrong: ["liên lạc", "bộ đội"], why: "“Kim Đồng” là tên riêng của một người." },
            { q: "Từ nào trong câu là danh từ chung?", text: "Phan-xi-păng là ngọn núi cao nhất Việt Nam.", answer: "ngọn núi", wrong: ["Phan-xi-păng", "Việt Nam"], why: "“ngọn núi” gọi chung mọi ngọn núi nên là danh từ chung. Hai từ kia là tên riêng." },
            { q: "Từ nào trong câu là danh từ chung?", text: "Lê Lợi là vị anh hùng quê ở Thanh Hoá.", answer: "anh hùng", wrong: ["Lê Lợi", "Thanh Hoá"], why: "“anh hùng” gọi chung nhiều người nên là danh từ chung. Hai từ kia là tên riêng." },
            { q: "Từ nào trong câu là danh từ chung?", text: "Bạn Minh vừa chuyển từ Huế đến.", answer: "bạn", wrong: ["Minh", "Huế"], why: "“bạn” là từ gọi chung nên là danh từ chung. “Minh”, “Huế” là tên riêng." },
            { q: "Danh từ riêng được viết như thế nào?", answer: "Luôn được viết hoa", wrong: ["Chỉ viết hoa ở đầu câu", "Không bao giờ viết hoa"], why: "Danh từ riêng là tên của một người, một vật cụ thể nên luôn được viết hoa, đứng ở đâu cũng vậy." }
          ]
        },
        "t1-ten-co-quan": {
          label: "Viết tên cơ quan, tổ chức", icon: "🏫", source: "kntt", unit: "Tập 1 · Bài 7 + Tập 2 · Bài 23",
          questionTypes: ["agency-name", "agency-parts", "word-group"],
          agencies: ["Trường | Tiểu học | Kim Đồng", "Trường | Mầm non | Hoa Sen", "Trường | Trung học cơ sở | Nguyễn Du",
            "Trường | Đại học | Sư phạm | Hà Nội", "Trường | Đại học | Y | Hà Nội", "Trường | Tiểu học | Lê Văn Tám", "Bệnh viện | Mắt | Trung ương",
            "Bảo tàng | Dân tộc học | Việt Nam", "Thư viện | Quốc gia | Việt Nam", "Đài | Truyền hình | Việt Nam",
            "Hội | Chữ thập đỏ | Việt Nam", "Nhà xuất bản | Giáo dục | Việt Nam", "Nhà hát | Múa rối | Thăng Long", "Cung | Thiếu nhi | Hà Nội",
            "Nhà xuất bản | Kim Đồng", "Nhà hát | Tuổi trẻ", "Bộ | Y tế", "Nhà xuất bản | Trẻ", "Trường | Đại học | Dược | Hà Nội"],
          groupSets: [{ prompt: "Đây là tên gì?", groups: {
            "Tên người": ["Nguyễn Du", "Lê Văn Tám", "Hồ Xuân Hương", "Chu Văn An"],
            "Tên địa lí": ["Thăng Long", "Cần Thơ", "Trường Sa", "Nha Trang"],
            "Tên cơ quan, tổ chức": ["Bộ Quốc phòng", "Hội Nông dân Việt Nam", "Nhà hát Lớn Hà Nội", "Trường Tiểu học Ba Đình"]
          } }]
        },
        "t1-dong-tu": {
          label: "Động từ", icon: "🏃", source: "kntt", unit: "Tập 1 · Bài 9, 11, 13",
          questionTypes: ["word-group", "word-in-sentence", "odd-word", "fill-word"],
          words: { sv: ["cánh diều", "sân trường", "bạn bè"], hd: ["nhảy dây", "leo trèo", "bơi lội"], dd: ["dũng cảm", "mềm mại", "rực rỡ"] },
          groupSets: [{ prompt: "Động từ này chỉ gì?", groups: {
            "Hoạt động di chuyển": ["chạy", "bò", "bơi", "leo"],
            "Tình cảm, cảm xúc": ["yêu", "ghét", "nhớ", "lo lắng"],
            "Hoạt động nói năng": ["kể", "hỏi", "trả lời", "gọi"]
          } }],
          askClasses: ["hd"],
          taggedSentences: ["{sv:Đàn cá} {dd:nhỏ xíu} {hd:bơi} dưới hồ.", "Bà {hd:quét} {sv:sân} {dd:sạch sẽ}.", "{sv:Em bé} {hd:ngủ} {dd:ngon lành} trong nôi.",
            "Bố {hd:trồng} {sv:cây cam} {dd:xanh tốt} sau nhà.", "{sv:Chim én} {hd:bay} {dd:nhanh} trên trời.", "Cả lớp {hd:lắng nghe} {sv:câu chuyện} {dd:cảm động}.",
            "Em {hd:nhớ} {sv:ngôi trường} {dd:cũ}.", "{sv:Chú khỉ} {dd:tinh nghịch} {hd:leo} lên cây.", "Chị {hd:gấp} {sv:chiếc áo} {dd:trắng}.", "{sv:Mẹ} {hd:nấu} nồi canh {dd:thơm phức}."],
          fillWords: [
            { t: "Con rùa {bò|bay|nhảy} chậm chạp trên bãi cát.", why: "Rùa di chuyển bằng cách bò." },
            { t: "Đàn chim {bay|bơi|bò} về tổ khi trời tối.", why: "Chim di chuyển trên trời bằng cách bay." },
            { t: "Chú thỏ {nhảy|bơi|bay} qua bụi cỏ.", why: "Thỏ di chuyển bằng cách nhảy." },
            { t: "Đi học xa, chị rất {nhớ|ghét|sợ} bố mẹ và mong sớm về nhà.", why: "Xa người thân và mong về gặp là tình cảm nhớ." },
            { t: "Nam {xin lỗi|cảm ơn|khen} cô giáo vì đã đi học muộn.", why: "Khi làm sai, ta xin lỗi." },
            { t: "Em {cảm ơn|xin lỗi|trách} bác bảo vệ vì bác đã giúp em.", why: "Khi được giúp đỡ, ta cảm ơn." },
            { t: "Bác thợ mộc đang {bào|nấu|khâu} tấm gỗ cho nhẵn.", why: "Bào là việc làm cho gỗ nhẵn." },
            { t: "Bà {khâu|cưa|nấu} lại chiếc áo bị rách.", why: "Áo rách thì dùng kim chỉ để khâu." },
            { t: "Bạn Mai {giơ|đá|ngồi} tay xin phát biểu.", why: "Muốn phát biểu, ta giơ tay." },
            { t: "Trời tối, mẹ {bật|tắt|rửa} đèn cho sáng nhà.", why: "Muốn nhà sáng thì bật đèn." }
          ]
        },
        "t1-tu-dien": {
          label: "Dùng từ điển", icon: "📖", source: "kntt", unit: "Tập 1 · Bài 15",
          questionTypes: ["dict-order", "quiz"],
          dictGroups: [["cá", "bàn", "dê"], ["ong", "áo", "ếch"], ["lá", "hoa", "kẹo"], ["quê", "mây", "nắng"], ["cua", "ca", "chim"],
            ["bò", "ba", "bé"], ["túi", "tai", "tim"], ["nụ", "nai", "nho"], ["đồi", "đá", "đèn"], ["gió", "gà", "ghế"], ["sông", "sao", "sen"], ["vở", "tay", "xe"]],
          quiz: [
            { q: "Từ điển dùng để làm gì?", answer: "Tra nghĩa của từ", wrong: ["Tính toán các con số", "Xem dự báo thời tiết"], why: "Từ điển giúp ta tìm hiểu nghĩa của từ và cách dùng từ." },
            { q: "Ý nào nêu đúng công dụng của từ điển?", answer: "Cho biết từ thuộc loại nào", wrong: ["Cho biết đường đi", "Cho biết giờ học"], why: "Trong từ điển, sau mỗi từ có ghi từ đó là danh từ, động từ hay tính từ." },
            { q: "Các từ trong từ điển được xếp theo thứ tự nào?", answer: "Theo bảng chữ cái", wrong: ["Từ ngắn đến từ dài", "Từ dễ đến từ khó"], why: "Từ điển xếp từ theo thứ tự bảng chữ cái để ta tìm cho nhanh." },
            { q: "Muốn tra từ “hoang vu”, em tìm ở phần chữ nào trước?", answer: "Chữ H", wrong: ["Chữ V", "Chữ O"], why: "Ta tìm theo chữ cái đầu tiên của từ: “hoang vu” bắt đầu bằng chữ H." },
            { q: "Muốn tra từ “kiên trì”, em tìm ở phần chữ nào trước?", answer: "Chữ K", wrong: ["Chữ T", "Chữ C"], why: "Ta tìm theo chữ cái đầu tiên của từ: “kiên trì” bắt đầu bằng chữ K." },
            { q: "Muốn tra từ “cheo leo”, em tìm ở phần chữ nào trước?", answer: "Chữ C", wrong: ["Chữ L", "Chữ H"], why: "“cheo leo” bắt đầu bằng chữ C, rồi mới tới chữ h." },
            { q: "Trong từ điển, chữ viết tắt “d.” sau một từ cho biết điều gì?", answer: "Từ đó là danh từ", wrong: ["Từ đó rất dài", "Từ đó bắt đầu bằng chữ d"], why: "Nhiều từ điển viết tắt: d. là danh từ, đg. là động từ, t. là tính từ." },
            { q: "Trong từ điển, chữ viết tắt “đg.” sau một từ cho biết điều gì?", answer: "Từ đó là động từ", wrong: ["Từ đó là danh từ", "Từ đó đã cũ"], why: "Nhiều từ điển viết tắt: d. là danh từ, đg. là động từ, t. là tính từ." },
            { q: "“Bao la” nghĩa là gì?", answer: "Rộng lớn, không thấy giới hạn", wrong: ["Rất cao và nhọn", "Rất ồn ào"], why: "Bao la nghĩa là rộng lớn đến mức không thấy giới hạn: biển cả bao la." },
            { q: "“Cheo leo” nghĩa là gì?", answer: "Cao, dốc, dễ ngã", wrong: ["Bằng phẳng, dễ đi", "Đông người qua lại"], why: "Cheo leo nghĩa là cao và không có chỗ bám vững, dễ ngã: vách đá cheo leo." },
            { q: "“Hoang vu” nghĩa là gì?", answer: "Vắng vẻ, chưa có người ở", wrong: ["Đông vui, nhộn nhịp", "Sạch sẽ, gọn gàng"], why: "Hoang vu nghĩa là bỏ không, chưa có bàn tay con người: khu rừng hoang vu." },
            { q: "“Tí hon” nghĩa là gì?", answer: "Rất nhỏ bé", wrong: ["Rất thông minh", "Rất nhanh nhẹn"], why: "Tí hon nghĩa là hết sức nhỏ bé: chú bé tí hon." },
            { q: "“Kiên trì” nghĩa là gì?", answer: "Bền bỉ, không bỏ dở", wrong: ["Vội vàng, hấp tấp", "Hay quên"], why: "Kiên trì nghĩa là làm đến cùng, không bỏ dở dù khó khăn." }
          ]
        },
        "t1-nhan-hoa": {
          label: "Nhân hoá", icon: "🌞", source: "kntt", unit: "Tập 1 · Bài 17, 19",
          questionTypes: ["pick-personify", "personify-way", "personify-what", "fill-word"],
          personified: {
            goi: ["[Bác gà trống] gáy vang khắp xóm.", "[Chị ong] bay từ bông hoa này sang bông hoa khác.",
              "[Cô gió] thổi mát cả cánh đồng.", "[Ông mặt trời] mọc sau dãy núi.",
              "[Anh dế mèn] gáy trong đám cỏ.", "[Cậu chim sẻ] đậu trên cành cây."],
            ta: ["Những vì sao [nháy mắt tinh nghịch] trên bầu trời.", "Cây bàng [dang tay che mát] sân trường.",
              "Mặt trời [đi ngủ] sau dãy núi.", "Luỹ tre [đứng canh] cho xóm làng.",
              "Hoa hồng [khoe áo mới] trong nắng sớm.", "Hàng liễu [soi gương, chải tóc] bên hồ."],
            noi: ["[Trăng ơi], trăng có theo em về nhà không?", "[Gió ơi], hãy thổi thật mát nhé!",
              "[Mèo con ơi], đừng buồn nữa nhé!", "[Bút chì ơi], hôm nay chúng mình cùng vẽ nhé!",
              "[Mưa ơi], hãy tạnh nhanh để tớ đi chơi nào!", "[Cây bưởi ơi], mau ra quả ngọt cho bà nhé!"]
          },
          notPersonified: ["Mặt trời mọc ở phía đông.", "Đàn ong bay quanh vườn hoa.", "Con mèo nằm ngủ bên bếp.",
            "Cây bàng rụng lá vào mùa đông.", "Dòng suối chảy qua khu rừng.", "Những vì sao sáng lấp lánh trên bầu trời.",
            "Gió thổi làm lá cây rung rinh.", "Hoa hồng nở đỏ thắm trong vườn.", "Con gà trống có bộ lông nhiều màu.", "Mưa rơi trên mái nhà."],
          personifiedThings: ["{Chị gió} nô đùa, thổi {lá khô} bay khắp {sân trường}.", "{Hàng cau} vẫy tay trong gió, toả bóng xuống {mái nhà} và {giếng nước}.",
            "{Bác đồng hồ} trên {bức tường} nhắc em cất {quyển vở} vào cặp.", "{Mặt trời} tỉnh giấc, rọi nắng xuống {dòng sông} và {cánh đồng}.",
            "{Cái trống} buồn bã nằm im bên {cửa sổ}, cạnh {bộ bàn ghế} cũ.", "{Anh ếch} ngồi trên {lá sen}, say sưa hát dưới {cơn mưa}.",
            "{Cô mây} mặc áo trắng, bay qua {ngọn núi} và {khu rừng}.", "{Bông cúc} mỉm cười bên {hàng rào}, cạnh {gốc cau}."],
          fillPrompt: "Chọn từ ngữ để câu có hình ảnh nhân hoá",
          fillWords: [
            { t: "Những vì sao {thì thầm trò chuyện|sáng lấp lánh|hiện ra rất nhiều} trên bầu trời.", why: "Thì thầm trò chuyện là hoạt động của người." },
            { t: "Cây đa {dang tay ôm|mọc cạnh|cao hơn} ngôi đình cũ.", why: "Dang tay ôm là hoạt động của người." },
            { t: "{Bác|Con|Đàn} trâu gặm cỏ ngoài đồng.", why: "“Bác” là từ dùng để gọi người." },
            { t: "{Chị|Con|Đàn} bướm bay quanh khóm hoa.", why: "“Chị” là từ dùng để gọi người." },
            { t: "Cơn gió {đùa nghịch|thổi mạnh|thổi nhẹ} trên mái tóc em.", why: "Đùa nghịch là hoạt động của người." },
            { t: "Chiếc lá vàng {tạm biệt|rơi khỏi|lìa khỏi} cành cây.", why: "Tạm biệt là lời nói, hoạt động của người." },
            { t: "Đám mây trắng {thong thả dạo chơi|trôi rất chậm|bay rất cao} trên bầu trời.", why: "Thong thả dạo chơi là hoạt động của người." },
            { t: "Mầm cây {vươn vai thức dậy|nhú lên|mọc lên} sau cơn mưa xuân.", why: "Vươn vai thức dậy là hoạt động của người." }
          ]
        },
        "t1-tinh-tu": {
          label: "Tính từ", icon: "🎨", source: "kntt", unit: "Tập 1 · Bài 21, 23",
          questionTypes: ["word-group", "word-in-sentence", "odd-word", "fill-word"],
          words: { sv: ["bầu trời", "chiếc lá", "con đường"], hd: ["vẽ tranh", "nghe nhạc", "đánh đàn"], dd: ["trong veo", "chăm chỉ", "nhẹ nhàng"] },
          groupSets: [{ prompt: "Tính từ này chỉ đặc điểm gì?", groups: {
            "Màu sắc": ["xanh", "tím biếc", "đỏ rực", "vàng"],
            "Hình dáng, kích thước": ["tròn", "cao", "nhỏ xíu", "vuông vắn"],
            "Âm thanh": ["ồn ào", "du dương", "rì rào", "líu lo"],
            "Hương vị": ["ngọt", "chua", "cay", "thơm ngát"]
          } }],
          askClasses: ["dd"],
          taggedSentences: ["{sv:Bản nhạc} {hd:vang lên} {dd:du dương}.", "{sv:Dòng suối} {dd:trong vắt} {hd:chảy} qua làng.", "Em {hd:ăn} {sv:quả xoài} {dd:chín vàng}.",
            "{sv:Chú rùa} {hd:đi} {dd:chậm chạp}.", "Bà {hd:kể} {sv:chuyện} rất {dd:hay}.", "{sv:Cánh diều} {dd:sặc sỡ} {hd:bay} trên cao.",
            "Bạn Hà {hd:viết} {sv:chữ} {dd:đẹp}.", "{sv:Đoàn tàu} {dd:dài} {hd:chạy} qua cầu.", "Mẹ {hd:mua} {sv:chiếc cặp} {dd:mới}.", "{sv:Mặt trời} {dd:đỏ rực} {hd:lặn} sau núi."],
          fillWords: [
            { t: "Quả chanh rất {chua|ngọt|mặn}.", why: "Vị của quả chanh là chua." },
            { t: "Nước biển có vị {mặn|ngọt|cay}.", why: "Nước biển có nhiều muối nên mặn." },
            { t: "Quả ớt chín có vị {cay|chua|ngọt}, ăn vào phải hít hà.", why: "Ăn ớt phải hít hà vì cay." },
            { t: "Con sên bò rất {chậm|nhanh|cao}.", why: "Sên di chuyển chậm." },
            { t: "Hươu cao cổ có cái cổ rất {dài|ngắn|tròn}, ăn được lá trên ngọn cây.", why: "Ăn được lá trên ngọn cây vì cổ dài." },
            { t: "Đêm khuya, xóm nhỏ {yên tĩnh|ồn ào|náo nhiệt}, ai cũng đã ngủ.", why: "Mọi người ngủ hết nên xóm yên tĩnh." },
            { t: "Giờ ra chơi, sân trường {ồn ào|vắng lặng|yên ắng} tiếng cười đùa.", why: "Có nhiều tiếng cười đùa thì ồn ào." },
            { t: "Hòn đá {cứng|mềm|xốp} nên đập mãi không vỡ.", why: "Đập mãi không vỡ vì đá cứng." },
            { t: "Chiếc gối bông {mềm mại|cứng cáp|nhọn hoắt} làm em ngủ rất ngon.", why: "Gối bông thì mềm mại." },
            { t: "Bạn Tú rất {dũng cảm|nhút nhát|lười biếng}, dám nhảy xuống cứu em nhỏ.", why: "Dám cứu người là dũng cảm." }
          ]
        },
        "t1-muc-do": {
          label: "Mức độ của tính từ", icon: "🌡️", source: "kntt", unit: "Tập 1 · Bài 25",
          questionTypes: ["word-group", "quiz", "fill-word"],
          groupSets: [{ prompt: "Từ ngữ này chỉ đặc điểm ở mức độ nào?", groups: {
            "Mức độ nhẹ": ["hơi chua", "trăng trắng", "tim tím", "hơi nhanh", "đo đỏ"],
            "Mức độ bình thường": ["chua", "trắng", "cao", "nhanh", "đỏ"],
            "Mức độ cao": ["rất chua", "trắng tinh", "cao vút", "nhanh quá", "đỏ rực"]
          } }],
          quiz: [
            { q: "Dòng nào xếp theo mức độ tăng dần?", answer: "hơi cao – cao – rất cao", wrong: ["rất cao – cao – hơi cao", "cao – hơi cao – rất cao"], why: "“hơi” chỉ mức độ nhẹ, “rất” chỉ mức độ cao." },
            { q: "Dòng nào xếp theo mức độ tăng dần?", answer: "trăng trắng – trắng – trắng tinh", wrong: ["trắng tinh – trắng – trăng trắng", "trắng – trăng trắng – trắng tinh"], why: "“trăng trắng” là hơi trắng, “trắng tinh” là rất trắng." },
            { q: "Dòng nào xếp theo mức độ tăng dần?", answer: "xanh xanh – xanh – xanh ngắt", wrong: ["xanh ngắt – xanh xanh – xanh", "xanh – xanh ngắt – xanh xanh"], why: "“xanh xanh” là hơi xanh, “xanh ngắt” là rất xanh." },
            { q: "Dòng nào xếp theo mức độ tăng dần?", answer: "hơi chậm – chậm – chậm lắm", wrong: ["chậm lắm – chậm – hơi chậm", "chậm – chậm lắm – hơi chậm"], why: "“hơi” chỉ mức độ nhẹ, “lắm” chỉ mức độ cao." },
            { q: "Từ ngữ nào chỉ mức độ cao nhất?", answer: "đỏ rực", wrong: ["đo đỏ", "hơi đỏ"], why: "“đỏ rực” là rất đỏ. “đo đỏ”, “hơi đỏ” chỉ đỏ một chút." },
            { q: "Từ ngữ nào chỉ mức độ cao nhất?", answer: "thơm phức", wrong: ["thơm", "hơi thơm"], why: "“thơm phức” là rất thơm." },
            { q: "Từ ngữ nào chỉ mức độ cao nhất?", answer: "cao vút", wrong: ["cao", "cao cao"], why: "“cao vút” là rất cao. “cao cao” là hơi cao." },
            { q: "Từ ngữ nào chỉ mức độ nhẹ nhất?", answer: "vàng vàng", wrong: ["vàng", "vàng rực"], why: "“vàng vàng” là hơi vàng." },
            { q: "Từ ngữ nào chỉ mức độ nhẹ nhất?", answer: "hơi lạnh", wrong: ["lạnh", "lạnh buốt"], why: "“hơi” chỉ mức độ nhẹ, “lạnh buốt” là rất lạnh." },
            { q: "Từ nào giúp chỉ mức độ cao của đặc điểm?", answer: "rất", wrong: ["hơi", "đang"], why: "“rất” đứng trước tính từ để chỉ mức độ cao: rất đẹp, rất nhanh." },
            { q: "Từ nào giúp chỉ mức độ nhẹ của đặc điểm?", answer: "hơi", wrong: ["rất", "lắm"], why: "“hơi” chỉ mức độ nhẹ: hơi chua, hơi mệt." }
          ],
          fillWords: [
            { t: "Tuyết trên đỉnh núi {trắng xoá|đen kịt|xanh rì}.", why: "Trắng xoá là rất trắng, trắng đều khắp." },
            { t: "Trời tối {đen kịt|trắng tinh|vàng rực}, không nhìn thấy gì.", why: "Đen kịt là rất đen." },
            { t: "Con báo chạy {rất nhanh|hơi nhanh|rất chậm}, ít con vật nào đuổi kịp.", why: "Ít con vật đuổi kịp nên phải là rất nhanh." },
            { t: "Nước này chỉ {hơi nóng|rất nóng|nóng bỏng}, em uống được rồi.", why: "Uống được rồi thì chỉ nóng ở mức độ nhẹ." },
            { t: "Con kiến {bé tí|to đùng|cao vút}, phải nhìn kĩ mới thấy.", why: "Phải nhìn kĩ mới thấy vì kiến rất bé." },
            { t: "Con voi {to đùng|bé tí|nho nhỏ}, nặng bằng mấy chục người cộng lại.", why: "Nặng bằng mấy chục người nên phải là rất to." },
            { t: "Bạn Lan chỉ {hơi mệt|rất mệt|mệt lử} nên vẫn đi học được.", why: "Vẫn đi học được thì chỉ mệt ở mức độ nhẹ." },
            { t: "Toà tháp {cao vút|thấp tè|cao cao}, ngửa cổ mãi mới thấy đỉnh.", why: "Ngửa cổ mãi mới thấy đỉnh nên phải là rất cao." }
          ]
        },
        "t1-gach-ngang": {
          label: "Dấu gạch ngang", icon: "➖", source: "kntt", unit: "Tập 1 · Bài 27, 29",
          questionTypes: ["mark-use", "punctuation", "quiz"],
          marks: ["–", ":", ","],
          markUses: {
            loithoai: ["Thấy bà, Hoa reo lên:\n– Cháu chào bà ạ!", "Cô giáo hỏi:\n– Ai xung phong lên bảng nào?", "Nam ngạc nhiên:\n– Sao cậu biết tớ ở đây?",
              "Bố nói với em:\n– Con làm tốt lắm!", "Thỏ bảo Rùa:\n– Chúng mình chạy thi nhé!", "Mẹ dặn:\n– Con nhớ đội mũ khi ra nắng."],
            lietke: ["Khi đi biển, em cần mang:\n– Mũ rộng vành\n– Kem chống nắng", "Việc em làm buổi tối:\n– Soạn sách vở\n– Đánh răng", "Nội quy thư viện:\n– Giữ trật tự\n– Không làm rách sách",
              "Để trồng cây, cần chuẩn bị:\n– Hạt giống\n– Đất và nước", "Đồ dùng học vẽ gồm có:\n– Bút chì\n– Hộp màu", "Trước khi ăn, em nhớ:\n– Rửa tay\n– Mời ông bà"],
            noitu: ["Đoàn tàu Hà Nội – Hải Phòng sắp khởi hành.", "Chuyến bay Hà Nội – Đà Nẵng cất cánh lúc 8 giờ.", "Tuyến xe buýt Cầu Giấy – Hồ Tây rất đông khách.",
              "Tình hữu nghị Việt Nam – Lào mãi bền chặt.", "Trận đấu Việt Nam – Thái Lan bắt đầu lúc 19 giờ.", "Đường cao tốc Nội Bài – Lào Cai rất dài."]
          },
          punctuation: ["Hoa reo lên{:} – A, mẹ đã về!", "Bà hỏi: {–} Cháu ăn cơm chưa?", "Tuyến tàu Hà Nội {–} Vinh chạy mỗi ngày.", "Lan đáp: {–} Tớ khoẻ rồi, cảm ơn cậu!",
            "Chuyến bay Huế {–} Hà Nội bị chậm.", "Trong cặp có sách{,} vở và bút.", "Cô dặn: {–} Các em nhớ làm bài nhé!", "Minh thì thầm{:} – Cậu đừng nói với ai nhé!",
            "Xe khách Hà Nội {–} Ninh Bình đã đến bến.", "Buổi sáng, em đánh răng{,} rửa mặt."],
          quiz: [
            { q: "Dấu gạch ngang đánh dấu lời nói của nhân vật đặt ở đâu?", answer: "Ở đầu dòng", wrong: ["Ở cuối dòng", "Ở giữa dòng"], why: "Lời nói của nhân vật được viết xuống dòng, đầu dòng có dấu gạch ngang." },
            { q: "Cách viết nào đúng?", answer: "tuyến đường Hà Nội – Lạng Sơn", wrong: ["tuyến đường Hà Nội ? Lạng Sơn", "tuyến đường Hà Nội : Lạng Sơn"], why: "Dấu gạch ngang nối hai địa danh trong một liên danh." },
            { q: "Cách viết nào đúng?", answer: "tình bạn Việt Nam – Cu-ba", wrong: ["tình bạn Việt Nam ! Cu-ba", "tình bạn Việt Nam : Cu-ba"], why: "Dấu gạch ngang nối tên hai nước trong một liên danh." },
            { q: "Trong đoạn này có mấy lời nói của nhân vật?", text: "Lan hỏi: – Cậu đi đâu thế? Minh đáp: – Tớ đi đá bóng.", answer: "2 lời nói", wrong: ["1 lời nói", "3 lời nói"], why: "Có 2 dấu gạch ngang đánh dấu 2 lời nói: một của Lan, một của Minh." },
            { q: "Trước phần liệt kê hoặc lời nói có gạch ngang đầu dòng thường là dấu gì?", answer: "Dấu hai chấm", wrong: ["Dấu phẩy", "Dấu chấm hỏi"], why: "Dấu hai chấm báo hiệu phần sau là lời nói hoặc phần liệt kê." }
          ]
        },
        "t1-on-tu-loai": {
          label: "Ôn danh từ, động từ, tính từ", icon: "🧩", source: "kntt", unit: "Tập 1 · Bài 31",
          questionTypes: ["word-group", "word-in-sentence", "odd-word"],
          words: { sv: ["ngôi sao", "bà tiên", "khu vườn", "tia nắng"], hd: ["bay lượn", "ca hát", "tưới cây", "gieo hạt"], dd: ["kì lạ", "lung linh", "hiền hậu", "to lớn"] },
          groupSets: [{ prompt: "Từ này thuộc loại từ nào?", groups: {
            "Danh từ": ["phép màu", "vương quốc", "quả táo", "bác thợ", "mùa xuân"],
            "Động từ": ["ngủ", "chạy nhảy", "suy nghĩ", "viết", "hái"],
            "Tính từ": ["xinh đẹp", "tốt bụng", "lấp lánh", "ngọt ngào", "rộng"]
          } }],
          askClasses: ["sv", "hd", "dd"],
          taggedSentences: ["{sv:Bà tiên} {dd:hiền hậu} {hd:tặng} em bé quà.", "Em {hd:trồng} {sv:khóm hồng} {dd:đỏ thắm}.", "{sv:Chú bộ đội} {hd:đứng gác} {dd:nghiêm trang}.",
            "{sv:Ngọn đèn} {dd:nhỏ} {hd:chiếu sáng} căn phòng.", "Bạn Lan {hd:hát} {sv:bài ca} {dd:vui tươi}.", "{sv:Con thỏ} {dd:trắng} {hd:gặm} củ cà rốt.",
            "Ông {hd:đan} {sv:cái rổ} {dd:xinh xinh}.", "{sv:Lá cờ} {dd:đỏ thắm} {hd:bay} trên cột."]
        },
        "t2-cau": {
          label: "Câu", icon: "📝", source: "kntt", unit: "Tập 2 · Bài 1",
          questionTypes: ["full-sentence", "order-words", "quiz", "punctuation"],
          marks: [".", "?", "!"],
          fullSentences: ["Bố em là kĩ sư.", "Đàn cò trắng bay về tổ.", "Em rất yêu ông bà.", "Bạn Lan đang tưới rau.", "Dòng sông này rất rộng.", "Chú mèo rình bắt chuột.",
            "Trời hôm nay nắng to.", "Cả lớp chăm chú nghe giảng.", "Bà nội kể chuyện cổ tích.", "Hoa cúc nở vàng khắp vườn.", "Tàu hoả chạy rất nhanh.", "Mẹ em nấu ăn ngon."],
          fragments: ["Cánh đồng lúa của quê em", "Trên cành cây cao", "Chiếc cặp sách màu xanh của em", "Khi mùa hè đến", "Ngôi trường thân yêu", "Vào một buổi sáng đẹp trời",
            "Đôi giày mới của bố", "Ở phía sau ngọn đồi"],
          chunks: ["Bạn Lan | đọc | quyển truyện", "Bác nông dân | cày | thửa ruộng", "Chú thợ mộc | đóng | cái tủ", "Cô giáo | chấm | bài kiểm tra", "Mẹ em | nấu | nồi canh",
            "Bố em | sửa | cái quạt", "Ông em | trồng | cây bưởi", "Bà em | vá | chiếc áo", "Bạn Nam | tưới | luống rau", "Chị em | gấp | chăn màn"],
          quiz: [
            { q: "Đoạn này có mấy câu?", text: "Trời mưa to. Em mặc áo mưa. Mẹ đưa em đến trường.", answer: "3 câu", wrong: ["2 câu", "4 câu"], why: "Có 3 dấu chấm kết thúc 3 câu." },
            { q: "Đoạn này có mấy câu?", text: "Bạn có thích đọc sách không? Tớ thích lắm!", answer: "2 câu", wrong: ["1 câu", "3 câu"], why: "Có 1 dấu chấm hỏi và 1 dấu chấm than, kết thúc 2 câu." },
            { q: "Đoạn này có mấy câu?", text: "Sáng nay, bố, mẹ và em đi chợ. Chợ rất đông.", answer: "2 câu", wrong: ["3 câu", "4 câu"], why: "Dấu phẩy không kết thúc câu. Chỉ có 2 dấu chấm nên có 2 câu." },
            { q: "Chữ cái đầu câu được viết như thế nào?", answer: "Viết hoa", wrong: ["Viết thường", "Viết nghiêng"], why: "Chữ cái đầu câu luôn được viết hoa." },
            { q: "Dấu nào KHÔNG dùng để kết thúc câu?", answer: "Dấu phẩy", wrong: ["Dấu chấm", "Dấu chấm hỏi"], why: "Câu kết thúc bằng dấu chấm, dấu chấm hỏi hoặc dấu chấm than. Dấu phẩy chỉ ngăn cách trong câu." }
          ],
          punctuation: ["Hôm nay lớp em được đi thăm vườn thú{.}", "Bạn có biết bơi không{?}", "Ôi, bông hoa này thơm quá{!}", "Bà em trồng rất nhiều rau{.}",
            "Vì sao lá cây có màu xanh{?}", "Chà, cậu vẽ đẹp thật{!}", "Chú Hùng là thợ điện{.}", "Mấy giờ thì tàu chạy{?}"]
        },
        "t2-chu-vi-ngu": {
          label: "Chủ ngữ, vị ngữ", icon: "🔑", source: "kntt", unit: "Tập 2 · Bài 3, 5, 7, 9",
          questionTypes: ["subject-predicate", "sentence-type", "fill-word"],
          clauses: ["Cô giáo | đang chấm | bài kiểm tra.", "Đàn chim sẻ | ríu rít | trên mái nhà.", "Bác bảo vệ | đánh | ba hồi trống.", "Những bông hoa | toả | hương thơm ngát.",
            "Chú mèo mướp | nằm ngủ | bên bếp lửa.", "Lê Lợi | là | vị anh hùng dân tộc.", "Các bạn nhỏ | thả diều | trên triền đê.", "Mẹ em | là | công nhân may.",
            "Dòng suối | chảy | qua khe đá.", "Ông nội | dạy | em đánh cờ.", "Chiếc thuyền | lướt nhẹ | trên mặt hồ.", "Lớp em | trồng | một hàng cây."],
          sentences: {
            gt: ["Kim Đồng | là một anh hùng nhỏ tuổi.", "Sách | là người bạn tốt của em.", "Chị Hà | là lớp trưởng lớp 5A."],
            hd: ["Các chú bộ đội | hành quân qua suối.", "Bé Na | tô màu bức tranh.", "Bầy ong | bay đi tìm mật."],
            dd: ["Cánh đồng lúa | vàng óng.", "Giọng nói của cô | rất dịu dàng.", "Mặt hồ | phẳng lặng như gương."]
          },
          fillWords: [
            { t: "{Bầy gà con|Cái bàn|Đám mây} chạy lon ton theo mẹ.", why: "Chỉ bầy gà con mới chạy theo mẹ được." },
            { t: "{Cô y tá|Chiếc lá|Con đường} tiêm thuốc cho người bệnh.", why: "Người tiêm thuốc là cô y tá." },
            { t: "{Mặt trăng|Mặt đất|Con cá} toả sáng trong đêm.", why: "Vật toả sáng trong đêm là mặt trăng." },
            { t: "{Các cầu thủ|Các cây cầu|Các quả bóng} đá bóng trên sân cỏ.", why: "Người đá bóng là các cầu thủ." },
            { t: "Con trâu {đang gặm cỏ|đang đọc báo|đang bay lượn} ngoài đồng.", why: "Trâu là con vật ăn cỏ." },
            { t: "Hà Nội {là thủ đô của nước ta|là một dòng sông|là một loài hoa}.", why: "Vị ngữ phải giới thiệu đúng về Hà Nội: thủ đô của nước ta." },
            { t: "Chú gà trống {gáy vang báo sáng|đẻ trứng|bơi dưới ao}.", why: "Gà trống gáy báo sáng, không đẻ trứng, không biết bơi như vịt." },
            { t: "Những hạt sương {long lanh trên lá|chạy ra cổng|kêu quang quác}.", why: "Sương đọng long lanh trên lá." }
          ]
        },
        "t2-trang-ngu-1": {
          label: "Trạng ngữ chỉ thời gian, nơi chốn", fillPrompt: "Chọn trạng ngữ đúng loại ghi trong ngoặc", icon: "⏰", source: "kntt", unit: "Tập 2 · Bài 11, 13",
          questionTypes: ["adverbial-find", "adverbial-kind", "fill-word"],
          adverbials: {
            thoigian: ["[Buổi sáng], đàn chim | hót líu lo.", "[Mùa thu], bầu trời | trong xanh.", "[Tối qua], cả nhà em | xem phim.", "[Năm ngoái], bố em | trồng cây xoài.",
              "[Lúc 6 giờ], em | tập thể dục.", "[Ngày mai], lớp em | đi tham quan.", "[Khi trời tối], đom đóm | bay ra.", "[Chủ nhật], ông | dạy em đánh cờ."],
            noichon: ["[Trong vườn], hoa hồng | nở rộ.", "[Trên cành cây], ve sầu | kêu râm ran.", "[Ngoài đồng], các bác nông dân | gặt lúa.", "[Ở thư viện], các bạn | đọc sách.",
              "[Dưới ao], đàn vịt | bơi lội.", "[Trước cổng trường], học sinh | xếp hàng.", "[Trên bầu trời], những cánh diều | bay lượn.", "[Bên bờ suối], chú nai | uống nước."]
          },
          fillWords: [
            { t: "{Trong bếp|Buổi tối|Mùa đông}, mẹ đang nấu cơm. (nơi chốn)", why: "“Trong bếp” trả lời câu hỏi Ở đâu? nên chỉ nơi chốn." },
            { t: "{Mùa xuân|Trong rừng|Trên đồi}, trăm hoa đua nở. (thời gian)", why: "“Mùa xuân” trả lời câu hỏi Khi nào? nên chỉ thời gian." },
            { t: "{Dưới gốc đa|Sáng nay|Hôm qua}, các cụ ngồi uống trà. (nơi chốn)", why: "“Dưới gốc đa” trả lời câu hỏi Ở đâu? nên chỉ nơi chốn." },
            { t: "{Đêm khuya|Ngoài phố|Trên đường}, mọi người đã ngủ say. (thời gian)", why: "“Đêm khuya” trả lời câu hỏi Khi nào? nên chỉ thời gian." },
            { t: "{Trên sân khấu|Tối nay|Lúc 8 giờ}, các nghệ sĩ đang biểu diễn. (nơi chốn)", why: "“Trên sân khấu” trả lời câu hỏi Ở đâu? nên chỉ nơi chốn." },
            { t: "{Sau giờ học|Ngoài sân|Trong lớp}, chúng em chơi nhảy dây. (thời gian)", why: "“Sau giờ học” trả lời câu hỏi Khi nào? nên chỉ thời gian." }
          ]
        },
        "t2-trang-ngu-2": {
          label: "Trạng ngữ chỉ nguyên nhân, mục đích, phương tiện", icon: "🚲", source: "kntt", unit: "Tập 2 · Bài 15, 17",
          questionTypes: ["adverbial-find", "adverbial-kind", "fill-word"],
          adverbials: {
            nguyennhan: ["[Vì mưa to], trận đấu | bị hoãn.", "[Nhờ chăm chỉ], Nam | học giỏi hơn.", "[Do thức khuya], em | dậy muộn.", "[Vì đường trơn], bác | đi rất chậm.",
              "[Nhờ có bạn giúp], em | hiểu bài.", "[Do bão lớn], tàu thuyền | không ra khơi."],
            mucdich: ["[Để khoẻ mạnh], em | tập thể dục.", "[Để kịp giờ học], Lan | dậy sớm.", "[Để giữ gìn đôi mắt], chúng em | ngồi học đúng tư thế.", "[Để tiết kiệm điện], bố | tắt bớt đèn.",
              "[Để có nhiều bóng mát], trường em | trồng cây.", "[Để tặng mẹ], em | vẽ một bức tranh."],
            phuongtien: ["[Bằng đôi tay khéo léo], bà | đan áo cho em.", "[Với chiếc xe đạp cũ], bố | chở em đi học.", "[Bằng cái mỏ nhọn], chim gõ kiến | bắt sâu.", "[Với cây bút chì], em | vẽ ngôi nhà.",
              "[Bằng giọng kể ấm áp], ông | kể chuyện cho cháu.", "[Với chiếc cần câu mới], chú | câu được cá to."]
          },
          fillPrompt: "Chọn từ thích hợp điền vào chỗ trống",
          fillWords: [
            { t: "{Vì|Để|Bằng} trời rét, em mặc áo ấm.", why: "Trời rét là nguyên nhân nên dùng “vì”." },
            { t: "{Để|Tại|Bằng} đạt điểm cao, Hoa chăm chỉ ôn bài.", why: "Đạt điểm cao là mục đích nên dùng “để”." },
            { t: "{Bằng|Vì|Để} chiếc kéo nhỏ, chị cắt giấy thành bông hoa.", why: "Chiếc kéo là phương tiện để làm việc nên dùng “bằng”." },
            { t: "{Nhờ|Để|Tại} cô giáo tận tình chỉ bảo, em đã tiến bộ.", why: "Nguyên nhân dẫn đến kết quả tốt thì dùng “nhờ”." },
            { t: "{Vì|Để|Bằng} bị ốm, bạn Tuấn phải nghỉ học.", why: "Bị ốm là nguyên nhân nên dùng “vì”." },
            { t: "{Để|Do|Với} bảo vệ môi trường, chúng em nhặt rác ở công viên.", why: "Bảo vệ môi trường là mục đích nên dùng “để”." },
            { t: "{Với|Để|Tại} chiếc máy ảnh cũ, chú chụp được nhiều ảnh đẹp.", why: "Chiếc máy ảnh là phương tiện nên dùng “với”." },
            { t: "{Nhờ|Để|Tại} có mưa, cây cối tươi tốt trở lại.", why: "Mưa là nguyên nhân dẫn đến kết quả tốt nên dùng “nhờ”." }
          ]
        },
        "t2-ngoac": {
          label: "Dấu ngoặc kép, dấu ngoặc đơn", icon: "💬", source: "kntt", unit: "Tập 2 · Bài 19, 21",
          questionTypes: ["mark-use", "mark-place", "quiz"],
          markUses: {
            tacpham: ["Em đang đọc truyện “Dế Mèn phiêu lưu kí”.", "Cả lớp hát vang bài “Đội ca”.", "Bố em hay đọc báo “Nhân Dân”.", "Bà kể cho em nghe truyện “Tấm Cám”.", "Chúng em học thuộc bài thơ “Hạt gạo làng ta”.", "Em thích nhất truyện “Thánh Gióng”."],
            loinoi: ["Bà bảo: “Cháu ngoan lắm!”", "Em tự nhủ: “Mình phải cố gắng hơn.”", "Mẹ hỏi: “Con đã ăn sáng chưa?”", "Cô khen: “Lớp mình hôm nay rất giỏi!”"],
            chuthich: ["Hồ Gươm (Hà Nội) có Tháp Rùa cổ kính.", "Bạn Lan (lớp trưởng lớp em) hát rất hay.", "Vịnh Hạ Long (Quảng Ninh) đẹp tuyệt vời.", "Con hổ (còn gọi là con cọp) sống trong rừng.", "Quả na (miền Nam gọi là mãng cầu) rất ngọt.", "Tháng Hai (tháng ngắn nhất trong năm) đã hết."]
          },
          markPlaces: ["Em {thích đọc} {truyện} “Đất rừng phương Nam”.", "{Bạn Hoa} {thuộc} bài thơ “Mẹ ốm”.", "Chị em {mua} {tờ báo} “Hoa học trò”.", "{Cả trường} {hát} bài “Tiến quân ca”.",
            "{Cô giáo} {kể} câu chuyện “Cây khế”.", "Tối nay, {ti vi} {chiếu} phim “Tây du kí”.", "{Ông em} {thích} truyện “Sơn Tinh, Thuỷ Tinh”.",
            "{Đà Lạt} (Lâm Đồng) có {nhiều hoa đẹp}.", "Bác Tư (hàng xóm của em) {là} {thợ mộc}.", "{Sông Hương} (ở thành phố Huế) {rất thơ mộng}.", "{Bạn Minh} (tổ trưởng tổ em) {học rất giỏi}.", "{Con lợn} (miền Nam gọi là con heo) {ăn rất khoẻ}."],
          quiz: [
            { q: "Dấu nào đánh dấu tên cuốn truyện trong câu này?", text: "Em mượn cuốn “Những người khốn khổ”.", answer: "Dấu ngoặc kép", wrong: ["Dấu ngoặc đơn", "Dấu gạch ngang"], why: "Tên tác phẩm được đặt trong dấu ngoặc kép." },
            { q: "Phần nào là phần chú thích trong câu này?", text: "Sa Pa (Lào Cai) có nhiều ruộng bậc thang.", answer: "Lào Cai", wrong: ["Sa Pa", "ruộng bậc thang"], why: "Phần chú thích nằm trong dấu ngoặc đơn, cho biết Sa Pa ở đâu." },
            { q: "Phần nào là phần chú thích trong câu này?", text: "Cô Hạnh (cô giáo dạy nhạc) đàn rất hay.", answer: "cô giáo dạy nhạc", wrong: ["Cô Hạnh", "đàn rất hay"], why: "Phần chú thích nằm trong dấu ngoặc đơn, cho biết cô Hạnh là ai." },
            { q: "Tên tác phẩm trong câu này là gì?", text: "Hôm nay, chúng em học bài “Tre Việt Nam” ở lớp.", answer: "Tre Việt Nam", wrong: ["Hôm nay", "chúng em"], why: "Tên tác phẩm nằm trong dấu ngoặc kép." },
            { q: "Tên tác phẩm trong câu này là gì?", text: "Bạn Nga kể lại truyện “Cô bé Lọ Lem” cho em nghe.", answer: "Cô bé Lọ Lem", wrong: ["Bạn Nga", "em nghe"], why: "Tên tác phẩm nằm trong dấu ngoặc kép." }
          ]
        },
        "t2-lua-chon-tu": {
          label: "Lựa chọn từ ngữ", icon: "🔍", source: "kntt", unit: "Tập 2 · Bài 25, 27",
          questionTypes: ["word-group", "fill-word"],
          groupSets: [
            { prompt: "Tiếng “bình” trong từ này có nghĩa là gì?", groups: {
              "Yên ổn": ["bình yên", "thanh bình", "hoà bình", "bình an"],
              "Thường, không có gì đặc biệt": ["bình thường", "bình dân", "bình dị"],
              "Nhận xét, đánh giá": ["bình luận", "phê bình", "bình chọn"]
            } },
            { prompt: "Tiếng “kì” trong từ này có nghĩa là gì?", groups: {
              "Lạ, khác thường": ["kì lạ", "kì diệu", "kì ảo", "kì quặc"],
              "Khoảng thời gian": ["học kì", "thời kì", "chu kì"],
              "Lá cờ": ["quốc kì", "hồng kì", "kì đài"]
            } }
          ],
          fillWords: [
            { t: "Nhân dân ta yêu chuộng {hoà bình|bình thường|bình luận}, ghét chiến tranh.", why: "Trái với chiến tranh là hoà bình." },
            { t: "Lớp em {bình chọn|bình yên|bình thường} bạn Lan là học sinh gương mẫu.", why: "Cùng nhau lựa chọn, đánh giá là bình chọn." },
            { t: "Làng quê em rất {thanh bình|phê bình|bình chọn}.", why: "Yên ả, yên ổn là thanh bình." },
            { t: "Kết thúc {học kì|quốc kì|kì ảo} một, em đạt kết quả tốt.", why: "Khoảng thời gian học trong năm là học kì." },
            { t: "Sáng thứ Hai, cả trường chào {quốc kì|học kì|chu kì}.", why: "Lá cờ của đất nước là quốc kì." },
            { t: "Động Phong Nha có nhiều nhũ đá hình thù {kì lạ|định kì|học kì}.", why: "Hình thù khác thường là kì lạ." },
            { t: "Vị vua {qua đời|toi mạng|bỏ mạng} khi tuổi đã cao.", why: "Nói về người đáng kính, ta dùng từ trang trọng: qua đời." },
            { t: "Em {mời|bảo|bắt} ông bà vào ăn cơm.", why: "Với ông bà, ta dùng từ lễ phép: mời." },
            { t: "Bông hoa {xinh xắn|xinh trai|điển trai} đung đưa trong gió.", why: "Tả bông hoa thì dùng “xinh xắn”. Hai từ kia dùng cho người." },
            { t: "Dòng thác {đổ ào ào|đi rón rén|nhỏ tí tách} từ trên núi cao xuống.", why: "Thác nước mạnh nên đổ ào ào." },
            { t: "Mưa xuân {lất phất|ầm ầm|xối xả} bay, chỉ đủ ướt mái tóc.", why: "Mưa nhỏ, nhẹ là mưa lất phất." },
            { t: "Tiếng sáo diều {vi vu|ầm ầm|quang quác} trên bầu trời.", why: "Tiếng sáo diều nghe vi vu." },
            { t: "Bác Hồ sống rất {giản dị|đơn điệu|sơ sài}, ai cũng kính yêu Bác.", why: "Khen lối sống không cầu kì, ta dùng “giản dị”." },
            { t: "Mặt biển {mênh mông|chật chội|cao vút}, không thấy bờ.", why: "Rất rộng, không thấy bờ là mênh mông." }
          ]
        },
        "t2-dau-cau": {
          label: "Luyện tập về dấu câu", icon: "✏️", source: "kntt", unit: "Tập 2 · Bài 29",
          questionTypes: ["mark-use", "punctuation", "mark-place"],
          marks: [",", ".", ":"],
          markUses: {
            loithoai: ["Bé hỏi mẹ:\n– Mẹ ơi, sao trời xanh thế?", "Bác lái xe gọi to:\n– Mời bà con lên xe!", "Sóc nói:\n– Tớ cho cậu hạt dẻ này."],
            lietke: ["Lễ hội có nhiều trò chơi:\n– Kéo co\n– Đánh đu", "Em cần mua:\n– Hai quyển vở\n– Một cái bút", "Ngày Tết, nhà em chuẩn bị:\n– Bánh chưng\n– Cành đào"],
            noitu: ["Tuyến tàu Hà Nội – Lào Cai chạy ban đêm.", "Em đi chuyến xe Huế – Đà Nẵng.", "Cầu truyền hình Hà Nội – Điện Biên rất hay."],
            tacpham: ["Lớp em diễn vở kịch “Cây tre trăm đốt”.", "Em vừa đọc xong truyện “Cóc kiện Trời”.", "Bé múa theo bài “Cháu yêu bà”."],
            chuthich: ["Lễ hội Đền Hùng (Phú Thọ) đón rất đông khách.", "Bạn Yến (em họ của Lan) sống ở Nhật Bản.", "Món phở (đặc sản Hà Nội) thơm ngon."]
          },
          punctuation: ["Mùa xuân{,} cây cối xanh tươi trở lại.", "Ngày hội có đấu vật{,} kéo co và chọi gà.", "Bạn đã đi lễ hội bao giờ chưa{?}", "Ôi, pháo hoa đẹp quá{!}",
            "Em mang theo nhiều thứ{:} mũ, ô, nước uống.", "Lễ hội diễn ra trong ba ngày{.}", "Cô hướng dẫn viên nói{:} “Mời các em vào thăm đền.”", "Trên sân đình{,} các cụ chơi cờ người.",
            "Ai là người thắng cuộc{?}", "Đoàn rước đi rất trang nghiêm{.}", "Chao ôi, chiếc áo dài mới đẹp làm sao{!}", "Bác Ba hỏi: {–} Cháu từ đâu đến?",
            "Chuyến tàu Hà Nội {–} Đồng Đăng sắp chạy.", "Vì trời mưa{,} buổi diễn phải dừng lại."],
          markPlaces: ["{Đội em} {diễn} vở kịch “Trí khôn của ta đây”.", "{Em} {học thuộc} bài thơ “Lượm”.", "{Chùa Hương} (Hà Nội) {thu hút nhiều du khách}.", "{Chị Mai} (chị gái của Nam) {biết ba thứ tiếng}.",
            "{Chú em} {tặng em} cuốn “Hoàng tử bé”.", "{Bánh chưng} (món ăn ngày Tết) {có hình vuông}."]
        }
      }
    }
  };

  /* Thử thách cùng bố mẹ (màn Kết quả): byTopic["<cấp>/<chủ đề>"] = 2 câu
     riêng; general = dự phòng khi thêm chủ đề mới chưa có câu riêng. */
  /** @type {any} */ (window).VIET_CHALLENGES = {
    general: [
      "Bé đọc to 3 từ vừa học cho bố mẹ nghe nhé!",
      "Bé cùng bố mẹ tìm trong sách báo 3 chữ bé đã học, rồi chỉ cho bố mẹ xem."
    ],
    byType: {},
    byTopic: {
      "mau-giao/o-o-o": ["Bé tìm trong nhà 1 đồ vật tròn như chữ o (cái đĩa, cái vòng…) rồi chỉ cho bố mẹ xem.",
        "Bé lấy ngón tay vẽ chữ o, ô, ơ lên lưng bố (hoặc mẹ), để bố mẹ đoán là chữ nào."],
      "mau-giao/a-a-a": ["Bé cùng mẹ xếp chữ a bằng sợi dây hoặc que tăm, rồi đội thêm mũ để thành chữ â.",
        "Bé tìm chữ a trên vỏ hộp sữa hoặc bao bì trong bếp, chỉ cho bố mẹ xem."],
      "mau-giao/e-e": ["Bé nói to tên 2 con vật có chữ e hoặc ê (như mèo, dê) rồi bắt chước tiếng kêu của chúng.",
        "Bé vẽ chữ e lên giấy, rồi thêm cái mũ để thành chữ ê."],
      "mau-giao/u-u": ["Bé cùng bố mẹ tìm trong nhà đồ vật có tên chứa chữ u hoặc ư (cửa, mũ…).",
        "Bé uốn sợi dây thành chữ u, rồi thêm cái râu để thành chữ ư."],
      "mau-giao/i-t-c": ["Bé tìm trong nhà 1 đồ vật có chữ t (tivi, tủ…) và 1 đồ vật có chữ c (cốc, cửa…).",
        "Bé chấm 1 dấu chấm thật to lên chữ i bé tự viết, rồi đọc to cho mẹ nghe."],
      "mau-giao/b-d-d": ["Bé chơi đoán chữ: bố mẹ viết b, d, đ lên giấy, bé chỉ đúng chữ bố mẹ đọc.",
        "Bé kể tên 2 đồ ăn có chữ b hoặc d (bánh, dưa…) với bố mẹ."],
      "mau-giao/l-m-n": ["Bé cùng mẹ tìm chữ m trên lịch hoặc trên vỏ hộp trong nhà.",
        "Bé đếm xem chữ m có mấy nét móc, chữ n có mấy nét móc, rồi nói cho bố nghe."],
      "mau-giao/h-k": ["Bé cùng bố mẹ tưới cây hoặc ngắm 1 bông hoa, rồi nói: hoa có chữ h!",
        "Bé tìm trong nhà cái kéo hoặc cái kính, rồi đọc to tên đồ vật đó."],
      "mau-giao/p-q": ["Bé tìm trong nhà 1 đồ vật có pin (điều khiển tivi, đồng hồ…) và chỉ cho bố mẹ.",
        "Bé đặt chữ p và chữ q cạnh nhau, chỉ cho bố mẹ thấy 2 chữ quay lưng vào nhau."],
      "mau-giao/g-y": ["Bé soi gương rồi nói to: gương có chữ g!",
        "Bé tìm trong tủ quần áo cái váy hoặc đôi giày, đọc to tên đồ vật đó."],
      "mau-giao/s-x": ["Bé cùng bố mẹ tìm trong nhà cuốn sách có chữ s ở bìa.",
        "Bé uốn người như chữ s, rồi bắt chéo 2 tay thành chữ x cho bố mẹ đoán."],
      "mau-giao/v-r": ["Bé kể tên 2 con vật có chữ v hoặc r (voi, vịt, rùa…) rồi bắt chước dáng đi của chúng.",
        "Bé lấy 1 quyển vở, chỉ cho bố mẹ thấy chữ v trên bìa vở."],
      "lop-1/bai-1-4": ["Bé đọc cho bà (hoặc mẹ) nghe: bà, bé, cá, cà.",
        "Bố mẹ đọc 1 tiếng, bé nói tiếng đó có dấu huyền hay dấu sắc."],
      "lop-1/bai-6-9": ["Bé chỉ vào bố và nói to: bố! Rồi tìm 1 đồ vật màu đỏ trong nhà.",
        "Bố mẹ đọc: cỏ, cọ, cò — bé nói tiếng nào có dấu hỏi, dấu nặng, dấu huyền."],
      "lop-1/bai-11-14": ["Bé cùng bố mẹ nói 3 tiếng có âm kh (khỉ, khế, kho…).",
        "Bé tìm trong nhà cây bút chì, đánh vần chữ chì cho bố mẹ nghe."],
      "lop-1/bai-16-19": ["Bé đi quanh nhà, chỉ vào đồ vật và đọc: ghế, nhà, giỏ…",
        "Bố mẹ đọc 1 tiếng có ng hoặc ngh, bé nói tiếng đó viết bằng ng hay ngh."],
      "lop-1/bai-21-24": ["Bé uống 1 cốc sữa và đánh vần: sờ – ưa – sưa – ngã – sữa.",
        "Bé cùng bố mẹ tìm 3 tiếng có vần ia, ua hoặc ưa (mía, cua, dưa…)."],
      "lop-1/bai-26-28": ["Bé kể cho bố mẹ nghe về món phở (hoặc 1 món ăn bé thích), đọc to tên món đó.",
        "Bé lấy 1 quyển vở, viết chữ v thật đẹp cho bố mẹ xem."],
      "lop-1/chinh-ta-1": ["Bố mẹ đọc: kem, cá, kính, cò — bé nói tiếng nào viết bằng k, tiếng nào viết bằng c.",
        "Bé đọc thuộc câu: k, gh, ngh đứng trước e, ê, i — rồi đọc cho bố mẹ nghe."],
      "lop-1/bai-31-34": ["Bé tìm trong nhà 3 đồ vật có vần an, ăn hoặc ân (bàn, khăn, cân…).",
        "Bé ăn 1 múi cam và đánh vần: cờ – am – cam."],
      "lop-1/bai-36-39": ["Bé chỉ vào tai, tay, mũi và đọc to: tai, tay — 2 tiếng khác vần nhau ở chỗ nào?",
        "Bé cùng mẹ nấu cơm (vo gạo) rồi đánh vần: cờ – ơm – cơm."],
      "lop-1/bai-41-44": ["Bé đếm xem trong nhà có mấy quả táo hoặc mấy cái kẹo, đọc to tên quả/kẹo đó.",
        "Bố mẹ đọc: kéo, kẹo — bé nói 2 tiếng này khác nhau ở dấu gì."],
      "lop-1/bai-46-49": ["Bé chỉ vào mắt mình và đánh vần: mờ – ăt – măt – sắc – mắt.",
        "Bé cùng bố mẹ nhặt 3 hạt lạc (hoặc 3 đồ vật nhỏ) và đọc to: nhặt lạc!"],
      "lop-1/bai-51-54": ["Bé lấy cái cặp sách của mình và đánh vần: cờ – ăp – căp – nặng – cặp.",
        "Bé tìm trong nhà 1 cái hộp, đọc to: hộp — vần ôp."],
      "lop-1/bai-56-59": ["Bé chỉ lên lịch treo tường và đọc: lịch — vần ich.",
        "Tối nay bé cùng bố mẹ ngắm trăng (hoặc tìm hình trăng trong sách) và đọc: trăng — vần ăng."],
      "lop-1/bai-61-64": ["Bé cùng bố mẹ kể tên 3 đồ vật có vần ong hoặc ông (bóng, trống, ống…).",
        "Bé nói với bố mẹ: Con yêu bố mẹ! — rồi đánh vần tiếng yêu."],
      "lop-1/bai-66-69": ["Bé ăn 1 quả chuối và đánh vần: chờ – uôi – chuôi – sắc – chuối.",
        "Bé đếm từ 1 đến mười, rồi nói tiếng mười có vần gì."],
      "lop-1/bai-71-74": ["Bé uống 1 cốc nước và đánh vần: nờ – ươc – nươc – sắc – nước.",
        "Bé cùng bố mẹ tìm trong nhà cái thước, cái gương hoặc cái giường, đọc to tên đồ vật đó."],
      "lop-1/bai-76-79": ["Bé kể cho bố mẹ nghe bé đã thấy thuyền hoặc tàu thuỷ ở đâu, đọc to: thuyền.",
        "Bố mẹ đọc: khoai, xoài — bé nói 2 tiếng này có chung vần gì."],
      "lop-2/t1-bai-1-4": ["Bé đọc thuộc bảng chữ cái từ a đến i cho bố mẹ nghe.",
        "Bé chỉ 3 đồ vật trong phòng (từ chỉ sự vật) và nói 1 việc bé làm với mỗi đồ vật (từ chỉ hoạt động)."],
      "lop-2/t1-bai-5-8": ["Bé xếp tên 4 người trong nhà theo thứ tự bảng chữ cái.",
        "Bé tả mái tóc hoặc đôi mắt của mẹ bằng 2 từ chỉ đặc điểm (mượt mà, đen láy…)."],
      "lop-2/t1-bai-9-12": ["Bố mẹ đọc: cái kéo, con cua, ghế đá — bé viết ra giấy, nhớ k, gh đứng trước e, ê, i.",
        "Bé nói 3 câu kể việc các thành viên trong nhà đang làm (Ai làm gì?)."],
      "lop-2/t1-bai-13-16": ["Bé đặt 1 câu hỏi cho bố mẹ (có dấu chấm hỏi), bố mẹ trả lời bằng 1 câu kể (có dấu chấm).",
        "Bố mẹ đọc: nắng, lá, ngày, nghỉ — bé viết ra giấy rồi cùng bố mẹ kiểm tra."],
      "lop-2/t1-bai-17-20": ["Bé nói 1 câu thể hiện cảm xúc khi được quà (Ôi, … quá!) rồi viết lại, nhớ dấu chấm than.",
        "Bé kể tên 3 con vật có vần iêu hoặc ươu (hươu, khướu, đà điểu…)."],
      "lop-2/t1-bai-21-24": ["Bé tả đồ chơi bé thích nhất bằng 1 câu Ai thế nào? (Gấu bông rất mềm.)",
        "Bé kể tên 3 đồ chơi trong 1 câu, nhớ ngăn cách bằng dấu phẩy, rồi viết ra giấy."],
      "lop-2/t1-bai-25-28": ["Bé tìm 3 từ chỉ tính nết của bố hoặc mẹ (hiền hậu, vui tính…) và nói cho bố mẹ nghe.",
        "Bố mẹ đọc: đôi giày, bàn tay, cái váy — bé viết ra giấy, chú ý vần ai, ay."],
      "lop-2/t1-bai-29-32": ["Bé kể 3 việc bé giúp ông bà hoặc bố mẹ trong 1 câu có dấu phẩy.",
        "Bé tìm 2 tiếng có vần iu và 2 tiếng có vần ưu (dịu dàng, cứu…)."],
      "lop-2/t2-bai-1-4": ["Bé nói mùa bé thích nhất và tả thời tiết mùa đó bằng 1 từ chỉ đặc điểm.",
        "Bé kể với bố mẹ 3 việc nhà mình làm để chuẩn bị đón Tết."],
      "lop-2/t2-bai-5-8": ["Bé cùng bố mẹ ngắm bầu trời và tả bằng 1 câu Ai thế nào? (Bầu trời trong xanh.)",
        "Bố mẹ đọc: xanh biếc, tha thiết, nương lúa — bé viết ra giấy."],
      "lop-2/t2-bai-9-12": ["Bé chọn 1 con vật, nói 1 từ chỉ đặc điểm và 1 từ chỉ hoạt động của con vật đó.",
        "Bé kể tên 2 con vật có vần uôt hoặc uôc (con chuột, bạch tuộc…)."],
      "lop-2/t2-bai-13-16": ["Bé cùng bố mẹ chăm sóc 1 chậu cây, rồi kể lại các việc đã làm trong 1 câu có dấu phẩy.",
        "Bé kể tên 3 con vật nhỏ trong vườn (ốc sên, đom đóm…)."],
      "lop-2/t2-bai-17-20": ["Bé viết 1 lời chào hoặc lời cảm ơn gửi ông bà, nhớ đặt dấu câu cuối câu.",
        "Bé đọc cùng bố mẹ 1 trang sách, tìm 1 dấu chấm, 1 dấu phẩy và 1 dấu chấm hỏi."],
      "lop-2/t2-bai-21-24": ["Bé hỏi bố mẹ về nghề của mình và nói lại bằng 1 câu Ai là gì? (Mẹ em là …)",
        "Bé kể 1 nghề bé thích và 1 việc người làm nghề đó hay làm."],
      "lop-2/t2-bai-25-28": ["Bé cùng bố mẹ tìm trên bản đồ hoặc trong sách 1 nơi đẹp của Việt Nam, rồi giới thiệu bằng 1 câu.",
        "Bố mẹ đọc: xe buýt, máy tính, hạt tiêu — bé viết ra giấy."],
      "lop-2/t2-bai-29-30": ["Bé đặt 3 câu về quê hương: 1 câu Ai là gì?, 1 câu Ai làm gì?, 1 câu Ai thế nào?",
        "Bé kể tên 3 công việc của người nông dân (cày ruộng, gieo mạ, gặt lúa…)."],
      "lop-3/t1-bai-1-4": ["Bé chọn 1 loại quả trong nhà, tả nó bằng 3 từ chỉ đặc điểm: màu sắc, hình dáng, mùi vị.",
        "Bố mẹ đọc: cái kìm, ghi chép, gà gô, cửa sổ — bé viết ra giấy, nhớ k, gh đứng trước e, ê, i."],
      "lop-3/t1-bai-5-8": ["Bé cùng bố mẹ nấu 1 món đơn giản, rồi kể lại các việc đã làm (nhặt rau, rửa, xào…).",
        "Bé viết 1 câu liệt kê đồ dùng học tập, có dấu hai chấm (Cặp của em có: …)."],
      "lop-3/t1-bai-9-12": ["Bé đặt 3 câu hỏi cho bố mẹ về trường lớp của bố mẹ ngày xưa, nhớ dấu chấm hỏi.",
        "Bé tả con đường đến trường bằng 2 từ chỉ đặc điểm (rộng rãi, khúc khuỷu…)."],
      "lop-3/t1-bai-13-16": ["Bé cùng bố mẹ đọc 1 cuốn truyện, rồi nói 1 câu cảm về cuốn truyện đó (… hay quá!).",
        "Bé xếp lại giá sách trong nhà và nói 1 câu kể về việc bé vừa làm."],
      "lop-3/t1-bai-17-20": ["Bé nói 1 câu khiến nhờ bố mẹ việc gì đó thật lễ phép (Mẹ ơi, mẹ giúp con … nhé!).",
        "Bé làm 1 tấm thiệp nhỏ tặng người thân và viết 1 câu cảm lên thiệp."],
      "lop-3/t1-bai-21-24": ["Bé tìm 1 đồ vật trong nhà và nói 1 câu so sánh về nó (Cái đèn tròn như …).",
        "Bé kể tên 3 đồ vật có vần uông hoặc ương (cái chuông, cái giường…)."],
      "lop-3/t1-bai-25-28": ["Bố mẹ nói 1 từ, bé nói ngay từ trái nghĩa (cao – thấp, vui – buồn…). Đổi lượt cho bố mẹ đoán!",
        "Bé đổi câu “Nam đi học.” thành 2 câu hỏi khác nhau."],
      "lop-3/t1-bai-29-32": ["Bé nhắm mắt nghe 1 âm thanh quanh nhà, rồi so sánh nó với 1 âm thanh khác (Tiếng quạt vù vù như …).",
        "Bé kể tên 3 việc người làm đồ chơi hoặc người canh hải đăng phải làm."],
      "lop-3/t2-bai-1-4": ["Bố mẹ nói 1 từ, bé tìm 1 từ cùng nghĩa (chăm chỉ – siêng năng…).",
        "Bé ngắm bầu trời hôm nay và nói 1 câu cảm (Chao ôi, …!)."],
      "lop-3/t2-bai-5-8": ["Bé kể 1 việc bé làm hôm qua, nói rõ ở đâu và khi nào.",
        "Bé tìm 1 cái cây quanh nhà và so sánh lá hoặc hoa của nó với 1 vật khác."],
      "lop-3/t2-bai-9-12": ["Bé tìm 3 đồ vật trong nhà và nói chúng được làm bằng gì (bằng gỗ, bằng nhựa…).",
        "Bé cùng bố mẹ tập thể dục 5 phút, rồi tìm 2 từ cùng nghĩa với “khoẻ mạnh”."],
      "lop-3/t2-bai-13-16": ["Bé gọi điện (hoặc giả vờ gọi) cho ông bà, hỏi thăm bằng 2 câu hỏi lễ phép.",
        "Bé kể với bố mẹ 1 nghề bé muốn học và vì sao."],
      "lop-3/t2-bai-17-20": ["Bé cùng bố mẹ xem ảnh 1 cảnh đẹp Việt Nam và nói 1 câu cảm, 1 câu so sánh về cảnh đó.",
        "Bố mẹ đọc: nước, trước, vượt, ngược — bé viết ra giấy, chú ý vần ươc, ươt."],
      "lop-3/t2-bai-21-24": ["Bé kể lại 1 câu nói của cô giáo hôm nay và viết ra giấy, có dấu hai chấm và dấu ngoặc kép.",
        "Bé cùng bố mẹ tìm hiểu 1 lễ hội của quê mình và kể lại bằng 2 câu."],
      "lop-3/t2-bai-25-28": ["Bé kể 3 việc làm để bảo vệ Trái Đất trong 1 câu có dấu hai chấm.",
        "Bé nói 2 câu có “để”: em làm việc gì để làm gì (Em tắt điện để tiết kiệm điện)."],
      "lop-3/t2-bai-29-30": ["Bé cùng bố mẹ phân loại rác trong nhà một lần, rồi nói 1 câu khiến nhắc mọi người giữ vệ sinh.",
        "Bé nói 4 câu về Trái Đất: 1 câu kể, 1 câu hỏi, 1 câu cảm, 1 câu khiến."],
      "lop-4/t1-danh-tu": ["Bé nhìn quanh nhà, nói nhanh 5 danh từ chỉ đồ vật. Đổi lượt cho bố mẹ, ai nói lại từ cũ là thua!",
        "Bé đặt 1 câu có 1 danh từ chỉ người và 1 danh từ chỉ thời gian (Buổi tối, mẹ…)."],
      "lop-4/t1-nhan-hoa": ["Bé chọn 1 đồ vật trong nhà và nói chuyện với nó như với một người bạn (… ơi, …).",
        "Bé cùng bố mẹ nhìn ra cửa sổ, mỗi người nói 1 câu nhân hoá về cây, mây, nắng hoặc gió."],
      "lop-4/t1-danh-tu-rieng": ["Bé viết tên đầy đủ của mọi người trong nhà, nhớ viết hoa đúng.",
        "Bố mẹ nói 1 danh từ chung (thành phố, con sông…), bé nói 1 danh từ riêng hợp với nó (Đà Nẵng, sông Hồng…)."],
      "lop-4/t1-ten-co-quan": ["Bé viết tên trường của bé cho đúng cách viết hoa, rồi nhờ bố mẹ kiểm tra.",
        "Bé hỏi tên nơi bố mẹ làm việc, viết ra giấy và tách tên đó thành từng bộ phận."],
      "lop-4/t1-dong-tu": ["Chơi diễn kịch câm: bố mẹ làm 1 động tác, bé nói động từ chỉ động tác đó, rồi đổi vai.",
        "Bé kể 3 việc bé làm sáng nay và chỉ ra động từ trong mỗi câu."],
      "lop-4/t1-tu-dien": ["Bé xếp tên mọi người trong nhà theo thứ tự từ điển.",
        "Bé cùng bố mẹ tra nghĩa 1 từ lạ (từ điển giấy hoặc trên mạng) rồi đặt 1 câu với từ đó."],
      "lop-4/t1-tinh-tu": ["Chơi đoán đồ vật: bé tả 1 đồ vật bằng 3 tính từ, bố mẹ đoán xem là gì.",
        "Bé tả món ăn tối nay bằng 2 tính từ chỉ màu sắc và hương vị."],
      "lop-4/t1-muc-do": ["Bé so sánh chiều cao của 3 người trong nhà, dùng các từ hơi, khá, rất.",
        "Bố mẹ nói 1 màu, bé nói 2 từ chỉ mức độ khác nhau (xanh → xanh xanh, xanh ngắt)."],
      "lop-4/t1-gach-ngang": ["Bé viết lại 1 đoạn trò chuyện ngắn giữa bé và bố mẹ, nhớ dấu gạch ngang đầu dòng.",
        "Bé viết danh sách 3 việc cần làm ngày mai, mỗi việc 1 gạch đầu dòng."],
      "lop-4/t1-on-tu-loai": ["Bố mẹ nói 1 từ bất kì, bé nói nhanh: danh từ, động từ hay tính từ?",
        "Bé đặt 1 câu có đủ danh từ, động từ, tính từ và chỉ ra từng từ cho bố mẹ."],
      "lop-4/t2-cau": ["Bố mẹ viết 4 từ ra 4 mảnh giấy, xáo trộn, bé xếp lại thành câu.",
        "Bé mở 1 trang sách, đếm xem đoạn đầu tiên có mấy câu và cho biết vì sao."],
      "lop-4/t2-chu-vi-ngu": ["Bố mẹ nói chủ ngữ (Con mèo…), bé nói tiếp vị ngữ cho vui. Đổi lượt!",
        "Bé đặt 3 câu về bố hoặc mẹ: 1 câu có “là”, 1 câu nêu việc làm, 1 câu tả đặc điểm."],
      "lop-4/t2-trang-ngu-1": ["Bé kể 1 việc đã làm hôm nay, mở đầu bằng trạng ngữ chỉ thời gian hoặc nơi chốn.",
        "Bố mẹ hỏi “Khi nào?”, “Ở đâu?”, bé trả lời bằng câu có trạng ngữ."],
      "lop-4/t2-trang-ngu-2": ["Bé nói 1 câu mở đầu bằng “Để…” về việc giữ gìn sức khoẻ.",
        "Bé hoàn thành câu cùng bố mẹ: “Vì…, em…”, “Nhờ…, em…”, “Bằng…, em…”."],
      "lop-4/t2-ngoac": ["Bé viết 1 câu giới thiệu cuốn truyện bé thích nhất, nhớ dấu ngoặc kép.",
        "Bé viết 1 câu giới thiệu quê của mình, có dấu ngoặc đơn để chú thích tên tỉnh."],
      "lop-4/t2-lua-chon-tu": ["Bé tìm 3 từ có tiếng “bình” hoặc “kì” và đặt câu với 1 từ.",
        "Bố mẹ nói câu “Con mèo đi.”, bé thay từ “đi” bằng từ gợi tả hơn (rón rén bước…)."],
      "lop-4/t2-dau-cau": ["Bé cùng bố mẹ đọc 1 trang truyện, tìm 1 dấu gạch ngang, 1 dấu ngoặc kép hoặc 1 dấu hai chấm và nói công dụng.",
        "Bố mẹ đọc chậm 2 câu, bé viết lại và tự đặt dấu câu."]
    }
  };
})();
