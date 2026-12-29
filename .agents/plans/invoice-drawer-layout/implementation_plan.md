# Sắp xếp lại tab Chi tiết của drawer hóa đơn V2 (erp-web)

Track: sửa module V2 sẵn có
Structure: /erp-ui-structure + /standardize-drawer (V2)
Consistency Check: đạt
Demo: e2e/.artifacts/plan-invoice-drawer-layout/index.html
Trang E2E: invoice-drawer-guide
Plane: KINDU-6496 (task 6497 đến 6506), cycle 2026-12-29
Duyệt: anh trả lời OK ngày 2026-12-27, theo cả ba đề xuất (ẩn cột phải ở tab tài liệu, đổi tiêu đề, theo dõi trên Plane)

## Tiền lệ trên Plane
KINDU-5288 (Done) dựng khung hiện tại theo V1. Tạo mới, có liên kết.

## Spec
| AC | Nội dung | Task |
| :--- | :--- | :--- |
| AC-1 | Mở hóa đơn thấy ngay Bên bán, Bên mua, bên nào là công ty mình | 3.1.1, 3.1.4 |
| AC-2 | Tab Chi tiết còn một hàng tab con; link cũ (`documents`, `items`, `netoff`...) vẫn đúng chỗ | 3.1.2 |
| AC-3 | Cột phải mở đầu bằng Giá trị & công nợ, không lặp tên và MST | 3.1.3 |
| AC-4 | PDF gốc và tài liệu nằm chung một tab, giữ tra cứu, báo lỗi, quyền | 3.2.1, 3.2.2 |
| AC-5 | Tải PDF gốc xong thì danh sách tệp tự cập nhật | 3.2.3 |

Ngoài phạm vi: API, dữ liệu, cách tính tiền, tab theo đối tác, tab Lịch sử, màn V1.

## Task
- [x] 3.1.1 Khối Bên bán, Bên mua (`organisms/invoice-parties`)
- [x] 3.1.2 Tài liệu & PDF thành tab con (`InvoiceDetailPane`, `invoiceDrawerTabs.rule`)
- [x] 3.1.3 Cột phải (`InvoiceDrawerSidePanel`, `InvoiceDetailInfoView`)
- [x] 3.1.4 Tiêu đề, ẩn cột phải ở tab tài liệu (`InvoiceShapeDetailDrawer`)
- [x] 3.2.1 Thanh PDF gốc (`InvoiceOriginalPdfSection`)
- [x] 3.2.2 Nhãn và mở sẵn PDF gốc (`v2-attachments-panel`)
- [x] 3.2.3 Làm mới danh sách tệp (`useInvoiceOriginalPdf`)
- [x] 4.1.1 Kiểm tra tự động, sửa E2E cũ
- [x] 4.1.2 E2E demo và trang hướng dẫn
- [x] 4.1.3 Skill `erp-invoice`
