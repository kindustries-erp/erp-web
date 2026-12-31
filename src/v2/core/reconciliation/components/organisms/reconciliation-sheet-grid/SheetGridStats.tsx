import type * as React from "react";
import { V2Text } from "@/v2/shared/components";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { SheetSelectionStats } from "../../../domain/rules/sheetSelection.rule";
import { useReconciliationText } from "../../../hooks/useReconciliationText";

/** Số ô và tổng tiền của vùng đang chọn, ở góc dưới như thanh trạng thái Excel. */
export const SheetGridStats: React.FC<{
  stats: SheetSelectionStats | null;
}> = ({ stats }) => {
  const k = useReconciliationText();
  if (!stats) return null;
  return (
    <div
      role="status"
      className="pointer-events-none absolute bottom-4 right-4 z-[4] flex gap-4 rounded-md border border-border bg-[var(--surface)] px-3 py-1 shadow-sm"
    >
      <V2Text variant="body-sm" color="muted">
        {k("sheetGrid.count", { count: formatNumber(stats.count) })}
      </V2Text>
      {stats.sum !== null && (
        <V2Text variant="body-sm" weight="semibold" className="tabular-nums">
          {k("sheetGrid.sum", { sum: formatNumber(stats.sum) })}
        </V2Text>
      )}
    </div>
  );
};
SheetGridStats.displayName = "SheetGridStats";
