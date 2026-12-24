import type { V2PaginationMeta } from "@/v2/shared/types/v2-pagination";
import type { V2SummaryMetric } from "@/v2/shared/types/v2-table";
import type {
  InvoiceDebt,
  LedgerDebtLine,
} from "../../domain/entities/invoiceDebt";

/** Response của `GET /api/v2/invoice-debts-finance` (khớp backend). */
export interface InvoiceDebtListResultDto {
  items: InvoiceDebt[];
  pagination: V2PaginationMeta;
  summaries: Record<string, V2SummaryMetric | null>;
}

export interface InvoiceDebtColumnOptionsDto {
  items: { label: string; value: string }[];
  pagination: V2PaginationMeta;
}

/** Response của `GET /api/v2/invoice-debts-finance/ledger-lines`. */
export interface LedgerDebtLinesResultDto {
  items: LedgerDebtLine[];
  pagination: V2PaginationMeta;
}
