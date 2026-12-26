import { registerV2ModuleLocale } from "@/v2/shared/locales";

/** Từ điển i18n V2 cho Báo cáo tài chính (`v2.financialStatements.*`). */
registerV2ModuleLocale("financialStatements", {
  vi: {
    title: "Báo cáo tài chính (v2)",
    description:
      "Cân đối phát sinh, kết quả kinh doanh, cân đối kế toán và lưu chuyển tiền tệ",
    tabs: {
      trialBalance: "Cân đối phát sinh",
      b02: "Kết quả kinh doanh",
      b01: "Cân đối kế toán",
      b03: "Lưu chuyển tiền tệ",
    },
    filter: {
      year: "Năm",
      period: "Kỳ",
      wholeYear: "Cả năm",
      month: "Tháng {{month}}",
      book: "Sổ",
      regime: "Chế độ",
      includePending: "Gồm bút toán chờ duyệt",
    },
    book: {
      FINANCIAL: "Sổ tài chính",
      MANAGEMENT: "Sổ quản trị",
      ALL: "Cả hai sổ",
    },
    regime: { TT200: "TT200", TT133: "TT133" },
    table: {
      item: "Chỉ tiêu",
      code: "Mã",
      opening: "Đầu năm",
      month: "T",
      total: "Cả năm",
      closing: "Cuối năm",
      account: "Tài khoản",
      accountName: "Tên tài khoản",
      openingDebit: "Dư Nợ đầu kỳ",
      openingCredit: "Dư Có đầu kỳ",
      debit: "Phát sinh Nợ",
      credit: "Phát sinh Có",
      closingDebit: "Dư Nợ cuối kỳ",
      closingCredit: "Dư Có cuối kỳ",
      totals: "Tổng cộng",
    },
    form: "Mẫu {{form}}",
    balanced: "Bảng cân: tổng Nợ = tổng Có",
    unbalanced: "Bảng KHÔNG cân, kiểm tra lại bút toán",
    b01Unbalanced:
      "Tổng tài sản khác tổng nguồn vốn, xem dòng Chênh lệch và Chưa phân loại",
    empty: "Chưa có số liệu trong kỳ",
    loadError: "Không tải được báo cáo",
    b03Partial: {
      bank: "Báo cáo chưa đủ: chỉ gồm sao kê ngân hàng, vì tài khoản không có quyền xem sổ quỹ.",
      cash: "Báo cáo chưa đủ: chỉ gồm sổ quỹ tiền mặt, vì tài khoản không có quyền xem sao kê.",
    },
    notes: {
      SOURCE_POSTED: "Số liệu lấy từ bút toán V2 đã ghi sổ.",
      SOURCE_WITH_PENDING:
        "Số liệu lấy từ bút toán V2, gồm cả bút toán chờ duyệt (xem trước).",
      NET_RECEIVABLE_PAYABLE:
        "Công nợ 131/331 tính trên số ròng của TK, chưa tách theo từng khách hàng / nhà cung cấp.",
      NO_CLOSING_911:
        "Chưa có bút toán kết chuyển 911: lợi nhuận trong kỳ cộng thẳng vào lợi nhuận chưa phân phối.",
      UNASSIGNED_BRANCH_EXCLUDED:
        "Dòng bút toán chưa gắn chi nhánh không tính khi lọc theo chi nhánh.",
    },
  },
  en: {
    title: "Financial statements (v2)",
    description: "Trial balance, income statement, balance sheet and cash flow",
    tabs: {
      trialBalance: "Trial balance",
      b02: "Income statement",
      b01: "Balance sheet",
      b03: "Cash flow",
    },
    filter: {
      year: "Year",
      period: "Period",
      wholeYear: "Whole year",
      month: "Month {{month}}",
      book: "Book",
      regime: "Regime",
      includePending: "Include pending entries",
    },
    book: {
      FINANCIAL: "Financial book",
      MANAGEMENT: "Management book",
      ALL: "Both books",
    },
    regime: { TT200: "TT200", TT133: "TT133" },
    table: {
      item: "Item",
      code: "Code",
      opening: "Opening",
      month: "M",
      total: "Year",
      closing: "Closing",
      account: "Account",
      accountName: "Account name",
      openingDebit: "Opening debit",
      openingCredit: "Opening credit",
      debit: "Debit",
      credit: "Credit",
      closingDebit: "Closing debit",
      closingCredit: "Closing credit",
      totals: "Total",
    },
    form: "Form {{form}}",
    balanced: "Balanced: total debit = total credit",
    unbalanced: "NOT balanced, check the journal entries",
    b01Unbalanced:
      "Total assets differ from total sources, see the Difference and Unmapped rows",
    empty: "No figures in this period",
    loadError: "Could not load the report",
    b03Partial: {
      bank: "Partial report: bank statements only, because this account cannot view cash books.",
      cash: "Partial report: cash books only, because this account cannot view bank statements.",
    },
    notes: {
      SOURCE_POSTED: "Figures come from posted V2 journal entries.",
      SOURCE_WITH_PENDING:
        "Figures come from V2 journal entries, including pending ones (preview).",
      NET_RECEIVABLE_PAYABLE:
        "Receivables/payables 131/331 use the account's net balance, not split by customer / supplier.",
      NO_CLOSING_911:
        "No 911 closing entries yet: profit for the period is added directly to retained earnings.",
      UNASSIGNED_BRANCH_EXCLUDED:
        "Entry lines without a branch are excluded when filtering by branch.",
    },
  },
});
