import type { InvoiceDrawerPanels, InvoiceRow } from "@/v2/core/invoices";
import { InvoiceAccountingPanel } from "./InvoiceAccountingPanel";
import { InvoiceHistoryPanel } from "./InvoiceHistoryPanel";
import { InvoicePartnerDebtPanel } from "./InvoicePartnerDebtPanel";
import { InvoicePartnerInvoicesPanel } from "./InvoicePartnerInvoicesPanel";
import { InvoicePartnerLinesPanel } from "./InvoicePartnerLinesPanel";
import { InvoiceTraceabilityPanel } from "./InvoiceTraceabilityPanel";
import type { useInvoiceHistory } from "./useInvoiceHistory";

/** Các phần gọi API của drawer hóa đơn; `key` theo hóa đơn để đổi hóa đơn thì bỏ trang, bộ lọc cũ. */
export const buildInvoiceDrawerPanels = (
  invoice: InvoiceRow,
  history: ReturnType<typeof useInvoiceHistory>,
  onOpenMatching?: () => void,
): InvoiceDrawerPanels => ({
  accounting: <InvoiceAccountingPanel invoiceId={invoice.id} />,
  traceability: <InvoiceTraceabilityPanel invoiceId={invoice.id} />,
  partnerInvoices: (
    <InvoicePartnerInvoicesPanel key={invoice.id} invoice={invoice} />
  ),
  partnerLines: <InvoicePartnerLinesPanel key={invoice.id} invoice={invoice} />,
  partnerDebt: (
    <InvoicePartnerDebtPanel
      key={invoice.id}
      invoice={invoice}
      onOpenMatching={onOpenMatching}
    />
  ),
  history: <InvoiceHistoryPanel {...history} />,
  historyCount: history.items.length,
});
