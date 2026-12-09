# Walkthrough: màu lưới theo theme, nền vùng quét, khối lệnh 44px

Story: KINDU-3877 (liên kết KINDU-3858). Ngày: 09/12/2026. Repo: `erp-web`, chưa commit.

## Đã làm

1. **Màu lưới theo theme.** Lỗi gốc: Tailwind 3 không sinh class opacity `/NN` cho màu `var(--…)`. Vì vậy `border-border/70` không có CSS và viền ô rơi về `currentColor` (trắng ở dark theme). Thêm `utils/spreadsheetTone.ts` dùng `border-border` và `color-mix`, rồi thay hết class "chết" trong module.
2. **Vùng quét.** `rangeCellDecor` tô nền primary 14% cho mọi ô trong vùng, kẻ viền primary 1px quanh mép ngoài (box-shadow inset), và tô header cột/dòng thuộc vùng.
3. **Khối lệnh.**
   - `SpreadsheetCommandBar` có 2 dòng 44px. Dòng 1 gồm tên, toolbar icon và menu "Tệp" + "Lưu"; dòng 2 là thanh `fx`.
   - Sheet bar cao 44px.
   - Trang dùng `h-full py-1.5`, nên cách navbar 6px và cách footer 6px.
4. **Chuẩn V2.** Nút icon dùng `SpreadsheetToolbarButton` bọc `V2Tooltip`, không còn `title=` trên nút. Các hành động file gom vào `V2Dropdown`.

## Bằng chứng

- `bunx vitest run src/v2/modules/personal-spreadsheets src/v2/core/spreadsheet`: 27 file, 77 test PASS.
- `bun run type:check`: exit 0.
- eslint `--max-warnings=0` và `prettier --check` trên module đều sạch.
- Không file `.tsx`/`.hook.ts` nào vượt 180 dòng.
- `blue-`: 0. Thẻ trần chỉ còn `input type=file`.
- Script quét class: không còn class thiếu CSS; dòng MISSING duy nhất nằm trong comment.
- E2E `bun run e2e:personal-spreadsheets`, DB `erp_demo`: 13/13 PASS. Kết quả đo:
  - Khoảng cách: trên 6px, dưới 6px.
  - Đường lưới dark theme: `rgba(255,255,255,0.07)`.
  - Xuất `.xlsx` qua menu Tệp.

## Ngoài phạm vi

- Lỗi opacity `/NN` trên token `var()` cũng có ở các module khác, ví dụ `V2PageLayout` dùng `border-border/40`. Cần một task riêng nếu muốn sửa ở `tailwind.config.js`.
