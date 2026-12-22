import type {
  InvoiceMatchInvoice,
  InvoiceMatchSuggestion,
} from "@/v2/core/invoices";

/** Dữ liệu mẫu cho test và story. */
export const matchInvoice = (
  id: string,
  totalAmount: number,
  patch: Partial<InvoiceMatchInvoice> = {},
): InvoiceMatchInvoice => ({
  id,
  direction: "OUT",
  invoiceNo: id,
  serialNo: "C26TGW",
  invoiceDate: "2026-12-05",
  partnerName: "Công ty A",
  partnerTaxCode: "0101",
  totalAmount,
  adjustmentAmount: 0,
  effectiveAmount: totalAmount,
  netOffAmount: 0,
  ...patch,
});

export const matchSuggestions: InvoiceMatchSuggestion[] = [
  {
    adjusting: matchInvoice("1840", -527_214),
    original: matchInvoice("1827", 527_214),
    basis: "REFERENCE",
  },
  {
    adjusting: matchInvoice("2001", -67_000),
    original: matchInvoice("1990", 67_000),
    basis: "SAME_AMOUNT",
  },
  { adjusting: matchInvoice("3001", -9_000), reason: "NOT_FOUND" },
  {
    adjusting: matchInvoice("4001", 120_000),
    reason: "ORIGINAL_MISSING",
    relatedInvoiceNo: "2973000",
  },
];
