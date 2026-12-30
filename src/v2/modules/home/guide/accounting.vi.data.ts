import type { HomeGuideMap } from "./homeGuide.type";

export const accountingGuideVi = {
  "settings-accounts": {
    purpose:
      "Danh sách tài khoản kế toán dùng để hạch toán. Các quy tắc hạch toán và nhật ký chung đều lấy tài khoản ở đây.",
    steps: [
      "Tìm số tài khoản để chắc chưa có.",
      "Bấm “Thêm tài khoản”, nhập số tài khoản, tên, loại và tài khoản mẹ.",
      "Tài khoản không dùng nữa thì chuyển sang ngừng dùng.",
    ],
    notes: ["Thống nhất với kế toán trưởng trước khi thêm hoặc đổi tài khoản."],
  },
  "erp-invoices": {
    purpose:
      "Quản lý hóa đơn mua vào và bán ra, liên kết với đơn hàng, phiếu dịch vụ và đối soát với tiền ngân hàng.",
    steps: [
      "Lấy hóa đơn bằng “Đồng bộ từ GĐT”, hoặc tải file lên bằng “Import XML hóa đơn”.",
      "Mở hóa đơn, gán phân loại và liên kết với đơn mua, đơn bán hoặc phiếu garage.",
      "Bấm “Đối soát” để ghép hóa đơn với giao dịch ngân hàng.",
      "Nhiều hóa đơn cùng lúc thì chọn các dòng rồi dùng “Gán hàng loạt” hoặc “Đề xuất cấn trừ sao kê”.",
      "Lấy file bằng “Xuất Excel hóa đơn” hoặc “Xuất PDF hóa đơn”.",
    ],
    notes: [
      "File trùng hóa đơn đã có sẽ được bỏ qua khi import.",
      "Kiểm tra trạng thái hóa đơn: gốc, thay thế, điều chỉnh hoặc bị hủy trước khi dùng để đối soát.",
      "Chưa có PDF gốc thì xem “Thông tin tra cứu” để lấy từ cổng của nhà cung cấp hóa đơn.",
    ],
  },
  "cashflow-management": {
    purpose:
      "Quản lý tiền ngân hàng và tiền mặt: nhập sao kê, phân loại giao dịch và ghép với hóa đơn.",
    steps: [
      "Ở tab “Sao kê ngân hàng”, bấm “Nhập sao kê” và chọn file .xlsx hoặc .csv của ngân hàng.",
      "Gán phân loại và mục đích cho từng giao dịch.",
      "Ghép giao dịch với hóa đơn để cấn trừ.",
      "Tiền mặt thì ghi phiếu thu, phiếu chi ở tab “Sổ quỹ tiền mặt”.",
      "Xem tab “Tổng quan” để biết dòng tiền vào, ra trong kỳ.",
    ],
    notes: [
      "Giao dịch trùng trong file sao kê được bỏ qua. Nhập nhầm file thì dùng “Hoàn tác import”.",
      "Trạng thái cấn trừ cho biết giao dịch đã ghép hết, ghép một phần hay chưa ghép với hóa đơn.",
    ],
  },
  "invoice-debts": {
    purpose:
      "Xem công nợ theo từng khách hàng và nhà cung cấp, tính từ hóa đơn và tiền đã cấn trừ.",
    steps: [
      "Chọn tab “Khách hàng” (phải thu) hoặc “Nhà cung cấp” (phải trả).",
      "Xem tuổi nợ để biết khoản nào quá hạn lâu.",
      "Mở một đối tượng để xem danh sách hóa đơn còn nợ và khoản chưa phân bổ.",
      "Bấm “Xuất Excel” để lấy bảng công nợ.",
    ],
    notes: [
      "Nợ chưa giảm dù đã có tiền về thường do giao dịch chưa được cấn trừ với hóa đơn.",
    ],
  },
  opex: {
    purpose:
      "Theo dõi các khoản chi vận hành của công ty và tình trạng thanh toán. Chỉ admin dùng được.",
    steps: [
      "Bấm “Thêm khoản chi”, nhập nội dung, số tiền và hạn thanh toán.",
      "Khoản định kỳ thì đặt lặp theo tháng, quý hoặc năm.",
      "Cập nhật tình trạng: đã thanh toán, thanh toán một phần hoặc chưa thanh toán.",
      "Khoản tương tự kỳ trước thì dùng “Nhân đôi”.",
    ],
    notes: ["Chi phí của xưởng dịch vụ ghi ở Chi phí vận hành Garage."],
  },
  "posting-rules-finance": {
    purpose:
      "Quy định mỗi loại giao dịch ghi Nợ, Có vào tài khoản nào, để hệ thống tự tạo bút toán.",
    steps: [
      "Xem khu “Chưa cấu hình” để biết phân loại nào còn thiếu quy tắc.",
      "Bấm “Thêm quy tắc”, chọn phân loại và chiều giao dịch.",
      "Thêm các dòng Nợ, Có với tài khoản tương ứng rồi lưu.",
    ],
    notes: ["Phân loại chưa có quy tắc thì không tạo được bút toán tự động."],
  },
  "journal-entries-finance": {
    purpose:
      "Sổ nhật ký chung: tạo bút toán từ hóa đơn và dòng tiền, kiểm tra rồi duyệt.",
    steps: [
      "Chọn khoảng ngày và tạo bút toán chờ duyệt từ chứng từ trong kỳ.",
      "Mở từng bút toán, kiểm tra các dòng Nợ, Có và chứng từ gốc.",
      "Đúng thì bấm “Duyệt”, sai thì bấm “Từ chối”.",
    ],
    notes: [
      "Chỉ duyệt được khi tổng Nợ bằng tổng Có.",
      "Loại giao dịch chưa có quy tắc hạch toán thì khai báo ở Quy tắc hạch toán trước.",
      "Bút toán báo lệch nguồn nghĩa là chứng từ gốc đã đổi sau khi tạo bút toán.",
    ],
  },
  "financial-statements-finance": {
    purpose:
      "Xem kết quả kinh doanh (B02), lưu chuyển tiền tệ (B03), cân đối kế toán (B01) theo tháng và cân đối số phát sinh theo kỳ.",
    steps: [
      "Chọn năm, sổ (tài chính hoặc quản trị); bật “Gồm bút toán chờ duyệt” nếu muốn xem trước.",
      "Tab Cân đối phát sinh: mở TK đã tách để xem từng TK con theo chi nhánh.",
      "Tab Kết quả kinh doanh và Cân đối kế toán: xem số từng tháng và cả năm.",
      "Tab Lưu chuyển tiền tệ (B03): số lấy từ sao kê và sổ quỹ; người chỉ có quyền sao kê hoặc sổ quỹ vẫn xem được tab này.",
    ],
    notes: [
      "Mẫu báo cáo theo chế độ kế toán trong Hồ sơ công ty (mặc định TT133); ô Chế độ chỉ đổi để xem tạm.",
      "Chi nhánh lấy theo chi nhánh đang chọn ở thanh trên cùng.",
    ],
  },
  "fixed-assets-finance": {
    purpose:
      "Theo dõi tài sản cố định và công cụ dụng cụ, tính khấu hao và phân bổ hằng tháng cho từng chi nhánh.",
    steps: [
      "Nhận hàng ở Đơn mua chung để có thẻ nháp, hoặc nhập số đầu kỳ cho tài sản cũ.",
      "Mở thẻ nháp, bấm “Đưa vào dùng” rồi chọn nhóm, số tháng và nơi chịu chi phí.",
      "Mỗi tháng mở tab Tính hằng tháng, xem trước rồi chốt từng chi nhánh.",
      "Điều chuyển, đổi giá trị, thanh lý hoặc báo mất làm ngay trên thẻ.",
    ],
    notes: [
      "Bút toán tự sinh và chờ duyệt ở Nhật ký chung.",
      "Phải chốt lần lượt từng tháng; chỉ bỏ chốt được tháng mới nhất khi bút toán chưa duyệt.",
    ],
  },
} satisfies HomeGuideMap;
