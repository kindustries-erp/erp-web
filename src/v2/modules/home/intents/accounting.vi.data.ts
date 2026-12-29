import type { HomeIntentContentMap } from "./homeIntent.type";

export const accountingIntentsVi = {
  "payment-request": {
    question: "Tạo đề nghị mua hàng, dịch vụ để sếp duyệt",
    keywords: ["đề nghị thanh toán", "đề nghị mua", "xin duyệt chi", "DNTT"],
    steps: [
      "Mua cho xưởng dịch vụ: mở “Mua hàng Garage”, tab “Đề nghị mua hàng, dịch vụ”, bấm “Tạo đề nghị”.",
      "Thêm dòng loại “Hàng hóa” hoặc “Dịch vụ” và đính kèm ít nhất một tệp (ví dụ báo giá).",
      "Bấm “Lưu nháp” nếu còn sửa, hoặc “Tạo mới” để lưu và gửi duyệt luôn.",
    ],
    workaround:
      "Khoản mua ngoài xưởng (ví dụ văn phòng phẩm) chưa có đề nghị thanh toán riêng. Tạm thời xin duyệt ngoài phần mềm; chi xong thì ghi phiếu chi ở “Sao kê & sổ quỹ”, tab “Sổ quỹ tiền mặt”.",
  },
  "approve-pending": {
    question: "Duyệt các đề nghị và bút toán đang chờ",
    keywords: ["sếp duyệt", "chờ duyệt", "phê duyệt", "duyệt ở đâu"],
    steps: [
      "Bấm “Chờ duyệt” trên menu, hoặc bấm biểu tượng có số đếm cạnh chuông thông báo. Trang gom đề nghị mua, đơn mua và phiếu thu chi của Garage cùng bút toán đang chờ bạn.",
      "Bấm một dòng để mở chứng từ ở trang gốc, xem nội dung rồi bấm “Duyệt”. Loại nào có nút “Từ chối” thì từ chối ngay tại đó.",
      "Quay lại “Chờ duyệt”: chứng từ đã xử lý không còn trong danh sách.",
    ],
  },
  "stock-in-out": {
    question: "Nhập kho, xuất kho",
    keywords: ["phiếu nhập", "phiếu xuất", "điều chỉnh kho", "nhập xuất tồn"],
    steps: [
      "Kho phụ tùng của xưởng: mở “Chứng từ kho Garage”, tạo phiếu nhập mua hàng, nhập khác, xuất kho hoặc điều chỉnh.",
      "Kho chung: mở “Chứng từ kho”, bấm “Thêm mới” rồi chọn “Nhập kho”, “Xuất kho” hoặc “Điều chỉnh kho”.",
      "Thêm mã hàng, số lượng, kiểm tra rồi ghi sổ. Từ lúc này tồn kho mới thay đổi.",
    ],
  },
  accrual: {
    question: "Trích trước doanh thu, chi phí",
    keywords: ["trích trước", "phân bổ", "bút toán tay", "dồn tích"],
    steps: [],
    workaround:
      "Phần mềm chưa có bút toán tự nhập. Nút “Tạo bút toán” ở “Nhật ký chung” chỉ dựng bút toán từ hóa đơn, sao kê và phiếu đã có. Tạm thời theo dõi khoản trích trước ở sổ ngoài.",
  },
  "fix-journal": {
    question: "Sửa hoặc hủy một bút toán",
    keywords: [
      "điều chỉnh bút toán",
      "revert",
      "đảo bút toán",
      "hạch toán sai",
    ],
    steps: [
      "Mở “Nhật ký chung”.",
      "Bút toán ở tab “Chờ duyệt”: mở ra, bấm “Sửa bút toán” để sửa các dòng; sai hẳn thì bấm “Từ chối” hoặc “Xóa”.",
      "Bút toán ở tab “Đã ghi sổ”: bấm “Hủy bút toán”, rồi bấm “Tạo bút toán” để dựng lại từ chứng từ gốc.",
    ],
    workaround:
      "Chưa có bút toán đảo. Muốn điều chỉnh bút toán đã ghi sổ thì hủy và dựng lại như bước 3.",
  },
  "import-statement": {
    question: "Nhập sao kê ngân hàng, ghi phiếu thu chi tiền mặt",
    keywords: ["sao kê", "phiếu thu", "phiếu chi", "sổ quỹ"],
    steps: [
      "Mở “Sao kê & sổ quỹ”, tab “Sao kê ngân hàng”, bấm “Nhập sao kê” và chọn file .xlsx hoặc .csv của ngân hàng.",
      "Gán phân loại và mục đích cho từng giao dịch.",
      "Tiền mặt thì ghi phiếu thu, phiếu chi ở tab “Sổ quỹ tiền mặt”.",
    ],
  },
  "get-invoices": {
    question: "Lấy hóa đơn mua vào, bán ra về phần mềm",
    keywords: ["hóa đơn điện tử", "đồng bộ hóa đơn", "import XML", "GĐT"],
    steps: [
      "Mở “Hóa đơn”, bấm “Đồng bộ từ GĐT”, hoặc tải file lên bằng “Import XML hóa đơn”.",
      "Mở hóa đơn, gán phân loại và liên kết với đơn mua, đơn bán hoặc phiếu garage.",
    ],
  },
  "match-payment": {
    question: "Ghép tiền đã thu, đã chi với hóa đơn",
    keywords: ["cấn trừ", "đối soát", "gạch nợ", "công nợ"],
    steps: [
      "Từ sao kê: mở “Sao kê & sổ quỹ”, ghép giao dịch với hóa đơn để cấn trừ.",
      "Từ hóa đơn: mở “Hóa đơn”, bấm “Đối soát”; nhiều hóa đơn thì chọn các dòng rồi dùng “Đề xuất cấn trừ sao kê”.",
      "Xem kết quả ở “Công nợ theo đối tượng”.",
    ],
  },
  "post-journal": {
    question: "Tạo và duyệt bút toán từ chứng từ",
    keywords: ["hạch toán", "ghi sổ", "nhật ký chung", "định khoản"],
    steps: [
      "Mở “Nhật ký chung”, bấm “Tạo bút toán”, chọn khoảng ngày để dựng bút toán chờ duyệt.",
      "Mở từng bút toán, kiểm tra các dòng Nợ, Có và chứng từ gốc.",
      "Đúng thì bấm “Duyệt”, sai thì bấm “Từ chối”.",
    ],
  },
  "view-reports": {
    question: "Xem báo cáo tài chính B01, B02, B03",
    keywords: ["cân đối kế toán", "kết quả kinh doanh", "lưu chuyển tiền tệ"],
    steps: [
      "Mở “Báo cáo tài chính (v2)”, chọn năm và sổ.",
      "Xem tab “Cân đối phát sinh”, “Kết quả kinh doanh” (B02) và “Cân đối kế toán” (B01).",
      "Lưu chuyển tiền tệ: xem tab “Lưu chuyển tiền tệ” (B03), lấy từ sao kê và sổ quỹ.",
    ],
  },
  "add-account": {
    question: "Thêm tài khoản kế toán",
    keywords: ["hệ thống tài khoản", "tài khoản con", "TK"],
    steps: [
      "Mở “Hệ thống tài khoản”, tìm số tài khoản để chắc chưa có.",
      "Bấm “Thêm tài khoản”, nhập số tài khoản, tên, loại và tài khoản mẹ.",
    ],
  },
  "add-posting-rule": {
    question: "Khai báo quy tắc hạch toán cho một loại giao dịch",
    keywords: ["quy tắc hạch toán", "định khoản tự động", "chưa cấu hình"],
    steps: [
      "Mở “Quy tắc hạch toán”, xem khu “Chưa cấu hình” để biết phân loại nào còn thiếu.",
      "Bấm “Thêm quy tắc”, chọn phân loại và chiều giao dịch.",
      "Thêm các dòng Nợ, Có với tài khoản tương ứng rồi lưu.",
    ],
  },
  "opening-balance": {
    question: "Nhập số dư đầu kỳ",
    keywords: ["số dư đầu năm", "dư đầu kỳ", "chuyển số dư"],
    steps: [],
    workaround:
      "Chưa có màn hình nhập số dư đầu kỳ. Gửi bảng số dư cho quản trị hệ thống để nhập giúp.",
  },
  "close-period": {
    question: "Khóa sổ, kết chuyển cuối kỳ",
    keywords: ["khóa kỳ", "kết chuyển", "911", "chốt sổ"],
    steps: [],
    workaround:
      "Phần mềm chưa khóa kỳ và chưa kết chuyển tự động. Sau khi chốt số, thống nhất trong phòng không sửa chứng từ của kỳ đó.",
  },
} satisfies HomeIntentContentMap;
