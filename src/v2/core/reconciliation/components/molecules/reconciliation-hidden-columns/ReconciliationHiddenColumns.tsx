import type * as React from "react";
import { EyeOff } from "lucide-react";
import { V2Button, V2Dropdown } from "@/v2/shared/components";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import "../../../reconciliation.locale";
import type { ReconciliationHiddenColumnsProps } from "./ReconciliationHiddenColumns.type";

/** Nút báo số cột đang ẩn; mở ra để hiện lại từng cột. Cột ẩn có ô đã điền thì nói rõ để không ghi nhầm. */
export const ReconciliationHiddenColumns: React.FC<
  ReconciliationHiddenColumnsProps
> = ({ columns, filledKeys = [], onShow }) => {
  const k = useReconciliationText();
  if (!columns.length) return null;
  const filled = columns.filter((c) => filledKeys.includes(c.key));
  return (
    <V2Dropdown
      title={k("hiddenColumns.title")}
      trigger={
        <V2Button
          size="sm"
          variant="outline"
          className={filled.length ? "border-warning" : undefined}
          leftIcon={<EyeOff className="h-4 w-4" />}
        >
          {k(filled.length ? "hiddenColumns.filled" : "hiddenColumns.count", {
            count: columns.length,
          })}
        </V2Button>
      }
      groups={[
        {
          items: [
            {
              key: "all",
              label: k("hiddenColumns.showAll"),
              onClick: () => onShow(),
            },
          ],
        },
        {
          groupLabel: k("hiddenColumns.title"),
          items: columns.map((c) => ({
            key: c.key,
            label: filled.includes(c)
              ? k("hiddenColumns.itemFilled", { name: c.header })
              : c.header,
            onClick: () => onShow([c.key]),
          })),
        },
      ]}
    />
  );
};
ReconciliationHiddenColumns.displayName = "ReconciliationHiddenColumns";
