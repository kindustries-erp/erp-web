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
    unifiedTitle: "Xuất Excel báo cáo Garage",
    unifiedSubtitle:
      "Chọn loại báo cáo rồi chọn kỳ. Dù mở từ tab nào, cùng loại và cùng kỳ sẽ ra cùng một file. Tải lại file đã tạo trong 24 tiếng",
    reportKindLabel: "Loại báo cáo",
    kindPeriod: "Báo cáo theo kỳ",
    kindCases: "Bảng kê phiếu dịch vụ",
    kindProfit: "Báo cáo lợi nhuận",
    periodHint: "Chọn một hoặc nhiều mục báo cáo kỳ.",
    casesDescription:
      "Xuất bảng kê chi tiết từng phiếu dịch vụ theo kỳ hoặc theo bộ lọc đang xem.",
    profitDescription:
      "Doanh thu, chi phí, lãi gộp từng phiếu đã hoàn thành, cộng theo tháng hoàn thành. Không gồm phiếu OJ.",
    baselineNote:
      "Đã thu, đã chi theo ngày giao dịch phiếu thu chi xưởng; nợ còn mở và tuổi nợ tính đến ngày xuất; kết quả kinh doanh tính theo tháng chứa ngày kết thúc kỳ.",
    sectionsTitle: "Mục báo cáo",
    groupTitle: "Nội dung báo cáo",
    sections: {
      overview: "Báo cáo (tổng quan)",
      pnl: "Báo cáo lợi nhuận",
      casePnl: "Chi tiết trong kỳ",
      debts: "Công nợ lũy kế",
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
    unifiedTitle: "Export Garage Report to Excel",
    unifiedSubtitle:
      "Choose report type and period. Same type and period produce the same file from any tab. Re-download within 24 hours.",
    reportKindLabel: "Report type",
    kindPeriod: "Period report",
    kindCases: "Service cases list",
    kindProfit: "Profit report",
    periodHint: "Select one or more period report sections.",
    casesDescription:
      "Export detailed service cases by period or by current table filters.",
    profitDescription:
      "Revenue, cost and gross profit of each completed case, totalled by completion month. OJ cases are excluded.",
    baselineNote:
      "Collected and paid follow workshop cashflow transaction date; open debt and aging are as of export date; P&L follows the month containing period end date.",
    sectionsTitle: "Report sections",
    groupTitle: "Report content",
    sections: {
      overview: "Overview report",
      pnl: "Profit report",
      casePnl: "Period details",
      debts: "Cumulative debts",
      receivables: "Receivables",
      payables: "Payables",
      overdue: "Overdue debts",
      cashflow: "Cash flow in period",
    },
    noSection: "Choose at least one report section.",
  },
};

registerV2ModuleLocale("garagePeriodReport", garagePeriodReportLocale);
