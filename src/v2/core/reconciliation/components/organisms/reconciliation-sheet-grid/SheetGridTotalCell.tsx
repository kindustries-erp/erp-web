import type * as React from "react";
import { V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { formatSheetCell } from "../../../domain/rules/sheetGrid.rule";
import type {
  SheetGridColumn,
  SheetGridTotal,
} from "../../../domain/types/sheetGrid.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import { SHEET_FLOW_CLASS, signedFlow } from "./SheetGrid.styles";

export interface SheetGridTotalCellProps {
  column: SheetGridColumn;
  value?: SheetGridTotal["cells"][string];
}

/** Ô ở hàng tổng. Cột chứa cả thu lẫn chi ghi hai số cạnh nhau. */
export const SheetGridTotalCell: React.FC<SheetGridTotalCellProps> = ({
  column,
  value,
}) => {
  const k = useReconciliationText();
  if (value === undefined) return null;
  const text = (amount: number) => formatSheetCell(amount, column.format);
  if (typeof value === "number") {
    const flow = column.signed ? signedFlow(value) : column.flow;
    return (
      <V2Text
        as="span"
        variant="body-sm"
        weight="semibold"
        title={text(value)}
        className={cn("block truncate", flow && SHEET_FLOW_CLASS[flow])}
      >
        {text(value)}
      </V2Text>
    );
  }
  return (
    <span
      className="flex justify-between gap-2 whitespace-nowrap text-xs"
      title={k("sheetGrid.flowTotal", {
        in: text(value.in),
        out: text(value.out),
      })}
    >
      {(["in", "out"] as const).map((flow) => (
        <V2Text
          key={flow}
          as="span"
          variant="caption"
          weight="semibold"
          className={SHEET_FLOW_CLASS[flow]}
        >
          {flow === "in" ? "↓" : "↑"} {text(value[flow])}
        </V2Text>
      ))}
    </span>
  );
};
SheetGridTotalCell.displayName = "SheetGridTotalCell";
