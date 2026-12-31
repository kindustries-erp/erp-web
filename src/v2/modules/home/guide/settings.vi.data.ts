import type { HomeGuideMap } from "./homeGuide.type";

export const settingsGuideVi = {
  "settings-branch": {
    purpose: "Danh sách chi nhánh, dùng để gắn chứng từ, ngân hàng và sổ quỹ.",
    steps: [
      "Bấm “Tạo mới”, nhập mã và tên chi nhánh.",
      "Lưu rồi kiểm tra chi nhánh đã ở trạng thái hoạt động.",
      "Chi nhánh đóng cửa thì chuyển sang ngưng hoạt động.",
    ],
    notes: ["Tạo chi nhánh trước khi tạo tài khoản ngân hàng và sổ quỹ."],
  },
  "settings-bank": {
    purpose: "Các tài khoản ngân hàng của công ty, dùng khi nhập sao kê.",
    steps: [
      "Bấm “Tạo mới”, nhập mã, tên ngân hàng và số tài khoản.",
      "Chọn chi nhánh và nhập số dư ban đầu.",
      "Lưu, sau đó sang trang Dòng tiền để nhập sao kê.",
    ],
    notes: ["Số dư ban đầu sai thì số dư các kỳ sau đều lệch."],
  },
  "settings-cash-fund": {
    purpose: "Khai báo các quỹ tiền mặt của công ty.",
    steps: [
      "Tạo quỹ mới, nhập tên sổ quỹ và chọn chi nhánh.",
      "Chọn tài khoản kế toán tiền mặt (đầu 111).",
      "Nhập số dư ban đầu và ngày chốt số dư rồi lưu.",
    ],
    notes: ["Thu chi hằng ngày ghi ở Dòng tiền, tab “Sổ quỹ tiền mặt”."],
  },
  "sys-tags": {
    purpose: "Tạo các thẻ để đánh dấu và lọc dữ liệu theo cách của công ty.",
    steps: [
      "Bấm “Thêm thẻ”, đặt tên dễ hiểu.",
      "Gắn thẻ vào dữ liệu ở màn hình có hỗ trợ.",
      "Dùng “Xem liên kết” để biết thẻ đang gắn ở đâu.",
    ],
    notes: ["Xem liên kết trước khi đổi tên hoặc xóa thẻ."],
  },
  "custom-fields": {
    purpose:
      "Thêm ô nhập riêng của công ty vào biểu mẫu mà không cần lập trình.",
    steps: [
      "Bấm “Tạo trường tùy chỉnh”, chọn phân hệ áp dụng.",
      "Đặt tên trường, chọn kiểu dữ liệu và có bắt buộc nhập hay không.",
      "Lưu, rồi mở biểu mẫu của phân hệ đó để kiểm tra.",
    ],
    notes: ["Không xóa được trường của hệ thống và trường đang có dữ liệu."],
  },
  "users-management": {
    purpose: "Cấp và quản lý tài khoản đăng nhập ERP.",
    steps: [
      "Bấm “Thêm tài khoản”, nhập email và liên kết với nhân viên.",
      "Gán vai trò để người đó có quyền cần thiết.",
      "Quên mật khẩu thì dùng “Đặt lại mật khẩu”.",
      "Người không dùng nữa thì chuyển sang ngưng hoạt động.",
    ],
    notes: [
      "Mật khẩu dài từ 8 tới 72 ký tự. Đặt lại mật khẩu thì các phiên đang đăng nhập bị thoát.",
    ],
  },
  permission: {
    purpose: "Tạo vai trò và quy định vai trò đó được xem, thêm, sửa, xóa gì.",
    steps: [
      "Bấm “Thêm vai trò” và đặt tên theo công việc, ví dụ Kế toán.",
      "Mở “Ma trận phân quyền & chức năng”, tick quyền cho từng phân hệ.",
      "Kiểm tra danh sách người đang được gán vai trò.",
    ],
    notes: [
      "Đổi quyền của vai trò thì mọi người đang được gán vai trò đó đều bị ảnh hưởng.",
      "Chỉ cấp đúng quyền cần cho công việc.",
    ],
  },
  "vat-rate-settings": {
    purpose:
      "Cài mức thuế VAT mặc định theo ngày, dùng cho phiếu dịch vụ và hóa đơn chưa ghi VAT.",
    steps: [
      "Bấm “Thêm mức thuế”, chọn thuế suất và ngày bắt đầu áp dụng.",
      "Kiểm tra cột Tình trạng để biết mức đang áp dụng.",
    ],
    notes: ["Dòng đã nhập thuế suất thì giữ nguyên, không theo mức mặc định."],
  },
  "vehicle-check-settings": {
    purpose:
      "Quy định nội dung phiếu kiểm tra khi nhận xe vào xưởng. Chỉ admin dùng được.",
    steps: [
      "Bấm “Thêm khối” để tạo nhóm kiểm tra, ví dụ ngoại thất.",
      "Bấm “Thêm hạng mục” cho từng điểm cần kiểm tra.",
      "Bấm “Thêm góc chụp” để quy định các ảnh phải chụp.",
      "Bật bắt buộc ảnh cho hạng mục không đạt nếu cần bằng chứng.",
    ],
    notes: ["Nên thử với một xe trước khi áp dụng cho cả xưởng."],
  },
  "email-inbox": {
    purpose: "Xem thư và tệp đính kèm mà ERP nhận được. Chỉ admin dùng được.",
    steps: [
      "Bấm “Đồng bộ” để lấy thư mới.",
      "Mở thư để xem nội dung và tệp đính kèm.",
    ],
    notes: ["Không thấy thư mới thì đồng bộ lại trước khi báo lỗi."],
  },
  "erp-activity-logs": {
    purpose: "Xem ai đã làm gì, lúc nào trên hệ thống.",
    steps: [
      "Lọc theo người dùng, phân hệ hoặc khoảng ngày.",
      "Bấm “Xem chi tiết” để xem nội dung thay đổi.",
    ],
    notes: ["Nhật ký chỉ để xem, không sửa hay xóa được."],
  },
} satisfies HomeGuideMap;
