import * as React from "react";
import { V2Text, V2Tooltip } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import "../../../locales/invoices.locale";
import { formatInvoiceMoney } from "../../../domain/invoiceLookup.rule";

const K = "v2.invoices.relation";

export interface InvoiceMoneyCellProps {
  value: number;
  /** `false` = bị thay thế hoặc đã hủy: gạch ngang, không tính vào tổng */
  counted?: boolean;
  /** Giá trị sau các lần điều chỉnh, chỉ để xem */
  remainingAfter?: number | null;
}

/** Ô tiền của bảng hóa đơn. */
export const InvoiceMoneyCell: React.FC<InvoiceMoneyCellProps> = ({
  value,
  counted = true,
  remainingAfter,
}) => {
  const { t } = useV2Translation();
  const amount = (
    <V2Text
      as="span"
      variant="body-sm"
      className={cn(
        "tabular-nums",
        !counted && "text-muted-fg line-through opacity-70",
      )}
    >
      {formatInvoiceMoney(value)}
    </V2Text>
  );
  if (!counted) {
    return (
      <V2Tooltip
        content={t(
          `${K}.notCounted`,
          "Hóa đơn bị thay thế hoặc đã hủy, không tính vào tổng.",
        )}
      >
        {amount}
      </V2Tooltip>
    );
  }
  if (remainingAfter == null) return amount;
  return (
    <div className="flex flex-col items-end gap-0.5 leading-tight">
      {amount}
      <V2Tooltip
        content={t(
          `${K}.remainingAfterHint`,
          "Giá trị còn lại sau điều chỉnh, chỉ để xem.",
        )}
      >
        <V2Text
          as="span"
          variant="caption"
          className="text-[11px] leading-tight text-muted-fg tabular-nums"
        >
          {t(`${K}.remainingAfter`, {
            defaultValue: "Còn {{amount}}",
            amount: formatInvoiceMoney(remainingAfter),
          })}
        </V2Text>
      </V2Tooltip>
    </div>
  );
};
InvoiceMoneyCell.displayName = "InvoiceMoneyCell";
