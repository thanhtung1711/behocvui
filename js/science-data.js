/* =========================================================================
   NỘI DUNG môn Khám phá (window.SCIENCE_DATA) — tách khỏi engine (js/science.js).
   Lớp 1–3: theo mục lục "Tự nhiên và Xã hội", Lớp 4–5: "Khoa học", bộ Kết nối
   tri thức với cuộc sống (tên bài lấy từ vietjack, nên đối chiếu sách thật).
   Câu hỏi tự soạn, không chép từ sách.
   -------------------------------------------------------------------------
   Mỗi chủ đề: label, icon, source, unit, questionTypes, items + các phần dưới.
     items  : [{ word, emoji, image? }] — mọi phần khác gọi tên theo `word`
     picks  : [{ q, yes: [tên], no: [≥ 2 tên], why }] → kiểu "pick"
              mỗi tên trong `yes` = 1 câu; `no` phải chắc chắn sai
     sorts  : [{ q, groups: { "Nhóm A": [tên], "Nhóm B": [tên] }, why }] → "sort"
              đúng 2 nhóm; sortSize = số hình mỗi câu (chẵn, mặc định 4)
     orders : [{ q, link?, why?, lists: [[tên theo thứ tự đúng]] }] → "order"
              3–4 bước, chỉ có 1 thứ tự đúng; link = chữ nối trong lời giải
              thích, vd "là thức ăn của"
     gaps   : [{ list: ["cỏ", "?", "cáo"], answer, wrong: [2 tên] }] → "gap"
              gapPrompt = câu hỏi; gapLink = chữ nối trong lời giải thích
     quiz   : [{ q, answer, wrong: [2], why, emoji? }] → "quiz"
   ========================================================================= */
(function () {
  "use strict";

  /** @type {any} */ (window).SCIENCE_DATA = {
    "lop-1": {
      label: "Lớp 1",
      color: "#ffd43b",
      topics: {
        "con-vat": {
          label: "Con vật quanh em", icon: "🐶", source: "kntt", unit: "Bài 17–18",
          questionTypes: ["pick", "sort", "quiz"],
          sortSize: 4,
          items: [
            { word: "mèo", emoji: "🐱" }, { word: "chó", emoji: "🐶" }, { word: "gà", emoji: "🐔" },
            { word: "vịt", emoji: "🦆" }, { word: "lợn", emoji: "🐷" }, { word: "bò", emoji: "🐮" },
            { word: "trâu", emoji: "🐃" }, { word: "dê", emoji: "🐐" }, { word: "thỏ", emoji: "🐰" },
            { word: "chim", emoji: "🐦" }, { word: "cú", emoji: "🦉" }, { word: "chim cánh cụt", emoji: "🐧" },
            { word: "bướm", emoji: "🦋" }, { word: "ong", emoji: "🐝" }, { word: "cá", emoji: "🐟" },
            { word: "tôm", emoji: "🦐" }, { word: "cá heo", emoji: "🐬" }, { word: "cá mập", emoji: "🦈" },
            { word: "rùa", emoji: "🐢" }, { word: "rắn", emoji: "🐍" }, { word: "voi", emoji: "🐘" },
            { word: "khỉ", emoji: "🐵" }, { word: "hổ", emoji: "🐯" }, { word: "gấu", emoji: "🐻" }
          ],
          picks: [
            { q: "Con vật nào biết bay?", yes: ["chim", "bướm", "ong"], no: ["chó", "mèo", "cá", "voi", "rùa", "thỏ"],
              why: "Con vật biết bay là nhờ có cánh." },
            { q: "Con vật nào sống dưới nước?", yes: ["cá", "tôm", "cá heo"], no: ["mèo", "chó", "khỉ", "voi", "thỏ", "bướm"],
              why: "Con vật sống dưới nước bơi được suốt ngày." },
            { q: "Con vật nào có 4 chân?", yes: ["chó", "bò", "voi", "thỏ"], no: ["chim", "cá", "gà", "rắn"],
              why: "Đếm chân: 2 chân trước và 2 chân sau là 4 chân." },
            { q: "Con vật nào có 2 chân?", yes: ["gà", "vịt", "chim"], no: ["chó", "bò", "cá", "rắn", "voi"],
              why: "Gà, vịt, chim đều có 2 chân và 2 cánh." },
            { q: "Con vật nào không có chân?", yes: ["rắn", "cá"], no: ["chó", "gà", "mèo", "voi"],
              why: "Rắn trườn bằng thân, cá bơi bằng vây và đuôi, nên không cần chân." },
            { q: "Con vật nào bơi bằng vây?", yes: ["cá", "cá heo"], no: ["chim", "mèo", "rắn", "gà"],
              why: "Vây giúp con vật bơi và giữ thăng bằng dưới nước." },
            { q: "Con vật nào thường được nuôi ở nhà?", yes: ["gà", "lợn", "bò", "mèo"], no: ["voi", "khỉ", "hổ", "gấu"],
              why: "Vật nuôi được người cho ăn và chăm sóc." },
            { q: "Con vật nào sống hoang dã trong rừng?", yes: ["hổ", "gấu", "khỉ"], no: ["gà", "lợn", "bò", "mèo"],
              why: "Con vật hoang dã tự kiếm ăn trong rừng." },
            { q: "Con vật nào cho ta trứng để ăn?", yes: ["gà", "vịt"], no: ["chó", "bò", "lợn", "mèo"],
              why: "Người ta nuôi gà, vịt để lấy trứng và thịt." },
            { q: "Con vật nào cho ta sữa?", yes: ["bò", "dê"], no: ["gà", "vịt", "cá", "ong"],
              why: "Người ta nuôi bò, dê để lấy sữa và thịt." },
            { q: "Con vật nào canh nhà?", yes: ["chó"], no: ["cá", "gà", "thỏ"],
              why: "Con chó sủa to khi có người lạ." },
            { q: "Con vật nào bắt chuột?", yes: ["mèo"], no: ["vịt", "bò", "thỏ"],
              why: "Con mèo có mắt tinh và vuốt sắc để bắt chuột." },
            { q: "Con vật nào cho ta mật?", yes: ["ong"], no: ["bướm", "chim", "gà"],
              why: "Con ong hút mật hoa rồi làm thành mật ong." },
            { q: "Con vật nào giúp bác nông dân kéo cày?", yes: ["trâu"], no: ["lợn", "mèo", "vịt"],
              why: "Con trâu rất khoẻ nên kéo được cày." },
            { q: "Con vật nào có vòi dài?", yes: ["voi"], no: ["gấu", "hổ", "khỉ"],
              why: "Con voi dùng vòi để lấy thức ăn và hút nước." },
            { q: "Con vật nào có mai cứng?", yes: ["rùa"], no: ["rắn", "cá", "thỏ"],
              why: "Con rùa rụt đầu và chân vào mai để trốn kẻ thù." },
            { q: "Con vật nào có hai tai dài?", yes: ["thỏ"], no: ["gấu", "mèo", "lợn"],
              why: "Con thỏ có hai tai dài nên nghe rất thính." }
          ],
          sorts: [
            { q: "Con vật nào biết bay, con vật nào không?",
              groups: { "Biết bay": ["chim", "bướm", "ong", "cú"], "Không biết bay": ["chó", "mèo", "voi", "rùa"] },
              why: "Con vật biết bay là nhờ có cánh." },
            { q: "Con vật sống dưới nước hay trên cạn?",
              groups: { "Dưới nước": ["cá", "tôm", "cá heo", "cá mập"], "Trên cạn": ["mèo", "thỏ", "voi", "khỉ"] },
              why: "Trên cạn là trên mặt đất." },
            { q: "Con vật có 2 chân hay 4 chân?",
              groups: { "2 chân": ["gà", "vịt", "chim", "chim cánh cụt"], "4 chân": ["chó", "bò", "mèo", "lợn"] },
              why: "Con vật có cánh như gà, vịt, chim thì có 2 chân." },
            { q: "Con vật nuôi hay con vật hoang dã?",
              groups: { "Vật nuôi": ["gà", "lợn", "bò", "chó"], "Hoang dã": ["hổ", "gấu", "khỉ", "voi"] },
              why: "Vật nuôi được người chăm sóc, con vật hoang dã tự kiếm ăn." }
          ],
          quiz: [
            { q: "Cơ thể con vật thường gồm những phần nào?", answer: "Đầu, mình và chân, cánh hoặc vây", wrong: ["Rễ, thân và lá", "Mái, tường và cửa"],
              why: "Con vật có đầu, mình và phần giúp di chuyển như chân, cánh, vây. Rễ, thân, lá là của cây." },
            { q: "Chim bay nhờ bộ phận nào?", emoji: "🐦", answer: "Cánh", wrong: ["Mỏ", "Chân"],
              why: "Chim đập cánh để bay. Mỏ dùng để ăn, chân dùng để đậu và nhảy." },
            { q: "Cá bơi nhờ bộ phận nào?", emoji: "🐟", answer: "Vây và đuôi", wrong: ["Cánh", "Chân"],
              why: "Cá quẫy đuôi và dùng vây để bơi. Cá không có cánh và chân." },
            { q: "Con ngựa chạy nhờ bộ phận nào?", emoji: "🐴", answer: "Chân", wrong: ["Tai", "Mũi"],
              why: "Con ngựa có 4 chân khoẻ nên chạy rất nhanh. Tai để nghe, mũi để ngửi." },
            { q: "Vật nuôi cần những gì để sống khoẻ?", answer: "Thức ăn, nước uống, chỗ ở", wrong: ["Đồ chơi, ti vi", "Quần áo, giày dép"],
              why: "Con vật cần được ăn, uống và có chỗ ở sạch sẽ." },
            { q: "Trời rét, bé nên làm gì cho vật nuôi?", answer: "Giữ chuồng ấm, kín gió", wrong: ["Tắm nước lạnh", "Để ngoài trời cả đêm"],
              why: "Con vật cũng biết lạnh. Chuồng ấm, kín gió giúp vật nuôi không bị ốm." },
            { q: "Chuồng của vật nuôi bị bẩn thì nên làm gì?", answer: "Dọn sạch chuồng", wrong: ["Để nguyên như vậy", "Vứt thêm rác vào"],
              why: "Chuồng sạch giúp vật nuôi khoẻ mạnh và nhà mình không bị hôi." },
            { q: "Gặp chó lạ trên đường, bé nên làm gì?", emoji: "🐶", answer: "Đứng xa, không trêu", wrong: ["Chạy lại ôm", "Ném đá vào chó"],
              why: "Chó lạ có thể cắn. Bé đứng xa, không trêu và đi cùng người lớn." },
            { q: "Chơi với mèo xong, bé nên làm gì?", emoji: "🐱", answer: "Rửa tay bằng xà phòng", wrong: ["Lau tay vào áo", "Lấy bánh ăn ngay"],
              why: "Lông mèo có thể có vi trùng. Rửa tay bằng xà phòng thì tay mới sạch." },
            { q: "Khi chó đang ăn, bé nên làm gì?", answer: "Không lại gần", wrong: ["Giật bát ăn", "Kéo đuôi chó"],
              why: "Chó đang ăn mà bị làm phiền thì có thể cắn." },
            { q: "Bị chó cắn, bé phải làm gì?", answer: "Báo ngay cho người lớn", wrong: ["Giấu không nói", "Đi chơi tiếp"],
              why: "Vết chó cắn có thể gây bệnh rất nặng, người lớn cần đưa bé đi khám ngay." },
            { q: "Việc nào là chăm sóc vật nuôi?", answer: "Cho ăn, cho uống đầy đủ", wrong: ["Đánh con vật", "Bỏ đói con vật"],
              why: "Yêu thương vật nuôi là cho ăn, cho uống và giữ chuồng sạch." },
            { q: "Vật nuôi bị ốm thì nên làm gì?", answer: "Nhờ bác sĩ thú y khám", wrong: ["Cho uống thuốc của bé", "Để mặc con vật"],
              why: "Bác sĩ thú y là người chữa bệnh cho con vật. Thuốc của người có thể làm hại con vật." }
          ]
        }
      }
    },

    "lop-4": {
      label: "Lớp 4",
      color: "#e76f51",
      topics: {
        "chuoi-thuc-an": {
          label: "Chuỗi thức ăn", icon: "🌾", source: "kntt", unit: "Bài 29–30",
          questionTypes: ["order", "gap", "pick", "sort", "quiz"],
          sortSize: 6,
          items: [
            { word: "cỏ", emoji: "🌿" }, { word: "lúa", emoji: "🌾" }, { word: "ngô", emoji: "🌽" },
            { word: "cà rốt", emoji: "🥕" }, { word: "lá cây", emoji: "🍃" }, { word: "hoa", emoji: "🌸" },
            { word: "cây xanh", emoji: "🌳" }, { word: "thỏ", emoji: "🐰" }, { word: "hươu", emoji: "🦌" },
            { word: "ngựa vằn", emoji: "🦓" }, { word: "bò", emoji: "🐮" }, { word: "châu chấu", emoji: "🦗" },
            { word: "sâu", emoji: "🐛" }, { word: "bướm", emoji: "🦋" }, { word: "chuột", emoji: "🐭" },
            { word: "ếch", emoji: "🐸" }, { word: "rắn", emoji: "🐍" }, { word: "gà", emoji: "🐔" },
            { word: "chim", emoji: "🐦" }, { word: "mèo", emoji: "🐱" }, { word: "cáo", emoji: "🦊" },
            { word: "sói", emoji: "🐺" }, { word: "hổ", emoji: "🐯" }, { word: "sư tử", emoji: "🦁" },
            { word: "đại bàng", emoji: "🦅" }, { word: "cú mèo", emoji: "🦉" }
          ],
          orders: [
            { q: "Xếp thành chuỗi thức ăn", link: "là thức ăn của",
              why: "Chuỗi thức ăn thường bắt đầu từ thực vật.",
              lists: [
                ["cỏ", "thỏ", "cáo"], ["cỏ", "thỏ", "sói"], ["cỏ", "hươu", "hổ"], ["cỏ", "ngựa vằn", "sư tử"],
                ["lúa", "chuột", "mèo"], ["lúa", "chuột", "cú mèo"], ["cà rốt", "thỏ", "đại bàng"],
                ["lá cây", "sâu", "chim"], ["ngô", "gà", "cáo"],
                ["cỏ", "châu chấu", "ếch", "rắn"], ["lá cây", "sâu", "gà", "cáo"], ["lá cây", "sâu", "chim", "mèo"],
                ["lúa", "chuột", "rắn", "đại bàng"], ["lúa", "châu chấu", "ếch", "rắn"],
                ["ngô", "chuột", "rắn", "đại bàng"], ["cỏ", "châu chấu", "gà", "cáo"], ["hoa", "bướm", "ếch", "rắn"]
              ] }
          ],
          gapPrompt: "Sinh vật nào còn thiếu trong chuỗi thức ăn?",
          gapLink: "là thức ăn của",
          gaps: [
            { list: ["cỏ", "?", "cáo"], answer: "thỏ", wrong: ["hổ", "lúa"] },
            { list: ["lúa", "?", "rắn"], answer: "chuột", wrong: ["đại bàng", "cỏ"] },
            { list: ["lá cây", "?", "gà"], answer: "sâu", wrong: ["cáo", "hổ"] },
            { list: ["?", "thỏ", "sói"], answer: "cỏ", wrong: ["hổ", "rắn"] },
            { list: ["?", "hươu", "hổ"], answer: "lá cây", wrong: ["thỏ", "ếch"] },
            { list: ["cỏ", "châu chấu", "?", "rắn"], answer: "ếch", wrong: ["hươu", "lúa"] },
            { list: ["cỏ", "ngựa vằn", "?"], answer: "sư tử", wrong: ["sâu", "ếch"] },
            { list: ["lúa", "chuột", "?"], answer: "cú mèo", wrong: ["hươu", "châu chấu"] },
            { list: ["cà rốt", "thỏ", "?"], answer: "đại bàng", wrong: ["bướm", "bò"] },
            { list: ["hoa", "?", "ếch"], answer: "bướm", wrong: ["sư tử", "cú mèo"] }
          ],
          picks: [
            { q: "Sinh vật nào thường đứng đầu chuỗi thức ăn?", yes: ["cỏ", "lúa", "ngô", "cây xanh"], no: ["thỏ", "hổ", "rắn", "ếch", "cáo", "chuột"],
              why: "Chuỗi thức ăn thường bắt đầu từ thực vật, vì thực vật tự tạo ra chất dinh dưỡng." },
            { q: "Con vật nào ăn thực vật?", yes: ["thỏ", "hươu", "bò", "ngựa vằn"], no: ["hổ", "sư tử", "rắn", "đại bàng", "ếch"],
              why: "Thỏ, hươu, bò, ngựa vằn ăn cỏ, lá cây." },
            { q: "Con vật nào ăn các con vật khác?", yes: ["hổ", "sư tử", "rắn", "cú mèo"], no: ["thỏ", "hươu", "bò", "ngựa vằn"],
              why: "Hổ, sư tử, rắn, cú mèo săn các con vật khác để ăn." },
            { q: "Sinh vật nào tự tạo ra chất dinh dưỡng nhờ ánh sáng mặt trời?", yes: ["lúa", "ngô", "cây xanh"], no: ["gà", "bò", "sói", "chim", "mèo"],
              why: "Lá của thực vật dùng ánh sáng, nước và khí các-bô-níc để tạo ra chất dinh dưỡng." }
          ],
          sorts: [
            { q: "Xếp vào nhóm thực vật hoặc động vật",
              groups: { "Thực vật": ["cỏ", "lúa", "ngô", "cà rốt", "hoa", "cây xanh"], "Động vật": ["thỏ", "sâu", "ếch", "châu chấu", "rắn", "chim"] },
              why: "Thực vật là cây cối. Động vật là các con vật, kể cả con nhỏ như sâu, châu chấu." },
            { q: "Con vật ăn thực vật hay ăn động vật?",
              groups: { "Ăn thực vật": ["thỏ", "hươu", "ngựa vằn", "bò", "sâu", "châu chấu"], "Ăn động vật": ["hổ", "sư tử", "rắn", "ếch", "cú mèo", "đại bàng"] },
              why: "Con vật ăn cỏ, lá cây là ăn thực vật. Con vật săn mồi là ăn động vật." }
          ],
          quiz: [
            { q: "Trong “cỏ → thỏ → cáo”, mũi tên có nghĩa là gì?", answer: "Là thức ăn của", wrong: ["Chạy nhanh hơn", "Sống cạnh"],
              why: "Mũi tên chỉ từ thức ăn đến con vật ăn nó: cỏ là thức ăn của thỏ, thỏ là thức ăn của cáo." },
            { q: "Trong “lúa → chuột → rắn”, rắn ăn gì?", answer: "Chuột", wrong: ["Lúa", "Không ăn gì"],
              why: "Mũi tên từ chuột đến rắn: chuột là thức ăn của rắn." },
            { q: "Chuỗi thức ăn thường bắt đầu từ sinh vật nào?", answer: "Thực vật", wrong: ["Động vật ăn thịt", "Con người"],
              why: "Thực vật tự tạo ra chất dinh dưỡng, rồi trở thành thức ăn cho động vật." },
            { q: "Chuỗi thức ăn nào viết đúng?", answer: "cỏ → hươu → hổ", wrong: ["hổ → hươu → cỏ", "hươu → cỏ → hổ"],
              why: "Cỏ là thức ăn của hươu, hươu là thức ăn của hổ. Mũi tên đi từ thức ăn đến con vật ăn nó." },
            { q: "Thực vật dùng gì để tự tạo ra chất dinh dưỡng?", answer: "Ánh sáng, nước, khí các-bô-níc", wrong: ["Thịt và cá", "Đất và đá"],
              why: "Lá cây nhận ánh sáng, dùng nước và khí các-bô-níc để tạo ra chất dinh dưỡng." },
            { q: "Trong “cỏ → thỏ → cáo”, nếu cỏ chết hết thì thỏ sẽ thế nào?", answer: "Thiếu thức ăn, ít dần đi", wrong: ["Sinh ra nhiều hơn", "Không bị ảnh hưởng"],
              why: "Thỏ ăn cỏ. Hết cỏ thì thỏ thiếu thức ăn nên ít dần, sau đó cáo cũng thiếu thức ăn." },
            { q: "Người ta bắt hết rắn trên đồng lúa. Điều gì dễ xảy ra?", answer: "Chuột nhiều lên, phá lúa", wrong: ["Chuột ít đi", "Lúa tốt hơn"],
              why: "Rắn ăn chuột. Không còn rắn thì chuột nhiều lên và ăn hại lúa." },
            { q: "Việc nào giúp bảo vệ các chuỗi thức ăn trong tự nhiên?", answer: "Trồng và bảo vệ rừng", wrong: ["Săn bắt thú rừng", "Đốt rừng làm rẫy"],
              why: "Rừng là nơi ở và cho thức ăn. Mất rừng hoặc mất một loài thì các loài khác cũng bị ảnh hưởng." },
            { q: "Vì sao nói động vật ăn thịt cũng cần thực vật?", answer: "Con mồi của chúng ăn thực vật", wrong: ["Chúng uống nước từ lá", "Chúng ăn cỏ mỗi ngày"],
              why: "Hổ ăn hươu, hươu ăn cỏ. Không có cỏ thì không có hươu, hổ cũng không có thức ăn." },
            { q: "Trong “lá cây → sâu → chim”, con vật nào ăn lá cây?", answer: "Sâu", wrong: ["Chim", "Cả sâu và chim"],
              why: "Mũi tên từ lá cây đến sâu: lá cây là thức ăn của sâu. Chim thì ăn sâu." }
          ]
        }
      }
    }
  };

  /* Thử thách cùng bố mẹ (màn Kết quả) */
  /** @type {any} */ (window).SCIENCE_CHALLENGES = {
    general: ["Bé kể cho bố mẹ nghe 1 điều thú vị vừa học được nhé!"],
    byTopic: {
      "lop-1/con-vat": ["Bé bắt chước tiếng kêu hoặc dáng đi của 3 con vật, đố bố mẹ đoán tên.",
        "Bé kể tên 3 con vật có cánh và 3 con vật có 4 chân cho bố mẹ nghe."],
      "lop-4/chuoi-thuc-an": ["Bé vẽ 1 chuỗi thức ăn có 4 sinh vật rồi giải thích các mũi tên cho bố mẹ.",
        "Nhìn mâm cơm tối nay, bé nói món nào từ thực vật, món nào từ động vật, và con vật đó ăn gì."]
    }
  };
})();
