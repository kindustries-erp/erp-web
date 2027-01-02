import * as React from "react";
import { V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { formatSheetCell } from "../../../domain/rules/sheetGrid.rule";
import type {
  SheetGridColumn,
  SheetGridTotal,
} from "../../../domain/types/sheetGrid.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import type { SheetGridFormulas } from "./ReconciliationSheetGrid.type";
import { SHEET_FLOW_CLASS, signedFlow } from "./SheetGrid.styles";

export interface SheetGridTotalCellProps {
  column: SheetGridColumn;
  value?: SheetGridTotal["cells"][string];
  /** Rê chuột thì gợi ý kèm công thức; chỉ dựng lúc đó. */
  formulaOf?: SheetGridFormulas["total"];
}

/** Ô ở hàng tổng. Cột chứa cả thu lẫn chi ghi hai số cạnh nhau. */
export const SheetGridTotalCell: React.FC<SheetGridTotalCellProps> = ({
  column,
  value,
  formulaOf,
}) => {
  const k = useReconciliationText();
  const [formula, setFormula] = React.useState<string | null>(null);
  if (value === undefined) return null;
  const text = (amount: number) => formatSheetCell(amount, column.format);
  const showFormula = () =>
    setFormula(formulaOf?.(column.key, typeof value !== "number") ?? null);
  const withFormula = (title: string) =>
    [title, formula].filter(Boolean).join("\n");
  if (typeof value === "number") {
    const flow = column.signed ? signedFlow(value) : column.flow;
    return (
      <V2Text
        as="span"
        variant="body-sm"
        weight="semibold"
        title={withFormula(text(value))}
        onMouseEnter={showFormula}
        className={cn("block truncate", flow && SHEET_FLOW_CLASS[flow])}
      >
        {text(value)}
      </V2Text>
    );
  }
  return (
    <span
      className="flex justify-between gap-2 whitespace-nowrap text-xs"
      title={withFormula(
        k("sheetGrid.flowTotal", {
          in: text(value.in),
          out: text(value.out),
        }),
      )}
      onMouseEnter={showFormula}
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
