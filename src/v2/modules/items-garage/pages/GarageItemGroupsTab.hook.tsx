import * as React from "react";
import { Pencil, Trash2 } from "lucide-react";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import { v2ColumnPreferencesStorage } from "@/v2/shared/preferences/v2TablePreferenceStorages";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import {
  chartAccountLabel,
  useChartAccountOptionsQuery,
} from "@/v2/core/chart-of-accounts";
import {
  buildGarageItemGroupColumns,
  useGarageItemGroupsQuery,
  useRemoveGarageItemGroupMutation,
  type GarageItem,
  type GarageItemGroup,
} from "@/v2/core/items-garage";

const GROUPS_TABLE_ID = "v2-garage-item-groups-table";

type Translate = (key: string, fallback?: string) => string;

interface Options {
  t: Translate;
  canUpdate: boolean;
  canDelete: boolean;
}

/** Tab "Nhóm hàng" của trang mã hàng: bảng client, sửa qua drawer, xóa có xác nhận */
export function useGarageItemGroupsTab({ t, canUpdate, canDelete }: Options) {
  const [drawer, setDrawer] = React.useState<{
    group: GarageItemGroup | null;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] =
    React.useState<GarageItemGroup | null>(null);
  const accounts = useChartAccountOptionsQuery();
  const remove = useRemoveGarageItemGroupMutation(t, () =>
    setDeleteTarget(null),
  );

  const columns = React.useMemo(() => {
    const byId = new Map(
      (accounts.data ?? []).map((a) => [
        a.id,
        chartAccountLabel(a.accountCode, a.accountName),
      ]),
    );
    return buildGarageItemGroupColumns(
      t,
      (id) => (id ? (byId.get(id) ?? "—") : "—"),
      (group) => setDrawer({ group }),
    );
  }, [accounts.data, t]);

  const rowActions = React.useCallback(
    (row: GarageItemGroup): V2RowActionGroup[] => {
      const items: V2RowActionGroup["items"] = [
        {
          label: canUpdate
            ? t("v2.itemsGarage.actions.edit", "Chỉnh sửa")
            : t("v2.itemsGarage.actions.view", "Xem chi tiết"),
          icon: <Pencil className="h-3.5 w-3.5" />,
          onClick: () => setDrawer({ group: row }),
        },
      ];
      if (canDelete)
        items.push({
          label: t("v2.itemsGarage.actions.delete", "Xóa"),
          icon: <Trash2 className="h-3.5 w-3.5" />,
          variant: "danger",
          onClick: () => setDeleteTarget(row),
        });
      return [{ items }];
    },
    [canDelete, canUpdate, t],
  );

  // V2ModulePage chỉ nhận một kiểu dòng cho mọi tab
  const tab = React.useMemo(
    () =>
      ({
        key: "groups",
        label: t("v2.itemsGarage.groups.tab", "Nhóm hàng"),
        kind: "list",
        table: {
          tableId: GROUPS_TABLE_ID,
          columns,
          getRowKey: (row) => row.id,
          mode: "client",
          rowActions,
          preferencesStorage: v2ColumnPreferencesStorage,
          emptyLabel: t("v2.itemsGarage.groups.empty", "Chưa có nhóm hàng"),
          toolbar: { search: {}, enableFullscreen: true },
        },
        useData: () => {
          const result = useGarageItemGroupsQuery();
          return {
            items: result.data ?? [],
            total: result.data?.length ?? 0,
            loading: result.isFetching,
            refetch: () => void result.refetch(),
          };
        },
      }) satisfies V2ModuleTab<GarageItemGroup> as unknown as V2ModuleTab<GarageItem>,
    [columns, rowActions, t],
  );

  return {
    tab,
    drawer,
    openCreate: () => setDrawer({ group: null }),
    closeDrawer: () => setDrawer(null),
    deleteTarget,
    setDeleteTarget,
    remove,
  };
}
