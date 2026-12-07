import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  V2Button,
  V2DrawerRowList,
  V2Loading,
  V2Panel,
  V2Stack,
  V2StatCard,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useCareReportQuery } from "../../../api/queries/useCustomerCareQueries";
import {
  currentCareMonth,
  shiftCareMonth,
} from "../../../domain/customerCareRules";
import { careKey } from "../care-tables/careColumns.shared";
import { summarizeCareReport } from "./careReport.helper";

const fmt = (n: number) => n.toLocaleString("vi-VN");

/** Tab Báo cáo tháng: tin theo nhóm trạng thái, chi phí ước tính, đánh giá, cờ không nhận tin. */
export function CareReportPanel() {
  const { t } = useV2Translation();
  const r = (key: string, fallback: string) =>
    t(careKey(`report.${key}`), fallback);
  const [month, setMonth] = React.useState(currentCareMonth());
  const { data, isLoading } = useCareReportQuery(month);
  const sum = data ? summarizeCareReport(data) : null;

  return (
    <V2Stack gap="md" className="p-4">
      <V2Stack gap="xs" className="flex-row items-center">
        <V2Button
          variant="outline"
          size="icon"
          aria-label={r("prev", "Tháng trước")}
          onClick={() => setMonth((m) => shiftCareMonth(m, -1))}
        >
          <ChevronLeft className="h-4 w-4" />
        </V2Button>
        <V2Text
          as="span"
          className="min-w-24 text-center font-semibold"
          data-testid="care-report-month"
        >
          {month}
        </V2Text>
        <V2Button
          variant="outline"
          size="icon"
          aria-label={r("next", "Tháng sau")}
          disabled={month >= currentCareMonth()}
          onClick={() => setMonth((m) => shiftCareMonth(m, 1))}
        >
          <ChevronRight className="h-4 w-4" />
        </V2Button>
      </V2Stack>
      {isLoading || !data || !sum ? (
        <V2Loading />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <V2StatCard
              label={r("messages", "Tin đã xếp")}
              value={fmt(sum.total)}
            />
            <V2StatCard label={r("sent", "Đã gửi")} value={fmt(sum.sent)} />
            <V2StatCard
              label={r("skipped", "Bỏ qua / hủy")}
              value={fmt(sum.skipped)}
            />
            <V2StatCard
              label={r("failed", "Lỗi / chưa rõ")}
              value={fmt(sum.failed)}
            />
            <V2StatCard
              label={r("cost", "Chi phí ước tính")}
              value={fmt(sum.cost)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <V2StatCard
              label={r("feedbacks", "Đánh giá")}
              value={fmt(data.feedbacks.total)}
            />
            <V2StatCard
              label={r("averageRating", "Điểm trung bình")}
              value={data.feedbacks.averageRating ?? "—"}
            />
            <V2StatCard
              label={r("lowRatings", "Đánh giá thấp")}
              value={fmt(data.feedbacks.low)}
            />
            <V2StatCard
              label={r("openFeedbacks", "Chưa xử lý xong")}
              value={fmt(data.feedbacks.open)}
            />
            <V2StatCard
              label={r("overdue", "Quá hạn 24h")}
              value={fmt(data.feedbacks.overdue)}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <V2Panel title={r("byStatus", "Theo trạng thái")}>
              {sum.byStatus.length === 0 ? (
                <V2Text as="p" className="text-sm text-muted-foreground">
                  {r("noData", "Tháng này chưa có tin")}
                </V2Text>
              ) : (
                <V2DrawerRowList
                  rows={sum.byStatus.map(([status, count]) => ({
                    key: status,
                    label: t(careKey(`messageStatus.${status}`), status),
                    value: fmt(count),
                    valueClassName: "tabular-nums",
                  }))}
                />
              )}
            </V2Panel>
            <V2Panel title={r("optOuts", "Cờ không nhận tin mới")}>
              <V2DrawerRowList
                rows={Object.entries(data.optOuts).map(([source, count]) => ({
                  key: source,
                  label: t(careKey(`optOutSource.${source}`), source),
                  value: fmt(count),
                  valueClassName: "tabular-nums",
                }))}
              />
            </V2Panel>
          </div>
        </>
      )}
    </V2Stack>
  );
}
