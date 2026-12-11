# Personal Spreadsheets: màu lưới dark theme, nền vùng quét, gộp thanh lệnh 44px (`erp-web`)

Track: N/A (sửa UI module V2 đã có)
Structure: /erp-ui-structure (V2 Atom Mandate, ngưỡng 180/250, i18n VI/EN, No Blue)
Consistency Check: đạt. Chỉ đụng `src/v2/modules/personal-spreadsheets` và E2E. Không đổi shell, theme hay tailwind config.
Plane: Story `KINDU-3877` (start_after `KINDU-3858`), task `KINDU-3878`…`KINDU-3886`, Cycle 2026-W50, Module personal-spreadsheets.
RequestFeedback: true

## Context

Ảnh chụp dark theme cho thấy 4 vấn đề, anh muốn sửa cả bốn:

1. Đường kẻ lưới trắng đậm, lệch với theme.
2. Quét một vùng thì không có nền hay viền thể hiện vùng đã chọn.
3. Ba thanh phía trên (tên + nút file, toolbar định dạng, thanh `fx`) cần gộp thành một khối. Mọi thanh (khối lệnh, sheet bar dưới cùng) cao 44px, bằng app navbar. Khoảng cách tới app navbar và tới app footer phải bằng nhau.
4. Tuân thủ `/erp-ui-structure`: dùng V2 component, gợi ý dùng tooltip của app.

**Anh đã chọn:** một khối gồm 2 dòng, mỗi dòng 44px. Dòng 1 là tên, toolbar và menu Tệp; dòng 2 là thanh `fx`.

### Nguyên nhân gốc (đã kiểm chứng)

- **Mục 1 và 2 cùng một lỗi.** Màu trong `tailwind.config.js` khai báo dạng `var(--border)` và `var(--primary)`, nên Tailwind 3.4 **không sinh** class có opacity. Em build thử thì `border-border/70`, `bg-primary/10`, `bg-primary/15` đều không ra CSS.
  - Ô lưới (`SpreadsheetGridCell.tsx`, class `border-border/70`) vì vậy rơi về màu viền mặc định là `currentColor`, tức màu chữ trắng.
  - Nền vùng quét `bg-primary/10` và nền header cột/dòng đang chọn `bg-primary/15` cũng không có hiệu lực.
  - Quét toàn module thấy 12 class "chết" như vậy: `bg-muted/40|50`, `bg-primary/10|15`, `border-border/60|70`, `border-primary/40`, `hover:bg-muted/60|70`, `hover:bg-primary/50`, `hover:border-primary/40`.
- **Mục 3.**
  - Trang đặt chiều cao bằng số cứng `h-[calc(100vh-110px)]` (`SpreadsheetWorkspacePage.tsx#L23`). Con số này không khớp với chiều cao thật của vùng nội dung, nên khoảng trống trên và dưới lệch nhau.
  - Vùng nội dung của shell (`App.tsx#L878-L903`, `.app-content`) có padding trái/phải 6px, trên/dưới 0, và bọc trang trong `div.block.h-full`.
  - App navbar cao `h-11` (44px, `V2TopNavBar.tsx#L70`).
  - Ba thanh đang có chiều cao khác nhau (`py-2`, `py-1.5`). Badge "Đã lưu" bị xuống dòng.

## 🔎 Tiền lệ trên Plane

- `KINDU-3826` (Story 1, dựng module): Done.
- `KINDU-3848` (Story 2, phím tắt, point-and-click): Done.
- `KINDU-3858` (Story 3, focus/cuộn, nháp, V2): Done hôm nay, chưa commit.
- Quyết định: tạo Story 4 mới, liên kết `KINDU-3858`.

## 📝 Spec

**In-Scope:** `src/v2/modules/personal-spreadsheets/**`, `e2e/personal-spreadsheets.e2e.mjs`, locale `src/v2/core/spreadsheet/locales/*`.

**Out-of-Scope:**
- Không sửa `tailwind.config.js` hay theme toàn app. Lỗi opacity trên `var()` ảnh hưởng cả các module khác, ví dụ `V2PageLayout` dùng `border-border/40`; việc đó cần một task riêng nếu anh muốn.
- Không đổi DB hay API.

| AC | Mô tả | Task | Verification |
|---|---|---|---|
| AC-1 | Đường kẻ lưới và header dùng token `--border` của theme đang bật. Ở dark theme là đường mờ, không trắng. Module không còn class màu có `/NN` trên token `var()`. | 1.1.1, 1.1.2 | build tailwind kiểm class + grep + xem tay 2 theme |
| AC-2 | Vùng quét có nền tô nhạt màu primary và viền primary 1px quanh mép ngoài của vùng. Ô active giữ viền 2px. Header cột và số dòng thuộc vùng quét được tô. | 1.2.1 | vitest `SpreadsheetGridCell` + E2E |
| AC-3 | Một khối lệnh duy nhất (một viền) gồm 2 dòng, mỗi dòng đúng 44px. Sheet bar dưới cùng 44px. Trang cao theo `h-full`, khoảng cách trên/dưới bằng nhau và bằng padding ngang của shell (6px). Không còn `calc(100vh-…)`. | 2.1.1 – 2.2.2 | vitest + E2E đo `getBoundingClientRect` |
| AC-4 | Nút icon dùng tooltip của app (`V2Tooltip`) thay cho `title`. Các hành động file gom vào menu "Tệp" (`V2Dropdown`). Chữ, nút, input đều là V2 atom. Mọi `.tsx`/`.hook.ts` ≤180 dòng sau prettier. i18n đủ VI/EN. | 2.1.2, 3.1.1, 3.2.1 | grep + `wc -l` + `bun run type:check` |

## ⚠️ User Review Required

- **Menu Tệp:** Tạo mới, Danh sách đã lưu, Nhập Excel/CSV, Xuất Excel chuyển vào menu "Tệp". Nút "Lưu" vẫn đứng riêng, ngoài cùng bên phải. E2E sẽ đổi theo.
- **Nút chữ thành icon:** "Thêm dòng", "Thêm cột", "Đang lọc" thành nút icon có tooltip, để dòng 1 vừa 44px ở màn 1366px. Màn hẹp hơn thì dòng 1 cuộn ngang (ẩn thanh cuộn), không xuống dòng.
- **Bảng lưới:** vẫn dùng `<table>/<td>/<th>`. Đây là cấu trúc lưới bảng tính, không có atom V2 tương ứng nên giữ làm ngoại lệ.

## 🏛️ Thiết kế kỹ thuật

**Màu theo theme** (`[NEW]` `personal-spreadsheets/utils/spreadsheetTone.ts`): hằng class dùng `color-mix`, là cú pháp arbitrary value mà Tailwind 3 có sinh, cùng cách theme đang làm ở `--item-bg-unread`.

```ts
export const TONE = {
  gridLine: "border-border",                                              // token theme, dark = rgba(255,255,255,.07–.1)
  rangeBg: "bg-[color-mix(in_srgb,var(--primary)_14%,transparent)]",
  headerActive: "bg-[color-mix(in_srgb,var(--primary)_18%,var(--muted))] text-primary",
  subtleBg: "bg-[color-mix(in_srgb,var(--muted)_50%,transparent)]",
  hoverBg: "hover:bg-[color-mix(in_srgb,var(--muted)_70%,transparent)]",
  activeChip: "border-[color-mix(in_srgb,var(--primary)_40%,transparent)] bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary",
} as const;
```

**Viền vùng quét:** `SpreadsheetGrid` truyền `rangeEdges {top,right,bottom,left}` của từng ô theo `normRange`. Ô dùng `box-shadow: inset` 1px màu `var(--primary)` ở các cạnh mép, nên không làm lệch layout `border-collapse`.

**Khối lệnh** (`[NEW]` `components/organisms/spreadsheet-command-bar/SpreadsheetCommandBar.tsx`): một card `rounded-xl border border-border bg-card` chứa:

```
Dòng 1 (h-11): [icon][V2Input tên][badge] │ SpreadsheetToolbar (cuộn ngang, nút có V2Tooltip) │ [WorkbookFileMenu ▾][Lưu]
──── V2Divider ────
Dòng 2 (h-11): FormulaBar (bỏ card riêng: không viền, không bo góc)
```

- `[NEW]` `WorkbookFileMenu.tsx`: dùng `V2Dropdown`, kèm input file ẩn. Ngoại lệ M3 giữ nguyên.
- `WorkbookHeaderBar.tsx` thu gọn thành `WorkbookTitleGroup.tsx`.
- `SpreadsheetToolbarButton` đổi `title` sang `V2Tooltip`.
- Nút help của `FormulaBar` cũng bọc `V2Tooltip`.

**Bố cục trang:** `flex h-full min-h-[480px] flex-col gap-1.5 py-1.5`. Khoảng 6px này bằng padding ngang của shell, nên khoảng cách tới navbar và tới footer bằng nhau. Bỏ `calc(100vh-110px)`. Sheet bar dùng `h-11`.

## 📋 Task Breakdown 3 Cấp & DoD

Ngày 10/12 → 11/12/2026. Runner là Main Agent. Mọi lệnh hiểu là đã `cd erp/erp-web`.

### Phase 1: Màu theo theme và vùng quét (mục 1, 2)

- [x] **1.1.1 Tạo `spreadsheetTone.ts` và đổi màu lưới, header**
  - Files: `[NEW]` `utils/spreadsheetTone.ts`. `[MODIFY]` `SpreadsheetGridCell.tsx`, `SpreadsheetGridHeaderRow.tsx`, `SpreadsheetGrid.tsx` (ô số dòng).
  - DoD: ô và header dùng `border-border`, header đang chọn dùng `TONE.headerActive`.
  - Verify: build tailwind vào scratchpad, mọi class của module đều sinh ra CSS. `bunx vitest run src/v2/modules/personal-spreadsheets/components/organisms`.
- [x] **1.1.2 Thay 12 class "chết" trong toàn module**
  - Files: `FormulaBar.tsx`, `SheetTabsBar.tsx`, `FormulaAssistPopover.tsx`, `FormulaSignatureCard.tsx`, `SpreadsheetColumnFilterPopover.tsx`, `SavedSpreadsheetsDrawer.tsx`.
  - DoD: script quét class (build tailwind) báo 0 MISSING.
  - Verify: chạy lại script quét. `bunx tsc --noEmit`.
- [x] **1.2.1 Nền và viền vùng quét**
  - Files: `[MODIFY]` `SpreadsheetGrid.tsx`, `SpreadsheetGridCell.tsx`, `spreadsheetGrid.helper.ts` (thêm `rangeEdgesOf(row,col,normRange)`). Thêm test helper và test cell.
  - DoD: ô trong vùng có `TONE.rangeBg`; ô ở mép có `box-shadow` inset theo đúng cạnh; ô có `style.bg` riêng vẫn hiện viền vùng.
  - Verify: `bunx vitest run src/v2/modules/personal-spreadsheets/components/organisms/spreadsheet-grid`.

### Phase 2: Gộp khối lệnh 2 × 44px và bố cục trang (mục 3)

- [x] **2.1.1 Tạo `SpreadsheetCommandBar` (organism)**
  - Files: `[NEW]` `components/organisms/spreadsheet-command-bar/{SpreadsheetCommandBar.tsx,index.ts,.test.tsx,.stories.tsx}`. `[NEW]` `pages/spreadsheet-workspace/WorkbookTitleGroup.tsx`, `WorkbookFileMenu.tsx`. `[DELETE]` `WorkbookHeaderBar.tsx`.
  - DoD: một card, 2 dòng `h-11`, giữa là `V2Divider`. Menu Tệp có 4 mục với icon, i18n VI/EN.
  - Verify: test render đủ 2 dòng, mở menu Tệp ra 4 mục, bấm "Xuất Excel" gọi callback.
- [x] **2.1.2 Toolbar và FormulaBar ăn khớp với khối lệnh, tooltip app**
  - Files: `SpreadsheetToolbar.tsx` (bỏ card, cuộn ngang `scrollbar-none`, "Thêm dòng/cột" và "Lọc" thành icon), `SpreadsheetToolbarButton.tsx` (`V2Tooltip`), `SpreadsheetNumberFormatMenu.tsx`, `FormulaBar.tsx` (bỏ card, `h-11`, tooltip nút help).
  - DoD: không còn `title=` trên nút icon của module. Badge "Đã lưu" có `whitespace-nowrap`.
  - Verify: `bunx vitest run src/v2/modules/personal-spreadsheets/components/molecules`.
- [x] **2.2.1 Bố cục trang theo `h-full`, khoảng cách đều**
  - Files: `SpreadsheetWorkspacePage.tsx`.
  - DoD: `flex h-full min-h-[480px] flex-col gap-1.5 py-1.5`, dùng `SpreadsheetCommandBar`, không còn `calc(100vh`.
  - Verify: `bunx vitest run .../pages/spreadsheet-workspace`.
- [x] **2.2.2 Sheet bar 44px**
  - Files: `SheetTabsBar.tsx`.
  - DoD: `h-11` một dòng, tab dùng `TONE.activeChip`; thống kê `whitespace-nowrap`.
  - Verify: `SheetTabsBar.test.tsx` vẫn pass.

### Phase 3: QC chuẩn V2, E2E và tri thức (mục 4)

- [x] **3.1.1 Kiểm chuẩn `/erp-ui-structure`**
  - Lệnh kiểm:
    - Grep thẻ trần: chỉ còn `input type=file`, cùng `table/td/th` của lưới.
    - Grep `title=` trên nút: 0.
    - Grep `blue-`: 0.
    - `wc -l` ≤180 sau `bunx eslint --fix`.
    - `bun run type:check`.
- [x] **3.2.1 E2E và Module Skill**
  - Files: `e2e/personal-spreadsheets.e2e.mjs`, `.agents/skills/modules/personal-spreadsheets/SKILL.md`, `walkthrough.md`.
  - E2E thêm và sửa:
    1. Xuất Excel qua menu "Tệp".
    2. Hai dòng khối lệnh và sheet bar đều cao 44px.
    3. Khoảng cách khối lệnh → navbar bằng khoảng cách sheet bar → footer (sai lệch ≤1px).
    4. Quét A1:B2 thì ô B2 có nền khác ô C3.
    5. Ở dark theme, `border-color` của ô khác màu chữ.
  - Chạy `/sync-agents` và `validate-agent-system.sh`.
  - Verify: restart API (10001) và web (5171) rồi chạy `bun run e2e:personal-spreadsheets`; xác nhận `SELECT current_database();` trước.

## Verification tổng

1. vitest thu hẹp theo task, rồi `bunx vitest run src/v2/modules/personal-spreadsheets src/v2/core/spreadsheet`.
2. `bun run type:check`, `bunx eslint` và `bunx prettier --check` trên module.
3. Script build tailwind quét class: 0 MISSING.
4. E2E PASS trên local dev.
5. Anh xem tay ở dark theme và light theme theo ảnh đã gửi: đường lưới, vùng quét, khối lệnh 2 × 44px, khoảng cách trên/dưới.

## ⏸️ Session Checkpoint

- **Active Task**: `None` (Story KINDU-3877 xong, 9/9 task Done)
- **Tiến độ chi tiết**: code, test (vitest 77/77), type:check, E2E 13/13 PASS ngày 09/12/2026. Chưa commit.
- **Hành động tiếp theo khi Resume**: chờ anh xác nhận commit/push lên `erp-master` (gộp cùng Story 3 KINDU-3858).
