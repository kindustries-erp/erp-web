# Phiếu dịch vụ garage một màn hình (erp-api, erp-web)

Track: code V2 sẵn có, họ `cases-garage`
Structure: /erp-ui-structure (kèm /standardize-drawer, /standardize-table); API sửa một rule nhỏ
Consistency Check: đạt
Hướng dẫn: HUONG-DAN-PHIEU-DICH-VU-MOT-MAN-HINH.md
Plane: KINDU-6144 (task KINDU-6145 đến KINDU-6172)
Mockup: https://claude.ai/artifact/H3osM7YPkLfzRbJPkhdibM

## 🔎 Tiền lệ trên Plane
- KINDU-5786 (bố cục cố định, đã hoàn tác) · Cancelled · Quyết định: đóng, thay bằng KINDU-6144
- KINDU-5805 (hoàn tác, dùng chung cột phải) · Done · Quyết định: tạo mới có liên kết
- KINDU-5916 (menu In báo giá theo trạng thái) · In Progress · Quyết định: giữ quy tắc menu
- KINDU-4942 (bảng tổng thẳng cột Hạng mục) · Done · Quyết định: thay bằng khối tổng ở cột báo giá

## Quyết định của user (2026-12-24)
- Hàng đầu chỉ có Biển số, SĐT, Tên khách, Xe bảo hiểm và Bên bảo hiểm; ô khác vào drawer "Thông tin khác".
- Giá vốn, GCN, PT ngoài phiếu, gia công ngoài vào modal "Nội bộ" (khách đứng gần có thể thấy màn hình).
- Hoa hồng KH, MG, GĐV, người môi giới, giám định viên hiện ở Thông tin báo giá cho mọi xe.
- Nút In báo giá, Hủy, Lưu phiếu ở chân drawer.
- In Lợi nhuận dự kiến mà thiếu giá vốn thì mở modal để nhập, lưu xong mới in.
- Thiếu giá vốn: PT để trống là thiếu; DV chỉ tính khi tick GCN; số 0 là đã có; dòng có tiền gia công từ bút toán KGara không thiếu.
- Hiệu quả kinh doanh, Tổng kết chi phí và Phiếu xuất kho chỉ ở tab Tài chính.
- Bố cục cố định khi cửa sổ đủ rộng và cao (từ 760px); còn lại cuộn cả trang.

## 📝 Tiêu chí chấp nhận
| AC | Nội dung | Task |
| :--- | :--- | :--- |
| AC-1 | Gõ tên dài không làm bảng trượt ngang; gợi ý không chớp | 2.1.1, 2.1.2 |
| AC-2 | Hàng đầu đúng các ô đã chốt | 3.1.1, 3.1.4 |
| AC-3 | Báo giá ngang hàng Hạng mục; số tiền khớp cách tính hiện tại | 2.2.4, 3.1.2, 3.1.4 |
| AC-4 | Tick Xuất hóa đơn mới hiện phần mở rộng; xe bảo hiểm luôn bật | 3.1.3 |
| AC-5 | Ô bị ẩn xem và sửa được ở "Thông tin khác"; có ô sai thì nút báo đỏ | 3.2.1, 3.2.2 |
| AC-6 | Màn chính không hiện giá vốn, GCN và lợi nhuận | 2.2.1, 2.2.2, 3.3.2, 3.3.3, 3.4.1, 3.4.3 |
| AC-7 | Thiếu giá vốn thì mở modal; "Lưu và in" chỉ in khi lưu thành công | 3.3.1, 3.5.1, 3.5.2, 3.5.3 |
| AC-8 | Nút ở chân màn hình; tạo mới và xem/sửa cùng bố cục | 3.4.1, 3.4.2 |
| AC-9 | Tên dài đọc được đầy đủ khi đang nhập | 2.2.3 |
| AC-10 | Xe thường lưu được hoa hồng GĐV và giám định viên | 1.1.1, 3.1.0, 3.1.2 |

Ngoài phạm vi: công thức Lợi nhuận dự kiến, mẫu bản in, tab Xuất hóa đơn riêng.
Triển khai: API trước web. Hoàn tác bằng revert commit, không đổi dữ liệu.

## 📋 Task (DoD theo tên task, mỗi task có test đi kèm)
- [x] 1.1.1 (KINDU-6145) API: cho phép hoa hồng GĐV với xe thường
- [x] 2.1.1 (KINDU-6146) Sửa bảng Hạng mục giật khi gõ tên dài
- [x] 2.1.2 (KINDU-6147) Gợi ý mã hàng không chớp khi đang tìm
- [x] 2.2.1 (KINDU-6148) Tách GarageCaseEntryLines, bỏ Giá vốn và GCN khỏi bảng
- [x] 2.2.2 (KINDU-6149) Cột gọn: gộp chiết khấu %/đ
- [x] 2.2.3 (KINDU-6150) Ô tên hàng giãn nhiều dòng khi nhập
- [x] 2.2.4 (KINDU-6151) V2DrawerLinesTable giãn hết chiều cao
- [x] 3.1.0 (KINDU-6152) Hoa hồng GĐV và giám định viên không phụ thuộc xe bảo hiểm
- [x] 3.1.1 (KINDU-6153) Hàng đầu
- [x] 3.1.2 (KINDU-6154) Cột Thông tin báo giá kèm tổng tiền
- [x] 3.1.3 (KINDU-6155) Xuất hóa đơn mở khi tick
- [x] 3.1.4 (KINDU-6156) Ghép GarageCaseEntryView
- [x] 3.2.1 (KINDU-6157) Drawer Thông tin khác
- [x] 3.2.2 (KINDU-6158) Nhóm quản lý phiếu trong Thông tin khác
- [x] 3.3.1 (KINDU-6159) Quy tắc thiếu giá vốn
- [x] 3.3.2 (KINDU-6160) Modal Nội bộ: giá vốn và GCN theo dòng
- [x] 3.3.3 (KINDU-6161) Modal Nội bộ: PT ngoài phiếu và gia công ngoài
- [x] 3.4.1 (KINDU-6162) Ghép drawer xem/sửa, bỏ cột phải ở Chi tiết
- [x] 3.4.2 (KINDU-6163) Ghép drawer tạo mới cùng bố cục
- [x] 3.4.3 (KINDU-6164) Phiếu xuất kho và Tổng kết ở tab Tài chính
- [x] 3.5.1 (KINDU-6165) save() trả kết quả lưu
- [x] 3.5.2 (KINDU-6166) In Lợi nhuận dự kiến: chặn thiếu giá vốn, Lưu và in
- [x] 3.5.3 (KINDU-6167) In từ bảng danh sách khi thiếu giá vốn
- [/] 4.1.1 (KINDU-6168) Cập nhật E2E phiếu dịch vụ hiện có
- [x] 4.1.2 (KINDU-6169) E2E lỗi giật, Lưu và in, hoa hồng GĐV xe thường
- [x] 4.1.3 (KINDU-6170) Hướng dẫn sử dụng có hình
- [/] 4.2.1 (KINDU-6171) Cập nhật skill garage-cases, sync-agents
- [/] 4.2.2 (KINDU-6172) Final gate: type-check; commit và CI khi được yêu cầu

## ⏸️ Session Checkpoint
- **Active Task**: Task 4.2.2 (chờ user duyệt commit và chạy migration staging)
