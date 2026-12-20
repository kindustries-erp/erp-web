import * as React from "react";
import { V2AlertBanner, V2Text } from "@/v2/shared/components";
import { V2TableSelectCheckbox } from "@/v2/shared/components/molecules/v2-table-select-checkbox";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { MAX_MATCH_PAIRS } from "../../api/invoiceAdjustmentMatchApi";
import { effectiveAfterMatch } from "./invoiceMatch.rule";
import type { InvoiceMatchDrawerState } from "./InvoiceMatchDrawer.hook";
import { InvoiceMatchRowItem } from "./InvoiceMatchRowItem";

const K = "v2.invoices.adjustmentMatch";

/** Bước chọn: danh sách hóa đơn điều chỉnh chưa ghép và hóa đơn gốc tương ứng. */
export const InvoiceMatchList: React.FC<{ state: InvoiceMatchDrawerState }> = ({
  state,
}) => {
  const { t } = useV2Translation();
  const { rows } = state;
  if (rows.length === 0)
    return (
      <V2Text color="muted">
        {t(`${K}.empty`, "Không còn hóa đơn điều chỉnh nào cần ghép")}
      </V2Text>
    );
  const selectAll = t(`${K}.selectAll`, "Chọn tất cả");

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3 px-3">
        <V2TableSelectCheckbox
          checked={state.allSelected}
          aria-label={selectAll}
          onCheckedChange={(on) => state.selectAll(on === true)}
        />
        <V2Text as="span" variant="body-sm" color="muted">
          {selectAll} ({state.count}/{rows.length})
        </V2Text>
      </div>
      {state.overLimit && (
        <V2AlertBanner>
          {t(`${K}.limit`, { count: MAX_MATCH_PAIRS })}
        </V2AlertBanner>
      )}
      <ul className="flex flex-col gap-2">
        {rows.map((row) => (
          <InvoiceMatchRowItem
            key={row.id}
            row={row}
            after={effectiveAfterMatch(row, rows)}
            onToggle={(on) => state.toggle(row.id, on)}
            onPick={() => state.openPicker(row)}
          />
        ))}
      </ul>
    </div>
  );
};
InvoiceMatchList.displayName = "InvoiceMatchList";
