import {
  registerV2ModuleLocale,
  type V2ModuleLocale,
} from "@/v2/shared/locales/moduleRegistry";

export const garageCaseSettlementLocale: V2ModuleLocale = {
  vi: {
    loadFailed: "Không tải được các khoản thanh toán của phiếu",
    empty: "Phiếu chưa có khoản phải thu, phải trả nào",
    needsOutInvoice:
      "Phiếu xe ngoài chưa vào công nợ. Gắn hóa đơn đầu ra trước, sau đó thu tiền ở đây.",
    linkOutInvoice: "Gắn hóa đơn đầu ra",
    otherVouchers: "Phiếu thu chi khác",
    group: { RECEIVABLE: "Thu", PAYABLE: "Chi" },
    due: { RECEIVABLE: "Phải thu", PAYABLE: "Phải trả" },
    action: {
      PAY: { RECEIVABLE: "Thu tiền", PAYABLE: "Chi tiền" },
      COMPLETE: "Bổ sung",
      done: "Xong",
      release: "Gỡ",
      cancelVoucher: "Hủy phiếu",
      cancel: "Hủy",
      save: "Lưu",
      keep: "Giữ lại",
      open: "Xem {{code}}",
    },
    step: { money: "Tiền", statement: "Sao kê", invoice: "Hóa đơn" },
    money: {
      full: { RECEIVABLE: "Đã thu đủ", PAYABLE: "Đã chi đủ" },
      left: { RECEIVABLE: "Còn {{amount}}", PAYABLE: "Còn {{amount}}" },
      none: { RECEIVABLE: "Chưa thu", PAYABLE: "Chưa chi" },
      cash: "tiền mặt",
      ofVoucher: "trong phiếu {{amount}}",
    },
    statement: {
      linked: "Đã gắn",
      missing: "Chưa gắn",
      notNetted: "Chưa cấn với hóa đơn",
      hidden: "Đã gắn, bạn không có quyền xem sao kê này",
    },
    invoice: {
      full: "Đủ",
      missing: "Thiếu {{amount}}",
      none: "Chưa có hóa đơn",
      waiting: "Chưa cấn",
      notIssued: "Không xuất hóa đơn",
      review: "Cần xem lại",
      inCase: "có trong phiếu",
      stock: "Theo dõi ở đơn mua",
    },
    modal: {
      titlePay: { RECEIVABLE: "Thu tiền", PAYABLE: "Chi tiền" },
      titleComplete: "Bổ sung",
      left: "Còn nợ {{amount}}",
      sourceTitle: {
        RECEIVABLE: "Tiền về từ đâu?",
        PAYABLE: "Tiền chi từ đâu?",
      },
      voucherTitle: "Sao kê của phiếu {{code}} · {{amount}}",
      source: {
        STATEMENT: "Sao kê",
        CASH: "Tiền mặt",
        VOUCHER: "Phiếu {{code}} đã có",
        NONE: {
          RECEIVABLE: "Chưa thu, chỉ cấn hóa đơn",
          PAYABLE: "Chưa chi, chỉ cấn hóa đơn",
        },
      },
      amount: { RECEIVABLE: "Số tiền thu", PAYABLE: "Số tiền chi" },
      date: { RECEIVABLE: "Ngày thu", PAYABLE: "Ngày chi" },
      invoiceTitle: "Hóa đơn",
      allocated: "Đã cấn",
      nettingOnly: "Tiền, sao kê và hóa đơn đã đủ, chỉ còn cấn với nhau.",
      invoiceLater: "Chưa có hóa đơn thì bỏ trống, bổ sung sau.",
      statementSearch: "Tìm mã, nội dung, người chuyển, số tiền",
      statementLoading: "Đang tải sao kê",
      statementEmpty: "Không có dòng sao kê nào dùng được",
      statementFailed: "Không tải được danh sách sao kê",
      suggested: "Gợi ý",
      remaining: "còn {{amount}}",
      notEnough: "không đủ tiền",
    },
    preview: {
      save: "Khi bấm Lưu",
      confirm: "Khi xác nhận",
      loading: "Đang tính",
      failed: "Chưa xem trước được, vui lòng thử lại",
    },
    effect: {
      VOUCHER_CREATED: {
        RECEIVABLE: {
          statement: "Tạo phiếu thu {{amount}}, gắn sao kê {{statement}}",
          cash: "Tạo phiếu thu {{amount}}, tiền mặt",
        },
        PAYABLE: {
          statement: "Tạo phiếu chi {{amount}}, gắn sao kê {{statement}}",
          cash: "Tạo phiếu chi {{amount}}, tiền mặt",
        },
      },
      STATEMENT_LINKED:
        "Gắn sao kê {{statementCode}} vào phiếu {{voucherCode}}",
      INVOICE_ALLOCATED: "Cấn hóa đơn {{invoiceCode}} vào khoản: {{amount}}",
      INVOICE_RELEASED: "Gỡ hóa đơn {{invoiceCode}} khỏi khoản: {{amount}}",
      STATEMENT_NETTED:
        "Cấn sao kê {{statementCode}} với hóa đơn {{invoiceCode}}: {{amount}}",
      STATEMENT_UNNETTED:
        "Gỡ phần cấn sao kê {{statementCode}} với hóa đơn {{invoiceCode}}: {{amount}}",
      VOUCHER_CANCELLED: "Hủy phiếu {{voucherCode}}: {{amount}}",
      STATEMENT_UNLINKED:
        "Gỡ sao kê {{statementCode}} khỏi phiếu {{voucherCode}}",
      otherDebts: "Phiếu này còn trả cho {{count}} khoản khác",
      debtLeft: "Khoản này còn nợ {{amount}}",
      debtUp: "Nợ tăng lại {{amount}}",
      debtSame: "Công nợ không đổi",
    },
    error: {
      statement: "Chọn dòng sao kê",
      date: "Chọn ngày",
      amount: "Nhập số tiền",
      overDebt: "Khoản này chỉ còn nợ {{amount}}",
      overStatement: "Sao kê {{code}} chỉ còn {{amount}}",
      nothing: "Chọn sao kê hoặc hóa đơn",
    },
    release: {
      statement: "Gỡ sao kê {{code}}",
      invoice: "Gỡ hóa đơn {{code}}",
      voucher: "Hủy phiếu {{code}}",
    },
    toast: {
      saved: "Đã lưu",
      released: "Đã gỡ",
      cancelled: "Đã hủy phiếu",
      failed: "Không lưu được, vui lòng thử lại",
    },
  },
  en: {
    loadFailed: "Could not load the payment lines of this case",
    empty: "This case has no receivables or payables yet",
    needsOutInvoice:
      "This outside-vehicle case is not in the debt ledger yet. Link a sales invoice first, then collect here.",
    linkOutInvoice: "Link sales invoice",
    otherVouchers: "Other vouchers",
    group: { RECEIVABLE: "Receivable", PAYABLE: "Payable" },
    due: { RECEIVABLE: "Receivable", PAYABLE: "Payable" },
    action: {
      PAY: { RECEIVABLE: "Collect", PAYABLE: "Pay" },
      COMPLETE: "Complete",
      done: "Done",
      release: "Remove",
      cancelVoucher: "Cancel voucher",
      cancel: "Cancel",
      save: "Save",
      keep: "Keep",
      open: "View {{code}}",
    },
    step: { money: "Money", statement: "Statement", invoice: "Invoice" },
    money: {
      full: { RECEIVABLE: "Fully collected", PAYABLE: "Fully paid" },
      left: { RECEIVABLE: "{{amount}} left", PAYABLE: "{{amount}} left" },
      none: { RECEIVABLE: "Not collected", PAYABLE: "Not paid" },
      cash: "cash",
      ofVoucher: "of voucher {{amount}}",
    },
    statement: {
      linked: "Linked",
      missing: "Not linked",
      notNetted: "Not netted with the invoice",
      hidden: "Linked, you cannot view this statement",
    },
    invoice: {
      full: "Complete",
      missing: "Missing {{amount}}",
      none: "No invoice yet",
      waiting: "Not matched",
      notIssued: "No invoice issued",
      review: "Needs review",
      inCase: "linked to the case",
      stock: "Tracked on purchase order",
    },
    modal: {
      titlePay: { RECEIVABLE: "Collect", PAYABLE: "Pay" },
      titleComplete: "Complete",
      left: "Outstanding {{amount}}",
      sourceTitle: {
        RECEIVABLE: "Where did the money come from?",
        PAYABLE: "Where is the money paid from?",
      },
      voucherTitle: "Statement for voucher {{code}} · {{amount}}",
      source: {
        STATEMENT: "Statement",
        CASH: "Cash",
        VOUCHER: "Existing voucher {{code}}",
        NONE: {
          RECEIVABLE: "Not collected, invoice only",
          PAYABLE: "Not paid, invoice only",
        },
      },
      amount: { RECEIVABLE: "Amount collected", PAYABLE: "Amount paid" },
      date: { RECEIVABLE: "Date collected", PAYABLE: "Date paid" },
      invoiceTitle: "Invoices",
      allocated: "Matched",
      nettingOnly:
        "Money, statement and invoice are in place. They only need netting.",
      invoiceLater: "Leave empty if there is no invoice yet; add it later.",
      statementSearch: "Search code, content, sender, amount",
      statementLoading: "Loading statements",
      statementEmpty: "No statement line is available",
      statementFailed: "Could not load statements",
      suggested: "Suggested",
      remaining: "{{amount}} left",
      notEnough: "not enough",
    },
    preview: {
      save: "When you save",
      confirm: "When you confirm",
      loading: "Calculating",
      failed: "Could not preview, please try again",
    },
    effect: {
      VOUCHER_CREATED: {
        RECEIVABLE: {
          statement:
            "Create receipt {{amount}} and link statement {{statement}}",
          cash: "Create receipt {{amount}}, cash",
        },
        PAYABLE: {
          statement:
            "Create payment {{amount}} and link statement {{statement}}",
          cash: "Create payment {{amount}}, cash",
        },
      },
      STATEMENT_LINKED:
        "Link statement {{statementCode}} to voucher {{voucherCode}}",
      INVOICE_ALLOCATED:
        "Match invoice {{invoiceCode}} to this line: {{amount}}",
      INVOICE_RELEASED:
        "Remove invoice {{invoiceCode}} from this line: {{amount}}",
      STATEMENT_NETTED:
        "Net statement {{statementCode}} with invoice {{invoiceCode}}: {{amount}}",
      STATEMENT_UNNETTED:
        "Undo netting of statement {{statementCode}} with invoice {{invoiceCode}}: {{amount}}",
      VOUCHER_CANCELLED: "Cancel voucher {{voucherCode}}: {{amount}}",
      STATEMENT_UNLINKED:
        "Unlink statement {{statementCode}} from voucher {{voucherCode}}",
      otherDebts: "This voucher also pays {{count}} other line(s)",
      debtLeft: "Outstanding on this line: {{amount}}",
      debtUp: "Debt goes back up by {{amount}}",
      debtSame: "Debt unchanged",
    },
    error: {
      statement: "Select a statement line",
      date: "Select a date",
      amount: "Enter the amount",
      overDebt: "Only {{amount}} is outstanding on this line",
      overStatement: "Statement {{code}} has only {{amount}} left",
      nothing: "Select a statement or an invoice",
    },
    release: {
      statement: "Remove statement {{code}}",
      invoice: "Remove invoice {{code}}",
      voucher: "Cancel voucher {{code}}",
    },
    toast: {
      saved: "Saved",
      released: "Removed",
      cancelled: "Voucher cancelled",
      failed: "Could not save, please try again",
    },
  },
};

registerV2ModuleLocale("garageCaseSettlement", garageCaseSettlementLocale);
