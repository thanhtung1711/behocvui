# 🧩 Bé Học Vui

Game giáo dục chạy thẳng trên trình duyệt cho trẻ **mẫu giáo → lớp 5**, 5 môn:
- **Tiếng Anh** — xếp hình/ghép chữ, học từ vựng (Mẫu giáo → Lớp 5).
- **Toán** — dạy bằng tiếng Việt, theo sách Toán *Kết nối tri thức* (Mẫu giáo → Lớp 5).
- **Tiếng Việt** — chữ cái, âm – vần, chính tả, luyện từ và câu, theo sách Tiếng Việt *Kết nối tri thức* (Mẫu giáo → Lớp 5).
- **Khám phá** — tự nhiên và khoa học, theo sách *Tự nhiên và Xã hội*, *Khoa học* Kết nối tri thức, đủ Mẫu giáo → Lớp 5.
- **An toàn giao thông** — xe cộ, đèn tín hiệu, đi bộ, mũ bảo hiểm… (đủ Mẫu giáo → Lớp 5).

## Chạy thử

**Cách 1 — mở trực tiếp:** nháy đúp `index.html`.

**Cách 2 — chạy server tĩnh** (khuyên dùng, để phát âm hoạt động ổn định):
```bash
cd /Volumes/Data/KTT/AIProject/BeHocVui
python3 -m http.server 8080
```
Rồi mở http://localhost:8080 trong trình duyệt.

## Chơi thế nào

1. Chọn **bé** (mỗi bé lưu sao riêng).
2. Chọn **môn**: Tiếng Anh, Toán, Tiếng Việt, Khám phá hoặc An toàn giao thông.
3. Chọn **cấp lớp**, rồi chọn **chủ đề** (Toán: theo từng bài trong sách).
4. Chọn **bộ đề** (10 câu) và chế độ **🎯 Luyện tập** (sai được làm lại) hoặc **📝 Kiểm tra** (làm hết rồi nộp bài):
   - **Tiếng Anh:** nhìn hình chọn từ, nghe chọn hình, xếp chữ, ghép tranh…
   - **Toán:** đếm, so sánh, cộng trừ, hình, vị trí, đo độ dài, xem giờ, phân số, số thập phân, chu vi – diện tích…
   - **Tiếng Việt:** nhận mặt chữ cái (Mẫu giáo), âm – vần – dấu thanh (Lớp 1), chính tả – từ loại – kiểu câu – dấu câu (Lớp 2), so sánh – đồng nghĩa – trái nghĩa – câu kể/hỏi/cảm/khiến (Lớp 3), danh từ – động từ – tính từ, nhân hoá, chủ ngữ – vị ngữ (Lớp 4), đại từ, kết từ, câu ghép, liên kết câu (Lớp 5)…
   - **Khám phá:** nhìn hình chọn đáp án, xếp hình vào nhóm, xếp chuỗi theo thứ tự…
5. Xong bộ đề → xem điểm, lời giải thích câu sai, nhận sao ⭐ và nhãn dán (lưu lại trong máy).

Bấm 🔊 để nghe lại từ / câu hỏi bất cứ lúc nào.

## Thêm nội dung mới

Chỉ cần sửa **`js/data.js`** (Tiếng Anh), **`js/math-data.js`** (Toán),
**`js/vi-data.js`** (Tiếng Việt) hoặc **`js/science-data.js`** (Khám phá) —
xem hướng dẫn trong comment đầu mỗi file. Không cần đụng tới code game.

## Cấu trúc

Xem `CLAUDE.md` để biết kiến trúc đầy đủ và quy ước dự án.
