# Cases-garage V2 đợt 2: ghi cấn trừ, hóa đơn liên kết, thanh toán theo dòng, chứng từ gốc và việc tồn đợt 1

Repo `erp-api` + `erp-web` · nhánh `erp-master` · slug `cases-garage-v2-batch-2` (lưu vào `erp-web/.agents/plans/` sau OK)
Track: T2 (module V2 đã có, làm tiếp) · Structure: `/erp-api-structure` + `/erp-ui-structure` (`/standardize-drawer` cho drawer mới)
Consistency Check: đạt (bảng truy vết ở mục Spec) · Plane: Story KINDU-2615, module `cases-garage-v2-tab-cases`, cycle 2027-09-20 → 2027-10-01 (`c881ddb1`)

Anh duyệt plan ngày 2026-12-01.

## Context
Đợt 1 làm xong phần xem của V2 (`/garage-cases-v2`). Theo [parity.md mục 9](erp/erp-web/.agents/plans/cases-garage-v2-tab-cases/parity.md), V2 còn thiếu các thao tác ghi mà người dùng đang làm trên V1, cùng vài việc tồn:
- Thêm, sửa, xóa cấn trừ thu chi của phiếu. V1 gọi `POST/PATCH/DELETE kgara/cases/:id/settlements`.
- Thêm, gỡ hóa đơn liên kết, gồm cả thao tác từ sơ đồ chứng từ. V1 gọi `POST/DELETE kgara/cases/:id/linked-invoices`.
- Drawer thanh toán theo dòng: chọn giao dịch ngân hàng, phiếu thu chi hoặc hóa đơn cho một dòng phải thu hoặc phải trả. V1: `case-line-payment-drawer` dùng `GarageCaseReconciliationDrawer`, 2.284 dòng.
- Mở chứng từ gốc: chi tiết hóa đơn, PDF, giao dịch ngân hàng.
- Việc tồn đợt 1: Excel báo cáo kỳ ở tab Tổng quan; lọc và sắp cột Tuổi nợ ở tab Khách hàng; 2.2.10 (sổ nợ phải trả staging); tên chi nhánh.

Mục tiêu: người dùng làm được trên V2 mọi việc của drawer phiếu V1, số liệu giữ khớp giữa V1, V2 và sổ nợ. **Đợt này chưa tắt V1.**

## Quyết định (anh chốt 2026-12-01)
| # | Quyết định |
|---|---|
| Q1 | V2 có API và màn hình riêng, nhưng ghi vào **bảng cũ** `kgara_case_settlements`, `kgara_case_linked_invoice`, qua lớp `legacy-source/`, cùng mẫu với `legacy-case-config.mirror.ts`. Tách bảng riêng để sang plan tắt V1 |
| Q2 | Xóa cấn trừ là **xóa hẳn**, có hộp xác nhận. Trước khi xóa, ghi đủ dữ liệu dòng vào `audit_logs` (`before`) để khôi phục được bằng tay. Không đổi bảng |
| Q3 | Tên chi nhánh **giữ tên ERP** như V2. Đóng mục chênh lệch ở parity mục 7 |

## Spec
**Phạm vi:** những gì liệt kê ở Context.
**Ngoài phạm vi:**
- V2 tự đồng bộ KGara.
- Bảng cấn trừ V2 riêng.
- Tắt V1.
- Xử lý khoản xưởng hỗ trợ khách (KINDU-2613).
- Chạy trên production.

| AC | Nội dung | Task | Kiểm |
|---|---|---|---|
| AC-1 | Thêm, sửa, xóa cấn trừ tay trên V2. Sau mỗi lần ghi, số trên V2 (đã thu, còn thu, đã chi), V1 và sổ nợ khớp nhau | 2.1.1–2.1.4, 3.1.1, 3.2.1, 3.2.3 | jest (gồm integration), smoke |
| AC-2 | Cấn trừ sinh từ phiếu thu chi hoặc sao kê ngân hàng thì không sửa được trên V2. Chỉ xem, hoặc gỡ theo đúng luật của V1 | 2.1.3 | jest |
| AC-3 | Xóa có xác nhận, và audit có dòng `before` đủ field | 2.1.3, 3.2.3 | jest, smoke |
| AC-4 | Thêm hoặc gỡ hóa đơn liên kết từ tab Chứng từ và tab Tài chính. Cờ công nợ của xe OJ đổi đúng như V1 | 2.2.1, 2.2.2, 3.3.1 | jest, E2E |
| AC-5 | Thanh toán theo dòng: chọn giao dịch hoặc hóa đơn ứng viên rồi ghi đúng một lần, không trùng | 2.2.3, 3.2.2 | jest, vitest, E2E |
| AC-6 | Bấm vào hóa đơn hoặc giao dịch thì mở drawer V2 sẵn có, xem được PDF | 3.4.1 | vitest, E2E |
| AC-7 | Tab Khách hàng lọc và sắp được cột Tuổi nợ phía server | 2.3.1, 3.5.1 | jest, vitest |
| AC-8 | Tab Tổng quan xuất Excel báo cáo kỳ, tổng khớp số trên màn hình | 2.3.2, 3.5.2 | jest, mở file |
| AC-9 | 2.2.10: sổ nợ phải trả staging khớp quy tắc V2 (dry-run cho 0 thay đổi, hoặc anh duyệt ghi) | 0.1.1 | dry-run |
| AC-10 | Mọi route mới có DTO class, RBAC, phạm vi chi nhánh, SQL có tham số, ghi trong transaction có khóa | mọi task API | jest, review |
| AC-11 | Không vượt ngưỡng file (web 180/250; API theo scanner), có i18n VI/EN, dùng được trên mobile | Phase 3 | audit, vitest |

## Thiết kế
```mermaid
graph LR
  W[Web V2 drawer] -->|POST/PATCH/DELETE :id/settlements| C[CaseSettlementCommandService]
  W -->|POST/DELETE :id/linked-invoices| L[CaseLinkedInvoiceCommandService]
  C -->|transaction + khóa phiếu| M[legacy-source writer → kgara_case_settlements]
  L --> N[legacy-source writer → kgara_case_linked_invoice, cờ OJ]
  C & L --> P[CaseProjectorService.recomputeAmounts]
  C & L -->|sau commit| D[sổ nợ debts-flow-garage]
  C & L --> A[audit_logs before/after]
```

**Dùng lại:**
- `CaseProjectorService.recomputeAmounts` (`services/case-projector.service.ts`) để tính lại tiền và cảnh báo trong cùng transaction.
- Mẫu mirror một chiều trong `legacy-source/legacy-case-config.mirror.ts`.
- Bước sổ nợ sau commit theo `case-config-command.service.ts`, đã có ở đợt 1.
- Audit qua `req.beforeSnapshot`/`afterSnapshot`, như 2.3.3 đợt 1.
- Phía V1: `refreshOjDebtFlag`, `notifyLedgerProjector`, `recalculateCaseSettlementSummary` (`kgara-api-core`). Chỉ gọi qua port trong `legacy-source/`, không import thẳng ra ngoài lớp này.
- Ứng viên thanh toán: `SmartSettlementService` của V1, đi qua port.
- Web: drawer `InvoiceShapeDetailDrawer` (`v2/modules/finance-invoice/drawers/`) và `BankTransactionDetailDrawer`, `CashTransactionDetailDrawer` (`v2/modules/bank-statements/drawers/`). Ghép ở tầng `v2/app/composition/`, theo mẫu `GarageQuoteCompanyLetterhead.tsx`, vì module không được import module khác.
- Bảng, drawer, `ConfirmModal` V2 có sẵn.

**Luật ghi** (giống V1, chặt hơn):
- Chặn sửa cấn trừ có `cashflow_voucher_id`; phải sửa ở phiếu thu chi.
- Cấn trừ sao kê ngân hàng (`ON_SYSTEM`) chỉ thêm hoặc gỡ, không sửa.
- Số tiền > 0. Ngày hợp lệ. Phiếu phải thuộc chi nhánh được xem.
- Chặn ghi trùng: cùng giao dịch ngân hàng trên cùng phiếu.
- Phiếu nhập tay (không phải KGara) không có cấn trừ V1. Chặn và báo lý do.

**Rollback:**
- Không có migration.
- Mỗi lần ghi có audit `before`/`after`.
- Code: revert commit.
- Dữ liệu: khôi phục từ audit, hoặc dump trước smoke.

## Task
`J` = `bunx jest <spec>` · `V` = `bunx vitest run <file>` · `TSC` = `bunx tsc --noEmit`. Mỗi task API có spec. 

### Phase 0: Kiểm (chỉ đọc)
- [x] **0.1.1** `KINDU-2616` 2.2.10: dry-run `resync-garage-payable-costs.ts` / bước `ledger` trên `erp_greenway_staging`. Ra 0 thay đổi thì đóng. Còn lệch thì báo bảng số, chờ duyệt ghi ⛔.
  - 2026-12-01: dry-run bước `ledger` trên `erp_greenway_staging` (`current_database()` đúng, rollback): 190 vụ dựng lại, **0 vụ đổi**, phải thu 742.698.650 và phải trả 756.105.825 giữ nguyên, bất biến hoa hồng rỗng. Sổ nợ phải trả đã khớp quy tắc V2 (đã ghi qua bước `ledger` của hoa hồng 4.2.3). Không cần ghi. Log: scratchpad `b2/ledger-dry.log`.
- [x] **0.1.2** `KINDU-2617` Bảng tác động phụ của 5 route ghi V1 (tính lại tổng, sổ nợ, cờ OJ, gross-profit), ghi vào `parity.md` mục 10. Đóng mục tên chi nhánh theo Q3.
  - 2026-12-01: `parity.md` mục 10. Phát hiện: route V1 thêm/sửa/xóa cấn trừ **không** tính lại tiền `cases_garage` (chỉ tính `kgara_cases` và sổ nợ); V2 sẽ gọi `recomputeAmounts`. Drawer thanh toán theo dòng không có route riêng. Mục tên chi nhánh đã đóng.

### Phase 2: API (`erp-api/src/v2/modules/cases-garage/`)
- [ ] **2.1.1** `KINDU-2618` DTO `case-settlement.dto.ts` (tạo, sửa) và `case-linked-invoice.dto.ts`: class-validator, enum, số > 0. J.
- [ ] **2.1.2** `KINDU-2619` `legacy-source/legacy-case-settlement.writer.ts`: thêm, sửa, xóa dòng bảng cũ, gọi tính lại tổng V1. Chỉ dùng tham số. J.
- [ ] **2.1.3** `KINDU-2620` `services/case-settlement-command.service.ts`: transaction, khóa phiếu, luật ghi, `recomputeAmounts`, sổ nợ sau commit, snapshot audit. J + integration spec (ghi, sửa, xóa, hủy giữa chừng).
- [ ] **2.1.4** `KINDU-2621` `controllers/cases-garage-settlements.controller.ts`: `POST :id/settlements`, `PATCH`/`DELETE :id/settlements/:settlementId`, RBAC GARAGE create/update/delete, `@AuditLog`. J controller.
- [ ] **2.2.1** `KINDU-2622` `legacy-source/legacy-case-linked-invoice.writer.ts` + cờ OJ. J.
- [ ] **2.2.2** `KINDU-2623` `services/case-linked-invoice-command.service.ts` + route `POST :id/linked-invoices`, `DELETE :id/linked-invoices/:linkedId`. J + integration.
- [ ] **2.2.3** `KINDU-2624` `GET :id/payment-candidates?side=RECEIPT|PAYMENT&kind=bank|cash|invoice` qua port của `SmartSettlementService`. Bỏ ứng viên đã cấn trên phiếu. J.
- [ ] **2.3.1** `KINDU-2625` Cột `agingDays` trong `helpers/case-query.columns.ts` (SQL theo `debtAgeDays`, giờ VN): lọc khoảng và sắp. J, đối chiếu với `case-customer-debt.helper.ts`.
- [ ] **2.3.2** `KINDU-2626` Excel báo cáo kỳ cho `cases-dashboard-garage`: scope export mới, dùng `export-jobs` chung, số lấy từ cùng truy vấn KPI V2. J.

### Phase 3: Web (`erp-web/src/v2/`)
- [ ] **3.1.1** `KINDU-2627` API client và mutation (`modules/cases-garage/api/caseSettlementsApi.ts`, `caseLinkedInvoicesApi.ts`). Sau khi ghi thì invalidate list, detail, financial-summary, traceability. V.
- [ ] **3.2.1** `KINDU-2628` Core: form cấn trừ tay (`core/cases-garage/components/garage-case-settlement-form/`), zod, i18n. V + story.
- [ ] **3.2.2** `KINDU-2629` Core: drawer thanh toán theo dòng (`garage-case-line-payment/`), gồm 3 tab ứng viên, tổng chọn và còn lại. Tách nhỏ dưới 180 dòng mỗi file. V + story.
- [ ] **3.2.3** `KINDU-2630` Module: ghép nút thêm, sửa, xóa (`ConfirmModal`) và thanh toán theo dòng vào `garage-case-financials-panel`. Khóa nút theo quyền và theo luật AC-2. V.
- [ ] **3.3.1** `KINDU-2631` Tab Chứng từ: thêm hóa đơn (chọn từ ứng viên), gỡ có xác nhận, sơ đồ tải lại sau khi ghi. V.
- [ ] **3.4.1** `KINDU-2632` `v2/app/composition/`: mở drawer hóa đơn (PDF) và giao dịch V2 từ dòng tài chính và từ sơ đồ. V.
- [ ] **3.5.1** `KINDU-2633` Tab Khách hàng: lọc và sắp cột Tuổi nợ. V.
- [ ] **3.5.2** `KINDU-2634` Tab Tổng quan: nút và drawer xuất báo cáo kỳ, dùng lại vỏ `GarageCaseExportDrawer`. V.

### Phase 4: QC và tri thức
- [ ] **4.1.1** `KINDU-2635` TSC, eslint, jest các module, vitest cases-garage, audit cấu trúc, scanner API.
- [ ] **4.1.2** `KINDU-2636` ⛔ Smoke ghi thật trên staging (`ai-test-admin`): thêm, sửa, xóa cấn trừ và liên kết trên một phiếu thử rồi hoàn nguyên. Đối chiếu V1, V2 và sổ nợ trước và sau. Kiểm audit. Báo tên DB trước khi ghi.
- [ ] **4.1.3** `KINDU-2637` ⛔ E2E `e2e/garage-cases-v2-writes.e2e.mjs`: desktop và mobile, hoàn nguyên sau khi chạy.
- [ ] **4.2.1** `KINDU-2638` SKILL `cases-garage` (API, web), `parity.md` mục 10, `/sync-agents`, AFFiNE `[ERP] Garage KGara`, walkthrough.

**Thứ tự:** 0.1.x → 2.1 → 2.2 → 2.3 → 3.1 → 3.2 → 3.3 → 3.4 → 3.5 → 4.1 ⛔ → 4.2.

## Kiểm chứng tổng
- Mỗi task: lệnh hẹp.
- Cuối Phase 2: jest `src/v2/modules/cases-garage src/v2/modules/debts-flow-garage src/kgara-api-core`, TSC, scanner.
- Cuối đợt: smoke và E2E trên staging, rồi script bất biến `check-cases-garage-invariants` (`MISMATCH 0`, `UNEXPLAINED 0`). CI xanh sau khi anh yêu cầu push.

## Rủi ro
- Ghi qua bảng V1 nên V1 và V2 dùng chung dữ liệu: lỗi ở V2 thấy ngay trên V1. Giảm bằng integration spec và smoke có hoàn nguyên.
- Staging đang chạy code cũ: phải deploy code mới (anh duyệt sync) trước smoke 4.1.2.
- Drawer thanh toán theo dòng của V1 lớn (2.284 dòng logic). V2 chỉ làm 3 nguồn ứng viên (ngân hàng, thu chi, hóa đơn) và nhập tay. Phần lạ của V1 sẽ liệt kê ở 0.1.2, nếu có thì hỏi anh.
- Không commit hay push khi anh chưa yêu cầu.

## ⏸️ Session Checkpoint (2026-12-01 19:47)
- **Active Task**: `None`. Phase 0 xong (0.1.1 KINDU-2616 Done, 0.1.2 KINDU-2617 Done).
- **Git**: chưa commit. erp-api và erp-web còn thay đổi của hoa hồng 4.6.4 (cờ `SUPPORT_PENDING`) và tài liệu; plan này là file mới.
- **Tiếp theo khi Resume**: 2.1.1 (KINDU-2618) DTO `case-settlement.dto.ts`, `case-linked-invoice.dto.ts`.
- **Ghi chú thiết kế từ 0.1.2**: cờ OJ ghi cả `kgara_cases.exclude_from_debt` và `cases_garage` trong cùng transaction (V1 dùng `notifyCaseProjector` sau ghi); sổ nợ gọi `refreshCaseDebts` (`legacy-case-config.mirror.ts`) sau commit.
