import type {
  GarageDebtInvoiceAllocation,
  GarageDebtInvoiceCrossStatement,
  GarageDebtInvoiceReviewReason,
  GarageDebtInvoiceStatus,
  GarageDebtInvoiceSuggestion,
} from "../garage-case-debt-invoices";

/** Đúng response `case-settlement-process-garage` của API. */
export interface GarageSettlementVoucher {
  id: string;
  code: string;
  date: string | null;
  /** Phần trả cho khoản này. */
  amount: number;
  voucherAmount: number;
  isCash: boolean;
  /** Số khoản khác phiếu này đang trả. */
  otherDebts: number;
  statement: { id: string; code: string; date: string | null } | null;
  /** Đã gắn sao kê nhưng người xem không có quyền nguồn đó. */
  statementHidden: boolean;
  needsStatement: boolean;
}

/** `NETTING`: tiền, sao kê, hóa đơn đã có nhưng sao kê chưa cấn với hóa đơn. */
export type GarageSettlementTodo = "PAY" | "STATEMENT" | "INVOICE" | "NETTING";

export interface GarageSettlementLine {
  debtId: string;
  direction: "RECEIVABLE" | "PAYABLE";
  kind: "INVOICE" | "STOCK" | "COMMISSION";
  partyType: string;
  partyName: string | null;
  originalAmount: number;
  settledAmount: number;
  outstanding: number;
  vouchers: GarageSettlementVoucher[];
  invoiceStatus: GarageDebtInvoiceStatus;
  invoicedAmount: number;
  missingInvoice: number;
  reviewReasons: GarageDebtInvoiceReviewReason[];
  invoices: GarageDebtInvoiceAllocation[];
  /** Hóa đơn đã gắn vào phiếu, khớp khoản này nhưng chưa cấn. */
  waitingInvoices: GarageDebtInvoiceSuggestion[];
  crossStatements: GarageDebtInvoiceCrossStatement[];
  todo: GarageSettlementTodo[];
}

export interface GarageSettlementPermissions {
  pay: boolean;
  statement: boolean;
  cancel: boolean;
  invoice: boolean;
  /** Cấn sao kê với hóa đơn. */
  net: boolean;
}

export interface GarageCaseSettlementState {
  caseId: string;
  lines: GarageSettlementLine[];
  needsOutInvoice: boolean;
  permissions: GarageSettlementPermissions;
}

/** Dòng sao kê, sổ quỹ chọn được cho khoản. */
export interface GarageSettlementStatement {
  id: string;
  voucherCode: string;
  transDate: string;
  amount: number;
  remainingAmount: number;
  description: string | null;
  correspondentName: string | null;
  /** Còn lại đúng bằng số cần. */
  isMatch: boolean;
  selectable: boolean;
  blockedReason: string | null;
}

export interface GarageSettlementStatements {
  items: GarageSettlementStatement[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export type GarageSettlementPayment =
  | { kind: "STATEMENT"; statementId: string; amount: number }
  | { kind: "CASH"; amount: number; transDate: string }
  | { kind: "VOUCHER"; voucherId: string; statementId: string };

export interface GarageSettleRequest {
  debtId: string;
  payment?: GarageSettlementPayment;
  invoices: { invoiceId: string; amount: number }[];
  /** Chỉ cấn sao kê với hóa đơn đã có, không thêm tiền hay hóa đơn. */
  netting?: true;
}

export interface GarageReleaseRequest {
  debtId: string;
  voucherId?: string;
  cancelVoucher?: boolean;
  allocationIds?: string[];
}

export type GarageSettlementEffect =
  | {
      type: "VOUCHER_CREATED";
      voucherCode: string | null;
      statementCode: string | null;
      amount: number;
    }
  | { type: "STATEMENT_LINKED"; voucherCode: string; statementCode: string }
  | {
      type: "INVOICE_ALLOCATED" | "INVOICE_RELEASED";
      invoiceCode: string;
      amount: number;
    }
  | {
      type: "STATEMENT_NETTED" | "STATEMENT_UNNETTED";
      statementCode: string;
      invoiceCode: string;
      amount: number;
    }
  | {
      type: "VOUCHER_CANCELLED";
      voucherCode: string;
      amount: number;
      otherDebts: number;
    }
  | {
      type: "STATEMENT_UNLINKED";
      voucherCode: string;
      statementCode: string;
      otherDebts: number;
    };

export interface GarageSettlementResult {
  debtId: string;
  caseId: string;
  voucherId: string | null;
  effects: GarageSettlementEffect[];
  outstandingBefore: number;
  outstandingAfter: number;
}
