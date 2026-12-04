---
name: cashflow-vouchers-garage
description: Module tri thức Thu chi Garage V2 trong erp-web gồm lõi src/v2/core/cashflow-vouchers (kiểu phiếu, rule trạng thái và lệnh theo trạng thái, badge, KPI 5 thẻ, cột bảng, danh sách trừ công nợ, thông tin phiếu, modal cảnh báo trùng) và module src/v2/modules/cashflow-vouchers-garage (route /garage-cashflow-v2 chỉ admin, API /api/v2/cashflow-vouchers-garage, 3 tab Tổng quan / Phiếu thu chi / Dự thu chi, drawer xem-tạo-sửa có chọn phiếu DV, hủy có xác nhận, in phiếu, xuất Excel nền). Đọc trước khi sửa thu chi garage V2.
---

# Thu chi Garage V2 - Frontend (`erp-web`)

## 1. Phạm vi
- Route `/garage-cashflow-v2`, PageKey `garage-cashflow-v2`, nhãn "Thu chi garage (v2)". `App.tsx` bọc `adminOnly(..., GARAGE_V2_TEST_EMAILS)`: chỉ `admin@liouni.com`, và `ai-test-admin` khi chạy dev. Nav: `v2ShellNavigation.config.ts` (`adminOnly`, quyền `GARAGE_CASHFLOW`), `useV2AdaptedNavSections.ts` (`canReadGarageCashflow && isAdminEmail`), nhãn tab ở `useV2AdaptedTabs.ts`, breadcrumb ở `core/config/appStore/constants.ts`.
- Quyền `GARAGE_CASHFLOW`: trang bọc `V2PermissionGate` (READ); tạo = CREATE, sửa/duyệt/xác nhận đã thu chi = UPDATE, hủy = DELETE.
- Backend: skill `cashflow-vouchers-garage` (đọc, xuất, phân bổ) và `debts-flow-garage` (ghi) của erp-api. Phiếu tạo ở V2 được ghi sang V1 (mirror); V1 `/garage-cashflow` giữ nguyên.

## 2. Cấu trúc

```text
src/v2/core/cashflow-vouchers/             # lõi họ thu chi, không chứa tên module
├── cashflow-vouchers.locale.ts            # v2.cashflowVouchers.*
├── domain/types, domain/rules             # CashflowVoucherRecord, trạng thái, cashflowVoucherCommands(status)
├── test/cashflowVouchers.fixtures.ts      # dữ liệu giả cho story/test
└── components/
    ├── molecules/                         # CashflowStatusBadge, CashflowAllocationList, CashflowVoucherInfo,
    │                                      # CashflowDuplicateModal (+ hasCashflowDuplicates)
    └── organisms/                         # CashflowKpiGrid (5 thẻ), cashflow-table (buildCashflowColumns)

src/v2/core/cases-garage/components/garage-case-vouchers/
└── GarageCaseVoucherForm                  # form phiếu dùng chung với drawer phiếu DV: lockType, showLicensePlate,
                                           # caseSlot; garageCaseVoucherEdit.helper (record → nháp, nháp → PATCH)

src/v2/modules/cashflow-vouchers-garage/   # module mỏng
├── garageCashflow.locale.ts               # v2.garageCashflow.*
├── api/                                   # garageCashflowApi, CaseLookupApi (tìm phiếu DV), ExportApi, keys, queries, mutations
├── components/garage-cashflow-print/      # adapter sang mẫu in V1 garage-cashflow-print-template (không QR)
├── drawers/garage-cashflow-drawer/        # VIEW (tab Chi tiết / Trừ công nợ), CREATE, EDIT; kiểm trùng trước khi lưu
├── drawers/garage-cashflow-case-picker/   # V2Combobox tìm phiếu DV (trễ 300 ms)
├── drawers/garage-cashflow-export-drawer/ # xuất Excel nền (theo kỳ hoặc bộ lọc bảng)
├── pages/garage-cashflow-list/            # V2ModulePage PILL 3 tab, row actions, hủy qua V2ConfirmModal
└── test/garageCashflow.story.tsx          # fixture + withSeededQueries cho story
```

## 3. Quy tắc UI
- Tab mặc định là "Phiếu thu chi". "Tổng quan" có chọn kỳ (mặc định tháng hiện tại) và `CashflowKpiGrid`; nút Xuất Excel ẩn ở tab này. "Dự thu chi" lọc `status=EXPECTED`, có cột quá hạn.
- Dòng tổng của bảng: `receiptAmount`, `paymentAmount` từ `summaries` của API.
- Lưu phiếu: kiểm nháp → gọi `duplicate-check` → có trùng thì mở `CashflowDuplicateModal` (người dùng vẫn lưu được) → POST/PATCH. Chọn phiếu DV điền sẵn biển số và đối tượng. Sửa phiếu không đổi được loại; nội dung cũ ngoài danh mục vẫn giữ được.
- Hành động dòng theo `cashflowVoucherCommands(status)`: Tra cứu (xem, in), Thao tác (sửa, duyệt, xác nhận đã thu chi, hủy). Hủy mở xác nhận nói rõ phần trừ nợ sẽ được đảo; lỗi thì hộp vẫn mở.
- Ghi phiếu làm mới cả khóa công nợ (`["v2","debts-garage"]`) và phiếu DV (`["cases-garage"]`) theo gốc khóa, không import chéo module.

## 4. Kiểm thử
- Vitest: `bunx vitest run src/v2/modules/cashflow-vouchers-garage src/v2/core/cashflow-vouchers src/v2/core/cases-garage/components/garage-case-vouchers`.
- Nav: `src/core/components/layout/adapters/__tests__/useV2AdaptedNavSections.test.ts`.
- E2E: `bun run e2e:garage-cashflow-v2` (13 kiểm tra, desktop + 390×844), chi tiết ở skill `erp-e2e-playwright`. Smoke API: `test/smoke/garage-cashflow-v2.smoke.mjs` của erp-api.

## 5. Việc để sau
- QR chuyển khoản trên phiếu, gắn giao dịch ngân hàng; biểu đồ Tổng quan; phân bổ thủ công phiếu không gắn phiếu DV.
- Khi V2 thay V1: đổi URL chính sang `/garage-cashflow`, giữ slug cũ làm `LEGACY_SLUGS`, bỏ `adminOnly`, bỏ cầu ghi ngược V2 → V1.
