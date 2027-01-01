import type { CashflowAnswerLine } from "../../../domain/types/cashflowQuestion.types";

/** Dòng tiền mẫu: thu 12.500.000, đã cấn 10.000.000. */
export const answerLine = (
  over: Partial<CashflowAnswerLine> = {},
): CashflowAnswerLine => ({
  id: "l1",
  voucherCode: "BNK-MAU-0123",
  referenceNumber: "FT-MAU-0123",
  sourceType: "BANK",
  direction: "IN",
  transDate: "2026-12-15",
  amount: 12_500_000,
  partnerName: "Công ty Mẫu A",
  accountName: "Tài khoản mẫu",
  description: "Thanh toan hoa don",
  verdict: "NETTED_PARTIAL",
  nettedAmount: 10_000_000,
  unnettedAmount: 2_500_000,
  invoices: [
    {
      invoiceId: "i1",
      invoiceNo: "45",
      serialNo: "C26T",
      nettedAmount: 10_000_000,
    },
  ],
  garageVouchers: [],
  ...over,
});
