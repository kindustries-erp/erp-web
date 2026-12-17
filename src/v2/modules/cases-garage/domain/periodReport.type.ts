/** Mục của file báo cáo kỳ (5 mục khớp 1–1 với 5 sheet). */
export const PERIOD_REPORT_SECTIONS = [
  "overview",
  "pnl",
  "casePnl",
  "debts",
  "cashflow",
] as const;

export type PeriodReportSection = (typeof PERIOD_REPORT_SECTIONS)[number];

/** Body của `POST api/v2/cases-garage/export/period/background`. */
export interface PeriodReportExportPayload {
  from: string;
  to: string;
  reportSections: PeriodReportSection[];
}
