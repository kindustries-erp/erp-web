# Hướng dẫn kế toán: hoa hồng KGara theo đơn

Áp dụng cho garage Greenway trên ERP, từ khi bản cập nhật hoa hồng được triển khai.

## 1. Ba khoản hoa hồng lấy từ KGara

| Tên trong ERP | Lấy từ KGara | Ảnh hưởng |
|---|---|---|
| HH môi giới | Tiền hoa hồng môi giới | Đã nằm trong chi phí phiếu. Thành một dòng phải trả riêng |
| HH giám định viên | Tiền hoa hồng bảo hiểm | Đã nằm trong chi phí phiếu. Thành một dòng phải trả riêng |
| HH chung | "Chi phí hoa hồng" trên bản in KGara | ERP cộng vào chi phí, trừ khỏi lãi. **Tạm thời** chưa đưa vào công nợ phải trả |

- Chỉ tính cho phiếu dịch vụ đã hoàn thành.
- Màn phiếu dịch vụ, báo giá, drawer và Excel hiện đủ 3 khoản.
- Lãi gộp và báo cáo lãi lỗ (P&L) của **mọi tháng** giảm đúng số HH chung. Báo cáo P&L có dòng "Trong đó: HH chung (KGara)".
- Phần phải thu của khách và bảo hiểm giữ đúng số KGara. HH chung hiện thành "chưa phân bên".

## 2. Chi hoa hồng theo đơn: dùng nội dung chi mới

| Nội dung chi | Dùng khi |
|---|---|
| `6.1. HH môi giới` | trả hoa hồng môi giới của một phiếu dịch vụ |
| `6.2. HH giám định viên` | trả hoa hồng giám định viên của một phiếu dịch vụ |
| `6.3. HH chung` | trả HH chung của một phiếu dịch vụ |

- Phiếu chi phải **gắn phiếu dịch vụ**. Phiếu dịch vụ không có khoản đó trên KGara thì hệ thống không cho lưu.
- Phiếu chi ở trạng thái **Đã chi** mới trừ công nợ, và chỉ trừ dòng của đúng loại đó.
- Chi quá số hoa hồng còn lại: hệ thống cảnh báo nhưng vẫn cho lưu; công nợ chỉ trừ tới hết số hoa hồng.
- `6.3. HH chung` được ghi nhận là đã chi nhưng **chưa trừ công nợ**, vì HH chung tạm chưa nằm trong công nợ.
- Các nội dung `4`, `5`, `6. HH Xưởng` dùng như cũ, không đổi.
- **Quan trọng:** chi hoa hồng theo đơn mà chọn nội dung khác (ví dụ chi thường cho nhà cung cấp) thì dòng hoa hồng không giảm và nhà cung cấp bị coi là trả dư.

## 3. Công nợ phải trả của một phiếu dịch vụ

- Phải trả nhà cung cấp = chi phí phải trả − HH giám định viên − HH môi giới.
- Phiếu chi thường chỉ trừ vào phần nhà cung cấp. Phần chi vượt phần nhà cung cấp **không** được tính là đã trả hoa hồng; số đó vẫn hiện là còn phải trả ở dòng hoa hồng.
- Màn "Công nợ phải trả" (gom theo biển số) gồm cả các dòng hoa hồng.

## 4. Dữ liệu cũ

- Phiếu hoàn thành **trước 01/07/2026**: coi như đã xong, không phát sinh nợ hoa hồng.
- Phiếu hoàn thành **từ 01/07/2026**:
  - Phiếu đã trả hết công nợ: hệ thống tự tách phần hoa hồng ra khỏi tiền đã trả. Tổng đã trả không đổi.
  - Hai phiếu chi `PC-GARA-261103-335` (21.875.000) và `PC-GARA-261125-699` (2.375.800) được chuyển sang `6.1. HH môi giới`. Trên production, kế toán xác nhận lại danh sách này trước khi chạy.
  - Các trường hợp còn lại vào **danh sách kiểm** (mục 5).

## 5. Điền danh sách kiểm

File Excel `danh-sach-kiem-<tên DB>.xlsx`, sheet **"Danh sách kiểm"**. Mỗi dòng là một loại hoa hồng của một phiếu dịch vụ mà hệ thống không tự xác định được đã trả hay chưa. Cột "Lý do" cho biết vì sao, ví dụ: phiếu chưa chi đồng nào, mới chi một phần, nhà cung cấp trả dư, hoặc HH chung (luôn phải kiểm).

Điền ba cột cuối:

| Cột | Cách điền |
|---|---|
| **Kết quả** | chọn trong danh sách: `CHƯA TRẢ` · `ĐÃ TRẢ TRONG TIỀN ĐÃ CHI` (hoa hồng đã nằm trong tiền đã chi cho phiếu; hệ thống tách ra, tổng đã trả không đổi) · `ĐÃ TRẢ NGOÀI` (đã trả ngoài các phiếu chi trên ERP; cộng thêm vào đã trả, không tạo phiếu chi, không đổi quỹ và P&L) |
| **Ngày trả** | `dd/mm/yyyy` (hoặc `yyyy-mm-dd`); bỏ trống nếu chưa trả |
| **Ghi chú** | tùy ý |

- Để trống "Kết quả" nghĩa là chưa trả.
- Dòng "NCC trả dư" (cột Loại HH trống) chỉ để xem; không chọn Kết quả.
- Không sửa, xóa hay thêm cột; không đổi tên sheet. Hai cột ẩn là khóa để nạp lại.
- Sheet "Tự tách (chỉ xem)" liệt kê các khoản hệ thống đã tự tách; sheet "Hướng dẫn" tóm tắt cách điền.
- Gửi lại file khi xong; có thể gửi nhiều đợt. Dòng nào sai (giá trị lạ, ngày sai, trùng) sẽ được trả lại để sửa. Nếu sau này cần sửa kết quả đã nạp, báo để hủy cả đợt rồi nạp lại.

Tới khi file được nạp, các khoản trong danh sách hiện là **còn phải trả**.
