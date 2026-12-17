# Walkthrough: tự đóng ngoặc, SUBTOTAL, Ctrl/Ctrl+Shift khi trỏ ô, copy/paste

Story KINDU-3921 (task KINDU-3922 → KINDU-3926). Chỉ erp-web, chưa commit.

## Đã làm

- **Tự đóng ngoặc**:
  - `closeOpenParens` trong `engine/formula-ref-edit.helper.ts`, gọi ở `handleCommitEdit` của page.
  - Phủ cả commit từ ô, từ thanh `fx` và Ctrl+Enter.
- **SUBTOTAL**:
  - `engine/formula-subtotal.helper.ts` (mã 1–11, 101–111) và nhánh riêng trong `workbook-evaluator.ts`.
  - Bỏ dòng bị lọc qua `engine/spreadsheet-filter.helper.ts#rowPassesFilters`; `computeVisibleRowSet` của lưới dùng chung hàm này.
  - Bỏ ô SUBTOTAL lồng.
  - Có trong catalog, nhóm Toán.
- **Ctrl / Ctrl+Shift + mũi tên khi trỏ ô**:
  - `useFormulaPointKeys` dùng `findJumpTarget`.
  - `FormulaPointBounds` nhận thêm `cells`; caller đã truyền sẵn sheet.
- **Copy/paste**:
  - Ctrl+C/X/Ctrl+Shift+V thành passthrough.
  - `useSpreadsheetGridClipboard` xử lý sự kiện native `copy`/`cut`/`paste`.
  - Clipboard nội bộ chỉ dùng khi text dán khớp nội dung vừa copy.
  - Menu chuột phải dùng `utils/writeClipboardText` (fallback `execCommand`).
  - Props lưới `onCopy`/`onCut` đổi thành `onCopyText`/`onCutDone`.

## Nguyên nhân lỗi copy/paste

Mở qua IP hoặc domain `http` thì `isSecureContext=false` và không có `navigator.clipboard`. Code cũ chặn keydown Ctrl+C rồi gọi API này, nên không ghi được gì.

## Verify (09/12/2026)

- vitest `src/v2/core/spreadsheet-core src/v2/modules/spreadsheet-personal`: 50 files, 206 tests PASS.
- `type:check`, eslint `--max-warnings=0`, prettier: sạch.
- E2E `bun run e2e:spreadsheet-personal` (API 10001, web 5171, DB `erp_demo`): PASS trên `localhost` và trên `http://192.168.100.174:5171` (origin không secure).

## Còn lại

- Chưa commit/push; AFFiNE chưa cập nhật.
- Ngoài phạm vi: Alt+= sinh SUBTOTAL khi lọc; ẩn dòng thủ công; đọc clipboard từ menu chuột phải trên `http` (vẫn toast "Dùng Ctrl+V").
