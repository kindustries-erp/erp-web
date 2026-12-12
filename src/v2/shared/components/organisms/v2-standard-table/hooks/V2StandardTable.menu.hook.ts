import * as React from "react";
import { X } from "lucide-react";
import type { V2DropdownGroup } from "@/v2/shared/components/molecules/v2-dropdown";
import { useRowContextMenu } from "@/v2/shared/components/molecules/v2-table-row-actions";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2RowAction, V2RowActionGroup } from "@/v2/shared/types/v2-table";

export interface UseV2RowMenuBulkOptions {
  enableRowSelection: boolean;
  selectedCount: number;
  bulkActions?: V2DropdownGroup[];
  onClearSelection: () => void;
}

const toRowActions = (groups: V2DropdownGroup[]): V2RowAction[] =>
  groups.flatMap((group) =>
    group.items.map((item) => ({
      label: item.label,
      icon: item.icon,
      onClick: item.onClick ?? (() => {}),
      disabled: item.disabled,
      disabledReason: item.disabledReason,
      variant: item.variant === "danger" ? "danger" : "default",
    })),
  );

/** Menu chuột phải: dòng đang mở và danh sách action của dòng đó (kèm thao tác hàng loạt nếu có) */
export function useV2RowMenu<T>(
  rows: T[],
  getRowKey: (row: T) => string,
  rowActions?: (row: T) => V2RowActionGroup[],
  bulk?: UseV2RowMenuBulkOptions,
) {
  const { t } = useV2Translation();
  const menu = useRowContextMenu();
  const menuRowKey = menu.state?.rowKey ?? null;

  const menuGroups = React.useMemo(() => {
    if (!menuRowKey) return [];
    const target = rows.find((row) => getRowKey(row) === menuRowKey);
    const baseGroups = target && rowActions ? rowActions(target) : [];
    if (baseGroups.length === 0) return [];

    const bulkGroupLabel = t("v2.table.bulkActionsGroup", "Thao tác hàng loạt");
    const existingBulkIdx = baseGroups.findIndex(
      (group) =>
        group.groupLabel?.toLowerCase() === bulkGroupLabel.toLowerCase(),
    );

    if (!bulk?.enableRowSelection || bulk.selectedCount <= 0) {
      return baseGroups;
    }

    const clearItem: V2RowAction = {
      label: t("v2.table.clearBulkSelection", "Bỏ chọn hàng loạt"),
      icon: React.createElement(X, { className: "h-3.5 w-3.5" }),
      onClick: bulk.onClearSelection,
    };

    if (existingBulkIdx !== -1) {
      return baseGroups.map((group, index) =>
        index === existingBulkIdx
          ? { ...group, items: [...group.items, clearItem] }
          : group,
      );
    }

    const bulkItems = toRowActions(bulk.bulkActions ?? []);
    return [
      { groupLabel: bulkGroupLabel, items: [...bulkItems, clearItem] },
      ...baseGroups,
    ];
  }, [rows, getRowKey, menuRowKey, rowActions, bulk, t]);

  return { menu, menuRowKey, menuGroups };
}
