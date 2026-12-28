import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useExportJobHistory } from "@/v2/core/export-jobs";
import {
  debtGroupByOf,
  type DebtDirection,
  type DebtListFilter,
} from "@/v2/core/debts";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import {
  debtsGarageExportApi,
  debtsGarageExportHistoryKey,
  type DebtsGarageExportKind,
} from "../../api/debtsGarageExportApi";
import {
  DEBT_EXPORT_DIRECTIONS,
  DEBT_EXPORT_FILE_NAMES,
  buildDebtExportPayload,
  debtExportFilterCount,
} from "./DebtExportDrawer.helper";

const notify = (variant: "success" | "destructive", title: string) =>
  useV2ToastStore.getState().showToast({ title, variant });

/** Chọn file (phải thu, phải trả, cả hai), bắt đầu job theo bộ lọc bảng, lịch sử và tự tải file. */
export function useDebtExportDrawer(
  initialKind: DebtsGarageExportKind,
  filter: DebtListFilter,
  queries: Partial<Record<DebtDirection, V2TableQuery>>,
) {
  const { t } = useV2Translation();
  const client = useQueryClient();
  const [kind, setKind] = React.useState(initialKind);
  const [starting, setStarting] = React.useState(false);
  const [trackedJobId, setTrackedJobId] = React.useState<string | null>(null);
  const api = React.useMemo(() => debtsGarageExportApi(kind), [kind]);
  const queryKey = debtsGarageExportHistoryKey(kind);
  const history = useExportJobHistory(trackedJobId, {
    api,
    queryKey,
    fallbackFileName: DEBT_EXPORT_FILE_NAMES[kind],
  });

  const single = kind === "all" ? null : DEBT_EXPORT_DIRECTIONS[kind][0];
  const query = single ? (queries[single] ?? null) : null;
  const filterCount = debtExportFilterCount(query);
  const k = (key: string) => t(`v2.debtsGarage.export.${key}`);
  const filterSummaryRows = [
    {
      label: t("v2.debts.groupBy.label"),
      value: [
        ...new Set(
          DEBT_EXPORT_DIRECTIONS[kind].map((d) =>
            t(`v2.debts.groupBy.${debtGroupByOf(d, filter.groupBy)}`),
          ),
        ),
      ].join(" / "),
    },
    {
      label: t("v2.debts.scopeTitle"),
      value: t(`v2.debts.scope.${filter.scope ?? "all"}`),
    },
    ...(single
      ? [
          {
            label: k("keyword"),
            value: query?.search?.trim() || k("noKeyword"),
          },
          {
            label: k("columnFilters"),
            value: filterCount
              ? t("v2.debtsGarage.export.columnFilterCount", {
                  count: filterCount,
                })
              : k("none"),
          },
        ]
      : []),
  ];

  const start = async () => {
    setStarting(true);
    try {
      const result = await api.startBackgroundExport(
        buildDebtExportPayload(kind, filter, queries),
      );
      notify(
        "success",
        result.message ||
          t("v2.exportExcel.form.started", "Đã bắt đầu tiến trình xuất Excel."),
      );
      setTrackedJobId(result.jobId);
      history.setPage(1);
      await client.invalidateQueries({ queryKey });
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

  const changeKind = (next: DebtsGarageExportKind) => {
    setKind(next);
    setTrackedJobId(null);
    history.setPage(1);
  };

  return {
    kind,
    changeKind,
    starting,
    start,
    history,
    filterSummaryRows,
    filterCount,
  };
}
