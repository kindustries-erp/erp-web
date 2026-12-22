import type { InvoiceRow } from "@/v2/core/invoices";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  useInvoiceJournalEntryQuery,
  useInvoiceTimelineQuery,
} from "../../api/queries/useInvoiceDrawerQueries";
import { buildInvoiceHistory } from "./invoiceHistory.helper";

/** Lịch sử của hóa đơn đang mở. Không đọc được bút toán (thiếu quyền) thì chỉ thiếu mốc hạch toán. */
export function useInvoiceHistory(invoice: InvoiceRow | undefined) {
  const { t } = useV2Translation();
  const id = invoice?.id ?? "";
  const timeline = useInvoiceTimelineQuery(id);
  const isPosted = invoice?.postingStatus === "POSTED";
  const journal = useInvoiceJournalEntryQuery(isPosted ? id : "");
  return {
    items: invoice
      ? buildInvoiceHistory(
          {
            invoice,
            entries: timeline.data ?? [],
            journal: journal.data,
          },
          t,
        )
      : [],
    loading: timeline.isLoading,
    error: timeline.error,
  };
}
