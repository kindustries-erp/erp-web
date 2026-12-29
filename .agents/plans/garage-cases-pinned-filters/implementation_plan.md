# Phiếu dịch vụ: ghim bộ lọc, thứ tự trạng thái, dòng tổng, Kỳ (KINDU-6578)

Track: V2. Structure: /erp-ui-structure (+ /standardize-table) và /erp-api-structure.
Demo: `e2e/.artifacts/plan-loc-nhanh-phieu-dich-vu/index.html`. Người dùng duyệt ngày 2026-12-28.
Tiền lệ: KINDU-3036 (dòng tổng thu chi bỏ phiếu hủy), KINDU-4191 (gộp Cài đặt bảng và Bộ lọc). Tạo mới.

## Tiêu chí

| AC | Nội dung | Task |
| --- | --- | --- |
| AC-1 | Ghim bộ lọc bất kỳ ra hàng cạnh nút Garage/OJ, lưu theo người dùng; lần đầu có Kỳ và Trạng thái | 1.3.1, 2.1.x, 3.1.2 |
| AC-2 | Mặc định xếp Báo giá, Đang làm (gồm Tiếp nhận), Kết thúc, Hủy; trong nhóm mới tiếp nhận trước. Bấm sắp cột thì theo cột | 1.1.2 |
| AC-3 | Dòng tổng không cộng phiếu hủy ở mọi cột; Excel theo bộ lọc khớp với bảng | 1.1.3, 1.2.1 |
| AC-4 | Kỳ: phiếu Kết thúc theo ngày kết thúc, phiếu khác theo ngày tiếp nhận. Bộ lọc Ngày tiếp nhận giữ nguyên | 1.1.1, 3.1.x |

## Quyết định

- Kỳ là khóa lọc riêng `periodDate`, xét theo `status` chứ không theo `completed_at` đơn thuần, vì phiếu KGara mở lại vẫn còn ngày kết thúc cũ.
- Phiếu hủy hiện sẵn ở cuối danh sách, bỏ điều kiện mặc định "trừ Phiếu hủy".
- Bảng phiếu của một khách (`customerScope`) giữ thứ tự và dòng tổng cũ.
- Ghim lưu ở `views.pinnedFilters` (jsonb có sẵn), không migration.
- API bật `forbidNonWhitelisted`: deploy API trước, Web sau.

## Công việc

| Mã | Plane | Việc |
| --- | --- | --- |
| 1.1.1 | KINDU-6579 | API: cột lọc `periodDate` |
| 1.1.2 | KINDU-6580 | API: thứ tự mặc định |
| 1.1.3 | KINDU-6581 | API: dòng tổng bỏ phiếu hủy |
| 1.2.1 | KINDU-6582 | API: Excel theo bộ lọc |
| 1.3.1 | KINDU-6583 | API: lưu `pinnedFilters` |
| 2.1.1 | KINDU-6584 | Web: trạng thái ghim của V2StandardTable |
| 2.1.2 | KINDU-6585 | Web: nút ghim trên thẻ lọc |
| 2.1.3 | KINDU-6586 | Web: hàng bộ lọc ghim |
| 3.1.1 | KINDU-6587 | Web: cột Kỳ ẩn sẵn |
| 3.1.2 | KINDU-6588 | Web: bộ lọc mặc định, bật ghim |
| 4.1.1 | KINDU-6589 | QC: E2E, trang lưu đồ |
| 4.1.2 | KINDU-6590 | Cập nhật skill |
