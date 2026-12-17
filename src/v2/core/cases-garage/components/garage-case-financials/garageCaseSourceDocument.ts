import {
  isManualSettlementNode,
  type TraceabilityNode,
} from "@/v2/shared/components/organisms/v2-document-traceability";
import {
  GarageCaseDocumentKind,
  type GarageCaseDocumentRef,
} from "./garageCaseFinancials.type";

/** Chứng từ gốc mở được bằng drawer V2 của module sở hữu (hóa đơn, giao dịch ngân hàng, tiền mặt). */
export type GarageSourceDocument =
  | { kind: "INVOICE"; id: string }
  | { kind: "BANK_TXN"; id: string }
  | { kind: "CASH_TXN"; id: string };

/** Khe mở chứng từ gốc; drawer thuộc module khác nên tầng app ghép vào. */
export interface GarageSourceDocumentViewerProps {
  document: GarageSourceDocument;
  onClose: () => void;
}

const transaction = (
  id: string | null | undefined,
  sourceType: unknown,
): GarageSourceDocument | null =>
  id ? { kind: sourceType === "CASH" ? "CASH_TXN" : "BANK_TXN", id } : null;

function fromNode(node: TraceabilityNode): GarageSourceDocument | null {
  if (node.restricted || node.hasPermission === false) return null;
  if (node.docType === "INVOICE") return { kind: "INVOICE", id: node.id };
  if (node.docType === "BANK_TXN" && !isManualSettlementNode(node))
    return transaction(node.id, node.metadata?.sourceType);
  return null;
}

/**
 * Chứng từ gốc ứng với một dòng tài chính hoặc node sơ đồ; null nếu không có bản gốc để mở
 * (cấn trừ nhập tay, hóa đơn đã xóa, chứng từ không có quyền xem).
 */
export function resolveGarageSourceDocument(
  ref: GarageCaseDocumentRef,
): GarageSourceDocument | null {
  switch (ref.kind) {
    case GarageCaseDocumentKind.INVOICE:
      return ref.record.invoiceId && !ref.record.isInvoiceDeleted
        ? { kind: "INVOICE", id: ref.record.invoiceId }
        : null;
    case GarageCaseDocumentKind.SETTLEMENT:
      return transaction(
        ref.record.bankTransactionId,
        ref.record.transactionSourceType,
      );
    case GarageCaseDocumentKind.NODE:
      return fromNode(ref.node);
    default:
      return null;
  }
}
