# UI V2 sao kê / sổ quỹ, đợt 1: xem và link hóa đơn (erp-api + erp-web)

## Context

API `api/v2/cashflow-vouchers-management` và `api/v2/cashflow-links-flow-finance` đã có trên `erp-master`, nhưng web chưa gọi tới; màn đang dùng là V1 (`bank-transactions-core`). Đợt này làm màn V2 để xem sao kê, sổ quỹ, sửa nhãn và link hóa đơn (chỉ để tra cứu, không cấn trừ), kèm cột hóa đơn và lọc "đã link / chưa link" trong bảng.

- Track: T2 (V2 chạy song song V1, V1 giữ nguyên)
- Structure: `/erp-api-structure` + `/erp-ui-structure` (Phần A, B) + `/standardize-table`, `/standardize-drawer`
- Repo / branch: `erp-api`, `erp-web` · `erp-master`. Không có migration.
- DB dev: `erp_demo` (chạy `SELECT current_database();` và báo anh trước khi ghi). API dev cổng 10003.
- Consistency Check: đạt (AC-1..AC-7 đều có task và lệnh verify)
- Plane: Story KINDU-4173, task KINDU-4174..4190 (đúng thứ tự task), module `cashflow-vouchers`, cycle Cashflow Management UI V2

## Tiền lệ trên Plane
- KINDU-4040..4044 `[cashflow-vouchers]` (API V2, module `cashflow-vouchers`): đã xong, UI để plan sau. Đề xuất: tạo Story mới trong cùng module, liên kết tiền lệ.
- `[cashflow-vouchers-garage]` KINDU-4134..4137: cùng khung bảng V2, dùng làm mẫu.

## Spec

Phạm vi: trang `/cashflow-management-v2` (chỉ admin, `ai-test-admin` khi dev), tab Sao kê ngân hàng và Sổ quỹ; drawer chi tiết; sửa nhãn; gợi ý, link, gỡ link hóa đơn; bổ sung API list; vá một chỗ ghi V1 không chiếu sang V2.

Ngoài phạm vi (đợt sau): nhập tay, import, rollback lô, hạch toán, xuất Excel, tab Tổng quan, danh mục tài khoản/sổ quỹ, cấn trừ (vẫn làm ở V1), link từ phía hóa đơn, gắn phiếu garage, sửa danh mục (category), đổi URL chính.

| AC | Nội dung | Task |
| :-- | :-- | :-- |
| AC-1 | List trả hóa đơn đã link của từng dòng (link V2 và cấn trừ V1, phân biệt `kind`) | 1.1.1, 1.1.2 |
| AC-2 | Lọc được `linkStatus` (đã/chưa link) và số hóa đơn; tổng dòng khớp bộ lọc | 1.1.1 |
| AC-3 | Đổi category ở module-config được chiếu sang V2 | 1.2.1 |
| AC-4 | Hai tab bảng: STT, lọc/sắp xếp phía server, tổng thu/chi, lọc tài khoản/sổ quỹ, tab theo quyền BANK/CASH | 2.x |
| AC-5 | Drawer xem chi tiết, sửa ghi chú, đối tác, chi nhánh, phân loại, mục đích | 3.1.x, 3.2.1 |
| AC-6 | Gợi ý, chọn tay, link, gỡ link; dòng cấn trừ V1 chỉ đọc; không đổi số dòng netoff và bút toán | 3.2.2, 3.3.1 |
| AC-7 | Web V2 mới không gọi `bank-transactions-core`; i18n vi/en; dùng được ở 390px | 4.1.x |

## Cần anh lưu ý
- Link V2 không trừ công nợ hóa đơn. Muốn cấn trừ vẫn làm ở V1.
- "Đã link" tính cả cấn trừ V1, để lọc ra đúng dòng chưa có hóa đơn nào.
- Các script chạy tay (ghi chú, netoff) vẫn ghi thẳng bảng V1; đợt này không sửa, chỉ ghi vào module skill.
- Chưa sửa 168 dòng lệch +1 ngày và 4 dòng gắn vượt tiền (dữ liệu cũ).

## Thiết kế

```mermaid
flowchart LR
  P["CashflowManagementListPage (V2ModulePage, 2 tab)"] --> T["bảng"]
  P --> D["Drawer ?open=id"]
  D --> I["Thông tin + sửa nhãn"]
  D --> L["Hóa đơn: đã link, gợi ý, chọn tay"]
  P -->|GET list, column-options, masters| M["cashflow-vouchers-management"]
  I -->|GET :id, PATCH :id| M
  L -->|suggestions, link, unlink| F["cashflow-links-flow-finance"]
```

**API (chỉ thêm trường, không phá contract)**
- Row thêm `invoices: {invoiceId, invoiceNo, serialNo, kind}[]`, nạp một truy vấn cho cả trang (như `withAccountNames`).
- Thêm cột `linkStatus` (`LINKED`/`UNLINKED`) và `invoiceNo` vào `CASHFLOW_MANAGEMENT_COLUMNS` bằng subquery SQL cố định, cùng nguồn với `LINKED_INVOICES_SQL`.

**Web**
- Lõi họ `src/v2/core/cashflow-vouchers`: phần dùng lại được (khối hóa đơn liên kết, danh sách gợi ý, tùy chọn phân loại/mục đích). Lõi không import module.
- Module mới `src/v2/modules/cashflow-vouchers-management`: api, queries, trang, drawer, locale. Viết tay theo cấu trúc `cashflow-vouchers-garage` (generator `v2-thin-module` chưa ghép được vì lõi chưa khai đủ export).
- Dùng lại: `V2ModulePage`, `V2StandardTable`, `V2StandardDrawer`, `V2InvoiceSelectionModal` (`core/invoices`), `useBusinessPartnerSelectOptionsQuery`, `useV2HasPermission`, `v2HttpClient`.
- `cashflowOptions.helper` đang nằm ở `modules/bank-statements`: chuyển phần cần dùng xuống lõi, không import chéo module.

## Task

Tên Plane `[cashflow-management-ui] X.Y.Z`. File 1–2 mỗi task (kèm spec cạnh file). Runner: Main Agent.

### Phase 1: API (`erp/erp-api`; M = `src/v2/modules/cashflow-vouchers-management`)
- [x] **1.1.1** Cột `linkStatus`, `invoiceNo` · `M/helpers/cashflow-management-columns.ts` · DoD: lọc, sort, column-options chạy; tham số hóa. Verify: `bunx jest M/services/cashflow-management-query.service.spec.ts`
- [x] **1.1.2** Row trả `invoices` · `M/services/cashflow-management-query.service.ts`, `M/dto/cashflow-management-response.dto.ts` · DoD: một truy vấn/trang, gồm LINK và NET_OFF. Verify: spec trên
- [x] **1.2.1** Chiếu category sang V2 · `src/module-config/services/module-entity-value.service.ts`, `module-config.module.ts` · DoD: nhánh `BANK_TXN` gọi `projectSafely` sau commit; app boot không vòng phụ thuộc. Verify: `bunx jest src/module-config` và `bun run type:check`

Cổng: smoke GET trên `erp_demo`, commit + push, CI xanh, rồi mới nối web vào.

### Phase 2: Web, client và bảng (`erp/erp-web/src/v2`; W = `modules/cashflow-vouchers-management`)
- [x] **2.1.1** DTO + API client · `W/api/` · Verify: `bunx tsc --noEmit`
- [x] **2.1.2** Query keys, query, mutation (sửa nhãn, link, gỡ; làm mới list và detail) · `W/api/queries`, `W/api/mutations` · Verify: vitest file spec
- [x] **2.2.1** Cột bảng và cấu hình tab · `W/components/organisms/cashflow-management-table/` · DoD: ngày, tài khoản, mã GD, diễn giải, thu, chi, số dư, đối tác, phân loại, mục đích, hóa đơn, trạng thái link, chi nhánh; không màu `blue-*`. Verify: vitest spec cột
- [x] **2.2.2** Trang 2 tab + chọn tài khoản/sổ quỹ + tổng · `W/pages/`, `W/…locale.ts` · DoD: query đồng bộ URL, tab ẩn theo quyền. Verify: test tích hợp trang
- [x] **2.2.3** Route và menu chỉ admin · `App.tsx`, config nav/breadcrumb/tab (theo mẫu `garage-cashflow-v2`) · Verify: vitest `useV2AdaptedNavSections.test.ts`

### Phase 3: Web, drawer
- [x] **3.1.1** Drawer xem + `?open=` · `W/drawers/cashflow-management-drawer/` · Verify: vitest drawer
- [x] **3.1.2** Tùy chọn phân loại/mục đích về lõi · `core/cashflow-vouchers/domain/rules/` · Verify: vitest rule
- [x] **3.2.1** Form sửa nhãn (xác nhận khi đóng nếu chưa lưu) · `W/drawers/…form` + hook · DoD: diễn giải, số tiền, ngày khóa. Verify: vitest
- [ ] **3.2.2** Khối hóa đơn liên kết (nhãn Link / Cấn trừ, gỡ có xác nhận) · `core/cashflow-vouchers/components/organisms/cashflow-invoice-links/` · Verify: vitest
- [ ] **3.3.1** Gợi ý (điểm, lý do) + chọn tay qua `V2InvoiceSelectionModal` · cùng thư mục + `W/drawers` hook · DoD: hiện lỗi backend (HĐ trạng thái 4/6). Verify: vitest

### Phase 4: QC và đồng bộ tri thức
- [ ] **4.1.1** Gate · `bun run type:check`, vitest phạm vi chạm, prettier, eslint `--max-warnings=0`, kiểm ngưỡng 180/250 dòng
- [ ] **4.1.2** E2E · `[NEW]` `e2e/cashflow-management-v2.e2e.mjs` (desktop + 390×844, tài khoản `ai-test-*`, `erp_demo`): mở bảng, lọc chưa link, link, thấy trong cột, gỡ; đếm netoff và bút toán không đổi
- [ ] **4.2.1** Module skill (web mới; api `cashflow-vouchers-management`), `/sync-agents`, walkthrough, plan lưu `.agents/plans/cashflow-management-ui-v2/`
- [ ] **4.2.2** Final Gate: commit từng repo, `git pull --rebase`, push, CI xanh (chỉ push khi anh đồng ý)

## Verification tổng
1. Smoke API `test/smoke/cashflow-vouchers-management.smoke.mjs` (mục A, C) trên cổng 10003, thêm kiểm `linkStatus` và `invoices`.
2. E2E ở 4.1.2.
3. CI GitHub xanh trên commit cuối của cả hai repo.

## Rollback
Mỗi phase một commit. API chỉ thêm trường; web ẩn bằng route chỉ admin; không đổi schema.

## Session Checkpoint
- Active Task: chưa bắt đầu · Tiếp theo: tạo item Plane, rồi 1.1.1
