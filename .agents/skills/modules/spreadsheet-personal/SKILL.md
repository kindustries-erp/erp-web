---
name: spreadsheet-personal
description: Module Frontend V2 Bảng tính cá nhân giống Excel (/spreadsheet-personal, slug cũ /personal-spreadsheets chuyển hướng) thuộc nhóm CÁ NHÂN (sec-personal). Core họ src/v2/core/spreadsheet-core chứa engine công thức (~60 hàm gồm VLOOKUP/XLOOKUP/INDEX/MATCH/…IFS/TEXT/DATE/EDATE/SUBTOTAL), tự đóng ngoặc khi commit, copy/paste qua sự kiện clipboard native (chạy cả trên origin http), lưới, toolbar, thanh fx, menu chuột phải, tìm/thay thế, fill handle, chèn/xóa/kéo thả dòng cột (công thức tự cập nhật), ẩn/hiện dòng cột (Ctrl+9/0), gộp ô, ghi chú ô (Shift+F2), cố định dòng + cột, point mode bằng mũi tên, enum SpreadsheetShortcut/ContextAction. Module chỉ giữ API /api/v2/spreadsheet-personal, page, drawer danh sách, nháp sessionStorage (có mốc baseUpdatedAt), đồng bộ 2 tab cùng ?id= (banner bản mới, 409 hỏi Ghi đè) và V2PersonalScopeGate.
---

# Spreadsheet Personal (`erp-web`)

## 1. Kiến trúc (core theo họ)

Chiều phụ thuộc `modules/spreadsheet-personal → core/spreadsheet-core → shared`. Core không import module và không chứa chữ `personal`. Trong core, file import qua barrel nội bộ `model.ts`; bên ngoài import `@/v2/core/spreadsheet-core`.

- **Core `src/v2/core/spreadsheet-core/`**
  - `domain/enums/spreadsheet.enum.ts`: `SpreadsheetCellFormat`, `SpreadsheetCellAlign`, `SpreadsheetEditMode` (ENTER/EDIT), `SpreadsheetShortcut`, `SpreadsheetFreezeMode`, `SpreadsheetFormulaCategory`, `SpreadsheetContextTarget`, `SpreadsheetContextAction`, `SpreadsheetStructureOp`, `SpreadsheetFindScope`, `FormulaErrorCode`… Không dùng literal union.
  - `engine/`:
    - parser + `workbook-evaluator.ts`. Tham số vùng có `rows`/`cols`.
    - Hàm chia nhóm: `formula-functions.ts` (base), `formula-functions-lookup.ts`, `formula-functions-text.ts`, `formula-functions-date.ts`; kiểu giá trị trong `formula-values.helper.ts`; ngày trong `formula-date.helper.ts` (`dd/mm/yyyy`, `yyyy-mm-dd`, số serial).
    - Catalog: `formula-catalog*.ts` (+ `formula-catalog-groups.ts` cho trợ giúp theo nhóm).
    - `SUBTOTAL` do evaluator xử lý riêng (như `IFERROR`, liệt kê ở `EVALUATOR_FUNCTION_NAMES`): `formula-subtotal.helper.ts` (mã 1–11, 101–111), bỏ dòng bị lọc qua `spreadsheet-filter.helper.ts#rowPassesFilters` (lưới cũng dùng hàm này) và bỏ ô SUBTOTAL lồng.
    - `closeOpenParens` (`formula-ref-edit.helper.ts`): page gọi trong `handleCommitEdit` để tự thêm `)` còn thiếu.
    - Thao tác: `structure-edit.helper.ts` (chèn/xóa/dời `MOVE_ROWS`/`MOVE_COLS` dòng cột, viết lại tham chiếu mọi sheet, `#REF!`; dời thì remap từng đầu mút rồi lấy min/max như Excel, freeze giữ nguyên), `structure-extras.helper.ts` (dòng/cột ẩn và vùng gộp đi theo thao tác cấu trúc), `spreadsheet-fill.helper.ts` (fill handle, `fillSelectionWithRaw` cho Ctrl+Enter), `spreadsheet-layout.helper.ts` (freeze, autofit), `formula-ref-edit.helper.ts` (point mode).
    - `spreadsheet-hidden.helper.ts`: `sheet.hiddenRows`/`hiddenCols`, `setHidden` (không cho ẩn hết), `hiddenBlockAt`, `stepVisible`. `SUBTOTAL` mã 101–111 bỏ dòng ẩn tay, 1–11 vẫn tính; cả hai bỏ dòng bị lọc.
    - `spreadsheet-merge.helper.ts`: `sheet.merges` `{row,col,rowSpan,colSpan}`; `mergeRange` (xóa ô ngoài ô trên-trái, bỏ gộp giao nhau), `unmergeRange`, `mergeWouldLoseData`, `expandSelectionToMerges`, `mergeEdge`, `remapMerges` (chèn nở, xóa co, dời làm tách khối thì bỏ gộp).
    - `spreadsheet-note.helper.ts`: `cell.note` text thuần tối đa `SPREADSHEET_MAX_NOTE_LENGTH` = 1000; `setCellNote`. Sửa giá trị ô (`updateCellInSheet`) và dán nội bộ giữ/mang theo ghi chú.
  - `components/molecules/`: `spreadsheet-toolbar` (`SpreadsheetToolbarButton` active = `TONE.toolActive` + `aria-pressed`, `SpreadsheetFreezeMenu`, `SpreadsheetAlignGroup` có nút Gộp ô, `SpreadsheetMergeConfirm`), `spreadsheet-note-editor` (`SpreadsheetNoteEditor`: V2Modal + V2Textarea), `formula-bar`, `formula-assist` (`FormulaAssistFloating`: Popover portal ra body, không bị cắt trong ô), `sheet-tabs-bar`.
  - `components/organisms/`: `spreadsheet-grid` (lưới, `spreadsheetKeymap.helper.ts` + `spreadsheetShortcutActions.ts`, cột/dòng sticky khi cố định; `useSpreadsheetHeaderDrag` click/kéo header chọn cả dòng/cột, kéo khối đã chọn để dời; `spreadsheetMergeLayout.helper.ts` vẽ ô gộp bằng rowSpan/colSpan đã trừ dòng/cột không hiện; `SpreadsheetGridCellContent` vẽ tam giác ghi chú), `spreadsheet-command-bar`, `spreadsheet-context-menu` (`V2ContextMenu` có icon + phím tắt cho ô, header cột, số dòng), `spreadsheet-find-replace`.
  - `hooks/`: state, history, clipboard (`pasteTsvText(text,{valuesOnly})`), draft (nhận prefix từ module), `useFormulaInputKeys` + `useFormulaPointKeys`, edit ops (`structure`, `visibility`, `merge`, `note`, find/replace).
  - `utils/spreadsheetTone.ts`: `TONE`/`RADIUS` (khung `rounded-xl`, control `rounded-md`), màu theo token bằng `color-mix`.
- **Module `src/v2/modules/spreadsheet-personal/`**
  - `api/spreadsheetPersonalApi.ts` (`/api/v2/spreadsheet-personal`), `useSpreadsheetPersonalQueries.ts`.
  - `pages/spreadsheet-workspace/`: `SpreadsheetWorkspacePage` (bọc `V2PersonalScopeGate` + `V2PageLayout hideHeader`), `WorkspaceCommandBar`, `WorkbookFileMenu`, `WorkbookTitleGroup`, `useWorkbookServerSync` (`?id=`; luôn fetch, refetch khi `visibilitychange`; `resolveServerCopy` → keep/load/stale), `WorkbookSyncNotices` (banner bản mới + hộp Ghi đè), `useWorkbookFileActions` (lưu gửi `expectedUpdatedAt`, 409 `SPREADSHEET_STALE` mở hộp xung đột).
  - `drawers/saved-spreadsheets-drawer`.
  - `spreadsheetPersonal.config.ts`: prefix nháp `v2.spreadsheetPersonal.draft:` (đọc dự phòng key cũ `v2.personalSpreadsheets.draft:` một lần).

## 2. Bàn phím và point mode

- Chọn ô: Enter/Shift+Enter, Tab/Shift+Tab, F2 mở sửa, gõ ký tự để bắt đầu sửa (chế độ ENTER).
- Đang sửa công thức: sau `(`, `,`, toán tử hoặc ngay sau tham chiếu vừa trỏ, mũi tên chọn ô và chèn/thay tham chiếu; Shift+mũi tên mở rộng vùng; gõ ký tự khác kết thúc trỏ. Trỏ tiếp từ ô vừa trỏ chỉ khi caret còn ở cuối tham chiếu đó.
- Ctrl+mũi tên khi trỏ: nhảy tới mép vùng dữ liệu (`findJumpTarget`); Ctrl+Shift+mũi tên mở rộng vùng tới mép. Lần trỏ đầu nhảy từ ô kề ô đang sửa (`=SUM(` ở A11 + Ctrl+Shift+↑ → `A1:A10`).
- Không trỏ được: ở chế độ ENTER mũi tên commit rồi di chuyển; ở EDIT mũi tên đi caret. F2 đổi chế độ.
- Clipboard: Ctrl+C/X/V, Ctrl+Shift+V là phím passthrough (keydown không chặn). `useSpreadsheetGridClipboard` xử lý sự kiện native `copy`/`cut`/`paste` bằng `clipboardData`, vì `navigator.clipboard` không có trên origin `http` (IP LAN, domain không TLS). Dán chỉ dùng công thức nội bộ khi text dán khớp TSV vừa copy. Menu chuột phải dùng `utils/writeClipboardText` (fallback `execCommand("copy")`).
- Ẩn/hiện: Ctrl+9 / Ctrl+Shift+9 (dòng), Ctrl+0 / Ctrl+Shift+0 (cột), đọc theo `e.code` (`Digit9`/`Digit0`). Mũi tên bỏ qua dòng/cột ẩn; double-click dấu đôi trên header hiện lại.
- Ô gộp: click hoặc mũi tên vào khối thì chọn cả khối, mũi tên từ khối bước ra từ mép khối. Shift+F2 mở ghi chú.
- Alt+=: đang lọc thì sinh `=SUBTOTAL(109,…)`, không lọc thì `=SUM(…)`.
- `useSpreadsheetGridKeys` và `useSpreadsheetGridClipboard` còn được `ReconciliationSheetGrid` (`core/reconciliation`, trang đối soát garage) dùng lại từ 2026-12-31 (KINDU-7032): đổi phím hoặc tham số thì chạy cả test của lưới đó.
- Phím tắt (enum `SpreadsheetShortcut`): Ctrl+S/Z/Y/C/X/V, Ctrl+Shift+V (dán giá trị), Ctrl+D/R, Ctrl+Enter (điền cả vùng), Ctrl+B/I/U, Ctrl+5 (gạch ngang), Ctrl+Shift+1/3/4/5 (số/ngày/tiền/%), Ctrl+A, Ctrl+Space, Shift+Space, Ctrl+Shift++ (chèn cột nếu chọn cả cột, ngược lại chèn dòng), Ctrl+- (xóa cột nếu chọn cả cột, ngược lại xóa dòng), Ctrl+F/H, Ctrl+Home/End, Alt+=, Ctrl+Shift+L (lưu `filterColRange` và `filterRowEnd` khi quét vùng để chỉ lọc/sort đúng trong vùng đã quét), Ctrl+;.
- Tô viền ô: `applyBorderToRange` dùng màu mặc định `var(--foreground)`; `SpreadsheetGridRow`/`HeaderRow`/`Cell` nhường `border-r`/`border-b` lưới mặc định khi ô liền kề có border tùy chỉnh để tránh bị đè trong `border-collapse`.
- Focus trả về lưới bằng `preventScroll`; mũi tên không cuộn trang.

## 3. Menu chuột phải

`useSpreadsheetContextMenu` giữ vùng chọn nếu ô bấm nằm trong vùng, chọn cả dòng/cột khi bấm header. Mục: Cắt, Sao chép, Dán, Dán giá trị (đọc `navigator.clipboard.readText`, bị chặn thì toast `v2.spreadsheet.toast.pasteBlocked`), Chèn dòng trên/dưới, Chèn cột trái/phải, Xóa dòng/cột, Xóa nội dung/định dạng, Sắp xếp A→Z/Z→A, Lọc theo giá trị ô, Gộp ô / Hủy gộp ô (mất dữ liệu thì hỏi), Thêm/Sửa ghi chú / Xóa ghi chú; header dòng/cột có Ẩn / Hiện.

## 4. Nháp và F5

- Nháp `sessionStorage` (debounce 400ms, flush khi unmount/`pagehide`). Đóng tab trình duyệt thì mất nháp chưa lưu.
- Workbook đã lưu có `?id=<uuid>`; luôn tải `GET /api/v2/spreadsheet-personal/:id` kể cả khi có nháp. Nháp sạch thì nạp bản server mới hơn; nháp đang sửa thì hiện banner "Tải bản mới / Giữ bản của tôi". Bỏ qua refetch khi đang lưu (`useIsMutating` với `spreadsheetPersonalKeys.save`).
- Nhập/xuất `.xlsx` phía client (`utils/xlsx-structure.helper.ts`, SheetJS đọc với `cellStyles: true`) giữ dòng/cột ẩn, vùng gộp và ghi chú.

## 5. Giao diện

- Khối lệnh 2 dòng 44px, sheet bar 44px, khoảng cách tới navbar = tới footer.
- Chỉ dùng V2 atom; tooltip bằng `V2Tooltip` (kể cả lỗi công thức trên ô).
- Ngoại lệ có lý do: bảng màu hex trong `SpreadsheetStyleMenus` là dữ liệu ô do người dùng chọn; `title` trong `V2ContextMenuItemButton` dùng cho `disabledReason` (có từ trước); `table/td/th` của lưới.
- Tailwind 3 không sinh `/NN` cho màu `var(--…)`, nên dùng `TONE` (`color-mix`).

## 6. Routing

- PageKey `spreadsheet-personal`, URL `/spreadsheet-personal`, trong `sec-personal` (`personalOnly: true`).
- `LEGACY_SLUGS["personal-spreadsheets"] = "spreadsheet-personal"`.

## 7. Kiểm tra

```bash
cd erp/erp-web
bun run type:check
bunx vitest run src/v2/core/spreadsheet-core src/v2/modules/spreadsheet-personal src/v2/shared/components/molecules/v2-context-menu
bun run e2e:spreadsheet-personal
```

E2E (`e2e/spreadsheet-personal.e2e.mjs` + `e2e/spreadsheet-personal-ops.mjs`) kiểm:
- URL cũ chuyển hướng, layout 44px và khoảng cách đều, vùng quét, lưới dark.
- Số kiểu VN, `=SUM`, autocomplete + kéo chọn vùng, Ctrl+R/D/Arrow, Enter rồi mũi tên không cuộn.
- Nháp còn sau khi rời trang, lưu, F5 tải qua route mới, xuất `.xlsx`.
- Gợi ý hàm hiển thị trong viewport + Tab ↓ ↓ Shift+↓, fill handle 1,2→3,4, Ctrl+H thay tất cả, VLOOKUP, nút In đậm active khác nút thường, menu chuột phải chèn dòng làm dời công thức.
- `e2e/spreadsheet-personal-fixes.mjs`: Enter tự đóng ngoặc, `=SUM(` + Ctrl+Shift+↑, Ctrl+C/V dời công thức và Ctrl+Shift+V dán giá trị, SUBTOTAL giảm khi lọc. Chạy thêm với `E2E_WEB_URL=http://<IP LAN>:5171` để kiểm clipboard trên origin không secure.
- `e2e/spreadsheet-personal-story7.mjs`: Alt+= khi lọc ra `SUBTOTAL(109`, hai tab cùng `?id=` (reload thấy bản mới, lưu bản cũ 409 hỏi Ghi đè), kéo header dòng 2 xuống dưới dòng 4 (`=SUM(A1:A2)` → `=SUM(A1:A4)`), Ctrl+9 / Ctrl+Shift+9 với SUBTOTAL 9 và 109, gộp G1:H2, ghi chú qua menu, lưu + tải lại còn gộp và ghi chú.
- Dọn dữ liệu test.
