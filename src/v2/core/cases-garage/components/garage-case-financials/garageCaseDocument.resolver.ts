import type { TraceabilityNode } from "@/v2/shared/components/organisms/v2-document-traceability";
import type {
  GarageCaseLinkedInvoiceDetail,
  GarageCaseSettlementDetail,
} from "../../cases";
import {
  GarageCaseDocumentKind,
  type GarageCaseDocumentRef,
} from "./garageCaseFinancials.type";

/**
 * Chứng từ cần xem khi bấm một nút trên sơ đồ liên kết. Chỉ lấy bản ghi của phiếu khi khớp đúng
 * một dòng; nhiều dòng cùng một giao dịch thì hiện số của nút, không chọn đại một dòng.
 */
export function resolveGarageDocumentFromNode(
  node: TraceabilityNode,
  settlements: GarageCaseSettlementDetail[],
  invoices: GarageCaseLinkedInvoiceDetail[],
): GarageCaseDocumentRef | null {
  if (node.isCurrent || node.restricted || node.hasPermission === false) {
    return null;
  }
  if (node.docType === "INVOICE") {
    const [record, ...rest] = invoices.filter((i) => i.invoiceId === node.id);
    if (record && rest.length === 0) {
      return { kind: GarageCaseDocumentKind.INVOICE, record };
    }
  }
  if (node.docType === "BANK_TXN") {
    const [record, ...rest] = settlements.filter(
      (s) => s.bankTransactionId === node.id || `manual-${s.id}` === node.id,
    );
    if (record && rest.length === 0) {
      return { kind: GarageCaseDocumentKind.SETTLEMENT, record };
    }
  }
  return { kind: GarageCaseDocumentKind.NODE, node };
}
