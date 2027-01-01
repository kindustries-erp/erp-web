# Thuế suất VAT: một chỗ cài đặt cho cả API và web (KINDU-6956)

## Mục tiêu
Mức VAT mặc định không còn viết cứng trong code. Người dùng cài ở **Thiết lập chung → Thuế suất VAT**; mọi nơi đọc từ đó.

## Quyết định đã duyệt (2026-12-31)
1. Mức 10% áp dụng từ 01/01/2027; 8% từ 01/07/2025.
2. Lấy thuế theo ngày hoàn thành phiếu; chưa hoàn thành thì theo hôm nay (giờ Việt Nam).
3. Theo dõi trên Plane: KINDU-6957 tới KINDU-6968.

## Phạm vi
- Dòng đã có thuế suất thì giữ nguyên.
- Chọn mức trong 0, 5, 8, 10 (Viettel chỉ nhận các mức này); danh sách nằm trong code, mỗi repo một chỗ.
- Cho nhập ngày đã qua, có cảnh báo. Xóa phải xác nhận; luôn còn ít nhất một mức.
- Không tính lại hàng loạt phiếu cũ.

## Thứ tự
DB (6957) → API (6958) → nơi tính ở API (6959, 6960, 6961) → web (6962 tới 6966) → E2E (6967) → tài liệu, commit, CI (6968).

Khi deploy: chạy migration `CreateVatRateSettings20261231100000` trước khi bản API mới nhận request.
