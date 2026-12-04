import * as React from "react";
import {
  DEFAULT_DEBT_LIST_SCOPE,
  buildDebtGroupColumns,
  debtGroupDisplayLabel,
  useDebtGroupByParam,
  type DebtAgingHorizon,
  type DebtDirection,
  type DebtGroupBy,
  type DebtListScope,
} from "@/v2/core/debts";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { GarageDebtsTabKey } from "./garageDebtsList.config";
import type { SelectedDebtGroup } from "../../types/debtsGarage.types";

/** Nhóm đang mở chi tiết (drawer xe/khách/đối tượng, nối ở 3.2.4). */
export type { SelectedDebtGroup };

/** Trạng thái trang công nợ: tab, cách gộp, cột theo chiều nợ, drawer mốc và nhóm đang mở. */
export function useGarageDebtsListPage() {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const [activeTab, setActiveTab] =
    React.useState<GarageDebtsTabKey>("overview");
  // "Xem theo" nằm trên URL (`?groupBy=`); mặc định theo xe cho cả hai chiều.
  const { groupBy, setGroupBy: writeGroupBy } = useDebtGroupByParam();
  // Bảng mặc định chỉ hiện nhóm còn nợ; gạt "Tất cả" để xem cả nhóm đã trả hết.
  const [scope, setScope] = React.useState<DebtListScope>(
    DEFAULT_DEBT_LIST_SCOPE,
  );
  const [exportOpen, setExportOpen] = React.useState(false);
  const [horizon, setHorizon] = React.useState<DebtAgingHorizon | null>(null);
  const [selectedGroup, setSelectedGroup] =
    React.useState<SelectedDebtGroup | null>(null);
  /** Query bảng mới nhất theo chiều nợ, cho xuất Excel theo bộ lọc hiện tại */
  const tableQueries = React.useRef<
    Partial<Record<DebtDirection, V2TableQuery>>
  >({});

  /** Đổi cách gộp: đóng drawer đang mở (khóa nhóm cũ không còn đúng); bảng tự về trang 1 qua `resetKey`. */
  const setGroupBy = React.useCallback(
    (next: DebtGroupBy) => {
      setSelectedGroup(null);
      setHorizon(null);
      writeGroupBy(next);
    },
    [writeGroupBy],
  );

  const onListError = React.useCallback(
    (error: unknown) =>
      showToast({
        title: extractV2ApiError(error, t("v2.debtsGarage.errors.load")),
        variant: "destructive",
      }),
    [showToast, t],
  );

  const openGroup = React.useCallback(
    (
      direction: DebtDirection,
      row: { groupKey?: string; groupBy?: DebtGroupBy; label: string },
    ) => {
      if (!row.groupKey) return;
      setSelectedGroup({
        direction,
        groupBy: row.groupBy ?? groupBy,
        groupKey: row.groupKey,
        label: row.label,
      });
    },
    [groupBy],
  );

  const columns = React.useMemo(() => {
    const build = (direction: DebtDirection) =>
      buildDebtGroupColumns(t, {
        direction,
        groupBy,
        openGroup: (row) =>
          openGroup(direction, {
            ...row,
            label: debtGroupDisplayLabel(t, row),
          }),
      });
    return { RECEIVABLE: build("RECEIVABLE"), PAYABLE: build("PAYABLE") };
  }, [groupBy, openGroup, t]);

  return {
    t,
    activeTab,
    setActiveTab,
    groupBy,
    setGroupBy,
    scope,
    setScope,
    columns,
    onListError,
    tableQueries,
    exportOpen,
    setExportOpen,
    horizon,
    setHorizon,
    selectedGroup,
    setSelectedGroup,
    openGroup,
  };
}

export type GarageDebtsListState = ReturnType<typeof useGarageDebtsListPage>;
