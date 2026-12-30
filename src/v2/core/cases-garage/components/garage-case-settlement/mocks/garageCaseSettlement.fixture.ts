/** Dữ liệu mẫu cho test và story; không import từ code chạy thật. */
import type { FlowResult } from "@/v2/shared/api/flowResult";
import type {
  GarageCaseSettlementState,
  GarageSettlementLine,
  GarageSettlementOtherVoucher,
  GarageSettlementResult,
  GarageSettlementStatement,
  GarageSettlementVoucher,
} from "../garageCaseSettlement.type";

export const ALL_ALLOWED = {
  pay: true,
  statement: true,
  cancel: true,
  invoice: true,
  net: true,
};

export const settlementVoucher = (
  patch: Partial<GarageSettlementVoucher> = {},
): GarageSettlementVoucher => ({
  id: "v-12",
  code: "PT-0012",
  date: "2026-07-20",
  amount: 10_000_000,
  voucherAmount: 10_000_000,
  isCash: false,
  otherDebts: 0,
  statement: null,
  statementHidden: false,
  needsStatement: true,
  invoices: [],
  ...patch,
});

/** Phiếu chi hoa hồng tiền mặt, không trừ công nợ. */
export const otherVoucher = (
  patch: Partial<GarageSettlementOtherVoucher> = {},
): GarageSettlementOtherVoucher => ({
  ...settlementVoucher({
    id: "v-09",
    code: "PC-0009",
    amount: 500_000,
    voucherAmount: 500_000,
    isCash: true,
    needsStatement: false,
  }),
  voucherType: "PAYMENT",
  status: "PAID",
  payerType: null,
  partnerName: null,
  content: "6.3. HH chung",
  otherAmount: 0,
  otherNote: null,
  ...patch,
});

export const bankStatement = (code: string) => ({
  id: code.toLowerCase(),
  code,
  date: "2026-07-20",
  source: "BANK" as const,
});

/** Khách chưa trả, hóa đơn đã gắn vào phiếu nhưng chưa cấn. */
export const settlementLine = (
  patch: Partial<GarageSettlementLine> = {},
): GarageSettlementLine => ({
  debtId: "d-cus",
  direction: "RECEIVABLE",
  kind: "INVOICE",
  partyType: "CUSTOMER",
  partyName: "Anh A",
  originalAmount: 3_500_000,
  settledAmount: 0,
  outstanding: 3_500_000,
  vouchers: [],
  invoiceStatus: "NONE",
  invoicedAmount: 0,
  missingInvoice: 3_500_000,
  reviewReasons: [],
  invoices: [],
  waitingInvoices: [
    {
      debtId: "d-cus",
      invoiceId: "i-101",
      code: "C26T-101",
      issueDate: "2026-07-12",
      partnerName: "Anh A",
      amount: 3_500_000,
    },
  ],
  crossStatements: [],
  todo: ["PAY", "INVOICE"],
  ...patch,
});

/** Bảo hiểm trả đủ, thiếu sao kê. */
export const insurerLine = (
  patch: Partial<GarageSettlementLine> = {},
): GarageSettlementLine =>
  settlementLine({
    debtId: "d-ins",
    partyType: "INSURER",
    partyName: "BH X",
    originalAmount: 10_000_000,
    settledAmount: 10_000_000,
    outstanding: 0,
    vouchers: [settlementVoucher()],
    invoiceStatus: "FULL",
    invoicedAmount: 10_000_000,
    missingInvoice: 0,
    invoices: [
      {
        id: "a-102",
        invoiceId: "i-102",
        code: "C26T-102",
        issueDate: "2026-07-12",
        partnerName: "BH X",
        totalAmount: 10_000_000,
        amount: 10_000_000,
        blockedReason: null,
      },
    ],
    waitingInvoices: [],
    todo: ["STATEMENT"],
    ...patch,
  });

/** Bảo hiểm trả đủ, có sao kê và hóa đơn, chỉ chưa cấn hai bên với nhau. */
export const unnettedLine = (
  patch: Partial<GarageSettlementLine> = {},
): GarageSettlementLine =>
  insurerLine({
    vouchers: [
      settlementVoucher({
        statement: { ...bankStatement("BNK-0720"), id: "b-720" },
        needsStatement: false,
      }),
    ],
    todo: ["NETTING"],
    ...patch,
  });

export const caseSettlement = (
  patch: Partial<GarageCaseSettlementState> = {},
): GarageCaseSettlementState => ({
  caseId: "c1",
  needsOutInvoice: false,
  otherVouchers: [],
  reference: null,
  canViewInvoices: true,
  permissions: ALL_ALLOWED,
  lines: [
    settlementLine(),
    insurerLine(),
    settlementLine({
      debtId: "d-sup",
      direction: "PAYABLE",
      partyType: "SUPPLIER",
      partyName: "Thợ B",
      originalAmount: 2_000_000,
      outstanding: 2_000_000,
      missingInvoice: 2_000_000,
      waitingInvoices: [],
    }),
    settlementLine({
      debtId: "d-stock",
      direction: "PAYABLE",
      kind: "STOCK",
      partyType: "SUPPLIER",
      partyName: null,
      invoiceStatus: "STOCK",
      originalAmount: 1_200_000,
      outstanding: 1_200_000,
      waitingInvoices: [],
      todo: [],
    }),
  ],
  ...patch,
});

export const settlementStatement = (
  patch: Partial<GarageSettlementStatement> = {},
): GarageSettlementStatement => ({
  id: "b-711",
  voucherCode: "BNK-0711",
  transDate: "2026-07-11",
  amount: 3_500_000,
  remainingAmount: 3_500_000,
  description: "CK sua xe",
  correspondentName: "NGUYEN VAN A",
  isMatch: true,
  selectable: true,
  blockedReason: null,
  ...patch,
});

export const settlementResult = (
  data: Partial<GarageSettlementResult> = {},
  patch: Partial<FlowResult<GarageSettlementResult>> = {},
): FlowResult<GarageSettlementResult> => ({
  operation: "SETTLE",
  dryRun: true,
  replayed: false,
  balances: [],
  issues: [],
  data: {
    debtId: "d-cus",
    caseId: "c1",
    voucherId: null,
    effects: [
      {
        type: "VOUCHER_CREATED",
        voucherCode: null,
        statementCode: "BNK-0711",
        amount: 3_500_000,
      },
    ],
    outstandingBefore: 3_500_000,
    outstandingAfter: 0,
    ...data,
  },
  ...patch,
});
