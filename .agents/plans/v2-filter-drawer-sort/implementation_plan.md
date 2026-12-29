# Nút sắp xếp trên từng dòng của ngăn Bộ lọc (erp-web)

Structure: /erp-ui-structure Phần B + /standardize-drawer · Track: N/A · Demo: e2e/.artifacts/plan-v2-filter-drawer-sort/index.html · Plane: KINDU-6672 (6673–6677)
Tiền lệ: KINDU-6661 (tiếp nối), KINDU-6663 (đã ẩn sắp xếp trên máy tính), KINDU-4166.

Mỗi dòng cột có nút mũi tên: tăng, giảm, bỏ. Một cột một lúc, chờ Áp dụng, lưu kèm bộ lọc. ✕ và Xóa tất cả không gỡ sắp xếp. Điện thoại, tiêu đề cột, hộp thoại sửa bộ lọc giữ nguyên.

- [x] 1.1.1 Nút sắp xếp ba trạng thái + test, story
- [x] 1.1.2 Chỗ đặt nút trên V2FilterRow + test
- [x] 2.1.1 Nối vào ngăn lọc máy tính + test
- [x] 3.1.1 E2E và trang hướng dẫn; kiểm lọc trạng thái bằng trạng thái có phiếu
- [x] 3.1.2 Cập nhật v2-table.md và skill E2E

AC: 1 xoay đúng, một cột sáng · 2 bảng đổi sau Áp dụng, mở lại vẫn sáng · 3 bấm nút không mở dòng, không đè ✕ · 4 bộ lọc đã lưu nhớ chiều · 5 điện thoại và tiêu đề cột không đổi
