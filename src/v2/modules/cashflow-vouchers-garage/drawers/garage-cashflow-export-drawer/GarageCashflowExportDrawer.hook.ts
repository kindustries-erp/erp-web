import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useExportJobHistory } from "@/v2/core/export-jobs";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { GarageCashflowListFilter } from "../../api/dtos/garageCashflow.dto";
import {
  garageCashflowExportApi,
  garageCashflowExportHistoryKey,
} from "../../api/garageCashflowExportApi";
import { buildCashflowExportPayload } from "./GarageCashflowExportDrawer.helper";
import { useGarageCashflowExportPeriod } from "./GarageCashflowExportDrawer.period.hook";

const SOURCE = {
  api: garageCashflowExportApi,
  queryKey: garageCashflowExportHistoryKey,
  fallbackFileName: "Thu_chi_garage.xlsx",
};

const notify = (variant: "success" | "destructive", title: string) =>
  useV2ToastStore.getState().showToast({ title, variant });

/** Điều kiện xuất thu chi, bắt đầu job, lịch sử và tự tải file vừa tạo. */
export function useGarageCashflowExportDrawer(
  filter: GarageCashflowListFilter,
  scopeLabel: string,
  tableQuery: V2TableQuery | null,
) {
  const { t } = useV2Translation();
  const client = useQueryClient();
  const period = useGarageCashflowExportPeriod();
  const [starting, setStarting] = React.useState(false);
  const [trackedJobId, setTrackedJobId] = React.useState<string | null>(null);
  const history = useExportJobHistory(trackedJobId, SOURCE);
  const k = (key: string) => t(`v2.garageCashflow.export.${key}`);

  const filterCount =
    Object.keys(tableQuery?.columnFilters ?? {}).length +
    Object.keys(tableQuery?.columnSearch ?? {}).length +
    Object.keys(tableQuery?.dateRanges ?? {}).length;
  const filterSummaryRows = [
    {
      label: k("tabFilter"),
      value: scopeLabel,
    },
    {
      label: k("keyword"),
      value: tableQuery?.search?.trim() || k("noKeyword"),
    },
    {
      label: k("columnFilters"),
      value: filterCount
        ? t("v2.garageCashflow.export.columnFilterCount", {
            count: filterCount,
          })
        : k("none"),
    },
  ];

  const start = async () => {
    if (
      period.exportMode === "by-period" &&
      (!period.dateFrom || !period.dateTo)
    ) {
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
      const result = await garageCashflowExportApi.startBackgroundExport(
        buildCashflowExportPayload({
          mode: period.exportMode,
          dateFrom: period.dateFrom,
          dateTo: period.dateTo,
          filter,
          tableQuery,
        }),
      );
      notify(
        "success",
        result.message ||
          t("v2.exportExcel.form.started", "Đã bắt đầu tiến trình xuất Excel."),
      );
      setTrackedJobId(result.jobId);
      history.setPage(1);
      await client.invalidateQueries({
        queryKey: garageCashflowExportHistoryKey,
      });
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

  return { period, history, starting, start, filterSummaryRows, filterCount };
}
