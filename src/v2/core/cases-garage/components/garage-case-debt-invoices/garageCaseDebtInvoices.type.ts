/** Hóa đơn cấn vào khoản công nợ của phiếu, đúng response của API `debt-invoices-garage`. */
export type GarageDebtInvoiceStatus =
  | "FULL"
  | "PARTIAL"
  | "NONE"
  | "NOT_ISSUED"
  | "REVIEW"
  | "STOCK"
  | "COMMISSION";

export type GarageDebtInvoiceReviewReason =
  | "INVOICE_INACTIVE"
  | "OVER_ALLOCATED"
  | "DEBT_INACTIVE";

export interface GarageDebtInvoiceAllocation {
  id: string;
  invoiceId: string;
  code: string;
  issueDate: string | null;
  partnerName: string | null;
  totalAmount: number;
  amount: number;
  blockedReason: string | null;
}

/** Sao kê trả cho khoản này nhưng đang cấn vào hóa đơn của khoản khác. */
export interface GarageDebtInvoiceCrossStatement {
  statementCode: string;
  invoiceId: string;
  invoiceCode: string;
  otherDebtId: string;
}

export interface GarageDebtInvoiceSuggestion {
  debtId: string;
  invoiceId: string;
  code: string;
  issueDate: string | null;
  partnerName: string | null;
  amount: number;
}

export interface GarageDebtInvoiceCandidate {
  invoiceId: string;
  code: string;
  issueDate: string | null;
  partnerName: string | null;
  taxCode: string | null;
  totalAmount: number;
  remaining: number;
  linkedToCase: boolean;
}

export interface GarageDebtInvoiceCandidates {
  items: GarageDebtInvoiceCandidate[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
