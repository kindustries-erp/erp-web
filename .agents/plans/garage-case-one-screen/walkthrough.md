# Walkthrough: phiếu dịch vụ garage trên một màn hình (KINDU-6144)

## Đã làm
- Hàng đầu, bảng gọn, cột Thông tin báo giá, phần mở rộng Xuất hóa đơn; drawer "Thông tin khác"; modal "Nội bộ".
- In Lợi nhuận dự kiến khi thiếu giá vốn: nhập ở modal, lưu xong mới in (từ phiếu và từ bảng).
- Hoa hồng GĐV, Giám định viên cho mọi xe (web và `erp-api` `case-native-quote.helper`).
- Hết giật khi gõ tên dài.
- Lỗi chỉ thấy khi chạy trình duyệt, đã sửa: cột Thành tiền và Tổng vốn bị cắt, bảng còn một dòng khi mở xuất hóa đơn, tên dài bị che 5px, lưu lỗi mất giá vốn vừa gõ.
- Ô Khách hàng ở form tạo gợi ý khách đã từng sửa chữa, phiếu mới nhất trước (`GET /cases-garage/customer-suggest`).
- Thông tin xuất hóa đơn luôn thu gọn (tick và xe bảo hiểm cũng vậy), chỉ tự mở khi có ô sai trong phần này.
- Thông tin chung và Thuộc tính mặc định cùng một hàng trong drawer "Thông tin khác".

## Kiểm tra (2026-12-24, DB erp_greenway_staging, API 3000, web 5173)
- Vitest: core 660/660, module 406/406. Jest `case-native-quote.helper` 20/20. `tsc`, eslint và prettier trên các file đã sửa: sạch.
- E2E đủ bước: line-cost 25/25, clone 18/18, print 15/15, plate-suggest 9/9, customer-name-suggest 9/9, advisor 7/7, print-logo 4/4, v2-status, oj-tab.
- E2E chỉ hỏng ở bước chạm cột DB thiếu: one-screen 30/32, v2-entry 30/31, workshop-reception 23/25, outsource (1 bước).
- E2E dừng giữa chừng vì cột DB thiếu, phần sau CHƯA kiểm: completion-note, einvoice (tick thuế E1–E8), v2-writes (phiếu thu, mobile).

## Còn lại
- one-screen (B4b, B6) và einvoice (B1) đã sửa theo phần thu gọn nhưng CHƯA chạy lại, tránh sinh thêm phiếu thử không xóa được; hành vi đã xem trên trình duyệt ở form tạo (không lưu) và phiếu GR-PDV2612-0103. Ảnh và chữ bước 04, 05 trong hướng dẫn còn là bản cũ đến lần chạy tới.
- Staging chưa chạy migration `20261223171000-add-procurement-order-to-cashflow-voucher-garage` (KINDU-6071): xóa phiếu, chuyển Hoàn thành và tải phiếu thu chi trả 500.
- 23 phiếu thử GR-PDV2612-0139 đến 0161 chưa xóa được vì lỗi trên.
- Chưa commit, chưa push.
- `/sync-agents` chưa chạy: máy này không có `sync-agents.sh` ở workspace root, nên bản `.claude`/`.trae` của skill E2E chưa cập nhật.
