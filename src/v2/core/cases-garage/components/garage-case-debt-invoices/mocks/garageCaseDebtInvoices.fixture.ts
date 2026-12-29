/** Dữ liệu mẫu cho test và story; không import từ code chạy thật. */
import type { GarageDebtInvoiceCandidate } from "../garageCaseDebtInvoices.type";

export const debtInvoiceCandidate = (
  patch: Partial<GarageDebtInvoiceCandidate> = {},
): GarageDebtInvoiceCandidate => ({
  invoiceId: "i-103",
  code: "C26T-103",
  issueDate: "2026-07-15",
  partnerName: "Bảo hiểm X",
  taxCode: "0100000000",
  totalAmount: 9_000_000,
  remaining: 2_500_000,
  linkedToCase: true,
  ...patch,
});
