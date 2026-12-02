# Nhập liệu phiếu dịch vụ trong drawer Garage V2: Kế Hoạch Triển Khai (erp-web)

Drawer phiếu dịch vụ V2 (`GarageCaseDetailDrawer`) hiện chỉ xem báo giá; chỉ sửa được cấu hình ERP ở cột phải. Mục tiêu: nhập liệu trực tiếp như trang KGara (header phiếu + bảng hạng mục), theo mẫu nút chuyển chế độ ở góc phải của drawer hóa đơn ("Xem trước HĐ thuần" / "Tài liệu & PDF").

Track: T1 (module đã ở V2, không migrate)
Structure: /erp-ui-structure (Phần B, src/v2) + /standardize-drawer
Consistency Check: đạt (xem bảng truy vết)
Plane: KINDU-2763 (Story 12, module `cases-garage-v2-tab-cases`, cycle "Phase: Garage Debts V2 + Kgara Cases V2"); task con KINDU-2764…2776
Repo/branch: `erp/erp-web` @ `erp-master`. API không đổi (đã đủ endpoint).

## 🔎 Tiền lệ trên Plane
- Không có việc "nhập liệu / drawer garage". Module gần nhất `[cases-garage-v2-tab-cases]` (Story 1–11, KINDU-2748…2754) · Quyết định đề xuất: tạo mới Story 12 trong module đó.

## 📝 Spec
- **Mục tiêu**: trong tab Chi tiết → "Chi tiết báo giá", góc phải có 2 nút chuyển (`V2TabBar` BUTTON_GROUP, cùng kiểu hóa đơn):
  1. **Nhập liệu** (mặc định): section header phiếu dạng lưới field + bảng hạng mục nhập trực tiếp + dòng tổng.
  2. **Xem phiếu**: phiếu báo giá hoàn chỉnh hiện tại (`GarageQuoteDocument` + cơ cấu chi phí) bọc trong `V2DrawerSection`.
- **Phạm vi**:
  - Header (chỉ field có trong DB v2): biển số, số khung, hãng/dòng xe, năm SX, mã/tên khách, tên in phiếu, mã/tên người trả, cố vấn (mã/tên), ngày BG/nhận/bắt đầu/dự kiến/hoàn thành/giao, yêu cầu, chẩn đoán.
  - Dòng: loại (PT/DV), mã SP (gợi ý `GarageItemCodeField` → điền tên, ĐVT), tên, ĐVT, SL, đơn giá, thuế suất, chiết khấu tiền, giờ công, kho; thành tiền tính tạm ở client, tổng lấy lại từ server sau khi lưu.
  - Sửa trực tiếp trên bảng: bấm "Chỉnh sửa" (nút sẵn có của drawer) → ô thành input, thêm/xóa dòng; một nút **Lưu** lưu cả cấu hình cột phải + header + dòng.
  - Phiếu KGARA_SYNC: cho sửa đè (API đã hỗ trợ). Field/dòng đã sửa đè có dấu; nút "Về giá trị KGara" cho từng dòng (`POST :id/services/:lineId/revert`) và cho header (`POST :id/revert` theo `fields`). Field khóa (mã KH nguồn, tiền công nợ, trạng thái KGara) hiển thị chỉ đọc.
- **Ngoài phạm vi**: field KGara chưa có cột (kho xuất header, môi giới, GĐ viên, NV bán hàng, chiết khấu tổng, hoa hồng, chế tài…); các nút In/Khám xe/Xuất kho…; tạo phiếu mới; đổi API/DB; mobile chỉnh dòng dạng bảng (mobile dùng danh sách thẻ chỉ xem, sửa ở desktop).
- **Tiêu chí chấp nhận**:
  - `AC-1` Góc phải view "Chi tiết báo giá" có 2 nút Nhập liệu / Xem phiếu; chỉ hiện ở view này; mặc định Nhập liệu.
  - `AC-2` Xem phiếu hiển thị đúng phiếu báo giá hiện tại, nằm trong `V2DrawerSection` thu gọn được.
  - `AC-3` Nhập liệu ở chế độ xem: header + bảng dòng + tổng đọc từ `record`, khớp số với Xem phiếu.
  - `AC-4` Chỉnh sửa → sửa header, sửa/thêm/xóa dòng; Lưu gửi đúng `PATCH :id` (chỉ field đổi), `PUT/POST/DELETE :id/services…` (chỉ dòng đổi), `PATCH :id/config`; invalidate một lần; Hủy bỏ toàn bộ bản nháp; đóng khi dirty phải xác nhận.
  - `AC-5` Phiếu KGara: ô sửa đè có dấu; về KGara theo dòng/field hoạt động; field khóa không cho sửa; lỗi 400 hiện toast.
  - `AC-6` Không quyền UPDATE → không có nút Chỉnh sửa, view Nhập liệu chỉ xem.
  - `AC-7` i18n VI/EN, không `blue-*`, mọi file `.tsx` < 180 dòng (chặn 250), có test + story cho component mới.

| AC | Task | Verification |
| :--- | :--- | :--- |
| AC-1 | 3.1.1, 3.3.1 | vitest GarageCaseDrawer.test |
| AC-2 | 3.3.2 | vitest GarageCaseDetailDrawer.test |
| AC-3 | 3.2.1, 3.2.2, 3.2.3 | vitest component tests |
| AC-4 | 1.1.1, 1.2.1, 2.1.1, 2.1.2, 3.3.3 | vitest hook/api + edit test |
| AC-5 | 1.1.1, 3.2.3, 3.3.3 | vitest test override/revert |
| AC-6 | 3.3.3 | vitest edit test (không quyền) |
| AC-7 | 4.1.1 | code-quality-audit + type check |

## ⚠️ User Review Required
- Một nút **Lưu** gom 3 nhóm request tuần tự (header → dòng → config). Không có transaction chung: nếu lỗi giữa chừng, phần đã lưu giữ nguyên, toast báo nhóm lỗi, bản nháp còn lại vẫn mở để lưu tiếp. Anh xác nhận cách này (API không có endpoint batch).
- Sửa đè phiếu KGara chỉ lưu ở v2, lần đồng bộ KGara sau không ghi đè giá trị đã sửa (theo cơ chế override hiện có).
- Không sửa mã khách trên phiếu KGara (khóa, theo quy tắc khách = tài khoản KGara + mã).

## ❓ Open Questions
- [x] Nhãn 2 nút: "Nhập liệu" / "Xem phiếu" (anh đã chốt).

## 🏛️ Thiết kế kỹ thuật

```mermaid
graph TD
  D["GarageCaseDetailDrawer (modules)"] --> S["GarageCaseDrawer (core) + leftTabExtra: V2TabBar BUTTON_GROUP"]
  S -->|QUOTE + ENTRY| E["GarageCaseEntryView (core)"]
  S -->|QUOTE + DOCUMENT| Q["V2DrawerSection > GarageQuoteDocument"]
  E --> H["GarageCaseEntryHeader (lưới field)"]
  E --> L["GarageCaseEntryLines (V2DrawerLinesTable + input)"]
  D --> X["useGarageCaseEntryEdit: draft header + lines + config"]
  X --> A["casesApi.update / addLine / replaceLine / removeLine / revert / revertLine"]
```

- **Core (`src/v2/core/cases-garage`)**:
  - `GarageCaseDrawer.type.ts`: thêm enum `GarageCaseQuoteMode { ENTRY, DOCUMENT }`, props `quoteMode`, `onQuoteModeChange`; panels thêm `entry`.
  - `GarageCaseDrawer.tsx/.tabs.tsx`: `leftTabExtra` = nút chuyển khi `detailView === QUOTE`; tab QUOTE render `panels.entry` hoặc `panels.quote` theo mode.
  - Thư mục mới `components/garage-case-entry/`: `garageCaseEntryDraft.helper.ts` (tạo draft từ record, diff → payload header + danh sách thao tác dòng, tính thành tiền tạm), `GarageCaseEntryHeader`, `GarageCaseEntryLines` (+ `.columns.ts`), `GarageCaseEntryView`, locale.
  - Ô mã SP: core không import module; dùng `LineItemCodeFieldContext` sẵn có (app ghép `GarageItemCodeField`).
- **Modules (`src/v2/modules/cases-garage`)**:
  - `api/casesApi.ts`: `update`, `addLine`, `replaceLine`, `removeLine`, `revert`, `revertLine`.
  - `api/queries/useCaseEntryMutations.ts`: hàm `saveEntry(plan)` tuần tự, `invalidateCaseData` một lần ở cuối.
  - `hooks/useGarageCaseEntryEdit.ts`: gộp với `useGarageCaseConfigEdit` thành một phiên sửa (`dirty`, `onSave`, `onCancel`), `onStart` chuyển sang QUOTE + ENTRY.
  - `useGarageCaseDrawerView.ts`: thêm `quoteMode` (mặc định ENTRY).
  - `GarageCaseDetailDrawer.panels.tsx`: panel `entry`, `quote` bọc `V2DrawerSection`.
- **Contract (API có sẵn, không đổi)**: `PATCH /api/v2/cases-garage/:id` (`UpdateCaseDto`), `POST :id/services`, `PUT :id/services/:lineId`, `DELETE :id/services/:lineId` (`CaseServiceLineDto`), `POST :id/revert` `{fields?}`, `POST :id/services/:lineId/revert`. Header kèm `x-erp-branch-id`. Quyền `GARAGE:UPDATE`.
- **State**: TanStack Query, key `casesKeys`; không thêm store. Bản nháp sống trong hook theo `caseId` (đổi phiếu thì bỏ, đã có guard `useGarageCaseGuardedSelection`).
- **Bảo mật/đồng thời**: chỉ gửi field đổi; số âm/thuế > 100 chặn ở client giống DTO; dòng đã xóa ở KGara (`externalDeletedAt`) chỉ đọc. Không có khóa lạc quan: lưu xong refetch để thấy dữ liệu mới nhất.
- **Rollback**: chỉ đổi UI; revert commit. Dữ liệu đã sửa đè về được bằng nút "Về giá trị KGara".

## 📋 Task Breakdown 3 Cấp & DoD

### Phase 1 — API client & hooks
- [x] **Task 1.1.1: casesApi thêm update/line CRUD/revert + test**
  - Web | P0 | Files: `[MODIFY]` [casesApi.ts](erp/erp-web/src/v2/modules/cases-garage/api/casesApi.ts), `[MODIFY]` [casesApi.test.ts](erp/erp-web/src/v2/modules/cases-garage/api/casesApi.test.ts); type payload dùng lại/khai báo trong `core/cases-garage/cases/garageCaseWrite.type.ts` `[NEW]`.
  - DoD: 6 hàm đúng method/path/header chi nhánh.
  - Verification: `bunx vitest run src/v2/modules/cases-garage/api/casesApi.test.ts`
- [x] **Task 1.2.1: useCaseEntryMutations (lưu tuần tự, invalidate một lần) + test**
  - Web | P0 | Files: `[NEW]` `api/queries/useCaseEntryMutations.ts` + `.test.tsx`
  - DoD: thứ tự header → xóa → sửa → thêm → config; lỗi dừng và trả nhóm lỗi.
  - Verification: `bunx vitest run src/v2/modules/cases-garage/api/queries/useCaseEntryMutations.test.tsx`

### Phase 2 — Draft & phiên sửa
- [x] **Task 2.1.1: garageCaseEntryDraft.helper (draft, diff, thành tiền tạm) + test**
  - Web | P0 | Files: `[NEW]` `core/cases-garage/components/garage-case-entry/garageCaseEntryDraft.helper.ts` + `.test.ts`
  - DoD: diff chỉ field đổi; dòng mới/xóa/sửa tách đúng; phiếu KGara bỏ field khóa.
  - Verification: `bunx vitest run src/v2/core/cases-garage/components/garage-case-entry/garageCaseEntryDraft.helper.test.ts`
- [x] **Task 2.1.2: useGarageCaseEntryEdit gộp phiên sửa config + entry + test**
  - Web | P0 | Files: `[NEW]` `modules/cases-garage/hooks/useGarageCaseEntryEdit.ts` + `.test.tsx`; `[MODIFY]` `useGarageCaseDrawerView.ts` (thêm `quoteMode`)
  - DoD: `dirty` = config hoặc entry đổi; Hủy bỏ cả hai; `onStart` chuyển QUOTE + ENTRY; không quyền → `onStart` undefined.
  - Verification: `bunx vitest related src/v2/modules/cases-garage/hooks/useGarageCaseEntryEdit.ts --run`

### Phase 3 — UI drawer
- [x] **Task 3.1.1: Vỏ drawer: enum QuoteMode, nút chuyển ở leftTabExtra + test/story**
  - Web | P0 | Files: `[MODIFY]` `GarageCaseDrawer.type.ts`, `GarageCaseDrawer.tsx`, `GarageCaseDrawer.tabs.tsx`, `GarageCaseDrawer.test.tsx`
  - DoD: nút chỉ hiện ở view QUOTE; đổi mode gọi `onQuoteModeChange`; i18n VI/EN.
  - Verification: `bunx vitest run src/v2/core/cases-garage/components/garage-case-drawer/GarageCaseDrawer.test.tsx`
- [x] **Task 3.2.1: GarageCaseEntryHeader (lưới field xem/sửa, dấu sửa đè) + story/test**
  - Web | P1 | Files: `[NEW]` `garage-case-entry/garage-case-entry-header/*`
  - DoD: dùng `V2DrawerFieldGrid`, `V2Input`, `V2DateTimePicker`; field khóa chỉ đọc khi KGara.
  - Verification: `bunx vitest run .../GarageCaseEntryHeader.test.tsx`
- [x] **Task 3.2.2: GarageCaseEntryLines (bảng nhập dòng, thêm/xóa, tổng) + story/test**
  - Web | P0 | Files: `[NEW]` `garage-case-entry/garage-case-entry-lines/*` (component + `.columns.ts`)
  - DoD: `V2DrawerLinesTable`; ô mã SP qua `LineItemCodeFieldContext`; chân bảng tổng; dòng sửa đè có dấu + nút về KGara; dòng xóa ở KGara chỉ đọc.
  - Verification: `bunx vitest run .../GarageCaseEntryLines.test.tsx`
- [x] **Task 3.2.3: GarageCaseEntryView ghép header + lines trong 2 `V2DrawerSection` + export index**
  - Web | P1 | Files: `[NEW]` `garage-case-entry/garage-case-entry-view/*`, `[MODIFY]` `core/cases-garage/index.ts`
  - Verification: `bunx vitest run .../GarageCaseEntryView.test.tsx`
- [x] **Task 3.3.1: Panels: entry + quote bọc V2DrawerSection**
  - Web | P0 | Files: `[MODIFY]` `drawers/GarageCaseDetailDrawer.panels.tsx`
  - Verification: `bunx tsc --noEmit -p tsconfig.app.json` (hoặc `bun run type:check`)
- [x] **Task 3.3.2: GarageCaseDetailDrawer nối quoteMode, phiên sửa mới, provider mã SP + test**
  - Web | P0 | Files: `[MODIFY]` `drawers/GarageCaseDetailDrawer.tsx`, `GarageCaseDetailDrawer.test.tsx`
  - DoD: file vẫn < 180 dòng (tách hook nếu cần).
  - Verification: `bunx vitest run src/v2/modules/cases-garage/drawers/GarageCaseDetailDrawer.test.tsx`
- [x] **Task 3.3.3: Test luồng sửa: lưu đủ request, Hủy, không quyền, KGara revert**
  - Web | P0 | Files: `[MODIFY]` `drawers/GarageCaseDetailDrawer.edit.test.tsx`
  - Verification: `bunx vitest run src/v2/modules/cases-garage/drawers/GarageCaseDetailDrawer.edit.test.tsx`

### Phase 4 — QC & Knowledge
- [/] **Task 4.1.1: Audit cấu trúc + type check + E2E thủ công/Playwright trên DB test**
  - QC | P0 | Lệnh: `bash .agents/skills/code-quality-audit/...audit-react-v2.sh src/v2/core/cases-garage src/v2/modules/cases-garage`, `bun run type:check`; E2E bằng tài khoản `ai-test-*`, kiểm `SELECT current_database();` trước khi ghi (DB test).
  - Commit → `git pull --rebase github-industries erp-master` → push → CI xanh.
- [x] **Task 4.2.1: Cập nhật Module Skill `garage-cases` (web) + `/sync-agents`**
  - Files: `[MODIFY]` [erp/erp-web/.agents/skills/modules/garage-cases/SKILL.md](erp/erp-web/.agents/skills/modules/garage-cases/SKILL.md)

## ⏸️ Session Checkpoint
- **Active Task**: `4.1.1` (KINDU-2775, In Progress: chỉ còn E2E)
- **Tiến độ chi tiết**: 1.1.1 → 3.3.3, 4.1.2 (fix stories theo audit), 4.2.1 Done. QC local PASS; đã commit + push erp-master.
- **Đang chặn**: E2E cần DB test (`DATABASE_URL_TEST` không còn trong `erp-api/.env`; user production không có CONNECT vào `erp_greenway_test`).
- **Hành động tiếp theo khi Resume**: có chuỗi kết nối DB test → chạy API trên DB test, thêm luồng nhập liệu vào `e2e/garage-cases-v2-writes.e2e.mjs`, chạy E2E, rồi đóng 4.1.1 và Story KINDU-2763.
