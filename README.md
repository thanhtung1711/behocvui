# 🧩 Bé Học Vui

Game giáo dục chạy thẳng trên trình duyệt cho trẻ **mẫu giáo → lớp 5**, 2 môn:
- **Tiếng Anh** — xếp hình/ghép chữ, học từ vựng (Mẫu giáo → Lớp 5).
- **Toán** — tiếng Việt, theo sách Toán *Kết nối tri thức* (hiện có Mẫu giáo, Lớp 1).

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
2. Chọn **môn**: Tiếng Anh, Toán hoặc Tiếng Việt.
3. Chọn **cấp lớp**, rồi chọn **chủ đề** (Toán: theo từng bài trong sách).
4. Chơi 10 câu:
   - **Tiếng Anh:** nhìn hình chọn từ, nghe chọn hình, xếp chữ, ghép tranh…
   - **Toán:** đếm, so sánh, cộng trừ, hình, vị trí, đo độ dài, xem giờ…
   - **Tiếng Việt:** nhận mặt chữ cái (Mẫu giáo), âm – vần – dấu thanh (Lớp 1), chính tả – từ loại – kiểu câu – dấu câu (Lớp 2), so sánh – đồng nghĩa – trái nghĩa – câu kể/hỏi/cảm/khiến (Lớp 3)…
5. Hoàn thành lượt → nhận sao ⭐ (lưu lại trong máy).

Bấm 🔊 để nghe lại từ / câu hỏi bất cứ lúc nào.

## Thêm nội dung mới

Chỉ cần sửa **`js/data.js`** (Tiếng Anh), **`js/math-data.js`** (Toán) hoặc
**`js/vi-data.js`** (Tiếng Việt) —
xem hướng dẫn trong comment đầu mỗi file. Không cần đụng tới code game.

## Cấu trúc

Xem `CLAUDE.md` để biết kiến trúc đầy đủ và quy ước dự án.
