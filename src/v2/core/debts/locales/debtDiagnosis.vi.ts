/** Nhánh `v2.debts.diagnosis.*`: chat "vì sao còn nợ". */
export const debtDiagnosisVi = {
  launcher: "Hỏi vì sao khách còn nợ",
  title: "Vì sao còn nợ?",
  subtitle: "Kiểm tra hóa đơn, phiếu thu và sao kê",
  greeting:
    "Nhập biển số, số phiếu dịch vụ hoặc số tiền. Tôi sẽ kiểm tra hóa đơn, phiếu thu rồi sao kê ngân hàng của từng phiếu.",
  placeholder: "Biển số, số phiếu hoặc số tiền",
  send: "Gửi",
  checking: "Đang kiểm tra",
  error: "Không kiểm tra được. Vui lòng thử lại.",
  notFound:
    "Không tìm thấy phiếu dịch vụ nào. Hãy thử biển số, số phiếu hoặc số tiền. Phiếu thu chi chưa gắn phiếu dịch vụ không tìm được ở đây.",
  choose:
    "Có {{count}} xe khớp, hiện {{shown}} xe nợ nhiều nhất. Chọn xe cần xem:",
  chooseCase:
    "Có {{count}} phiếu khớp, hiện {{shown}} phiếu. Chọn phiếu cần xem:",
  paidUp: "Đã thu đủ",
  noDebt:
    "Phiếu {{code}} đang ở trạng thái {{status}}, chưa có khoản phải thu.",
  noDebtMany: "Có {{count}} phiếu khớp, chưa phiếu nào có khoản phải thu.",
  match: {
    label: "Khớp {{parts}}",
    TOTAL: "tổng phiếu",
    CUSTOMER: "phần khách trả",
    INSURER: "phần bảo hiểm trả",
    OUTSTANDING: "số còn nợ",
    RECEIPT: "phiếu thu",
    PAYMENT: "phiếu chi",
  },
  summary:
    "{{subject}}: {{count}} phiếu, {{todo}} cần xử lý, {{done}} đã xong. Còn nợ {{amount}}.",
  coverage:
    "Sao kê đã nhập đến {{bank}}, sổ quỹ tiền mặt đến {{cash}}. Tiền về sau các ngày này chưa được tính.",
  omitted: "Còn {{count}} phiếu khác của xe này không hiện.",
  owes: "Còn nợ {{amount}}",
  settled: "Đã xong",
  noSender: "Không rõ người gửi",
  party: { CUSTOMER: "Khách hàng", INSURER: "Bảo hiểm" },
  paidOf: "Đã thu {{paid}} / {{expected}}",
  invoice: {
    OK: "Đúng {{actual}}.",
    MISMATCH:
      "Sai: đã xuất {{actual}}, phiếu dịch vụ là {{expected}}, lệch {{difference}}.",
    MISSING: "Chưa có hóa đơn. Phiếu phải xuất {{expected}}.",
    NOT_REQUIRED: "Phiếu không xuất hóa đơn.",
  },
  invoiceNumbers: "Số",
  ledgerMismatch:
    "Phần khách và bảo hiểm trên sổ nợ cộng lại lệch {{amount}} so với tổng phiếu.",
  needsAction: "Cần xử lý",
  open: "Mở {{code}}",
  copy: "Sao chép {{code}}",
  viewBankLine: "Xem sao kê",
  expand: "Mở chi tiết {{code}}",
  collapse: "Thu gọn {{code}}",
  amounts: {
    expected: "Phải thu",
    paid: "Đã thu",
    due: "Còn thiếu",
    over: "Thu dư",
  },
  steps: { invoice: "1. Hóa đơn", receipt: "2. Phiếu thu", bank: "3. Sao kê" },
  receiptStep: {
    NONE: "Chưa có phiếu thu.",
    SHORT: "Đã thu {{paid}}, còn thiếu {{due}}.",
    FULL: "Đã thu đủ {{paid}}.",
    OVER: "Thu dư {{over}}.",
  },
  bankStep: {
    SKIPPED: "Không đối chiếu sao kê vì phiếu không xuất hóa đơn.",
    UNLINKED: "{{count}} phiếu thu chưa gắn sao kê.",
    FOUND: "Sao kê có {{found}} chưa ghi phiếu thu.",
    EMPTY: "Chưa thấy tiền của phiếu này trên sao kê.",
    CASH: "Thu không qua ngân hàng, không đối chiếu sao kê.",
    LINKED: "Mọi phiếu thu đã gắn sao kê.",
  },
  todoLabel: "Việc cần làm",
  todoInvoice: {
    MISMATCH:
      "Sửa hóa đơn cho đúng {{expected}} rồi hỏi lại. Chưa kiểm tra tiền vì hóa đơn chưa đúng.",
    MISSING:
      "Xuất hóa đơn {{expected}} cho phiếu này rồi hỏi lại. Chưa kiểm tra tiền vì chưa có hóa đơn.",
  },
  todo: {
    PAID_NO_EVIDENCE: "Mở phiếu thu chưa gắn và gắn với dòng sao kê tương ứng.",
    OVERPAID:
      "Kiểm tra phần thu dư {{over}}: phiếu thu có ghi trùng hoặc ghi nhầm phiếu dịch vụ không.",
    UNDERPAID: "Khách còn thiếu {{due}}. Thu thêm rồi ghi phiếu thu.",
    UNDERPAID_NO_EVIDENCE:
      "Gắn phiếu thu với dòng sao kê, và thu thêm {{due}} còn thiếu.",
    UNPAID: "Chưa thu khoản nào. Thu {{due}} rồi ghi phiếu thu.",
    MONEY_FOUND_EXACT:
      "Tiền đã về đủ. Ghi phiếu thu {{found}} và gắn với dòng sao kê ở trên.",
    MONEY_FOUND_LESS:
      "Ghi phiếu thu {{found}} từ dòng sao kê ở trên. Sau đó khách còn thiếu {{short}}.",
    MONEY_FOUND_MORE:
      "Sao kê có {{found}}, nhiều hơn số còn nợ {{due}}. Kiểm tra có đúng tiền của phiếu này rồi mới ghi phiếu thu.",
  },
  receipt: "Phiếu thu {{code}} · {{date}} · {{amount}}",
  evidence: {
    LINKED: "Đã gắn sao kê {{date}}, {{sender}}",
    MATCHED: "Chưa gắn sao kê. Có dòng khớp {{date}}, {{sender}}",
    NOT_BANK: "{{method}}, không đối chiếu sao kê",
    NONE: "Chưa gắn sao kê, không thấy dòng khớp",
    NOT_REQUIRED: "{{method}}",
  },
  unallocated: "Phiếu thu còn {{amount}} chưa chia",
  createReceipt: "Tạo phiếu thu",
  hasReceipt: "Đã có phiếu thu {{codes}}",
  candidates: "Tiền có thể của phiếu này trên sao kê",
  signals: {
    PLATE: "Đúng biển số",
    CASE_CODE: "Đúng mã phiếu",
    INVOICE_NO: "Đúng số hóa đơn",
    NAME: "Đúng tên",
    AMOUNT: "Đúng số tiền",
    OTHER_PLATE: "Ghi biển số khác",
  },
  usedBy: "Đã dùng cho {{codes}}, còn {{amount}}",
  confirm: "Đúng là tiền trả cho phiếu này",
  confirmed: "Đã xác nhận {{date}} {{name}}",
  confirmError: "Không lưu được xác nhận. Vui lòng thử lại.",
  remove: "Bỏ xác nhận",
  removeTitle: "Bỏ xác nhận dòng tiền?",
  removeMessage:
    "Dòng sao kê này sẽ không còn được ghi nhận là tiền trả cho phiếu. Công nợ và phiếu thu không thay đổi.",
};
