import * as React from "react";
import { V2Button, V2Text, V2Tooltip } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import "../../../locales/invoices.locale";
import type { InvoiceRow } from "../../../domain/invoice.types";
import {
  formatSignedAmount,
  isAdjustmentUnmatched,
  matchedOriginalOf,
  replacedInvoiceOf,
} from "../../../domain/rules/invoiceDebt.rule";

const K = "v2.invoices.relation";

export interface InvoiceAdjustmentCellProps {
  invoice: InvoiceRow;
  onOpen?: (id: string) => void;
}

/**
 * Ô "(±) Điều chỉnh": hóa đơn gốc hiện tổng có dấu các lần điều chỉnh; hóa đơn điều chỉnh đã ghép trỏ về
 * hóa đơn gốc, chưa ghép thì báo; hóa đơn thay thế hiện phần chênh với hóa đơn cũ.
 */
export const InvoiceAdjustmentCell: React.FC<InvoiceAdjustmentCellProps> = ({
  invoice,
  onOpen,
}) => {
  const { t } = useV2Translation();
  const original = matchedOriginalOf(invoice);
  if (original) {
    const label = t(`${K}.countedInOriginal`, { no: original.invoiceNo });
    const { id } = original;
    return (
      <V2Tooltip
        content={t(`${K}.countedInOriginalHint`, { no: original.invoiceNo })}
      >
        {id && onOpen ? (
          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-auto p-0 text-xs font-semibold text-primary hover:bg-transparent hover:underline"
            onClick={(event) => {
              event.stopPropagation();
              onOpen(id);
            }}
          >
            {label}
          </V2Button>
        ) : (
          <V2Text as="span" variant="body-sm">
            {label}
          </V2Text>
        )}
      </V2Tooltip>
    );
  }
  if (isAdjustmentUnmatched(invoice)) {
    return (
      <V2Tooltip content={t(`${K}.waitingMatchHint`)}>
        <V2Text as="span" variant="body-sm" className="text-warning">
          {t(`${K}.waitingMatch`, "Chưa ghép")}
        </V2Text>
      </V2Tooltip>
    );
  }

  const amount = invoice.adjustmentAmount ?? 0;
  const replaced = replacedInvoiceOf(invoice);
  return (
    <div className="flex flex-col items-end gap-0.5 leading-tight">
      <V2Text
        as="span"
        variant="body-sm"
        className={cn("tabular-nums", !amount && "text-muted-fg")}
      >
        {amount ? `${formatSignedAmount(amount)} ₫` : "—"}
      </V2Text>
      {replaced?.difference != null && (
        <V2Text
          as="span"
          variant="caption"
          className="text-[11px] leading-tight text-muted-fg tabular-nums"
        >
          {t(`${K}.replaces`, {
            no: replaced.invoiceNo,
            amount: formatSignedAmount(replaced.difference),
          })}
        </V2Text>
      )}
    </div>
  );
};
InvoiceAdjustmentCell.displayName = "InvoiceAdjustmentCell";
