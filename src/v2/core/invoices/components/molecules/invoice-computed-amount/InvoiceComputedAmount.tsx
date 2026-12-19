import * as React from "react";
import { AlertTriangle } from "lucide-react";
import { V2InfoHint } from "@/v2/shared/components/molecules/v2-info-hint";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";
import type { InvoiceComputedAmountProps } from "./InvoiceComputedAmount.type";

const K = "v2.invoices.items.computed";

const NOTE_FALLBACK: Record<InvoiceComputedAmountProps["field"], string> = {
  vatAmount:
    "Hóa đơn gốc không ghi tiền thuế theo dòng. Số này = trước GTGT × thuế suất.",
  totalAmount: "Hóa đơn gốc không ghi. Số này = trước GTGT + thuế GTGT.",
  unitPrice: "Hóa đơn gốc không ghi. Số này = trước GTGT ÷ số lượng.",
};

/** Số tiền của dòng hàng; số tự tính kèm icon cảnh báo nêu công thức và lý do. */
export const InvoiceComputedAmount: React.FC<InvoiceComputedAmountProps> = ({
  value,
  field,
  computed = false,
}) => {
  const { t } = useV2Translation();
  if (!computed) return <>{value}</>;
  const title = t(`${K}.title`, "Số tự tính");
  return (
    <span className="inline-flex items-center justify-end gap-0.5">
      <V2InfoHint
        icon={AlertTriangle}
        size={12}
        className="h-4 w-4 text-warning hover:text-warning"
        title={title}
        ariaLabel={title}
        content={t(`${K}.${field}`, NOTE_FALLBACK[field])}
        data-testid={`invoice-computed-${field}`}
      />
      {value}
    </span>
  );
};
InvoiceComputedAmount.displayName = "InvoiceComputedAmount";
