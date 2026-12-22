import * as React from "react";
import { AlertTriangle } from "lucide-react";
import { V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatInvoiceMoney } from "../../../domain/invoiceLookup.rule";

const K = "v2.invoices.items";

interface InvoiceItemsNotesProps {
  computedCount: number;
  /** Tổng các dòng trừ tổng hóa đơn; 0 = khớp */
  difference: number;
}

const Note: React.FC<{ testId: string; children: React.ReactNode }> = ({
  testId,
  children,
}) => (
  <V2Text
    as="p"
    variant="caption"
    color="muted"
    className="mt-2 flex items-start gap-1.5"
    data-testid={testId}
  >
    <AlertTriangle
      className="mt-0.5 h-3 w-3 shrink-0 text-warning"
      aria-hidden
    />
    {children}
  </V2Text>
);

/** Chú thích dưới bảng kê: số ô tự tính và phần lệch tổng. */
export const InvoiceItemsNotes: React.FC<InvoiceItemsNotesProps> = ({
  computedCount,
  difference,
}) => {
  const { t } = useV2Translation();
  return (
    <>
      {computedCount > 0 && (
        <Note testId="invoice-items-computed-note">
          {t(`${K}.computed.legend`, { count: computedCount })}
        </Note>
      )}
      {difference !== 0 && (
        <Note testId="invoice-items-mismatch">
          {t(`${K}.mismatch`, { amount: formatInvoiceMoney(difference) })}
        </Note>
      )}
    </>
  );
};
