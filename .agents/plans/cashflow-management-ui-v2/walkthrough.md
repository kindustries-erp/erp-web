# Walkthrough: UI V2 sao kê / sổ quỹ, đợt 1

KINDU-4173 (Story), task 4174..4190 và 4195.

## Đã có

- Trang `/cashflow-management-v2` (chỉ admin): tab Sao kê ngân hàng và Sổ quỹ, lọc tài khoản/sổ quỹ, tổng thu/chi, cột hóa đơn và lọc đã/chưa link.
- Drawer: xem giao dịch, sửa ghi chú, đối tác, chi nhánh, phân loại, mục đích; gắn (gợi ý hoặc chọn tay) và gỡ hóa đơn.
- API: `invoices`, `partnerMasterName`, cột lọc `linkStatus`, `invoiceNo`; đổi category ở module-config được chiếu sang V2.

## Phát sinh ngoài plan

- `partner_name` là tên đối ứng chép từ sao kê, không đổi khi sửa đối tác. Thêm `partnerMasterName` (KINDU-4195), không đổi dữ liệu. Lọc/sắp cột Đối tác vẫn theo tên trên sao kê.

## Kiểm tra (2026-12-11, DB `erp_demo`)

- erp-api: jest `cashflow-vouchers-management` 19 suite / 120 test; `type:check` pass.
- erp-web: 1178 file / 5506 test; `type:check`, eslint, prettier pass.
- E2E `bun run e2e:cashflow-management-v2`: 11/11. Cấn trừ (1970) và bút toán (2223 / 6846) không đổi.

## Còn lại

- Nhập tay, import, rollback, hạch toán, xuất Excel, tab Tổng quan, danh mục, cấn trừ: chưa làm ở V2.
- Chưa sửa 168 dòng lệch +1 ngày và 4 dòng gắn vượt tiền (dữ liệu cũ).
