import {
  registerV2ModuleLocale,
  type V2ModuleLocale,
} from "@/v2/shared/locales";

/** Chữ của drawer xuất báo cáo kỳ ở tab Tổng quan (`v2.garagePeriodReport.*`); tên mục giữ như V1. */
export const garagePeriodReportLocale: V2ModuleLocale = {
  vi: {
    button: "Xuất báo cáo kỳ",
    title: "Xuất Excel báo cáo kỳ",
    subtitle:
      "Chọn kỳ và các mục cần xuất. File gồm mọi chi nhánh, tải lại được ở lịch sử.",
    sectionsTitle: "Mục báo cáo",
    groupTitle: "Nội dung báo cáo",
    sections: {
      overview: "Báo cáo (tổng quan)",
      pnl: "Báo cáo lợi nhuận",
      receivables: "Công nợ phải thu",
      payables: "Công nợ phải trả",
      overdue: "Nợ quá hạn cần chú ý",
      cashflow: "Thu chi trong kỳ",
    },
    noSection: "Chọn ít nhất một mục báo cáo.",
  },
  en: {
    button: "Export period report",
    title: "Export period report to Excel",
    subtitle:
      "Choose the period and the sections. The file covers every branch and stays in the history.",
    sectionsTitle: "Report sections",
    groupTitle: "Report content",
    sections: {
      overview: "Overview report",
      pnl: "Profit report",
      receivables: "Receivables",
      payables: "Payables",
      overdue: "Overdue debts",
      cashflow: "Cash flow in period",
    },
    noSection: "Choose at least one report section.",
  },
};

registerV2ModuleLocale("garagePeriodReport", garagePeriodReportLocale);
