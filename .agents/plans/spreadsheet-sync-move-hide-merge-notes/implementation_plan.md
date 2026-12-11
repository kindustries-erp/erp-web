# Spreadsheet Story 7: đồng bộ 2 tab, kéo thả hàng/cột, ẩn/hiện, gộp ô, ghi chú, Alt+= SUBTOTAL

Track: API + UI (`erp-api` → `erp-web`). Không có migration: `sheets` lưu JSON, chỉ mở rộng DTO.
Structure: `/erp-api-structure` (v2 module + core `spreadsheet-core` API), `/erp-ui-structure` (core `spreadsheet-core` web, ≤180 dòng, test co-located, i18n VI/EN, không `blue-*`).
Plane: Story `[spreadsheet-personal] 7. Đồng bộ 2 tab, kéo thả hàng/cột, ẩn/hiện, gộp ô, ghi chú`, liên kết `KINDU-3921`, Module `personal-spreadsheets`.

## Context

Anh yêu cầu:
1. **Fix:** mở 2 URL cùng `?id=`, lưu ở URL 1, rồi reload URL 2 thì URL 2 vẫn hiện dữ liệu cũ.
2. **Mới:** kéo thả hàng, cột; công thức phải tự cập nhật theo.
3. **Enhance:** làm nốt các mục còn treo. Anh chọn đủ 4 mục:
   - ẩn/hiện dòng, cột (có phím tắt như Excel);
   - Alt+= sinh `SUBTOTAL` khi đang lọc;
   - gộp ô;
   - ghi chú trong ô.

Quyết định của anh:
- Xung đột: **hỏi khi lưu**, có kiểm tra `updatedAt` ở API (409).
- Kéo thả: **kéo header**.

### Nguyên nhân lỗi 2 tab (đã kiểm chứng trong code)

- Nháp nằm trong `sessionStorage`. Reload vẫn giữ nháp, kể cả khi tab 2 không sửa gì (`isDirty=false`).
- `useSpreadsheetPersonalInitialDraft` khôi phục nháp khi `draft.workbookId === urlId`.
- Sau đó `useWorkbookUrlSync` đặt `fetchId = restoredFromDraft ? null : urlId`, nên **không gọi server nữa**. Tab 2 cứ thế hiện nháp cũ mãi.
- Nháp không lưu mốc `updatedAt` của server, nên không biết server đã có bản mới hơn.
- Khi lưu, API `update` ghi đè không điều kiện, nên tab cũ có thể đè mất bản mới.

## 🔎 Tiền lệ trên Plane

- `KINDU-3921` (Story 6) và `KINDU-3887` (Story 5): Done, code chưa commit.
- Đề xuất: tạo Story 7 liên kết `KINDU-3921`, cùng Module. Cycle: dùng cycle hiện hành không chồng lấn (kiểm lại sau `OK`).

## 📝 Spec

**Out-of-Scope:**
- Đồng bộ realtime giữa các tab.
- Tự lưu lên server.
- Copy/paste không mang theo vùng gộp ô (chỉ mang giá trị, style và ghi chú).
- Kéo vùng ô để di chuyển.
- Ghi chú có định dạng (chỉ text thuần).

| AC | Mô tả | Task |
|---|---|---|
| AC-1 | **Đồng bộ 2 tab:**<br>• Tab không có thay đổi chưa lưu: reload hoặc quay lại tab trình duyệt (`visibilitychange`) thì tự tải bản mới nhất từ server.<br>• Tab có nháp chưa lưu, server có bản mới hơn: giữ nháp, hiện banner "Có phiên bản mới hơn trên server" với hai nút Tải bản mới / Giữ bản của tôi.<br>• Bấm Lưu khi server đã đổi: API trả 409, UI hỏi Ghi đè / Tải bản mới / Hủy. | 2.1.1, 3.1.1 |
| AC-2 | **Kéo thả hàng, cột:**<br>• Click số dòng hoặc chữ cột để chọn cả dòng/cột; Shift+click hoặc kéo trên header để chọn nhiều.<br>• Kéo header đã chọn sang chỗ khác, có vạch báo chỗ thả.<br>• Dữ liệu, style, độ cao/rộng, ẩn, gộp, ghi chú đi theo.<br>• Công thức ở mọi sheet tham chiếu tới ô bị dời được cập nhật (giống Excel).<br>• Undo một bước. | 3.2.1, 3.2.2 |
| AC-3 | **Ẩn/hiện dòng, cột:**<br>• Menu chuột phải trên header: Ẩn / Hiện.<br>• Phím tắt Excel: Ctrl+9 ẩn dòng, Ctrl+Shift+9 hiện dòng, Ctrl+0 ẩn cột, Ctrl+Shift+0 hiện cột.<br>• Header có dấu ở chỗ bị ẩn; double-click vào dấu đó thì hiện lại.<br>• Mũi tên và Ctrl+mũi tên bỏ qua dòng/cột ẩn.<br>• `SUBTOTAL` 101–111 bỏ dòng ẩn tay; 1–11 vẫn tính dòng ẩn tay. Cả hai đều bỏ dòng bị lọc.<br>• Lưu server và xuất `.xlsx` giữ trạng thái ẩn. | 2.1.2, 3.3.1, 3.6.1 |
| AC-4 | **Alt+=:** khi sheet đang lọc thì sinh `=SUBTOTAL(109,…)`, không lọc thì vẫn sinh `=SUM(…)`. | 3.3.2 |
| AC-5 | **Gộp ô:**<br>• Nút toolbar và menu chuột phải: Gộp ô / Hủy gộp.<br>• Nếu có ô khác ô trên-trái chứa dữ liệu thì hỏi trước, chỉ giữ giá trị ô trên-trái.<br>• Ô gộp hiển thị một khối. Chọn hoặc click vào bất kỳ phần nào thì chọn cả khối; mũi tên nhảy qua khối.<br>• Chèn, xóa, kéo dòng/cột thì vùng gộp co giãn theo.<br>• Lưu server, xuất/nhập `.xlsx` giữ vùng gộp. | 2.1.2, 3.4.1, 3.4.2, 3.6.1 |
| AC-6 | **Ghi chú:**<br>• Menu chuột phải hoặc Shift+F2: Thêm/Sửa ghi chú, và Xóa ghi chú.<br>• Ô có ghi chú hiện tam giác ở góc trên phải; hover thì xem nội dung.<br>• Ghi chú tối đa 1000 ký tự, đi theo ô khi copy/paste và khi kéo dòng/cột.<br>• Lưu server, xuất/nhập `.xlsx` giữ ghi chú. | 2.1.2, 3.5.1, 3.6.1 |

## 🏛️ Thiết kế kỹ thuật

### API (`erp-api`)

**2.1.1 Kiểm tra `updatedAt` khi cập nhật**
- `UpdateSpreadsheetPersonalDto` thêm `@IsOptional() @IsISO8601() expectedUpdatedAt?: string`. Không đưa field này vào `toSpreadsheetEntityFields`.
- Trong `spreadsheet-personal-command.service.ts#update`: nếu có `expectedUpdatedAt` mà khác `entity.updatedAt` (so theo mili giây) thì ném `ConflictException` với `{ code: "SPREADSHEET_STALE", updatedAt }`.
- Không gửi field này thì giữ hành vi cũ, nên backward-compatible.

**2.1.2 Mở rộng DTO sheet và engine xlsx**
- `core/spreadsheet-core/dto/spreadsheet-sheet.dto.ts`:
  - `hiddenRows?: number[]`, `hiddenCols?: number[]`: `@IsInt({each}) @Min(0)`, tối đa 500/52 phần tử.
  - `merges?: SpreadsheetMergeDto[]`, với `row`, `col`, `rowSpan≥1`, `colSpan≥1`.
  - Cell thêm `note?: string` (`@MaxLength(1000)`). Validate cell đang dùng `type: Object`, nên kiểm thêm validator hoặc helper hiện có.
- `engines/spreadsheet-xlsx.engine.ts`:
  - `row.hidden` và `column.hidden`.
  - `worksheet.mergeCells(...)`.
  - `cell.note`.
  - Spec cập nhật.
- Đồng bộ type ở `types/spreadsheet-sheet.types.ts`.

### UI (`erp-web`, core `spreadsheet-core` + module `spreadsheet-personal`)

**3.1.1 Đồng bộ 2 tab**
- `SpreadsheetDraft` thêm `baseUpdatedAt: string | null`. State workbook giữ `serverUpdatedAt`; giá trị này được set khi load và khi lưu thành công.
- `useWorkbookUrlSync`: luôn fetch khi có `urlId`, kể cả đã khôi phục nháp. Khi có dữ liệu:
  - Không có nháp, hoặc nháp `!isDirty`: nếu `updatedAt` khác thì `loadWorkbook(server)`.
  - Nháp dirty và `server.updatedAt > baseUpdatedAt`: set `staleServer = detail`, hiện banner.
- Hook mới `useWorkbookStaleCheck`: khi `visibilitychange` sang visible thì `refetch` và áp cùng quy tắc trên.
- Banner (V2 atom, i18n) đặt dưới thanh lệnh. Hai nút gọi `loadWorkbook(staleServer)` hoặc bỏ qua; bỏ qua thì giữ mốc mới để Lưu sau đó ghi đè có chủ ý.
- `useWorkbookFileActions.handleSave` gửi `expectedUpdatedAt`. Bắt 409 thì mở `V2ConfirmModal` với Ghi đè (gửi lại không kèm mốc) / Tải bản mới / Hủy.

**3.2.1 Engine di chuyển dòng/cột**
- `SpreadsheetStructureOp` thêm `MOVE_ROWS` và `MOVE_COLS`. `SpreadsheetStructureChange` thêm `to?: number` (chỗ chèn theo chỉ số gốc).
- `remapIndex` cho move là hoán vị: khối `[index, index+count)` chuyển tới `to`, phần ở giữa dời ngược lại.
- `rewriteFormulaForStructure` cho move:
  - Mỗi đầu mút tham chiếu remap riêng rồi sắp lại min/max.
  - Không sinh `#REF!`.
  - Tham chiếu tuyệt đối `$` cũng dời, như insert/delete hiện tại.
- `applyStructureChange` dùng chung `moveCells`, `remapKeyed` (độ cao/rộng, filter cột), cộng remap `hiddenRows/Cols` và `merges`. Freeze giữ nguyên.
- `canApplyStructureChange`: `to` không nằm trong khối nguồn.

**3.2.2 Chọn header và kéo thả**
- Hook mới `useSpreadsheetHeaderDrag.ts` trong grid, nhận mousedown từ `SpreadsheetGridHeaderRow` và từ ô số dòng (`SpreadsheetGridRow`):
  - Mousedown vào header chưa chọn: chọn cả dòng/cột. Shift thì mở rộng; kéo thì chọn nhiều.
  - Mousedown vào header đang chọn trọn dòng/cột: vào chế độ kéo. Tính chỗ thả theo `data-row-header`/`data-col-header` dưới con trỏ, hiện vạch báo (class `TONE`).
  - Thả chuột: `structure.moveRows(to)` hoặc `moveCols(to)`, rồi chọn lại khối ở vị trí mới.
- `useSpreadsheetStructureOps` thêm `moveRows(to)` và `moveCols(to)`, gọi qua `commitSheets` nên undo một bước.
- Cursor `grab`/`grabbing`. Esc trong lúc kéo thì hủy.

**3.3.1 Ẩn/hiện**
- `SpreadsheetSheet` thêm `hiddenRows?: number[]` và `hiddenCols?: number[]`.
- Helper thuần mới `engine/spreadsheet-hidden.helper.ts`: `hideRows`, `unhideRows`, `isRowHidden`, `nextVisibleIndex`.
- `computeVisibleRowSet` loại thêm `hiddenRows`. Lưới bỏ cột ẩn ở header và từng dòng.
- Header vẽ dấu đôi ở mép chỗ bị ẩn; double-click dấu đó thì hiện lại.
- Điều hướng (`spreadsheetShortcuts.helper`, `findJumpTarget`, point mode) bỏ qua dòng/cột ẩn.
- `structure-edit.helper` remap mảng ẩn khi chèn, xóa hoặc dời.
- Keymap thêm `HIDE_ROWS`, `UNHIDE_ROWS`, `HIDE_COLS`, `UNHIDE_COLS`:
  - So theo `e.code` `Digit9`/`Digit0`, vì Shift+9 cho `e.key="("`.
  - Có `preventDefault`, để Ctrl+0 không reset zoom trình duyệt.
- Menu chuột phải thêm Ẩn/Hiện dòng và cột theo vùng chọn.
- `SUBTOTAL`:
  - `resolveRefArg` subtotal mode nhận cờ `skipManualHidden` (mã > 100).
  - Bỏ ô ở cột ẩn thì không cần, vì Excel cũng không bỏ cột ẩn.

**3.3.2 Alt+= sinh SUBTOTAL**
- `buildAutoSumForCell(sheet, cell)`: khi `hasActiveColumnFilters(sheet)` thì trả `=SUBTOTAL(109,<range>)`.

**3.4.1 Gộp ô, phần model và engine**
- `SpreadsheetSheet.merges?: SpreadsheetMerge[]`, với `SpreadsheetMerge = { row, col, rowSpan, colSpan }`.
- Helper thuần mới `engine/spreadsheet-merge.helper.ts`:
  - `findMergeAt`, `expandSelectionToMerges`.
  - `mergeRange` (bỏ các merge giao nhau, xóa ô không phải trên-trái), `unmergeRange`.
  - `remapMerges(merges, change)`: insert trong khối thì nở, delete thì co, hết thì bỏ; move thì dời cả khối nếu khối nằm trọn trong vùng dời.

**3.4.2 Gộp ô, phần render và tương tác**
- `SpreadsheetGridRow`: ô anchor có `rowSpan`/`colSpan` (đã trừ dòng, cột ẩn); ô bị phủ thì không render.
- Chọn vùng hoặc click ô bị phủ: `expandSelectionToMerges`. Mũi tên từ trong khối nhảy ra ngoài khối.
- Toolbar thêm nút Gộp ô (icon và tooltip). Menu chuột phải có Gộp / Hủy gộp. Nếu mất dữ liệu thì xác nhận bằng `V2ConfirmModal`.

**3.5.1 Ghi chú**
- `CellRawData.note?: string`.
- Ô có note: tam giác góc dùng token `TONE`. Hover thì hiện `V2Tooltip` hoặc popover chứa nội dung.
- Menu chuột phải có Thêm/Sửa ghi chú và Xóa ghi chú. Phím tắt `Shift+F2` (keymap `EDIT_NOTE`).
- Editor là popover nhỏ, gồm textarea V2, Lưu và Hủy, `maxLength 1000`.
- `buildSelectionClip` và paste mang theo `note`. `updateCellInSheet` giữ note khi sửa giá trị.

**3.6.1 Nhập/xuất xlsx phía client**
- `utils/xlsx-client.helper.ts` (SheetJS):
  - Nhập: đọc `!merges`, `!rows[i].hidden`, `!cols[i].hidden`, `cell.c` (note).
  - Fallback xuất: ghi lại các trường đó.

### Tách file
Các file đang gần ngưỡng: `useSpreadsheetState.hook.ts` 177 dòng, `SpreadsheetGridCell.tsx` 171, `useSpreadsheetGridPointer.ts` 159, `structure-edit.helper.ts` 159. Logic mới đặt ở hook hoặc helper riêng; nếu vượt 180 dòng thì tách trước khi thêm.

## 📋 Task Breakdown & DoD

Mỗi task: test thu hẹp + type-check + giới hạn dòng.

### Phase 1: DB
- Không có migration. `sheets` là cột JSON; field mới chỉ thêm qua DTO. Bản ghi cũ không có field thì vẫn hợp lệ.

### Phase 2: API (`erp-api`)
- [ ] **2.1.1 `expectedUpdatedAt` → 409**
  - Verify: spec command service (khớp mốc thì lưu; lệch mốc thì 409; không gửi mốc thì lưu như cũ) và spec DTO.
- [ ] **2.1.2 DTO sheet và xlsx engine: ẩn, gộp, ghi chú**
  - Verify: spec DTO (hợp lệ, vượt giới hạn, note > 1000 ký tự) và spec engine (`hidden`, `isMerged`, `note` trong file xuất).
  - `bunx jest` thu hẹp, `bun run type:check`.

### Phase 3: UI (`erp-web`)
- [ ] **3.1.1 Đồng bộ 2 tab: nháp có mốc, banner, 409 khi lưu**
  - Verify: test `useWorkbookUrlSync` (nháp sạch nhưng server mới thì load server; nháp dirty thì hiện banner); test `useWorkbookFileActions` (409 mở confirm; Ghi đè gửi lại không kèm mốc).
- [ ] **3.2.1 Engine MOVE_ROWS/MOVE_COLS**
  - Verify: test `remapIndex` dời lên và xuống; công thức `=SUM(A1:A3)` khi dời dòng 2 xuống dưới dòng 5; tham chiếu từ sheet khác; `$`; style, độ cao, ẩn và merge đi theo.
- [ ] **3.2.2 Chọn header và kéo thả**
  - Verify: test hook (click chọn cả dòng, Shift mở rộng, kéo thì gọi `moveRows` đúng `to`, Esc hủy) và test `useSpreadsheetStructureOps.moveRows`.
- [ ] **3.3.1 Ẩn/hiện dòng, cột + phím tắt**
  - Verify: test helper ẩn; keymap theo `code`; điều hướng bỏ qua ẩn; `SUBTOTAL` 9 và 109 khác nhau khi ẩn tay; structure remap mảng ẩn.
- [ ] **3.3.2 Alt+= SUBTOTAL khi lọc**
  - Verify: test `buildAutoSumForCell` có lọc và không lọc.
- [ ] **3.4.1 Gộp ô: model và engine**
  - Verify: test merge, unmerge, giao nhau, remap khi insert/delete/move, mở rộng vùng chọn.
- [ ] **3.4.2 Gộp ô: render, chọn, toolbar, menu**
  - Verify: test Grid (rowSpan/colSpan, ô bị phủ không render, click ô bị phủ chọn cả khối) và test menu/toolbar.
- [ ] **3.5.1 Ghi chú**
  - Verify: test ô hiện chỉ báo; menu và Shift+F2 mở editor; lưu, xóa; copy/paste mang note.
- [ ] **3.6.1 Nhập/xuất xlsx client: ẩn, gộp, ghi chú**
  - Verify: test round-trip `xlsx-client.helper`.

### Phase 4: QC
- [ ] **4.1.1 QC + E2E**
  - Kiểm tra tĩnh:
    - erp-web: `bunx vitest run src/v2/core/spreadsheet-core src/v2/modules/spreadsheet-personal`, `bun run type:check`, eslint `--max-warnings=0`, prettier, `wc -l` ≤180.
    - erp-api: jest thu hẹp module, `type:check`.
  - Chuẩn bị: `SELECT current_database();`, restart API 10001 / web 5171 (`PORT=5171`).
  - E2E `e2e/spreadsheet-personal-*.mjs` thêm:
    1. Hai page cùng `?id=`: page A sửa và lưu, page B reload thì thấy giá trị mới. Page B sửa (dirty) rồi lưu thì hiện hộp xung đột.
    2. Kéo header dòng 2 xuống dưới dòng 4: dữ liệu và công thức `=SUM(...)` tham chiếu đúng.
    3. Ctrl+9 ẩn dòng, `SUBTOTAL(109)` giảm, `SUBTOTAL(9)` giữ nguyên; Ctrl+Shift+9 hiện lại.
    4. Gộp A1:B2 thì hiện một khối; lưu, reload vẫn còn.
    5. Thêm ghi chú qua menu thì có chỉ báo; lưu, reload vẫn còn.
    6. Alt+= khi đang lọc sinh `SUBTOTAL(109`.
  - Chạy E2E thêm một lượt qua IP LAN.
  - Cập nhật skill module web, skill module API và walkthrough.

## Verification tổng

1. erp-api: jest module `spreadsheet-personal` và core `spreadsheet-core`; `bun run type:check`.
2. erp-web: vitest, type-check, eslint, prettier.
3. `bun run e2e:spreadsheet-personal` PASS trên `erp_demo`, cả localhost lẫn IP LAN.
4. Anh thử tay: hai tab cùng id; kéo header; Ctrl+9/0; gộp ô; ghi chú; Alt+= khi lọc.

## ⏸️ Session Checkpoint

- **Active Task**: `None` (hoàn tất 2026-12-09)
- **Tiến độ chi tiết**: Story 7 (KINDU-3927) và 12 task đã xong, verification PASS. Chi tiết trong `walkthrough.md`. Code chưa commit.
- **Hành động tiếp theo khi Resume**: chờ anh yêu cầu commit/push (`erp-api` trước, rồi `erp-web`); cập nhật note AFFiNE còn treo.
