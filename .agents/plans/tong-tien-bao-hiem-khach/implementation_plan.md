# Khối tổng phiếu bảo hiểm: tách Bảo hiểm trả và Khách hàng trả (erp-web)

- **Plane**: Story KINDU-6696, Task KINDU-6697 đến KINDU-6700. Tiền lệ: KINDU-4532, KINDU-4883 (Done), tạo mới có liên kết.
- **Structure**: `/erp-ui-structure` Phần B. **Track**: N/A (module V2). Chỉ sửa giao diện.
- **Demo**: `e2e/.artifacts/plan-tong-tien-bao-hiem-khach/index.html`. **Trang E2E**: `e2e/.artifacts/garage-case-payers/index.html`.

## Bố cục

- Bảo hiểm trả: Trước thuế (1), Tiền thuế (2), Tổng (1) + (2).
- Khách hàng trả: Miễn thường (1), Giảm trừ / Chế tài (2), Trước thuế = (1) + (2), Tiền thuế (3), Tổng (1) + (2) + (3).
- Số đã lưu không khớp phép cộng: thêm dòng Chênh lệch, có số thứ tự và nằm trong công thức.
- Không xuất hóa đơn: không có dòng thuế.
- **Anh chốt**: giữ ô nhập Khách hàng trả. Ô này là dòng Trước thuế; phần nhập vượt Miễn thường ghi vào Giảm trừ / Chế tài như trước.

Ngoài phạm vi: cách tính tiền, dữ liệu đã lưu, mẫu in, tab Tài chính.

## Task

- [x] 1.1.1 Tính tiền thuế và chênh lệch của từng bên, kèm test (KINDU-6697)
- [x] 2.1.1 Khung một bên trả có số thứ tự và công thức (KINDU-6698)
- [x] 2.1.2 Thay vào khối tổng, nhãn VI và EN, sửa test (KINDU-6699)
- [x] 3.1.1 E2E ra trang lưu đồ, cập nhật skill (KINDU-6700)

## Phát sinh khi làm

- Phiếu KGara lưu số sau thuế của từng bên: khung tách thuế theo thuế suất chung của phiếu, và số bảo hiểm gửi đi khi sửa đã gồm thuế.
- Gõ từng phím vào ô trước thuế của một bên không còn làm mất Miễn thường đã nhập.

## Kết quả (2026-12-29)

- Vitest 317/317 (garage-case-entry, garage-case-print, drawers cases-garage), type-check và eslint đạt.
- E2E `garage-case-payers` 13/13, không ghi DB. Chưa chạy lại `garage-cases-v2-entry` vì script này ghi DB.
- Chưa commit.
