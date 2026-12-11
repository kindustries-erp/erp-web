/** Mục của file báo cáo kỳ, cùng khóa với `PERIOD_REPORT_SECTION_KEYS` ở erp-api. */
export const PERIOD_REPORT_SECTIONS = [
  "overview",
  "pnl",
  "receivables",
  "payables",
  "overdue",
  "cashflow",
] as const;

export type PeriodReportSection = (typeof PERIOD_REPORT_SECTIONS)[number];

/** Body của `POST api/v2/cases-dashboard-garage/export/period/background`. */
export interface PeriodReportExportPayload {
  from: string;
  to: string;
  reportSections: PeriodReportSection[];
}
