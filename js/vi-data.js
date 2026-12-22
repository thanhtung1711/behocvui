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
        "Bé kể tên 3 công việc của người nông dân (cày ruộng, gieo mạ, gặt lúa…)."]
    }
  };
})();
