/** Trạng thái hóa đơn của dòng tiền (khóa `v2.cashflowVouchers.invoiceStatus.*`). */
export const cashflowInvoiceStatusVi = {
  label: "Hóa đơn",
  HAS: "Có HĐ",
  NONE: "Không HĐ",
  PENDING: "Chưa có HĐ",
  unset: "Chưa xác định",
  hint: {
    HAS: "Đã có hóa đơn hoặc chứng từ; hạch toán sổ tài chính.",
    NONE: "Chốt không có hóa đơn; hạch toán sổ quản trị.",
    PENDING:
      "Trả trước hoặc nhận trước, sẽ có hóa đơn; hạch toán sổ tài chính.",
  },
};

export const cashflowInvoiceStatusEn: typeof cashflowInvoiceStatusVi = {
  label: "Invoice",
  HAS: "Invoiced",
  NONE: "No invoice",
  PENDING: "Invoice pending",
  unset: "Not set",
  hint: {
    HAS: "Invoice or voucher received; posts to the financial book.",
    NONE: "No invoice will be issued; posts to the management book.",
    PENDING: "Prepayment with an invoice to come; posts to the financial book.",
  },
};
