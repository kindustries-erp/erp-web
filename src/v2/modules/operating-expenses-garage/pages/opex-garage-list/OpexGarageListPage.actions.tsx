import { Copy, Eye, Pencil, Trash2 } from "lucide-react";
import type { OperatingExpenseRecord } from "@/v2/core/operating-expenses";
import type { V2RowAction, V2RowActionGroup } from "@/v2/shared/types/v2-table";

type Translate = (key: string, fallback?: string) => string;

export interface OpexRowActionParams {
  t: Translate;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  onView: (row: OperatingExpenseRecord) => void;
  onEdit: (row: OperatingExpenseRecord) => void;
  onDuplicate: (row: OperatingExpenseRecord) => void;
  onDelete: (row: OperatingExpenseRecord) => void;
}

const icon = "h-3.5 w-3.5";

/** Nhóm TRA CỨU rồi THAO TÁC; dòng từ phiếu chi khóa sửa và xóa. */
export function buildOpexRowActions(p: OpexRowActionParams) {
  const k = (key: string) => `v2.opexGarage.${key}`;
  return (row: OperatingExpenseRecord): V2RowActionGroup[] => {
    const locked = row.isReadOnly;
    const reason = p.t(k("readOnlyReason"));
    const operate: V2RowAction[] = [];
    if (p.canUpdate)
      operate.push({
        label: p.t(k("actions.edit")),
        icon: <Pencil className={icon} />,
        disabled: locked,
        disabledReason: reason,
        onClick: () => p.onEdit(row),
      });
    if (p.canCreate)
      operate.push({
        label: p.t(k("actions.duplicate")),
        icon: <Copy className={icon} />,
        onClick: () => p.onDuplicate(row),
      });
    if (p.canDelete)
      operate.push({
        label: p.t(k("actions.delete")),
        icon: <Trash2 className={icon} />,
        variant: "danger",
        disabled: locked,
        disabledReason: reason,
        onClick: () => p.onDelete(row),
      });

    return [
      {
        groupLabel: p.t(k("actions.groupLookup")),
        items: [
          {
            label: p.t(k("actions.view")),
            icon: <Eye className={icon} />,
            onClick: () => p.onView(row),
          },
        ],
      },
      ...(operate.length
        ? [{ groupLabel: p.t(k("actions.groupOperate")), items: operate }]
        : []),
    ];
  };
}
