import "../../locales/invoicesSync.locale";
import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useExportJobHistory } from "@/v2/core/export-jobs";
import { useV2ExportPeriod } from "@/v2/shared/hooks/useV2ExportPeriod";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { invoiceExportApi } from "../../api/invoiceExportApi";
import {
  INVOICE_EXPORT_COLUMN_GROUPS,
  INVOICE_EXPORT_DEFAULT_COLUMNS,
} from "./invoiceExport.columns.config";
import {
  buildInvoiceExportPayload,
  countInvoiceExportFilters,
  type InvoiceExportBaseQuery,
} from "./invoiceExportExcel.helper";

export const INVOICE_EXPORT_HISTORY_KEY = [
  "invoices-finance",
  "export-history",
];
const K = "v2.invoicesSync.exportExcel";

const notify = (variant: "success" | "destructive", title: string) =>
  useV2ToastStore.getState().showToast({ title, variant });

/** Điều kiện, cột và lịch sử của job xuất Excel hóa đơn (route V1 chạy nền) */
export function useInvoiceExportExcelDrawer(base: InvoiceExportBaseQuery) {
  const { t } = useV2Translation();
  const client = useQueryClient();
  const period = useV2ExportPeriod();
  const [selectedColumns, setSelectedColumns] = React.useState(
    INVOICE_EXPORT_DEFAULT_COLUMNS,
  );
  const [starting, setStarting] = React.useState(false);
  const [trackedJobId, setTrackedJobId] = React.useState<string | null>(null);
  const history = useExportJobHistory(trackedJobId, {
    api: invoiceExportApi,
    queryKey: INVOICE_EXPORT_HISTORY_KEY,
    fallbackFileName: "hoa_don.xlsx",
  });

  const columnGroups = INVOICE_EXPORT_COLUMN_GROUPS.map((group) => ({
    key: group.key,
    label: t(`${K}.groups.${group.key}`, group.key),
    columns: group.columns.map((key) => ({
      key,
      label: t(`${K}.columns.${key}`, key),
    })),
  }));

  const filterSummaryRows = [
    {
      label: t(`${K}.direction`, "Chiều hóa đơn"),
      value:
        base.direction === "OUT"
          ? t("v2.financeInvoiceSync.direction.out", "Bán ra")
          : t("v2.financeInvoiceSync.direction.in", "Mua vào"),
    },
    {
      label: t(`${K}.keyword`, "Từ khóa"),
      value: base.search?.trim() || t(`${K}.noKeyword`, "Không có"),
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
      const result = await invoiceExportApi.startBackgroundExport(
        buildInvoiceExportPayload({
          mode: period.exportMode,
          dateFrom: period.dateFrom,
          dateTo: period.dateTo,
          base,
          selectedColumns,
        }),
      );
      notify(
        "success",
        result.message ||
          t("v2.exportExcel.form.started", "Đã bắt đầu tiến trình xuất Excel."),
      );
      setTrackedJobId(result.jobId);
      history.setPage(1);
      await client.invalidateQueries({ queryKey: INVOICE_EXPORT_HISTORY_KEY });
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
    columnGroups,
    selectedColumns,
    setSelectedColumns,
    filterSummaryRows,
    filterCount: countInvoiceExportFilters(base),
    starting,
    start: () => void start(),
    history,
  };
}
