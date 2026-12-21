import * as React from "react";
import { V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";
import type { InvoiceExcludedSummary } from "../../../domain/invoice.types";
import { formatInvoiceMoney } from "../../../domain/invoiceLookup.rule";

export interface InvoiceExcludedNoteProps {
  excluded: InvoiceExcludedSummary;
}

/** Ghi chú số hóa đơn bị thay thế/hủy đã loại khỏi dòng tổng. */
export const InvoiceExcludedNote: React.FC<InvoiceExcludedNoteProps> = ({
  excluded,
}) => {
  const { t } = useV2Translation();
  return (
    <V2Text variant="caption" color="muted">
      {t("v2.invoices.relation.excluded", {
        defaultValue: "Tổng đã loại {{count}} HĐ bị thay thế/hủy: {{amount}}",
        count: excluded.count,
        amount: formatInvoiceMoney(excluded.totalAmount),
      })}
    </V2Text>
  );
};
InvoiceExcludedNote.displayName = "InvoiceExcludedNote";
