import * as React from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2TablePreferencesStore } from "@/v2/shared/preferences/useV2TablePreferencesStore";
import { applyV2SystemView } from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import { V2ErpAction } from "@/v2/shared/types";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useRemoveGarageCustomerMutation } from "../api/mutations/useGarageCustomerMutations";
import { buildGarageCustomerColumns } from "../components/organisms/garage-customer-table";
import type { GarageCustomerRecord } from "../domain/garageCustomer";
import type { GarageCustomerModuleConfig } from "../garage-customers.config.type";

export interface GarageCustomerDrawerTarget {
  id: string | null;
  mode: "view" | "edit";
}

const ICON = "h-3.5 w-3.5";
const k = (key: string) => `v2.garageCustomersPage.${key}`;

/** Controller màn danh sách khách garage: quyền, drawer, xóa, chế độ xem, cột và thao tác dòng. */
export function useGarageCustomerListController(
  config: GarageCustomerModuleConfig,
) {
  const { t } = useV2Translation();
  const { tableId, viewVisibility, permissionCollection, api, keys } = config;
  const can = (action: V2ErpAction) => ({
    collection: permissionCollection,
    action,
  });
  const canCreate = useV2HasPermission(can(V2ErpAction.CREATE));
  const canUpdate = useV2HasPermission(can(V2ErpAction.UPDATE));
  const canDelete = useV2HasPermission(can(V2ErpAction.DELETE));

  const getIdentity = React.useCallback(
    (target: GarageCustomerDrawerTarget) =>
      target.id ? `${tableId}:${target.id}` : null,
    [tableId],
  );
  const {
    drawer,
    setDrawer,
    renderSlots: renderDrawers,
  } = useV2DockedDrawerSlots<GarageCustomerDrawerTarget>(getIdentity);
  const [deleteTarget, setDeleteTarget] =
    React.useState<GarageCustomerRecord | null>(null);
  const [view, setView] = React.useState(
    () =>
      useV2TablePreferencesStore.getState().tables[tableId]?.views?.activeKey ??
      "overview",
  );
  const [tableKey, setTableKey] = React.useState(0);

  React.useEffect(() => {
    if (!useV2TablePreferencesStore.getState().tables[tableId]?.columns) {
      applyV2SystemView(tableId, "overview", viewVisibility.overview);
    }
  }, [tableId, viewVisibility]);

  const onListError = React.useCallback(
    (error: unknown) => {
      const fallback = t(
        k("listLoadError"),
        "Không thể tải danh sách khách hàng",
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

  const columns = React.useMemo(
    () => buildGarageCustomerColumns(t, (id) => open(id, "view")),
    [t, open],
  );

  const rowActions = React.useCallback(
    (row: GarageCustomerRecord): V2RowActionGroup[] => {
      const items: V2RowActionGroup["items"] = [
        {
          label: t(k("actions.view"), "Xem chi tiết"),
          icon: <Eye className={ICON} />,
          onClick: () => open(row.id, "view"),
        },
      ];
      if (canUpdate) {
        items.push({
          label: t(k("actions.edit"), "Chỉnh sửa"),
          icon: <Pencil className={ICON} />,
          onClick: () => open(row.id, "edit"),
        });
      }
      if (canDelete) {
        items.push({
          label: t(k("actions.delete"), "Xóa"),
          icon: <Trash2 className={ICON} />,
          variant: "danger",
          onClick: () => setDeleteTarget(row),
        });
      }
      return [{ items }];
    },
    [canDelete, canUpdate, open, t],
  );

  const remove = useRemoveGarageCustomerMutation(
    t,
    () => setDeleteTarget(null),
    { api, keys },
  );

  const selectView = React.useCallback(
    (key: string) => {
      const visibility = viewVisibility[key];
      setView(key);
      if (visibility) {
        applyV2SystemView(tableId, key, visibility);
        setTableKey((value) => value + 1);
      }
    },
    [tableId, viewVisibility],
  );

  return {
    t,
    tableId,
    tableKey,
    columns,
    rowActions,
    canCreate,
    canUpdate,
    canDelete,
    drawer,
    setDrawer,
    renderDrawers,
    open,
    deleteTarget,
    setDeleteTarget,
    remove,
    view,
    selectView,
    onListError,
  };
}

export type GarageCustomerListControllerState = ReturnType<
  typeof useGarageCustomerListController
>;
