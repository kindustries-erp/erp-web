import type { HomeGuideMap } from "./homeGuide.type";

export const purchasingGuideVi = {
  "erp-suppliers": {
    purpose:
      "Danh bạ nhà cung cấp dùng cho đơn mua hàng, hóa đơn mua vào và công nợ phải trả.",
    steps: [
      "Tìm theo tên, mã hoặc mã số thuế để tránh tạo trùng.",
      "Bấm nút thêm nhà cung cấp mới, nhập Tên pháp nhân (bắt buộc), Tên hiển thị và Mã số thuế.",
      "Điền thông tin liên hệ, địa chỉ rồi bấm “Thêm mới”.",
      "Nhà cung cấp không còn giao dịch thì chuyển sang “Ngưng hoạt động”.",
    ],
    notes: ["Nhập đúng mã số thuế để dễ đối chiếu với hóa đơn mua vào."],
  },
  purchasing: {
    purpose:
      "Lập đơn mua hàng cho nhà cung cấp, theo dõi hàng đã về tới đâu và hóa đơn đi kèm.",
    steps: [
      "Bấm “Tạo mới”, chọn nhà cung cấp, ngày đặt và thêm ít nhất một dòng hàng.",
      "Bấm “Tạo Nháp” nếu còn sửa, hoặc “Tạo Mới” khi đã chốt. Đơn nháp chốt sau bằng nút “Xác nhận”.",
      "Hàng về thì chọn lệnh “Nhập kho” ở đơn để tạo phiếu nhập từ chính đơn đó.",
      "Liên kết hóa đơn VAT của nhà cung cấp với đơn.",
      "Mở đơn để xem thanh toán, chứng từ liên kết, tài liệu đính kèm và lịch sử.",
    ],
    notes: [
      "Trạng thái nhập hàng tự đổi theo phiếu nhập: “Nhập một phần” hoặc “Đã nhập đủ”.",
      "Cần danh sách theo tháng thì dùng “Xuất Excel theo kỳ”.",
    ],
  },
  "purchasing-report-dashboard": {
    purpose:
      "Xem số lượng mua theo thời gian để cân đối với bán hàng và tồn kho.",
    steps: [
      "Chọn kỳ cần xem.",
      "Xem “Tổng số lượng” và biểu đồ “Xu hướng số lượng”.",
      "So sánh giữa các kỳ để thấy kỳ nào mua nhiều hoặc ít bất thường.",
    ],
    notes: ["Trang chỉ để xem. Số liệu lấy từ đơn mua hàng."],
  },
  "procurement-orders-erp": {
    purpose:
      "Đơn mua dùng chung cho mọi chi nhánh, để mua tài sản cố định, công cụ dụng cụ và dịch vụ.",
    steps: [
      "Bấm “Tạo đơn mua”, chọn chi nhánh, nhà cung cấp và thêm dòng tài sản hoặc công cụ.",
      "Vận chuyển, lắp đặt thì thêm dòng “Chi phí kèm theo” để cộng vào giá gốc.",
      "Xác nhận đơn, phát hành cho nhà cung cấp, rồi bấm “Xác nhận đã nhận” khi hàng về.",
      "Có hóa đơn thì gắn vào đơn ở mục Nhận hàng và hóa đơn.",
    ],
    notes: [
      "Mỗi tài sản nhận thành một thẻ nháp bên trang Tài sản & công cụ dụng cụ.",
      "Đơn đã nhận theo diện không có hóa đơn thì không gắn hóa đơn được nữa, trừ khi hủy nhận.",
    ],
  },
} satisfies HomeGuideMap;
