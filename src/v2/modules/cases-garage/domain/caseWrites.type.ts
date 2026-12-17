/**
 * Hợp đồng ghi hóa đơn liên kết của phiếu (khớp DTO `case-linked-invoice.dto.ts` ở erp-api).
 * Thanh toán của phiếu đi qua phiếu thu chi garage V2, không ghi cấn trừ ở đây.
 */

export type CaseLinkedInvoiceType = "IN" | "OUT";

/** Một hóa đơn cần gắn; thiếu `linkType` thì là hóa đơn đầu ra (OUT). */
export interface CaseLinkInvoiceItem {
  invoiceId: string;
  linkType?: CaseLinkedInvoiceType;
  note?: string;
}

export interface CaseLinkedInvoiceRecord {
  id: string;
  caseDbId: string;
  invoiceId: string;
  linkType: CaseLinkedInvoiceType;
  note: string | null;
  grossProfitId: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CaseLinkInvoicesResult {
  created: CaseLinkedInvoiceRecord[];
  skippedInvoiceIds: string[];
  /** Cờ công nợ mới khi phiếu OJ đổi cờ; `null` là không đổi. */
  excludeFromDebt: boolean | null;
}

export interface CaseUnlinkInvoiceResult {
  removed: CaseLinkedInvoiceRecord;
  excludeFromDebt: boolean | null;
}
