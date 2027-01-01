import type * as React from "react";
import { Columns3 } from "lucide-react";
import { V2Button, V2ColumnToggle } from "@/v2/shared/components";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import "../../../reconciliation.locale";
import type { ReconciliationColumnsButtonProps } from "./ReconciliationColumnsButton.type";

/** Nút Cột: kéo để đổi chỗ, ẩn hiện, khôi phục. Cột ẩn có ô đã điền thì nói rõ để không ghi nhầm. */
export const ReconciliationColumnsButton: React.FC<
  ReconciliationColumnsButtonProps
> = ({
  columns,
  hiddenKeys,
  filledKeys = [],
  onToggle,
  onReorder,
  onReset,
  customized,
}) => {
  const k = useReconciliationText();
  const filled = filledKeys.length > 0;
  const label = filled ? "filled" : hiddenKeys.length ? "hidden" : "label";
  return (
    <V2ColumnToggle
      trigger={
        <V2Button
          size="sm"
          variant="outline"
          className={filled ? "border-warning" : undefined}
          leftIcon={<Columns3 className="h-4 w-4" />}
        >
          {k(`columns.${label}`, { count: hiddenKeys.length })}
        </V2Button>
      }
      columns={columns.map(({ key, header, required }) => ({
        key,
        label: filledKeys.includes(key)
          ? k("columns.itemFilled", { name: header })
          : header,
        visible: !hiddenKeys.includes(key),
        canHide: !required,
      }))}
      onToggle={onToggle}
      onReorder={onReorder}
      onReset={onReset}
      isCustomized={customized}
    />
  );
};
ReconciliationColumnsButton.displayName = "ReconciliationColumnsButton";
