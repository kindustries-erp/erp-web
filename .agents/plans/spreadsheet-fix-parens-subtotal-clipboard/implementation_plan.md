# Spreadsheet: tự đóng ngoặc, hàm SUBTOTAL, Ctrl/Ctrl+Shift+mũi tên khi trỏ ô, sửa Ctrl+C/V/Shift+V

Track: UI only (erp-web, không đổi DB/API: công thức lưu dạng chuỗi `raw`, contract giữ nguyên)
Structure: /erp-ui-structure (core `spreadsheet-core`, engine thuần, 180/250 dòng, test co-located, i18n VI/EN)
Plane: chờ `OK`. Story `[spreadsheet-personal] 6. Sửa tự đóng ngoặc, SUBTOTAL, Ctrl+Shift khi trỏ ô, copy/paste`, liên kết `KINDU-3887`.

## Context

Anh báo 4 lỗi sau Story 5 (KINDU-3887, chưa commit):

1. Bấm Enter thì công thức chưa tự đóng ngoặc đơn.
2. Chưa có hàm `SUBTOTAL`.
3. Đang nhập hàm, mũi tên kết hợp Ctrl hoặc Ctrl+Shift không hoạt động.
4. Ctrl+C, Ctrl+V, Ctrl+Shift+V không hoạt động.

### Nguyên nhân (đã kiểm chứng)

**1. Không tự đóng ngoặc**
- Commit đi thẳng `handleCommitEdit` → `state.setCellValue(addr, value)` (`modules/spreadsheet-personal/pages/spreadsheet-workspace/SpreadsheetWorkspacePage.hook.ts#L117`). Không có bước chuẩn hóa.
- Vì vậy `=SUM(A1:A2` được lưu nguyên và ô báo lỗi cú pháp.

**2. Thiếu SUBTOTAL**
- `FORMULA_FUNCTIONS` có 58 hàm, không có `SUBTOTAL`.
- Hàm thường chỉ nhận `EvalArg[]`, không biết dòng nào đang bị lọc ẩn.

**3. Ctrl / Ctrl+Shift + mũi tên khi trỏ ô**
- `useFormulaPointKeys.handlePointArrow` trả `false` ngay khi có `ctrlKey`/`metaKey` (`hooks/useFormulaPointKeys.ts`).
- Point mode chỉ đi từng ô; không có nhảy tới mép dữ liệu như Excel.

**4. Copy/paste** (đã tái hiện bằng Playwright)
- Trên `localhost` (secure context) thì chạy được.
- Mở qua IP LAN hoặc domain `http` thì `isSecureContext=false` và `navigator.clipboard` không tồn tại.
- Ctrl+C bị `preventDefault` ở keydown rồi gọi `copySelection` → `navigator.clipboard.writeText`. Không có API thì không ghi gì, nên Ctrl+V/Ctrl+Shift+V dán nội dung cũ hoặc không dán gì.
- Trình duyệt vẫn phát sự kiện native `copy`/`cut`/`paste` (có `clipboardData`) trên div lưới đang focus, kể cả ở origin `http`. Probe xác nhận: `copy:g:true`, `cut:g:true`, `paste:g:true`.
- Lỗi phụ: `pasteTsvText` dùng `internalClipRef` theo vị trí dù text dán đến từ nguồn khác. Kết quả là có thể dán nhầm công thức cũ đã copy trước đó.
- Lỗi phụ: Ctrl+Shift+V "gài" cờ dán giá trị. Nếu sự kiện `paste` không tới (clipboard rỗng) thì cờ còn treo, và lần Ctrl+V sau bị dán giá trị.

## 🔎 Tiền lệ trên Plane

- `KINDU-3887` (Story 5) và 21 task con đã Done; code chưa commit.
- Đề xuất: tạo Story 6 liên kết `KINDU-3887`, cùng Module `personal-spreadsheets`.
- Cycle: dùng cycle hiện hành không chồng lấn (kiểm lại sau `OK`).

## 📝 Spec

**In-Scope:** `erp-web` `src/v2/core/spreadsheet-core/**`, một dòng ở page hook của module, E2E `e2e/spreadsheet-personal*.mjs`, skill module web.

**Out-of-Scope:**
- Alt+= tự sinh `SUBTOTAL` khi đang lọc.
- Ẩn dòng thủ công (chưa có tính năng nên 1–11 và 101–111 cho cùng kết quả).
- Đọc clipboard từ menu chuột phải trên origin `http`: trình duyệt chặn nên giữ toast "Dùng Ctrl+V để dán".

| AC | Mô tả | Task |
|---|---|---|
| AC-1 | Commit công thức (Enter, Tab, mũi tên, Ctrl+Enter, ở ô lẫn thanh `fx`) tự thêm `)` còn thiếu.<br>• Bỏ qua ngoặc trong chuỗi `"..."`.<br>• Không sửa giá trị không bắt đầu bằng `=`.<br>Ví dụ: `=SUM(A1:A2` → `=SUM(A1:A2)`; `=IF(A1>0,ROUND(A1,0` → `=IF(A1>0,ROUND(A1,0))`. | 1.1.1 |
| AC-2 | `SUBTOTAL(mã, vùng_1, …)`:<br>• Mã 1–11 và 101–111: AVERAGE, COUNT, COUNTA, MAX, MIN, PRODUCT, STDEV, STDEVP, SUM, VAR, VARP.<br>• Bỏ dòng đang bị lọc ẩn.<br>• Bỏ ô mà bản thân là công thức `SUBTOTAL` (tránh cộng trùng).<br>• Mã sai trả `#VALUE!`.<br>• Có trong gợi ý hàm và trợ giúp theo nhóm. | 1.1.2 |
| AC-3 | Khi trỏ ô trong công thức:<br>• Ctrl+mũi tên nhảy tới mép vùng dữ liệu (như Ctrl+mũi tên trên lưới).<br>• Ctrl+Shift+mũi tên mở rộng vùng tới mép.<br>• Áp dụng ở cả ô lẫn thanh `fx`.<br>Ví dụ: A1:A10 có số, gõ `=SUM(` ở A11 rồi Ctrl+Shift+↑ → `=SUM(A1:A10`. | 1.1.3 |
| AC-4 | Ctrl+C/Ctrl+X/Ctrl+V/Ctrl+Shift+V chạy được trên cả `localhost` lẫn origin `http` (IP, domain không TLS).<br>• Copy công thức rồi dán thì dời tham chiếu.<br>• Ctrl+Shift+V chỉ dán giá trị.<br>• Text từ ứng dụng khác không bị thay bằng nội dung copy cũ trong lưới.<br>• Menu chuột phải Cắt/Sao chép cũng chạy trên `http`. | 1.1.4 |

## 🏛️ Thiết kế kỹ thuật

### 1.1.1 Tự đóng ngoặc
- Thêm `closeOpenParens(raw: string): string` vào `engine/formula-ref-edit.helper.ts`:
  - Duyệt ký tự, bỏ qua đoạn trong `"..."` (kể cả `""` escape).
  - Đếm `(` chưa đóng, rồi nối thêm `)` tương ứng.
  - Chỉ áp cho chuỗi bắt đầu bằng `=`.
  - Export qua `model.ts` và `index.ts`.
- Gọi trong `handleCommitEdit` ở page hook (một chỗ, phủ cả ô, `fx` và Ctrl+Enter): `const raw = closeOpenParens(value)`.

### 1.1.2 SUBTOTAL
- File mới `engine/formula-subtotal.helper.ts` (thuần):
  - `SUBTOTAL_AGGREGATES: Record<number, (nums, values) => CellScalarValue>`, nhận mã 1–11 và 101–111.
  - PRODUCT, STDEV, STDEVP, VAR, VARP viết trong file này; tái dùng `collectNumbers`/`toNumber` từ `formula-values.helper.ts`.
- `engine/workbook-evaluator.ts`:
  - Thêm nhánh `node.name === "SUBTOTAL"` (giống cách `IF`/`IFERROR` xử lý riêng).
  - Phân giải vùng bằng biến thể `resolveRefArg(…, { skipHidden: true, skipSubtotal: true })`.
  - Dòng ẩn xác định bằng hàm thuần mới `rowPassesFilters(sheet, row, getDisplay)` trong `engine/spreadsheet-filter.helper.ts`; `getDisplay` gọi `evaluateCell(...).display`.
  - Ô bị bỏ khi `raw` có `SUBTOTAL(`.
- Tái cấu trúc nhẹ: `hooks/spreadsheetState.helper.ts#computeVisibleRowSet` dùng lại `rowPassesFilters`, để lưới và SUBTOTAL lọc cùng một quy tắc.
- Catalog: thêm entry `SUBTOTAL` vào `formula-catalog-extra.ts` (chữ ký, mô tả, ví dụ `=SUBTOTAL(9, B2:B20)`); nhóm `MATH` trong `formula-catalog-groups.ts`.

### 1.1.3 Ctrl / Ctrl+Shift khi trỏ ô
- `hooks/useFormulaPointKeys.ts`:
  - Bỏ điều kiện chặn `ctrlKey`/`metaKey` (vẫn chặn `altKey`).
  - Có Ctrl/Meta: `cursor = findJumpTarget(sheet, base, dRow, dCol)` (tái dùng `hooks/spreadsheetShortcuts.helper.ts`).
  - Có Shift mà chưa có lần trỏ trước: `anchor` = ô kề bên (base + delta), nên Ctrl+Shift+↑ từ A11 ra `A1:A10`.
- Đổi kiểu `bounds` thành `FormulaPointSheet = Pick<SpreadsheetSheet, "rowCount" | "colCount" | "cells">`. Caller hiện đã truyền `sheet` (`SpreadsheetGridCell`: `pointBounds={sheet}`; `WorkspaceCommandBar`: `ws.activeSheet`), nên chỉ đổi kiểu.

### 1.1.4 Copy / cut / paste qua sự kiện native
- `spreadsheetKeymap.helper.ts`: `PASSTHROUGH_SHORTCUTS` thêm `COPY`, `CUT`. Keydown không `preventDefault` và không gọi action, để trình duyệt phát `copy`/`cut`.
- `useSpreadsheetGridKeys.ts`: phím passthrough mà không có action thì bỏ qua (không `preventDefault`). Mọi keydown khác Ctrl+Shift+V thì hủy cờ dán giá trị.
- `SpreadsheetGrid.hook.ts` thêm `handleCopy` và `handleCut` (`onCopy`/`onCut` trên div lưới):
  - Khi không sửa ô: `e.preventDefault()` rồi `e.clipboardData.setData("text/plain", tsv)`.
  - Cut thì xóa vùng sau khi set data.
  - Grid props mới: `onBuildCopyText(): string`, `onCutDone()`. Page truyền `clipboard.buildTsvFromSelection` và `clearContents`.
- `hooks/useSpreadsheetClipboard.hook.ts`:
  - Lưu `lastCopiedText`. `pasteTsvText` chỉ dùng `internalClipRef` khi text dán khớp (so sau khi chuẩn hóa `\r\n`).
  - `copySelection` (menu chuột phải) dùng helper mới `utils/writeClipboardText.ts`: thử `navigator.clipboard.writeText`; không có thì fallback `document.execCommand("copy")` với listener `copy` một lần trên `document` để `setData`.
  - Nếu file vượt 180 dòng thì tách phần internal clipboard sang `hooks/spreadsheetClipboard.helper.ts`.

## 📋 Task Breakdown & DoD

Ngày 10/12 → 14/12/2026, Runner Main Agent. Mỗi task: test thu hẹp + `tsc` + giới hạn dòng.

### Phase 1: UI (`erp-web`)

- [ ] **1.1.1 Tự đóng ngoặc khi commit**
  - Verify: test helper (thiếu 1 và 2 ngoặc, ngoặc trong chuỗi, không phải công thức, dư `)`); test page hook commit `=SUM(A1:A2` → lưu `=SUM(A1:A2)`.
- [ ] **1.1.2 Hàm SUBTOTAL**
  - Verify: test engine:
    - mã 9 và 109 = SUM
    - 1, 2, 3, 4, 5, 6, 7, 8, 10, 11 đúng giá trị
    - bỏ dòng bị lọc (`filterRow` + `columnFilters`)
    - bỏ ô SUBTOTAL lồng
    - mã 12 → `#VALUE!`
  - Verify: test catalog có SUBTOTAL ở nhóm Toán; test `computeVisibleRowSet` cũ vẫn pass.
- [ ] **1.1.3 Ctrl / Ctrl+Shift + mũi tên khi trỏ ô**
  - Verify: test hook:
    - Ctrl+↑ từ A11 → `A1`
    - Ctrl+Shift+↑ → `A1:A10`
    - Ctrl+Shift+↓ nối tiếp từ vùng đã trỏ
    - Alt vẫn bị bỏ qua
    - test cũ của point mode pass
- [ ] **1.1.4 Copy/cut/paste qua sự kiện native**
  - Verify: test keymap (COPY/CUT passthrough); test grid hook (`copy` event gọi `setData` với TSV, `cut` xóa vùng, cờ dán giá trị bị hủy khi bấm phím khác); test clipboard (text ngoài không dùng internal, text khớp thì dời công thức); test `writeClipboardText` fallback.

### Phase 2: QC

- [ ] **2.1.1 QC + E2E**
  - `bunx vitest run src/v2/core/spreadsheet-core src/v2/modules/spreadsheet-personal`, `bun run type:check`, eslint `--max-warnings=0`, prettier, `wc -l` ≤180.
  - E2E `e2e:spreadsheet-personal` thêm:
    1. Gõ `=SUM(G2:G3` + Enter → ô ra kết quả, `fx` hiện `=SUM(G2:G3)`.
    2. `=SUBTOTAL(9, …)` đúng, bật lọc ẩn 1 dòng thì kết quả giảm.
    3. `=SUM(` ở ô dưới cột số, Ctrl+Shift+↑ → vùng tới mép.
    4. Ctrl+C ô công thức → Ctrl+V ô bên cạnh dời tham chiếu; Ctrl+Shift+V dán giá trị. Chạy thêm một lượt bước clipboard trên `http://<IP LAN>:5171` (origin không secure) nếu login qua IP được; không được thì ghi rõ.
  - Restart API 10001 / web 5171 (`PORT=5171`), `SELECT current_database();`.
  - Cập nhật skill module web (mục phím tắt, hàm) và walkthrough.

## Verification tổng

1. `bunx vitest run src/v2/core/spreadsheet-core src/v2/modules/spreadsheet-personal`
2. `bun run type:check`, eslint, prettier
3. `bun run e2e:spreadsheet-personal` PASS trên DB `erp_demo`
4. Anh thử tay trên đúng URL anh đang dùng (IP/domain `http`): Ctrl+C/V/Shift+V, `=SUM(` + Ctrl+Shift+↑, Enter tự đóng ngoặc, `SUBTOTAL`.

## ⏸️ Session Checkpoint

- **Active Task**: `None`. 5/5 task Done (KINDU-3922 → KINDU-3926), Story KINDU-3921 Done.
- **Ghi chú**: chưa commit/push; AFFiNE pending. Xem `walkthrough.md`.
- **Hành động tiếp theo khi Resume**: anh test tay trên URL đang dùng, rồi commit theo `/erp-git-workflow`.
