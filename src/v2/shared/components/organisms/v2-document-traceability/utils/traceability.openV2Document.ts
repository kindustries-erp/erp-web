import {
  useV2GlobalDocumentDrawerStore,
  type OpenGlobalDocumentInput,
} from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import type {
  TraceabilityNode,
  TraceabilityNodeType,
} from "../types/traceability.type";
import { openErpDocument } from "./traceability.openDocument";

/** Loại chứng từ đã có drawer V2 ở cấp app. */
const V2_DOC_TYPE: Partial<
  Record<TraceabilityNodeType, OpenGlobalDocumentInput["docType"]>
> = {
  INVOICE: "invoice",
  BANK_TXN: "cashflow_management",
  GARAGE_CASE: "garage_case",
};

/**
 * Mở chứng từ từ sơ đồ V2 bằng drawer V2 (store tự kiểm quyền xem); loại chưa có drawer V2 thì qua sự
 * kiện toàn cục. Trả false khi không mở được, gồm khoản thu chi ngoài hệ thống vì không có chứng từ gốc.
 */
export function openV2TraceDocument(node: TraceabilityNode): boolean {
  if (node.metadata?.isOffSystem) return false;
  const docType = V2_DOC_TYPE[node.docType];
  return docType
    ? useV2GlobalDocumentDrawerStore
        .getState()
        .openGlobalDocument({ docType, recordId: node.id })
    : openErpDocument(node.docType, node.id);
}
