# Gộp tab Phiếu thu chi + Dự thu chi thành một bảng (`/garage-cashflow-v2`)

Track: T1 (module đã ở V2, chỉnh trong V2) | Branch: `erp-master` (erp-api, erp-web) | Structure: /erp-ui-structure + /standardize-table; API: N/A (thêm cột vào query service 171 dòng, không vượt ngưỡng)
Plane module: `garage-cashflow-v2` (project KINDU). Tiền lệ Plane: không có việc gộp tab nào; các item cũ (KINDU-1241..1243, 2989) là dựng module, không dùng lại.

## Context
Trang thu chi garage V2 có 3 tab: Tổng quan, Phiếu thu chi (mọi phiếu), Dự thu chi (`status=EXPECTED` + cột Quá hạn). Hai tab sau trùng dữ liệu. Anh muốn còn **một bảng**: cột Thu và Chi gộp thành **một cột Số tiền** (thu dương, chi âm, khác màu), dùng **cột Loại** để phân biệt.

Quyết định đã chốt:
- Cột Loại có 4 giá trị: Thu / Chi / Dự thu / Dự chi (suy từ `voucherType` + `status=EXPECTED`), lọc được theo 4 giá trị.
- Cột Số tiền có dấu; dòng tổng = **tổng ròng thu − chi, bỏ phiếu hủy**, tính ở API; sort theo số có dấu.
- Cột Quá hạn giữ lại, **ẩn mặc định**.

## Thiết kế

```mermaid
graph LR
  UI["Bảng duy nhất (tab vouchers)"] -- "column_filters.cashflowKind, sort signedAmount, summary_keys=signedAmount" --> API["GET /api/v2/cashflow-vouchers-garage"]
  API -- "CASE SQL cố định" --> DB[(cashflow_voucher_garage)]
```

Contract API (bổ sung, không bỏ khóa cũ nên không breaking):
| Khóa | Loại | SQL (alias `v`, cố định, không nhận input) |
|---|---|---|
| `cashflowKind` | text (lọc/sort) | `(CASE WHEN v.status='EXPECTED' THEN 'EXPECTED_' \|\| v.voucher_type ELSE v.voucher_type END)` → `RECEIPT`, `PAYMENT`, `EXPECTED_RECEIPT`, `EXPECTED_PAYMENT` |
| `signedAmount` | number (lọc/sort) | `(CASE WHEN v.voucher_type='PAYMENT' THEN -v.amount ELSE v.amount END)` |
| summary `signedAmount` | tổng | như trên nhưng `0` khi `v.status='CANCELLED'` |
| `column_filters.overdueBucket` | lọc | hiện header filter Quá hạn gửi qua `column_filters` nhưng `COLUMNS` không có khóa này → kiểm tra lúc làm; nếu bị bỏ qua thì đọc trong `createBaseQuery` và gọi `applyGarageOverdueFilter` (nhận mảng) |

UI:
- Cột `cashflowKind` thay cột `voucherType`: nhãn `Thu/Chi/Dự thu/Dự chi`, màu chữ xanh (thu) / đỏ (chi), dự thu/chi in nghiêng nhạt hơn.
- Cột `signedAmount` thay `receiptAmount` + `paymentAmount`: `+1.500.000` xanh, `−1.500.000` đỏ; phiếu hủy màu muted. Summary title: "Thu − Chi (không tính phiếu hủy)".
- Cột `overdueBucket` luôn có trong bảng, ẩn mặc định. V2 table chưa có cơ chế ẩn mặc định → thêm `defaultHidden?: boolean` vào `V2Column` và preferences hook đọc `visibility[key] ?? !defaultHidden` (thay đổi shared nhỏ, không đổi hành vi cột khác).
- Bỏ tab `forecast`, `forecastColumns`, `GARAGE_CASHFLOW_FORECAST_TABLE_ID`, locale `tabs.forecast`. URL cũ `?tab=forecast` rơi về tab `vouchers`.
- Giữ `GARAGE_CASHFLOW_TABLE_ID` (preset cột cũ còn khóa `receiptAmount/paymentAmount` sẽ bị bỏ qua, cột mới hiện mặc định).

Out-of-scope: file Excel xuất ra vẫn giữ 2 cột Thu/Chi (chỉ đảm bảo bộ lọc mới áp đúng khi xuất "theo filter hiện tại"); KPI tab Tổng quan; lệch quy tắc quá hạn giữa web (chỉ EXPECTED) và API (thêm PAYMENT PENDING/APPROVED) ghi chú lại, không sửa lần này.

Rollback: không đổi schema/dữ liệu; revert commit từng repo là đủ.
Bảo mật: SQL các cột mới là hằng; giá trị lọc vẫn qua parser `table-query` có tham số hóa. RBAC `GARAGE_CASHFLOW` giữ nguyên.

## Acceptance Criteria
- AC-1: Trang chỉ còn 2 tab Tổng quan + Phiếu thu chi; bảng hiện cả phiếu dự thu/dự chi.
- AC-2: Cột Loại hiện 4 giá trị, lọc theo từng giá trị trả đúng phiếu (server-side).
- AC-3: Một cột Số tiền, thu dương xanh, chi âm đỏ; sort theo số có dấu.
- AC-4: Dòng tổng = thu − chi, bỏ phiếu hủy, số từ API.
- AC-5: Cột Quá hạn ẩn mặc định, bật lên thì hiện số ngày và lọc nhóm quá hạn được.
- AC-6: Xuất Excel từ bảng vẫn chạy, áp đúng bộ lọc mới.

## Tasks

Phase 1 DB: không có (N/A).

### Phase 2 — API (`erp/erp-api`)
- [ ] **2.1.1 Thêm cột `cashflowKind`, `signedAmount` và summary `signedAmount`** — P0
  - Files: [MODIFY] `src/v2/modules/cashflow-vouchers-garage/services/cashflow-voucher-garage-query.service.ts`, [MODIFY] `...query.service.spec.ts`
  - DoD: spec kiểm SQL summary có dấu bỏ phiếu hủy, lọc `cashflowKind=EXPECTED_PAYMENT`, sort `-signedAmount`. (AC-2,3,4)
  - Verify: `bunx jest src/v2/modules/cashflow-vouchers-garage/services/cashflow-voucher-garage-query.service.spec.ts`
- [ ] **2.1.2 Lọc Quá hạn qua `column_filters.overdueBucket`** — P1
  - Files: cùng 2 file trên (chỉ sửa nếu xác nhận hiện bị bỏ qua)
  - DoD: spec có case `column_filters={"overdueBucket":["D1_30"]}` sinh điều kiện quá hạn. (AC-5)
  - Verify: như 2.1.1
- [ ] **2.2.1 Xác nhận export nhận khóa lọc mới** — P1
  - Files: [MODIFY nếu cần] `services/cashflow-voucher-garage-export.service.ts` (+ spec)
  - DoD: export với `column_filters.cashflowKind` chỉ ra phiếu đúng loại. (AC-6)
  - Verify: `bunx jest src/v2/modules/cashflow-vouchers-garage/services/cashflow-voucher-garage-export`

### Phase 3 — Web (`erp/erp-web`)
- [ ] **3.1.1 `defaultHidden` cho cột V2 table** — P1
  - Files: [MODIFY] `src/v2/shared/components/organisms/v2-standard-table/V2StandardTable.type.ts`, `hooks/V2StandardTable.preferences.hook.ts` (+ test hook)
  - DoD: cột `defaultHidden` ẩn khi chưa có preference, người dùng bật lên thì lưu được. (AC-5)
  - Verify: `bunx vitest run src/v2/shared/components/organisms/v2-standard-table/hooks`
- [ ] **3.2.1 Rule + locale loại phiếu 4 giá trị** — P0
  - Files: [MODIFY] `src/v2/core/cashflow-vouchers/domain/rules/cashflowStatus.rule.ts` (`cashflowKind(row)`), `locales/cashflowVouchers.vi.ts|en.ts` (`kind.*`, `fields.amount`, `fields.netTotal`)
  - DoD: unit test rule 4 nhánh. (AC-2)
  - Verify: `bunx vitest run src/v2/core/cashflow-vouchers/domain`
- [ ] **3.2.2 Cột Số tiền có dấu** — P0
  - Files: [MODIFY] `src/v2/core/cashflow-vouchers/components/organisms/cashflow-table/cashflowTable.amounts.tsx`
  - DoD: một cột `signedAmount`, dấu + màu theo loại, muted khi hủy, summary amount. (AC-3,4)
- [ ] **3.2.3 Cột Loại + Quá hạn luôn có (ẩn mặc định)** — P0
  - Files: [MODIFY] `cashflowTable.columns.tsx`, `cashflowTable.columns.test.tsx`
  - DoD: bỏ option `withOverdue`; test khóa cột (`cashflowKind`, `signedAmount`, `overdueBucket` defaultHidden), render dấu/màu. (AC-2,3,5)
  - Verify: `bunx vitest run src/v2/core/cashflow-vouchers/components/organisms/cashflow-table`
- [ ] **3.3.1 Bỏ tab Dự thu chi** — P0
  - Files: [MODIFY] `src/v2/modules/cashflow-vouchers-garage/pages/garage-cashflow-list/garageCashflowList.config.ts`, `GarageCashflowListPage.tabs.tsx`, `GarageCashflowListPage.hook.ts`, `GarageCashflowListPage.tsx` (comment), `locales/garageCashflow.vi.ts|en.ts`
  - DoD: còn 2 tab; `?tab=forecast` về `vouchers`; type-check sạch. (AC-1)
  - Verify: `bunx vitest run src/v2/modules/cashflow-vouchers-garage/pages`
- [ ] **3.3.2 Cập nhật test/story còn nhắc forecast** — P2
  - Files: [MODIFY] `GarageCashflowExportDrawer.test.tsx`, `.stories.tsx`, `test/garageCashflow.story.tsx` (nếu có tab)
  - Verify: `bunx vitest run src/v2/modules/cashflow-vouchers-garage`

### Phase 4 — QC
- [ ] **4.1.1 Kiểm tra trên trình duyệt (tài khoản E2E `ai-test-*`)**: `/garage-cashflow-v2` đủ AC-1..6, mobile card hiện số tiền có dấu.
- [ ] **4.1.2 Type-check 2 repo**: `bun run type:check` (erp-api, erp-web).
- [ ] **4.2.1 Knowledge Sync**: `erp-web/.agents/skills/modules/cashflow-vouchers-garage/SKILL.md` (description: 2 tab, cột gộp) + SKILL API tương ứng nếu có; chạy `/sync-agents`.

## Truy vết AC → Task
AC-1 → 3.3.1, 4.1.1 | AC-2 → 2.1.1, 3.2.1, 3.2.3 | AC-3 → 2.1.1, 3.2.2 | AC-4 → 2.1.1, 3.2.2 | AC-5 → 2.1.2, 3.1.1, 3.2.3 | AC-6 → 2.2.1, 4.1.1

Consistency Check: đạt (shared `defaultHidden` là phần mở rộng duy nhất ngoài module, đã nêu rõ).

Sau `OK`: tạo Cycle/Story/Task trên Plane module `garage-cashflow-v2` trước khi sửa file; lưu bản chốt vào `.agents/plans/garage-cashflow-merge-tabs/implementation_plan.md`.

## Plane
Story KINDU-3043; Task 2.1.1=3044, 2.1.2=3045, 2.2.1=3046, 3.1.1=3047, 3.2.1=3048, 3.2.2=3049, 3.2.3=3050, 3.3.1=3051, 3.3.2=3052, 4.1.1=3053, 4.1.2=3054, 4.2.1=3055. Cycle: Phase Garage Debts V2 + Kgara Cases V2 (current). Module: garage-cashflow-v2.
