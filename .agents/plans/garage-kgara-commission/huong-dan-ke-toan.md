# Hướng dẫn kế toán: hoa hồng KGara theo đơn

Nội dung hướng dẫn nằm **trong sơ đồ quy trình Garage Hub** trên ERP (một nguồn duy nhất), không viết lại ở đây.

- **Cách mở:** Garage Hub → nút sơ đồ quy trình → sơ đồ "Người dùng cuối" → "Tài liệu hướng dẫn" (xem trên màn hoặc xuất PDF).
- **Phiên bản:** chọn "Bản 01/12/2026" (bản hiện hành). Hai mục liên quan:
  - "Hoa hồng KGara theo đơn": ba khoản HH môi giới, HH giám định viên, HH chung; nội dung chi 6.1, 6.2, 6.3; công nợ phải trả; lãi và P&L.
  - "Dữ liệu cũ và danh sách kiểm hoa hồng": mốc 01/07/2026, tự tách, cách điền file Excel danh sách kiểm.
- Thẻ "Hoa hồng KGara theo đơn (6.1 / 6.2 / 6.3)" nằm ở hàng chi đặc thù của sơ đồ, nối tới "Thực chi".
- Muốn xem quy tắc trước khi có hoa hồng theo đơn: chọn "Bản 19/10/2026" ở ô "Phiên bản".

Nguồn chữ: `src/modules/garage/locales/workflowVersions.{vi,en}.ts`; dữ liệu: `src/v2/modules/garage-workflow/versions/`.

## Việc vận hành (không nằm trong tài liệu người dùng)

- Hai phiếu chi `PC-GARA-261103-335` (21.875.000) và `PC-GARA-261125-699` (2.375.800) được chuyển sang `6.1. HH môi giới` (D13). Trên production, kế toán xác nhận lại danh sách này trước khi chạy.
- File danh sách kiểm: `danh-sach-kiem-<tên DB>.xlsx`. Trình tự chạy dữ liệu: `../cases-garage-v2-tab-cases/production-backfill-runbook.md`.
