# Công nợ phải thu Garage xem theo Tháng (KINDU-6567)

## Mục tiêu

Trang Kế toán Garage, tab Công nợ phải thu: thêm lựa chọn "Tháng" ở "Xem theo". Mỗi dòng một tháng; bấm vào tháng ra các phiếu chưa thanh toán. Phải trả và Tổng quan không có Tháng.

## Quyết định

- Tháng lấy từ `debts_garage.due_base_date`, là ngày hoàn thành phiếu. Cùng mốc với bảng tháng ở trang cũ.
- `groupBy=month` chỉ nhận ở chiều phải thu; phải trả trả 400, tổng quan không nhận. Khóa nhóm `YYYY-MM`.
- Ngăn chi tiết của tháng mặc định `scope=outstanding`, đổi được sang Tất cả.
- Dòng tháng không có Tạo phiếu thu (nhiều xe, nhiều khách); tạo từ từng phiếu.
- Vào hoặc rời Tháng thì xóa bộ lọc của bảng Phải thu trên URL, vì cột hai bảng khác nhau.

## Công việc

| Mã | Việc |
| --- | --- |
| KINDU-6568, 6569 | API: gộp theo tháng, xuất Excel |
| KINDU-6570 | Lõi `core/debts`: kiểu, nhãn, cột bảng tháng |
| KINDU-6571, 6572, 6573 | Trang, ngăn chi tiết, xuất Excel |
| KINDU-6574 | E2E `bun run e2e:garage-debts-month` |
| KINDU-6575 | Cập nhật skill |

## Đối chiếu với trang cũ (2026-12-28, `erp_greenway_production_clone_01`)

Hai trang cùng mốc tháng nhưng khác nguồn số: trang cũ đọc `kgara_cases`, bảng mới đọc sổ nợ `debts_garage`.

- Số phiếu: trang cũ đếm cả phiếu được đánh dấu không tính nợ (`exclude_from_debt`). Bỏ các phiếu đó thì số phiếu bằng nhau ở cả sáu tháng.
- Số tiền: tháng 07 khớp hẳn. Từ tháng 08 đến 12 có 14 phiếu khác nhau về tổng, đã thu hoặc còn nợ.
