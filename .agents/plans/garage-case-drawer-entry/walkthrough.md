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
- E2E: **chưa chạy**. `DATABASE_URL` trong `erp-api/.env` trỏ production, `DATABASE_URL_TEST` không còn trong `.env`, user hiện tại không có quyền CONNECT vào `erp_greenway_test`.

## Còn mở
- E2E luồng nhập liệu trên DB test (cần chuỗi kết nối DB test).
- Khôi phục dòng KGara đã xóa từ UI (API chưa trả dòng `_deleted`).
