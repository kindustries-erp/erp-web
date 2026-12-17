# Walkthrough: Personal Spreadsheets, focus/cuộn, giữ nháp, chuẩn V2

Story KINDU-3858 (liên kết KINDU-3848), Cycle 2026-W50. Chỉ `erp-web`. Chưa commit.

## Đã làm

| Yêu cầu | Thay đổi chính |
|---|---|
| Phương án 1a: bug span point-and-click | `useSpreadsheetGridPointer.ts`: span chèn được reset khi đổi ô hoặc nguồn sửa, và chỉ dùng lại khi đoạn text còn khớp. `isFormulaMode` đọc từ `editingSource`, không đọc DOM khi render. |
| Mũi tên lúc cuộn trang, lúc đổi ô | `useGridFocusScroll.ts` trả focus về lưới (`preventScroll`) khi kết thúc sửa và `scrollIntoView` ô active. Enter/Tab theo Excel (`useSpreadsheetGridKeys.ts`, `useFormulaInputKeys.ts`). Editor focus bằng `preventScroll`. Thêm `overscroll-contain`, `scroll-mt-7 scroll-ml-11`. Thanh `fx` không còn mở editor inline song song (`editingSource`). |
| Mất dữ liệu khi đổi tab | `useSpreadsheetDraft.ts` (sessionStorage, debounce 400ms, flush khi unmount/pagehide, giữ ô gõ dở), `useWorkbookUrlSync.ts` (`?id=`), `useSpreadsheetState` nhận nháp ban đầu, lịch sử tách sang `useSpreadsheetHistory.ts`. |
| Chuẩn `/erp-ui-structure`, V2 atom | Bỏ toàn bộ `<button>/<span>/<p>/<label>/<input>` trần, chỉ giữ `input type=file` ẩn (ngoại lệ M3, có chú thích). Dùng `V2Button`, `V2Text`, `V2Input`, `V2Tooltip`, `V2ToolbarIconButton`, `Checkbox` (`@/v2/shared/ui`). `aria-label` qua i18n VI/EN (`closeSheet`, `colorSwatch`, `currentBadge`, `draftSaveFailed`), bỏ chuỗi cứng "Đang mở", "trang tính". |
| Kích thước file | Mọi `.tsx`/`.hook.ts` ≤180 dòng **sau prettier**: tách `useWorkbookFileActions.ts`, `SpreadsheetGridHeaderRow.tsx`, `spreadsheetGrid.helper.ts`, `SpreadsheetToolbarButton.tsx`, `SpreadsheetNumberFormatMenu.tsx`, `FormulaSignatureCard.tsx`, `FormulaHelpContent.tsx`; helper lọc/ngày chuyển vào `spreadsheetState.helper.ts`. |

## Việc phát sinh

- KINDU-3876 (4.1.5): `eslint --fix` (prettier) làm `SpreadsheetToolbar` 323, `SpreadsheetGrid` 209, `useSpreadsheetState.hook` 192, `FormulaAssistPopover` 184 dòng; đã tách lại về ≤180.
- Sửa lint `no-useless-assignment` có sẵn ở `formula-ref-edit.helper.ts`, `spreadsheetState.helper.ts` và `formula-catalog.ts`.
- Khoảng 296 lỗi prettier có sẵn trong module (code cũ chưa format) đã được `eslint --fix` xử lý; `prettier --check` và `eslint` của module và core hiện sạch.
- Đổi so với plan: nút đóng sheet và nút lọc cột dùng `V2Button size="icon-xs"` thay vì `V2ToolbarIconButton`, vì atom này cố định 32px viền outline, quá to cho tab sheet và header cột.

## Kết quả kiểm tra (chạy ngày 09/12/2026)

- `bunx vitest run src/v2/modules/personal-spreadsheets src/v2/core/spreadsheet`: 24 file, 70 test PASS.
- `bun run type:check`: PASS.
- `bunx eslint` và `bunx prettier --check` trên module + core: sạch.
- `wc -l`: file `.tsx`/`.hook.ts` lớn nhất 180 dòng.
- Grep thẻ trần: chỉ còn `input type="file"` ở `WorkbookHeaderBar.tsx`. Không có `blue-*`.
- E2E `bun run e2e:personal-spreadsheets` (API 10001, web 5171, DB `erp_demo` đã xác nhận bằng `SELECT current_database();`): 10/10 PASS, gồm Enter rồi ArrowDown×2 tới E4 mà lưới giữ focus và `scrollY` không đổi; nháp còn sau khi rời trang rồi quay lại; F5 (đã xóa nháp) tải lại theo `?id=`; dọn workbook test.

## Lưu ý

- E2E kiểm luồng "rời trang rồi quay lại" bằng điều hướng đầy đủ (`page.goto`), nên phủ cả unmount lẫn tải lại trang. Đổi tab trong shell (không tải lại) được phủ bởi test `SpreadsheetWorkspacePage.test.tsx` (unmount rồi mount lại).
- Có sẵn trên Plane, không thuộc đợt này: KINDU-3857 (task 3.1.2 của Story 2) vẫn ở Todo dù Story 2 đã Done.
- Ngoài ngưỡng 180 vì là engine/helper `.ts` thuần: `formula-catalog.ts`, `formula-parser.ts`, `formula-functions.ts`, `spreadsheetState.helper.ts`, `workbook-evaluator.ts`, `spreadsheetShortcuts.helper.ts`.
