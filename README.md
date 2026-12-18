# Phù Ấn Bí Cảnh — Thiên Cơ Phù

Game "Tìm 5 điểm khác biệt" cho trạm *Vạn Tiên Bí Cảnh: Ngũ Hành Độ Kiếp*.
Web tĩnh thuần HTML + CSS + Vanilla JS, không cần build, không cần thư viện.

## Cấu trúc

```
phu-an-bi-canh/
├── index.html
├── style.css
├── script.js          ← BTC chỉ sửa 5 mục [CẤU HÌNH] ở đầu file này
├── assets/
│   ├── image-original.svg   (ảnh placeholder — gốc)
│   └── image-diff.svg       (ảnh placeholder — 5 điểm khác biệt)
└── README.md
```

## Thay ảnh thật

1. Chép 2 ảnh vào `assets/` (ví dụ `image-original.jpg`, `image-diff.jpg`).
   **Hai ảnh phải cùng kích thước / cùng tỉ lệ.**
2. Trong `script.js` sửa `IMAGE_ORIGINAL` và `IMAGE_DIFF` cho đúng tên file.
3. Lấy tọa độ 5 điểm bằng `DEBUG_MODE` (bên dưới) rồi thay mảng `DIFFERENCES`.

## Lấy tọa độ bằng DEBUG_MODE

1. Trong `script.js` đổi `const DEBUG_MODE = true;` và mở trang (bỏ qua màn mở đầu).
2. Chạm/click vào **tâm** từng điểm khác biệt trên ảnh. Mỗi lần chạm sẽ:
   - in `console.log` dạng `{ xPercent: 78, yPercent: 16 }`,
   - hiện tooltip + chấm hồng tại điểm chạm,
   - gom vào bảng debug ở đáy màn hình (nút **Copy các dòng**).
3. Dán các dòng đã copy vào mảng `DIFFERENCES`, sửa `radiusPercent` và `char` cho từng điểm.
4. **Đổi lại `DEBUG_MODE = false` trước khi deploy.**

Ý nghĩa tham số:
- `xPercent`, `yPercent`: tâm điểm, theo % chiều rộng / chiều cao ảnh.
- `radiusPercent`: bán kính vùng chạm, theo % **chiều rộng** ảnh (gợi ý 5–7 cho ngón tay).
- `char`: ký tự mật mã. Mật mã = nối 5 `char` theo thứ tự mảng.

## Cấu hình khác (đầu `script.js`)

| Biến | Tác dụng |
|---|---|
| `FORM_URL` | Link Google Form xác nhận nhận thưởng |
| `COUNTDOWN_SECONDS` | `0` = đếm xuôi; `120` = đếm ngược 120 giây |
| `WRONG_LOCK_MS` | Khóa chạm sau khi chạm sai (mặc định 500ms) |
| `WRONG_PENALTY_SECONDS` | Phạt thêm giây cho mỗi lần chạm sai (mặc định 0) |


## Lưu ý

- Mật mã nằm trong `script.js` nên ai biết mở "Xem nguồn trang" đều đọc được. Với trò chơi trạm
  thì thường chấp nhận được; nếu cần chặt hơn, hãy kiểm tra mật mã phía Google Form / server.
- `navigator.vibrate` không hoạt động trên iOS Safari; âm thanh chỉ bật sau lần chạm đầu tiên
  (nút "Bắt đầu") theo chính sách của trình duyệt.
