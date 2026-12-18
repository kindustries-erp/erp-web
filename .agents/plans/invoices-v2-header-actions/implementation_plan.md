# Nút hành động chính + dropdown cho invoices-v2 (drawer V2 mới, gọi API V1)

Track: T2 (nối tiếp einvoice-sync-v2). Repo: `erp/erp-api` rồi `erp/erp-web`, branch `erp-master`.
Structure: /erp-ui-structure (Phần B) + /standardize-drawer + /erp-api-structure (Phần B).
Consistency Check: đạt (mỗi AC có task và verification, xem bảng dưới).
Plane: module `invoices-v2-actions`; Story KINDU-5076 (P1), 5077 (P2), 5078 (P3), 5079 (P4); Task KINDU-5080..5102. Cycle 2026-12-15 (P1), 2026-12-22 (P2–4).
Slug lưu bản chốt: `erp-web/.agents/plans/invoices-v2-header-actions/implementation_plan.md`.

## Context

- `/invoices-v2` (`src/v2/modules/invoices-finance/pages/InvoiceShapePage.tsx`) chỉ có nút "Phân loại (n)". Trang V1 `/erp-invoices` thì có nút chính "Đồng bộ" kèm dropdown: Xuất Excel, Xuất PDF, Đăng nhập Cổng Thuế, Đồng bộ & tải PDF gốc NCC (`ErpInvoicesTabHeaderSection.tsx:440`).
- Anh đã chốt:
  - Toàn bộ là component V2 mới theo chuẩn UI structure, không import gì từ `src/modules` (đúng check 1b của `/erp-ui-structure`).
  - Backend dùng cơ chế V1: route `/api/v1/erp-invoices/...`. Module V2 đã có tiền lệ gọi route V1 bằng DTO riêng (`invoice-debts`, `invoiceDebtsExportApi`).
  - Menu gồm: Đăng nhập Cổng Thuế, Đồng bộ & tải PDF gốc NCC, Xuất Excel, Xuất PDF. Không có mục "Cấu hình". Mục này trên V1 hiện cũng không chạy, vì không component nào render drawer custom fields.
  - Drawer "Đồng bộ" có hai tab, Cổng Thuế và Nhập XML. Thêm khung terminal hiện từng bước, từng hóa đơn, rõ hơn V1.
  - Nhập XML chuyển sang V2: ghi `finance_*` rồi mirror về `erp_invoices`. Lý do: route V1 `bulk-import-xml/*` (`InvoiceImportService.bulkImportMixed`) hiện chỉ ghi `erp_invoices`, nên hóa đơn nhập bằng XML không hiện trên invoices-v2.
- Hai khoảng trống ở backend:
  - SSE `portal/progress` chỉ phát sự kiện "bắt đầu HĐ X". Chưa có kết quả từng hóa đơn (thêm mới, đã có, lỗi), chưa có bước con (JSON, XML, liên kết HĐ gốc, hook), chưa có id lượt chạy.
  - Nhập XML chưa đi qua V2.
- Phụ thuộc: phần erp-api của einvoice-sync-v2 (KINDU-5037..5057) **chưa commit**. Task API ở đây làm tiếp trên nền đó.

## Thiết kế

```mermaid
flowchart LR
  BTN[V2SplitButton Đồng bộ + V2Dropdown] --> SD[InvoiceSyncDrawer: tab GDT / XML + V2SyncProgress terminal]
  BTN --> AD[GdtPortalAuthDrawer V2]
  BTN --> AV[InvoiceOriginalPdfSyncDrawer V2]
  BTN --> EX[InvoiceExportExcelDrawer: V2ExportExcelDrawer + export-jobs]
  BTN --> FX[InvoiceFileExportDrawer V2]
  SD -->|POST /api/v1/erp-invoices/portal/sync, bulk-import-xml/*| API[V1 routes ủy quyền V2]
  SD <-.SSE portal/progress (runId, stage, level).-> API
  API --> F[(finance_*)] --> M[legacy mirror] --> V1T[(erp_invoices)]
```

**Contract sự kiện tiến độ (thêm trường, không phá V1):**
- `EinvoiceSyncProgressEvent` có thêm các trường tùy chọn: `runId`, `stage` (`session|list|store|detail|xml|related|hooks|import|done`), `level` (`info|success|warn|error`), `invoiceId`, `direction`.
- `POST portal/sync` và `bulk-import-xml/*` trả thêm `runId`. Terminal chỉ hiện sự kiện của đúng `runId`, có tùy chọn xem cả cron.
- Mỗi hóa đơn phát các dòng: lưu (mới / đã có / xung đột), JSON chi tiết, XML, HĐ liên quan và gốc chuyển 4/5, lỗi kèm lý do. Đầu và cuối lượt có dòng phiên, khóa, hook và tổng kết.

**API (erp-api, module `einvoice-sync-finance`):**
- Phát sự kiện chi tiết trong `EinvoiceGdtSyncService` (syncRange, runDetails) và `EinvoiceDetailSyncService.syncOne`.
- Nhập XML lên V2:
  - Chuyển helper parse XML thuần mà `bulkImportMixed` dùng sang `v2/core/einvoice-gdt-core` (git mv, file cũ re-export, như đợt trước).
  - Mapper `xml-payload.mapper.ts` chuyển payload XML thành patch `FinanceInvoice` cùng dòng hàng.
  - Store có thêm `upsertFromXml`: khóa định danh, áp dòng hàng, gọi mirror trong cùng transaction.
  - Service mới `EinvoiceXmlImportService`: giải nén zip, tách xml/pdf, upsert, lưu R2 và registrar, ghép PDF, phát tiến độ. Kết quả giữ đúng dạng `BulkImportResult`.
  - `InvoiceImportService.bulkImportMixed` của V1 ủy quyền sang service này. Hook VinFast và phân loại tự động chạy qua `InvoiceSyncHookRegistry` với trigger mới `xml`.

**Web (erp-web, module `invoices-finance`, không import V1):**
- `api/invoiceSyncApi.ts` + `api/dtos/invoiceSync.dto.ts` gọi các route V1: `portal/sync`, `portal/bulk-download-xml`, `portal/token` (GET/POST), `portal/captcha`, `portal/login`, `original-pdf/sync-advanced`, `original-pdf/sync-status/:id`, `bulk-import-xml/buyer|seller`, `bulk-download-selected`.
- Xuất Excel: `createExportJobApi("/api/v1/erp-invoices/export/excel/background")`, cùng mẫu `invoice-debts`.
- Hook `useInvoiceSyncStream`: dùng `fetchEventSource` theo mẫu `core/export-jobs/useExportJobProgress`, lọc theo `runId` và đổi sự kiện thành dòng terminal.
- Terminal: mở rộng molecule có sẵn `V2SyncProgress`. Thêm level `warn`, nhãn bước, giờ, gom dòng theo hóa đơn, lọc Tất cả/Lỗi, copy log, tạm dừng tự cuộn. Tất cả là prop tùy chọn, nên `GarageCaseSyncDrawer` không bị ảnh hưởng.
- Drawer dựng bằng `V2StandardDrawer`, chọn file bằng `V2FileUpload`, xuất Excel bằng `V2ExportExcelDrawer`. Nút chính dùng `V2SplitButton` + `V2Dropdown` theo mẫu `GarageCashflowListPage.actions.header.tsx`.
- Chiều IN/OUT lấy theo tab đang mở (tab Tổng quan mặc định IN). Làm xong thì invalidate list `finance-invoices` và `INVOICE_TAB_STATS_QUERY_KEY`.
- Mục Thao tác chỉ hiện khi có `canUpdate`. Nhóm Tra cứu luôn hiện.
- i18n vi/en với key `v2.invoices.actions.*`, `v2.invoices.sync.*`.

## Spec

- AC-1: Header invoices-v2 có nút "Đồng bộ" và dropdown 2 nhóm (Tra cứu: Xuất Excel, Xuất PDF; Thao tác: Đăng nhập Cổng Thuế, Đồng bộ & tải PDF gốc NCC), giữ nút "Phân loại (n)".
- AC-2: Tab Cổng Thuế đồng bộ được một khoảng ngày theo chiều IN/OUT, tải lại XML được, có hiện trạng thái token. Bảng và chip tự làm mới khi xong.
- AC-3: Terminal hiện từng bước và từng hóa đơn của đúng lượt đang chạy, có lọc lỗi và copy log.
- AC-4: Tab XML nhập xml/zip/pdf. Hóa đơn nhập xong có trong `finance_invoices`, V1 khớp V2 theo id, và hiện trên invoices-v2.
- AC-5: Đăng nhập Cổng Thuế (captcha) và Đồng bộ & tải PDF gốc NCC chạy bằng drawer V2.
- AC-6: Xuất Excel (chạy nền, có lịch sử) và Xuất PDF/XML (theo dòng đang chọn hoặc khoảng ngày) chạy bằng drawer V2.
- AC-7: Module V2 không import V1 (check 1b bằng 0), file dưới 250 dòng, không `blue-*`.

| AC | Task | Verification |
| :-- | :-- | :-- |
| AC-1 | 3.5.1, 3.5.2 | vitest InvoiceHeaderActions |
| AC-2 | 2.1.1, 2.2.2, 3.2.1 | vitest drawer + E2E 4.1.2 |
| AC-3 | 1.1.1, 1.1.2, 2.2.1, 3.1.1 | jest progress, vitest stream + terminal |
| AC-4 | 1.2.1–1.3.1, 3.2.2 | jest import, smoke 1.4.1 |
| AC-5 | 3.3.1, 3.3.2 | vitest drawer |
| AC-6 | 2.1.2, 3.4.1, 3.4.2 | vitest drawer |
| AC-7 | 4.1.1 | grep 1b, scan size |

## Rủi ro

- Xuất Excel/PDF qua V1 đọc `erp_invoices`. Mirror chỉ đồng bộ các cột do Cổng Thuế quản lý, nên những gì chỉ sửa trên V2 (ví dụ phân loại) có thể chưa có trong file xuất. Em sẽ ghi rõ điều này trong skill; khi nào cần thì làm route xuất V2.
- SSE là kênh chung, có cả sự kiện của cron. Lọc theo `runId`.
- Nhập XML đổi sang V2 thì trang V1 `/erp-invoices` cũng dùng đường mới. Response giữ nguyên dạng.
- Rollback: revert commit. Dữ liệu không mất vì mirror chỉ upsert.

## Task Breakdown

**Phase 1 — API (erp-api)**
- [x] 1.1.1 Contract sự kiện mở rộng + `runId`, phát chi tiết trong `einvoice-gdt-sync.service.ts`; response `portal/sync` có `runId`. Verify: `bunx jest einvoice-gdt-sync.service`.
- [x] 1.1.2 Bước con trong `einvoice-detail-sync.service.ts` (JSON, XML, liên quan, gốc 4/5). Verify: `bunx jest einvoice-detail-sync`.
- [x] 1.2.1 Chuyển helper parse XML vào `einvoice-gdt-core` (re-export ở V1) + `xml-payload.mapper.ts` kèm spec. Verify: `bunx jest xml-payload einvoice-gdt-core`.
- [x] 1.2.2 `EinvoiceInvoiceStore.upsertFromXml` kèm mirror, có spec. Verify: `bunx jest einvoice-invoice-store`. (Thực tế: service riêng `EinvoiceXmlInvoiceStore` + helper `finance-invoice-item.writer` để store không vượt 500 dòng; mirror thêm `pdf_file_key` vào cột chỉ điền khi V1 trống.)
- [x] 1.2.3 `EinvoiceXmlImportService` (zip, pdf match, R2, registrar, tiến độ, `BulkImportResult`) kèm spec. Verify: `bunx jest einvoice-xml-import`.
- [x] 1.3.1 V1 `bulkImportMixed` ủy quyền sang V2, trigger hook `xml`, sửa registrar và spec. Verify: `bunx jest invoice-import invoice-sync-hooks`.
- [x] 1.4.1 Smoke nhập XML trên `erp_demo` (1 file thật đã tải từ đợt sync) + `verify-invoice-mirror`. Verify: smoke PASS, 0 lệch.

**Phase 2 — Web API client & hooks (`src/v2/modules/invoices-finance/api`)**
- [x] 2.1.1 `invoiceSync.dto.ts` + `invoiceSyncApi.ts` kèm test. Verify: `bunx vitest run .../invoiceSyncApi.test.ts`.
- [x] 2.1.3 (phát sinh, erp-api) `portal/sync` và `portal/bulk-download-xml` nhận `runId` (uuid) từ client. Verify: jest invoice-portal einvoice-sync-finance 82/82.
- [x] 2.1.2 `invoiceExportApi.ts` (export-jobs) + DTO. Verify: `bunx tsc --noEmit`.
- [x] 2.2.1 `useInvoiceSyncStream` (SSE, lọc runId, map dòng) kèm test. Verify: `bunx vitest run useInvoiceSyncStream`.
- [x] 2.2.2 Mutations (sync, bulk XML, login, captcha, nâng cao, nhập XML) và invalidate. Verify: `bunx vitest related ... --run`.

**Phase 3 — UI**
- [x] 3.1.1 Mở rộng `V2SyncProgress` thành terminal (level warn, nhãn bước, gom theo HĐ, lọc, copy, tự cuộn), cập nhật stories và test. Verify: `bunx vitest run v2-sync-progress`.
- [x] 3.2.1 `InvoiceSyncDrawer` tab Cổng Thuế (chiều, ngày, token, Đồng bộ, Tải lại XML, terminal). Verify: vitest drawer.
- [x] 3.2.2 Tab Nhập XML (`V2FileUpload`, danh sách file, kết quả: nhập / bỏ qua / lỗi, terminal). Verify: vitest.
- [x] 3.3.1 `GdtPortalAuthDrawer` V2 (tài khoản, mật khẩu, captcha, tải lại). Verify: vitest.
- [x] 3.3.2 `InvoiceOriginalPdfSyncDrawer` V2 (MST, khoảng ngày, poll trạng thái ra terminal). Verify: vitest.
- [x] 3.4.1 `InvoiceExportExcelDrawer` (mẫu `InvoiceDebtsExportDrawer`). Verify: vitest.
- [x] 3.4.2 `InvoiceFileExportDrawer` V2 (dòng đang chọn hoặc khoảng ngày, PDF/XML). Verify: vitest.
- [x] 3.5.1 `InvoiceHeaderActions` (V2SplitButton + V2Dropdown, gate `canUpdate`). Verify: vitest.
- [x] 3.5.2 Gắn vào `InvoiceShapePage` + state mở drawer trong `InvoiceShapePage.hook.ts` + overlays + i18n vi/en. Verify: `bunx tsc --noEmit`.

**Phase 4 — QC**
- [x] 4.1.1 Audit `/erp-ui-structure` (1b không có V1, no blue, 180/250), `bunx tsc --noEmit`; erp-api `bun run type:check` + `bunx jest src/v2 src/erp-invoices-core`.
- [x] 4.1.2 E2E Playwright trên API demo (cron tắt) + web: đồng bộ 1 ngày, xem terminal, nhập 1 XML, mở dropdown, xuất Excel. Rồi chạy `verify-invoice-mirror .env.demo`.
- [x] 4.1.3 (phát sinh) Ẩn khung Kết quả số 0 khi `portal/sync` chạy nền (`useInvoiceGdtSync` + test).
- [x] 4.2.1 Knowledge-sync: skill web `invoices-finance` (tạo nếu chưa có), skill API `einvoice-sync-finance`, `/sync-agents`, ghi AFFiNE.

## Verification end-to-end

1. erp-api: jest các spec trên, smoke nhập XML trên `erp_demo` (in `current_database()`), `verify-invoice-mirror` 0 lệch.
2. erp-web: chạy API demo port riêng, cron tắt, rồi `bun run dev`. Trên `/invoices-v2`:
   - Bấm "Đồng bộ" một ngày, thấy terminal hiện từng hóa đơn và bảng tự làm mới.
   - Nhập một file XML, hóa đơn hiện trên tab tương ứng.
   - Mở từng mục của dropdown.
3. Commit/push chỉ khi anh yêu cầu. Commit einvoice-sync-v2 (erp-api) trước rồi mới tới đợt này.

## ⏸️ Session Checkpoint
- **Active Task**: `None`
- **Tiến độ chi tiết**: Plan được OK 2026-12-17; đang tạo Plane.
- **Hành động tiếp theo khi Resume**: Task 1.1.1

## ⏸️ Session Checkpoint (2026-12-18 00:16)

- Phase 1 (API) xong: 1.1.1–1.4.1 Done trên Plane.
- Thay đổi so với plan: `upsertFromXml` nằm ở service riêng `EinvoiceXmlInvoiceStore` (store gốc sẽ vượt 500 dòng); mirror thêm `pdf_file_key` vào cột chỉ điền khi V1 trống; route `bulk-import-xml/buyer|seller` nhận field `runId` (uuid, client tạo); hook `xml`: VinFast danh mục (IN) + sổ cái theo id (IN/OUT), phân loại AI chạy nền.
- V1 `InvoiceImportService` còn 206 dòng (ủy quyền V2 + previewPdfMatch).
- Verify: jest `src/erp-invoices-core src/v2 src/vinfast-parts` 807 suites / 4948 tests PASS; tsc, eslint sạch.
- Smoke `test/smoke/einvoice-xml-import.smoke.mjs` trên erp_demo: 11/11 PASS (DUPLICATE, tạo mới + PDF, V1=V2 theo id, SSE runId, runId sai 400); HĐ giả 92966190 đã xóa mềm. `verify-invoice-mirror .env.demo`: 0 lệch, checksum khớp (9 HĐ chỉ có ở V2 là HĐ OUT đã xóa mềm của smoke khác).
- Tiếp theo: Phase 2 web (2.1.1 `invoiceSync.dto.ts` + `invoiceSyncApi.ts`).
- Chưa commit/push (cả einvoice-sync-v2 lẫn đợt này).

## ⏸️ Session Checkpoint (2026-12-18 00:27)

- Phase 2 (web API client & hooks) xong: 2.1.1, 2.1.2, 2.1.3 (phát sinh, erp-api), 2.2.1, 2.2.2 Done trên Plane.
- File mới trong `src/v2/modules/invoices-finance`: `api/dtos/invoiceSync.dto.ts`, `api/dtos/invoiceExport.dto.ts`, `api/invoiceSyncApi.ts`, `api/invoiceExportApi.ts`, `api/mutations/useInvoiceSyncMutations.ts`, `api/mutations/invalidateInvoiceLists.ts`, `api/queries/useInvoicePortalQueries.ts`, `hooks/useInvoiceSyncStream.ts` (+ helper/type), `hooks/useInvoiceExportProgress.ts`, `stores/useInvoiceExportProgressStore.ts`; kèm test.
- erp-api: `portal/sync` và `portal/bulk-download-xml` nhận `runId` (IsUUID) từ client.
- Verify: module invoices-finance 15 files / 58 tests; tsc exit 0; erp-api jest invoice-portal + einvoice-sync-finance 82/82.
- Tiếp theo: Phase 3 bắt đầu 3.1.1 mở rộng `V2SyncProgress` thành terminal.
- Chưa commit/push.

## ⏸️ Session Checkpoint (2026-12-18 05:56)

Phase 3 (UI) xong, Plane KINDU-5078 và 5094–5102 Done. Chưa commit/push.

- Terminal: `V2SyncProgress` thêm prop `terminal` (lọc Cảnh báo & lỗi, sao chép log, tạm dừng tự cuộn, gom dòng theo hóa đơn, nhãn bước, level `warn`). Prop mới đều tùy chọn; V1 và Garage không đổi.
- Drawer đồng bộ: dùng lại `InvoiceSyncDrawer` trình bày của core (V1 `/erp-invoices` cũng dùng), thêm cờ `progress.terminal`. Container V2 `drawers/invoice-sync/InvoiceSyncDrawerV2` nối API + SSE theo `runId`.
- Drawer V2 mới trong `invoices-finance/drawers/`: `portal-auth`, `original-pdf`, `export-excel`, `export-files`. Header: `pages/InvoiceShapePage.actions.header.tsx` + `InvoiceShapePage.header.overlays.tsx` + `useInvoiceHeaderOverlays.ts` (chiều và từ khóa theo `?tab=` / `<tab>.q`).
- Chuyển `gdtCaptchaSolver` (+test) sang `v2/core/invoices/domain/rules/` bằng `git mv`; V1 `utils/gdtCaptchaSolver.ts` re-export qua `@/v2/core/invoices`.
- Hook dùng chung mới `v2/shared/hooks/useV2ExportPeriod.ts` (6 module khác vẫn tự chép, chưa gom).
- Locale module `v2.invoicesSync.*` (`modules/invoices-finance/locales/invoicesSync.locale.ts`), shared `v2.syncProgress.*`.
- Bỏ phần không dùng của Phase 2: `hooks/useInvoiceExportProgress.ts`, `stores/useInvoiceExportProgressStore.ts`, hằng số SSE xuất Excel, `export_type`.
- Verify: tsc 0, eslint/prettier sạch; vitest V2 71 file/280 test, V1 bị chạm 11 file/45 test.

Tiếp theo: Phase 4 (4.1.1 audit + type-check API, 4.1.2 E2E demo, 4.2.1 knowledge-sync).

## ⏸️ Session Checkpoint (2026-12-18 06:28)

- Phase 4 xong, Plane S4 Done (4.1.1, 4.1.2, 4.1.3 phát sinh, 4.2.1).
- E2E `e2e/invoices-v2-header-actions.e2e.mjs` 12/12 PASS trên `erp_demo` (API demo 10992 cron tắt, `vite` dev 5992, `ai-test-admin`). `verify-invoice-mirror .env.demo`: khớp; 9 HĐ nháp V2 đã xóa mềm chỉ có ở V2.
- Skill: API `einvoice-sync-finance`, `erp-e2e-api-smoke`; web `erp-invoice`, `erp-e2e-playwright`; `/sync-agents` OK; AFFiNE `[ERP] erp-ops-runbook` đã nối mục.
- Đã dừng tiến trình nền của em (API demo, vite). Chưa commit/push.
- Tiếp theo: `/erp-local-changes-audit` và sửa finding.


## ⏸️ Session Checkpoint (2026-12-18 06:37) — /erp-local-changes-audit

- Story 5 (Plane) Done: 5.1.1 tách `listAndStoreRange` (API service 515 → 405 dòng), 5.2.1 `V2SyncProgressLog` dùng `V2Text` và màu kết quả/toolbar theo token, 5.2.2 thêm 8 stories.
- Verify: web tsc 0, eslint/prettier sạch, vitest 28/28; API type:check 0, jest einvoice-sync-finance 67/67 + V1 ủy quyền/core 111/111.
- Review bổ sung (code-review) có 6 nhóm finding (khóa trùng XML, không lock/unique khi nhập XML, PDF lẻ lỗi làm hỏng lượt, zip bomb + thiếu `@RequirePermissions` ở `bulk-import-xml`, drawer kẹt busy khi lỡ SSE `done`, mục thấp). Chưa sửa, chờ anh quyết.
- Chưa commit/push.
