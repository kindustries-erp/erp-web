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
  /** Số cần chú ý, ví dụ tiền thu vượt; bằng 0 thì hiện mờ */
  alert?: boolean;
}

/** Ô tiền của bảng hóa đơn. */
export const InvoiceMoneyCell: React.FC<InvoiceMoneyCellProps> = ({
  value,
  counted = true,
  alert = false,
}) => {
  const { t } = useV2Translation();
  const amount = (
    <V2Text
      as="span"
      variant="body-sm"
      className={cn(
        "tabular-nums",
        !counted && "text-muted-fg line-through opacity-70",
        alert && (value ? "font-semibold text-warning" : "text-muted-fg"),
      )}
    >
      {formatInvoiceMoney(value)}
    </V2Text>
  );
  if (counted) return amount;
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
};
InvoiceMoneyCell.displayName = "InvoiceMoneyCell";
