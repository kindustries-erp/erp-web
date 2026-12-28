import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { caseExportApi } from "../api/caseExportApi";
import {
  caseExportHistoryKey,
  useGarageCaseExportHistory,
} from "./GarageCaseExportDrawer.history.hook";
import { useGarageCaseExportPeriod } from "./GarageCaseExportDrawer.period.hook";

const notify = (variant: "success" | "destructive", title: string) =>
  useV2ToastStore.getState().showToast({ title, variant });

/**
 * Xuất "Báo cáo lợi nhuận chi tiết": chỉ chọn kỳ theo ngày hoàn thành. Dùng chung job và lịch sử với
 * bảng kê phiếu dịch vụ.
 */
export function useGarageProfitReportExport() {
  const { t } = useV2Translation();
  const client = useQueryClient();
  const period = useGarageCaseExportPeriod();
  const [starting, setStarting] = React.useState(false);
  const [trackedJobId, setTrackedJobId] = React.useState<string | null>(null);
  const history = useGarageCaseExportHistory(trackedJobId);

  const start = async () => {
    if (!period.dateFrom || !period.dateTo) {
      notify(
        "destructive",
        t(
          "v2.exportExcel.form.missingDateRange",
          "Vui lòng chọn đầy đủ ngày bắt đầu và kết thúc.",
        ),
      );
      return;
    }
    setStarting(true);
    try {
      const result = await caseExportApi.startBackgroundExport({
        mode: "by-period",
        template: "profit",
        date_from: period.dateFrom,
        date_to: period.dateTo,
      });
      notify(
        "success",
        result.message ||
          t("v2.exportExcel.form.started", "Đã bắt đầu tiến trình xuất Excel."),
      );
      setTrackedJobId(result.jobId);
      history.setPage(1);
      await client.invalidateQueries({ queryKey: caseExportHistoryKey });
    } catch (error) {
      notify(
        "destructive",
        (error instanceof Error && error.message) ||
          t("v2.exportExcel.form.startFailed", "Không thể bắt đầu xuất Excel."),
      );
    } finally {
      setStarting(false);
    }
  };

  return { period, starting, start: () => void start(), history };
}
