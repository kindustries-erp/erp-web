# Walkthrough: Dòng tiền V2 đợt 2, phần Web (Nhập tay, Import, Xuất Excel)

Story KINDU-4283, Task 2.1.1 đến 4.2.2. Ngày 2026-12-12. Trang `/cashflow-management-v2`.

## Đã làm
- Xuất Excel: `bank-statements` có `createBankStatementExportApi(basePath)`, `cashflowManagementExportApi`, `variant` `legacy | cashflow` cho `BankStatementExportDrawer`, `buildExportPayloadV2` (`date_from`/`date_to` ngày trần), `BankStatementExportDrawer.source.ts`, `.validate.ts` (tách để hook dưới 180 dòng). V1 giữ nguyên mặc định.
- `cashflow-vouchers-management`: `CashflowExportDrawer` (bọc drawer có sẵn, `getTableQuery` từ ref do `onQueryChange` của tabs lưu), `CashflowManualDrawer` (form + nhãn quản lý, helper validate), `CashflowImportDrawer` + `CashflowImportResult` (hoàn tác lô qua `V2ConfirmModal`), `CashflowManagementActions` (nút đầu trang theo tab và quyền), `cashflowImportApi`, mutation `createManual`/`importStatement`/`rollbackBatch`, locale vi/en (`manual`, `import`, `export`), story cho form nhập tay và kết quả import.
- Trang: tab đang xem lấy từ `?tab=`; Import và Tạo giao dịch cần `CREATE` đúng nguồn; Xuất Excel cần quyền đọc của tab.

## Lệch so với plan
- Plan 3.2.1: template mẫu chỉ cho Sổ quỹ, cột (STT, Ngày giao dịch, Thu, Chi, Số dư, Số CT, Diễn giải, Tên đối ứng) khớp `parseCashXlsx`. Template V1 parse ra 0 dòng (đã chạy thử), và sao kê ngân hàng phải là file gốc BIDV/TCB.
- Import không gửi `sourceType` (API trả 400). Chi nhánh gửi là chi nhánh của tài khoản/sổ quỹ; chưa có fallback "chi nhánh đang chọn" như V1.
- Plan 4.1.2: tạo file E2E mới `e2e/cashflow-management-write-v2.e2e.mjs` (script `e2e:cashflow-management-write-v2`) thay vì sửa file cũ, để file cũ (310 dòng) không phình thêm. Thanh tab trên mobile không có `role=tab`, nên mục mobile kiểm ở tab mặc định.
- Story chỉ cho phần trình bày của form nhập tay và kết quả import (drawer cần provider truy vấn).

## Kiểm chứng (lần chạy 2026-12-12)
- `bun run type:check` sạch; `eslint --max-warnings=0` và `prettier --check` sạch trên `bank-statements` và `cashflow-vouchers-management`.
- `vitest run src/v2/modules/bank-statements src/v2/modules/cashflow-vouchers-management`: 48 file / 199 test PASS (lần chạy sau cùng thay template: 18 file / 62 test của module cashflow).
- E2E `e2e:cashflow-management-write-v2` trên `erp_demo` (API 10009, web 5179, `ai-test-admin`): 13/13 PASS. Mirror V1 đúng (8 dòng V2 có 8 dòng V1 cùng id). Dòng thử đã xóa mềm bằng SQL ở cả hai bảng (0 dòng còn lại).
- Quét: module `cashflow-vouchers-management` không có tham chiếu `bank-transactions-core`.

## Còn lại
- Final Gate (commit, pull --rebase, push, CI xanh) chờ anh đồng ý.
- Ngoài phạm vi đợt này: hạch toán, tab Tổng quan, danh mục, cấn trừ, mở quyền ngoài admin, đổi URL chính, sửa 168 dòng +1 ngày và 4 dòng gắn vượt.
