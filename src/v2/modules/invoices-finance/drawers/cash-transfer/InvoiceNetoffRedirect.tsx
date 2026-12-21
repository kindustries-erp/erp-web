import * as React from "react";
import { ArrowRightLeft, ExternalLink } from "lucide-react";
import {
  matchedOriginalOf,
  replacementOf,
  type InvoiceRow,
} from "@/v2/core/invoices";
import type { NetoffAllocationItem } from "@/v2/core/netoff";
import { V2Button } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { openInvoiceDocument } from "../panels/openInvoiceDocument";
import { InvoiceCashTransferModal } from "./InvoiceCashTransferModal";

const K = "v2.invoices.netoff";

export interface InvoiceNetoffRedirectProps {
  invoice: InvoiceRow;
  /** Các khoản đang cấn ở hóa đơn này */
  items: NetoffAllocationItem[];
  canUpdate: boolean;
}

/**
 * Dẫn tới đúng hóa đơn theo dõi công nợ: hóa đơn điều chỉnh đã ghép mở hóa đơn gốc; hóa đơn bị thay thế mở
 * hóa đơn thay thế và chuyển được tiền đã cấn sang đó. Hóa đơn khác thì không hiện gì.
 */
export const InvoiceNetoffRedirect: React.FC<InvoiceNetoffRedirectProps> = ({
  invoice,
  items,
  canUpdate,
}) => {
  const { t } = useV2Translation();
  const [open, setOpen] = React.useState(false);
  const original = matchedOriginalOf(invoice);
  const replacement =
    String(invoice.taxInvoiceStatus ?? "") === "4"
      ? replacementOf(invoice)
      : undefined;
  const target = original?.id
    ? { id: original.id, label: "openOriginal", no: original.invoiceNo }
    : replacement && {
        id: replacement.id,
        label: "openReplacement",
        no: replacement.invoiceNo,
      };
  if (!target) return null;
  const canTransfer =
    canUpdate && replacement && items.some((item) => !item.readOnly);

  return (
    <div className="flex flex-wrap gap-2">
      <V2Button
        type="button"
        variant="outline"
        size="sm"
        className="min-h-11 sm:min-h-0"
        onClick={() => openInvoiceDocument(target.id)}
      >
        <ExternalLink className="h-4 w-4" aria-hidden />
        {t(`${K}.${target.label}`, { no: target.no })}
      </V2Button>
      {canTransfer && (
        <V2Button
          type="button"
          size="sm"
          className="min-h-11 sm:min-h-0"
          onClick={() => setOpen(true)}
        >
          <ArrowRightLeft className="h-4 w-4" aria-hidden />
          {t(`${K}.transfer`, { no: replacement.invoiceNo })}
        </V2Button>
      )}
      {open && replacement && (
        <InvoiceCashTransferModal
          replacement={replacement}
          items={items}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
};
InvoiceNetoffRedirect.displayName = "InvoiceNetoffRedirect";
