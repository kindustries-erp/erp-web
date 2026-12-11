# Công nợ garage V2 (`debts-garage`): trang web V2 + API gộp theo khách, đọc từ sổ nợ

Track: T2 (bước 2 lộ trình tắt V1, KINDU-2809) · Structure: `/erp-api-structure` Phần B + `/erp-ui-structure` Phần B (+ `/standardize-table`, `/standardize-drawer`)
Plane: Story KINDU-2858, Module `garage-debts-v2`, task KINDU-2859…2880 (Todo). Plan duyệt 2026-12-03.

## Context
Opex garage V2 đã xong (bước 1). Bước 2 là công nợ garage.

**Hiện trạng**
- **API V2 đã có phần lớn** (`src/v2/modules/debts-garage`, `debts-flow-garage`, lõi `debts-core`):
  - Sổ nợ `debts_garage` / `debt_allocations_garage` đã chạy trên staging và production, đối soát `MISMATCH 0`.
  - `GET customers`, `suppliers` (+ column-options), `analytics`, `analytics/time-horizons/:horizon/cases`, `ledger`, export nền.
  - Ghi phiếu và phân bổ đi qua `debts-flow-garage`.
- **Web chưa có trang V2.** Trang `/garage-debts` (V1, `GaragePartners` → `GarageDebts`) gọi toàn API V1 `/api/v1/greenway/...`.
- **Ba chỗ còn phụ thuộc V1 hoặc sai định danh khách:**
  1. `customers` gộp theo biển số (`ledger-read.helper.ts` `groupBy(PLATE)`), không có tài khoản KGara. Anh chốt: gộp theo khách = (tài khoản, mã khách).
  2. `analytics` và `time-horizons` đọc `kgara_cases.tien_con_phai_thanh_toan` (số V1 do mirror ghi), chưa đọc sổ nợ.
  3. Chưa có API chi tiết một khách và một xe phải trả (skill ghi "Chưa làm: drill-down").

**Anh đã chốt (2026-12-03)**
- Phải thu gộp theo khách (tài khoản, mã), mỗi dòng hiện danh sách biển số.
- Drawer khách làm bản lõi: thẻ tổng, bảng phiếu, nợ theo xe, tạo phiếu thu. Biểu đồ, pipeline, xu hướng tháng để đợt sau.

## 🔁 Thay đổi sau duyệt (2026-12-03, anh OK)
- Phải thu và phải trả **mặc định gộp theo xe** cho đồng nhất, dễ báo cáo. API có `groupBy` = `vehicle` (mặc định) | `customer` (tài khoản KGara + mã khách) | `party` (loại + mã đối tượng: khách/bảo hiểm/NCC/hoa hồng); mỗi dòng trả `groupBy`, `groupKey`, `groupLabel`.
- Chi tiết: `customers/cases`, `suppliers/cases` nhận `groupBy` + `groupKey`.
- Web: drawer **xe** thay drawer khách (thẻ phải thu, phải trả, chênh lệch; bảng phiếu; khách và NCC liên quan; tạo phiếu thu). Ô "Xem theo" để sau.
- Task: thêm **2.1.4** (KINDU-2893); đổi tên 2.1.3, 2.3.1, 3.2.3, 3.2.4, 3.2.5. Code 2.1.1/2.1.2 gộp vào nhánh `customer`.

## 🔎 Tiền lệ trên Plane
Tìm `debts-garage`, `garage-debts`, "công nợ garage": 41 item, tất cả Done (sổ nợ V2 KINDU-1170…1240, đối soát KINDU-2189…2207, khách theo (tài khoản, mã) KINDU-2412). Không có item làm trang web V2 → tạo mới, ghi liên kết KINDU-2809.

## 📝 Spec

| AC | Nội dung | Task |
|---|---|---|
| AC-1 | `customers` V2 gộp theo (tài khoản, mã khách) lấy từ `cases_garage`; trả `accountKey`, `licensePlates[]`, tách phần khách / phần bảo hiểm; tổng còn phải thu không đổi so với trước | 2.1.1 |
| AC-2 | API chi tiết khách: danh sách phiếu còn nợ (lọc, sắp, phân trang, summaries) + tổng hợp theo xe; khách khác tài khoản không lẫn | 2.1.2 |
| AC-3 | API chi tiết phải trả theo xe (biển số) | 2.1.3 |
| AC-4 | `analytics` và `time-horizons` đọc sổ nợ, không đọc `kgara_*`; số khớp bản hiện tại trên staging (chỉ đọc) | 2.2.1, 2.2.2 |
| AC-5 | Xuất Excel `customers` theo khách, có cột tài khoản và biển số | 2.3.1 |
| AC-6 | Web `/garage-debts-v2` (chỉ admin, nhãn "(v2)"): tab Tổng quan (KPI, mốc thời gian, top khách), Phải thu, Phải trả; drawer khách, drawer xe phải trả; tạo phiếu thu; xuất Excel; i18n VI/EN; < 180 dòng/file; mobile | 3.x |
| AC-7 | Đối chiếu staging: tổng phải thu/phải trả trang V2 = sổ nợ = thẻ V1; script chỉ đọc | 4.1.2 |

**Ngoài phạm vi**
- Biểu đồ, pipeline, xu hướng tháng trong drawer khách.
- Bỏ cầu ghi ngược V2 → V1 (`debts-flow-garage/legacy/`).
- Ẩn V1, đổi URL chính.
- Phải trả vẫn gộp theo xe như hiện tại.
- Không có bảng mới, không có migration (trừ index nếu Gate-0 cho thấy cần, sẽ hỏi riêng).

## 🏛️ Thiết kế kỹ thuật

**API (`src/v2/modules/debts-garage`)**
- **Phải thu theo khách** (`helpers/ledger-read.helper.ts` `buildCustomerLedgerQuery`):
  - JOIN `cases_garage cg ON cg.id = d.case_id`.
  - Nhóm theo `(cg.account_key, COALESCE(cg.customer_code, 'case:'||d.case_id))`: phiếu không mã đứng riêng, giống `CUSTOMER_GROUP_BY_SQL`.
  - Cột: `accountKey`, `customerCode`, `customerName`, `licensePlates` (`array_agg DISTINCT`), `caseCount`, `totalAmount`, `paidAmount`, `balanceAmount`, `customerBalance` / `insurerBalance` (theo `party_type`), aging như cũ.
  - Mapper `customer-debt-row.mapper.ts`, DTO `CustomerDebtRow` đổi theo. Web V1 không dùng API V2 nên không vỡ.
- **Chi tiết khách**: `GET customers/cases?accountKey=&customerCode=` (READ, route tĩnh).
  - Dòng sổ nợ RECEIVABLE theo phiếu: mã phiếu, biển số, ngày, phát sinh, đã thu, còn nợ, tuổi nợ, phần KH/BH.
  - Theo chuẩn bảng V2.
  - `extraData`: `{ customer, summary, byVehicle[] }`.
  - Service mới `services/customer-detail-query.service.ts`.
- **Chi tiết phải trả**: `GET suppliers/cases?licensePlate=`, các dòng PAYABLE theo phiếu (SUPPLIER/COMMISSION_*). Service `supplier-detail-query.service.ts`.
- **Analytics và mốc thời gian đọc sổ nợ**: viết lại SQL `debts-analytics.service.ts`, `time-horizon-cases.service.ts` trên `debts_garage` (+ `cases_garage` cho tên, biển số).
  - Giữ nguyên response type, để đối chiếu cũ/mới bằng deep-equal.
  - Helper cũ đọc `kgara_*` giữ `@deprecated` một đợt, cùng cách đã làm với `legacy-kgara-debt-read.helper.ts`.
- **Xuất Excel**: sheet khách dùng query mới (cột tài khoản, biển số, phần KH/BH).
- Tái dùng: `applyBranchScope`, `agingSumColumns`, `LEDGER_COUNTED_PAID_SQL`, `AbstractDebtQueryService` (`debts-core`), `common/utils/table-query`.

**Web**
- **Core mới `src/v2/core/debts/`** (dùng chung, không tên module):
  - kiểu dòng nợ, nhóm tuổi nợ
  - `DebtAgingBuckets`, `DebtKpiGrid`, `DebtPartyAmounts` (KH/BH)
  - cột bảng phải thu, phải trả
  - locale `v2.debts.*`
- **Tái dùng `core/cases-garage`**:
  - `GarageCustomerDebtSummary`, `GarageCustomerCaseColumns` (thẻ công nợ khách, cột phiếu)
  - `GarageCaseVoucherForm` (form phiếu thu)
- **Module `src/v2/modules/debts-garage/`**:
  - `api/`: client, queries, mutations, export
  - `pages/garage-debts-list`: `V2ModulePage`, 3 tab Tổng quan / Phải thu / Phải trả
  - `drawers/`: khách, xe phải trả, xuất Excel, tạo phiếu thu
  
  Mẫu: `operating-expenses-garage` vừa làm.
- **Wiring `/garage-debts-v2`** giống `/garage-opex-v2`: PageKey, nav adminOnly, `App.tsx` `adminOnly(..., GARAGE_V2_TEST_EMAILS)`, breadcrumb.
- **Quyền**: `GARAGE_DEBTS` READ cho trang; tạo phiếu thu theo quyền thu chi garage V2.

## 📋 Task Breakdown

**Phase 1 — DB (chỉ đọc)**
- [x] **1.1.1** (KINDU-2859) Gate-0 trên `erp_greenway_staging`:
  - Cột `cases_garage.account_key`, `customer_code`, `license_plate`; `debts_garage.case_id`, `party_type`.
  - EXPLAIN query gộp theo khách.
  - Đếm khách, phiếu không mã, mã trùng giữa MAIN/OJ.
  - DoD: ghi số liệu mốc vào plan (tổng phải thu, phải trả, số khách).

**Phase 2 — API (erp-api)**
- [x] **2.1.1** (KINDU-2860) Phải thu gộp theo khách: helper, mapper, DTO, column-options, sort/filter + spec. Kiểm tổng không đổi.
- [x] **2.1.2** (KINDU-2861) `GET customers/cases` + service + spec (khách khác tài khoản không lẫn, phân trang, summaries, byVehicle).
- [x] **2.1.4** (KINDU-2893) `groupBy` chung cho phải thu: list + chi tiết + spec, đối chiếu staging 3 cách gộp cùng tổng.
- [x] **2.1.3** (KINDU-2862) [đổi: phải trả theo `groupBy`, đọc `cases_garage`] `GET suppliers/cases` + service + spec.
- [x] **2.2.1** (KINDU-2863) Analytics đọc sổ nợ + spec. Đối chiếu cũ/mới trên staging (chỉ đọc).
- [x] **2.2.2** (KINDU-2864) Time-horizons đọc sổ nợ + spec. Đối chiếu như trên.
- [x] **2.3.1** (KINDU-2865) Xuất Excel khách theo query mới + spec.
- [x] **2.4.1** (KINDU-2866) Smoke `test/smoke/garage-debts-v2.smoke.mjs` trên API local (DB test, `ai-test-admin`): list, chi tiết, analytics, export.

**Phase 3 — Web (erp-web)**
- [x] **3.1.1** (KINDU-2867) Core `debts`: kiểu, rule nhóm tuổi nợ, locale + test.
- [x] **3.1.2** (KINDU-2868) Core components: `DebtKpiGrid`, `DebtAgingBuckets`, `DebtPartyAmounts`, cột bảng + test + story.
- [x] **3.2.1** (KINDU-2869) Module `debts-garage` `api/` (client, keys, queries, export) + test.
- [x] **3.2.2** (KINDU-2870) Tab Tổng quan: KPI, mốc thời gian (drawer danh sách phiếu theo mốc), top khách/phải trả + test.
- [x] **3.2.3** (KINDU-2871) Tab Phải thu (theo khách, filter header, summary) + tab Phải trả + test.
- [x] **3.2.4** (KINDU-2872) Drawer khách (thẻ tổng, bảng phiếu, nợ theo xe) + drawer xe phải trả + test.
- [x] **3.2.5** (KINDU-2873) Tạo phiếu thu từ drawer khách (`GarageCaseVoucherForm`, POST `cashflow-vouchers-garage`) + test.
- [x] **3.2.7** Nút gạt "Còn nợ | Tất cả" cho bảng Phải thu, Phải trả (mặc định Còn nợ) + test. KINDU-2894 (anh chốt 2026-12-03, làm trước 3.2.6).
- [x] **3.2.6** (KINDU-2874) Drawer xuất Excel + test.
- [x] **3.3.1** (KINDU-2875) Wiring `/garage-debts-v2` + test nav.

**Phase 4 — QC**
- [x] **4.1.1** (KINDU-2876) QC local:
  - API: tsc, jest `src/v2/modules/debts-garage src/v2/core/debts-core`, scanner.
  - Web: type:check, vitest scope, eslint, kích thước file.
- [x] **4.1.2** (KINDU-2877) Đối chiếu chỉ đọc trên staging: tổng trang V2 = sổ nợ = V1; `reconcile-garage-debts-ledger.ts` vẫn `MISMATCH 0`.
- [ ] **4.1.3** (KINDU-2878) E2E `e2e/garage-debts-v2.e2e.mjs` (desktop + 390×844): tab, lọc, drawer khách, tạo phiếu thu (rồi hủy), xuất Excel.
- [ ] **4.1.4** (KINDU-2879) ⛔ Commit, push `erp-master` 2 repo, CI xanh, sync staging (anh duyệt).
- [ ] **4.2.1** (KINDU-2880) SKILL `debts-garage` (API), SKILL web mới, `/sync-agents`, cập nhật lộ trình; báo trạng thái AFFiNE.

## Kiểm chứng tổng
- Mỗi task chạy lệnh hẹp ghi ở task.
- Cuối đợt cần đủ:
  - smoke 2.4.1
  - đối chiếu staging 4.1.2 (số khớp)
  - E2E 4.1.3
  - CI xanh

## Rủi ro
- **Đổi cách gộp làm đổi số dòng của bảng phải thu**: tổng tiền không đổi. Có kiểm ở 2.1.1 và 4.1.2.
- **Analytics đổi nguồn có thể lệch V1** ở các khoản đã biết (chiết khấu TK521, chi phí sửa đè): lệch nào cũng được phân loại theo nguyên nhân, không tự sửa số.
- **Khối lượng khoảng 22 task, ước 2 cycle**: cycle 1 làm API, cycle 2 làm Web và QC.

## 📊 Số liệu mốc Gate-0 (`erp_greenway_staging`, chỉ đọc, 2026-12-03, mốc từ 2026-07-01)
- Phải thu: 236 dòng sổ nợ / 184 phiếu, còn phải thu **742.698.650** (khách 406.288.836 + bảo hiểm 336.409.814).
- Phải trả: 191 dòng / 159 phiếu, còn phải trả **756.105.825**.
- Gộp cũ theo biển số: 142 nhóm. Gộp mới theo (tài khoản, mã khách): **114 khách** (38 còn nợ > 0). 1 tài khoản KGara, 0 phiếu không mã, 0 mã dùng chung nhiều tài khoản, 0 dòng sổ nợ không khớp `cases_garage`, `party_code` khớp `customer_code` 100%.
- EXPLAIN gộp theo khách: hash join + group, 0,9 ms. Không cần index.
- Lưu ý: staging chỉ có 1 tài khoản nên chưa thử được trường hợp MAIN/OJ trùng mã; spec 2.1.1/2.1.2 phải phủ trường hợp này.

## ⏸️ Session Checkpoint
- 2026-12-03: Plane xong (22 task Todo). 1.1.1 Done. 2.1.1 Done: builder mới `helpers/customer-ledger-read.helper.ts` (`buildCustomerPartyLedgerQuery`), DTO `CustomerPartyDebtRow` (thêm `accountKey`, `customerKey`, `licensePlates[]`, `customerBalance`, `insurerBalance`); builder theo biển số giữ cho báo cáo kỳ `cases-dashboard-garage`. Chi tiết khách sẽ nhận `accountKey` + `customerKey` (thay cho `customerCode` trong plan, để mở được phiếu không mã). Staging chỉ đọc: 114 khách / 38 còn nợ, tổng 742.698.650 khớp Gate-0. 2.1.2 Done: `GET customers/cases?accountKey=&customerKey=` (`services/customer-detail-query.service.ts`, `helpers/customer-case-ledger.helper.ts`), `extraData { customer, byVehicle }`, 404 khi không có nợ. Staging chỉ đọc: 114/114 khách khớp tổng phiếu = theo xe = dòng khách. Tiếp theo 2.1.3.
- 2026-12-03 (sau đổi hướng): 2.1.4 + 2.1.3 Done. Gộp chung: `helpers/debt-group.sql.ts` (khóa nhóm whitelist, `assertGroupBy`), `helpers/debt-group-ledger.helper.ts` (list, phiếu, bảng phụ), `services/debt-group-query.service.ts` (Customer/Supplier là lớp con), `services/debt-group-detail.service.ts` (`customers/cases`, `suppliers/cases` với `groupBy` + `groupKey`). Phải trả bỏ `kgara_cases`. File riêng theo khách của 2.1.1/2.1.2 đã gộp vào và xóa. Builder theo biển số cũ giữ cho báo cáo kỳ.
  Staging chỉ đọc: phải thu 742.698.650 (xe 142 / khách 114 / đối tượng 115 nhóm), phải trả 756.105.825, đã trả 572.851.588 (xe 126 / khách 101 / đối tượng 2 nhóm); khớp builder cũ theo biển số; mọi nhóm: tổng phiếu = bảng phụ = dòng nhóm.
  Phát hiện: phải trả trên sổ nợ đang dùng đối tượng giữ chỗ `NCC_CHUA_XAC_DINH` (159 dòng) và `MG_CHUA_XAC_DINH` (32 dòng), nên gộp theo NCC chưa có nghĩa cho tới khi gán đối tượng thật. Tiếp theo 2.2.1.
- 2.2.1 Done: `DebtsAnalyticsService` đọc sổ nợ (`helpers/ledger-analytics.helper.ts`), 6 truy vấn song song, top theo `groupBy` (mặc định xe; dòng top có `groupBy`, `groupKey`, `licensePlates`). Bản cũ giữ ở `helpers/legacy-kgara-analytics.helper.ts` (@deprecated, có spec). Đối chiếu staging chỉ đọc với `groupBy=customer`: tổng, đã thu/chi, còn nợ, tuổi nợ, mốc thời gian, dự báo khớp 100%. 11 chỗ lệch đã phân loại: (1) top khách: tổng tiền và số phiếu nay tính mọi phiếu của nhóm (bản cũ chỉ phiếu còn nợ), khớp dòng ở bảng phải thu; (2) tuổi nợ lớn nhất phải trả nay chỉ tính khoản còn nợ; (3) dòng tiền chi theo tháng: bản cũ cộng dư 10.426.000 (tổng theo tháng 583.277.588 > tổng đã chi 572.851.588), bản mới khớp tổng. Tiếp theo 2.2.2.
- 2.2.2 Done: `TimeHorizonCasesService` đọc sổ nợ (`helpers/ledger-horizon.helper.ts`; mốc tính trên `d.due_base_date` qua `horizonDateSqlCondition`), top theo `groupBy` (mặc định xe, có `groupKey`). Bản cũ ở `helpers/legacy-kgara-time-horizon.helper.ts` (@deprecated, có spec). Staging chỉ đọc, 8 mốc, `groupBy=customer`: số phiếu, tổng, đã thu, còn nợ, từng phiếu và top 5 khớp 100% bản cũ; thẻ mốc analytics = tổng drawer. Jest 118 suite / 867 test (gồm `kgara-api-core/helpers`). Việc NCC phải trả (mã giữ chỗ) anh để xử lý sau. Tiếp theo 2.3.1.
- 2.3.1 Done: xuất Excel V2 đọc sổ nợ qua service danh sách (`services/debts-export-jobs.service.ts`, `export/debt-group-workbook.builder.ts`, `export/debt-export.columns.ts`); bỏ phụ thuộc `GarageDebtsExportService` V1 và bước đổi chi nhánh sang đơn vị KGara. Contract đổi: body `POST export/:kind` = query của bảng V2 (`QueryGarageDebtDto`: bộ lọc cột, `search`, `sort`, `scope`, `groupBy`, `date_from/to`); chi nhánh tùy chọn; sheet `Phai_thu` / `Phai_tra`, cột theo `groupBy`, dòng tổng SUM; tối đa 20.000 dòng/sheet. Staging chỉ đọc: file `all` theo xe 142 + 126 dòng, theo khách 114 + 101 dòng; tổng còn nợ trong file = 742.698.650 / 756.105.825. Tiếp theo 2.4.1 (smoke).
- 2.4.1 Done: smoke `erp-api/test/smoke/garage-debts-v2.smoke.mjs` cập nhật theo contract mới (groupBy 3 cách cùng tổng, `customers|suppliers/cases` tổng phiếu = bảng phụ = dòng nhóm, groupBy lạ/thiếu groupKey -> 400, nhóm không nợ -> 404, mốc thời gian = thẻ analytics, xuất `all` job COMPLETED + tải xlsx). Chạy trên API local `erp_demo`: 52 kiểm, 45 PASS. 7 FAIL không do đợt này:
  - 6 FAIL phải trả và analytics so V1: logic V2 cũ (HEAD, builder theo biển số) cũng ra 776.802.933, đúng bằng V2 mới; V1 ra 809.116.583 vì sổ nợ PAYABLE của `erp_demo` chưa đồng bộ lại từ 30/11. Phải thu khớp V1 100%. Trên staging (2.2.1) cả hai chiều đã khớp.
  - 1 FAIL `cases trang 1 cùng id và thứ tự` thuộc `cases-garage`, không đụng trong đợt này.
  - Ghi nhận: V1 analytics có `overCollected/overCollectedCount/overPaid/overPaidCount` (thu dư, chi dư); V2 trước và sau đều chưa có. Xem xét khi làm tab Tổng quan (3.2.2).
  Tiếp theo Phase 3 (3.1.1).
- 3.1.1 Done: lõi `src/v2/core/debts` sinh bằng plop `v2-core` (họ `debts`, entity `DebtGroup`) rồi viết lại cho công nợ chỉ đọc:
  - Kiểu khớp API: `DebtGroupRow` / `DebtGroupCaseRow` / `DebtGroupBreakdownRow` (`domain/types/debtGroup.types.ts`), analytics và mốc (`debtAnalytics.types.ts`).
  - Rule: `debtAging.rule.ts` (nhóm tuổi nợ 0–30/31–60/61–90/>90 cùng ranh giới API, sắc thái không xanh dương, quá hạn, tỷ lệ thanh toán), `debtGroupBy.rule.ts` (mặc định `vehicle`, `parseDebtGroupBy`, nhóm chưa gắn `case:`, phần theo bên công nợ).
  - Hợp đồng `DebtGroupApi` (list, options, cases, analytics, horizonCases), `createDebtGroupKeys` (mọi khóa dưới `base` để invalidate một lần), `DebtGroupModuleConfig` (`tableIds` theo chiều nợ).
  - Locale `v2.debts.*` VI/EN. `core.manifest.json` vẫn `exports: null` đến khi có hook UI (3.1.2).
  - Verify: vitest 4 file 22 test PASS; `type:check` PASS; eslint sạch; file lớn nhất 135 dòng; không `blue-`; audit-react-v2 không báo gì ở `core/debts`.
- 3.1.2 Done: component lõi trong `src/v2/core/debts/components/`:
  - Molecule `DebtAgingBadge` (tuổi nợ theo sắc thái), `DebtPartyAmounts` (còn nợ theo bên của chiều nợ), `DebtAgingBuckets` (4 nhóm tuổi nợ + thanh tỷ trọng, 2 cột mobile / 4 cột desktop); màu chung ở `debtTone.styles.ts`.
  - Organism `DebtKpiGrid` (còn phải thu, còn phải trả, chênh lệch; dòng phụ phát sinh + tỷ lệ), `debt-table`: `buildDebtGroupColumns` (cột đổi theo `groupBy`, cột phần theo bên theo chiều nợ, 4 cột tuổi nợ, ô tổng theo summaries; nhóm `case:` hiện "Không biển số"/"Chưa gắn"), `buildDebtCaseColumns`.
  - Fixtures `test/debts.fixtures.ts` (dữ liệu giả), story cho 4 component. Manifest khai báo `exports`.
  - Verify: vitest `src/v2/core/debts` 9 file 42 test PASS (có test khóa cột ⊆ whitelist API); `type:check` PASS; eslint sạch; file lớn nhất 152 dòng; không `blue-`; audit không báo `core/debts`.
- 3.2.1 Done: `src/v2/modules/debts-garage/api/`: `debtsGarageApi` (đúng hợp đồng `DebtGroupApi`: list/options/cases/analytics/horizonCases; phải thu → `customers`, phải trả → `suppliers`), `toDebtListParams` / `toDebtFilterParams` (body xuất Excel, không phân trang) / `toDebtHorizonParams` (một cột sắp), `debtsGarageExportApi(kind)` (`customers|suppliers|all`), `debtsGarageKeys` (base `["v2","debts-garage"]`), hook `useDebtGroupListQuery`, `useDebtGroupCasesQuery`, `useDebtsAnalyticsQuery`, `useDebtHorizonCasesQuery`.
  - Phát sinh phía API (erp-api): `GET customers|suppliers/column-options` nhận thêm `groupBy`, `scope` (trước đây luôn gợi ý theo xe dù bảng xem theo khách). Controller `optionsScope()` + spec mới; jest controllers 15 PASS; live `erp_demo`: vehicle ra biển số (128), customer ra tên khách (96), `groupBy=plate` → 400.
  - Verify web: vitest api 9 PASS; `type:check` PASS; eslint sạch; file lớn nhất 166 dòng.
- 3.2.2 Done: tab Tổng quan.
  - Lõi: `DebtHorizonGrid` (5 thẻ mốc ≤7/8–30/31–60/61–90/>90, mỗi thẻ phải thu + phải trả, bấm mở danh sách), `DebtTopList` (top theo cách gộp; tên trống thì hiện biển số; dòng thiếu `groupKey` không bấm được); locale `v2.debts.overview.*`.
  - Module: `debtsGarage.locale.ts` (`v2.debtsGarage.*`), `pages/garage-debts-list/overview/DebtsOverviewTab` (KPI + mốc + top phải thu/phải trả, báo lỗi tải; callback `onOpenHorizon`, `onOpenGroup(direction, item)` để 3.2.4 nối drawer xe), `drawers/debt-horizon-drawer` (drawer XL: tổng còn phải thu/đã thu/số phiếu + bảng server phân trang, tìm kiếm; về trang 1 khi đổi mốc).
  - Chưa làm (để sau): thu dư/chi dư (`overCollected/overPaid`) vì API V2 chưa có; dự báo 7/30 ngày và xu hướng tháng (ngoài phạm vi đợt này).
  - Verify: vitest `core/debts` + `modules/debts-garage` 15 file 64 test PASS; `type:check` PASS; eslint sạch; không `blue-`, không import V1, mọi key dịch `v2.`; file lớn nhất 166 dòng; audit không báo.
- 3.2.3 Done: trang `pages/garage-debts-list/GarageDebtsListPage` (`V2ModulePage`, tab pill, `syncUrl`): Tổng quan (dashboard) + Phải thu + Phải trả (list, server).
  - Bảng dùng `buildDebtGroupColumns` theo chiều nợ; gợi ý cột gửi kèm `groupBy`; `resetKey = groupBy` để đổi cách gộp thì về trang 1; tổng cột theo `summaries`.
  - `groupBy` giữ trong state, mặc định `vehicle`; bộ chọn "Xem theo" để đợt sau như đã chốt. Phạm vi mặc định là tất cả (không lọc `outstanding`) để tổng bảng khớp thẻ Tổng quan (có nhóm trả dư âm).
  - Bấm tên nhóm hoặc dòng top lưu `selectedGroup` (direction, groupBy, groupKey, label) để 3.2.4 mở drawer xe; drawer mốc đã nối vào `overlays`.
  - Verify: vitest `core/debts` + `modules/debts-garage` 16 file 67 test PASS (test trang: mặc định Tổng quan không gọi list; tab Phải thu gọi RECEIVABLE + summaryKeys; tab Phải trả có cột NCC/Hoa hồng, không có Bảo hiểm); `type:check` PASS; eslint sạch; không `blue-`, không import V1, key `v2.`; audit sạch. Route chưa nối (3.3.1).
- 3.2.4 Done: `drawers/debt-group-drawer` (drawer XL) mở khi bấm tên nhóm ở bảng hoặc dòng top ở Tổng quan.
  - Tải cả phải thu và phải trả cùng `groupKey` + `groupBy`; client `cases` đổi 404 (nhóm không có nợ ở chiều đó) thành rỗng với `extra: null` (hợp đồng lõi `DebtGroupCasesResult.extra` nullable).
  - Ba thẻ còn phải thu / còn phải trả / chênh lệch đứng đầu mọi tab (nội dung tab thay `children` của drawer).
  - Tab Phải thu, Phải trả: phần theo bên (`DebtPartyAmounts`) + bảng phiếu server (lọc, sắp, phân trang, dòng tổng; `summaryKeys` gửi ngay từ query đầu). Mở từ dòng phải trả thì vào tab Phải trả.
  - Tab Liên quan: lõi mới `DebtBreakdownList` cho khách hàng/bảo hiểm (phải thu) và NCC/hoa hồng (phải trả).
  - Tiêu đề dùng `debtGroupDisplayLabel` (xe không biển số hiện "Không biển số"). Tạo phiếu thu để 3.2.5.
  - Verify: vitest 18 file 74 test PASS (có ca 404 chiều trống, mở từ phải trả, tab Liên quan, bấm biển số ở trang mở drawer); `type:check` PASS; eslint sạch; không `blue-`, không import V1, key `v2.`; file lớn nhất 179 dòng; audit sạch.
- 3.2.5 Done: tạo phiếu thu từ drawer xe.
  - Phiếu thu garage gắn một vụ việc (`caseId`), nên nút "Tạo phiếu thu" nằm trên từng phiếu của tab Phải thu trong drawer; chỉ hiện khi có quyền `garage_cashflow` CREATE, phiếu có `caseId` và còn nợ > 0.
  - Modal `drawers/debt-voucher-modal` dùng `GarageCaseVoucherForm` + helper của lõi `core/cases-garage` (không import module `cases-garage`); điền sẵn phần khách còn nợ, không có thì cả phiếu.
  - API riêng của module `debtsGarageVoucherApi.create` → `POST /api/v2/cashflow-vouchers-garage` (orchestrator `debts-flow-garage`; có `caseId` thì API lấy chi nhánh theo phiếu, không cần header). Mutation `useCreateDebtVoucherMutation` invalidate `["v2","debts-garage"]` để thẻ, bảng, drawer tải lại.
  - Verify: vitest 20 file 81 test PASS (ca có/không quyền, điền sẵn, gửi đúng `caseId`, lỗi API giữ modal, invalidate); `type:check` PASS; eslint sạch; không `blue-`, không import V1/module khác; audit sạch. Chưa tạo phiếu thật trên DB (để E2E 4.1.3: tạo rồi hủy).
- 3.2.7 Done: nút gạt "Còn nợ | Tất cả".
  - Anh chốt: bảng mặc định chỉ hiện nhóm còn nợ; muốn xem phiếu đã trả hết thì chọn "Tất cả". Drawer xe không đổi, vẫn hiện mọi phiếu của xe.
  - Lõi `core/debts`: `DEBT_LIST_SCOPES`, `DebtListScope`, rule `debtListScope.rule` (`DEFAULT_DEBT_LIST_SCOPE = 'outstanding'`, `parseDebtListScope`), `buildDebtScopeFilterGroup` (nhóm lọc nhanh trong nút chế độ xem của toolbar, khóa gốc `all`), locale `v2.debts.scopeTitle`.
  - Trang: state `scope` trong hook; filter `{groupBy, scope}` gửi cho list và column-options; `resetKey = groupBy:scope` nên đổi phạm vi thì bảng về trang 1.
  - Việc kèm cho 3.2.6: xuất Excel phải gửi theo `scope` đang chọn.
  - Verify: vitest 22 file 87 test PASS (có ca mặc định Còn nợ, chọn Tất cả thì gọi lại với `scope: 'all'`); `type:check` PASS; eslint, prettier sạch; file lớn nhất 179 dòng; không `blue-`, không import V1/module khác.
- 3.2.6 Done: drawer xuất Excel.
  - Nút "Xuất Excel" trên đầu trang mở `drawers/debt-export-drawer`, dùng `V2ExportExcelDrawer` + `V2ExportConditionSection` (chế độ cố định "Theo filter hiện tại", ẩn chọn kỳ vì công nợ là số dư hiện tại) + lịch sử `useExportJobHistory` của lõi `export-jobs`.
  - Chọn file Phải thu / Phải trả / Cả hai; chọn sẵn theo tab đang mở (Tổng quan → Cả hai). Một chiều: gửi đúng bộ lọc bảng của chiều đó (từ khóa, lọc cột, sắp xếp) + `groupBy` + `scope`. Cả hai: hai bảng khác cột nên chỉ gửi `groupBy` + `scope`.
  - Danh sách cột trong file (`debtExportColumnKeys`) khớp `debt-export.columns.ts` bên API, chỉ hiển thị, không chọn. Thêm nhãn lõi `v2.debts.fields.accountKey`.
  - `debtsGarage.locale.ts` nạp kèm barrel `@/v2/core/debts` để nhãn lõi luôn được đăng ký.
  - Verify: vitest 24 file 95 test PASS (helper payload, drawer xuất một chiều và Cả hai, nút ở trang chọn sẵn Phải trả); `type:check` PASS; eslint, prettier sạch; file lớn nhất 179 dòng; không `blue-`, không import V1/module khác. Chưa chạy job xuất thật (để E2E 4.1.3).
- 3.3.1 Done: nối trang `/garage-debts-v2`, theo mẫu `/garage-opex-v2`.
  - PageKey `garage-debts-v2`: `shared/types/index.ts`, `shared/utils/pageUrl.ts` (danh sách slug V2), `core/config/appStore/constants.ts` (nhãn và breadcrumb Garage › Công nợ garage).
  - Menu: `v2ShellNavigation.config.ts` (`adminOnly`, quyền `GARAGE_DEBTS` READ, ngay dưới "Công nợ garage") và `useV2AdaptedNavSections.ts` (`canReadGarageDebts && isAdminEmail`); tab `useV2AdaptedTabs.ts`; locale `nav.items.garageDebtsV2` và `v2.nav.items.garageDebtsV2` VI/EN, nhãn "(v2)".
  - `App.tsx`: lazy `GarageDebtsV2Page` từ barrel mới `src/v2/modules/debts-garage/index.ts`, bọc `adminOnly(..., GARAGE_V2_TEST_EMAILS)` như opex v2.
  - Verify: `VITEST_ALL=1` vitest 40 file 247 test PASS (thêm ca nav admin thấy mục "(v2)" đúng href, thiếu quyền thì ẩn); `type:check` PASS; eslint sạch. Mở trang thật trên trình duyệt để ở E2E 4.1.3.
- 4.1.1 Done: QC local (2026-12-03).
  - API (`erp-api`): `type:check` PASS; jest `src/v2/modules/debts-garage src/v2/core/debts-core src/v2/modules/debts-flow-garage` 54 suite, 329 test PASS; eslint `--max-warnings=0` sạch; prettier sạch (đã format `test/smoke/garage-debts-v2.smoke.mjs`); scanner `scan-oversized-files.ts --strict` exit 0, không cảnh báo file nào của debts-garage/debts-core. Spec riêng của `SupplierDebtQueryService` đã gộp vào `customer-debt-query.service.spec.ts`.
  - Web (`erp-web`): `check:ci` (tsc + eslint toàn `src` + prettier) exit 0; `bun run test` 864 file, 4169 test PASS; `audit-react-v2.sh` không báo file nào của `modules/debts-garage`, `core/debts`. Audit chỉ báo `src/App.tsx` 767 dòng (file định tuyến V1, vượt ngưỡng từ trước, đợt này thêm 8 dòng theo mẫu opex v2; không tách trong đợt này).
- 4.1.2 Done: đối chiếu chỉ đọc trên `erp_greenway_staging` (2026-12-03, mốc từ 2026-07-01). Không ghi gì vào DB.
  - `reconcile-garage-debts-ledger.ts --target=greenway-staging` (READ ONLY + ROLLBACK): `MISMATCH 0`, `UNEXPLAINED 0`.
    - Phải thu: V1 = v2 = sổ nợ = **742.698.650**.
    - Phải trả: v2 = sổ nợ = **756.105.825**; V1 784.604.725. 59 ô lệch V1 ↔ v2 (vụ × chỉ tiêu) đều thuộc nguyên nhân đã biết (chi phí sửa đè ở v2, chiết khấu TK521, hệ quả chênh chi phí), không có lệch chưa giải thích.
  - Script tạm (scratchpad `verify-412.ts`, phiên `default_transaction_read_only=on`) gọi thẳng service của trang V2: 17/17 PASS.
    - Sổ nợ (SQL trực tiếp, cùng điều kiện `is_deleted=false`, `status<>'VOID'`, `excluded=false`) = số reconcile.
    - Bảng Phải thu và Phải trả, đủ 3 cách gộp × 2 phạm vi (Còn nợ / Tất cả): tổng còn nợ đều bằng sổ nợ. Số dòng phải thu theo xe 44 còn nợ / 142 tất cả; theo khách 38 / 114 (khớp Gate-0).
    - Thẻ Tổng quan: còn phải thu, còn phải trả = sổ nợ. Tổng 5 mốc thời gian (phải thu) = 742.698.650.
## ⏸️ Session Checkpoint — 4.1.3 E2E (2026-12-04, KINDU-2878 Done)
- Script `e2e/garage-debts-v2.e2e.mjs`, lệnh `bun run e2e:garage-debts-v2`. Chạy trên API local 10003 + web 5173 (vừa khởi động lại), DB `erp_demo` (đã kiểm `current_database()`), tài khoản `ai-test-admin`.
- Kết quả lần chạy cuối: **13/13 PASS**. Tổng quan; Phải thu mặc định Còn nợ (45 dòng) → Tất cả (144 dòng); drawer xe 71A29087; tạo phiếu thu 1.000 đ (201, còn nợ phiếu giảm đúng 1.000) rồi hủy (còn nợ trở lại 149.584.644); xuất Excel Phải thu COMPLETED, body gửi `scope`, `groupBy`; mobile 390×844 mở tab, drawer, không tràn ngang.
- Các lần chạy trước fail do selector của script (nội dung tab drawer nằm ngoài `debt-group-drawer`; tab và tìm kiếm mobile đi qua sheet). Mọi phiếu thử đã hủy (bước Z PASS ở từng lần).
- Pill "Phải thu" trên mobile tưởng bị che chữ: kiểm lại sau khi drawer mở xong 1,5 giây thì nền pill 91px = nút 91px, hiển thị đúng. Ảnh cũ chụp giữa hiệu ứng trượt 200ms của nền pill, không phải lỗi; không sửa.
- Skill `erp-e2e-playwright` đã thêm mục script.
- Tiếp theo: 4.1.4 commit/push (chờ anh duyệt).

## ⏸️ Session Checkpoint — 4.1.5 Sửa audit web (2026-12-04, KINDU-2900 Done)
- Audit `/erp-local-changes-audit`: API PASS; web FAIL ở thẻ trần, màu raw, thiếu stories. Đã sửa sau khi anh OK:
  - `V2Text`/`V2Button`/`V2Panel`/`V2EmptyState` thay thẻ trần trong `DebtTopList`, `DebtBreakdownList`, `DebtAgingBadge`, `DebtAgingBuckets`, `DebtPartyAmounts`, `DebtHorizonGrid`, `DebtKpiGrid`, `DebtGroupDrawer`, `DebtsOverviewTab`.
  - `debtTone.styles.ts` dùng token `up`/`warn`/`down`/`muted`; thêm `debtNetToneText` (export qua barrel core).
  - Stories cho 6 component module (`test/debtsGarage.story.tsx` nạp cache); export `debtGroupInitialQuery`, `debtHorizonInitialQuery` để khớp khóa cache.
  - Kiểu `SelectedDebtGroup` chuyển sang `types/debtsGarage.types.ts` (page re-export).
- Kiểm chứng: `check:ci` exit 0; `bun run test` 864 file / 4169 test PASS; E2E `garage-debts-v2` 13/13 PASS (server khởi động lại, DB `erp_demo`, phiếu thử đã hủy).
- Tiếp theo: 4.1.4 commit/push.

## ⏸️ Session Checkpoint — 4.1.4 Commit/push (2026-12-04, KINDU-2879 Done)
- erp-api `15a29f42` trên `erp-master`, CI xanh; sync `erp-greenway-staging` `68ce1267`, build + deploy elite xanh.
- erp-web `6050a9e5` (docs plan opex) + `0a6fd23b` trên `erp-master`, CI xanh; sync `erp-greenway-staging` `46ff906e`, build + deploy elite xanh.
- SKILL `debts-garage` (API cập nhật, web mới), `/sync-agents` OK (thuộc 4.2.1, làm trước commit theo Knowledge Sync Guard).
- Còn lại 4.2.1: cập nhật lộ trình tắt V1, báo trạng thái AFFiNE. Đề xuất thêm: bọc `V2PermissionGate` (GARAGE_DEBTS READ) cho trang theo mẫu commit upstream `3610327b`.

## ⏸️ Session Checkpoint — 4.1.6 + 4.2.1 (2026-12-04, KINDU-2901, KINDU-2880 Done)
- 4.1.6: `GarageDebtsListPage` và `OpexGarageListPage` bọc `V2PermissionGate` (`garage_debts` / `garage` READ). Thiếu quyền thì hiện 403, không gọi API. Test gate cho cả hai trang; vitest 5 file / 15 test PASS, tsc + eslint sạch; E2E debts 13/13, opex 10/10 (DB `erp_demo`, dữ liệu thử đã dọn).
- 4.2.1: lộ trình tắt V1 (plan `cases-garage-v2-tab-cases`, mục 3) thêm dòng công nợ garage. AFFiNE: chưa có note công nợ garage (tìm "debts", "công nợ", "garage" chỉ ra 2 note KGara/Cashflow không liên quan), nên không cập nhật; repo là nguồn chi tiết.
- Story KINDU-2858 Done. Tiếp theo: commit/push erp-web, CI, sync staging.

## ⏸️ Session Checkpoint — Story 2 "Xem theo" (2026-12-04, KINDU-2902)
- Chỉ web, API đã hỗ trợ `groupBy`. Task: 3.1.1 `DebtGroupBySelect` (core, KINDU-2903), 3.1.2 `useDebtGroupByParam` URL `?groupBy=` + đổi cách xem đóng drawer (KINDU-2904), 3.1.3 nút ở đầu trang (KINDU-2905), 4.1.1 QC (KINDU-2906), 4.2.1 tài liệu (KINDU-2907).
- Kiểm chứng: vitest `src/v2/core/debts src/v2/modules/debts-garage` 28 file / 106 test PASS; `check:ci` exit 0; E2E `garage-debts-v2-groupby` 9/9 PASS (server khởi động lại, DB `erp_demo`, chỉ đọc).
- Số đối chiếu trên `erp_demo` (Còn nợ): phải thu 739.366.690 theo cả xe/khách/đối tượng (45/39/39 dòng); phải trả 776.802.933 (74/62/1 dòng). Phải trả theo đối tượng ra 1 dòng `NCC_CHUA_XAC_DINH`: việc "phải trả theo NCC thật" còn mở.
- Lần chạy E2E đầu fail G4: drawer che nút "Xem theo" (đúng thiết kế); script sửa thành Escape rồi đổi.
- Tiếp theo: commit/push khi anh duyệt.

# Story 3: Phải trả theo NCC thật (KINDU-2908, anh chốt phương án (b') 2026-12-04)

## Gate-0 (chỉ đọc, `erp_greenway_staging`, 2026-12-04)
- 159 phiếu có phải trả. Khoản NCC = TK 331→1542 (gia công ngoài, 186.005.000, 13 NCC, có `DoiTacCoCode/Name`) + TK 152→1541 (vật tư xuất kho, 1.029.277.748, không có đối tác): khớp 159/159. Hoa hồng = TK 335→1543 (104.510.045, 20 người nhận): khớp 159/159. TK 131→521 là chiết khấu, không phải chi phí.
- Đã trả vào khoản NCC 529,6tr (523,2tr cấn trừ V1 `kgara_case_settlements`, 6,4tr phiếu chi V2). 444,4tr nằm trong phần vật tư kho; 85,1tr (46 phiếu) vượt phần vật tư. Tên người nhận phiếu chi V1 không khớp NCC 331 (0/65).
- Khóa `UQ_debts_garage_origin (source_type, source_id, direction, party_type)`: mỗi phiếu chỉ 1 khoản NCC, cần migration.
- Số dư NCC trong sổ 711,2tr, gốc trừ đã trả 685,7tr: lệch 25,5tr, kiểm ở dry-run.
- (a) bỏ vật tư kho bị loại vì ~463tr đã trả mất chỗ gắn và lệch V1.

## Phương án (b')
- Mỗi phiếu: khoản gia công theo từng NCC (331), khoản hoa hồng theo từng người nhận (335), một khoản "Vật tư kho" (phần còn lại). Tổng phải trả không đổi, khớp V1.
- Phân bổ cũ: giữ trên khoản vật tư (đổi tên từ khoản NCC cũ); phần vượt phần vật tư chuyển sang khoản gia công cùng phiếu bằng dòng đảo + phân bổ mới.

## Task (Plane)
| Task | Nội dung | Plane |
|---|---|---|
| 1.1.1 | Migration `party_key` + khóa mới (trình riêng, chạy `erp_demo` trước) | KINDU-2909 |
| 2.1.1 | Rule `payable-split` + spec | KINDU-2910 |
| 2.1.2 | `buildCaseDebtOrigins` dùng rule, void theo `party_key` + spec | KINDU-2911 |
| 2.1.3 | Script chuyển dữ liệu cũ (dry-run/`--apply`/`--confirm`), chuyển phân bổ bằng dòng đảo + integration spec | KINDU-2912 |
| 2.1.4 | List/chi tiết/xuất Excel phải trả theo Đối tượng + spec | KINDU-2913 |
| 2.2.1 | Smoke API local (`erp_demo`) | KINDU-2914 |
| 3.1.1 | Web: nhãn Vật tư kho, mã `*_CHUA_XAC_DINH` hiện chữ + test | KINDU-2915 |
| 4.1.1 | Dry-run staging: tổng phải trả/đã trả không đổi, reconcile MISMATCH 0 | KINDU-2916 |
| 4.1.2 | E2E phải trả theo Đối tượng | KINDU-2917 |
| 4.1.3 | ⛔ Commit/push, CI, sync staging | KINDU-2918 |
| 4.1.4 | ⛔ `--apply` staging rồi production | KINDU-2919 |
| 4.2.1 | SKILL, lộ trình, checkpoint | KINDU-2920 |

## ⏸️ Session Checkpoint — Story 3 (2026-12-04, KINDU-2908)
- Done: 1.1.1 migration (chạy `erp_demo`), 2.1.1–2.1.4, 2.2.1 smoke 5/5 (`test/smoke/garage-debts-payable-split.smoke.mjs`), 3.1.1, 4.1.2 E2E 11/11 (G7), 4.2.1.
- erp_demo đã `--apply --with-allocations`: 107 vụ, tổng gốc 931M và đã trả 565M không đổi; phải trả còn lại 777M → 819M do 31 vụ sinh dòng hoa hồng mới (demo chưa chạy bước tách hoa hồng như staging), không phải do tách NCC. Chạy lại 0 vụ đổi; reconcile `MISMATCH 0`. Backup `erp-api/backups/garage-payable-old-rows-2026-12-04T03-56-32-495Z.json`.
- Anh chốt: tên đối tác 331 giữ như KGara (phần lớn là loại chi phí).
- Còn: 4.1.3 commit/push (anh duyệt); deploy staging chạy migration, rồi 4.1.1 dry-run staging; 4.1.4 `--apply` staging rồi production (mỗi nơi anh duyệt). Sau deploy, vụ nào đồng bộ lại sẽ tự tách.


## ⏸️ Session Checkpoint — Story 3 hoàn tất (2026-12-04, KINDU-2908 Done)
- 4.1.3: erp-api `ab2ac235`, erp-web `10b7f54a`; fix KINDU-2943 `8cc1f159` (vụ chỉ có TK 152 ghi Vật tư kho). CI xanh, đã sync staging và production.
- Staging `--apply`: 107 vụ rồi 68 vụ (đổi nhãn); tổng không đổi, chạy lại 0 vụ, reconcile `MISMATCH 0`.
- Production `--apply --confirm=erp_greenway_production`: luồng đồng bộ KGara tự tách phần lớn sau deploy (dry-run 175 vụ → còn 52), script ghi 52 vụ; tổng phải thu 890.703.564, phải trả 908.418.833, đã thu/trả 2.487.630.095 không đổi; chạy lại 0 vụ; reconcile `MISMATCH 0`. NCC 331: 114 dòng, gốc 216.355.000, còn nợ 156.700.000; Vật tư kho 172 dòng; NCC chưa xác định 6 dòng.
- Khoản lệch 25,5M (Gate-0) = tiền chi vượt cả phần NCC (25.481.185 trên production), nằm lại ở dòng Vật tư kho theo thiết kế.
- Lưu ý vận hành: script dùng SERIALIZABLE, khi đồng bộ KGara đang chạy có thể báo `could not serialize access`; chạy lại là được (không ghi gì khi lỗi).
- erp_demo chưa chạy lại bản fix nhãn (68 dòng còn `NCC_CHUA_XAC_DINH`).
