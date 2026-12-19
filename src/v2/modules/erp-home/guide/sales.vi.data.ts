import type { ErpHomeGuideMap } from "./erpHomeGuide.type";

export const salesGuideVi = {
  "erp-customers": {
    purpose:
      "Danh bạ khách hàng dùng chung cho đơn bán hàng, hóa đơn và công nợ. Tạo khách hàng ở đây trước khi lập đơn bán.",
    steps: [
      "Tìm theo tên, mã hoặc mã số thuế để chắc khách hàng chưa có trong danh bạ.",
      "Bấm nút thêm khách hàng mới, nhập Tên pháp nhân (bắt buộc), Tên hiển thị và Mã số thuế. Mã đối tác do hệ thống tự sinh.",
      "Điền thông tin liên hệ, địa chỉ rồi bấm “Thêm mới”.",
      "Cần sửa thì mở menu của dòng, chọn “Chỉnh sửa”. Khách không còn giao dịch thì chuyển trạng thái sang “Ngưng hoạt động”.",
    ],
    notes: [
      "Khách hàng và nhà cung cấp dùng chung một danh bạ đối tác.",
      "Nên ngưng hoạt động thay vì xóa đối tác đã có chứng từ, để lịch sử vẫn đọc được.",
    ],
  },
  "erp-sales-orders": {
    purpose:
      "Lập và theo dõi đơn bán hàng: ai mua, mua gì, giá bao nhiêu, hàng đã giữ chỗ và đã giao tới đâu.",
    steps: [
      "Bấm “Tạo mới”, chọn khách hàng (bắt buộc), ngày đặt và ngày giao dự kiến.",
      "Thêm từng dòng hàng: mặt hàng, số lượng, đơn giá. Hàng theo dõi serial thì chọn đúng số serial hoặc số khung.",
      "Chưa chắc chắn thì bấm “Tạo Nháp”; đã chốt thì bấm “Tạo Mới”. Đơn nháp chốt sau bằng nút “Xác nhận”.",
      "Với đơn đã chốt, giữ chỗ hàng trong kho bằng lệnh “Reserve” ở menu của dòng; bỏ giữ chỗ bằng “Unreserve”.",
      "Khi giao hàng, bấm “Xác nhận giao hàng”, chọn serial và ngày giao.",
      "Dùng “Xuất XLSX” để lấy file đơn hàng gửi khách.",
    ],
    notes: [
      "Số serial đã chọn phải bằng số lượng của dòng hàng.",
      "Chỉ xóa được đơn nháp. Đơn đã chốt hoặc đã giữ hàng thì dùng “Hủy phiếu”.",
      "Trạng thái đi từ “Nháp”, “Đã chốt”, “Đã giữ hàng” tới “Đang giao”, “Đã giao”; giữ hoặc giao chưa đủ thì hiện “Giữ 1 phần”, “Giao 1 phần”.",
    ],
  },
  "after-sales": {
    purpose:
      "Theo dõi xe đã bán theo số serial hoặc VIN: giao cho ai, ngày nào, bảo hành tới khi nào.",
    steps: [
      "Tìm xe theo serial, VIN hoặc khách hàng.",
      "Mở “Chi tiết” để xem thông tin khách hàng, đại lý và ngày giao hàng.",
      "Ở phần bảo hành, nhập ngày kích hoạt và thời hạn theo tháng.",
      "Bấm “Lưu thay đổi”.",
    ],
    notes: [
      "Trạng thái bảo hành gồm “Chưa kích hoạt”, “Đang bảo hành” và “Hết bảo hành”.",
    ],
  },
  "sales-report-dashboard": {
    purpose:
      "Xem số lượng bán theo thời gian và cơ cấu bán hàng, dùng cho họp và lập kế hoạch.",
    steps: [
      "Chọn kỳ cần xem.",
      "Xem “Tổng số lượng” và biểu đồ “Xu hướng số lượng” để biết bán tăng hay giảm.",
      "Xem “Phân bổ màu sắc” để biết màu xe nào bán nhiều.",
    ],
    notes: ["Trang chỉ để xem. Số liệu sai thì sửa ở đơn bán hàng gốc."],
  },
} satisfies ErpHomeGuideMap;
