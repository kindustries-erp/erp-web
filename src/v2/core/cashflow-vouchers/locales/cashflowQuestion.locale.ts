/** Chat hỏi đáp dòng tiền (khóa `v2.cashflowVouchers.question.*`). */
export const cashflowQuestionVi = {
  title: "Hỏi về dòng tiền",
  subtitle: "Tra sao kê, sổ quỹ và hóa đơn đã gắn",
  launcher: "Hỏi về dòng tiền",
  greeting:
    "Gõ số tiền, ngày, mã giao dịch, số hóa đơn hoặc tên đối tác. Ví dụ: 12.500.000 ngày 15/12",
  placeholder: "Ví dụ: 12.500.000 ngày 15/12",
  send: "Gửi",
  checking: "Đang tra dòng tiền",
  error: "Chưa tra được dòng tiền. Thử gửi lại câu hỏi.",
  notFound:
    "Không thấy dòng tiền nào khớp. Thử số tiền, mã giao dịch, số hóa đơn hoặc tên đối tác.",
  choose: "Có {{total}} dòng khớp. Chọn dòng cần xem:",
  chooseMore:
    "Có {{total}} dòng khớp, đang hiện {{shown}} dòng mới nhất. Chọn một dòng, hoặc hỏi lại kèm ngày hay số tiền:",
  direction: { IN: "Thu", OUT: "Chi" },
  source: { BANK: "Ngân hàng", CASH: "Sổ quỹ" },
  date: "Ngày",
  partner: "Đối tác",
  description: "Diễn giải",
  invoices: "Hóa đơn",
  noInvoice: "Chưa có",
  netted: "Đã cấn",
  garageVouchers: "Phiếu garage",
  openDetail: "Mở chi tiết",
  verdict: {
    CANCELLED: "Dòng tiền đã hủy",
    NETTED_FULL: "Đã cấn đủ",
    NETTED_PARTIAL: "Còn {{amount}} chưa cấn",
    LINKED_NOT_NETTED: "Đã gắn hóa đơn nhưng chưa cấn trừ",
    NO_INVOICE_NEEDED: "Không cần hóa đơn",
    INVOICE_PENDING: "Đang chờ hóa đơn",
    NOT_LINKED: "Chưa gắn hóa đơn nào",
  },
};

export const cashflowQuestionEn: typeof cashflowQuestionVi = {
  title: "Ask about cash flow",
  subtitle: "Look up statements, cash book and linked invoices",
  launcher: "Ask about cash flow",
  greeting:
    "Type an amount, date, transaction code, invoice number or partner name. Example: 12,500,000 on 15/12",
  placeholder: "Example: 12,500,000 on 15/12",
  send: "Send",
  checking: "Looking up transactions",
  error: "Could not look that up. Try sending the question again.",
  notFound:
    "No matching transaction. Try an amount, transaction code, invoice number or partner name.",
  choose: "{{total}} transactions match. Pick one:",
  chooseMore:
    "{{total}} transactions match; showing the latest {{shown}}. Pick one, or ask again with a date or amount:",
  direction: { IN: "In", OUT: "Out" },
  source: { BANK: "Bank", CASH: "Cash book" },
  date: "Date",
  partner: "Partner",
  description: "Description",
  invoices: "Invoices",
  noInvoice: "None",
  netted: "Netted",
  garageVouchers: "Garage vouchers",
  openDetail: "Open details",
  verdict: {
    CANCELLED: "This transaction is cancelled",
    NETTED_FULL: "Fully netted",
    NETTED_PARTIAL: "{{amount}} not netted yet",
    LINKED_NOT_NETTED: "Invoice linked but not netted",
    NO_INVOICE_NEEDED: "No invoice needed",
    INVOICE_PENDING: "Waiting for the invoice",
    NOT_LINKED: "No invoice linked",
  },
};
