import * as React from "react";
import { Pencil, Plus, Trash2, Warehouse } from "lucide-react";
import {
  buildStockWarehouseColumns,
  useStockWarehousesQuery,
  type StockBalanceRow,
  type StockWarehouse,
} from "@/v2/core/inventory-movements";
import { V2Button, type V2ModuleTab } from "@/v2/shared/components";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { v2ColumnPreferencesStorage } from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { V2ErpAction } from "@/v2/shared/types";
import { garageStockTransferConfig as config } from "../inventoryMovementsGarage.config";

type Translate = (key: string, fallback?: string) => string;

export const GARAGE_WAREHOUSE_TAB = "warehouses";
const K = "v2.stockWarehouses";
const collection = config.warehouses.permissionCollection;

/** Tab "Danh mục kho" của trang tồn kho: bảng kho, modal thêm sửa và kho đang chờ xác nhận xóa */
export function useGarageWarehouseTab(t: Translate) {
  const canRead = useV2HasPermission({ collection, action: V2ErpAction.READ });
  const canCreate = useV2HasPermission({
    collection,
    action: V2ErpAction.CREATE,
  });
  const canUpdate = useV2HasPermission({
    collection,
    action: V2ErpAction.UPDATE,
  });
  const canDelete = useV2HasPermission({
    collection,
    action: V2ErpAction.DELETE,
  });
  /** `row: null` là thêm kho mới */
  const [editing, setEditing] = React.useState<{
    row: StockWarehouse | null;
  } | null>(null);
  const [deleting, setDeleting] = React.useState<StockWarehouse | null>(null);

  const tab = React.useMemo(() => {
    const open = canUpdate
      ? (row: StockWarehouse) => setEditing({ row })
      : undefined;
    return {
      key: GARAGE_WAREHOUSE_TAB,
      label: t(`${K}.tab`, "Danh mục kho"),
      icon: Warehouse,
      tone: "neutral",
      kind: "list",
      table: {
        tableId: config.warehouses.tableId,
        columns: buildStockWarehouseColumns(t, open),
        getRowKey: (row) => row.id,
        mode: "client",
        // Kho hàng đang chuyển do hệ thống quản lý nên không có thao tác
        rowActions: (row) =>
          row.purpose === "TRANSIT" || !(canUpdate || canDelete)
            ? []
            : [
                {
                  groupLabel: t(`${K}.actions.group`, "Kho"),
                  items: [
                    ...(open
                      ? [
                          {
                            label: t(`${K}.actions.edit`, "Sửa"),
                            icon: <Pencil className="h-3.5 w-3.5" />,
                            onClick: () => open(row),
                          },
                        ]
                      : []),
                    ...(canDelete
                      ? [
                          {
                            label: t(`${K}.actions.delete`, "Xóa kho"),
                            icon: <Trash2 className="h-3.5 w-3.5" />,
                            variant: "danger" as const,
                            onClick: () => setDeleting(row),
                          },
                        ]
                      : []),
                  ],
                },
              ],
        preferencesStorage: v2ColumnPreferencesStorage,
        emptyLabel: t(`${K}.empty`, "Chưa có kho nào"),
        toolbarExtra: canCreate ? (
          <V2Button
            size="sm"
            className="h-8 gap-1.5"
            onClick={() => setEditing({ row: null })}
          >
            <Plus className="h-3.5 w-3.5" />
            {t(`${K}.create`, "Thêm kho")}
          </V2Button>
        ) : undefined,
        toolbar: { search: {}, filterPanel: {}, enableFullscreen: true },
      },
      useData: () => {
        const result = useStockWarehousesQuery({
          api: config.warehouses.api,
          keys: config.keys,
        });
        const { error } = result;
        React.useEffect(() => {
          if (!error) return;
          const title = t(`${K}.loadError`, "Không thể tải danh mục kho");
          useV2ToastStore.getState().showToast({
            variant: "destructive",
            title,
            description: extractV2ApiError(error, title),
          });
        }, [error, t]);
        const items = result.data ?? [];
        return {
          items,
          total: items.length,
          loading: result.isFetching,
          refetch: () => void result.refetch(),
        };
      },
    } satisfies V2ModuleTab<StockWarehouse>;
  }, [canCreate, canDelete, canUpdate, t]);

  return {
    canRead,
    // V2ModulePage chỉ nhận một kiểu dòng cho mọi tab
    tab: tab as unknown as V2ModuleTab<StockBalanceRow>,
    editing,
    closeEditing: () => setEditing(null),
    deleting,
    closeDeleting: () => setDeleting(null),
  };
}

export type GarageWarehouseTabState = ReturnType<typeof useGarageWarehouseTab>;
