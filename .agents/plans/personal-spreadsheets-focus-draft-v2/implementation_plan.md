# Personal Spreadsheets: sửa focus/cuộn, giữ nháp khi đổi tab, chuẩn V2 (`erp-web`)

Track: N/A (module V2 đã có, sửa lỗi và chuẩn hóa)
Structure: /erp-ui-structure (Phần B, V2 Atom Mandate, ngưỡng 180/250)
Consistency Check: đạt. Lệch duy nhất: phụ lục C của erp-web chia phase theo bảng/drawer, không hợp với module bảng tính. Plan dùng 5 phase theo luồng sửa, vẫn giữ thứ tự core → UI → QC.
Plane: `KINDU-3858` (Story 3, liên kết `KINDU-3848`), task `KINDU-3859` → `KINDU-3875`, Module `personal-spreadsheets`, Cycle `Cycle 2026-W50 (07/12–11/12)`.
RequestFeedback: false (đã OK 2026-12-09)

## Context

Review `/erp-review` của đợt KINDU-3848 tìm ra 4 vấn đề: bug `lastSpanRef` không reset, 4 file vượt 180 dòng, thẻ HTML trần trong V2, và walkthrough chưa khớp thực tế. Anh muốn sửa theo phương án 1, đồng thời báo thêm hai lỗi khi dùng:

- Dùng mũi tên thì lúc chuyển ô, lúc lại cuộn trang, nhất là sau khi gõ xong và bấm Enter.
- Chuyển sang tab ERP khác rồi quay lại thì mất toàn bộ dữ liệu bảng tính.

Nguyên nhân gốc đã xác minh khi đọc code:

1. **Lỗi mũi tên cuộn trang.** Lưới chỉ nhận phím khi `div tabIndex=0` có focus (`SpreadsheetGrid.tsx#L73-L77`). Bấm Enter thì `SpreadsheetCellEditor` commit rồi unmount `<input>`, focus rơi về `body` nên mũi tên cuộn trang. Module không có chỗ nào gọi `focus()` lại lưới hay `scrollIntoView` ô đang chọn. Ngoài ra Enter khi đang chọn ô lại mở chế độ sửa (`SpreadsheetGrid.hook.ts#L184-L186`), khác Excel.
2. **Mất dữ liệu khi đổi tab.** Shell chỉ mount tab đang mở (`App.tsx#L884-L903`), nên đổi tab là trang bị unmount. `useSpreadsheetState.hook.ts#L29-L43` giữ mọi thứ bằng `useState`. `workbookId` không có trên URL, trong khi shell lưu URL riêng cho từng tab (`appStore.ts#L58-L70`).
3. **Bug `lastSpanRef`.** `SpreadsheetGrid.hook.ts#L63` không reset khi đổi ô đang sửa, nên có thể chèn đè tham chiếu ở phiên sửa sau. `isFormulaMode` (`#L74-L75`) đọc `document.activeElement` ngay lúc render.

Quyết định của anh: nháp lưu bằng **sessionStorage**, Enter **theo Excel**, Plane dùng **Story mới có liên kết**.

## 🔎 Tiền lệ trên Plane

- `KINDU-3826` · Done · Story 1: dựng module.
- `KINDU-3848` · Story 2: phím tắt, point-and-click, gợi ý hàm.
- Quyết định: tạo Story 3 mới, liên kết với `KINDU-3848`.

## 📝 Spec

**In-Scope:** chỉ `erp-web`, gồm `src/v2/modules/personal-spreadsheets`, `src/v2/core/spreadsheet` và E2E.

**Out-of-Scope:**
- Không đổi DB hay API.
- Không giữ lịch sử undo/redo qua đổi tab.
- Không autosave lên server.
- Không sửa `V2ChatComposer` hay các module khác.

| AC | Mô tả | Task | Verification |
|---|---|---|---|
| AC-1 | Bắt đầu sửa ô mới thì không còn chèn tham chiếu theo span cũ. `isFormulaMode` lấy từ state `editingSource`, không đọc DOM khi render. | 1.2.1 | vitest `SpreadsheetGridPointer` |
| AC-2 | Gõ xong bấm Enter, Tab hoặc Esc thì focus trả về lưới. Mũi tên chỉ di chuyển ô và trang không cuộn. Ô đang chọn luôn nằm trong vùng nhìn thấy, không bị header hoặc cột số dòng sticky che. Enter/Shift+Enter khi chưa sửa thì xuống/lên một ô, F2 mở sửa. Enter trên thanh `fx` thì commit rồi xuống ô dưới. | 2.1.1, 2.1.2, 2.2.1 | vitest + E2E |
| AC-3 | Đổi tab rồi quay lại, hoặc F5, thì dữ liệu chưa lưu, tên, sheet đang mở và vùng chọn còn nguyên. Ô đang gõ dở cũng được giữ. Workbook đã lưu có `?id=` trên URL và tải lại từ server khi không có nháp. Tạo mới hoặc lưu thành công thì nháp được dọn đúng. | 3.1.1, 3.1.2, 3.1.3 | vitest `useSpreadsheetDraft` + E2E |
| AC-4 | Mọi `.tsx` và `.hook.ts` trong module ≤180 dòng. | 1.1.2, 2.1.1, 3.2.1, 3.2.2 | `wc -l` |
| AC-5 | Không còn `<button>/<span>/<p>/<label>/<input>` trần trong module, trừ ngoại lệ M3 có ghi lý do (`input type=file` ẩn). Mọi `aria-label` đi qua `t()`, đủ VI/EN. Không có `blue-*`. | 4.1.1 – 4.1.4 | grep + `bun run type:check` |
| AC-6 | Có test cho editor, hook phím công thức, draft, pointer. Walkthrough và Module Skill khớp code. | 1.1.1, 1.1.2, 5.1.1, 5.2.1 | vitest + `validate-agent-system.sh` |

## ⚠️ User Review Required

- Enter đổi hành vi: khi chưa sửa thì xuống ô dưới, không còn mở sửa.
- Nháp nằm trong sessionStorage của từng tab trình duyệt, key theo `instanceIndex` của tab ERP. Đóng tab trình duyệt là mất nháp chưa lưu.
- Nếu sessionStorage đầy (khoảng 5MB) thì chỉ hiện toast cảnh báo một lần, không chặn thao tác.

## ❓ Open Questions

Không còn câu hỏi mở. Ba quyết định đã chốt ở phần Context.

## 🏛️ Thiết kế kỹ thuật

```mermaid
sequenceDiagram
  participant U as User
  participant Ed as CellEditor (V2Input)
  participant G as Grid (gridRef)
  participant S as useSpreadsheetState
  participant D as useSpreadsheetDraft
  participant SS as sessionStorage
  U->>Ed: gõ "=SUM(A1:A2)" + Enter
  Ed->>S: commit(addr, value)
  Ed->>G: onCommit → select ô dưới + focusGrid({preventScroll})
  G->>G: scrollIntoView(activeCell, nearest)
  U->>G: ArrowDown (grid giữ focus → preventDefault, không cuộn trang)
  S-->>D: sheets/title/selection đổi
  D->>SS: ghi nháp (debounce 400ms, flush khi unmount)
  Note over U,SS: đổi tab ERP → unmount → quay lại
  D->>SS: đọc nháp lúc khởi tạo
  D-->>S: lazy initial state (ưu tiên nháp dirty, không thì ?id → detail query)
```

**Tái dùng có sẵn:**
- `useV2UrlParam` (`src/v2/shared/hooks/useV2UrlParam.ts`) để giữ `?id=`.
- `usePersonalSpreadsheetDetailQuery` (`api/usePersonalSpreadsheetsQueries.ts#L26-L32`), hiện chưa nơi nào dùng.
- Mẫu stash sessionStorage có try/catch ở `src/v2/shared/hooks/useV2ModuleTabState.ts#L55-L77`.
- `updateCellInSheet` (`hooks/spreadsheetState.helper.ts#L39`) để áp ô gõ dở vào nháp khi unmount.
- V2 atoms qua `@/v2/shared/components`: `V2Button`, `V2ToolbarIconButton`, `V2Text`, `V2Input` (forwardRef, `variant="ghost"`, `inputClassName`).
- `Checkbox` lấy từ `@/v2/shared/ui`.

**Hợp đồng nháp:**
- Key: `v2.personalSpreadsheets.draft:<instanceIndex>`.
- Dữ liệu: `{ v: 1, workbookId, title, sheets, activeSheetId, selection, isDirty, pending?: { addr, value } }`.
- Khi tải: `JSON.parse` trong try/catch, sai `v` thì bỏ qua.

**Chống cuộn trang:**
- Container lưới thêm `overscroll-contain`.
- `<td>` thêm `scroll-mt-7 scroll-ml-11` để không bị header và cột số dòng sticky che.
- Editor dùng `focus({ preventScroll: true })` thay cho `autoFocus`.

## 📋 Task Breakdown 3 Cấp & DoD

Ngày của mọi task nằm trong khoảng 09/12 → 11/12/2026. Runner là Main Agent. Lệnh `cd erp/erp-web` được hiểu sẵn ở mọi task.

### Phase 1: Core helper và sửa bug point-and-click (phương án 1a)

- [x] **1.1.1 Đưa `applyAutocompleteFunction` vào core, có test**
  - Files: `[MODIFY]` `src/v2/core/spreadsheet/engine/formula-ref-edit.helper.ts` (thêm `applyFunctionAutocomplete`) và file `.test.ts` đi kèm.
  - DoD: thay đoạn trùng ở `FormulaBar.tsx#L50-L58` và `SpreadsheetCellEditor.tsx#L17-L32`. Có test cho trường hợp caret giữa chuỗi và chưa có prefix.
  - Verify: `bunx vitest run src/v2/core/spreadsheet/engine/formula-ref-edit.helper.test.ts`
- [x] **1.1.2 Tạo hook `useFormulaInputKeys`, dùng chung cho editor ô và thanh `fx`**
  - Files: `[NEW]` `src/v2/modules/personal-spreadsheets/hooks/useFormulaInputKeys.ts` và `.test.ts`.
  - DoD: gom index gợi ý (ArrowUp/Down), Tab/Enter chọn hàm, F4, và đổi Enter/Shift+Enter/Tab/Esc thành `onCommit(dRow, dCol)` hoặc `onCancel`. Test bằng `renderHook`.
  - Verify: `bunx vitest run src/v2/modules/personal-spreadsheets/hooks/useFormulaInputKeys.test.ts`
- [x] **1.2.1 Tách `SpreadsheetGrid.hook.ts`: phần chuột vào `useSpreadsheetGridPointer.ts`, sửa reset span**
  - Files: `[NEW]` `components/organisms/spreadsheet-grid/useSpreadsheetGridPointer.ts` và `.test.ts`.
  - DoD:
    - Reset `lastSpanRef` khi `editingAddr` hoặc `editingSource` đổi, và khi đoạn chuỗi tại span không còn khớp tham chiếu đã chèn.
    - `isFormulaMode` lấy từ prop `editingSource: "cell" | "bar" | null`, không đọc `document.activeElement` lúc render.
    - Có test cho tình huống stale span (AC-1).
  - Verify: `bunx vitest run .../spreadsheet-grid/useSpreadsheetGridPointer.test.ts`

### Phase 2: Focus, cuộn và phím Enter theo Excel (yêu cầu 2)

- [x] **2.1.1 Tách phần phím vào `useSpreadsheetGridKeys.ts`, đổi Enter theo Excel**
  - Files: `[NEW]` `.../spreadsheet-grid/useSpreadsheetGridKeys.ts`; `[MODIFY]` `SpreadsheetGrid.hook.ts` (còn lại phần ghép, ≤180 dòng).
  - DoD: Enter/Shift+Enter thì xuống/lên một ô, F2 mở sửa, Tab/Shift+Tab sang phải/trái. Các phím tắt hiện có giữ nguyên.
  - Verify: `bunx vitest run src/v2/modules/personal-spreadsheets/components/organisms/spreadsheet-grid`
- [x] **2.1.2 Thêm `gridRef`, trả focus về lưới và cuộn tới ô đang chọn**
  - Files: `[MODIFY]` `SpreadsheetGrid.tsx` và `SpreadsheetGridCell.tsx`.
  - DoD:
    - Có `focusGrid()` với `preventScroll`, gọi sau commit/cancel từ ô và từ thanh `fx`.
    - Khi `selection.start` đổi thì `scrollIntoView({block:"nearest", inline:"nearest"})` trên `[data-cell=<addr>]`.
    - Container thêm `overscroll-contain`. `<td>` thêm `scroll-mt-7 scroll-ml-11`.
  - Verify: `bunx vitest run .../spreadsheet-grid/SpreadsheetGrid.test.tsx` (thêm case: Enter rồi ArrowDown thì `activeElement` là lưới và selection xuống một dòng).
- [x] **2.2.1 Chuyển `SpreadsheetCellEditor` sang `V2Input` và `useFormulaInputKeys`, nối lại `FormulaBar`**
  - Files: `[MODIFY]` `SpreadsheetCellEditor.tsx` và `components/molecules/formula-bar/FormulaBar.tsx`.
  - DoD:
    - Editor dùng `V2Input variant="ghost"` khít ô và `focus({preventScroll:true})`.
    - `FormulaBar` ≤180 dòng, nội dung help dùng `V2Text`. Enter trên `fx` thì commit, xuống ô dưới rồi focus lưới.
    - `editingSource` được báo lên page hook.
  - Verify: `bunx vitest run src/v2/modules/personal-spreadsheets/components` và thêm `SpreadsheetCellEditor.test.tsx`.

### Phase 3: Giữ dữ liệu khi đổi tab và tách hook lớn (yêu cầu 4 và phương án 1b)

- [x] **3.1.1 Tạo hook `useSpreadsheetDraft` (sessionStorage)**
  - Files: `[NEW]` `hooks/useSpreadsheetDraft.ts` và `.test.ts`.
  - DoD:
    - `readDraft(key)` và `writeDraft` có debounce 400ms, flush khi unmount và áp `pending` (ô đang gõ dở).
    - Có `clearDraft`. Tràn quota thì hiện toast một lần, chuỗi qua i18n.
  - Verify: `bunx vitest run src/v2/modules/personal-spreadsheets/hooks/useSpreadsheetDraft.test.ts`
- [x] **3.1.2 Khởi tạo `useSpreadsheetState` từ nháp, tách phần lịch sử**
  - Files: `[MODIFY]` `hooks/useSpreadsheetState.hook.ts` (nhận `initial?`); `[NEW]` `hooks/useSpreadsheetHistory.ts` (chứa `commitSheets`, `undo`, `redo`).
  - DoD: state hook ≤180 dòng. Test hiện có vẫn pass, thêm case khởi tạo từ `initial`.
  - Verify: `bunx vitest run src/v2/modules/personal-spreadsheets/hooks`
- [x] **3.1.3 Đưa `?id=` lên URL và tải lại workbook đã lưu**
  - Files: `[MODIFY]` `pages/spreadsheet-workspace/SpreadsheetWorkspacePage.hook.ts` và `drawers/saved-spreadsheets-drawer/SavedSpreadsheetsDrawer.hook.ts`.
  - DoD:
    - Lưu hoặc mở workbook thì đặt `?id=` bằng `useV2UrlParam`.
    - Khi mount: có nháp dirty thì dùng nháp. Không có thì `?id=` → `usePersonalSpreadsheetDetailQuery` → `loadWorkbook`. Không có cả hai thì tạo workbook trống.
    - Tạo mới thì xóa `?id=` và dọn nháp.
  - Verify: `bunx vitest run src/v2/modules/personal-spreadsheets/pages/spreadsheet-workspace`
- [x] **3.2.1 Tách lưu, xuất, nhập Excel khỏi page hook**
  - Files: `[NEW]` `pages/spreadsheet-workspace/useWorkbookFileActions.ts`; `[MODIFY]` `SpreadsheetWorkspacePage.hook.ts` (≤180 dòng).
  - DoD: hành vi không đổi, test của page vẫn pass.
  - Verify: như 3.1.3.
- [x] **3.2.2 Kiểm tra lại kích thước file**
  - Files: chỉ đọc.
  - DoD: mọi `.tsx` và `.hook.ts` trong module ≤180 dòng.
  - Verify: `find src/v2/modules/personal-spreadsheets -name "*.tsx" -o -name "*.hook.ts" | xargs wc -l | sort -rn | head`

### Phase 4: Chuẩn V2 Atom (yêu cầu 3 và phương án 1c)

- [x] **4.1.1 `FormulaAssistPopover`**: mục gợi ý dùng `V2Button variant="ghost"`, giữ `onMouseDown preventDefault`. Chữ dùng `V2Text` (`code` hoặc `caption`). Verify: `bunx vitest run .../formula-assist` (thêm `FormulaAssistPopover.test.tsx`).
- [x] **4.1.2 `SheetTabsBar` và `SpreadsheetStyleMenus`**: nút đóng sheet dùng `V2ToolbarIconButton`, `aria-label` qua `t()`. Ô màu dùng `V2Button size="icon"`, `aria-label` qua `t()`. Chữ dùng `V2Text`. Verify: `bunx tsc --noEmit`.
- [x] **4.1.3 `SpreadsheetColumnFilterPopover` và `SavedSpreadsheetsDrawer`**: trigger lọc dùng `V2ToolbarIconButton`. Checkbox lấy từ `@/v2/shared/ui`. Chữ dùng `V2Text`. Hàng mở workbook dùng `V2Button variant="ghost"` full width. Verify: `bunx tsc --noEmit`.
- [x] **4.1.4 `WorkbookHeaderBar`, `SpreadsheetToolbar`, `SpreadsheetGridCell`**: các `<span>` đổi thành `V2Text as="span"`. Giữ `input type=file` ẩn, ghi chú ngoại lệ M3, theo tiền lệ `V2FileUpload.tsx#L62`. Bổ sung key i18n VI/EN mới. Verify: `grep -rnE "<(button|span|p|label|input)\b" src/v2/modules/personal-spreadsheets --include=*.tsx | grep -v -E "stories|test"`, chỉ còn `input type="file"`.

- [x] **4.1.5 (phát sinh, KINDU-3876) Tách file vượt 180 dòng sau prettier**: `SpreadsheetToolbar` 323, `SpreadsheetGrid` 209, `useSpreadsheetState.hook` 192, `FormulaAssistPopover` 184 dòng sau `eslint --fix`. Kèm sửa lint `no-useless-assignment` có sẵn ở `formula-catalog.ts`. Verify: `wc -l`, vitest module, `bunx tsc --noEmit`.

### Phase 5: QC, E2E và đồng bộ tri thức (phương án 1d)

- [x] **5.1.1 Mở rộng E2E**
  - Files: `[MODIFY]` `e2e/personal-spreadsheets.e2e.mjs`.
  - Các luồng cần thêm:
    1. Gõ vào A1, Enter, rồi ArrowDown hai lần. Ô active là A3 và `window.scrollY` không đổi.
    2. Nhập dữ liệu chưa lưu, mở một trang ERP khác, quay lại tab bảng tính. Giá trị còn nguyên.
    3. Lưu, F5. Tải lại đúng theo `?id=`.
  - Verify: `bun run type:check && bun run e2e:personal-spreadsheets`, chạy theo skill `erp-e2e-playwright` (port theo `erp-api/.env`).
- [x] **5.2.1 Cập nhật Module Skill và walkthrough**
  - Files: `[MODIFY]` `.agents/skills/modules/personal-spreadsheets/SKILL.md`.
  - DoD: ghi nhận hành vi Enter, cơ chế nháp sessionStorage và `?id=`, các hook mới. Walkthrough mới lấy kết quả test và E2E từ lần chạy thật, ghi đúng số file. Chạy `/sync-agents`.
  - Verify: `bash .agents/scripts/validate-agent-system.sh`

## Verification tổng

1. Chạy từng lệnh vitest thu hẹp theo task. Không chạy full suite ở task nhỏ.
2. `bun run type:check`.
3. Grep thẻ trần, grep `blue-`, `wc -l` (AC-4, AC-5).
4. E2E `bun run e2e:personal-spreadsheets` trên local dev. Trước khi chạy, dừng rồi khởi động lại API và web theo skill.
5. Thử tay: gõ, Enter, mũi tên. Đổi tab, quay lại. Lưu, F5.
6. Final Gate chỉ chạy khi anh yêu cầu commit: commit, `git pull --rebase github-industries erp-master`, push, theo dõi CI xanh.

## ⏸️ Session Checkpoint

- **Active Task**: `None`
- **Tiến độ chi tiết**: 18/18 task xong (gồm 4.1.5 phát sinh, KINDU-3876). Story KINDU-3858 Done. Kết quả: vitest 70/70, type:check PASS, eslint/prettier sạch, E2E 10/10 PASS (09/12/2026). Chi tiết trong `walkthrough.md`.
- **Hành động tiếp theo khi Resume**:
  1. Chờ anh thử tay và yêu cầu commit (chưa commit, cả module vẫn untracked).
  2. Cập nhật AFFiNE nếu có note tương ứng (lần này AFFiNE báo chưa đăng nhập).
