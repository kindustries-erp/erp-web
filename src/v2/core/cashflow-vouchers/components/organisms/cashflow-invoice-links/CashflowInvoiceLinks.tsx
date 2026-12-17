import * as React from "react";
import { Unlink } from "lucide-react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../../cashflow-vouchers.locale";
import type {
  CashflowInvoiceLinkItem,
  CashflowInvoiceLinksProps,
} from "./CashflowInvoiceLinks.type";

const invoiceName = (i: CashflowInvoiceLinkItem) =>
  [i.serialNo, i.invoiceNo].filter(Boolean).join(" ") || "—";

/** Hóa đơn đã gắn với một dòng tiền, phân biệt link tra cứu và cấn trừ. */
export const CashflowInvoiceLinks: React.FC<CashflowInvoiceLinksProps> = ({
  invoices,
  canUpdate,
  showKind = true,
  unlinking,
  onUnlink,
}) => {
  const { t } = useV2Translation();
  const [target, setTarget] = React.useState<CashflowInvoiceLinkItem | null>(
    null,
  );
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.cashflowVouchers.invoiceLinks.${key}`, v);

  if (!invoices.length) {
    return (
      <V2Text as="p" color="muted">
        {k("empty")}
      </V2Text>
    );
  }

  return (
    <>
      <ul className="flex flex-col divide-y divide-border">
        {invoices.map((invoice) => (
          <li
            key={`${invoice.kind}-${invoice.invoiceId}`}
            className="flex items-start justify-between gap-2 py-2"
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <V2Text as="span" weight="medium">
                  {invoiceName(invoice)}
                </V2Text>
                {showKind && (
                  <V2Badge
                    size="xs"
                    variant={invoice.kind === "LINK" ? "secondary" : "outline"}
                  >
                    {k(`kind.${invoice.kind}`)}
                  </V2Badge>
                )}
              </div>
              <V2Text as="span" color="muted" truncate>
                {[invoice.invoiceDate?.slice(0, 10), invoice.partnerName]
                  .filter(Boolean)
                  .join(" · ")}
              </V2Text>
              <V2Text as="span">
                {k("total", { amount: formatAmount(invoice.totalAmount) })}
                {invoice.netOffAmount !== null &&
                  ` · ${k("netOff", { amount: formatAmount(invoice.netOffAmount) })}`}
              </V2Text>
            </div>
            {canUpdate && invoice.kind === "LINK" && (
              <V2Button
                variant="ghost"
                size="sm"
                disabled={unlinking}
                aria-label={`${k("unlink")} ${invoiceName(invoice)}`}
                onClick={() => setTarget(invoice)}
              >
                <Unlink className="h-4 w-4" />
              </V2Button>
            )}
          </li>
        ))}
      </ul>
      <V2ConfirmModal
        open={!!target}
        onOpenChange={(open) => !open && setTarget(null)}
        title={k("unlinkTitle")}
        message={k("unlinkMessage", {
          invoice: target ? invoiceName(target) : "",
        })}
        confirmLabel={k("unlinkConfirm")}
        cancelLabel={k("unlinkCancel")}
        variant="danger"
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={() => {
          if (target) onUnlink(target.invoiceId);
          setTarget(null);
        }}
        onCancel={() => setTarget(null)}
      />
    </>
  );
};
CashflowInvoiceLinks.displayName = "CashflowInvoiceLinks";
