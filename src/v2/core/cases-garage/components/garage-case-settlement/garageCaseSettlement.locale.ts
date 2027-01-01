import {
  registerV2ModuleLocale,
  type V2ModuleLocale,
} from "@/v2/shared/locales/moduleRegistry";

export const garageCaseSettlementLocale: V2ModuleLocale = {
  vi: {
    loadFailed: "Không tải được các khoản thanh toán của phiếu",
    empty: "Phiếu chưa có khoản phải thu, phải trả nào",
    reconcile: {
      title: "Đối soát thu chi",
      column: {
        item: "Hạng mục",
        voucher: { RECEIVABLE: "Phiếu thu", PAYABLE: "Phiếu chi" },
        statement: "Sao kê",
        invoice: "Hóa đơn",
        amount: "Số tiền",
        status: "Tình trạng",
        actions: "Thao tác",
      },
      section: {
        RECEIVABLE: "Phải thu",
        PAYABLE: "Phải trả",
        OTHER_RECEIPT: "Thu khác",
        OTHER_PAYMENT: "Chi khác",
      },
      hint: {
        RECEIVABLE: "Khách và bảo hiểm trả cho garage",
        PAYABLE: "Garage trả cho nhà cung cấp, thợ ngoài",
        OTHER_RECEIPT:
          "Đã thu của phiếu này, không nằm trong {{amount}} phải thu ở trên",
        OTHER_PAYMENT:
          "Đã chi cho phiếu này, không nằm trong {{amount}} phải trả ở trên",
      },
      hintAlone: {
        OTHER_RECEIPT: "Đã thu của phiếu này, không tính vào phải thu",
        OTHER_PAYMENT: "Đã chi cho phiếu này, không tính vào phải trả",
      },
      item: {
        CUSTOMER: "Khách hàng",
        INSURER: "Bảo hiểm",
        INVOICE: "Hóa đơn chưa nối với tiền",
        STOCK: "Phụ tùng xuất kho",
        OTHER_RECEIPT: "Thu khác",
        OTHER_PAYMENT: "Chi khác",
      },
      settled: { RECEIVABLE: "Đã thu", PAYABLE: "Đã chi" },
      settledAll: { RECEIVABLE: "Đã thu đủ", PAYABLE: "Đã chi đủ" },
      remaining: "Còn {{amount}}",
      referenceNote:
        "Phiếu này không theo dõi công nợ, số phải thu chỉ để đối chiếu.",
      status: {
        MATCHED: "Khớp",
        NO_STATEMENT: "Thiếu sao kê",
        NO_INVOICE: "Thiếu hóa đơn",
        NO_STATEMENT_INVOICE: "Thiếu sao kê, hóa đơn",
        NOT_NETTED: "Chưa cấn",
        UNPAID: { RECEIVABLE: "Chưa thu", PAYABLE: "Chưa chi" },
        REVIEW: "Cần xem lại",
        PENDING: "Chờ duyệt",
        NO_INVOICE_NEEDED: "Không cần HĐ",
        INVOICE_HIDDEN: "Không xem được HĐ",
        STOCK: "Theo dõi ở đơn mua",
      },
      cash: "Tiền mặt",
      direct: "Đã trừ nợ, không qua phiếu thu chi hiển thị ở đây",
      none: "Chưa có",
      statementHidden: "Đã gắn, bạn không có quyền xem",
      outsideCase: "Không thuộc phiếu này",
      expected: "{{count}} phiếu dự thu, dự chi",
      cancelled: "{{count}} phiếu đã hủy",
      idleNote: "không tính vào tổng",
    },
    needsOutInvoice:
      "Phiếu xe ngoài chưa vào công nợ. Gắn hóa đơn đầu ra trước, sau đó thu tiền ở đây.",
    linkOutInvoice: "Gắn hóa đơn đầu ra",
    action: {
      PAY: { RECEIVABLE: "Thu tiền", PAYABLE: "Chi tiền" },
      COMPLETE: "Bổ sung",
      more: "Thao tác khác",
      releaseStatement: "Gỡ sao kê {{code}}",
      releaseInvoice: "Gỡ hóa đơn {{code}}",
      cancelVoucherCode: "Hủy phiếu {{code}}",
      release: "Gỡ",
      cancelVoucher: "Hủy phiếu",
      cancel: "Hủy",
      save: "Lưu",
      keep: "Giữ lại",
      open: "Xem {{code}}",
    },
    money: { ofVoucher: "chung phiếu {{amount}}" },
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
    reconcile: {
      title: "Reconciliation",
      column: {
        item: "Item",
        voucher: { RECEIVABLE: "Receipt", PAYABLE: "Payment" },
        statement: "Statement",
        invoice: "Invoice",
        amount: "Amount",
        status: "Status",
        actions: "Actions",
      },
      section: {
        RECEIVABLE: "Receivable",
        PAYABLE: "Payable",
        OTHER_RECEIPT: "Other receipts",
        OTHER_PAYMENT: "Other payments",
      },
      hint: {
        RECEIVABLE: "Paid to the garage by the customer and insurer",
        PAYABLE: "Paid by the garage to suppliers and outside workers",
        OTHER_RECEIPT:
          "Collected for this case, not part of the {{amount}} receivable above",
        OTHER_PAYMENT:
          "Paid for this case, not part of the {{amount}} payable above",
      },
      hintAlone: {
        OTHER_RECEIPT: "Collected for this case, not counted as receivable",
        OTHER_PAYMENT: "Paid for this case, not counted as payable",
      },
      item: {
        CUSTOMER: "Customer",
        INSURER: "Insurer",
        INVOICE: "Invoices not linked to money",
        STOCK: "Parts from stock",
        OTHER_RECEIPT: "Other receipt",
        OTHER_PAYMENT: "Other payment",
      },
      settled: { RECEIVABLE: "Collected", PAYABLE: "Paid" },
      settledAll: { RECEIVABLE: "Fully collected", PAYABLE: "Fully paid" },
      remaining: "{{amount}} left",
      referenceNote:
        "This case is not in the debt ledger; the receivable is for comparison only.",
      status: {
        MATCHED: "Matched",
        NO_STATEMENT: "No statement",
        NO_INVOICE: "No invoice",
        NO_STATEMENT_INVOICE: "No statement, invoice",
        NOT_NETTED: "Not netted",
        UNPAID: { RECEIVABLE: "Not collected", PAYABLE: "Not paid" },
        REVIEW: "Needs review",
        PENDING: "Pending",
        NO_INVOICE_NEEDED: "No invoice needed",
        INVOICE_HIDDEN: "Invoice hidden",
        STOCK: "Tracked on purchase order",
      },
      cash: "Cash",
      direct: "Deducted from debt without a voucher shown here",
      none: "None",
      statementHidden: "Linked, you cannot view it",
      outsideCase: "Not in this case",
      expected: "{{count}} expected voucher(s)",
      cancelled: "{{count}} cancelled voucher(s)",
      idleNote: "not counted in totals",
    },
    needsOutInvoice:
      "This outside-vehicle case is not in the debt ledger yet. Link a sales invoice first, then collect here.",
    linkOutInvoice: "Link sales invoice",
    action: {
      PAY: { RECEIVABLE: "Collect", PAYABLE: "Pay" },
      COMPLETE: "Complete",
      more: "More actions",
      releaseStatement: "Remove statement {{code}}",
      releaseInvoice: "Remove invoice {{code}}",
      cancelVoucherCode: "Cancel voucher {{code}}",
      release: "Remove",
      cancelVoucher: "Cancel voucher",
      cancel: "Cancel",
      save: "Save",
      keep: "Keep",
      open: "View {{code}}",
    },
    money: { ofVoucher: "shared voucher {{amount}}" },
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
