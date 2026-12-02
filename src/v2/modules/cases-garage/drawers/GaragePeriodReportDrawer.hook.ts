import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { periodReportExportApi } from "../api/periodReportExportApi";
import {
  PERIOD_REPORT_SECTIONS,
  type PeriodReportSection,
} from "../domain/periodReport.type";
import {
  useGarageCaseExportHistory,
  type GarageExportHistorySource,
} from "./GarageCaseExportDrawer.history.hook";
import { useGarageCaseExportPeriod } from "./GarageCaseExportDrawer.period.hook";

export const periodReportHistoryKey = [
  "cases-dashboard-garage-export",
  "history",
] as const;

const HISTORY_SOURCE: GarageExportHistorySource = {
  api: periodReportExportApi,
  queryKey: periodReportHistoryKey,
  fallbackFileName: "Bao_cao_Garage.xlsx",
};

const notify = (variant: "success" | "destructive", title: string) =>
  useV2ToastStore.getState().showToast({ title, variant });

/** Giữ thứ tự chuẩn của mục, bỏ khóa lạ để body luôn hợp lệ với API. */
export const toPeriodReportSections = (keys: string[]): PeriodReportSection[] =>
  PERIOD_REPORT_SECTIONS.filter((key) => keys.includes(key));

/** Trạng thái drawer báo cáo kỳ: kỳ, mục báo cáo, bắt đầu job và lịch sử file. */
export function useGaragePeriodReportDrawer() {
  const { t } = useV2Translation();
  const client = useQueryClient();
  const period = useGarageCaseExportPeriod();
  const [sections, setSections] = React.useState<string[]>([
    ...PERIOD_REPORT_SECTIONS,
  ]);
  const [starting, setStarting] = React.useState(false);
  const [trackedJobId, setTrackedJobId] = React.useState<string | null>(null);
  const history = useGarageCaseExportHistory(trackedJobId, HISTORY_SOURCE);

  const sectionGroups = [
    {
      key: "sections",
      label: t("v2.garagePeriodReport.groupTitle", "Nội dung báo cáo"),
      columns: PERIOD_REPORT_SECTIONS.map((key) => ({
        key,
        label: t(`v2.garagePeriodReport.sections.${key}`, key),
      })),
    },
  ];

  const start = async () => {
    const reportSections = toPeriodReportSections(sections);
    if (reportSections.length === 0) {
      notify(
        "destructive",
        t("v2.garagePeriodReport.noSection", "Chọn ít nhất một mục báo cáo."),
      );
      return;
    }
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
      const result = await periodReportExportApi.startBackgroundExport({
        from: period.dateFrom,
        to: period.dateTo,
        reportSections,
      });
      notify(
        "success",
        result.message ||
          t("v2.exportExcel.form.started", "Đã bắt đầu tiến trình xuất Excel."),
      );
      setTrackedJobId(result.jobId);
      history.setPage(1);
      await client.invalidateQueries({ queryKey: periodReportHistoryKey });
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

  return {
    period,
    sectionGroups,
    sections,
    setSections,
    starting,
    start: () => void start(),
    history,
  };
}
