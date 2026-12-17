# Walkthrough: Story 7 bảng tính cá nhân

Plane: Story `KINDU-3927` (module `personal-spreadsheets`), liên kết `KINDU-3921`. Ngày 2026-12-09. Chưa commit.

## Đã làm

| Task | Kết quả |
|---|---|
| 2.1.1 | `PATCH /api/v2/spreadsheet-personal/:id` nhận `expectedUpdatedAt`; lệch mốc thì 409 `SPREADSHEET_STALE`. |
| 2.1.2 | DTO sheet thêm `hiddenRows`, `hiddenCols`, `merges`, `cell.note` (≤1000 ký tự); engine xlsx xuất ẩn, gộp, ghi chú. |
| 3.1.1 | Nháp có `baseUpdatedAt`; `useWorkbookServerSync` luôn tải server khi có `?id=`, refetch khi quay lại tab; banner bản mới; lưu bị 409 thì hỏi Ghi đè. |
| 3.2.1–3.2.2 | `MOVE_ROWS`/`MOVE_COLS`, công thức mọi sheet cập nhật; click/kéo header chọn và dời dòng/cột, vạch báo chỗ thả, Esc hủy. |
| 3.3.1 | Ẩn/hiện dòng cột, Ctrl+9/0 và Ctrl+Shift+9/0, menu header, dấu đôi double-click để hiện; mũi tên bỏ qua ẩn; SUBTOTAL 101–111 bỏ dòng ẩn tay. |
| 3.3.2 | Alt+= khi đang lọc sinh `SUBTOTAL(109,…)`. |
| 3.4.1–3.4.2 | Gộp ô: helper thuần, co giãn theo chèn/xóa/dời; vẽ rowSpan/colSpan; click/mũi tên theo khối; nút toolbar, menu, hộp xác nhận khi mất dữ liệu. |
| 3.5.1 | Ghi chú ô: tam giác góc + tooltip, menu Thêm/Sửa/Xóa, Shift+F2, hộp sửa 1000 ký tự, đi theo copy/paste và sửa giá trị. |
| 3.6.1 | Nhập/xuất xlsx client giữ ẩn, gộp, ghi chú (`utils/xlsx-structure.helper.ts`). |

## Kiểm chứng (lần chạy 2026-12-09)

- erp-web: `bunx vitest run src/v2/core/spreadsheet-core src/v2/modules/spreadsheet-personal` 60 file / 263 test PASS; `bun run type:check`, eslint `--max-warnings=0`, prettier sạch; file `.tsx`/hook ≤180 dòng.
- erp-api: `bunx jest src/v2/modules/spreadsheet-personal src/v2/core/spreadsheet-core` 7 suite / 27 test PASS; `type:check` sạch.
- E2E `bun run e2e:spreadsheet-personal` trên DB `erp_demo` (API 10001, web 5171): 33 PASS ở localhost và ở `http://100.75.67.115:5171`.

## Ngoài phạm vi

Đồng bộ realtime giữa tab, tự lưu server, copy/paste mang vùng gộp, kéo vùng ô để dời, ghi chú có định dạng.

## Còn treo

- Note AFFiNE tương ứng chưa cập nhật (cần phiên chạy trên Elite).
