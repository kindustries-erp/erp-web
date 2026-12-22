import * as React from "react";
import { AlertTriangle } from "lucide-react";
import { V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";
import type { InvoiceLinesNotes } from "../../../domain/invoice.types";
import { formatInvoiceMoney } from "../../../domain/invoiceLookup.rule";

const K = "v2.invoices.partnerLines";

/** Vì sao dòng tổng của bảng kê không bằng phép cộng mọi dòng, hoặc lệch tổng các hóa đơn. */
export const InvoicePartnerLinesNotes: React.FC<{
  notes: InvoiceLinesNotes;
}> = ({ notes }) => {
  const { t } = useV2Translation();
  const { excludedLines, unmatchedInvoices } = notes;
  if (!excludedLines.count && !unmatchedInvoices) return null;
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1">
      {excludedLines.count > 0 && (
        <V2Text variant="caption" color="muted">
          {t(`${K}.excluded`, {
            defaultValue:
              "Tổng đã loại {{count}} dòng của {{invoices}} HĐ bị thay thế/hủy: {{amount}}",
            count: excludedLines.count,
            invoices: excludedLines.invoiceCount,
            amount: formatInvoiceMoney(excludedLines.totalAmount),
          })}
        </V2Text>
      )}
      {unmatchedInvoices > 0 && (
        <V2Text
          variant="caption"
          color="muted"
          className="flex items-start gap-1.5"
        >
          <AlertTriangle
            className="mt-0.5 h-3 w-3 shrink-0 text-warning"
            aria-hidden
          />
          {t(`${K}.unmatched`, {
            defaultValue: "{{count}} HĐ có tổng các dòng lệch đầu hóa đơn",
            count: unmatchedInvoices,
          })}
        </V2Text>
      )}
    </div>
  );
};
InvoicePartnerLinesNotes.displayName = "InvoicePartnerLinesNotes";
