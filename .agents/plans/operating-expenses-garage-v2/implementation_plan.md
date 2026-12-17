# Opex garage V2 (`operating-expenses-garage`): Kế hoạch triển khai (erp-api + erp-web)

Track: T2 (anh ra lệnh migrate) · Structure: `/erp-api-structure` Phần B + `/erp-ui-structure` Phần B (+ `/standardize-table`, `/standardize-drawer`)
Consistency Check: đạt · Plane: Story KINDU-2819, task KINDU-2820…2847 (thứ tự theo X.Y.Z), module `operating-expenses-garage`, cycle "Phase: Opex garage V2 (2027-10-25)"
Bản chốt lưu sau OK: `erp/erp-web/.agents/plans/operating-expenses-garage-v2/implementation_plan.md`

## Context
Lộ trình mới (2026-12-03): V1 garage chỉ còn làm cầu sync KGara; các mảng nghiệp vụ chuyển sang V2. Opex là bước 1 vì P&L V2 cần số opex. Hiện opex garage chỉ có V1 (bảng `kgara_operating_expenses`, API `/api/v1/greenway/dashboard/opex`, màn `/garage-opex`).

Anh chốt:
- Bảng V2 riêng theo chuẩn `/erp-api-structure`.
- **Tạm thời đồng bộ một chiều V1 → V2.** Người dùng vẫn nhập ở V1, V2 chỉ để kiểm thử. Khi V2 hoàn thiện thì ẩn V1 và mở V2 (việc này không thuộc plan này).
- Chi nhánh lưu dạng mảng `branch_ids`, giống employees V2.
- Giữ riêng, không gộp với opex toàn công ty (`erp_operating_expenses`).

## 🔎 Tiền lệ trên Plane
Tìm `opex` và "chi phí vận hành": chỉ có KINDU-2804 (column-options cột tiền, Done) và KINDU-2811 (kiểm phụ thuộc, Done). Không có việc trùng → tạo mới.

## 📝 Spec
**Phạm vi**
- DB: bảng `operating_expenses_garage`, backfill từ V1.
- API: module V2 gồm list, chi tiết, thêm, sửa, xóa mềm, lặp hằng tháng, xuất Excel bảng kê, và projector V1 → V2.
- Web: trang `/garage-opex-v2` (chỉ admin, nhãn "(v2)", theo mẫu `garage-cases-v2`), gồm bảng, drawer, xuất Excel.

**Ngoài phạm vi**
- Dòng hoa hồng tự tính (`auto-sale`, `auto-dv`): do P&L V1 sinh ra, sẽ chuyển sang V2 ở bước P&L.
- P&L V2, ghi ngược V2 → V1, ẩn menu V1, đổi URL chính.
- Production chỉ chạy migration theo deploy, có backup và anh duyệt riêng.

| AC | Nội dung | Task | Verification |
|---|---|---|---|
| AC-1 | Bảng V2 đủ cột, `branch_ids uuid[]` có GIN, `is_deleted`; migration có up/down | 1.1.1, 1.2.1 | spec migration, `migration:run` + `revert` trên DB test |
| AC-2 | Backfill: số dòng và tổng `amount`/`oj_amount` theo tháng của V2 = V1; `branch_ids` = [PQ] | 1.2.2 | script dry-run rồi apply trên DB test; đối chiếu SQL |
| AC-3 | Mọi lần V1 ghi opex (CRUD, lặp, phiếu chi sinh opex, hoa hồng) đều có mặt ở V2 sau khi commit; V1 xóa thì V2 xóa mềm | 2.4.x | jest projector; smoke tạo, sửa, xóa ở V1 rồi đọc V2 |
| AC-4 | List V2: lọc, sắp, tìm theo cột, lọc khoảng kỳ, nhóm chi phí, chi nhánh (header + cột); dòng tổng tính trên toàn bộ kết quả lọc | 2.2.x, 2.3.1 | jest query service; smoke |
| AC-5 | Quy tắc ghi giống V1: cấm tạo HOA_HONG_SALE/DV; dòng sinh từ phiếu chi chỉ đọc; OJ ≤ số tiền; lặp tháng "this / this_and_future" | 2.1.x, 2.2.x | jest rules và command |
| AC-6 | Route an toàn: RBAC `GARAGE` READ/CREATE/UPDATE/DELETE, DTO class, SQL tham số, audit log | 2.3.1 | jest controller, scanner |
| AC-7 | Web: bảng (STT, filter header, summary, tab nhóm chi phí), drawer xem/sửa/tạo/nhân đôi, xác nhận xóa, hộp lặp tháng, xuất Excel; i18n VI/EN; file < 180 dòng; mobile | 3.x | vitest, E2E Playwright |
| AC-8 | Đối chiếu V1 = V2 trên staging: cùng bộ lọc, cùng tổng | 4.1.2 | script chỉ đọc |

## ⚠️ User Review Required
- **Thử ghi trên V2 trong giai đoạn kiểm thử:** dòng tạo mới ở V2 mang `source = NATIVE` và V1 không thấy. Dòng đồng bộ từ V1 (`source = KGARA_V1`) vẫn sửa được ở V2, nhưng lần V1 thay đổi tiếp theo sẽ ghi đè. Vì vậy V2 hiện cảnh báo "dòng từ V1" trong drawer.
- Không ghi ngược V2 → V1, đúng ý anh. Khi chuyển hẳn sang V2 sẽ có plan riêng: tắt projector, ẩn V1, và P&L đọc opex V2.

## 🏛️ Thiết kế kỹ thuật

```mermaid
graph LR
  V1W["V1 ghi opex<br/>(opex service, phiếu chi → opex, hoa hồng)"] -->|sau commit, lỗi chỉ log| P["GARAGE_OPEX_PROJECTOR (port ở kgara-api-core/hub)"]
  P --> PS["OperatingExpenseGarageProjectorService (V2)"]
  PS --> T[(operating_expenses_garage)]
  W["Web /garage-opex-v2"] --> C["api/v2/operating-expenses-garage"] --> F["Facade → Query/Command service"] --> T
  S["POST /sync (UPDATE) + script backfill"] --> PS
```

**DB `operating_expenses_garage`** (kế thừa `CoreSoftDeletableEntity`: `id`, `extra_data`, `created_at`, `updated_at`, `is_deleted`)

| Nhóm | Cột |
|---|---|
| Kỳ | `period_year`, `period_month` smallint; `period_start` date (ngày 1 của tháng, để lọc và sắp) |
| Phân loại | `category_key` varchar(100), `category_name` varchar(255), `cost_group` varchar(20) (OPEX/COGS/COMMISSION/FINANCIAL, server suy ra từ `category_key`) |
| Số tiền | `amount`, `oj_amount` numeric(18,2) |
| Lặp tháng | `note`, `recurrence_type`, `recurrence_until_year`, `recurrence_until_month`, `recurrence_anchor_id` |
| Nguồn | `source` varchar(20) (`KGARA_V1`/`NATIVE`), `source_cashflow_voucher_id` uuid (index, không FK sang bảng V1) |
| Chi nhánh, người | `branch_ids uuid[]` default `{}` (GIN); `created_by`, `updated_by` |

Index: (`period_year`, `period_month`), `category_key`, `cost_group`, `recurrence_anchor_id`, `source_cashflow_voucher_id`, `branch_ids` (GIN).
Dòng V1 giữ nguyên UUID, nên projector idempotent theo `id`.

**API** `api/v2/operating-expenses-garage` (route tĩnh khai báo trước `:id`)
- `GET /`: `V2TableQuery` (`page`, `pageSize`, `sorts`, `column_filters`, `column_search`) cộng `periodFrom`, `periodTo`, `costGroup`, `branchIds`. Trả `{ items, pagination, summaries: { amount, ojAmount } }`.
- `GET /column-options`
- `GET /:id`
- `POST /`, `PATCH /:id`, `DELETE /:id` (xóa mềm)
- `POST /:id/apply-recurring` `{ scope: 'this' | 'this_and_future', … }`
- `POST /sync`: chạy lại projector cho toàn bộ hoặc một khoảng kỳ; quyền UPDATE.
- `export/excel/background` (+ history, progress, download): theo `CaseExportJobsService` của cases-garage.
- Header `x-erp-branch-id` → `:branchId = ANY(branch_ids)`. Dùng lại `applyBranchIdsFilter` (`src/common/utils/branch-ids-filter.util.ts`) và `assertBranchIdsExist` (`src/v2/core/branches-core/helpers/branch-scope.helper.ts`), cùng cách của `employees-management`.

**Cấu trúc module** (`src/v2/modules/operating-expenses-garage/`)
- `entities/`, `dto/` (create, update, query, response), `helpers/*.mapper.ts`.
- `rules/`, gồm hàm thuần, viết lại theo V2 chứ không import V1:
  - `cost-group.rules.ts`: chuyển từ bảng nhóm ở `kgara-api-core/helpers/garage-opex-query.builder.ts:9-48`.
  - `opex-write.rules.ts`: các khóa ghi.
  - `recurrence.rules.ts`: kế hoạch lặp tháng, cùng logic `garage-opex.service.ts:236`.
- `services/`: query, command, recurrence, projector, export. Facade `operating-expenses-garage.service.ts`.
- `controllers/`: main và export.
- `legacy-source/legacy-opex.reader.ts`: một cửa duy nhất đọc `kgara_operating_expenses`.
- Đăng ký trong `app.module.ts` và `src/db/data-source.ts`.

Không tạo lõi `operating-expenses-core`, vì opex toàn công ty giữ riêng và chưa đủ 3 use case. Ghi rõ điều này trong SKILL.

**Projector V1 → V2.** Theo mẫu `GARAGE_CASE_PROJECTOR` và `LegacyProjectorService` của debts-flow-garage.
- Port `kgara-api-core/hub/opex-projector.port.ts`: `projectIds(ids)`, `projectByVoucher(voucherId)`, `removeIds(ids)`.
- Hook gọi sau commit, lỗi chỉ log, đặt ở:
  - `garage-opex.service.ts`: `create`, `update`, `applyRecurring`, `delete`.
  - `garage-cashflow-transaction.service.ts`: cạnh các chỗ đang gọi `projectVoucher`, ở :174, :400 và chỗ xóa.
  - `garage-cashflow-settle.handler.ts`.
  - `garage-pnl-commission.handler.ts`.
  - Mirror V2 → V1 của phiếu V2: `legacy-kgara-mirror.service.ts`, sau commit qua facade debts-flow.
- Script, SQL tay và chỗ không có hook: `POST /sync` và script reconcile bù.

**Bảo mật và đồng thời**
- `@RequirePermissions` dùng `ErpResource.GARAGE`.
- Áp lặp tháng trong một transaction và khóa `pessimistic_write` theo `recurrence_anchor_id`.
- Audit `UPDATE`/`DELETE` ghi `audit_logs`, chụp trước và sau.
- SQL dùng tham số.

**Rollback**
- Migration `down()` xóa bảng.
- Projector là port tùy chọn: gỡ provider thì V1 chạy như cũ.
- V1 không đổi hành vi.

**Web**
- Core họ mới `src/v2/core/operating-expenses/` gồm:
  - Badge nhóm chi phí, trường lặp tháng, hộp xác nhận lặp, section số tiền và OJ.
  - Rule client và locale.
  - Thiết kế để trang `/opex` công ty tái dùng sau này.
- Module mỏng `src/v2/modules/operating-expenses-garage/` gồm `api/` (React Query), `*.config.ts`, `pages/`, drawer xuất Excel.
- Mẫu theo `src/v2/modules/invoice-debts/` cho bảng và drawer, và `loans-tool` cho page đang chạy thật.
- Đi qua plop `v2-core-family` và `v2-module`.
- Wiring:
  - PageKey `garage-opex-v2` (`shared/types`, `pageUrl.ts`, `appStore/constants.ts`, breadcrumb, icon).
  - Nav `adminOnly` trong `v2ShellNavigation.config.ts` và `useV2AdaptedNavSections.ts`, cạnh `garage-opex`.
  - `App.tsx` map tới trang V2.

## 📋 Task Breakdown

**Phase 1 — DB (erp-api)**
- [x] **1.1.1** Entity `operating-expense-garage.entity.ts` + đăng ký data-source.
  - DoD: đủ cột và index như bảng trên.
  - Verify: `bunx tsc --noEmit`.
- [x] **1.2.1** Migration tạo bảng (up/down) + spec.
  - Verify: `bunx jest src/migrations/<ts>-create-operating-expenses-garage.spec.ts`.
  - Sau đó `migration:run` rồi `revert` trên DB test (`DATABASE_URL_TEST`), báo `current_database()` trước.
- [x] **1.2.2** (làm sau 2.4.1, vì script gọi projector) Script `scripts/backfill-operating-expenses-garage.ts`:
  - Nạp env tường minh; mặc định dry-run, `--apply`; production cần thêm `--confirm=<db>`.
  - Gọi projector để không viết logic thứ hai.
  - Verify: dry-run rồi apply trên DB test; SQL đối chiếu số dòng và tổng theo tháng V1 = V2.

**Phase 2 — API (erp-api)**
- [x] **2.1.1** `rules/cost-group.rules.ts` + spec, gồm mọi key và cả khớp chuỗi con của nhóm tài chính.
- [x] **2.1.2** `rules/opex-write.rules.ts` + spec: khóa auto-commission, khóa dòng sinh từ phiếu chi, OJ ≤ amount.
- [x] **2.1.3** `rules/recurrence.rules.ts` + spec: kế hoạch các tháng cho `this` và `this_and_future`, mặc định +12 tháng.
- [x] **2.2.1** DTO (create, update, query, response) + mapper + spec.
- [x] **2.2.2** `operating-expense-garage-query.service.ts` + spec: list, column-options, summaries, lọc chi nhánh.
- [x] **2.2.3** `operating-expense-garage-command.service.ts` + spec: tạo, sửa, xóa mềm, audit.
- [x] **2.2.4** `operating-expense-garage-recurrence.service.ts` + spec: apply-recurring trong transaction có khóa.
- [x] **2.3.1** Controller, facade, module, `app.module` + controller spec. Kiểm route tĩnh đứng trước `:id`.
- [x] **2.3.2** Xuất Excel bảng kê: export controller và service, theo mẫu cases-garage export + spec.
- [x] **2.4.1** `legacy-source/legacy-opex.reader.ts` + `operating-expense-garage-projector.service.ts` + spec: upsert theo id, xóa mềm khi V1 mất dòng, suy `cost_group`, `branch_ids = [PQ]`.
- [x] **2.4.2** Port `opex-projector.port.ts` + hook ở `garage-opex.service.ts` + spec liên quan.
- [x] **2.4.3** Hook ở luồng phiếu chi (`garage-cashflow-transaction.service.ts`, settle handler) và hoa hồng (`garage-pnl-commission.handler.ts`) + spec.
- [x] **2.4.4** Hook ở mirror V2 → V1 (`debts-flow-garage`) + `POST /sync` + spec.
- [x] **2.5.1** Smoke API trên app local, DB test, tài khoản `ai-test-admin`:
  - V1 tạo, sửa, lặp, xóa → V2 thấy đúng.
  - Phiếu chi V2 sinh opex → V2 thấy.
  - CRUD V2 với dòng NATIVE.
  - File: `test/smoke/operating-expenses-garage.smoke.mjs`.

**Phase 3 — Web (erp-web)**
- [x] **3.1.1** Plop core family `operating-expenses`: kiểu, rule nhóm chi phí phía client, locale VI/EN + test.
- [x] **3.1.2** Core components: `CostGroupBadge`, `OpexAmountFields` (số tiền và OJ), `OpexRecurrenceFields`, `OpexRecurringConfirmModal` + test + story.
- [x] **3.2.1** Plop module `operating-expenses-garage`: `api/` (client, keys, query, mutations) + test.
- [x] **3.2.2** Bảng:
  - Cột: STT, kỳ, nhóm, loại, nội dung, lặp, hạn, số tiền và OJ, chi nhánh, nguồn, ghi chú.
  - Tab nhóm chi phí, filter header, summary.
  - Kèm test.
- [x] **3.2.3** Drawer xem, sửa, tạo, nhân đôi: khóa dòng sinh từ phiếu chi, cảnh báo dòng từ V1, `V2ConfirmModal` khi xóa + test.
- [x] **3.2.4** Drawer xuất Excel bảng kê, theo mẫu `invoice-debts` export + test.
- [x] **3.3.1** Wiring trang `/garage-opex-v2` (PageKey, nav adminOnly, breadcrumb, App.tsx) + test nav.

**Phase 4 — QC**
- [x] **4.1.1** QC local:
  - API: `bunx tsc --noEmit`, `bunx jest src/v2/modules/operating-expenses-garage src/kgara-api-core --forceExit`, scanner `scan-oversized-files --strict`.
  - Web: `bun run type:check`, vitest phạm vi module và core, eslint.
- [x] **4.1.2** E2E Playwright `e2e/operating-expenses-garage.e2e.mjs` (desktop + 390×844): lọc, tạo, nhân đôi, lặp tháng, xóa, xuất Excel.
- [x] **4.1.3** ⛔ Commit, push `erp-master` ở cả 2 repo, chờ CI xanh. Sync staging. Chạy backfill trên `erp_greenway_staging` (anh duyệt). Chạy script đối chiếu V1 = V2 (AC-8).
- [x] **4.2.1** SKILL module: API `operating-expenses-garage` mới, web module và core mới. Sửa `description`, chạy `/sync-agents`. Cập nhật lộ trình trong `cases-garage-v2-tab-cases/implementation_plan.md`. Chưa có note AFFiNE tương ứng thì ghi rõ trong báo cáo.

Production (migration, backfill) chưa nằm trong plan này. Làm khi anh duyệt, theo runbook #21: backup, sync, kiểm `docker ps`.

## Kiểm chứng tổng
- Từng task: lệnh hẹp ghi ở task.
- Cuối đợt: smoke 2.5.1, E2E 4.1.2, CI xanh, đối chiếu staging V1 = V2 (số dòng và tổng theo tháng, theo nhóm).

## Rủi ro
- **Writer V1 không có hook** (script, SQL tay, migration dữ liệu): bù bằng `POST /sync` và script reconcile.
- **Giai đoạn kiểm thử, sửa dòng `KGARA_V1` ở V2:** sẽ bị V1 ghi đè. Đã cảnh báo trong drawer.
- **Khối lượng lớn**, khoảng 30 task, ước 2 cycle (2 tuần):
  - Cycle 1 làm DB và API.
  - Cycle 2 làm Web và QC.

## ⏸️ Session Checkpoint
- **1.1.1 xong** (2026-12-03): entity + enums, đăng ký data-source; `bunx tsc --noEmit` sạch.
- **1.2.1 xong** (2026-12-03): migration `20261203090000-create-operating-expenses-garage` + spec (2/2). Trên `erp_demo` (anh xác nhận làm DB thử; `DATABASE_URL_TEST` trỏ `erp_demo`): run → undo → run đạt; bảng có 9 index, `branch_ids` `uuid[]`. V1 có 143 dòng.
- **2.1.1–2.1.3 xong** (2026-12-03): `rules/` (cost-group, opex-write, recurrence) + spec 31/31; eslint, tsc sạch.
  - Ghi chú: V1 lọc nhóm FINANCIAL chỉ theo chuỗi con `TAI_CHINH`, còn P&L V1 (`isFinancialCategory`) khớp cả `LAI_VAY`. V2 lưu `cost_group` theo quy tắc P&L.
  - OJ: V1 không kiểm; V2 yêu cầu OJ cùng dấu và |OJ| ≤ |số tiền| (số âm hợp lệ để điều chỉnh giảm). `erp_demo`: 0 dòng vi phạm. Projector không áp quy tắc này.
- **2.2.1–2.2.4 xong** (2026-12-03): DTO (tiền là chuỗi numeric, cho phép âm), mapper, query/command/recurrence service; module 57/57, tsc + eslint sạch.
  - `summaries` theo chuẩn chung `{total, pageSubtotal, cumulative}`, mặc định `amount`, `ojAmount`.
  - Lặp tháng: tháng đã có dòng khớp kỳ + loại + **cùng bộ chi nhánh** thì cập nhật (V1 chỉ khớp kỳ + loại vì chưa có chi nhánh); dòng phiếu chi bỏ qua; khóa `pg_advisory_xact_lock` theo id neo.
  - Audit: interceptor chung + `@AuditLog`; controller đặt `req.beforeSnapshot` cho sửa/xóa.
- **2.3.1 xong**: facade, controller (`api/v2/operating-expenses-garage`, quyền `GARAGE`, `@AuditLog` module `GARAGE_OPEX`, `beforeSnapshot` cho sửa/xóa/lặp), module, `app.module`; spec controller + facade. Scanner: không file mới nào vượt ngưỡng.
- **Đổi thứ tự**: làm 2.4.1 rồi 1.2.2 trước 2.3.2 (backfill cần projector).
- **2.4.1 xong**: `legacy-source/legacy-opex.reader.ts` + `OperatingExpenseGarageProjectorService` (`projectIds`, `projectByVoucher`, `removeIds`, `syncAll`); giữ id và `created_at` V1; giữ `branch_ids`/`extra_data` đã có ở V2, chưa có thì `[PQ]`; không ghi đè dòng NATIVE. Module 71/71.
- **1.2.2 xong** (`erp_demo`, 2026-12-03): dry-run 143 V1 / 0 V2 → `--apply` upsert 143 → 0/29 tháng lệch (số dòng, tổng amount, tổng OJ); 143 dòng PQ; 0 dòng lệch tiền/loại/phiếu; chạy lại idempotent. Nhóm: OPEX 49, COMMISSION 76, FINANCIAL 15, COGS 3.
- **2.4.2 xong**: port `kgara-api-core/hub/opex-projector.port.ts` (`GARAGE_OPEX_PROJECTOR`, `notifyOpexProjector`, lỗi chỉ log); hook `garage-opex.service` (create, update, applyRecurring gom id, delete → `removeIds`); provider `useExisting` ở module V2.
- **2.4.3 xong**: hook sau commit ở `garage-cashflow-transaction.service` (tạo, sửa, xóa → `projectByVoucher`), settle handler (chỉ nhánh tự mở transaction), `garage-pnl-commission.handler` và nhánh dự phòng của `garage-pnl.service` (`projectIds`).
- **2.4.4 xong**: phiếu V2 → hook trong `GarageDebtsFlowEventsService.publish` (sự kiện `GARAGE_VOUCHER_CHANGED` đã chạy sau commit) thay vì sửa orchestrator; `POST /sync` (quyền UPDATE, audit `SYNC`).
- **2.3.2 xong**: `export/excel/background|history|:jobId/download|progress`, cùng bộ lọc với list, tối đa 20.000 dòng, dòng tổng dùng công thức SUM.
- **2.5.1 xong** (`erp_demo`, dev server watch cổng 10003, `ai-test-admin`): `bun run test:smoke:opex-garage` TOTAL 25, FAILED 0; dữ liệu smoke đã dọn (0 dòng còn lại); đối soát sau smoke vẫn 143/143, 0 tháng lệch; `audit_logs` có 11 dòng `GARAGE_OPEX`.
- Test phạm vi: `bunx jest src/v2/modules/operating-expenses-garage src/v2/modules/debts-flow-garage src/kgara-api-core --forceExit` 1460+ PASS; tsc, eslint sạch.
- Ghi chú: `scripts/backfill-operating-expenses-garage.ts` đã thêm vào whitelist `.gitignore` (thư mục `scripts/` mặc định bị ignore).
- **3.1.1–3.2.4 xong** (2026-12-03): core `src/v2/core/operating-expenses` (types, rules, locale, molecules, `opex-table`), module `src/v2/modules/operating-expenses-garage` (api, drawer xem/sửa/tạo/nhân đôi, drawer xuất Excel, trang list 5 tab pill theo nhóm); `V2Modal` thêm `overlayClassName`; core `export-jobs` thêm `useExportJobHistory` + `toExportHistoryItem`.
  - Lệch plan: module viết tay thay vì plop `v2-module` (`v2-thin-module` đòi hook export từ core); drawer xuất Excel hiển thị cột cố định; chuyển cases-garage sang `useExportJobHistory` để làm sau.
- **3.3.1 xong**: PageKey `garage-opex-v2` (types, pageUrl, appStore label + breadcrumb), `App.tsx` `adminOnly(..., GARAGE_V2_TEST_EMAILS)`, nav adminOnly ở `v2ShellNavigation.config.ts` + `useV2AdaptedNavSections.ts`, icon/nhãn tab, locale `garageOpexV2`; test nav thêm 2 kiểm tra.
- **4.1.1 xong**: API tsc sạch; jest (opex-garage, kgara-api-core, debts-flow-garage, migrations) 212 suite, 1582 PASS; scanner không có file mới vượt ngưỡng (`garage-opex.service.ts` 547 → 574 dòng, vốn đã vượt). Web type:check, eslint `--max-warnings=0`, prettier sạch; vitest 108/108 (module, core, export-jobs, v2-modal, layout) + 139/139 (layout, navigation, utils, config); không file nào > 180 dòng.
- **4.1.2 xong**: `bun run e2e:operating-expenses-garage` 10/10 PASS trên `erp_demo` (API 10003, web 5173, `ai-test-admin`); dữ liệu E2E đã xóa mềm. Ghi vào skill `erp-e2e-playwright`.
- **4.2.1 xong**: SKILL `operating-expenses-garage` ở erp-api và erp-web, `/sync-agents` OK (module-map cập nhật), lộ trình trong `cases-garage-v2-tab-cases/implementation_plan.md`. AFFiNE chưa có note opex garage nên không cập nhật.
- **4.1.3 xong** (2026-12-03): erp-api `cbbb65c2`, erp-web `83ed473b` trên `erp-master`, CI xanh; sync `erp-greenway-staging` (API `22edfc73`, web `baaaa29e`), pipeline staging xanh gồm migration. Backfill `erp_greenway_staging` (anh duyệt): 143 dòng upsert, 0/29 tháng lệch; nhóm OPEX 49, COMMISSION 76, FINANCIAL 15, COGS 3; 0 dòng lệch tiền/loại/kỳ/phiếu so với V1; mọi dòng 1 chi nhánh; dry-run lại vẫn 0 lệch.
- **Hoàn tất plan.** Story KINDU-2819 Done. Production (migration theo deploy, backfill) chưa làm, cần anh duyệt riêng theo runbook #21.
- **Active Task**: None.
