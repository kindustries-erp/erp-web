import type { HomeGuideMap } from "./homeGuide.type";

/** Phân hệ Quản trị và Cá nhân. */
export const adminGuideVi = {
  "employees-management": {
    purpose: "Hồ sơ nhân viên của công ty, là gốc để cấp tài khoản đăng nhập.",
    steps: [
      "Bấm “Thêm nhân viên” và điền thông tin.",
      "Nhiều người thì dùng “Import Excel”: tải file mẫu, điền, xem kết quả kiểm tra rồi mới ghi.",
      "Nhân viên nghỉ thì dùng “Chuyển sang nghỉ việc”.",
      "Cấp tài khoản đăng nhập ở trang quản lý người dùng.",
    ],
    notes: [
      "Chuyển sang nghỉ việc thì tài khoản đăng nhập của người đó bị khóa.",
      "Xóa chỉ ẩn hồ sơ khỏi danh sách.",
    ],
  },
  "attendance-management": {
    purpose:
      "Bảng công từng chi nhánh theo tháng, là số liệu để tính lương sau này.",
    steps: [
      "Chọn tháng, rồi bấm “Mở bảng công” ở chi nhánh cần chấm.",
      "Bấm “Nạp Excel”: tải file mẫu đã có sẵn nhân viên, điền công, xem kết quả kiểm tra rồi mới nạp.",
      "Cần sửa lẻ thì bấm vào ô của ngày đó, chọn ký hiệu và nhập giờ tăng ca.",
      "Đủ công thì bấm “Chốt công”.",
    ],
    notes: [
      "Mỗi người mỗi ngày chỉ chấm ở một chi nhánh.",
      "Đã chốt thì không sửa được, muốn sửa phải bỏ chốt và ghi lý do.",
    ],
  },
  "payroll-finance": {
    purpose:
      "Bảng lương từng chi nhánh theo tháng, tính từ bảng công và hồ sơ lương.",
    steps: [
      "Tab Mức pháp định: kế toán kiểm tra tỷ lệ bảo hiểm, thuế rồi bấm “Duyệt”.",
      "Tab Hồ sơ lương: bấm từng người để khai lương, hoặc bấm “Nạp Excel” cho cả chi nhánh.",
      "Tab Bảng lương: bấm một người để xem phiếu lương, nhập hoa hồng, thưởng, tạm ứng.",
      "Xong phần nhắc ở đầu bảng thì bấm “Chốt lương”.",
    ],
    notes: [
      "Phải chốt công trước khi chốt lương.",
      "Người làm nhiều chi nhánh chỉ nằm ở một bảng lương, chi phí chia theo tỷ lệ trong hồ sơ.",
      "Đã chốt thì đổi hồ sơ không làm thay đổi tháng đó.",
    ],
  },
  "social-insurance-finance": {
    purpose:
      "Bảng đóng BHXH theo chi nhánh và tháng, lấy từ bảng lương, rồi so với C12 của cơ quan BHXH.",
    steps: [
      "Chọn tháng, mở chi nhánh ở tab Tổng quan.",
      "Tab Tăng, giảm: xem ai mới đóng, thôi đóng hoặc đổi mức để báo cơ quan BHXH.",
      "Tab Bảng đóng và C12: tải file mẫu, điền số C12 rồi bấm “Nạp C12”.",
      "Bấm dòng bị lệch để xem chi tiết và ghi chú cách xử lý.",
    ],
    notes: [
      "Nên chốt lương trước khi so, vì lương còn nháp thì số đóng còn đổi.",
      "Nạp lại C12 thì thay cả tháng, ghi chú vẫn giữ.",
    ],
  },
  "my-payslips": {
    purpose: "Phiếu lương từng tháng của chính bạn.",
    steps: [
      "Chọn tháng và xem từng khoản.",
      "Đúng thì bấm “Xác nhận đúng”, sai thì bấm “Có sai sót” và ghi chỗ sai.",
    ],
    notes: ["Chỉ bạn và người phụ trách lương xem được phiếu này."],
  },
  "file-attachments": {
    purpose: "Nơi tìm lại mọi tệp đã đính kèm vào chứng từ trong ERP.",
    steps: [
      "Lọc theo loại tệp, phân hệ hoặc ngày tải lên.",
      "Mở tệp để xem hoặc tải về.",
      "Dùng “Xem chứng từ liên quan” để mở chứng từ chứa tệp.",
    ],
    notes: [
      "Tệp đã xóa vẫn giữ lại một thời gian theo cài đặt lưu giữ, sau đó mới xóa vĩnh viễn.",
    ],
  },
  approvals: {
    purpose:
      "Một nơi gom mọi chứng từ đang chờ bạn duyệt: đề nghị mua và đơn mua Garage, bút toán, phiếu thu chi Garage.",
    steps: [
      "Xem số trên các tab để biết mỗi loại còn bao nhiêu chứng từ chờ.",
      "Bấm một dòng để mở chứng từ ở trang gốc.",
      "Xem nội dung, tệp đính kèm rồi bấm Duyệt hoặc Từ chối ngay tại đó.",
      "Quay lại hộp duyệt: dòng đã xử lý tự biến mất.",
    ],
    notes: [
      "Bạn chỉ thấy loại chứng từ mình có quyền duyệt, và không thấy chứng từ do chính mình gửi.",
      "Đơn mua Garage chỉ có ở đây khi công ty bật bước duyệt cho loại này.",
    ],
  },
  "admin-dashboard-v2": {
    purpose:
      "Các chỉ số chính của toàn công ty trên một trang. Chỉ admin dùng được.",
    steps: [
      "Chọn xem theo tháng, quý hoặc năm.",
      "Đọc các chỉ số và so với kỳ trước.",
      "Bấm “Làm mới” để lấy số liệu mới nhất.",
    ],
    notes: ["Trang chỉ để xem. Số liệu sai thì kiểm tra ở phân hệ gốc."],
  },
  loans: {
    purpose:
      "Theo dõi các khoản vay: lịch trả, số còn nợ và dự báo tiền phải trả.",
    steps: [
      "Bấm “Thêm khoản vay”, nhập số tiền, lãi suất và thời hạn.",
      "Tới kỳ thì ghi nhận thanh toán; có thể dùng “Điền theo lịch” để lấy đúng số phải trả.",
      "Xem phần dự báo để biết các kỳ sắp tới cần bao nhiêu tiền.",
      "Dùng phần mô phỏng để tính thử trước khi vay.",
    ],
    notes: ["Trả hết trước hạn thì dùng “Tất toán toàn bộ”."],
  },
  "spreadsheet-personal": {
    purpose:
      "Bảng tính riêng của từng người, làm việc như Excel ngay trong ERP.",
    steps: [
      "Mở menu “Tệp”, tạo bảng mới hoặc mở bảng trong danh sách đã lưu.",
      "Có sẵn file thì nhập từ Excel hoặc CSV.",
      "Lưu lại sau khi sửa; cần gửi người khác thì xuất Excel.",
    ],
    notes: [
      "Mở cùng một bảng ở hai nơi thì hệ thống báo khi có bản mới hơn. Đọc kỹ trước khi ghi đè.",
    ],
  },
} satisfies HomeGuideMap;
