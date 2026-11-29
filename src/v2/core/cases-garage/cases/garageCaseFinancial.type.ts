import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import type { GarageCaseStatus } from "../kanban/garageCaseKanban.type";
import type { GarageCaseWarningCode } from "./garageCaseWarning.type";

export interface GarageCasePayerCollection {
  payer: "CUSTOMER" | "INSURER";
  due: number | null;
  collected: number;
  remaining: number | null;
  overCollected: number | null;
}

export interface GarageCaseFinancialSummary {
  caseId: string;
  caseCode: string;
  status: GarageCaseStatus;
  receivable: {
    payers: GarageCasePayerCollection[];
    /** Người trả ghi trên cấn trừ có thể sai. */
    checkPayer: boolean;
    total: number;
    paid: number;
    outstanding: number | null;
    overCollected: number;
  };
  payable: {
    cost: number | null;
    paidOut: number;
    remaining: number | null;
    overPaid: number | null;
  };
  result: {
    revenue: number | null;
    cost: number | null;
    profit: number | null;
    margin: number | null;
  };
  cashBalance: number;
  dataWarnings: GarageCaseWarningCode[];
}

export interface GarageCaseCostBreakdown {
  parts: number;
  outsource: number;
  commission: number;
  other: number;
  unreconciled: number;
}

export interface GarageCaseGrossProfit {
  caseId: string;
  caseCode: string;
  status: GarageCaseStatus;
  revenue: number | null;
  cost: number | null;
  profit: number | null;
  margin: number | null;
  /** Chiết khấu TK 521 đã trừ khỏi doanh thu. */
  discount: number | null;
  costBreakdown: GarageCaseCostBreakdown | null;
  dataWarnings: GarageCaseWarningCode[];
}

export interface GarageCaseSettlementDetail {
  id: string;
  settlementType: "RECEIPT" | "PAYMENT";
  sourceChannel: string;
  paymentMethod: string;
  payerType: string;
  category: string | null;
  amount: number;
  transDate: string | null;
  partnerName: string | null;
  note: string | null;
  receiptNumber: string | null;
  bankTransactionId: string | null;
  cashflowVoucherId: string | null;
  referenceNumber: string | null;
  transactionSourceType: string | null;
  correspondentName: string | null;
  bankName: string | null;
  accountNumber: string | null;
  cashBookName: string | null;
  createdAt: string;
}

export interface GarageCaseLinkedInvoiceDetail {
  id: string;
  invoiceId: string | null;
  linkType: string;
  note: string | null;
  createdAt: string;
  invoiceNo: string | null;
  serialNo: string | null;
  invoiceDate: string | null;
  direction: string | null;
  status: string | null;
  isInvoiceDeleted: boolean;
  sellerName: string | null;
  buyerName: string | null;
  description: string | null;
  preVatAmount: number | null;
  vatAmount: number | null;
  totalAmount: number | null;
  bankSettledAmount: number;
  hasBankNetOff: boolean;
}

export type GarageCaseSettlementListResponse =
  V2PaginatedResponse<GarageCaseSettlementDetail>;
export type GarageCaseLinkedInvoiceListResponse =
  V2PaginatedResponse<GarageCaseLinkedInvoiceDetail>;
