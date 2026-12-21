/* =========================================================================
   NỘI DUNG GAME (DATA) — tách rời khỏi engine (game.js)
   -------------------------------------------------------------------------
   Thêm bài mới = sửa file này, KHÔNG đụng vào game.js.

   Cấu trúc:
     GAME_DATA = {
       "<level-key>": {
         label:    tên hiển thị của cấp,
         color:    màu nền thẻ cấp,
         mechanic: cách chơi của cả cấp — 1 trong 3 giá trị (xem bên dưới),
                   áp dụng cho mọi chủ đề trong cấp; bỏ trống = "match"
         topics: {
           "<topic-key>": {
             label:  tên chủ đề (tiếng Việt),
             icon:   emoji biểu tượng chủ đề,
             source: nguồn giáo trình — "gs" (sách Global Success) | "cambridge"
             unit:   nhãn hiện trên thẻ chủ đề, vd "Unit 9" hoặc "Starters"
             mechanic: (KHÔNG bắt buộc) cách chơi riêng của chủ đề này,
                       ghi đè mechanic của cấp. Bỏ trống = theo cấp.
             items: [
               { word: "cat", emoji: "🐱", hint: "con mèo" },
               ...
             ],
             sentences: [   (KHÔNG bắt buộc, Lớp 3–5) câu điền từ vào chỗ trống
               { text: "I have a ___.", answer: "cat" },
               { text: "Do you have a pen? Yes, I ___.", answer: "do",
                 wrong: ["am", "is"], word: "pen" },
               ...
             ]
           }
         }
       }
     }

   Các cách chơi (giá trị của mechanic):
   - "match" : chọn từ — hiện 1 hình, bé chọn đúng TỪ tiếng Anh (hợp lớp nhỏ).
   - "spell" : xếp chữ — hiện 1 hình, bé XẾP các chữ cái thành từ (hợp lớp lớn).
               Chỉ dùng từ đơn (không dấu cách).
   - "jigsaw": ghép tranh rồi chọn từ — 4 → 20 mảnh, ghép xong thì chọn đúng từ.
               Cần hình có nhiều chi tiết; hình một màu trơn (🟥) thì các mảnh
               giống hệt nhau, bé không phân biệt được → dùng "match".
   - "emoji": engine tự lấy ảnh assets/images/emoji/<mã>.svg (Fluent Emoji).
   - "image" (tuỳ chọn): từ không có emoji rõ nghĩa → ảnh riêng trong
     assets/images/, vd  image: "clipart/nurse.svg"  (emoji vẫn là dự phòng).
     Không dùng hình gây nhầm (vd 💉 cho "nurse", 🏞️ cho cả lake/river/park).
   - "hint" (tiếng Việt): nghĩa của từ — hiện phụ ở kiểu "spell" và dùng trong
     lời giải thích câu sai (màn kết quả). Nên ghi cho mọi từ.
   - "sentences": mỗi câu có đúng 1 chỗ trống "___".
       answer : từ đúng điền vào.
       wrong  : 2 lựa chọn sai; bỏ trống = 2 từ khác trong items (chỉ dùng
                khi answer là 1 từ trong items, vì hình sẽ phân biệt).
       word   : từ trong items lấy làm hình minh hoạ; bỏ trống = answer.
       why    : (tuỳ chọn) lời giải thích riêng (tiếng Việt) khi bé chọn sai;
                bỏ trống = game tự giải thích theo dạng từ (am/is/are,
                do/does, -s, -ing, quá khứ, số nhiều, a/an…) hoặc theo nghĩa.
     NGỮ PHÁP chỉ dùng thì/cấu trúc sách đã học TỚI Unit của chủ đề đó
     (chủ đề Cambridge: tới Unit của chủ đề GS đứng trước). Lớp 3: be,
     have/like/play với I/you/we/they (chưa dùng -s ngôi 3), hiện tại tiếp
     diễn chỉ từ Unit 18 trở đi.
     Lớp 4: can (U5), There is…? (U6), When do you have…? (U7–8), quá khứ
     was/were (U10), hiện tại đơn ngôi 3 -s/does (U12+), hiện tại tiếp diễn
     (U20).
     Lớp 5: hiện tại đơn, would like to be (U5), like + -ing / Whose (U7–8),
     quá khứ đơn (U9+), will (U11+), should (U15).
     → Trình tự này theo hiểu biết, CHƯA đối chiếu sách Global Success thật.

   -------------------------------------------------------------------------
   GIÁO TRÌNH — xen kẽ 2 nguồn, bổ trợ cho nhau
   -------------------------------------------------------------------------
   Mỗi cấp xếp theo cặp: 1 chủ đề sách Global Success (📘, học trên lớp)
   → ngay sau là 1 chủ đề Cambridge cùng đề tài (🌍, mở rộng thêm từ).
   Mẫu giáo chưa học Global Success (sách bắt đầu từ lớp 1) → chỉ Cambridge.

   Global Success (NXB Giáo dục Việt Nam):
     - Lớp 1: bảng tổng hợp từ vựng (mytour.vn); tên Unit đối chiếu vietjack.
     - Lớp 2: các bài Lesson 1–2 trên vietjack.com (tieng-anh-2-kn).
     - Lớp 3: trang "Từ vựng Unit N" trên vietjack.com (tieng-anh-3-kn).
     - Lớp 4, 5: trang từ vựng vietjack.com (tieng-anh-4-moi / 5-moi, ghi
       "Global Success" nhưng CHƯA chắc là bản 2023/2024).
     - Lớp 1, 2 mỗi Unit chỉ 3–6 từ → gộp 4 Unit/chủ đề. Từ ghi "mở rộng" là
       thêm cùng đề tài, không có trong sách. Chỉ lấy từ có hình rõ nghĩa.
   Cambridge Young Learners (Pre A1 Starters / A1 Movers / A2 Flyers):
     - Từ chọn theo danh sách từ vựng chính thức của Cambridge, CHƯA đối chiếu
       lại với file PDF (cambridgeenglish.org) trong phiên làm việc này.
   ========================================================================= */

/** @type {any} */ (window).GAME_DATA = {

  /* ======================= MẪU GIÁO — chỉ Cambridge ======================= */
  "mau-giao": {
    label: "Mẫu giáo",
    color: "#ff8fab",
    mechanic: "jigsaw",
    topics: {
      "pets": {
        label: "Vật nuôi", icon: "🐶", source: "cambridge", unit: "Starters",
        items: [
          { word: "cat",      emoji: "🐱", hint: "con mèo" },
          { word: "dog",      emoji: "🐶", hint: "con chó" },
          { word: "cow",      emoji: "🐮", hint: "con bò" },
          { word: "duck",     emoji: "🦆", hint: "con vịt" },
          { word: "chicken",  emoji: "🐔", hint: "con gà" },
          { word: "horse",    emoji: "🐴", hint: "con ngựa" },
          { word: "goat",     emoji: "🐐", hint: "con dê" },
          { word: "sheep",    emoji: "🐑", hint: "con cừu" },
          { word: "donkey",   emoji: "🫏", hint: "con lừa" },
          { word: "mouse",    emoji: "🐭", hint: "con chuột" },
          { word: "fish",     emoji: "🐟", hint: "con cá" },
          { word: "bird",     emoji: "🐦", hint: "con chim" },
          { word: "frog",     emoji: "🐸", hint: "con ếch" },
          { word: "rabbit",   emoji: "🐰", hint: "con thỏ" },  // ngoài Starters
          { word: "pig",      emoji: "🐷", hint: "con lợn" }  // ngoài Starters
        ]
      },
      "wild-animals": {
        label: "Thú hoang dã", icon: "🦁", source: "cambridge", unit: "Starters",
        items: [
          { word: "elephant",    emoji: "🐘", hint: "con voi" },
          { word: "giraffe",     emoji: "🦒", hint: "hươu cao cổ" },
          { word: "hippo",       emoji: "🦛", hint: "hà mã" },
          { word: "tiger",       emoji: "🐯", hint: "con hổ" },
          { word: "zebra",       emoji: "🦓", hint: "ngựa vằn" },
          { word: "crocodile",   emoji: "🐊", hint: "cá sấu" },
          { word: "monkey",      emoji: "🐵", hint: "con khỉ" },
          { word: "snake",       emoji: "🐍", hint: "con rắn" },
          { word: "lizard",      emoji: "🦎", hint: "thằn lằn" },
          { word: "spider",      emoji: "🕷️", hint: "con nhện" },
          { word: "polar bear",  emoji: "🐻‍❄️", hint: "gấu Bắc Cực" },
          { word: "lion",        emoji: "🦁", hint: "sư tử" },  // ngoài Starters
          { word: "bear",        emoji: "🐻", hint: "con gấu" },  // ngoài Starters
          { word: "panda",       emoji: "🐼", hint: "gấu trúc" }  // ngoài Starters
        ]
      },
      "colours": {
        label: "Màu sắc", icon: "🎨", source: "cambridge", unit: "Starters",
        questionTypes: ["listen-pick-image", "pick-word"], // hình trơn/biểu tượng: không ghép tranh
        items: [
          { word: "red",     emoji: "❤️", hint: "màu đỏ" },
          { word: "orange",  emoji: "🧡", hint: "màu cam" },
          { word: "yellow",  emoji: "💛", hint: "màu vàng" },
          { word: "green",   emoji: "💚", hint: "màu xanh lá" },
          { word: "blue",    emoji: "💙", hint: "màu xanh dương" },
          { word: "purple",  emoji: "💜", hint: "màu tím" },
          { word: "brown",   emoji: "🤎", hint: "màu nâu" },
          { word: "black",   emoji: "🖤", hint: "màu đen" },
          { word: "white",   emoji: "🤍", hint: "màu trắng" },
          { word: "pink",    emoji: "🩷", hint: "màu hồng" },
          { word: "grey",    emoji: "🩶", hint: "màu xám" }
        ]
      },
      "numbers": {
        label: "Số đếm 1–10", icon: "🔢", source: "cambridge", unit: "Starters",
        questionTypes: ["listen-pick-image", "pick-word"], // hình trơn/biểu tượng: không ghép tranh
        items: [
          { word: "one",    emoji: "1️⃣", hint: "số 1" },
          { word: "two",    emoji: "2️⃣", hint: "số 2" },
          { word: "three",  emoji: "3️⃣", hint: "số 3" },
          { word: "four",   emoji: "4️⃣", hint: "số 4" },
          { word: "five",   emoji: "5️⃣", hint: "số 5" },
          { word: "six",    emoji: "6️⃣", hint: "số 6" },
          { word: "seven",  emoji: "7️⃣", hint: "số 7" },
          { word: "eight",  emoji: "8️⃣", hint: "số 8" },
          { word: "nine",   emoji: "9️⃣", hint: "số 9" },
          { word: "ten",    emoji: "🔟", hint: "số 10" }
        ]
      },
      "fruit": {
        label: "Trái cây", icon: "🍎", source: "cambridge", unit: "Starters",
        items: [
          { word: "apple",       emoji: "🍎", hint: "quả táo" },
          { word: "banana",      emoji: "🍌", hint: "quả chuối" },
          { word: "grapes",      emoji: "🍇", hint: "quả nho" },
          { word: "lemon",       emoji: "🍋", hint: "quả chanh vàng" },
          { word: "mango",       emoji: "🥭", hint: "quả xoài" },
          { word: "orange",      emoji: "🍊", hint: "quả cam" },
          { word: "pear",        emoji: "🍐", hint: "quả lê" },
          { word: "pineapple",   emoji: "🍍", hint: "quả dứa" },
          { word: "watermelon",  emoji: "🍉", hint: "dưa hấu" },
          { word: "coconut",     emoji: "🥥", hint: "quả dừa" },
          { word: "kiwi",        emoji: "🥝", hint: "quả kiwi" },
          { word: "strawberry",  emoji: "🍓", hint: "quả dâu tây" },  // ngoài Starters
          { word: "cherries",    emoji: "🍒", hint: "quả anh đào" },  // ngoài Starters
          { word: "peach",       emoji: "🍑", hint: "quả đào" }  // ngoài Starters
        ]
      },
      "food": {
        label: "Đồ ăn, thức uống", icon: "🍞", source: "cambridge", unit: "Starters",
        items: [
          { word: "bread",      emoji: "🍞", hint: "bánh mì" },
          { word: "burger",     emoji: "🍔", hint: "bánh hăm-bơ-gơ" },
          { word: "cake",       emoji: "🍰", hint: "bánh ngọt" },
          { word: "carrot",     emoji: "🥕", hint: "cà rốt" },
          { word: "chips",      emoji: "🍟", hint: "khoai tây chiên" },
          { word: "chocolate",  emoji: "🍫", hint: "sô-cô-la" },
          { word: "egg",        emoji: "🥚", hint: "quả trứng" },
          { word: "ice cream",  emoji: "🍦", hint: "kem" },
          { word: "juice",      emoji: "🧃", hint: "nước hoa quả" },
          { word: "meat",       emoji: "🥩", hint: "thịt" },
          { word: "milk",       emoji: "🥛", hint: "sữa" },
          { word: "onion",      emoji: "🧅", hint: "củ hành" },
          { word: "potato",     emoji: "🥔", hint: "khoai tây" },
          { word: "rice",       emoji: "🍚", hint: "cơm" },
          { word: "sausage",    emoji: "🌭", hint: "xúc xích" },
          { word: "sweets",     emoji: "🍬", hint: "kẹo" },
          { word: "tomato",     emoji: "🍅", hint: "cà chua" },
          { word: "water",      emoji: "💧", hint: "nước" }
        ]
      },
      "body": {
        label: "Cơ thể", icon: "✋", source: "cambridge", unit: "Starters",
        items: [
          { word: "arm",    emoji: "💪", hint: "cánh tay" },
          { word: "ear",    emoji: "👂", hint: "cái tai" },
          { word: "eye",    emoji: "👁️", hint: "con mắt" },
          { word: "foot",   emoji: "🦶", hint: "bàn chân" },
          { word: "hand",   emoji: "✋", hint: "bàn tay" },
          { word: "leg",    emoji: "🦵", hint: "cái chân" },
          { word: "mouth",  emoji: "👄", hint: "cái miệng" },
          { word: "nose",   emoji: "👃", hint: "cái mũi" },
          { word: "face",   emoji: "🙂", hint: "khuôn mặt" },
          { word: "tooth",  emoji: "🦷", hint: "cái răng" }  // ngoài Starters
        ]
      },
      "clothes": {
        label: "Quần áo", icon: "👕", source: "cambridge", unit: "Starters",
        items: [
          { word: "bag",      emoji: "🎒", hint: "cặp sách" },
          { word: "cap",      emoji: "🧢", hint: "mũ lưỡi trai" },
          { word: "boots",    emoji: "🥾", hint: "đôi ủng" },
          { word: "dress",    emoji: "👗", hint: "váy" },
          { word: "glasses",  emoji: "👓", hint: "kính mắt" },
          { word: "hat",      emoji: "👒", hint: "cái mũ" },
          { word: "jacket",   emoji: "🧥", hint: "áo khoác" },
          { word: "jeans",    emoji: "👖", hint: "quần bò" },
          { word: "shirt",    emoji: "👔", hint: "áo sơ mi" },
          { word: "shoes",    emoji: "👟", hint: "đôi giày" },
          { word: "shorts",   emoji: "🩳", hint: "quần đùi" },
          { word: "socks",    emoji: "🧦", hint: "đôi tất" },
          { word: "T-shirt",  emoji: "👕", hint: "áo phông" },
          { word: "scarf",    emoji: "🧣", hint: "khăn quàng" },  // ngoài Starters
          { word: "gloves",   emoji: "🧤", hint: "găng tay" }  // ngoài Starters
        ]
      },
      "toys": {
        label: "Đồ chơi", icon: "🧸", source: "cambridge", unit: "Starters",
        items: [
          { word: "ball",        emoji: "⚽", hint: "quả bóng" },
          { word: "balloon",     emoji: "🎈", hint: "bóng bay" },  // ngoài Starters
          { word: "bike",        emoji: "🚲", hint: "xe đạp" },
          { word: "boat",        emoji: "⛵", hint: "con thuyền" },
          { word: "doll",        emoji: "🪆", hint: "búp bê" },
          { word: "kite",        emoji: "🪁", hint: "con diều" },
          { word: "robot",       emoji: "🤖", hint: "người máy" },
          { word: "teddy bear",  emoji: "🧸", hint: "gấu bông" },
          { word: "train",       emoji: "🚂", hint: "tàu hoả" },
          { word: "guitar",      emoji: "🎸", hint: "đàn ghi-ta" },
          { word: "piano",       emoji: "🎹", hint: "đàn pi-a-nô" },
          { word: "camera",      emoji: "📷", hint: "máy ảnh" },
          { word: "drum",        emoji: "🥁", hint: "cái trống" },  // ngoài Starters
          { word: "video game",  emoji: "🎮", hint: "trò chơi điện tử" }
        ]
      },
      "home": {
        label: "Trong nhà", icon: "🏠", source: "cambridge", unit: "Starters",
        items: [
          { word: "bath",        emoji: "🛁", hint: "bồn tắm" },
          { word: "bed",         emoji: "🛏️", hint: "cái giường" },
          { word: "chair",       emoji: "🪑", hint: "cái ghế" },
          { word: "clock",       emoji: "🕰️", hint: "đồng hồ" },
          { word: "door",        emoji: "🚪", hint: "cái cửa" },
          { word: "mirror",      emoji: "🪞", hint: "cái gương" },
          { word: "phone",       emoji: "📱", hint: "điện thoại" },
          { word: "sofa",        emoji: "🛋️", hint: "ghế sô-pha" },
          { word: "television",  emoji: "📺", hint: "ti vi" },
          { word: "window",      emoji: "🪟", hint: "cửa sổ" },
          { word: "box",         emoji: "📦", hint: "cái hộp" },
          { word: "picture",     emoji: "🖼️", hint: "bức tranh" },
          { word: "radio",       emoji: "📻", hint: "đài" },
          { word: "house",       emoji: "🏠", hint: "ngôi nhà" },
          { word: "key",         emoji: "🔑", hint: "chìa khoá" }  // ngoài Starters
        ]
      },
      "transport": {
        label: "Phương tiện", icon: "🚗", source: "cambridge", unit: "Starters",
        items: [
          { word: "bike",        emoji: "🚲", hint: "xe đạp" },
          { word: "boat",        emoji: "⛵", hint: "con thuyền" },
          { word: "bus",         emoji: "🚌", hint: "xe buýt" },
          { word: "car",         emoji: "🚗", hint: "ô tô" },
          { word: "helicopter",  emoji: "🚁", hint: "trực thăng" },
          { word: "lorry",       emoji: "🚚", hint: "xe tải" },
          { word: "motorbike",   emoji: "🏍️", hint: "xe máy" },
          { word: "plane",       emoji: "✈️", hint: "máy bay" },
          { word: "ship",        emoji: "🚢", hint: "tàu thuỷ" },
          { word: "train",       emoji: "🚆", hint: "tàu hoả" },
          { word: "taxi",        emoji: "🚕", hint: "xe tắc-xi" },  // ngoài Starters
          { word: "tractor",     emoji: "🚜", hint: "máy kéo" }  // ngoài Starters
        ]
      }
    }
  },

  /* ================================ LỚP 1 ================================ */
  /* GS lớp 1: mỗi Unit chỉ 3–6 từ (dạy theo chữ cái) → gộp 4 Unit/chủ đề. Nguồn: mytour.vn (bảng tổng hợp), đối chiếu tên Unit với vietjack.com. */
  "lop-1": {
    label: "Lớp 1",
    color: "#ffb703",
    mechanic: "match",
    topics: {
      "gs-u1-4": {
        label: "Sân trường & ở nhà", icon: "⚽", source: "gs", unit: "Unit 1–4",
        // GS1 U1 In the school playground · U2 In the dining room · U3 At the street market · U4 In the bedroom
        items: [
          { word: "ball",  emoji: "⚽", hint: "quả bóng" },  // U1
          { word: "bike",  emoji: "🚲", hint: "xe đạp" },  // U1
          { word: "book",  emoji: "📕", hint: "quyển sách" },  // U1
          { word: "cake",  emoji: "🍰", hint: "bánh ngọt" },  // U2
          { word: "car",   emoji: "🚗", hint: "xe ô tô" },  // U2
          { word: "cat",   emoji: "🐱", hint: "con mèo" },  // U2
          { word: "cup",   emoji: "☕", hint: "cái cốc" },  // U2
          { word: "apple", emoji: "🍎", hint: "quả táo" },  // U3
          { word: "bag",   emoji: "👜", hint: "cái túi" },  // U3
          { word: "hat",   emoji: "👒", hint: "cái mũ" },  // U3
          { word: "can",   emoji: "🥫", hint: "cái lon" },  // U3
          { word: "dog",   emoji: "🐶", hint: "con chó" },  // U4
          { word: "door",  emoji: "🚪", hint: "cái cửa" },  // U4
          { word: "duck",  emoji: "🦆", hint: "con vịt" },  // U4
          { word: "bed",   emoji: "🛏️", hint: "cái giường" }  // U4 — mở rộng (bedroom)
        ]
      },
      "cam-school": {
        label: "Ở trường", icon: "🏫", source: "cambridge", unit: "Starters",
        // Starters: school
        items: [
          { word: "school",   emoji: "🏫", hint: "trường học" },
          { word: "teacher",  emoji: "🧑‍🏫", hint: "giáo viên" },
          { word: "book",     emoji: "📖", hint: "quyển sách" },
          { word: "pen",      emoji: "🖊️", hint: "cái bút" },
          { word: "pencil",   emoji: "✏️", hint: "bút chì" },
          { word: "ruler",    emoji: "📏", hint: "thước kẻ" },
          { word: "crayon",   emoji: "🖍️", hint: "bút sáp màu" },
          { word: "bag",      emoji: "🎒", hint: "cặp sách" },
          { word: "chair",    emoji: "🪑", hint: "cái ghế" },
          { word: "computer", emoji: "💻", hint: "máy tính" },
          { word: "paint",    emoji: "🎨", hint: "màu vẽ" },
          { word: "paper",    emoji: "📄", hint: "tờ giấy" },
          { word: "picture",  emoji: "🖼️", hint: "bức tranh" },
          { word: "scissors", emoji: "✂️", hint: "cái kéo" }  // ngoài Starters
        ]
      },
      "gs-u5-8": {
        label: "Lớp học & công viên", icon: "✏️", source: "gs", unit: "Unit 5–8",
        // GS1 U5 At the fish and chip shop · U6 In the classroom · U7 In the garden · U8 In the park
        items: [
          { word: "chicken", emoji: "🍗", hint: "thịt gà" },  // U5
          { word: "chips",   emoji: "🍟", hint: "khoai tây chiên" },  // U5
          { word: "fish",    emoji: "🐟", hint: "con cá" },  // U5
          { word: "milk",    emoji: "🥛", hint: "sữa" },  // U5
          { word: "bell",    emoji: "🔔", hint: "cái chuông" },  // U6
          { word: "pen",     emoji: "🖊️", hint: "cái bút" },  // U6
          { word: "pencil",  emoji: "✏️", hint: "bút chì" },  // U6
          { word: "red",     emoji: "🟥", hint: "màu đỏ" },  // U6
          { word: "drawing", emoji: "🖼️", hint: "bức vẽ" },  // U6
          { word: "garden",  emoji: "🏡", hint: "khu vườn" },  // U7
          { word: "girl",    emoji: "👧", hint: "bé gái" },  // U7
          { word: "goat",    emoji: "🐐", hint: "con dê" },  // U7
          { word: "hand",    emoji: "✋", hint: "bàn tay" },  // U8
          { word: "horse",   emoji: "🐴", hint: "con ngựa" },  // U8
          { word: "park",    emoji: "⛲", hint: "công viên" }  // U8
        ]
      },
      "cam-food": {
        label: "Đồ ăn & đồ uống", icon: "🍔", source: "cambridge", unit: "Starters",
        // Starters: food and drink
        items: [
          { word: "ice cream", emoji: "🍦", hint: "kem" },
          { word: "chocolate", emoji: "🍫", hint: "sô-cô-la" },
          { word: "sweets",    emoji: "🍬", hint: "kẹo" },
          { word: "burger",    emoji: "🍔", hint: "bánh hăm-bơ-gơ" },
          { word: "sausage",   emoji: "🌭", hint: "xúc xích" },
          { word: "chips",     emoji: "🍟", hint: "khoai tây chiên" },
          { word: "bread",     emoji: "🍞", hint: "bánh mì" },
          { word: "egg",       emoji: "🥚", hint: "quả trứng" },
          { word: "rice",      emoji: "🍚", hint: "cơm" },
          { word: "meat",      emoji: "🥩", hint: "thịt" },
          { word: "juice",     emoji: "🧃", hint: "nước ép" },
          { word: "milk",      emoji: "🥛", hint: "sữa" },
          { word: "water",     emoji: "💧", hint: "nước" },
          { word: "cake",      emoji: "🍰", hint: "bánh ngọt" }
        ]
      },
      "gs-u9-12": {
        label: "Cửa hàng & vườn thú", icon: "🐵", source: "gs", unit: "Unit 9–12",
        // GS1 U9 In the shop · U10 At the zoo · U11 At the bus stop · U12 At the lake
        items: [
          { word: "clock",  emoji: "🕰️", hint: "đồng hồ" },  // U9
          { word: "lock",   emoji: "🔒", hint: "ổ khoá" },  // U9
          { word: "pot",    emoji: "🍲", hint: "cái nồi" },  // U9
          { word: "monkey", emoji: "🐵", hint: "con khỉ" },  // U10
          { word: "mango",  emoji: "🥭", hint: "quả xoài" },  // U10
          { word: "mother", emoji: "👩", hint: "mẹ" },  // U10
          { word: "mouse",  emoji: "🐭", hint: "con chuột" },  // U10
          { word: "boy",    emoji: "👦", hint: "bé trai" },  // U11
          { word: "bus",    emoji: "🚌", hint: "xe buýt" },  // U11
          { word: "sun",    emoji: "☀️", hint: "mặt trời" },  // U11
          { word: "truck",  emoji: "🚚", hint: "xe tải" },  // U11
          { word: "run",    emoji: "🏃", hint: "chạy" },  // U11
          { word: "lake",   emoji: "🏞️", image: "clipart/lake.png", hint: "cái hồ" },  // U12
          { word: "leaf",   emoji: "🍃", hint: "chiếc lá" },  // U12
          { word: "lemon",  emoji: "🍋", hint: "quả chanh" }  // U12
        ]
      },
      "cam-animals": {
        label: "Thế giới con vật", icon: "🐊", source: "cambridge", unit: "Starters",
        // Starters: animals
        items: [
          { word: "bear",       emoji: "🐻", hint: "con gấu" },
          { word: "bird",       emoji: "🐦", hint: "con chim" },
          { word: "crocodile",  emoji: "🐊", hint: "cá sấu" },
          { word: "elephant",   emoji: "🐘", hint: "con voi" },
          { word: "frog",       emoji: "🐸", hint: "con ếch" },
          { word: "giraffe",    emoji: "🦒", hint: "hươu cao cổ" },
          { word: "hippo",      emoji: "🦛", hint: "hà mã" },
          { word: "jellyfish",  emoji: "🪼", hint: "con sứa" },
          { word: "lizard",     emoji: "🦎", hint: "thằn lằn" },
          { word: "monkey",     emoji: "🐵", hint: "con khỉ" },
          { word: "polar bear", emoji: "🐻‍❄️", hint: "gấu bắc cực" },
          { word: "snake",      emoji: "🐍", hint: "con rắn" },
          { word: "spider",     emoji: "🕷️", hint: "con nhện" },
          { word: "tiger",      emoji: "🐯", hint: "con hổ" },
          { word: "zebra",      emoji: "🦓", hint: "ngựa vằn" }
        ]
      },
      "gs-u13-16": {
        label: "Căng tin & đồ chơi", icon: "🧸", source: "gs", unit: "Unit 13–16",
        // GS1 U13 In the school canteen · U14 In the toy shop · U15 At the football match · U16 At home
        items: [
          { word: "banana",     emoji: "🍌", hint: "quả chuối" },  // U13
          { word: "noodles",    emoji: "🍜", hint: "mì sợi" },  // U13
          { word: "nut",        emoji: "🥜", hint: "hạt lạc" },  // U13
          { word: "teddy bear", emoji: "🧸", hint: "gấu bông" },  // U14
          { word: "tiger",      emoji: "🐯", hint: "con hổ" },  // U14
          { word: "turtle",     emoji: "🐢", hint: "con rùa" },  // U14
          { word: "face",       emoji: "🙂", hint: "khuôn mặt" },  // U15
          { word: "father",     emoji: "👨", hint: "bố" },  // U15
          { word: "foot",       emoji: "🦶", hint: "bàn chân" },  // U15
          { word: "football",   emoji: "⚽", hint: "bóng đá" },  // U15
          { word: "home",       emoji: "🏠", hint: "ngôi nhà" },  // U16
          { word: "water",      emoji: "💧", hint: "nước" },  // U16
          { word: "window",     emoji: "🪟", hint: "cửa sổ" }  // U16
        ]
      },
      "cam-world": {
        label: "Thiên nhiên quanh em", icon: "🌳", source: "cambridge", unit: "Starters",
        // Starters: the world around us, places
        items: [
          { word: "beach",      emoji: "🏖️", hint: "bãi biển" },
          { word: "sea",        emoji: "🌊", hint: "biển" },
          { word: "shell",      emoji: "🐚", hint: "vỏ sò" },
          { word: "sun",        emoji: "☀️", hint: "mặt trời" },
          { word: "tree",       emoji: "🌳", hint: "cái cây" },
          { word: "flower",     emoji: "🌼", hint: "bông hoa" },
          { word: "park",       emoji: "⛲", hint: "công viên" },
          { word: "house",      emoji: "🏠", hint: "ngôi nhà" },
          { word: "shop",       emoji: "🏪", hint: "cửa hàng" },
          { word: "playground", emoji: "🛝", hint: "sân chơi" },
          { word: "rainbow",    emoji: "🌈", hint: "cầu vồng" },  // ngoài Starters
          { word: "moon",       emoji: "🌙", hint: "mặt trăng" },  // ngoài Starters
          { word: "star",       emoji: "⭐", hint: "ngôi sao" }  // ngoài Starters
        ]
      },
      "gs-numbers": {
        label: "Số đếm 1–10", icon: "🔢", source: "gs", unit: "Unit 9, 16",
        // GS1 U9 (one–five) · U16 (six–ten)
        items: [
          { word: "one",   emoji: "1️⃣", hint: "số một" },
          { word: "two",   emoji: "2️⃣", hint: "số hai" },
          { word: "three", emoji: "3️⃣", hint: "số ba" },
          { word: "four",  emoji: "4️⃣", hint: "số bốn" },
          { word: "five",  emoji: "5️⃣", hint: "số năm" },
          { word: "six",   emoji: "6️⃣", hint: "số sáu" },
          { word: "seven", emoji: "7️⃣", hint: "số bảy" },
          { word: "eight", emoji: "8️⃣", hint: "số tám" },
          { word: "nine",  emoji: "9️⃣", hint: "số chín" },
          { word: "ten",   emoji: "🔟", hint: "số mười" }
        ]
      },
      "cam-sports": {
        label: "Thể thao & giải trí", icon: "🏀", source: "cambridge", unit: "Starters",
        // Starters: sports and leisure
        items: [
          { word: "football",     emoji: "⚽", hint: "bóng đá" },
          { word: "basketball",   emoji: "🏀", hint: "bóng rổ" },
          { word: "baseball",     emoji: "⚾", hint: "bóng chày" },
          { word: "tennis",       emoji: "🎾", hint: "quần vợt" },
          { word: "badminton",    emoji: "🏸", hint: "cầu lông" },
          { word: "table tennis", emoji: "🏓", hint: "bóng bàn" },
          { word: "hockey",       emoji: "🏑", hint: "khúc côn cầu" },
          { word: "skateboard",   emoji: "🛹", hint: "ván trượt" },
          { word: "kite",         emoji: "🪁", hint: "cái diều" },
          { word: "guitar",       emoji: "🎸", hint: "đàn ghi-ta" },
          { word: "piano",        emoji: "🎹", hint: "đàn pi-a-nô" },
          { word: "camera",       emoji: "📷", hint: "máy ảnh" },
          { word: "game",         emoji: "🎮", hint: "trò chơi" },
          { word: "swim",         emoji: "🏊", hint: "bơi" },
          { word: "ride a bike",  emoji: "🚴", hint: "đạp xe" }
        ]
      },
      "cam-actions": {
        label: "Hoạt động của em", icon: "🏃", source: "cambridge", unit: "Starters",
        // Starters: động từ chỉ hoạt động
        items: [
          { word: "run",    emoji: "🏃", hint: "chạy" },
          { word: "walk",   emoji: "🚶", hint: "đi bộ" },
          { word: "swim",   emoji: "🏊", hint: "bơi" },
          { word: "dance",  emoji: "💃", hint: "nhảy múa" },
          { word: "sing",   emoji: "🎤", hint: "hát" },
          { word: "read",   emoji: "📖", hint: "đọc" },
          { word: "write",  emoji: "✍️", hint: "viết" },
          { word: "clap",   emoji: "👏", hint: "vỗ tay" },
          { word: "wave",   emoji: "👋", hint: "vẫy tay" },
          { word: "smile",  emoji: "😊", hint: "mỉm cười" },
          { word: "eat",    emoji: "😋", hint: "ăn" },
          { word: "drink",  emoji: "🥤", hint: "uống" },
          { word: "listen", emoji: "🎧", hint: "nghe" },
          { word: "talk",   emoji: "🗣️", hint: "nói chuyện" },
          { word: "climb",  emoji: "🧗", hint: "leo trèo" },  // ngoài Starters
          { word: "sleep",  emoji: "😴", hint: "ngủ" }  // ngoài Starters
        ]
      }
    }
  },

  /* ================================ LỚP 2 ================================ */
  /* GS lớp 2: mỗi Unit 3 từ (theo chữ cái) → gộp 4 Unit/chủ đề + vài từ mở rộng cùng đề tài. Nguồn: các bài Lesson 1–2 trên vietjack.com (tieng-anh-2-kn). */
  "lop-2": {
    label: "Lớp 2",
    color: "#8ecae6",
    mechanic: "spell",
    topics: {
      "gs-u1-4": {
        label: "Tiệc sinh nhật & biển", icon: "🍕", source: "gs", unit: "Unit 1–4",
        // GS2 U1 At my birthday party · U2 In the backyard · U3 At the seaside · U4 In the countryside
        items: [
          { word: "pasta",   emoji: "🍝", hint: "mì ống" },  // U1
          { word: "popcorn", emoji: "🍿", hint: "bỏng ngô" },  // U1
          { word: "pizza",   emoji: "🍕", hint: "bánh pi-da" },  // U1
          { word: "cake",    emoji: "🎂", hint: "bánh sinh nhật" },  // mở rộng (U1)
          { word: "balloon", emoji: "🎈", hint: "bóng bay" },  // mở rộng (U1)
          { word: "kite",    emoji: "🪁", hint: "cái diều" },  // U2
          { word: "bike",    emoji: "🚲", hint: "xe đạp" },  // U2
          { word: "kitten",  emoji: "🐈", hint: "mèo con" },  // U2
          { word: "sea",     emoji: "🌊", hint: "biển" },  // U3
          { word: "sail",    emoji: "⛵", hint: "cánh buồm" },  // U3
          { word: "shell",   emoji: "🐚", hint: "vỏ sò" },  // mở rộng (U3)
          { word: "rainbow", emoji: "🌈", hint: "cầu vồng" },  // U4
          { word: "river",   emoji: "🏞️", image: "clipart/river.svg", hint: "dòng sông" },  // U4
          { word: "road",    emoji: "🛣️", hint: "con đường" }  // U4
        ]
      },
      "cam-toys": {
        label: "Đồ chơi", icon: "🤖", source: "cambridge", unit: "Starters",
        // Starters: toys
        items: [
          { word: "robot",      emoji: "🤖", hint: "rô-bốt" },
          { word: "teddy bear", emoji: "🧸", hint: "gấu bông" },
          { word: "doll",       emoji: "🪆", hint: "búp bê" },
          { word: "ball",       emoji: "⚽", hint: "quả bóng" },
          { word: "kite",       emoji: "🪁", hint: "cái diều" },
          { word: "balloon",    emoji: "🎈", hint: "bóng bay" },  // ngoài Starters
          { word: "puzzle",     emoji: "🧩", hint: "trò xếp hình" },  // ngoài Starters
          { word: "drum",       emoji: "🥁", hint: "cái trống" },
          { word: "guitar",     emoji: "🎸", hint: "đàn ghi-ta" },
          { word: "piano",      emoji: "🎹", hint: "đàn pi-a-nô" },
          { word: "game",       emoji: "🎮", hint: "trò chơi" },
          { word: "monster",    emoji: "👾", hint: "quái vật" },
          { word: "alien",      emoji: "👽", hint: "người ngoài hành tinh" },
          { word: "car",        emoji: "🚗", hint: "xe ô tô" }
        ]
      },
      "gs-u5-8": {
        label: "Nông trại & làng quê", icon: "🦊", source: "gs", unit: "Unit 5–8",
        // GS2 U5 In the classroom · U6 On the farm · U7 In the kitchen · U8 In the village
        items: [
          { word: "question",   emoji: "❓", hint: "câu hỏi" },  // U5
          { word: "square",     emoji: "🔲", hint: "hình vuông" },  // U5
          { word: "box",        emoji: "📦", hint: "cái hộp" },  // U6
          { word: "fox",        emoji: "🦊", hint: "con cáo" },  // U6
          { word: "ox",         emoji: "🐂", hint: "con bò đực" },  // U6
          { word: "cow",        emoji: "🐄", hint: "con bò" },  // mở rộng (U6)
          { word: "sheep",      emoji: "🐑", hint: "con cừu" },  // mở rộng (U6)
          { word: "pig",        emoji: "🐖", hint: "con lợn" },  // mở rộng (U6)
          { word: "juice",      emoji: "🧃", hint: "nước ép" },  // U7
          { word: "jelly",      emoji: "🍮", image: "clipart/jelly.svg", hint: "thạch" },  // U7
          { word: "cup",        emoji: "☕", hint: "cái cốc" },  // mở rộng (U7)
          { word: "village",    emoji: "🏘️", hint: "ngôi làng" },  // U8
          { word: "van",        emoji: "🚐", hint: "xe tải nhỏ" },  // U8
          { word: "volleyball", emoji: "🏐", hint: "bóng chuyền" }  // U8
        ]
      },
      "cam-small-animals": {
        label: "Con vật nhỏ", icon: "🐞", source: "cambridge", unit: "Starters",
        // Starters + Movers: small animals
        items: [
          { word: "bee",       emoji: "🐝", hint: "con ong" },  // ngoài Starters
          { word: "butterfly", emoji: "🦋", hint: "con bướm" },  // ngoài Starters
          { word: "ant",       emoji: "🐜", hint: "con kiến" },  // ngoài Starters
          { word: "spider",    emoji: "🕷️", hint: "con nhện" },
          { word: "snail",     emoji: "🐌", hint: "con ốc sên" },  // ngoài Starters
          { word: "worm",      emoji: "🪱", hint: "con giun" },  // ngoài Starters
          { word: "ladybird",  emoji: "🐞", hint: "bọ rùa" },  // ngoài Starters
          { word: "bird",      emoji: "🐦", hint: "con chim" },
          { word: "frog",      emoji: "🐸", hint: "con ếch" },
          { word: "lizard",    emoji: "🦎", hint: "thằn lằn" },
          { word: "mouse",     emoji: "🐭", hint: "con chuột" },
          { word: "duck",      emoji: "🦆", hint: "con vịt" },
          { word: "fish",      emoji: "🐟", hint: "con cá" },
          { word: "snake",     emoji: "🐍", hint: "con rắn" }
        ]
      },
      "gs-u9-12": {
        label: "Cửa hàng & sân chơi", icon: "🍇", source: "gs", unit: "Unit 9–12",
        // GS2 U9 In the grocery store · U10 At the zoo · U11 In the playground · U12 At the cafe
        items: [
          { word: "yams",    emoji: "🍠", hint: "khoai sọ" },  // U9
          { word: "yo-yo",   emoji: "🪀", hint: "cái yo-yo" },  // U9
          { word: "milk",    emoji: "🥛", hint: "sữa" },  // mở rộng (U9)
          { word: "bread",   emoji: "🍞", hint: "bánh mì" },  // mở rộng (U9)
          { word: "zebra",   emoji: "🦓", hint: "ngựa vằn" },  // U10
          { word: "zebu",    emoji: "🐃", image: "clipart/zebu.svg", hint: "bò u" },  // U10
          { word: "sliding", emoji: "🛝", hint: "trượt cầu trượt" },  // U11
          { word: "riding",  emoji: "🚴", hint: "đạp xe" },  // U11
          { word: "driving", emoji: "🚗", hint: "lái ô tô" },  // U11
          { word: "grapes",  emoji: "🍇", hint: "quả nho" },  // U12
          { word: "cake",    emoji: "🍰", hint: "bánh ngọt" },  // U12
          { word: "tea",     emoji: "🍵", hint: "trà" },  // mở rộng (U12)
          { word: "coffee",  emoji: "☕", hint: "cà phê" }  // mở rộng (U12)
        ]
      },
      "cam-fruit-veg": {
        label: "Rau củ quả", icon: "🍍", source: "cambridge", unit: "Starters",
        // Starters: food (fruit and vegetables)
        items: [
          { word: "apple",      emoji: "🍎", hint: "quả táo" },
          { word: "banana",     emoji: "🍌", hint: "quả chuối" },
          { word: "coconut",    emoji: "🥥", hint: "quả dừa" },
          { word: "grapes",     emoji: "🍇", hint: "quả nho" },
          { word: "lemon",      emoji: "🍋", hint: "quả chanh" },
          { word: "mango",      emoji: "🥭", hint: "quả xoài" },
          { word: "orange",     emoji: "🍊", hint: "quả cam" },
          { word: "pear",       emoji: "🍐", hint: "quả lê" },
          { word: "pineapple",  emoji: "🍍", hint: "quả dứa" },
          { word: "watermelon", emoji: "🍉", hint: "dưa hấu" },
          { word: "carrot",     emoji: "🥕", hint: "cà rốt" },
          { word: "potato",     emoji: "🥔", hint: "khoai tây" },
          { word: "tomato",     emoji: "🍅", hint: "cà chua" },
          { word: "onion",      emoji: "🧅", hint: "củ hành" },
          { word: "bean",       emoji: "🫘", hint: "hạt đậu" }
        ]
      },
      "gs-u13-16": {
        label: "Gia đình & cắm trại", icon: "⛺", source: "gs", unit: "Unit 13–16",
        // GS2 U13 In the maths class · U14 At home · U15 In the clothes shop · U16 At the campsite (số 11–20 không có hình nên chưa đưa vào)
        items: [
          { word: "ball",        emoji: "⚽", hint: "quả bóng" },  // U13
          { word: "doll",        emoji: "🪆", hint: "búp bê" },  // U13
          { word: "sister",      emoji: "👧", hint: "chị / em gái" },  // U14
          { word: "brother",     emoji: "👦", hint: "anh / em trai" },  // U14
          { word: "grandmother", emoji: "👵", hint: "bà" },  // U14
          { word: "grandfather", emoji: "👴", hint: "ông" },  // mở rộng (U14)
          { word: "baby",        emoji: "👶", hint: "em bé" },  // mở rộng (U14)
          { word: "shirt",       emoji: "👔", hint: "áo sơ mi" },  // U15
          { word: "shorts",      emoji: "🩳", hint: "quần soóc" },  // U15
          { word: "shoes",       emoji: "👟", hint: "đôi giày" },  // U15
          { word: "shop",        emoji: "🏪", hint: "cửa hàng" },  // U15
          { word: "tent",        emoji: "⛺", hint: "cái lều" },  // U16
          { word: "teapot",      emoji: "🫖", hint: "ấm trà" }  // U16
        ]
      },
      "cam-clothes": {
        label: "Quần áo", icon: "👗", source: "cambridge", unit: "Starters",
        // Starters: clothes
        items: [
          { word: "dress",   emoji: "👗", hint: "váy liền" },
          { word: "glasses", emoji: "👓", hint: "kính mắt" },
          { word: "hat",     emoji: "👒", hint: "cái mũ" },
          { word: "jacket",  emoji: "🧥", hint: "áo khoác" },
          { word: "jeans",   emoji: "👖", hint: "quần bò" },
          { word: "shirt",   emoji: "👔", hint: "áo sơ mi" },
          { word: "shoe",    emoji: "👞", hint: "chiếc giày" },
          { word: "shorts",  emoji: "🩳", hint: "quần soóc" },
          { word: "sock",    emoji: "🧦", hint: "chiếc tất" },
          { word: "boots",   emoji: "👢", hint: "đôi bốt" },  // ngoài Starters
          { word: "scarf",   emoji: "🧣", hint: "khăn quàng" },  // ngoài Starters
          { word: "gloves",  emoji: "🧤", hint: "găng tay" },  // ngoài Starters
          { word: "watch",   emoji: "⌚", hint: "đồng hồ đeo tay" },  // ngoài Starters
          { word: "bag",     emoji: "👜", hint: "cái túi" },
          { word: "cap",     emoji: "🧢", hint: "mũ lưỡi trai" }  // ngoài Starters
        ]
      },
      "cam-home": {
        label: "Đồ vật trong nhà", icon: "🛋️", source: "cambridge", unit: "Starters",
        // Starters: the home
        items: [
          { word: "bath",       emoji: "🛁", hint: "bồn tắm" },
          { word: "bed",        emoji: "🛏️", hint: "cái giường" },
          { word: "chair",      emoji: "🪑", hint: "cái ghế" },
          { word: "clock",      emoji: "🕰️", hint: "đồng hồ" },
          { word: "door",       emoji: "🚪", hint: "cái cửa" },
          { word: "window",     emoji: "🪟", hint: "cửa sổ" },
          { word: "mirror",     emoji: "🪞", hint: "cái gương" },
          { word: "sofa",       emoji: "🛋️", hint: "ghế sofa" },
          { word: "phone",      emoji: "📱", hint: "điện thoại" },
          { word: "television", emoji: "📺", hint: "ti vi" },
          { word: "computer",   emoji: "💻", hint: "máy tính" },
          { word: "picture",    emoji: "🖼️", hint: "bức tranh" },
          { word: "lamp",       emoji: "💡", hint: "cái đèn" },
          { word: "house",      emoji: "🏠", hint: "ngôi nhà" }
        ]
      },
      "cam-transport": {
        label: "Phương tiện giao thông", icon: "🚁", source: "cambridge", unit: "Starters",
        // Starters: transport
        items: [
          { word: "bike",       emoji: "🚲", hint: "xe đạp" },
          { word: "boat",       emoji: "🚤", hint: "con thuyền" },
          { word: "bus",        emoji: "🚌", hint: "xe buýt" },
          { word: "car",        emoji: "🚗", hint: "xe ô tô" },
          { word: "helicopter", emoji: "🚁", hint: "trực thăng" },
          { word: "lorry",      emoji: "🚛", hint: "xe tải" },
          { word: "motorbike",  emoji: "🏍️", hint: "xe máy" },
          { word: "plane",      emoji: "✈️", hint: "máy bay" },
          { word: "ship",       emoji: "🚢", hint: "tàu thuỷ" },
          { word: "train",      emoji: "🚆", hint: "tàu hoả" },
          { word: "taxi",       emoji: "🚕", hint: "xe tắc-xi" },
          { word: "tractor",    emoji: "🚜", hint: "máy kéo" },  // ngoài Starters
          { word: "scooter",    emoji: "🛴", hint: "xe trượt scooter" },  // ngoài Starters
          { word: "rocket",     emoji: "🚀", hint: "tên lửa" }  // ngoài Starters
        ]
      }
    }
  },

  /* ================================ LỚP 3 ================================ */
  /* GS lớp 3: theo trang "Từ vựng Unit N" trên vietjack.com (tieng-anh-3-kn). Cambridge: Movers (danh sách chính thức, chưa đối chiếu PDF). */
  "lop-3": {
    label: "Lớp 3",
    color: "#95d5b2",
    mechanic: "spell",
    topics: {
      "gs-u4-body": {
        label: "Cơ thể", icon: "✋", source: "gs", unit: "Unit 4",
        // GS3 U4 Our bodies (face, hand, ears, eyes, mouth) + mở rộng
        items: [
          { word: "face",   emoji: "🙂", hint: "khuôn mặt" },  // U4
          { word: "hand",   emoji: "✋", hint: "bàn tay" },  // U4
          { word: "ear",    emoji: "👂", hint: "cái tai" },  // U4
          { word: "eye",    emoji: "👁️", hint: "con mắt" },  // U4
          { word: "mouth",  emoji: "👄", hint: "cái miệng" },  // U4
          { word: "nose",   emoji: "👃", hint: "cái mũi" },  // mở rộng
          { word: "arm",    emoji: "💪", hint: "cánh tay" },  // mở rộng
          { word: "leg",    emoji: "🦵", hint: "cái chân" },  // mở rộng
          { word: "foot",   emoji: "🦶", hint: "bàn chân" },  // mở rộng
          { word: "tooth",  emoji: "🦷", hint: "cái răng" },  // mở rộng
          { word: "tongue", emoji: "👅", hint: "cái lưỡi" }  // mở rộng
        ],
        // fill-blank — Grammar up to U4: be (I am / It's / This is), Touch/Open your…
        sentences: [
          { text: "This is my ___.", answer: "face" },
          { text: "Touch your ___.", answer: "nose" },
          { text: "Open your ___.", answer: "mouth", wrong: ["ear", "hand"] },
          { text: "Look at my ___.", answer: "foot" },
          { text: "Touch your ___.", answer: "ear" },
          { text: "It's my ___.", answer: "arm" },
          { text: "This ___ my eye.", answer: "is", wrong: ["am", "are"], word: "eye" },
          { text: "What's this? ___ my leg.", answer: "It's", wrong: ["I'm", "You're"], word: "leg" },
          { text: "I ___ Ben. This is my hand.", answer: "am", wrong: ["is", "are"], word: "hand" }
        ]
      },
      "cam-health": {
        label: "Sức khoẻ", icon: "🤒", source: "cambridge", unit: "Movers",
        // Movers: health
        items: [
          { word: "cold",         emoji: "🤧", hint: "cảm lạnh" },
          { word: "fever",        emoji: "🤒", hint: "sốt" },
          { word: "headache",     emoji: "🤕", hint: "đau đầu" },
          { word: "stomach-ache", emoji: "🤢", hint: "đau bụng" },
          { word: "medicine",     emoji: "💊", hint: "thuốc" },
          { word: "hospital",     emoji: "🏥", hint: "bệnh viện" },
          { word: "doctor",       emoji: "🧑‍⚕️", hint: "bác sĩ" },
          { word: "nurse",        emoji: "💉", image: "clipart/nurse.svg", hint: "y tá" },
          { word: "toothbrush",   emoji: "🪥", hint: "bàn chải đánh răng" },
          { word: "ambulance",    emoji: "🚑", hint: "xe cứu thương" },  // ngoài Movers
          { word: "temperature",  emoji: "🌡️", hint: "nhiệt độ (đo sốt)" },
          { word: "plaster",      emoji: "🩹", hint: "băng dán" },  // ngoài Movers
          { word: "cry",          emoji: "😢", hint: "khóc" }
        ],
        // fill-blank — Grammar up to U4: be (This is / It's / Is it…?)
        sentences: [
          { text: "This is a ___.", answer: "hospital" },
          { text: "This is a ___.", answer: "doctor" },
          { text: "This is a ___.", answer: "nurse" },
          { text: "This is my ___.", answer: "toothbrush" },
          { text: "It's an ___.", answer: "ambulance", wrong: ["hospital", "nurse"] },
          { text: "This ___ an ambulance.", answer: "is", wrong: ["am", "are"], word: "ambulance" },
          { text: "I ___ a doctor.", answer: "am", wrong: ["is", "are"], word: "doctor" },
          { text: "Is it a hospital? Yes, it ___.", answer: "is", wrong: ["am", "are"], word: "hospital" },
          { text: "It's my ___.", answer: "medicine" }
        ]
      },
      "gs-u5-hobbies": {
        label: "Sở thích", icon: "🎨", source: "gs", unit: "Unit 5, 18, 19",
        // GS3 U5 My hobbies · U18 Playing and doing · U19 Outdoor activities
        items: [
          { word: "singing",            emoji: "🎤", hint: "hát" },  // U5
          { word: "dancing",            emoji: "💃", hint: "nhảy múa" },  // U5
          { word: "drawing",            emoji: "✏️", hint: "vẽ" },  // U5
          { word: "swimming",           emoji: "🏊", hint: "bơi" },  // U5
          { word: "running",            emoji: "🏃", hint: "chạy" },  // U5
          { word: "painting",           emoji: "🎨", hint: "tô màu" },  // U5
          { word: "walking",            emoji: "🚶", hint: "đi bộ" },  // U5
          { word: "cooking",            emoji: "🍳", hint: "nấu ăn" },  // U5
          { word: "writing",            emoji: "✍️", hint: "viết" },  // U18
          { word: "reading",            emoji: "📖", hint: "đọc" },  // U18
          { word: "watching TV",        emoji: "📺", hint: "xem ti vi" },  // U18
          { word: "listening to music", emoji: "🎧", hint: "nghe nhạc" },  // U18
          { word: "skating",            emoji: "🛼", hint: "trượt patin" },  // U19
          { word: "cycling",            emoji: "🚴", hint: "đạp xe" },  // U19
          { word: "flying a kite",      emoji: "🪁", hint: "thả diều" }  // U19
        ],
        // fill-blank — U5: My hobby is… / I like… · U18–19: present continuous (I'm / She's / They're + -ing)
        sentences: [
          { text: "My hobby is ___.", answer: "singing" },
          { text: "I like ___.", answer: "dancing" },
          { text: "I like ___.", answer: "drawing" },
          { text: "My hobby is ___.", answer: "swimming" },
          { text: "I'm ___.", answer: "cooking" },
          { text: "We're ___.", answer: "skating" },
          { text: "They're ___.", answer: "flying a kite" },
          { text: "I ___ painting.", answer: "like", wrong: ["likes", "liking"], word: "painting" },
          { text: "What are you doing? I ___ reading.", answer: "am", wrong: ["is", "are"], word: "reading" },
          { text: "What's she doing? She ___ writing.", answer: "is", wrong: ["am", "are"], word: "writing" },
          { text: "What ___ they doing? They're cycling.", answer: "are", wrong: ["is", "am"], word: "cycling" },
          { text: "I'm ___.", answer: "running", wrong: ["run", "runs"], word: "running" }
        ]
      },
      "gs-u6-8-school": {
        label: "Trường & đồ dùng học tập", icon: "🎒", source: "gs", unit: "Unit 6, 8",
        // GS3 U6 Our school · U8 My school things
        items: [
          { word: "school",        emoji: "🏫", hint: "trường học" },  // U6
          { word: "library",       emoji: "📚", hint: "thư viện" },  // U6
          { word: "playground",    emoji: "🛝", hint: "sân chơi" },  // U6
          { word: "gym",           emoji: "🏋️", hint: "phòng thể dục" },  // U6
          { word: "music room",    emoji: "🎵", hint: "phòng âm nhạc" },  // U6
          { word: "computer room", emoji: "💻", hint: "phòng máy tính" },  // U6
          { word: "art room",      emoji: "🎨", hint: "phòng mĩ thuật" },  // U6
          { word: "pen",           emoji: "🖊️", hint: "cái bút" },  // U8
          { word: "ruler",         emoji: "📏", hint: "thước kẻ" },  // U8
          { word: "book",          emoji: "📖", hint: "quyển sách" },  // U8
          { word: "school bag",    emoji: "🎒", hint: "cặp sách" },  // U8
          { word: "pencil",        emoji: "✏️", hint: "bút chì" },  // U8
          { word: "notebook",      emoji: "📓", hint: "quyển vở" },  // U8
          { word: "crayon",        emoji: "🖍️", hint: "bút sáp màu" }  // mở rộng
        ],
        // fill-blank — U6: Let's go to… / Is this…? · U8: I have… / Do you have…? Yes, I do. / No, I don't.
        sentences: [
          { text: "Let's go to the ___.", answer: "library", wrong: ["gym", "art room"] },
          { text: "Let's go to the ___.", answer: "playground", wrong: ["library", "music room"] },
          { text: "This is our ___.", answer: "school", wrong: ["gym", "playground"] },
          { text: "Is this your ___?", answer: "pencil", wrong: ["ruler", "pen"] },
          { text: "I have a ___.", answer: "ruler", wrong: ["pen", "notebook"] },
          { text: "Do you have a ___?", answer: "crayon", wrong: ["book", "pencil"] },
          { text: "I have a ___.", answer: "school bag", wrong: ["notebook", "pen"] },
          { text: "Do you have a pen? Yes, I ___.", answer: "do", wrong: ["am", "is"], word: "pen" },
          { text: "Do you have a ruler? No, I ___.", answer: "don't", wrong: ["isn't", "aren't"], word: "ruler" },
          { text: "___ you have a notebook?", answer: "Do", wrong: ["Are", "Is"], word: "notebook" },
          { text: "I have ___ book.", answer: "a", wrong: ["an", "is"], word: "book" }
        ]
      },
      "gs-u9-colours": {
        label: "Màu sắc", icon: "🎨", source: "gs", unit: "Unit 9",
        // GS3 U9 Colours
        items: [
          { word: "blue",   emoji: "💙", hint: "màu xanh dương" },  // U9
          { word: "brown",  emoji: "🤎", hint: "màu nâu" },  // U9
          { word: "red",    emoji: "❤️", hint: "màu đỏ" },  // U9
          { word: "yellow", emoji: "💛", hint: "màu vàng" },  // U9
          { word: "orange", emoji: "🧡", hint: "màu da cam" },  // U9
          { word: "green",  emoji: "💚", hint: "màu xanh lá" },  // U9
          { word: "white",  emoji: "🤍", hint: "màu trắng" },  // U9
          { word: "black",  emoji: "🖤", hint: "màu đen" },  // U9
          { word: "purple", emoji: "💜", hint: "màu tím" },  // mở rộng
          { word: "pink",   emoji: "🩷", hint: "màu hồng" }  // mở rộng
        ],
        // fill-blank — U9: What colour is it? It's… / What colour are they? They're…
        sentences: [
          { text: "It's ___.", answer: "blue" },
          { text: "It's ___.", answer: "red" },
          { text: "My pen is ___.", answer: "green" },
          { text: "My bag is ___.", answer: "yellow" },
          { text: "The cat is ___.", answer: "black" },
          { text: "My ruler is ___.", answer: "orange" },
          { text: "What colour ___ it? It's brown.", answer: "is", wrong: ["are", "am"], word: "brown" },
          { text: "What colour ___ they? They're white.", answer: "are", wrong: ["is", "am"], word: "white" },
          { text: "What colour are they? ___ pink.", answer: "They're", wrong: ["It's", "I'm"], word: "pink" },
          { text: "What colour is it? ___ purple.", answer: "It's", wrong: ["They're", "You're"], word: "purple" }
        ]
      },
      "gs-u10-break-time": {
        label: "Giờ ra chơi", icon: "⚽", source: "gs", unit: "Unit 10",
        // GS3 U10 Break time activities
        items: [
          { word: "chess",        emoji: "♟️", hint: "cờ vua" },  // U10
          { word: "volleyball",   emoji: "🏐", hint: "bóng chuyền" },  // U10
          { word: "basketball",   emoji: "🏀", hint: "bóng rổ" },  // U10
          { word: "badminton",    emoji: "🏸", hint: "cầu lông" },  // U10
          { word: "word puzzle",  emoji: "🧩", hint: "giải ô chữ" },  // U10
          { word: "football",     emoji: "⚽", hint: "bóng đá" },  // U10
          { word: "table tennis", emoji: "🏓", hint: "bóng bàn" },  // U10
          { word: "chat",         emoji: "💬", hint: "nói chuyện" },  // U10
          { word: "tennis",       emoji: "🎾", hint: "quần vợt" },  // mở rộng
          { word: "baseball",     emoji: "⚾", hint: "bóng chày" },  // mở rộng
          { word: "hockey",       emoji: "🏑", hint: "khúc côn cầu" }  // mở rộng
        ],
        // fill-blank — U10: What do you do at break time? I play… / Do you like…? Yes, I do.
        sentences: [
          { text: "I play ___.", answer: "football" },
          { text: "I play ___ at break time.", answer: "badminton" },
          { text: "Let's play ___.", answer: "basketball" },
          { text: "I play ___.", answer: "table tennis" },
          { text: "Do you like ___?", answer: "volleyball" },
          { text: "I ___ with my friends.", answer: "chat", wrong: ["chats", "chatting"], word: "chat" },
          { text: "I ___ word puzzles.", answer: "do", wrong: ["is", "are"], word: "word puzzle" },
          { text: "Do you like chess? Yes, I ___.", answer: "do", wrong: ["am", "is"], word: "chess" },
          { text: "What ___ you do at break time?", answer: "do", wrong: ["are", "is"], word: "tennis" },
          { text: "We ___ baseball.", answer: "play", wrong: ["plays", "playing"], word: "baseball" }
        ]
      },
      "cam-nature": {
        label: "Thiên nhiên", icon: "⛰️", source: "cambridge", unit: "Movers",
        // Movers: the world around us
        items: [
          { word: "forest",   emoji: "🌲", hint: "khu rừng" },
          { word: "grass",    emoji: "🌿", hint: "bãi cỏ" },
          { word: "island",   emoji: "🏝️", hint: "hòn đảo" },
          { word: "lake",     emoji: "🏞️", image: "clipart/lake.png", hint: "cái hồ" },
          { word: "leaf",     emoji: "🍃", hint: "chiếc lá" },
          { word: "mountain", emoji: "⛰️", hint: "ngọn núi" },
          { word: "plant",    emoji: "🪴", hint: "cây trồng" },
          { word: "rock",     emoji: "🪨", hint: "hòn đá" },
          { word: "star",     emoji: "⭐", hint: "ngôi sao" },
          { word: "wave",     emoji: "🌊", hint: "con sóng" },
          { word: "moon",     emoji: "🌙", hint: "mặt trăng" },
          { word: "sun",      emoji: "☀️", hint: "mặt trời" },
          { word: "cloud",    emoji: "☁️", hint: "đám mây" },
          { word: "field",    emoji: "🌾", hint: "cánh đồng" }
        ],
        // fill-blank — Grammar up to U10: be, I like…, I have…, Look at…
        sentences: [
          { text: "Look at the ___!", answer: "moon" },
          { text: "The ___ is yellow.", answer: "sun", wrong: ["cloud", "rock"] },
          { text: "The ___ is green.", answer: "grass", wrong: ["cloud", "rock"] },
          { text: "It's a big ___.", answer: "mountain", wrong: ["leaf", "star"] },
          { text: "I like the ___.", answer: "forest" },
          { text: "It's an ___.", answer: "island", wrong: ["lake", "rock"] },
          { text: "I have a ___.", answer: "plant", wrong: ["wave", "field"] },
          { text: "The clouds ___ white.", answer: "are", wrong: ["is", "am"], word: "cloud" },
          { text: "The star ___ small.", answer: "is", wrong: ["are", "am"], word: "star" },
          { text: "It ___ a lake.", answer: "is", wrong: ["are", "am"], word: "lake" }
        ]
      },
      "gs-u11-12-family-jobs": {
        label: "Gia đình & nghề nghiệp", icon: "🫂", source: "gs", unit: "Unit 11, 12",
        // GS3 U11 My family · U12 Jobs
        items: [
          { word: "family",  emoji: "🫂", hint: "gia đình" },  // U11
          { word: "father",  emoji: "🧔", hint: "bố" },  // U11
          { word: "mother",  emoji: "👩", hint: "mẹ" },  // U11
          { word: "sister",  emoji: "👧", hint: "chị / em gái" },  // U11
          { word: "brother", emoji: "👦", hint: "anh / em trai" },  // U11
          { word: "photo",   emoji: "🖼️", hint: "bức ảnh" },  // U11
          { word: "doctor",  emoji: "🧑‍⚕️", hint: "bác sĩ" },  // U12
          { word: "driver",  emoji: "🚕", image: "clipart/driver.svg", hint: "lái xe" },  // U12
          { word: "teacher", emoji: "🧑‍🏫", hint: "giáo viên" },  // U12
          { word: "worker",  emoji: "👷", hint: "công nhân" },  // U12
          { word: "cook",    emoji: "🧑‍🍳", hint: "đầu bếp" },  // U12
          { word: "farmer",  emoji: "🧑‍🌾", hint: "nông dân" },  // U12
          { word: "singer",  emoji: "🧑‍🎤", hint: "ca sĩ" },  // U12
          { word: "nurse",   emoji: "💉", image: "clipart/nurse.svg", hint: "y tá" }  // U12
        ],
        // fill-blank — U11: Who's this? It's my… · U12: What's his/her job? He's/She's a…
        sentences: [
          { text: "This is my ___.", answer: "father", wrong: ["mother", "sister"] },
          { text: "It's my ___.", answer: "mother", wrong: ["father", "brother"] },
          { text: "This is my ___.", answer: "sister", wrong: ["brother", "father"] },
          { text: "He's my ___.", answer: "brother", wrong: ["sister", "mother"] },
          { text: "Look at my ___.", answer: "photo", wrong: ["family", "teacher"] },
          { text: "He's a ___.", answer: "driver", wrong: ["singer", "teacher"] },
          { text: "She's a ___.", answer: "teacher", wrong: ["farmer", "driver"] },
          { text: "He's a ___.", answer: "farmer", wrong: ["cook", "singer"] },
          { text: "What's ___ job? He's a doctor.", answer: "his", wrong: ["her", "he"], word: "doctor" },
          { text: "What's her job? ___ a nurse.", answer: "She's", wrong: ["He's", "It's"], word: "nurse" },
          { text: "He ___ a worker.", answer: "is", wrong: ["am", "are"], word: "worker" },
          { text: "She's ___ cook.", answer: "a", wrong: ["an", "is"], word: "cook" }
        ]
      },
      "gs-u13-14-house": {
        label: "Ngôi nhà của em", icon: "🏠", source: "gs", unit: "Unit 13, 14",
        // GS3 U13 My house · U14 My bedroom
        items: [
          { word: "living room", emoji: "🛋️", hint: "phòng khách" },  // U13
          { word: "bedroom",     emoji: "🛏️", hint: "phòng ngủ" },  // U13
          { word: "kitchen",     emoji: "🍳", image: "clipart/kitchen.svg", hint: "phòng bếp" },  // U13
          { word: "bathroom",    emoji: "🛁", hint: "nhà tắm" },  // U13
          { word: "chair",       emoji: "🪑", hint: "cái ghế" },  // U13
          { word: "lamp",        emoji: "💡", hint: "cái đèn" },  // U13
          { word: "door",        emoji: "🚪", hint: "cái cửa" },  // U14
          { word: "window",      emoji: "🪟", hint: "cửa sổ" },  // U14
          { word: "house",       emoji: "🏠", hint: "ngôi nhà" },  // mở rộng
          { word: "mirror",      emoji: "🪞", hint: "cái gương" },  // mở rộng
          { word: "clock",       emoji: "🕰️", hint: "đồng hồ" }  // mở rộng
        ],
        // fill-blank — U13: Where's the…? It's here/there. · U14: There's a… / There are…
        sentences: [
          { text: "Where's the ___? It's here.", answer: "kitchen" },
          { text: "This is my ___.", answer: "bedroom" },
          { text: "There's a ___ in my bedroom.", answer: "lamp", wrong: ["kitchen", "bathroom"] },
          { text: "There's a ___.", answer: "mirror", wrong: ["clock", "chair"] },
          { text: "Where's the ___? It's there.", answer: "bathroom" },
          { text: "This is my ___.", answer: "house" },
          { text: "The ___ is big.", answer: "door", wrong: ["lamp", "mirror"] },
          { text: "There ___ a chair.", answer: "is", wrong: ["are", "am"], word: "chair" },
          { text: "There ___ two windows.", answer: "are", wrong: ["is", "am"], word: "window" },
          { text: "Where ___ the living room?", answer: "is", wrong: ["are", "am"], word: "living room" },
          { text: "There are two ___.", answer: "clocks", wrong: ["clock", "a clock"], word: "clock" }
        ]
      },
      "gs-u15-dining-table": {
        label: "Bàn ăn", icon: "🍽️", source: "gs", unit: "Unit 15",
        // GS3 U15 At the dining table
        items: [
          { word: "bean",    emoji: "🫘", hint: "hạt đậu" },  // U15
          { word: "fish",    emoji: "🐟", hint: "cá" },  // U15
          { word: "meat",    emoji: "🥩", hint: "thịt" },  // U15
          { word: "juice",   emoji: "🧃", hint: "nước ép" },  // U15
          { word: "milk",    emoji: "🥛", hint: "sữa" },  // U15
          { word: "egg",     emoji: "🥚", hint: "quả trứng" },  // U15
          { word: "chicken", emoji: "🍗", hint: "thịt gà" },  // U15
          { word: "water",   emoji: "💧", hint: "nước" },  // U15
          { word: "rice",    emoji: "🍚", hint: "cơm" },  // mở rộng
          { word: "bread",   emoji: "🍞", hint: "bánh mì" },  // mở rộng
          { word: "noodles", emoji: "🍜", hint: "mì sợi" },  // mở rộng
          { word: "cheese",  emoji: "🧀", hint: "phô mai" }  // mở rộng
        ],
        // fill-blank — U15: Would you like some…? Yes, please. / No, thanks. · I'd like some…
        sentences: [
          { text: "Would you like some ___?", answer: "cheese" },
          { text: "I'd like some ___.", answer: "rice" },
          { text: "I'd like some ___.", answer: "fish" },
          { text: "Would you like some ___?", answer: "milk" },
          { text: "I'd like an ___.", answer: "egg", wrong: ["meat", "juice"] },
          { text: "I'd like some ___.", answer: "noodles" },
          { text: "I'd like some ___.", answer: "bread" },
          { text: "Would you like some water? Yes, ___.", answer: "please", wrong: ["thanks", "no"], word: "water" },
          { text: "Would you like some meat? No, ___.", answer: "thanks", wrong: ["please", "yes"], word: "meat" },
          { text: "What would you like to ___? I'd like some chicken.", answer: "eat", wrong: ["drink", "play"], word: "chicken" },
          { text: "What would you like to ___? I'd like some juice.", answer: "drink", wrong: ["eat", "play"], word: "juice" }
        ]
      },
      "cam-food": {
        label: "Món ăn Movers", icon: "🥪", source: "cambridge", unit: "Movers",
        // Movers: food and drink
        items: [
          { word: "bowl",       emoji: "🥣", hint: "cái bát" },
          { word: "cheese",     emoji: "🧀", hint: "phô mai" },
          { word: "coffee",     emoji: "☕", hint: "cà phê" },
          { word: "milkshake",  emoji: "🥤", hint: "sữa lắc" },
          { word: "noodles",    emoji: "🍜", hint: "mì sợi" },
          { word: "pancake",    emoji: "🥞", hint: "bánh kếp" },
          { word: "plate",      emoji: "🍽️", hint: "cái đĩa" },
          { word: "salad",      emoji: "🥗", hint: "món rau trộn" },
          { word: "sandwich",   emoji: "🥪", hint: "bánh kẹp" },
          { word: "soup",       emoji: "🍲", hint: "món súp" },
          { word: "tea",        emoji: "🍵", hint: "trà" },
          { word: "vegetables", emoji: "🥦", hint: "rau" },
          { word: "honey",      emoji: "🍯", hint: "mật ong" },  // ngoài Movers
          { word: "butter",     emoji: "🧈", hint: "bơ" }  // ngoài Movers
        ],
        // fill-blank — Grammar up to U15: Would you like…? / I'd like… / This is…
        sentences: [
          { text: "Would you like a ___?", answer: "sandwich" },
          { text: "I'd like some ___.", answer: "soup" },
          { text: "I'd like some ___.", answer: "vegetables", wrong: ["salad", "tea"] },
          { text: "I'd like a ___.", answer: "milkshake" },
          { text: "Would you like some ___?", answer: "honey" },
          { text: "I'd like some ___.", answer: "salad", wrong: ["soup", "noodles"] },
          { text: "This is my ___.", answer: "bowl", wrong: ["plate", "soup"] },
          { text: "This is a ___.", answer: "plate", wrong: ["bowl", "tea"] },
          { text: "Would you like some coffee? No, ___.", answer: "thanks", wrong: ["please", "yes"], word: "coffee" },
          { text: "I'd like ___ pancake.", answer: "a", wrong: ["an", "some"], word: "pancake" },
          { text: "What would you like to ___? I'd like some tea.", answer: "drink", wrong: ["eat", "play"], word: "tea" }
        ]
      },
      "gs-u16-20-pets-zoo": {
        label: "Thú cưng & vườn thú", icon: "🦚", source: "gs", unit: "Unit 16, 20",
        // GS3 U16 My pets · U20 At the zoo
        items: [
          { word: "bird",     emoji: "🐦", hint: "con chim" },  // U16
          { word: "parrot",   emoji: "🦜", hint: "con vẹt" },  // U16
          { word: "rabbit",   emoji: "🐰", hint: "con thỏ" },  // U16
          { word: "cat",      emoji: "🐱", hint: "con mèo" },  // U16
          { word: "dog",      emoji: "🐶", hint: "con chó" },  // U16
          { word: "goldfish", emoji: "🐠", hint: "cá vàng" },  // mở rộng
          { word: "tiger",    emoji: "🐯", hint: "con hổ" },  // U20
          { word: "horse",    emoji: "🐴", hint: "con ngựa" },  // U20
          { word: "monkey",   emoji: "🐵", hint: "con khỉ" },  // U20
          { word: "peacock",  emoji: "🦚", hint: "con công" },  // U20
          { word: "elephant", emoji: "🐘", hint: "con voi" },  // mở rộng
          { word: "giraffe",  emoji: "🦒", hint: "hươu cao cổ" },  // mở rộng
          { word: "lion",     emoji: "🦁", hint: "sư tử" },  // mở rộng
          { word: "bear",     emoji: "🐻", hint: "con gấu" }  // mở rộng
        ],
        // fill-blank — U16: Do you have any pets? / How many…? I have two… · U18–20: present continuous
        sentences: [
          { text: "I have a ___.", answer: "cat" },
          { text: "I have a ___.", answer: "parrot" },
          { text: "Do you have a ___?", answer: "rabbit" },
          { text: "What's that? It's a ___.", answer: "peacock" },
          { text: "What's that? It's an ___.", answer: "elephant", wrong: ["tiger", "lion"] },
          { text: "The ___ is climbing.", answer: "monkey", wrong: ["horse", "goldfish"] },
          { text: "The ___ is eating.", answer: "horse", wrong: ["goldfish", "bird"] },
          { text: "Do you have any pets? Yes, I ___.", answer: "do", wrong: ["am", "is"], word: "bird" },
          { text: "How many dogs do you have? I have two ___.", answer: "dogs", wrong: ["dog", "a dog"], word: "dog" },
          { text: "The tiger is ___.", answer: "running", wrong: ["run", "runs"], word: "tiger" },
          { text: "What ___ the lions doing?", answer: "are", wrong: ["is", "am"], word: "lion" },
          { text: "The giraffe ___ eating.", answer: "is", wrong: ["are", "am"], word: "giraffe" }
        ]
      },
      "cam-animals": {
        label: "Con vật Movers", icon: "🐬", source: "cambridge", unit: "Movers",
        // Movers: animals
        items: [
          { word: "bat",      emoji: "🦇", hint: "con dơi" },
          { word: "dolphin",  emoji: "🐬", hint: "cá heo" },
          { word: "fly",      emoji: "🪰", hint: "con ruồi" },
          { word: "kangaroo", emoji: "🦘", hint: "chuột túi" },
          { word: "lion",     emoji: "🦁", hint: "sư tử" },
          { word: "panda",    emoji: "🐼", hint: "gấu trúc" },
          { word: "parrot",   emoji: "🦜", hint: "con vẹt" },
          { word: "penguin",  emoji: "🐧", hint: "chim cánh cụt" },
          { word: "shark",    emoji: "🦈", hint: "cá mập" },
          { word: "whale",    emoji: "🐳", hint: "cá voi" },
          { word: "tortoise", emoji: "🐢", hint: "con rùa" },
          { word: "rabbit",   emoji: "🐰", hint: "con thỏ" },
          { word: "camel",    emoji: "🐫", hint: "lạc đà" },  // mở rộng
          { word: "octopus",  emoji: "🐙", hint: "bạch tuộc" },  // mở rộng
          { word: "owl",      emoji: "🦉", hint: "con cú" }  // mở rộng
        ],
        // fill-blank — Grammar up to U20: be, present continuous (The … is + -ing)
        sentences: [
          { text: "Look! The ___ is swimming.", answer: "dolphin", wrong: ["kangaroo", "camel"] },
          { text: "The ___ is jumping.", answer: "kangaroo", wrong: ["whale", "tortoise"] },
          { text: "What's that? It's a ___.", answer: "panda" },
          { text: "It's an ___.", answer: "octopus", wrong: ["shark", "bat"] },
          { text: "It's an ___.", answer: "owl", wrong: ["parrot", "fly"] },
          { text: "The ___ is very big.", answer: "whale", wrong: ["fly", "bat"] },
          { text: "The ___ is flying.", answer: "bat", wrong: ["tortoise", "penguin"] },
          { text: "The ___ is walking.", answer: "penguin", wrong: ["shark", "whale"] },
          { text: "The shark ___ swimming.", answer: "is", wrong: ["are", "am"], word: "shark" },
          { text: "The camels ___ walking.", answer: "are", wrong: ["is", "am"], word: "camel" },
          { text: "What's the tortoise doing? It's ___.", answer: "eating", wrong: ["eat", "eats"], word: "tortoise" }
        ]
      },
      "gs-u17-toys": {
        label: "Đồ chơi của em", icon: "🧸", source: "gs", unit: "Unit 17",
        // GS3 U17 Our toys
        items: [
          { word: "car",        emoji: "🚗", hint: "xe ô tô" },  // U17
          { word: "kite",       emoji: "🪁", hint: "cái diều" },  // U17
          { word: "train",      emoji: "🚆", hint: "tàu hoả" },  // U17
          { word: "plane",      emoji: "✈️", hint: "máy bay" },  // U17
          { word: "truck",      emoji: "🚚", hint: "xe tải" },  // U17
          { word: "bus",        emoji: "🚌", hint: "xe buýt" },  // U17
          { word: "ship",       emoji: "🚢", hint: "tàu thuỷ" },  // U17
          { word: "teddy bear", emoji: "🧸", hint: "gấu bông" },  // U17
          { word: "doll",       emoji: "🪆", hint: "búp bê" },  // mở rộng
          { word: "robot",      emoji: "🤖", hint: "rô-bốt" },  // mở rộng
          { word: "ball",       emoji: "⚽", hint: "quả bóng" },  // mở rộng
          { word: "yo-yo",      emoji: "🪀", hint: "cái yo-yo" }  // mở rộng
        ],
        // fill-blank — U17: What toys do you like? I like… / How many…do you have? (no present continuous yet)
        sentences: [
          { text: "I have a ___.", answer: "kite" },
          { text: "I have a ___.", answer: "robot" },
          { text: "Do you have a ___?", answer: "doll" },
          { text: "This is my ___.", answer: "teddy bear" },
          { text: "Is this your ___?", answer: "yo-yo" },
          { text: "Look at my ___.", answer: "train" },
          { text: "I have a ___.", answer: "ball" },
          { text: "What toys do you ___? I like cars.", answer: "like", wrong: ["likes", "is"], word: "car" },
          { text: "How many planes do you have? I have three ___.", answer: "planes", wrong: ["plane", "a plane"], word: "plane" },
          { text: "How many ___ do you have?", answer: "ships", wrong: ["ship", "a ship"], word: "ship" },
          { text: "Do you like trucks? Yes, I ___.", answer: "do", wrong: ["am", "is"], word: "truck" },
          { text: "I have two ___.", answer: "buses", wrong: ["bus", "a bus"], word: "bus" }
        ]
      }
    }
  },

  /* ================================ LỚP 4 ================================ */
  /* GS lớp 4: theo bảng từ vựng chính trên vietjack.com (tieng-anh-4-moi, ghi "Global Success" — CHƯA chắc là bản 2023; bỏ qua bảng "sách cũ"). Unit 16 trên trang bị lẫn nội dung (thời tiết + cửa hàng). Cambridge: Movers. */
  "lop-4": {
    label: "Lớp 4",
    color: "#a89be0",
    mechanic: "spell",
    topics: {
      "gs-u4-party": {
        label: "Tiệc sinh nhật", icon: "🎂", source: "gs", unit: "Unit 4",
        // GS4 U4 My birthday party
        items: [
          { word: "birthday cake", emoji: "🎂", hint: "bánh sinh nhật" },  // U4
          { word: "party",         emoji: "🎉", hint: "bữa tiệc" },  // U4
          { word: "chips",         emoji: "🍟", hint: "khoai tây chiên" },  // U4
          { word: "grapes",        emoji: "🍇", hint: "quả nho" },  // U4
          { word: "juice",         emoji: "🧃", hint: "nước ép" },  // U4
          { word: "lemonade",      emoji: "🥤", hint: "nước chanh" },  // U4
          { word: "water",         emoji: "💧", hint: "nước" },  // U4
          { word: "balloon",       emoji: "🎈", hint: "bóng bay" },  // mở rộng
          { word: "candle",        emoji: "🕯️", hint: "cây nến" },  // mở rộng
          { word: "sweets",        emoji: "🍬", hint: "kẹo" },  // mở rộng
          { word: "pizza",         emoji: "🍕", hint: "bánh pi-da" }  // mở rộng
        ],
        // fill-blank — Grammar up to U4: be, When's your birthday? It's in…, What would you like to eat/drink? I'd like…
        sentences: [
          { text: "Would you like some ___?", answer: "lemonade" },
          { text: "I'd like some ___.", answer: "grapes" },
          { text: "I'd like some ___.", answer: "chips" },
          { text: "Let's have a ___!", answer: "party", wrong: ["candle", "water"] },
          { text: "Look at the ___!", answer: "birthday cake" },
          { text: "I have a red ___.", answer: "balloon" },
          { text: "Would you like some ___?", answer: "pizza" },
          { text: "What would you like to drink? I'd like some ___.", answer: "water", wrong: ["chips", "grapes"] },
          { text: "What would you like to ___? I'd like some sweets.", answer: "eat", wrong: ["drink", "play"], word: "sweets" },
          { text: "When's your birthday? ___ in May.", answer: "It's", wrong: ["I'm", "They're"], word: "candle" },
          { text: "When ___ your birthday? It's in June.", answer: "is", wrong: ["are", "does"], word: "juice" }
        ]
      },
      "gs-u5-can-do": {
        label: "Những việc em làm được", icon: "🎸", source: "gs", unit: "Unit 5",
        // GS4 U5 Things we can do
        items: [
          { word: "cook",            emoji: "🍳", hint: "nấu ăn" },  // U5
          { word: "play the piano",  emoji: "🎹", hint: "chơi đàn pi-a-nô" },  // U5
          { word: "play the guitar", emoji: "🎸", hint: "chơi đàn ghi-ta" },  // U5
          { word: "ride a bike",     emoji: "🚴", hint: "đạp xe" },  // U5
          { word: "ride a horse",    emoji: "🏇", hint: "cưỡi ngựa" },  // U5
          { word: "roller skate",    emoji: "🛼", hint: "trượt patin" },  // U5
          { word: "swim",            emoji: "🏊", hint: "bơi" },  // U5
          { word: "dance",           emoji: "💃", hint: "nhảy múa" },  // mở rộng
          { word: "sing",            emoji: "🎤", hint: "hát" },  // mở rộng
          { word: "draw",            emoji: "✏️", hint: "vẽ" },  // mở rộng
          { word: "paint",           emoji: "🎨", hint: "tô màu" },  // mở rộng
          { word: "read",            emoji: "📖", hint: "đọc" },  // mở rộng
          { word: "climb",           emoji: "🧗", hint: "leo trèo" }  // mở rộng
        ],
        // fill-blank — U5: can / can't — Can you…? Yes, I can. / No, I can't.
        sentences: [
          { text: "I can ___.", answer: "swim" },
          { text: "I can ___.", answer: "play the piano" },
          { text: "She can ___.", answer: "ride a horse" },
          { text: "Can you ___? Yes, I can.", answer: "play the guitar" },
          { text: "My brother can ___.", answer: "ride a bike" },
          { text: "We can ___.", answer: "roller skate" },
          { text: "He can ___.", answer: "cook" },
          { text: "Can you dance? Yes, I ___.", answer: "can", wrong: ["do", "am"], word: "dance" },
          { text: "Can you sing? No, I ___.", answer: "can't", wrong: ["don't", "am not"], word: "sing" },
          { text: "She can ___ a picture.", answer: "draw", wrong: ["draws", "drawing"], word: "draw" },
          { text: "___ you paint?", answer: "Can", wrong: ["Are", "Is"], word: "paint" },
          { text: "He can ___ well.", answer: "read", wrong: ["reads", "reading"], word: "read" }
        ]
      },
      "cam-sports": {
        label: "Thể thao Movers", icon: "⛷️", source: "cambridge", unit: "Movers",
        // Movers: sports and leisure
        items: [
          { word: "ski",     emoji: "⛷️", hint: "trượt tuyết" },
          { word: "skate",   emoji: "⛸️", hint: "trượt băng" },
          { word: "sail",    emoji: "⛵", hint: "đi thuyền buồm" },
          { word: "fish",    emoji: "🎣", hint: "câu cá" },
          { word: "surf",    emoji: "🏄", hint: "lướt sóng" },  // ngoài Movers
          { word: "dive",    emoji: "🤿", hint: "lặn" },  // ngoài Movers
          { word: "picnic",  emoji: "🧺", hint: "dã ngoại" },
          { word: "camping", emoji: "⛺", hint: "cắm trại" },  // ngoài Movers
          { word: "row",     emoji: "🚣", hint: "chèo thuyền" },  // ngoài Movers
          { word: "golf",    emoji: "⛳", hint: "đánh gôn" },  // ngoài Movers
          { word: "boxing",  emoji: "🥊", hint: "đấm bốc" },  // ngoài Movers
          { word: "bowling", emoji: "🎳", hint: "ném bowling" }  // ngoài Movers
        ],
        // fill-blank — Grammar up to U5: can, present simple (I/you/we), Let's…
        sentences: [
          { text: "I can ___.", answer: "ski" },
          { text: "Can you ___?", answer: "surf" },
          { text: "My father can ___.", answer: "sail" },
          { text: "I can ___ in the sea.", answer: "dive", wrong: ["golf", "bowling"] },
          { text: "Let's go ___.", answer: "camping", wrong: ["golf", "picnic"] },
          { text: "Let's have a ___.", answer: "picnic", wrong: ["boxing", "golf"] },
          { text: "I play ___ with my grandpa.", answer: "golf", wrong: ["camping", "picnic"] },
          { text: "I like ___.", answer: "bowling" },
          { text: "Can you skate? Yes, I ___.", answer: "can", wrong: ["do", "am"], word: "skate" },
          { text: "He can ___ a boat.", answer: "row", wrong: ["rows", "rowing"], word: "row" },
          { text: "We ___ fish in the river.", answer: "can", wrong: ["are", "is"], word: "fish" }
        ]
      },
      "gs-u6-places": {
        label: "Nơi em sống", icon: "🏘️", source: "gs", unit: "Unit 6, 10, 11",
        // GS4 U6 Our school facilities · U10 Our summer holidays · U11 My home
        items: [
          { word: "city",        emoji: "🏙️", hint: "thành phố" },  // U6
          { word: "mountains",   emoji: "⛰️", hint: "vùng núi" },  // U6
          { word: "village",     emoji: "🏘️", hint: "ngôi làng" },  // U6
          { word: "garden",      emoji: "🏡", hint: "khu vườn" },  // U6
          { word: "playground",  emoji: "🛝", hint: "sân chơi" },  // U6
          { word: "beach",       emoji: "🏖️", hint: "bãi biển" },  // U10
          { word: "campsite",    emoji: "🏕️", hint: "khu cắm trại" },  // U10
          { word: "countryside", emoji: "🌄", hint: "nông thôn" },  // U10
          { word: "road",        emoji: "🛣️", hint: "con đường" },  // U11
          { word: "school",      emoji: "🏫", hint: "trường học" },  // mở rộng
          { word: "river",       emoji: "🏞️", image: "clipart/river.svg", hint: "dòng sông" }  // mở rộng
        ],
        // fill-blank — U6: Is there a…? / Where's your school? · U10: Where were you last summer? I was… · U11: I live in…
        sentences: [
          { text: "I live in a small ___.", answer: "village" },
          { text: "My grandparents live in the ___.", answer: "countryside", wrong: ["playground", "road"] },
          { text: "Is there a ___ at your school?", answer: "playground", wrong: ["beach", "mountains"] },
          { text: "There's a ___ near my house.", answer: "river" },
          { text: "There's a big ___ behind my house.", answer: "garden" },
          { text: "Where were you last summer? I was at the ___.", answer: "beach" },
          { text: "I was in the ___ last summer.", answer: "mountains" },
          { text: "We were at the ___.", answer: "campsite" },
          { text: "Where ___ you last summer? I was in the city.", answer: "were", wrong: ["are", "do"], word: "city" },
          { text: "I ___ at the beach last week.", answer: "was", wrong: ["were", "am"], word: "beach" },
          { text: "___ there a road near your school?", answer: "Is", wrong: ["Are", "Do"], word: "road" },
          { text: "Where's your school? It ___ in the city.", answer: "is", wrong: ["are", "am"], word: "school" }
        ]
      },
      "cam-places": {
        label: "Địa điểm Movers", icon: "🏰", source: "cambridge", unit: "Movers",
        // Movers: places and directions
        items: [
          { word: "bank",          emoji: "🏦", hint: "ngân hàng" },
          { word: "bus station",   emoji: "🚏", hint: "bến xe buýt" },
          { word: "circus",        emoji: "🎪", hint: "rạp xiếc" },
          { word: "library",       emoji: "📚", hint: "thư viện" },
          { word: "park",          emoji: "⛲", hint: "công viên" },
          { word: "supermarket",   emoji: "🛒", hint: "siêu thị" },
          { word: "hospital",      emoji: "🏥", hint: "bệnh viện" },
          { word: "cinema",        emoji: "🎦", hint: "rạp chiếu phim" },
          { word: "castle",        emoji: "🏰", hint: "lâu đài" },  // ngoài Movers
          { word: "shop",          emoji: "🏪", hint: "cửa hàng" },
          { word: "sports centre", emoji: "🏟️", hint: "trung tâm thể thao" },
          { word: "café",          emoji: "☕", hint: "quán cà phê" }
        ],
        // fill-blank — Grammar up to U11: be (was/were), There is…?, present simple
        sentences: [
          { text: "Let's go to the ___.", answer: "cinema" },
          { text: "I buy food at the ___.", answer: "supermarket", wrong: ["castle", "circus"] },
          { text: "I read books in the ___.", answer: "library", wrong: ["café", "bank"] },
          { text: "We play in the ___.", answer: "park", wrong: ["bank", "hospital"] },
          { text: "There's a big ___ on the hill.", answer: "castle" },
          { text: "Doctors work in the ___.", answer: "hospital", wrong: ["circus", "cinema"] },
          { text: "Let's go to the ___.", answer: "circus" },
          { text: "Is there a ___ near here?", answer: "bank" },
          { text: "I ___ at the café yesterday.", answer: "was", wrong: ["were", "am"], word: "café" },
          { text: "We ___ at the sports centre last Sunday.", answer: "were", wrong: ["was", "are"], word: "sports centre" },
          { text: "___ there a bus station in your town?", answer: "Is", wrong: ["Are", "Do"], word: "bus station" },
          { text: "Where ___ you yesterday? I was at the shop.", answer: "were", wrong: ["was", "are"], word: "shop" }
        ]
      },
      "gs-u7-8-subjects": {
        label: "Môn học", icon: "📚", source: "gs", unit: "Unit 7, 8",
        // GS4 U7 Our timetables · U8 My favourite subjects
        items: [
          { word: "art",       emoji: "🎨", hint: "môn Mĩ thuật" },  // U7
          { word: "maths",     emoji: "➗", hint: "môn Toán" },  // U7
          { word: "music",     emoji: "🎵", hint: "môn Âm nhạc" },  // U7
          { word: "science",   emoji: "🔬", hint: "môn Khoa học" },  // U7
          { word: "history",   emoji: "📜", hint: "môn Lịch sử" },  // U7
          { word: "geography", emoji: "🌏", hint: "môn Địa lí" },  // U7
          { word: "English",   emoji: "🔤", hint: "môn Tiếng Anh" },  // U7
          { word: "IT",        emoji: "💻", hint: "môn Tin học" },  // U8
          { word: "PE",        emoji: "🤸", hint: "môn Thể dục" },  // U8
          { word: "teacher",   emoji: "🧑‍🏫", hint: "giáo viên" },  // U8
          { word: "timetable", emoji: "🗓️", hint: "thời khoá biểu" }  // mở rộng
        ],
        // fill-blank — U7: When do you have…? I have it on… · U8: What's your favourite subject? Why…? Because…
        sentences: [
          { text: "I have ___ on Monday.", answer: "maths" },
          { text: "My favourite subject is ___.", answer: "music" },
          { text: "I like ___ because I like drawing.", answer: "art", wrong: ["maths", "IT"] },
          { text: "We learn about computers in ___.", answer: "IT", wrong: ["PE", "history"] },
          { text: "We play football in ___.", answer: "PE", wrong: ["IT", "English"] },
          { text: "I like ___.", answer: "science" },
          { text: "Look at my ___.", answer: "timetable", wrong: ["teacher", "music"] },
          { text: "She's my English ___.", answer: "teacher", wrong: ["timetable", "science"] },
          { text: "When ___ you have English?", answer: "do", wrong: ["are", "is"], word: "English" },
          { text: "When do you have history? I have ___ on Tuesday.", answer: "it", wrong: ["they", "its"], word: "history" },
          { text: "Why do you like geography? ___ it's interesting.", answer: "Because", wrong: ["And", "But"], word: "geography" },
          { text: "What's your favourite subject? ___ maths.", answer: "It's", wrong: ["They're", "He's"], word: "maths" }
        ]
      },
      "gs-u12-jobs": {
        label: "Nghề nghiệp", icon: "👮", source: "gs", unit: "Unit 12",
        // GS4 U12 Jobs
        items: [
          { word: "actor",         emoji: "🎭", hint: "diễn viên" },  // U12
          { word: "farmer",        emoji: "🧑‍🌾", hint: "nông dân" },  // U12
          { word: "nurse",         emoji: "💉", image: "clipart/nurse.svg", hint: "y tá" },  // U12
          { word: "office worker", emoji: "🧑‍💼", hint: "nhân viên văn phòng" },  // U12
          { word: "policeman",     emoji: "👮", hint: "cảnh sát" },  // U12
          { word: "factory",       emoji: "🏭", hint: "nhà máy" },  // U12
          { word: "farm",          emoji: "🚜", hint: "trang trại" },  // U12
          { word: "hospital",      emoji: "🏥", hint: "bệnh viện" },  // U12
          { word: "doctor",        emoji: "🧑‍⚕️", hint: "bác sĩ" },  // mở rộng
          { word: "driver",        emoji: "🚕", image: "clipart/driver.svg", hint: "lái xe" },  // mở rộng
          { word: "worker",        emoji: "👷", hint: "công nhân" },  // mở rộng
          { word: "firefighter",   emoji: "🧑‍🚒", hint: "lính cứu hoả" }  // mở rộng
        ],
        // fill-blank — U12: What does your father do? He's a… / Where does he work? He works in… (present simple, he/she + -s)
        sentences: [
          { text: "My father is a ___.", answer: "farmer" },
          { text: "My mother is a ___.", answer: "nurse", wrong: ["farm", "factory"] },
          { text: "He's an ___.", answer: "actor", wrong: ["farmer", "driver"] },
          { text: "She's an ___.", answer: "office worker", wrong: ["nurse", "doctor"] },
          { text: "He works in a ___.", answer: "factory", wrong: ["farmer", "nurse"] },
          { text: "She works on a ___.", answer: "farm", wrong: ["nurse", "driver"] },
          { text: "A doctor works in a ___.", answer: "hospital", wrong: ["farm", "factory"] },
          { text: "He's a ___.", answer: "policeman" },
          { text: "My uncle is a ___.", answer: "firefighter" },
          { text: "What ___ your father do?", answer: "does", wrong: ["do", "is"], word: "worker" },
          { text: "He ___ a bus.", answer: "drives", wrong: ["drive", "driving"], word: "driver" },
          { text: "Where ___ she work? She works in a hospital.", answer: "does", wrong: ["do", "is"], word: "doctor" },
          { text: "She ___ in a hospital.", answer: "works", wrong: ["work", "working"], word: "nurse" }
        ]
      },
      "gs-u14-15-weekends": {
        label: "Việc nhà & cuối tuần", icon: "🧹", source: "gs", unit: "Unit 14, 15",
        // GS4 U14 Daily activities · U15 My family's weekends
        items: [
          { word: "morning",               emoji: "🌅", hint: "buổi sáng" },  // U14
          { word: "evening",               emoji: "🌆", hint: "buổi tối" },  // U14
          { word: "clean the floor",       emoji: "🧹", hint: "lau nhà" },  // U14
          { word: "help with the cooking", emoji: "🍳", hint: "giúp nấu ăn" },  // U14
          { word: "wash the clothes",      emoji: "🧺", image: "clipart/wash-the-clothes.svg", hint: "giặt quần áo" },  // U14
          { word: "wash the dishes",       emoji: "🍽️", image: "clipart/wash-the-dishes.svg", hint: "rửa bát" },  // U14
          { word: "cinema",                emoji: "🎦", hint: "rạp chiếu phim" },  // U15
          { word: "shopping centre",       emoji: "🛍️", hint: "trung tâm mua sắm" },  // U15
          { word: "swimming pool",         emoji: "🏊", hint: "bể bơi" },  // U15
          { word: "do yoga",               emoji: "🧘", hint: "tập yoga" },  // U15
          { word: "play tennis",           emoji: "🎾", hint: "chơi quần vợt" },  // U15
          { word: "watch films",           emoji: "🎬", hint: "xem phim" }  // U15
        ],
        // fill-blank — U14: daily activities · U15: What does your mother do at the weekend? She… (present simple, he/she + -s)
        sentences: [
          { text: "I ___ after dinner.", answer: "wash the dishes" },
          { text: "I ___ in the morning.", answer: "do yoga" },
          { text: "I ___ at home.", answer: "help with the cooking" },
          { text: "We ___ at the weekend.", answer: "play tennis" },
          { text: "I ___ on Sundays.", answer: "clean the floor" },
          { text: "Let's go to the ___.", answer: "cinema", wrong: ["swimming pool", "shopping centre"] },
          { text: "We go to the ___ on Saturday.", answer: "shopping centre", wrong: ["cinema", "swimming pool"] },
          { text: "I swim in the ___.", answer: "swimming pool", wrong: ["cinema", "shopping centre"] },
          { text: "I get up early in the ___.", answer: "morning", wrong: ["evening", "cinema"] },
          { text: "My father ___ the clothes.", answer: "washes", wrong: ["wash", "washing"], word: "wash the clothes" },
          { text: "She ___ yoga in the evening.", answer: "does", wrong: ["do", "doing"], word: "evening" },
          { text: "He ___ films on Sunday.", answer: "watches", wrong: ["watch", "watching"], word: "watch films" },
          { text: "What ___ your mother do at the weekend?", answer: "does", wrong: ["do", "is"], word: "help with the cooking" }
        ]
      },
      "gs-u16-weather": {
        label: "Thời tiết", icon: "🌦️", source: "gs", unit: "Unit 16",
        // GS4 U16 Weather (trang vietjack lẫn thêm từ chỉ cửa hàng)
        items: [
          { word: "sunny",       emoji: "☀️", hint: "có nắng" },  // U16
          { word: "cloudy",      emoji: "☁️", hint: "nhiều mây" },  // U16
          { word: "rainy",       emoji: "🌧️", hint: "có mưa" },  // U16
          { word: "windy",       emoji: "🌬️", hint: "có gió" },  // U16
          { word: "snowy",       emoji: "🌨️", hint: "có tuyết" },  // mở rộng
          { word: "stormy",      emoji: "⛈️", hint: "có bão" },  // mở rộng
          { word: "foggy",       emoji: "🌫️", hint: "có sương mù" },  // mở rộng
          { word: "hot",         emoji: "🥵", hint: "nóng" },  // mở rộng
          { word: "cold",        emoji: "🥶", hint: "lạnh" },  // mở rộng
          { word: "bakery",      emoji: "🥐", hint: "hiệu bánh mì" },  // U16
          { word: "bookshop",    emoji: "📚", hint: "hiệu sách" },  // U16
          { word: "supermarket", emoji: "🛒", hint: "siêu thị" }  // U16
        ],
        // fill-blank — U16: What's the weather like? It's sunny/rainy…
        sentences: [
          { text: "It's ___ today.", answer: "sunny", wrong: ["bakery", "bookshop"] },
          { text: "What's the weather like? It's ___.", answer: "rainy" },
          { text: "It's ___. Let's fly a kite.", answer: "windy", wrong: ["foggy", "snowy"] },
          { text: "It's ___. I can make a snowman.", answer: "snowy", wrong: ["sunny", "hot"] },
          { text: "It's ___ today.", answer: "cloudy", wrong: ["bookshop", "supermarket"] },
          { text: "It's ___. I can't see the road.", answer: "foggy", wrong: ["sunny", "windy"] },
          { text: "It's ___. Stay at home!", answer: "stormy", wrong: ["sunny", "hot"] },
          { text: "Let's go to the ___ to buy some bread.", answer: "bakery", wrong: ["bookshop", "supermarket"] },
          { text: "I buy books at the ___.", answer: "bookshop", wrong: ["bakery", "supermarket"] },
          { text: "What's the weather ___?", answer: "like", wrong: ["likes", "liking"], word: "stormy", why: "“What's the weather like?” là câu hỏi cố định: Thời tiết thế nào? — “like” ở đây nghĩa là “như thế nào”, không phải “thích”, nên luôn giữ nguyên “like” (không thêm s, không thêm -ing)." },
          { text: "It ___ hot today.", answer: "is", wrong: ["are", "am"], word: "hot" },
          { text: "___ cold in winter.", answer: "It's", wrong: ["They're", "I'm"], word: "cold" },
          { text: "We buy food at the ___.", answer: "supermarket", wrong: ["bookshop", "bakery"] }
        ]
      },
      "cam-weather": {
        label: "Thời tiết & mùa", icon: "☂️", source: "cambridge", unit: "Movers",
        // Movers: weather
        items: [
          { word: "rain",       emoji: "🌧️", hint: "mưa" },
          { word: "snow",       emoji: "❄️", hint: "tuyết" },
          { word: "wind",       emoji: "🌬️", hint: "gió" },
          { word: "rainbow",    emoji: "🌈", hint: "cầu vồng" },
          { word: "storm",      emoji: "⛈️", hint: "cơn bão" },  // ngoài Movers
          { word: "ice",        emoji: "🧊", hint: "băng đá" },
          { word: "umbrella",   emoji: "☂️", hint: "cái ô" },
          { word: "sunglasses", emoji: "🕶️", hint: "kính râm" },  // ngoài Movers
          { word: "coat",       emoji: "🧥", hint: "áo khoác" },
          { word: "snowman",    emoji: "⛄", hint: "người tuyết" },  // ngoài Movers
          { word: "spring",     emoji: "🌱", hint: "mùa xuân" },  // ngoài Movers
          { word: "autumn",     emoji: "🍂", hint: "mùa thu" },  // ngoài Movers
          { word: "lightning",  emoji: "⚡", hint: "tia chớp" }  // ngoài Movers
        ],
        // fill-blank — Grammar up to U16: present simple (he/she + -s), be, imperatives
        sentences: [
          { text: "Look! There's a ___ in the sky.", answer: "rainbow" },
          { text: "Take your ___. It's rainy.", answer: "umbrella", wrong: ["sunglasses", "snowman"] },
          { text: "It's sunny. Wear your ___.", answer: "sunglasses", wrong: ["coat", "umbrella"] },
          { text: "It's cold. Put on your ___.", answer: "coat", wrong: ["sunglasses", "umbrella"] },
          { text: "Let's make a ___!", answer: "snowman", wrong: ["rainbow", "storm"] },
          { text: "The leaves are yellow in ___.", answer: "autumn", wrong: ["spring", "snow"] },
          { text: "There are many flowers in ___.", answer: "spring", wrong: ["autumn", "ice"] },
          { text: "There's a big ___ tonight.", answer: "storm" },
          { text: "It ___ a lot here in winter.", answer: "snows", wrong: ["snow", "snowing"], word: "snow" },
          { text: "It often ___ in summer.", answer: "rains", wrong: ["rain", "raining"], word: "rain" },
          { text: "The ice ___ very cold.", answer: "is", wrong: ["are", "am"], word: "ice" },
          { text: "She ___ her coat in winter.", answer: "wears", wrong: ["wear", "wearing"], word: "coat" }
        ]
      },
      "gs-u17-18-city": {
        label: "Đường phố & mua sắm", icon: "🚦", source: "gs", unit: "Unit 17, 18",
        // GS4 U17 In the city · U18 At the shopping centre
        items: [
          { word: "turn left",     emoji: "⬅️", hint: "rẽ trái" },  // U17
          { word: "turn right",    emoji: "➡️", hint: "rẽ phải" },  // U17
          { word: "go straight",   emoji: "⬆️", hint: "đi thẳng" },  // U17
          { word: "stop",          emoji: "🛑", hint: "dừng lại" },  // U17
          { word: "turn round",    emoji: "🔄", hint: "quay lại" },  // U17
          { word: "gift shop",     emoji: "🎁", hint: "cửa hàng quà tặng" },  // U18
          { word: "T-shirt",       emoji: "👕", hint: "áo phông" },  // U18
          { word: "money",         emoji: "💵", hint: "tiền" },  // U18 (dong)
          { word: "traffic light", emoji: "🚦", hint: "đèn giao thông" },  // mở rộng
          { word: "map",           emoji: "🗺️", hint: "bản đồ" },  // mở rộng
          { word: "bridge",        emoji: "🌉", hint: "cây cầu" }  // mở rộng
        ],
        // fill-blank — U17: How can I get to…? Go straight / Turn left… · U18: How much is…?
        sentences: [
          { text: "Please ___ here.", answer: "turn left" },
          { text: "At the corner, ___.", answer: "turn right" },
          { text: "You can ___ to the bridge.", answer: "go straight" },
          { text: "The light is red. Please ___!", answer: "stop", wrong: ["go straight", "turn round"] },
          { text: "Oh no! Wrong way! Please ___.", answer: "turn round", wrong: ["go straight", "stop"] },
          { text: "Let's buy a gift at the ___.", answer: "gift shop", wrong: ["bridge", "map"] },
          { text: "How much is the ___?", answer: "T-shirt", wrong: ["map", "bridge"] },
          { text: "Look at the ___. Where are we?", answer: "map", wrong: ["money", "T-shirt"] },
          { text: "There's a ___ over the river.", answer: "bridge", wrong: ["map", "money"] },
          { text: "Stop at the ___.", answer: "traffic light", wrong: ["gift shop", "money"] },
          { text: "How ___ is the gift? It's fifty thousand dong.", answer: "much", wrong: ["many", "old"], word: "money" },
          { text: "How can I ___ to the gift shop?", answer: "get", wrong: ["gets", "getting"], word: "map" },
          { text: "How much ___ the T-shirt? It's ninety thousand dong.", answer: "is", wrong: ["are", "do"], word: "T-shirt" }
        ]
      },
      "gs-u19-animals": {
        label: "Thế giới động vật", icon: "🦁", source: "gs", unit: "Unit 19",
        // GS4 U19 The animal world
        items: [
          { word: "crocodile", emoji: "🐊", hint: "cá sấu" },  // U19
          { word: "giraffe",   emoji: "🦒", hint: "hươu cao cổ" },  // U19
          { word: "hippo",     emoji: "🦛", hint: "hà mã" },  // U19
          { word: "lion",      emoji: "🦁", hint: "sư tử" },  // U19
          { word: "elephant",  emoji: "🐘", hint: "con voi" },  // U19
          { word: "kangaroo",  emoji: "🦘", hint: "chuột túi" },  // U19
          { word: "monkey",    emoji: "🐵", hint: "con khỉ" },  // U19
          { word: "tiger",     emoji: "🐯", hint: "con hổ" },  // U19
          { word: "zebra",     emoji: "🦓", hint: "ngựa vằn" },  // U19
          { word: "bear",      emoji: "🐻", hint: "con gấu" },  // U19
          { word: "rhino",     emoji: "🦏", hint: "tê giác" },  // mở rộng
          { word: "gorilla",   emoji: "🦍", hint: "khỉ đột" },  // mở rộng
          { word: "leopard",   emoji: "🐆", hint: "con báo" },  // mở rộng
          { word: "deer",      emoji: "🦌", hint: "con hươu" }  // mở rộng
        ],
        // fill-blank — U19: What animal is it? It's a… / Why do you like…? Because they can…
        sentences: [
          { text: "What animal is it? It's a ___.", answer: "zebra" },
          { text: "It's an ___.", answer: "elephant", wrong: ["tiger", "bear"] },
          { text: "It's a ___.", answer: "hippo" },
          { text: "It's a ___.", answer: "leopard" },
          { text: "The ___ can climb trees.", answer: "monkey", wrong: ["hippo", "elephant"] },
          { text: "The ___ can jump high.", answer: "kangaroo", wrong: ["rhino", "hippo"] },
          { text: "The ___ has a long neck.", answer: "giraffe", wrong: ["deer", "crocodile"] },
          { text: "The ___ lives in the river.", answer: "crocodile", wrong: ["giraffe", "lion"] },
          { text: "Why do you like gorillas? ___ they're funny.", answer: "Because", wrong: ["And", "But"], word: "gorilla" },
          { text: "Lions ___ run fast.", answer: "can", wrong: ["cans", "is"], word: "lion" },
          { text: "Tigers ___ very strong.", answer: "are", wrong: ["is", "am"], word: "tiger" },
          { text: "What animal ___ it? It's a bear.", answer: "is", wrong: ["are", "do"], word: "bear" },
          { text: "The rhino ___ big.", answer: "is", wrong: ["are", "am"], word: "rhino" }
        ]
      },
      "cam-sea-animals": {
        label: "Động vật biển", icon: "🐬", source: "cambridge", unit: "Movers",
        // Movers + Flyers: sea animals
        items: [
          { word: "dolphin",   emoji: "🐬", hint: "cá heo" },
          { word: "whale",     emoji: "🐳", hint: "cá voi" },
          { word: "shark",     emoji: "🦈", hint: "cá mập" },
          { word: "octopus",   emoji: "🐙", hint: "bạch tuộc" },  // ngoài Movers
          { word: "crab",      emoji: "🦀", hint: "con cua" },  // ngoài Movers
          { word: "jellyfish", emoji: "🪼", hint: "con sứa" },
          { word: "shell",     emoji: "🐚", hint: "vỏ sò" },
          { word: "seal",      emoji: "🦭", hint: "hải cẩu" },  // ngoài Movers
          { word: "penguin",   emoji: "🐧", hint: "chim cánh cụt" },
          { word: "turtle",    emoji: "🐢", hint: "con rùa" },
          { word: "lobster",   emoji: "🦞", hint: "tôm hùm" },  // ngoài Movers
          { word: "squid",     emoji: "🦑", hint: "con mực" },  // ngoài Movers
          { word: "fish",      emoji: "🐟", hint: "con cá" }
        ],
        // fill-blank — Grammar up to U19: be, can, present simple (no present continuous yet)
        sentences: [
          { text: "The ___ is very big.", answer: "whale", wrong: ["crab", "shell"] },
          { text: "Look! It's an ___.", answer: "octopus", wrong: ["crab", "seal"] },
          { text: "I can see a ___ on the beach.", answer: "shell", wrong: ["whale", "shark"] },
          { text: "A ___ can walk sideways.", answer: "crab", wrong: ["fish", "whale"] },
          { text: "The ___ is black and white.", answer: "penguin", wrong: ["shark", "crab"] },
          { text: "It's a ___.", answer: "jellyfish" },
          { text: "It's a ___.", answer: "turtle" },
          { text: "The ___ is red.", answer: "lobster", wrong: ["whale", "penguin"] },
          { text: "The ___ is clever.", answer: "dolphin", wrong: ["shell", "crab"] },
          { text: "Dolphins ___ swim fast.", answer: "can", wrong: ["cans", "are"], word: "dolphin" },
          { text: "Sharks ___ big teeth.", answer: "have", wrong: ["has", "having"], word: "shark" },
          { text: "A seal ___ swim.", answer: "can", wrong: ["cans", "is"], word: "seal" },
          { text: "The squid ___ in the sea.", answer: "lives", wrong: ["live", "living"], word: "squid" }
        ]
      },
      "gs-u20-camp": {
        label: "Trại hè", icon: "⛺", source: "gs", unit: "Unit 20",
        // GS4 U20 At summer camp
        items: [
          { word: "build a campfire", emoji: "🔥", hint: "đốt lửa trại" },  // U20
          { word: "play card games",  emoji: "🃏", hint: "chơi bài" },  // U20
          { word: "put up a tent",    emoji: "⛺", hint: "dựng lều" },  // U20
          { word: "sing songs",       emoji: "🎤", hint: "hát" },  // U20
          { word: "take a photo",     emoji: "📷", hint: "chụp ảnh" },  // U20
          { word: "tell a story",     emoji: "📖", hint: "kể chuyện" },  // U20
          { word: "torch",            emoji: "🔦", hint: "đèn pin" },  // mở rộng
          { word: "backpack",         emoji: "🎒", hint: "ba lô" },  // mở rộng
          { word: "compass",          emoji: "🧭", hint: "la bàn" },  // mở rộng
          { word: "map",              emoji: "🗺️", hint: "bản đồ" },  // mở rộng
          { word: "fishing",          emoji: "🎣", hint: "câu cá" },  // mở rộng
          { word: "boots",            emoji: "🥾", hint: "giày leo núi" }  // mở rộng
        ],
        // fill-blank — U20: What are they doing? They're… (present continuous)
        sentences: [
          { text: "Let's ___!", answer: "build a campfire" },
          { text: "Let's ___.", answer: "put up a tent" },
          { text: "Let's ___ after dinner.", answer: "play card games" },
          { text: "Let's ___ together.", answer: "sing songs" },
          { text: "I have a ___ in my backpack.", answer: "torch", wrong: ["boots", "compass"] },
          { text: "Put your clothes in the ___.", answer: "backpack", wrong: ["torch", "compass"] },
          { text: "Put on your ___.", answer: "boots", wrong: ["map", "torch"] },
          { text: "We go ___ at the lake.", answer: "fishing", wrong: ["compass", "boots"] },
          { text: "What are they doing? They're ___ up a tent.", answer: "putting", wrong: ["put", "puts"], word: "put up a tent" },
          { text: "She ___ taking a photo.", answer: "is", wrong: ["are", "am"], word: "take a photo" },
          { text: "What ___ you doing? We're singing songs.", answer: "are", wrong: ["is", "do"], word: "sing songs" },
          { text: "He's ___ a story.", answer: "telling", wrong: ["tell", "tells"], word: "tell a story" },
          { text: "They ___ playing card games.", answer: "are", wrong: ["is", "am"], word: "play card games" }
        ]
      }
    }
  },

  /* ================================ LỚP 5 ================================ */
  /* GS lớp 5: theo trang "Từ vựng Unit N" trên vietjack.com (tieng-anh-5-moi, ghi "Global Success" — CHƯA chắc là bản 2024). Bỏ các Unit toàn tính từ/số/địa danh (U3, U6, U19). Cambridge: Flyers. */
  "lop-5": {
    label: "Lớp 5",
    color: "#f4978e",
    mechanic: "spell",
    topics: {
      "gs-u1-2-homes": {
        label: "Nhà cửa & nơi ở", icon: "🏢", source: "gs", unit: "Unit 1, 2",
        // GS5 U1 All about me · U2 Our homes
        items: [
          { word: "city",        emoji: "🏙️", hint: "thành phố" },  // U1
          { word: "countryside", emoji: "🌄", hint: "nông thôn" },  // U1
          { word: "building",    emoji: "🏢", hint: "toà nhà" },  // U2
          { word: "house",       emoji: "🏠", hint: "ngôi nhà" },  // U2
          { word: "tower",       emoji: "🗼", hint: "toà tháp" },  // U2
          { word: "village",     emoji: "🏘️", hint: "ngôi làng" },  // mở rộng
          { word: "hotel",       emoji: "🏨", hint: "khách sạn" },  // mở rộng
          { word: "castle",      emoji: "🏰", hint: "lâu đài" },  // mở rộng
          { word: "bridge",      emoji: "🌉", hint: "cây cầu" },  // mở rộng
          { word: "hut",         emoji: "🛖", hint: "túp lều" }  // mở rộng
        ],
        // fill-blank — U1–2: present simple (I live… / She lives…), Where do you live? What's it like?
        sentences: [
          { text: "I live in a small ___.", answer: "village" },
          { text: "My grandparents live in the ___.", answer: "countryside", wrong: ["tower", "hut"] },
          { text: "I live in a tall ___.", answer: "building", wrong: ["hut", "village"] },
          { text: "The ___ is very tall.", answer: "tower", wrong: ["hut", "village"] },
          { text: "Is there a ___ near here?", answer: "hotel" },
          { text: "This is a small ___.", answer: "hut", wrong: ["tower", "castle"] },
          { text: "There's a ___ over the river.", answer: "bridge", wrong: ["hut", "tower"] },
          { text: "There's a big ___ on the hill.", answer: "castle", wrong: ["bridge", "village"] },
          { text: "My ___ is small but beautiful.", answer: "house" },
          { text: "Where do you ___? I live in the city.", answer: "live", wrong: ["lives", "living"], word: "city" },
          { text: "Mai ___ in a big house.", answer: "lives", wrong: ["live", "living"], word: "house" },
          { text: "What's your village ___? It's quiet.", answer: "like", wrong: ["likes", "liking"], word: "village" },
          { text: "Where ___ your grandparents live?", answer: "do", wrong: ["does", "are"], word: "countryside" }
        ]
      },
      "gs-u5-jobs": {
        label: "Nghề nghiệp tương lai", icon: "🧑‍🚒", source: "gs", unit: "Unit 5",
        // GS5 U5 My future job
        items: [
          { word: "firefighter",     emoji: "🧑‍🚒", hint: "lính cứu hoả" },  // U5
          { word: "gardener",        emoji: "🧑‍🌾", hint: "người làm vườn" },  // U5
          { word: "reporter",        emoji: "🎙️", hint: "phóng viên" },  // U5
          { word: "writer",          emoji: "✍️", hint: "nhà văn" },  // U5
          { word: "teacher",         emoji: "🧑‍🏫", hint: "giáo viên" },  // U5 (teach children)
          { word: "grow flowers",    emoji: "🌻", hint: "trồng hoa" },  // U5
          { word: "report the news", emoji: "📰", hint: "đưa tin" },  // U5
          { word: "singer",          emoji: "🧑‍🎤", hint: "ca sĩ" },  // mở rộng
          { word: "cook",            emoji: "🧑‍🍳", hint: "đầu bếp" },  // mở rộng
          { word: "doctor",          emoji: "🧑‍⚕️", hint: "bác sĩ" }  // mở rộng
        ],
        // fill-blank — U5: What would you like to be in the future? I'd like to be a… Why? Because…
        sentences: [
          { text: "I'd like to be a ___.", answer: "firefighter" },
          { text: "I'd like to be a ___.", answer: "gardener" },
          { text: "She'd like to be a ___.", answer: "reporter" },
          { text: "He'd like to be a ___.", answer: "writer" },
          { text: "I'd like to be a ___ because I like teaching.", answer: "teacher", wrong: ["cook", "singer"] },
          { text: "A gardener can ___.", answer: "grow flowers", wrong: ["report the news", "cook"] },
          { text: "A reporter can ___.", answer: "report the news", wrong: ["grow flowers", "cook"] },
          { text: "I'd like to be a ___ because I like singing.", answer: "singer", wrong: ["doctor", "writer"] },
          { text: "I'd like to be a ___ because I like cooking.", answer: "cook", wrong: ["teacher", "reporter"] },
          { text: "What would you like to ___ in the future?", answer: "be", wrong: ["is", "are"], word: "doctor" },
          { text: "I'd like ___ be a teacher.", answer: "to", wrong: ["for", "at"], word: "teacher" },
          { text: "Why would you like to be a writer? ___ I'd like to write stories.", answer: "Because", wrong: ["And", "So"], word: "writer" },
          { text: "What would you ___ to be?", answer: "like", wrong: ["likes", "liking"], word: "firefighter" }
        ]
      },
      "cam-jobs": {
        label: "Nghề nghiệp Flyers", icon: "🧑‍✈️", source: "cambridge", unit: "Flyers",
        // Flyers: work
        items: [
          { word: "artist",         emoji: "🧑‍🎨", hint: "hoạ sĩ" },
          { word: "businessman",    emoji: "🧑‍💼", hint: "doanh nhân" },
          { word: "dentist",        emoji: "🦷", image: "clipart/dentist.svg", hint: "nha sĩ" },
          { word: "mechanic",       emoji: "🧑‍🔧", hint: "thợ máy" },
          { word: "photographer",   emoji: "📸", hint: "nhiếp ảnh gia" },
          { word: "pilot",          emoji: "🧑‍✈️", hint: "phi công" },
          { word: "police officer", emoji: "👮", hint: "cảnh sát" },
          { word: "scientist",      emoji: "🧑‍🔬", hint: "nhà khoa học" },
          { word: "student",        emoji: "🧑‍🎓", hint: "học sinh, sinh viên" },
          { word: "king",           emoji: "🤴", hint: "nhà vua" },
          { word: "queen",          emoji: "👸", hint: "nữ hoàng" },
          { word: "judge",          emoji: "🧑‍⚖️", hint: "thẩm phán" }  // ngoài Flyers
        ],
        // fill-blank — Grammar up to U5: present simple (he/she + -s), would like to be…
        sentences: [
          { text: "A ___ flies a plane.", answer: "pilot", wrong: ["dentist", "judge"] },
          { text: "A ___ takes photos.", answer: "photographer", wrong: ["mechanic", "student"] },
          { text: "A ___ looks after our teeth.", answer: "dentist", wrong: ["artist", "pilot"] },
          { text: "A ___ fixes cars.", answer: "mechanic", wrong: ["scientist", "queen"] },
          { text: "An ___ paints pictures.", answer: "artist", wrong: ["pilot", "king"] },
          { text: "The ___ lives in a castle.", answer: "king", wrong: ["student", "mechanic"] },
          { text: "I'm a ___ at Hoa Binh Primary School.", answer: "student", wrong: ["judge", "king"] },
          { text: "I'd like to be a ___.", answer: "scientist" },
          { text: "She's a ___.", answer: "police officer" },
          { text: "My uncle is a businessman. He ___ in an office.", answer: "works", wrong: ["work", "working"], word: "businessman" },
          { text: "She'd like to be ___ artist.", answer: "an", wrong: ["a", "is"], word: "artist" },
          { text: "The queen ___ a big crown.", answer: "has", wrong: ["have", "having"], word: "queen" },
          { text: "The judge ___ very clever.", answer: "is", wrong: ["are", "am"], word: "judge" }
        ]
      },
      "gs-u7-8-school": {
        label: "Hoạt động & đồ dùng học tập", icon: "📐", source: "gs", unit: "Unit 7, 8",
        // GS5 U7 Our favourite school activities · U8 In our classroom
        items: [
          { word: "play games",           emoji: "🎲", hint: "chơi trò chơi" },  // U7
          { word: "read books",           emoji: "📚", hint: "đọc sách" },  // U7
          { word: "solve maths problems", emoji: "➗", hint: "giải toán" },  // U7
          { word: "crayon",               emoji: "🖍️", hint: "bút sáp màu" },  // U8
          { word: "set square",           emoji: "📐", hint: "thước ê-ke" },  // U8
          { word: "scissors",             emoji: "✂️", hint: "cái kéo" },  // mở rộng
          { word: "ruler",                emoji: "📏", hint: "thước kẻ" },  // mở rộng
          { word: "paper clip",           emoji: "📎", hint: "kẹp giấy" },  // mở rộng
          { word: "notebook",             emoji: "📓", hint: "quyển vở" },  // mở rộng
          { word: "globe",                emoji: "🌍", hint: "quả địa cầu" },  // mở rộng
          { word: "computer",             emoji: "💻", hint: "máy tính" },  // mở rộng
          { word: "pencil",               emoji: "✏️", hint: "bút chì" }  // mở rộng
        ],
        // fill-blank — U7: What school activity do you like? I like + -ing · U8: Whose … is this? It's Mai's. / Where are…?
        sentences: [
          { text: "Let's ___ together.", answer: "play games" },
          { text: "I often ___ in the library.", answer: "read books", wrong: ["play games", "solve maths problems"] },
          { text: "In maths lessons, we ___.", answer: "solve maths problems", wrong: ["read books", "play games"] },
          { text: "Whose ___ is this? It's Nam's.", answer: "set square" },
          { text: "Whose ___ are these?", answer: "scissors", wrong: ["ruler", "globe"] },
          { text: "The ___ is on the desk.", answer: "computer" },
          { text: "The ___ is next to the computer.", answer: "globe", wrong: ["scissors", "pencil"] },
          { text: "I need a ___ for my papers.", answer: "paper clip", wrong: ["globe", "computer"] },
          { text: "Whose ___ is this?", answer: "notebook" },
          { text: "Whose pencil is this? It's ___.", answer: "Mai's", wrong: ["Mai", "Mais"], word: "pencil" },
          { text: "I like ___ books.", answer: "reading", wrong: ["read", "reads"], word: "read books" },
          { text: "Where ___ the scissors?", answer: "are", wrong: ["is", "am"], word: "scissors" },
          { text: "The ruler is ___ the book.", answer: "on", wrong: ["at", "of"], word: "ruler" }
        ]
      },
      "gs-u9-10-outdoor": {
        label: "Hoạt động ngoài trời", icon: "🎡", source: "gs", unit: "Unit 9, 10",
        // GS5 U9 Our outdoor activities · U10 Our school trip
        items: [
          { word: "aquarium",             emoji: "🐠", hint: "thuỷ cung" },  // U9
          { word: "campsite",             emoji: "🏕️", hint: "khu cắm trại" },  // U9
          { word: "funfair",              emoji: "🎡", hint: "hội chợ vui chơi" },  // U9
          { word: "theatre",              emoji: "🎭", hint: "nhà hát" },  // U9
          { word: "listen to music",      emoji: "🎧", hint: "nghe nhạc" },  // U9
          { word: "play chess",           emoji: "♟️", hint: "chơi cờ" },  // U9
          { word: "dance",                emoji: "💃", hint: "nhảy múa" },  // U9
          { word: "plant trees",          emoji: "🌳", hint: "trồng cây" },  // U10
          { word: "visit the buildings",  emoji: "🏛️", hint: "thăm các toà nhà" },  // U10
          { word: "walk around the lake", emoji: "🚶", hint: "đi dạo quanh hồ" },  // U10
          { word: "picnic",               emoji: "🧺", hint: "dã ngoại" },  // mở rộng
          { word: "cinema",               emoji: "🎦", hint: "rạp chiếu phim" }  // mở rộng
        ],
        // fill-blank — U9: Where were you…? What did you do? (past simple) · U10: Did you go on a trip?
        sentences: [
          { text: "We went to the ___ and saw many fish.", answer: "aquarium", wrong: ["theatre", "cinema"] },
          { text: "I was at the ___ last weekend.", answer: "funfair" },
          { text: "We watched a play at the ___.", answer: "theatre", wrong: ["aquarium", "campsite"] },
          { text: "We had a ___ in the park.", answer: "picnic", wrong: ["cinema", "theatre"] },
          { text: "We watched a film at the ___.", answer: "cinema", wrong: ["aquarium", "campsite"] },
          { text: "We put up tents at the ___.", answer: "campsite", wrong: ["theatre", "cinema"] },
          { text: "Did you ___ yesterday?", answer: "listen to music" },
          { text: "Did you ___ on your school trip?", answer: "plant trees" },
          { text: "Where ___ you last weekend?", answer: "were", wrong: ["was", "did"], word: "visit the buildings" },
          { text: "What did you do? I ___ chess.", answer: "played", wrong: ["play", "plays"], word: "play chess" },
          { text: "Yesterday, we ___ around the lake.", answer: "walked", wrong: ["walk", "walks"], word: "walk around the lake" },
          { text: "Did you dance at the party? Yes, I ___.", answer: "did", wrong: ["do", "was"], word: "dance" },
          { text: "Last Sunday, I ___ to the cinema.", answer: "went", wrong: ["go", "goes"], word: "cinema" }
        ]
      },
      "cam-music": {
        label: "Nhạc cụ", icon: "🎻", source: "cambridge", unit: "Flyers",
        // Flyers + mở rộng: music
        items: [
          { word: "drum",       emoji: "🥁", hint: "cái trống" },
          { word: "guitar",     emoji: "🎸", hint: "đàn ghi-ta" },
          { word: "piano",      emoji: "🎹", hint: "đàn pi-a-nô" },
          { word: "violin",     emoji: "🎻", hint: "đàn vi-ô-lông" },
          { word: "trumpet",    emoji: "🎺", hint: "kèn trumpet" },  // ngoài Flyers
          { word: "saxophone",  emoji: "🎷", hint: "kèn saxophone" },  // ngoài Flyers
          { word: "accordion",  emoji: "🪗", hint: "đàn ác-coóc-đê-ông" },  // ngoài Flyers
          { word: "banjo",      emoji: "🪕", hint: "đàn banjo" },  // ngoài Flyers
          { word: "microphone", emoji: "🎤", hint: "micrô" },  // ngoài Flyers
          { word: "headphones", emoji: "🎧", hint: "tai nghe" },  // ngoài Flyers
          { word: "radio",      emoji: "📻", hint: "đài radio" },
          { word: "song",       emoji: "🎵", hint: "bài hát" }
        ],
        // fill-blank — Grammar up to U10: can, past simple
        sentences: [
          { text: "I can play the ___.", answer: "guitar" },
          { text: "She can play the ___.", answer: "piano" },
          { text: "He can play the ___.", answer: "trumpet" },
          { text: "My sister can play the ___.", answer: "saxophone" },
          { text: "My grandpa can play the ___.", answer: "accordion" },
          { text: "She sings into a ___.", answer: "microphone", wrong: ["radio", "banjo"] },
          { text: "I listen to music with my ___.", answer: "headphones", wrong: ["drum", "violin"] },
          { text: "Let's sing a ___.", answer: "song", wrong: ["radio", "piano"] },
          { text: "My grandma listens to the ___ every morning.", answer: "radio", wrong: ["song", "guitar"] },
          { text: "Can you play the violin? Yes, I ___.", answer: "can", wrong: ["do", "am"], word: "violin" },
          { text: "Yesterday, I ___ the drum.", answer: "played", wrong: ["play", "plays"], word: "drum" },
          { text: "Last night, we ___ a song.", answer: "sang", wrong: ["sing", "sings"], word: "song" },
          { text: "He ___ the banjo at the party last night.", answer: "played", wrong: ["plays", "play"], word: "banjo" }
        ]
      },
      "gs-u11-20-holidays": {
        label: "Kì nghỉ gia đình", icon: "🏖️", source: "gs", unit: "Unit 11, 20",
        // GS5 U11 Family time · U20 Our summer holiday
        items: [
          { word: "buy souvenirs",     emoji: "🎁", hint: "mua quà lưu niệm" },  // U11
          { word: "collect seashells", emoji: "🐚", hint: "nhặt vỏ sò" },  // U11
          { word: "eat seafood",       emoji: "🦐", hint: "ăn hải sản" },  // U11
          { word: "take a boat trip",  emoji: "⛴️", hint: "đi tàu thuỷ" },  // U11
          { word: "walk on the beach", emoji: "🏖️", hint: "đi dạo trên biển" },  // U11
          { word: "go camping",        emoji: "🏕️", hint: "đi cắm trại" },  // U20
          { word: "join a music club", emoji: "🎵", hint: "vào câu lạc bộ âm nhạc" },  // U20
          { word: "island",            emoji: "🏝️", hint: "hòn đảo" },  // U20
          { word: "practise swimming", emoji: "🏊", hint: "tập bơi" },  // U20
          { word: "visit an eco-farm", emoji: "🚜", hint: "thăm trang trại sinh thái" },  // U20
          { word: "hotel",             emoji: "🏨", hint: "khách sạn" },  // mở rộng
          { word: "camera",            emoji: "📷", hint: "máy ảnh" },  // mở rộng
          { word: "sunglasses",        emoji: "🕶️", hint: "kính râm" },  // mở rộng
          { word: "suitcase",          emoji: "🧳", hint: "va li" }  // mở rộng
        ],
        // fill-blank — U11, U20: past simple + will (Where will you go? I'll…)
        sentences: [
          { text: "Next summer, I will ___.", answer: "go camping" },
          { text: "I'll ___ on the beach.", answer: "collect seashells", wrong: ["eat seafood", "join a music club"] },
          { text: "We'll ___ at a restaurant.", answer: "eat seafood", wrong: ["collect seashells", "go camping"] },
          { text: "We'll ___ on the river.", answer: "take a boat trip" },
          { text: "I'll ___ at the shop.", answer: "buy souvenirs" },
          { text: "We stayed at a big ___.", answer: "hotel", wrong: ["camera", "suitcase"] },
          { text: "I put my clothes in the ___.", answer: "suitcase", wrong: ["camera", "hotel"] },
          { text: "I took photos with my ___.", answer: "camera", wrong: ["suitcase", "sunglasses"] },
          { text: "Phu Quoc is an ___.", answer: "island", wrong: ["hotel", "camera"] },
          { text: "Where ___ you go next summer?", answer: "will", wrong: ["did", "are"], word: "go camping" },
          { text: "I ___ to Da Nang last summer.", answer: "went", wrong: ["go", "will go"], word: "walk on the beach" },
          { text: "What will you do? I'll ___ swimming.", answer: "practise", wrong: ["practised", "practises"], word: "practise swimming" },
          { text: "Last weekend, we ___ an eco-farm.", answer: "visited", wrong: ["visit", "will visit"], word: "visit an eco-farm" },
          { text: "Next week, she ___ join a music club.", answer: "will", wrong: ["did", "is"], word: "join a music club" }
        ]
      },
      "gs-u12-13-festivals": {
        label: "Tết & ngày lễ", icon: "🧧", source: "gs", unit: "Unit 12, 13",
        // GS5 U12 Our Tet holiday · U13 Our special days
        items: [
          { word: "peach blossoms",      emoji: "🌸", hint: "hoa đào" },  // U12
          { word: "roses",               emoji: "🌹", hint: "hoa hồng" },  // U12
          { word: "decorate the house",  emoji: "🏮", hint: "trang trí nhà" },  // U12
          { word: "fireworks",           emoji: "🎆", hint: "pháo hoa" },  // U12
          { word: "flower festival",     emoji: "💐", hint: "hội hoa" },  // U12
          { word: "New Year party",      emoji: "🎉", hint: "tiệc năm mới" },  // U12
          { word: "lucky money",         emoji: "🧧", hint: "tiền lì xì" },  // mở rộng
          { word: "sweets",              emoji: "🍬", hint: "bánh kẹo Tết" },  // mở rộng
          { word: "Mid-Autumn Festival", emoji: "🥮", hint: "Tết Trung thu" },  // U13
          { word: "Children's Day",      emoji: "🎈", hint: "Ngày Quốc tế Thiếu nhi" },  // U13
          { word: "Sports Day",          emoji: "🏅", hint: "ngày hội thể thao" },  // U13
          { word: "milk tea",            emoji: "🧋", hint: "trà sữa" },  // U13
          { word: "apple juice",         emoji: "🧃", hint: "nước ép táo" }  // U13
        ],
        // fill-blank — U12–13: What will you do at Tet / on Sports Day? I'll… (will)
        sentences: [
          { text: "At Tet, we'll ___.", answer: "decorate the house", wrong: ["roses", "fireworks"] },
          { text: "We'll watch ___ at night.", answer: "fireworks", wrong: ["sweets", "roses"] },
          { text: "Children get ___ at Tet.", answer: "lucky money", wrong: ["fireworks", "milk tea"] },
          { text: "We buy ___ for Tet.", answer: "peach blossoms" },
          { text: "Let's go to the ___.", answer: "flower festival" },
          { text: "We'll have a ___ on December 31st.", answer: "New Year party", wrong: ["Sports Day", "Children's Day"] },
          { text: "We eat mooncakes at the ___.", answer: "Mid-Autumn Festival", wrong: ["Sports Day", "New Year party"] },
          { text: "___ is on June 1st.", answer: "Children's Day", wrong: ["Sports Day", "Mid-Autumn Festival"] },
          { text: "We have running races on ___.", answer: "Sports Day", wrong: ["Children's Day", "Mid-Autumn Festival"] },
          { text: "I'd like some ___.", answer: "milk tea", wrong: ["fireworks", "roses"] },
          { text: "What will you do at Tet? I ___ visit my grandparents.", answer: "will", wrong: ["am", "does"], word: "sweets" },
          { text: "Next Tet, we ___ make banh chung.", answer: "will", wrong: ["did", "are"], word: "fireworks" },
          { text: "Will you go to the flower festival? Yes, I ___.", answer: "will", wrong: ["do", "am"], word: "flower festival" },
          { text: "She'll ___ some roses.", answer: "buy", wrong: ["buys", "bought"], word: "roses" }
        ]
      },
      "gs-u14-15-health": {
        label: "Khoẻ mạnh", icon: "🧘", source: "gs", unit: "Unit 14, 15",
        // GS5 U14 Staying healthy · U15 Our health
        items: [
          { word: "do morning exercise", emoji: "🤸", hint: "tập thể dục buổi sáng" },  // U14
          { word: "do yoga",             emoji: "🧘", hint: "tập yoga" },  // U14
          { word: "eat vegetables",      emoji: "🥦", hint: "ăn rau" },  // U14
          { word: "eat healthy food",    emoji: "🥗", hint: "ăn đồ ăn lành mạnh" },  // U14
          { word: "play sports",         emoji: "⚽", hint: "chơi thể thao" },  // U14
          { word: "go to the dentist",   emoji: "🦷", image: "clipart/dentist.svg", hint: "đi khám răng" },  // U15
          { word: "have a rest",         emoji: "🛌", hint: "nghỉ ngơi" },  // U15
          { word: "headache",            emoji: "🤕", hint: "đau đầu" },  // U15
          { word: "sore throat",         emoji: "😷", hint: "đau họng" },  // U15
          { word: "stomach ache",        emoji: "🤢", hint: "đau bụng" },  // U15
          { word: "take some medicine",  emoji: "💊", hint: "uống thuốc" },  // U15
          { word: "toothbrush",          emoji: "🪥", hint: "bàn chải đánh răng" },  // mở rộng
          { word: "soap",                emoji: "🧼", hint: "xà phòng" },  // mở rộng
          { word: "apple",               emoji: "🍎", hint: "quả táo" }  // mở rộng
        ],
        // fill-blank — U14: How do you stay healthy? / How often…? · U15: What's the matter? I have a… You should…
        sentences: [
          { text: "I ___ every morning.", answer: "do morning exercise" },
          { text: "To stay healthy, I ___.", answer: "eat vegetables" },
          { text: "I ___ twice a year.", answer: "go to the dentist", wrong: ["do yoga", "play sports"] },
          { text: "What's the matter? I have a ___.", answer: "headache", wrong: ["soap", "toothbrush"] },
          { text: "I have a ___.", answer: "sore throat", wrong: ["soap", "apple"] },
          { text: "I have a ___.", answer: "stomach ache", wrong: ["toothbrush", "soap"] },
          { text: "Wash your hands with ___.", answer: "soap", wrong: ["toothbrush", "apple"] },
          { text: "This is my ___.", answer: "toothbrush", wrong: ["soap", "headache"] },
          { text: "An ___ a day is good for you.", answer: "apple", wrong: ["soap", "headache"] },
          { text: "You ___ take some medicine.", answer: "should", wrong: ["shoulds", "are"], word: "take some medicine" },
          { text: "You should ___ a rest.", answer: "have", wrong: ["has", "having"], word: "have a rest" },
          { text: "How ___ do you do yoga?", answer: "often", wrong: ["old", "many"], word: "do yoga" },
          { text: "What's the ___ with you?", answer: "matter", wrong: ["matters", "match"], word: "sore throat" },
          { text: "She ___ sports every day.", answer: "plays", wrong: ["play", "playing"], word: "play sports" },
          { text: "He ___ healthy food every day.", answer: "eats", wrong: ["eat", "eating"], word: "eat healthy food" }
        ]
      },
      "gs-u16-seasons": {
        label: "Mùa & thời tiết", icon: "🍂", source: "gs", unit: "Unit 16",
        // GS5 U16 Seasons and the weather
        items: [
          { word: "spring",   emoji: "🌱", hint: "mùa xuân" },  // U16
          { word: "summer",   emoji: "🏖️", hint: "mùa hè" },  // U16
          { word: "autumn",   emoji: "🍂", hint: "mùa thu" },  // U16
          { word: "winter",   emoji: "⛄", hint: "mùa đông" },  // U16
          { word: "hot",      emoji: "🥵", hint: "nóng" },  // U16
          { word: "cold",     emoji: "🥶", hint: "lạnh" },  // U16
          { word: "jeans",    emoji: "👖", hint: "quần bò" },  // U16
          { word: "blouse",   emoji: "👚", hint: "áo cánh" },  // U16
          { word: "scarf",    emoji: "🧣", hint: "khăn quàng" },  // mở rộng
          { word: "gloves",   emoji: "🧤", hint: "găng tay" },  // mở rộng
          { word: "coat",     emoji: "🧥", hint: "áo khoác" },  // mở rộng
          { word: "umbrella", emoji: "☂️", hint: "cái ô" }  // mở rộng
        ],
        // fill-blank — U16: What's the weather like in…? What will the weather be like tomorrow? It'll be…
        sentences: [
          { text: "It's hot in ___.", answer: "summer", wrong: ["winter", "autumn"] },
          { text: "It's cold in ___.", answer: "winter", wrong: ["summer", "spring"] },
          { text: "Leaves fall in ___.", answer: "autumn", wrong: ["spring", "summer"] },
          { text: "There are many flowers in ___.", answer: "spring", wrong: ["autumn", "winter"] },
          { text: "Put on your ___. Your hands are cold.", answer: "gloves", wrong: ["scarf", "jeans"] },
          { text: "Wear a ___ around your neck.", answer: "scarf", wrong: ["gloves", "blouse"] },
          { text: "Take an ___. It will rain.", answer: "umbrella", wrong: ["coat", "scarf"] },
          { text: "She's wearing a pink ___.", answer: "blouse", wrong: ["jeans", "gloves"] },
          { text: "I'm wearing blue ___.", answer: "jeans", wrong: ["coat", "scarf"] },
          { text: "What will the weather ___ like tomorrow?", answer: "be", wrong: ["is", "are"], word: "cold" },
          { text: "It ___ be hot tomorrow.", answer: "will", wrong: ["is", "does"], word: "hot" },
          { text: "What's the weather ___ in winter?", answer: "like", wrong: ["likes", "liking"], word: "coat", why: "“What's the weather like?” là câu hỏi cố định: Thời tiết thế nào? — “like” ở đây nghĩa là “như thế nào”, không phải “thích”, nên luôn giữ nguyên “like” (không thêm s, không thêm -ing)." }
        ]
      },
      "cam-space": {
        label: "Vũ trụ", icon: "🪐", source: "cambridge", unit: "Flyers",
        // Flyers + mở rộng: space
        items: [
          { word: "space",     emoji: "🌌", hint: "vũ trụ" },
          { word: "planet",    emoji: "🪐", hint: "hành tinh" },
          { word: "rocket",    emoji: "🚀", hint: "tên lửa" },
          { word: "earth",     emoji: "🌍", hint: "Trái Đất" },
          { word: "moon",      emoji: "🌙", hint: "mặt trăng" },
          { word: "star",      emoji: "⭐", hint: "ngôi sao" },
          { word: "sun",       emoji: "☀️", hint: "mặt trời" },
          { word: "astronaut", emoji: "🧑‍🚀", hint: "phi hành gia" },
          { word: "comet",     emoji: "☄️", hint: "sao chổi" },  // ngoài Flyers
          { word: "satellite", emoji: "🛰️", hint: "vệ tinh" },  // ngoài Flyers
          { word: "telescope", emoji: "🔭", hint: "kính thiên văn" },  // ngoài Flyers
          { word: "alien",     emoji: "👽", hint: "người ngoài hành tinh" }
        ],
        // fill-blank — Grammar up to U16: will, past simple, present simple
        sentences: [
          { text: "An ___ flies into space.", answer: "astronaut", wrong: ["telescope", "comet"] },
          { text: "We live on the ___.", answer: "earth", wrong: ["moon", "sun"] },
          { text: "The ___ is very hot.", answer: "sun", wrong: ["moon", "earth"] },
          { text: "I can see stars with my ___.", answer: "telescope", wrong: ["rocket", "satellite"] },
          { text: "The ___ goes up into space.", answer: "rocket", wrong: ["telescope", "earth"] },
          { text: "Look! There's an ___!", answer: "alien", wrong: ["comet", "planet"] },
          { text: "Mars is a ___.", answer: "planet", wrong: ["star", "comet"] },
          { text: "Look at the ___ tonight. It's round.", answer: "moon", wrong: ["sun", "rocket"] },
          { text: "One day, I ___ go to space.", answer: "will", wrong: ["did", "am"], word: "space" },
          { text: "The astronaut ___ to the moon in 1969.", answer: "went", wrong: ["go", "goes"], word: "moon" },
          { text: "The stars ___ very far away.", answer: "are", wrong: ["is", "am"], word: "star" },
          { text: "We ___ a comet last night.", answer: "saw", wrong: ["see", "sees"], word: "comet" },
          { text: "A satellite ___ around the earth.", answer: "goes", wrong: ["go", "going"], word: "satellite" }
        ]
      },
      "gs-u17-stories": {
        label: "Truyện thiếu nhi", icon: "🦊", source: "gs", unit: "Unit 17",
        // GS5 U17 Stories for children
        items: [
          { word: "ant",         emoji: "🐜", hint: "con kiến" },  // U17
          { word: "crow",        emoji: "🐦", image: "clipart/crow.svg", hint: "con quạ" },  // U17
          { word: "fox",         emoji: "🦊", hint: "con cáo" },  // U17
          { word: "grasshopper", emoji: "🦗", hint: "châu chấu" },  // U17
          { word: "hare",        emoji: "🐇", hint: "thỏ rừng" },  // U17
          { word: "tortoise",    emoji: "🐢", hint: "con rùa" },  // U17
          { word: "Snow White",  emoji: "👸", hint: "nàng Bạch Tuyết" },  // U17
          { word: "wolf",        emoji: "🐺", hint: "chó sói" },  // mở rộng
          { word: "lion",        emoji: "🦁", hint: "sư tử" },  // mở rộng
          { word: "mouse",       emoji: "🐭", hint: "con chuột" },  // mở rộng
          { word: "frog",        emoji: "🐸", hint: "con ếch" },  // mở rộng
          { word: "dragon",      emoji: "🐉", hint: "con rồng" }  // mở rộng
        ],
        // fill-blank — U17: What do you think of…? I think he's… · stories in past simple
        sentences: [
          { text: "The Ant and the ___", answer: "Grasshopper", wrong: ["Crow", "Fox"], word: "grasshopper" },
          { text: "The ___ and the Tortoise", answer: "Hare", wrong: ["Wolf", "Frog"], word: "hare" },
          { text: "The Fox and the ___", answer: "Crow", wrong: ["Ant", "Mouse"], word: "crow" },
          { text: "The Lion and the ___", answer: "Mouse", wrong: ["Frog", "Ant"], word: "mouse" },
          { text: "___ and the Seven Dwarfs", answer: "Snow White", wrong: ["Mouse", "Dragon"] },
          { text: "The ___ was slow but it won the race.", answer: "tortoise", wrong: ["hare", "wolf"] },
          { text: "The ___ can fly and breathe fire.", answer: "dragon", wrong: ["frog", "ant"] },
          { text: "The ___ jumped into the pond.", answer: "frog", wrong: ["lion", "crow"] },
          { text: "What do you think ___ the fox?", answer: "of", wrong: ["at", "in"], word: "fox" },
          { text: "What do you think of the wolf? I think ___ bad.", answer: "he's", wrong: ["he", "his"], word: "wolf" },
          { text: "Long ago, the hare ___ very fast.", answer: "ran", wrong: ["run", "runs"], word: "hare" },
          { text: "Last summer, the ant ___ hard.", answer: "worked", wrong: ["work", "works"], word: "ant" },
          { text: "Did the tortoise win the race? Yes, it ___.", answer: "did", wrong: ["does", "was"], word: "tortoise" },
          { text: "Then, the lion ___ very happy.", answer: "was", wrong: ["were", "is"], word: "lion" }
        ]
      },
      "gs-u18-transport": {
        label: "Phương tiện đi lại", icon: "🚲", source: "gs", unit: "Unit 18",
        // GS5 U18 Means of transport (by bicycle, by bus, by taxi, on foot)
        items: [
          { word: "bicycle",     emoji: "🚲", hint: "(bằng) xe đạp" },  // U18
          { word: "bus",         emoji: "🚌", hint: "(bằng) xe buýt" },  // U18
          { word: "taxi",        emoji: "🚕", hint: "(bằng) xe tắc-xi" },  // U18
          { word: "on foot",     emoji: "🚶", hint: "đi bộ" },  // U18
          { word: "train",       emoji: "🚆", hint: "(bằng) tàu hoả" },  // mở rộng
          { word: "plane",       emoji: "✈️", hint: "(bằng) máy bay" },  // mở rộng
          { word: "boat",        emoji: "⛴️", hint: "(bằng) tàu thuỷ" },  // mở rộng
          { word: "motorbike",   emoji: "🏍️", hint: "(bằng) xe máy" },  // mở rộng
          { word: "car",         emoji: "🚗", hint: "(bằng) ô tô" },  // mở rộng
          { word: "underground", emoji: "🚇", hint: "(bằng) tàu điện ngầm" },  // mở rộng
          { word: "truck",       emoji: "🚚", hint: "(bằng) xe tải" }  // mở rộng
        ],
        // fill-blank — U18: How can I get to…? You can go by… / on foot
        sentences: [
          { text: "I go to school by ___.", answer: "bicycle" },
          { text: "I go to school ___.", answer: "on foot", wrong: ["at foot", "in foot"] },
          { text: "You can go by ___.", answer: "bus" },
          { text: "We can go there by ___.", answer: "plane" },
          { text: "Let's go by ___.", answer: "boat" },
          { text: "In London, people go by ___.", answer: "underground", wrong: ["truck", "boat"] },
          { text: "My father goes to work by ___.", answer: "motorbike" },
          { text: "A ___ carries big things.", answer: "truck", wrong: ["taxi", "bicycle"] },
          { text: "How can I ___ to Ha Long Bay?", answer: "get", wrong: ["gets", "getting"], word: "boat" },
          { text: "You ___ go by train.", answer: "can", wrong: ["cans", "are"], word: "train" },
          { text: "How ___ you go to school?", answer: "do", wrong: ["does", "are"], word: "bicycle" },
          { text: "She ___ to school by car.", answer: "goes", wrong: ["go", "going"], word: "car" },
          { text: "We can go ___ taxi.", answer: "by", wrong: ["on", "at"], word: "taxi" }
        ]
      },
      "cam-transport": {
        label: "Phương tiện đặc biệt", icon: "🚒", source: "cambridge", unit: "Flyers",
        // Movers + Flyers: transport
        items: [
          { word: "ambulance",    emoji: "🚑", hint: "xe cứu thương" },
          { word: "fire engine",  emoji: "🚒", hint: "xe cứu hoả" },
          { word: "police car",   emoji: "🚓", hint: "xe cảnh sát" },  // ngoài Flyers
          { word: "helicopter",   emoji: "🚁", hint: "trực thăng" },
          { word: "lorry",        emoji: "🚛", hint: "xe tải" },
          { word: "scooter",      emoji: "🛵", hint: "xe tay ga" },
          { word: "tram",         emoji: "🚊", hint: "tàu điện" },
          { word: "van",          emoji: "🚐", hint: "xe tải nhỏ" },
          { word: "sledge",       emoji: "🛷", hint: "xe trượt tuyết" },  // ngoài Flyers
          { word: "tractor",      emoji: "🚜", hint: "máy kéo" },
          { word: "canoe",        emoji: "🛶", hint: "xuồng" },  // ngoài Flyers
          { word: "sailing boat", emoji: "⛵", hint: "thuyền buồm" }
        ],
        // fill-blank — Grammar up to U18: present simple, can, past simple, go by…
        sentences: [
          { text: "An ___ takes people to hospital.", answer: "ambulance", wrong: ["tractor", "van"] },
          { text: "Firefighters drive a ___.", answer: "fire engine", wrong: ["police car", "tram"] },
          { text: "A farmer drives a ___.", answer: "tractor", wrong: ["helicopter", "tram"] },
          { text: "We can ride a ___ on the snow.", answer: "sledge", wrong: ["canoe", "tram"] },
          { text: "We go down the river in a ___.", answer: "canoe", wrong: ["sledge", "lorry"] },
          { text: "A ___ can fly over the city.", answer: "helicopter", wrong: ["lorry", "van"] },
          { text: "Look! The police are in the ___.", answer: "police car", wrong: ["tractor", "canoe"] },
          { text: "I ride my ___ in the park.", answer: "scooter", wrong: ["tram", "lorry"] },
          { text: "A ___ carries big boxes.", answer: "lorry", wrong: ["canoe", "scooter"] },
          { text: "The ambulance ___ very fast.", answer: "goes", wrong: ["go", "going"], word: "ambulance" },
          { text: "You can go ___ tram.", answer: "by", wrong: ["on", "at"], word: "tram" },
          { text: "Last summer, we ___ a sailing boat.", answer: "sailed", wrong: ["sail", "sails"], word: "sailing boat" },
          { text: "The man ___ a white van.", answer: "has", wrong: ["have", "having"], word: "van" }
        ]
      }
    }
  }

};

/* ---------- Thử thách cùng bố mẹ (màn Kết quả, sau khi làm xong 1 bộ đề) ----------
   Câu tiếng Việt, đọc to bằng giọng trình duyệt. {word} = 1 từ của chủ đề,
   {hint} = nghĩa của từ đó, {words} = 3 từ của chủ đề. Chủ đề nào cần câu
   riêng thì ghi `challenges: ["…"]` trong topic (dùng thay cho danh sách này). */
/** @type {any} */ (window).ENGLISH_CHALLENGES = [
  "Nói cho bố mẹ nghe 3 từ tiếng Anh bé vừa học: {words}.",
  "Đố bố mẹ: \"{word}\" nghĩa là gì? Rồi bé nói đáp án nhé.",
  "Dạy bố mẹ đọc thật to từ \"{word}\" ({hint}) nhé!",
  "Vẽ hoặc làm động tác \"{word}\" để bố mẹ đoán là từ gì nhé!",
  "Bố mẹ nói nghĩa tiếng Việt, bé nói từ tiếng Anh: \"{hint}\" là gì nhỉ?"
];
