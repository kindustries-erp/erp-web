import * as React from "react";
import type { SpreadsheetPivotRangeOps } from "../../../hooks/useSpreadsheetPivotRange";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { PivotRangeIssueText } from "./PivotRangeIssueText";

export interface SpreadsheetPivotRangePickerProps {
  picking: NonNullable<SpreadsheetPivotRangeOps["picking"]>;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Thay bảng cấu hình trong lúc quét lại vùng; màn hẹp thì nằm dưới lưới để không che ô. */
export const SpreadsheetPivotRangePicker: React.FC<
  SpreadsheetPivotRangePickerProps
> = ({ picking, onConfirm, onCancel }) => {
  const { t } = useV2Translation();
  const title = t("v2.spreadsheet.pivot.range.pickTitle", {
    name: picking.name,
  });
  return (
    <aside
      data-pivot-range-picker="true"
      aria-label={title}
      className="absolute inset-x-0 bottom-0 z-30 shrink-0 space-y-2 rounded-xl border border-border bg-card p-3 shadow-lg md:static md:w-[300px] md:shadow-xs"
    >
      <V2Text as="h3" weight="semibold" className="text-sm">
        {title}
      </V2Text>
      <V2Text color="muted" className="text-xs">
        {t("v2.spreadsheet.pivot.range.pickHint")}
      </V2Text>
      <V2Text
        data-pivot-range-text="true"
        className="min-h-8 rounded-md border border-border bg-muted px-2.5 py-1.5 font-mono text-xs"
      >
        {picking.text}
      </V2Text>
      <PivotRangeIssueText issue={picking.issue} />
      <div className="flex gap-2">
        <V2Button variant="outline" size="sm" onClick={onCancel}>
          {t("v2.spreadsheet.merge.cancel")}
        </V2Button>
        <V2Button variant="primary" size="sm" onClick={onConfirm}>
          {t("v2.spreadsheet.pivot.range.use")}
        </V2Button>
      </div>
    </aside>
  );
};
SpreadsheetPivotRangePicker.displayName = "SpreadsheetPivotRangePicker";
