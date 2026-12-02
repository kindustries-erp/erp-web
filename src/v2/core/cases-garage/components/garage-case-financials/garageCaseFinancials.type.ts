import type { TraceabilityNode } from "@/v2/shared/components/organisms/v2-document-traceability";
import type {
  GarageCaseLinkedInvoiceDetail,
  GarageCaseSettlementDetail,
} from "../../cases";

export enum GarageCaseSide {
  RECEIVABLE = "receivable",
  PAYABLE = "payable",
}

export enum GarageCaseDocumentKind {
  INVOICE = "invoice",
  SETTLEMENT = "settlement",
  /** Nút trên sơ đồ liên kết không có trong danh sách cấn trừ và hóa đơn của phiếu. */
  NODE = "node",
}

/** Chứng từ người dùng chọn để xem tóm tắt. */
export type GarageCaseDocumentRef =
  | {
      kind: GarageCaseDocumentKind.INVOICE;
      record: GarageCaseLinkedInvoiceDetail;
    }
  | {
      kind: GarageCaseDocumentKind.SETTLEMENT;
      record: GarageCaseSettlementDetail;
    }
  | { kind: GarageCaseDocumentKind.NODE; node: TraceabilityNode };
