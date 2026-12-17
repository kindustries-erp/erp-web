import {
  resolveLinkTargetDocType,
  type TraceabilityGraphData,
  type TraceabilityNode,
  type TraceabilityNodeType,
  type TraceabilityStageKey,
} from "@/v2/shared/components/organisms/v2-document-traceability";
import type {
  GarageAddLinkAction,
  GarageCaseLinkedInvoice,
  GarageCaseSettlement,
  GarageUnlinkTarget,
} from "./garageCaseTraceability.type";
import type { GarageCaseLinkedInvoiceDetail } from "../cases/garageCaseFinancial.type";

/** Chọn hành động khi bấm "thêm liên kết": mặc định (không rõ loại) là thêm khoản thu/chi */
export function resolveGarageAddLink(
  stageKey?: TraceabilityStageKey,
  docType?: TraceabilityNodeType,
): GarageAddLinkAction {
  const target = resolveLinkTargetDocType(stageKey, docType);
  if (target === "INVOICE") return "ADD_INVOICE";
  if (target === "PURCHASE_ORDER") return "PO_UNSUPPORTED";
  if (target === "SALES_ORDER") return "SO_UNSUPPORTED";
  return "ADD_SETTLEMENT";
}

const invoiceIdOf = (inv: GarageCaseLinkedInvoice): string | undefined =>
  inv.invoiceId || inv.id || inv.invoice?.id;

/** Tìm đối tượng cần gỡ ứng với node bị gỡ; null nếu node không gỡ được ở phiếu này */
export function resolveGarageUnlink(
  node: TraceabilityNode,
  settlements: GarageCaseSettlement[],
  invoices: GarageCaseLinkedInvoice[],
): GarageUnlinkTarget | null {
  if (node.docType === "INVOICE") {
    const found = invoices.find((inv) => invoiceIdOf(inv) === node.id);
    const id = found?.id ?? found?.tempId;
    return id ? { kind: "INVOICE", id } : null;
  }
  if (node.docType === "BANK_TXN") {
    const found = settlements.find((s) =>
      [
        s.id,
        s.tempId,
        s.id && `manual-${s.id}`,
        s.tempId && `manual-${s.tempId}`,
        s.bank_transaction_id,
        s.bankTransactionId,
      ].includes(node.id),
    );
    const id = found?.id ?? found?.tempId;
    return id ? { kind: "SETTLEMENT", id } : null;
  }
  return null;
}

type LinkedInvoiceRow = Pick<GarageCaseLinkedInvoiceDetail, "id" | "invoiceId">;

/** Id hóa đơn đã gắn vào phiếu (bỏ dòng thiếu id hóa đơn). */
export const garageLinkedInvoiceIds = (
  invoices: LinkedInvoiceRow[],
): string[] =>
  invoices
    .map((row) => row.invoiceId)
    .filter((id): id is string => Boolean(id));

/** Id liên kết (dòng `kgara_case_linked_invoice`) ứng với node hóa đơn trên sơ đồ; null nếu không phải. */
export function findGarageInvoiceLinkId(
  node: Pick<TraceabilityNode, "id" | "docType">,
  invoices: LinkedInvoiceRow[],
): string | null {
  if (node.docType !== "INVOICE") return null;
  return invoices.find((row) => row.invoiceId === node.id)?.id ?? null;
}

/**
 * Trên phiếu dịch vụ chỉ gỡ được hóa đơn liên kết; khoản thu chi gỡ qua phiếu thu chi garage
 * nên khóa nút gỡ của mọi node khác (vẫn mở xem được).
 */
export function lockGarageNonInvoiceUnlinks(
  graph: TraceabilityGraphData,
): TraceabilityGraphData {
  return {
    ...graph,
    nodes: graph.nodes.map((node) =>
      node.docType === "INVOICE" ? node : { ...node, unlinkLocked: true },
    ),
  };
}
