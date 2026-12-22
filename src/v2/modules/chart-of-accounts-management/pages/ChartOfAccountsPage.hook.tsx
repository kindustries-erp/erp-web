import * as React from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { applyV2SystemView } from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { useV2TablePreferencesStore } from "@/v2/shared/preferences/useV2TablePreferencesStore";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  buildChartAccountsColumns,
  chartAccountsViewVisibility,
  useChartAccountBranchesQuery,
  useRemoveChartAccountMutation,
  type ChartAccount,
} from "@/v2/core/chart-of-accounts";

const TABLE_ID = "v2-chart-of-accounts-table";

const usePerm = (action: V2ErpAction) =>
  useV2HasPermission({
    collection: V2ErpResource.ACCOUNTING_CONFIGS,
    action,
  });

export function useChartOfAccountsPage() {
  const { t } = useV2Translation();
  const canCreate = usePerm(V2ErpAction.CREATE);
  const canUpdate = usePerm(V2ErpAction.UPDATE);
  const canDelete = usePerm(V2ErpAction.DELETE);
  const [drawer, setDrawer] = React.useState<{
    id: string | null;
    mode: "view" | "edit";
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ChartAccount | null>(
    null,
  );
  const [view, setView] = React.useState(
    () =>
      useV2TablePreferencesStore.getState().tables[TABLE_ID]?.views
        ?.activeKey ?? "overview",
  );
  const [tableKey, setTableKey] = React.useState(0);

  React.useEffect(() => {
    if (!useV2TablePreferencesStore.getState().tables[TABLE_ID]?.columns) {
      applyV2SystemView(
        TABLE_ID,
        "overview",
        chartAccountsViewVisibility.overview,
      );
    }
  }, []);

  const onListError = React.useCallback(
    (error: unknown) => {
      const fallback = t(
        "v2.chartOfAccounts.listLoadError",
        "Không thể tải danh sách",
      );
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title: fallback,
        description: extractV2ApiError(error, fallback),
      });
    },
    [t],
  );

  const open = React.useCallback(
    (id: string | null, mode: "view" | "edit") => setDrawer({ id, mode }),
    [],
  );
  const branches = useChartAccountBranchesQuery().data;
  const columns = React.useMemo(
    () => buildChartAccountsColumns(t, (id) => open(id, "view"), branches),
    [t, open, branches],
  );
  const rowActions = React.useCallback(
    (row: ChartAccount): V2RowActionGroup[] => {
      const items: V2RowActionGroup["items"] = [
        {
          label: t("v2.chartOfAccounts.actions.view", "Xem chi tiết"),
          icon: <Eye className="h-3.5 w-3.5" />,
          onClick: () => open(row.id, "view"),
        },
      ];
      if (canUpdate)
        items.push({
          label: t("v2.chartOfAccounts.actions.edit", "Chỉnh sửa"),
          icon: <Pencil className="h-3.5 w-3.5" />,
          onClick: () => open(row.id, "edit"),
        });
      if (canDelete)
        items.push({
          label: t("v2.chartOfAccounts.actions.delete", "Xóa"),
          icon: <Trash2 className="h-3.5 w-3.5" />,
          variant: "danger",
          onClick: () => setDeleteTarget(row),
        });
      return [{ items }];
    },
    [canDelete, canUpdate, open, t],
  );

  const remove = useRemoveChartAccountMutation(t, () => setDeleteTarget(null));

  const selectView = (key: string) => {
    setView(key);
    const visibility =
      chartAccountsViewVisibility[
        key as keyof typeof chartAccountsViewVisibility
      ];
    if (visibility) {
      applyV2SystemView(TABLE_ID, key, visibility);
      setTableKey((value) => value + 1);
    }
  };

  return {
    t,
    tableId: TABLE_ID,
    tableKey,
    columns,
    rowActions,
    canCreate,
    canUpdate,
    drawer,
    setDrawer,
    open,
    deleteTarget,
    setDeleteTarget,
    remove,
    view,
    selectView,
    onListError,
  };
}
