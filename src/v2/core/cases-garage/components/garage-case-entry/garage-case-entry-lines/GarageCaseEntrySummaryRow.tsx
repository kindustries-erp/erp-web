import * as React from "react";
import { V2NumberInput, V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import {
  GARAGE_ENTRY_LINE_LAYOUT,
  GarageEntryLineColumn,
} from "./GarageCaseEntryLines.columns";

export type SummaryRowAccent =
  | "discount"
  | "subtotal"
  | "deduction"
  | "insurer"
  | "customer"
  | "total";

const ACCENT_CLASS: Record<SummaryRowAccent, string> = {
  discount: "bg-amber-500/[0.03] hover:bg-amber-500/[0.06]",
  subtotal: "bg-muted/25",
  deduction: "hover:bg-muted/30",
  insurer:
    "bg-emerald-500/[0.06] border-l-2 border-l-emerald-500/60 hover:bg-emerald-500/[0.09]",
  customer: "bg-muted/20 hover:bg-muted/35",
  total: "bg-muted/70 border-t-2 border-border font-semibold",
};

const LABEL_SPAN = 7;

export function SummaryNumInput({
  ariaLabel,
  val,
  onChange,
  max,
  decimals = 0,
  error,
}: {
  ariaLabel: string;
  val: number | null;
  onChange: (next: number | null) => void;
  max?: number;
  decimals?: number;
  error?: boolean;
}) {
  return (
    <V2NumberInput
      aria-label={ariaLabel}
      sizeVariant="xs"
      className={cn("text-right", error && "border-destructive")}
      min={0}
      max={max}
      decimals={decimals}
      aria-invalid={error || undefined}
      value={val}
      onValueChange={onChange}
    />
  );
}

export function GarageCaseEntrySummaryRow({
  cols,
  label,
  cells,
  formula,
  sign,
  accent,
}: {
  cols: GarageEntryLineColumn[];
  label: string;
  cells: Partial<Record<GarageEntryLineColumn, React.ReactNode>>;
  formula?: string;
  sign?: "-" | "=";
  accent?: SummaryRowAccent;
}) {
  const bold = accent === "total" || accent === "insurer";
  return (
    <tr
      className={cn(
        "border-b border-border last:border-b-0",
        accent ? ACCENT_CLASS[accent] : "hover:bg-muted/30",
      )}
    >
      <td colSpan={LABEL_SPAN} className="px-2.5 py-1.5">
        <div className="flex items-center justify-between gap-3">
          <V2Text
            as="span"
            variant="caption"
            color="muted"
            className="truncate"
          >
            {formula ?? ""}
          </V2Text>
          <span className="inline-flex shrink-0 items-center gap-1.5">
            {sign && (
              <span
                className={cn(
                  "inline-flex h-4 w-4 items-center justify-center rounded text-[10px] font-bold",
                  sign === "-"
                    ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                    : "bg-muted text-muted-fg",
                )}
              >
                {sign === "-" ? "−" : "="}
              </span>
            )}
            <V2Text
              as="span"
              variant="body-sm"
              weight={bold ? "semibold" : "medium"}
              className={bold ? "text-foreground" : "text-muted-fg"}
            >
              {label}
            </V2Text>
          </span>
        </div>
      </td>
      {cols.slice(LABEL_SPAN).map((col) => (
        <td
          key={col}
          className={cn(
            "px-1.5 py-1.5 align-middle whitespace-nowrap tabular-nums",
            GARAGE_ENTRY_LINE_LAYOUT[col].align === "right" && "text-right",
            GARAGE_ENTRY_LINE_LAYOUT[col].align === "center" && "text-center",
          )}
        >
          {cells[col] ?? "—"}
        </td>
      ))}
    </tr>
  );
}
