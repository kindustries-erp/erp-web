/** Dữ liệu mẫu cho test và story; không import từ code chạy thật. */
import type {
  GarageCaseFinancialSummary,
  GarageCaseLinkedInvoiceDetail,
  GarageCaseSettlementDetail,
} from "../../../cases";

export const financialSummary = (
  overrides: Partial<GarageCaseFinancialSummary> = {},
): GarageCaseFinancialSummary => ({
  caseId: "case-1",
  caseCode: "PDV-01",
  status: "COMPLETED",
  receivable: {
    payers: [
      {
        payer: "CUSTOMER",
        due: 4_000_000,
        collected: 1_000_000,
        remaining: 3_000_000,
        overCollected: 0,
      },
      {
        payer: "INSURER",
        due: 6_000_000,
        collected: 6_000_000,
        remaining: 0,
        overCollected: 0,
      },
    ],
    checkPayer: false,
    total: 10_000_000,
    paid: 7_000_000,
    outstanding: 3_000_000,
    overCollected: 0,
    unassignedCommission: 0,
  },
  payable: {
    cost: 5_000_000,
    amount: 5_000_000,
    commissionPaid: 0,
    supplierExcess: 0,
    paidOut: 2_000_000,
    remaining: 3_000_000,
    overPaid: 0,
  },
  result: {
    revenue: 9_000_000,
    cost: 5_000_000,
    profit: 4_000_000,
    margin: 44.4,
  },
  cashBalance: 5_000_000,
  dataWarnings: [],
  ...overrides,
});

export const settlement = (
  overrides: Partial<GarageCaseSettlementDetail> = {},
): GarageCaseSettlementDetail => ({
  id: "st-1",
  settlementType: "RECEIPT",
  sourceChannel: "ON_SYSTEM",
  paymentMethod: "BANK_TRANSFER",
  payerType: "KH",
  category: null,
  amount: 1_000_000,
  transDate: "2026-11-20",
  partnerName: "Nguyễn Văn A",
  note: "Đặt cọc",
  receiptNumber: null,
  bankTransactionId: "bank-1",
  cashflowVoucherId: null,
  referenceNumber: "FT123",
  transactionSourceType: null,
  correspondentName: "NGUYEN VAN A",
  bankName: "VCB",
  accountNumber: "0123456789",
  cashBookName: null,
  createdAt: "2026-11-20T03:00:00.000Z",
  ...overrides,
});

export const linkedInvoice = (
  overrides: Partial<GarageCaseLinkedInvoiceDetail> = {},
): GarageCaseLinkedInvoiceDetail => ({
  id: "link-1",
  invoiceId: "inv-1",
  linkType: "OUT",
  note: null,
  createdAt: "2026-11-21T03:00:00.000Z",
  invoiceNo: "125",
  serialNo: "1C26TAA",
  invoiceDate: "2026-11-21",
  direction: "OUT",
  status: "CONFIRMED",
  isInvoiceDeleted: false,
  sellerName: "Gara Mẫu",
  buyerName: "Nguyễn Văn A",
  description: null,
  preVatAmount: 9_000_000,
  vatAmount: 1_000_000,
  totalAmount: 10_000_000,
  bankSettledAmount: 1_000_000,
  hasBankNetOff: true,
  ...overrides,
});
