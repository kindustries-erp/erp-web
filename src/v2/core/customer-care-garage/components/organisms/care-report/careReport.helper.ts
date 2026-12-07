import type { CareMonthlyReport } from "../../../domain/customerCare";

const SENT = new Set(["SENT", "DELIVERED"]);
const FAILED = new Set(["FAILED", "UNKNOWN"]);
const IN_PROGRESS = new Set(["PENDING", "SENDING"]);

export interface CareReportSummary {
  total: number;
  sent: number;
  failed: number;
  skipped: number;
  cost: number;
  /** [trạng thái, số tin] gộp mọi chiến dịch, nhiều nhất trước. */
  byStatus: [string, number][];
}

/** Gộp số tin mọi chiến dịch theo nhóm: đã gửi, lỗi/chưa rõ, bỏ qua/hủy (chờ gửi không tính vào nhóm nào). */
export function summarizeCareReport(
  report: CareMonthlyReport,
): CareReportSummary {
  const byStatus = new Map<string, number>();
  let cost = 0;
  for (const campaign of report.messages) {
    cost += campaign.estimatedCost;
    for (const [status, count] of Object.entries(campaign.byStatus)) {
      byStatus.set(status, (byStatus.get(status) ?? 0) + count);
    }
  }
  const sumOf = (pick: (status: string) => boolean) =>
    [...byStatus].reduce((acc, [s, n]) => (pick(s) ? acc + n : acc), 0);
  return {
    total: sumOf(() => true),
    sent: sumOf((s) => SENT.has(s)),
    failed: sumOf((s) => FAILED.has(s)),
    skipped: sumOf(
      (s) => !SENT.has(s) && !FAILED.has(s) && !IN_PROGRESS.has(s),
    ),
    cost,
    byStatus: [...byStatus].sort((a, b) => b[1] - a[1]),
  };
}
