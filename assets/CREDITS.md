# Credits — nguồn tài nguyên (assets)

## Hình minh hoạ — `images/emoji/`
- **Microsoft Fluent Emoji** (kiểu *Color*, SVG)
- Nguồn: https://github.com/microsoft/fluentui-emoji
- Giấy phép: **MIT License** — Copyright (c) Microsoft Corporation.
- Tên file = mã Unicode của emoji, bỏ ký tự biến thể FE0F, nối bằng `-`.
  Ví dụ: 🐱 → `1f431.svg`, 🧑‍🚒 → `1f9d1-200d-1f692.svg`.
- Emoji không có file ảnh → game tự hiện emoji chữ của hệ điều hành.
- Bổ sung cho môn Toán (2026-12-13): ⚖️ ➕ ➖ 🏆 💯 📅 🔁 🔷 🖐️ 🤲 🧮 🪜
  (`2696, 2795, 2796, 1f3c6, 1f4af, 1f4c5, 1f501, 1f537, 1f590, 1f932, 1f9ee,
  1fa9c`; người dùng tay: thư mục `Default/Color/`). Cùng nguồn, cùng giấy phép MIT.
- Bổ sung cho Toán Lớp 2: 📊 💰 ⏰ 📆 〰️ ✖️ 🎱 🏷️ (`1f4ca, 1f4b0, 23f0, 1f4c6,
  3030, 2716, 1f3b1, 1f3f7`). Cùng nguồn, giấy phép MIT.
- Bổ sung cho Toán Lớp 3–5: 🔍 ⭕ 🍪 📒 🥄 ⏱️ 🛢️ 🪙 🎯 📍 🥧 (`1f50d, 2b55, 1f36a,
  1f4d2, 1f944, 23f1, 1f6e2, 1fa99, 1f3af, 1f4cd, 1f967`). Cùng nguồn, giấy phép MIT.
- Bổ sung cho Toán (2026-12-21, thêm câu chủ đề ít câu): 🐓 🍱 🌇 🌃 🧻 (`1f413,
  1f371, 1f307, 1f303, 1f9fb`). Cùng nguồn, giấy phép MIT.
- Bổ sung cho môn Tiếng Việt (2026-12-22): 🌶️ 🌽 🍄 🍆 🎀 🔋 🥑 🦴 🩴 🪭 (`1f336,
  1f33d, 1f344, 1f346, 1f380, 1f50b, 1f951, 1f9b4, 1fa74, 1faad`). Cùng nguồn, giấy phép MIT.
- Bổ sung cho môn Khám phá (2026-12-23): 🦅 🐛 🔪 🔌 🗑️ 🌵 🟢 🔴 🟡 (`1f985,
  1f41b, 1f52a, 1f50c, 1f5d1, 1f335, 1f7e2, 1f534, 1f7e1`). Cùng nguồn, giấy phép MIT.
- Khám phá Lớp 2 (2026-12-23), cùng nguồn, MIT: `1f30b, 1f324, 1f32a, 1f334, 1f341,
  1f377, 1f3f9, 1f6ac, 1f6bd, 1f6df, 1f99f, 1f9f4, 1fa93, 1fab3, 1fab7, 1fac1`.
  Lớp 3: `1f3fa, 1f620, 1f956, 1fab5`. Lớp 4: `1f9f1`. Cờ Việt Nam `1f1fb-1f1f3.svg`: tự vẽ (Fluent không có hình cờ).

## Thư viện 3D — `lib/`
- **three.js** bản **r159** (`lib/three.min.js`), dùng để vẽ bạn đồng hành
  "Bé Ong" 3D (`js/buddy3d.js`; hình ong do code của game ghép, không dùng
  file mô hình của ai).
- Nguồn: https://github.com/mrdoob/three.js/blob/r159/build/three.min.js
  (tải 2026-12-23; SHA-256 `7b1c5d75b28d9de15042e2b374f83566d8c7146697af8fdeb4558b0fb528a585`).
- Giấy phép: **MIT License** — Copyright © 2010-2023 three.js authors, xem
  `lib/three-LICENSE.txt`.
- r159 là bản cuối còn file `three.min.js` kiểu cũ (không phải ES module) →
  chạy được khi mở `index.html` trực tiếp bằng `file://`. Bản r160+ chỉ có
  ES module, Chrome chặn khi mở từ ổ đĩa.

## Hình vẽ riêng — `images/clipart/`
Dùng cho từ không có emoji rõ nghĩa (khai báo `image:` trong `js/data.js`).
- Nguồn: **Openclipart** — https://openclipart.org
- Giấy phép: **CC0 1.0 / Public Domain** (dùng tự do, không bắt buộc ghi nguồn).

| File | Openclipart ID | Ghi chú |
|------|----------------|---------|
| `nurse.svg` | 244864 | Nurse Avatar 2 |
| `kitchen.svg` | 253185 | Kitchen counter and sink |
| `lake.png` | 268815 | Low Poly Lake McDonald — SVG gốc 4 MB, đã chuyển sang PNG 512px |
| `driver.svg` | 315842 | Man in car |
| `zebu.svg` | 25448 | Brahman |
| `wash-the-clothes.svg` | 312076 | Laundry |
| `wash-the-dishes.svg` | 302178 | Washing Dishes |
| `dentist.svg` | 296536 | Open Wide |
| `river.svg` | 297850 | River |
| `jelly.svg` | 71707 | Jelly Line Art |
| `crow.svg` | 319553 | Black crow bird |

## Hình An toàn giao thông — `images/atgt/`
- 62 hình SVG **tự vẽ bằng code** cho dự án này: 16 hình cảnh/đồ vật (đèn tín hiệu từng màu,
  đèn người đi bộ, mũ bảo hiểm, quai mũ, dây an toàn, áo phao, vỉa hè, lòng đường, vạch qua
  đường, đường ray, dải phân cách, cầu vượt đi bộ, ngã tư), 35 biển báo (`bien-*.svg`, vẽ lại
  theo hình dạng biển báo đường bộ Việt Nam), rào chắn, đèn báo tàu, 6 hình vạch kẻ đường và
  làn đường, 2 hình tay báo rẽ khi đi xe đạp, sơ đồ điểm mù. Không lấy từ nguồn ngoài.
- Thêm ảnh Fluent Emoji cho môn này: `1f440` (👀), `1f6a7` (🚧), `1f689` (🚉), `1f17f` (🅿️),
  `1f9ba` (🦺), `1f4de` (📞), `1f527` (🔧).

## Font — `fonts/`
- **Baloo 2** (variable font, độ đậm 400–800, có hỗ trợ tiếng Việt)
- Nguồn: https://github.com/google/fonts/tree/main/ofl/baloo2
  (dự án gốc: https://github.com/EkType/Baloo2)
- Giấy phép: **SIL Open Font License 1.1** — xem `fonts/OFL.txt`.

## Âm thanh — `audio/`
- `audio/en/words/<từ>.mp3`: giọng đọc từ vựng Tiếng Anh, tạo bằng **Vbee AIVoice**
  (vbee.vn), giọng **Olivia-Premium** (`en-US-Wavenet-F-Premium`), tốc độ 1x.
  Tên file = từ viết thường, khoảng trắng → `-` (vd `ice-cream.mp3`).
- `audio/en/sentences/<câu>.mp3`: câu điền từ Lớp 3–5 (chỗ trống đọc thành
  ngắt nghỉ), cùng giọng. Tên file = câu viết thường, `___` → `blank`
  (vd `touch-your-blank.mp3`), dài quá 60 ký tự thì cắt bớt.
- `audio/vi/tieng-viet/<từ bỏ dấu>-<4 số hex>.mp3`: môn Tiếng Việt (tên chữ
  cái, câu "Hình nào có chữ …?", từ Mẫu giáo + Lớp 1; cụm từ, câu Lớp 2 và Lớp 3), cùng Vbee, giọng
  **HN - Ngọc Huyền** (`hn_female_ngochuyen_full_48k-fhg`), tốc độ 1x (2026-12-22).
- `audio/vi/giao-thong/`: câu hỏi môn An toàn giao thông (Mẫu giáo → Lớp 5), cùng Vbee, giọng
  Ngọc Huyền, tốc độ 1x (2026-12-23).
- Dùng theo điều khoản tài khoản Vbee của người dùng.
