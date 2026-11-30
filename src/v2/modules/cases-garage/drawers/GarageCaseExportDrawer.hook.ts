import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { garageCaseStatusGroupItems } from "@/v2/core/cases-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { caseExportApi } from "../api/caseExportApi";
import { useCaseConfigOptionsQuery } from "../api/queries/useCaseConfigOptionsQuery";
import type { CaseListParams } from "../domain/caseQuery.type";
import { CASE_EXPORT_COLUMN_GROUPS } from "./GarageCaseExportDrawer.columns.config";
import {
  buildCaseExportPayload,
  caseStatusGroupOf,
  countCaseFilters,
  loadCaseExportColumns,
  saveCaseExportColumns,
  type CasePeriodConditions,
} from "./GarageCaseExportDrawer.helper";
import {
  caseExportHistoryKey,
  useGarageCaseExportHistory,
} from "./GarageCaseExportDrawer.history.hook";
import { useGarageCaseExportPeriod } from "./GarageCaseExportDrawer.period.hook";
import { ALL_CLASSIFICATIONS } from "./GarageCaseExportPeriodExtras";

/** Mã cũ của xe ngoài; API xuất cả hai mã khi chọn một. */
const LEGACY_OJ_CODE = "OJ";
const OJ_CODE = "OJ_NGOAI";

const notify = (variant: "success" | "destructive", title: string) =>
  useV2ToastStore.getState().showToast({ title, variant });

export function useGarageCaseExportDrawer(tableParams: CaseListParams) {
  const { t, locale } = useV2Translation();
  const client = useQueryClient();
  const period = useGarageCaseExportPeriod();
  const [extras, setExtras] = React.useState<
    Pick<CasePeriodConditions, "dateType" | "classification" | "status">
  >({
    dateType: "completion_date",
    classification: ALL_CLASSIFICATIONS,
    status: "completed",
  });
  const [selectedColumns, setColumns] = React.useState(loadCaseExportColumns);
  const [starting, setStarting] = React.useState(false);
  const [trackedJobId, setTrackedJobId] = React.useState<string | null>(null);
  const history = useGarageCaseExportHistory(trackedJobId);

  const categories = useCaseConfigOptionsQuery().data?.categories;
  const classificationOptions = React.useMemo(() => {
    const active = (categories ?? []).filter((c) => c.isActive);
    const hasOj = active.some((c) => c.code === OJ_CODE);
    return active
      .filter((c) => !(hasOj && c.code === LEGACY_OJ_CODE))
      .map((c) => ({
        value: c.code,
        label: (locale.startsWith("en") && c.nameEn) || c.name,
      }));
  }, [categories, locale]);

  const columnGroups = CASE_EXPORT_COLUMN_GROUPS.map((group) => ({
    key: group.key,
    label: t(`v2.garageCaseExport.groups.${group.key}`, group.key),
    columns: group.columns.map((key) => ({
      key,
      label: t(`v2.garageCaseExport.columns.${key}`, key),
    })),
  }));

  const statusGroup = caseStatusGroupOf(tableParams);
  const sortCount = tableParams.sort?.split(",").length ?? 0;
  const filterSummaryRows = [
    {
      label: t("v2.garageCaseExport.keyword", "Từ khóa"),
      value:
        tableParams.search || t("v2.garageCaseExport.noKeyword", "Không có"),
    },
    {
      label: t("v2.garageCaseExport.statusGroup", "Nhóm trạng thái"),
      value:
        garageCaseStatusGroupItems(t).find(
          (item) => item.key === (statusGroup ?? "all"),
        )?.label ?? "-",
    },
    {
      label: t("v2.garageCaseExport.sort", "Sắp xếp"),
      value: sortCount
        ? t("v2.garageCaseExport.sortCount", {
            defaultValue: "{{count}} cột",
            count: sortCount,
          })
        : t("v2.garageCaseExport.sortDefault", "Mặc định"),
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
      const result = await caseExportApi.startBackgroundExport(
        buildCaseExportPayload({
          mode: period.exportMode,
          period: {
            ...extras,
            classification:
              extras.classification === ALL_CLASSIFICATIONS
                ? ""
                : extras.classification,
            dateFrom: period.dateFrom,
            dateTo: period.dateTo,
          },
          tableParams,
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

  return {
    period,
    extras,
    setExtras,
    classificationOptions,
    columnGroups,
    selectedColumns,
    setSelectedColumns: (columns: string[]) => {
      setColumns(columns);
      saveCaseExportColumns(columns);
    },
    filterSummaryRows,
    filterCount: countCaseFilters(tableParams),
    starting,
    start: () => void start(),
    history,
  };
}
