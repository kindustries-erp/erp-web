# Thu chi garage V2: trang `/garage-cashflow-v2`

Track: T2 (lộ trình tắt V1, KINDU-2809) · Structure: `/erp-api-structure` Phần B (thêm endpoint) + `/erp-ui-structure` Phần B (+ `/standardize-table`, `/standardize-drawer`)
Plane: Story KINDU-2987, task KINDU-2988…3006 (Module `garage-cashflow-v2`, Cycle 2027-11-22 → 2027-12-03), liên kết KINDU-2809
Duyệt: anh OK 2026-12-04.

## Context
Muốn bỏ cầu ghi ngược V2 → V1 và ẩn V1 công nợ thì người dùng phải nhập thu chi được trên V2. Hiện:
- **API V2 gần đủ** (`cashflow-vouchers-garage`, lệnh ghi qua `debts-flow-garage`): list (lọc, sắp, summary, overdueBucket, column-options), dashboard (tổng thu, chi, dự thu, dự chi), duplicate-check, chi tiết, tạo, sửa (PATCH), đổi trạng thái, hủy (đảo phân bổ, không xóa cứng). Phiếu gắn phiếu DV tự trừ công nợ (`GarageVoucherAllocationService.applyForVoucher`). Phiếu tạo trên V2 vẫn được ghi sang V1 (`legacy-kgara-mirror`), nên chạy song song an toàn.
- **API thiếu**: (1) xem "phiếu này trừ vào khoản nợ nào" (chỉ có `ledger/:debtId/allocations`); (2) xuất Excel V2.
- **Web chưa có trang**. Chỉ có danh sách và form tạo phiếu trong drawer phiếu DV và drawer công nợ (`GarageCaseVoucherForm`). Trang V1 `/garage-cashflow` gọi toàn `/api/v1/greenway/cashflow-vouchers*`.

## 🔎 Tiền lệ trên Plane
Tìm "cashflow", "thu chi": 171 item, tất cả Done. Module `[garage-cashflow]` (KINDU-2096…2261) làm trang V1 (in QR, luật phiếu theo loại, tab dự thu chi quá hạn); `[cases-garage-v2-tab-cases]` 3.6.x làm form phiếu V2 trong phiếu DV. Chưa có item trang thu chi V2 → tạo mới, liên kết KINDU-2809, dùng lại luật phiếu và catalog đã có.

## 📝 Spec

| AC | Nội dung | Task |
|---|---|---|
| AC-1 | `GET cashflow-vouchers-garage/:id/allocations`: các phân bổ của phiếu (khoản nợ, phiếu DV, biển số, số tiền, đã đảo hay chưa) | 2.1.1 |
| AC-2 | Xuất Excel phiếu thu chi V2 theo bộ lọc hiện tại (job nền, theo mẫu opex V2) | 2.2.1 |
| AC-3 | Trang `/garage-cashflow-v2` (chỉ admin, nhãn "(v2)"), 3 tab: Tổng quan (KPI thu, chi, ròng, dự thu, dự chi theo kỳ), Phiếu thu chi, Dự thu chi (cột và lọc quá hạn). Bảng server-side: lọc header, sắp, summary thu/chi, preset cột | 3.2.x |
| AC-4 | Drawer phiếu: xem, tạo, sửa (chọn phiếu DV, biển số, mã phiếu tự sinh), tab "Trừ công nợ" hiện phân bổ; cảnh báo nghi nhập sai (`warnings`) | 3.3.1, 3.3.2 |
| AC-5 | Cảnh báo trùng trước khi lưu (duplicate-check, nhóm gần ngày / cùng phiếu DV / cùng biển số); người dùng vẫn lưu được | 3.3.3 |
| AC-6 | Hành động theo dòng: duyệt, xác nhận đã thu chi, hủy (có xác nhận, nói rõ sẽ đảo phần trừ nợ), in phiếu | 3.4.1, 3.4.2 |
| AC-7 | Xuất Excel từ trang | 3.4.3 |
| AC-8 | Tạo, duyệt, hủy trên V2 thì công nợ V2 đổi đúng và V1 cũng thấy phiếu (mirror) | 4.1.3 |

Chung: i18n `v2.garageCashflow.*` VI/EN, file `.tsx` < 180 dòng, không `blue-`, mobile 390×844.

**Ngoài phạm vi (đợt sau)**
- QR chuyển khoản trên phiếu và gắn giao dịch ngân hàng / phiếu tiền mặt ERP (V2 chưa có cột QR).
- Biểu đồ Tổng quan (theo phương thức, nội dung, xu hướng, top giao dịch).
- Phân bổ thủ công phiếu không gắn phiếu DV.
- Bỏ cầu ghi ngược, ẩn V1, đổi URL chính.
- Không migration, không bảng mới.

## 🏛️ Thiết kế kỹ thuật

```mermaid
graph LR
  W[Trang /garage-cashflow-v2] -->|GET list, dashboard, column-options, :id, :id/allocations| Q[cashflow-vouchers-garage]
  W -->|POST, PATCH, status, cancel| F[debts-flow-garage]
  F --> L[(debts_garage / allocations)]
  F --> M[legacy-kgara-mirror → V1]
  W -->|export job| E[export-jobs-core]
```

**API (erp-api)**
- `GET :id/allocations` trong `CashflowVouchersGarageController` (route tĩnh đứng trước `:id`), service đọc `debt_allocations_garage` JOIN `debts_garage` (+ `cases_garage` lấy mã phiếu DV) theo `voucher_id`, có `applyBranchScope`. Kiểu `VoucherAllocationRow`.
- Export: controller + service theo mẫu `operating-expense-garage-export.service.ts` trên `export-jobs-core`, dùng lại bộ lọc `CashflowVoucherGarageQueryService`.

**Web (erp-web)**
- Module `src/v2/modules/cashflow-vouchers-garage/` theo mẫu `operating-expenses-garage`:
  - `api/`: client (list, dashboard, column-options, detail, allocations, create, update, status, cancel, duplicate-check), keys, queries, mutations (invalidate cả `debtsGarageKeys` và key phiếu DV), export.
  - `pages/garage-cashflow-list/`: `V2ModulePage` (PILL, syncUrl), 3 tab, `V2PermissionGate` (`GARAGE_CASHFLOW` READ).
  - `drawers/`: drawer phiếu (Chi tiết / Trừ công nợ), modal cảnh báo trùng, xác nhận hủy, drawer xuất Excel.
- Core: mở rộng `core/cases-garage/.../garage-case-voucher-form` (thêm ô chọn phiếu DV, biển số khi mở ngoài phiếu DV) thay vì viết form mới; dùng lại `garageCaseVoucherDraft.helper`, catalog, `garageVoucherStatusBadge`, `GarageCaseVoucherWarningBadge`, `core/debts` (KPI grid, tông màu quá hạn).
- In: dùng lại mẫu in V1 `shared/components/print-templates/garage-cashflow-print-template` qua adapter dữ liệu V2 (không QR).
- Wiring như `garage-opex-v2`: `App.tsx` `adminOnly(..., GARAGE_V2_TEST_EMAILS)`, PageKey, `pageUrl.ts`, appStore constants + breadcrumb, `useV2AdaptedTabs`, `useV2AdaptedNavSections`, `v2ShellNavigation.config.ts` (`adminOnly`).

## 📋 Task Breakdown

**Phase 1 — DB (chỉ đọc)**
- [x] **1.1.1** (KINDU-2988) Gate-0 trên `erp_demo` và staging: số phiếu V2 theo nguồn (LEGACY/NATIVE), trạng thái, phiếu có/không phân bổ; EXPLAIN query phân bổ theo `voucher_id` (cần index không, nếu cần sẽ hỏi riêng). DoD: số liệu mốc ghi vào plan.

**Phase 2 — API**
- [x] **2.1.1** (KINDU-2989) `GET :id/allocations` + service + spec (đúng chi nhánh, phiếu không tồn tại 404, gồm dòng đã đảo).
- [x] **2.2.1** (KINDU-2990) Export Excel V2 (controller, service, spec bộ lọc).
- [x] **2.1.3** (KINDU-3036) Dòng tổng Thu/Chi của bảng bỏ phiếu hủy (anh chốt), chú thích ở ô ⓘ.
- [x] **2.1.2** (KINDU-3031) Review: `:id/allocations` trả `transDate` lùi 1 ngày (raw SQL cột `date` qua múi +07). Sửa `trans_date::text`, thêm spec.
- [x] **2.3.1** (KINDU-2991) Smoke `test/smoke/garage-cashflow-v2.smoke.mjs` trên API local (DB test, `ai-test-admin`): list, dashboard, tạo phiếu gắn phiếu DV → có phân bổ → hủy → phân bổ đảo; export.

- [x] **2.3.2** (KINDU-3015) Sửa lỗi TypeORM bỏ qua `reversedAt: null` (dùng `IsNull()`) trong `garage-voucher-allocation.service.ts`: sửa phiếu không trừ lại nợ, hủy báo 409. Thêm spec, sửa fake DB của integration spec theo đúng TypeORM.

**Phase 3 — Web**
- [x] **3.1.1** (KINDU-2992) `api/` client, keys, queries, mutations + test.
- [x] **3.2.1** (KINDU-2993) Trang + tab Tổng quan (KPI theo kỳ) + test.
- [x] **3.2.2** (KINDU-2994) Tab Phiếu thu chi và Dự thu chi: cột, lọc header, summary, quá hạn + test.
- [x] **3.3.1** (KINDU-2995) Mở rộng form phiếu (chọn phiếu DV, biển số, chế độ sửa) + test.
- [x] **3.3.2** (KINDU-2996) Drawer phiếu: Chi tiết / Trừ công nợ, cảnh báo + test.
- [x] **3.3.3** (KINDU-2997) Cảnh báo trùng trước khi lưu + test.
- [x] **3.4.1** (KINDU-2998) Hành động dòng: duyệt, đã thu chi, hủy (xác nhận) + test.
- [x] **3.4.2** (KINDU-2999) In phiếu (adapter sang mẫu in V1) + test.
- [x] **3.4.3** (KINDU-3000) Drawer xuất Excel + test.
- [x] **3.5.1** (KINDU-3001) Wiring `/garage-cashflow-v2` + test nav.

**Phase 4 — QC**
- [x] **4.1.5** (KINDU-3030) Audit local changes: bổ sung stories cho 9 component mới (khung in ẩn được miễn).
- [x] **4.1.1** (KINDU-3002) QC local: API tsc, jest scope, scanner; Web type:check, vitest scope, eslint, kích thước file.
- [x] **4.1.2** (KINDU-3003) Đối chiếu chỉ đọc trên staging: tổng thu chi trang V2 = V1 theo cùng kỳ.
- [x] **4.1.3** (KINDU-3004) E2E `e2e/garage-cashflow-v2.e2e.mjs` (desktop + 390×844, `ai-test-*`, DB local): lọc, tạo phiếu thu gắn phiếu DV → công nợ V2 giảm → hủy → công nợ trở lại; in; xuất Excel.
- [ ] **4.1.4** (KINDU-3005) ⛔ Commit, push `erp-master` 2 repo, CI xanh, sync staging (anh duyệt).
- [x] **4.2.1** (KINDU-3006) SKILL (`cashflow-vouchers-garage` API, module web mới), `/sync-agents` (sửa luôn lệch module-map đang báo: `vehicle-check-templates-garage`, `vehicle-receptions-garage`), cập nhật lộ trình; báo trạng thái AFFiNE.

## Kiểm chứng tổng
Smoke 2.3.1, E2E 4.1.3, đối chiếu staging 4.1.2, CI xanh.

## Rủi ro
- Phiếu tạo trên V2 đi qua mirror sang V1; nếu mirror lỗi thì V1 thiếu phiếu. E2E 4.1.3 kiểm cả hai phía.
- V1 không có trạng thái CANCELLED (xóa cứng); hủy trên V2 sẽ hiện ở V1 thế nào phải kiểm trong E2E.
- Khối lượng khoảng 17 task, ước 1,5–2 cycle.

Consistency Check: đạt (mỗi AC có task, mỗi task truy về AC; không còn câu hỏi mở).

## Gate-0 (1.1.1, 2026-12-04, chỉ đọc, `erp_greenway_staging`)
- Phiếu V2: LEGACY 821 (EXPECTED thu 287 / 2.425.500.733; PAID thu 286 / 2.629.325.274; PAID chi 162 / 1.138.494.881; PENDING chi 35 / 281.030.721; CANCELLED 51), MANUAL 3 (đều CANCELLED).
- Phiếu chưa hủy: 699 gắn phiếu DV (54 có phân bổ), 71 không gắn phiếu DV (0 phân bổ).
- Phân bổ: 523 dòng, 104 có `voucher_id`. Đã có index `voucher_id`; EXPLAIN dùng Index Scan → không cần migration.
- Lưu ý: `erp-api/.env` hiện `DATABASE_URL` = `erp_greenway_staging`, `DATABASE_URL_TEST` = `erp_greenway_test` (không còn `erp_demo`). Smoke/E2E có ghi DB phải hỏi anh trước.

## Đối chiếu staging (4.1.2, 2026-12-04, chỉ đọc, `erp_greenway_staging`, kỳ 11/2026)

| Loại | Trạng thái | V1 (`kgara_cashflow_vouchers`) | V2 (`cashflow_vouchers_garage`) |
|---|---|---|---|
| Thu | Đã thu | 17 / 608.076.096 | 17 / 608.076.096 |
| Thu | Dự thu | 32 / 332.665.204 | 32 / 332.665.204 |
| Chi | Đã chi | 26 / 249.767.991 | 26 / 249.767.991 |
| Chi | Chờ duyệt | 10 / 167.277.680 | 10 / 167.277.680 |
| Thu | Đã hủy | 2 / 0 | 5 / 1.800.000 |
| Chi | Đã hủy | 0 | 3 / 50.002.000 |

- Khớp 100% mọi trạng thái chưa hủy. Phiếu chỉ có ở V1: 0; phiếu chưa hủy chỉ có ở V2: 0.
- Phiếu hủy lệch là đúng thiết kế: V2 giữ phiếu hủy kèm số tiền (KPI không tính), V1 đưa về 0 hoặc xóa.

## QC local (4.1.1, 2026-12-04)
- Web: `bun run test` 922 file / 4348 test PASS; `bun run check:ci` PASS.
- API: `bun run check:ci` PASS; jest `cashflow-vouchers-garage` + `cashflow-vouchers-core` + `debts-flow-garage` 36 suite / 214 test PASS; scanner chỉ cảnh báo file V1 có sẵn `garage-cashflow-transaction.service.ts` (562 dòng, không thuộc task).

## Smoke và E2E trên `erp_greenway_test` (2.3.1, 4.1.3, 2026-12-04)

- API chạy local cổng 10003 với `DATABASE_URL` = DB test (đã xác nhận `current_database()` = `erp_greenway_test`). Trước smoke, chạy 12 migration còn thiếu trên DB test (anh duyệt).
- Smoke `bun test/smoke/garage-cashflow-v2.smoke.mjs`: 22/22 PASS. V1 giữ phiếu đã hủy với `payment_status=CANCELLED`.
- Smoke phát hiện lỗi thật (2.3.2): sửa số tiền không trừ lại nợ, hủy sau khi sửa báo 409. Đã sửa bằng `IsNull()`.
- E2E `bun run e2e:garage-cashflow-v2` (desktop 1600×1000 + mobile 390×844, `ai-test-admin`): 13/13 PASS. Có tab Tổng quan, bảng + summary, tab Dự thu chi, tạo phiếu thu gắn phiếu DV (còn phải thu giảm 1.234), tab Trừ công nợ, in phiếu, hủy qua xác nhận (công nợ trở lại), xuất Excel, mobile.
- Phiếu thử đều đã hủy (soft): PT-GARA-261204-001..006.
- Lỗi có sẵn, không thuộc task: `debts-export-jobs.service.spec.ts` "fingerprint gồm chi nhánh và groupBy" (từ commit 15a29f42).

## Audit local changes + commit (2026-12-04)

- `/erp-local-changes-audit`: API PASS (scanner chỉ cảnh báo V1 có sẵn). Web: Stories FAIL → đã thêm stories (KINDU-3030); còn lại PASS.
- Review bổ sung: lỗi ngày phân bổ lùi 1 ngày (KINDU-3031), đã sửa và kiểm trên API chạy thật.
- SKILL: API `cashflow-vouchers-garage`, `debts-flow-garage`, `erp-e2e-api-smoke`; Web module mới `cashflow-vouchers-garage`, `erp-e2e-playwright`; `sync-agents --sync` sửa lệch module-map. AFFiNE: đã thêm mục 9 vào "[ERP] Garage Cashflow" (`SWyUeiY16X`); lộ trình repo ở `cases-garage-v2-tab-cases` mục 3.
- Trước commit: API `check:ci` PASS, jest 894 suite / 5831 test PASS; Web `check:ci` PASS, vitest 922 file / 4348 test PASS.
