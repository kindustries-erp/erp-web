# Walkthrough: Nhập liệu phiếu trong drawer Garage V2

Plane: Story KINDU-2763 (task KINDU-2764…2776, KINDU-2789). Repo `erp/erp-web`, nhánh `erp-master`. API không đổi.

## Đã làm
- Góc phải "Chi tiết báo giá" có hai nút **Nhập liệu** (mặc định) và **Xem phiếu** (`GarageCaseQuoteModeSwitch`). Xem phiếu là phiếu báo giá cũ bọc `DrawerSection`.
- Nhập liệu: section Thông tin phiếu (18 field có trong DB v2) và Hạng mục (bảng nhập dòng PT/DV, mã SP có gợi ý, thành tiền tạm, tổng).
- Một nút Lưu cho cấu hình cột phải + đầu phiếu + dòng, gửi tuần tự header → xóa/sửa/thêm dòng → cấu hình, tải lại một lần; lỗi giữa chừng báo theo bước.
- Phiếu KGara: sửa là ghi đè, có badge "Đã sửa ở ERP" và nút "Về giá trị KGara" theo field/dòng; mã khách khóa.

## Kiểm chứng (2026-12-02)
- `bunx vitest run src/v2/modules/cases-garage src/v2/core/cases-garage`: 120 file, 550 test PASS (trước khi thêm stories; stories không có test).
- `bunx tsc --noEmit`, `bunx eslint --max-warnings=0` trên cases-garage: sạch.
- `/erp-local-changes-audit`: FAIL Stories (3 component mới) → đã thêm stories (KINDU-2789); các rule khác PASS.
- E2E `bun run e2e:garage-cases-v2-entry` trên `erp_greenway_test` (API chạy với `DATABASE_URL_TEST`, đã kiểm `current_database()`): **14/14 PASS**, phiếu thử GN-PDV2611-0014, dữ liệu đã hoàn nguyên.
- CI commit `ccdeaa11`: Type/Lint, Unit tests, Build image, Deploy đều success.

## Còn mở
- Khôi phục dòng KGara đã xóa từ UI (API chưa trả dòng `_deleted`).
