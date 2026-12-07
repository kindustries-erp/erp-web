import type { TraceabilityNode } from "../types/traceability.type";
import {
  CARD_WIDTH,
  EXPANDED_CARD_WIDTH,
  EXPANDED_GARAGE_WIDTH,
} from "./traceability.layout.placement";
import {
  extractNodeBreakdownSections,
  extractNodeDetailRows,
  type TraceNodeBreakdownSection,
  type TraceNodeDetailRow,
} from "./traceability.detail-rows";

export { extractNodeDetailRows, extractNodeBreakdownSections };
export type { TraceNodeDetailRow, TraceNodeBreakdownSection };

export const NODE_COLLAPSED_HEIGHT = 186;
export const NODE_GARAGE_COLLAPSED_HEIGHT = 216;
export const NODE_INVOICE_COLLAPSED_HEIGHT = 210;
export const NODE_GARAGE_WING_MIN_HEIGHT = 286;
export const NODE_INVOICE_WING_MIN_HEIGHT = 300;

function collapsedHeightFor(node: TraceabilityNode): number {
  if (node.restricted) return NODE_COLLAPSED_HEIGHT;
  if (node.docType === "GARAGE_CASE") return NODE_GARAGE_COLLAPSED_HEIGHT;
  if (node.docType === "INVOICE") return NODE_INVOICE_COLLAPSED_HEIGHT;
  return NODE_COLLAPSED_HEIGHT;
}

/** Card mở rộng sang vùng chi tiết gắn bên phải (giữ vùng trái 300px) */
export function isWideExpandedNode(
  node: TraceabilityNode,
  isExpanded: boolean,
): boolean {
  return Boolean(isExpanded && !node.restricted);
}

/** Ước lượng kích thước thực của card (thu gọn: 300px; mở rộng: nạp thêm wing bên phải 600px/660px) */
export function estimateTraceNodeDimensions(
  node: TraceabilityNode,
  isExpanded: boolean,
): { width: number; height: number } {
  const baseHeight = collapsedHeightFor(node);
  if (!isWideExpandedNode(node, isExpanded)) {
    return { width: CARD_WIDTH, height: baseHeight };
  }
  if (node.docType === "GARAGE_CASE") {
    return {
      width: EXPANDED_GARAGE_WIDTH,
      height: Math.max(baseHeight, NODE_GARAGE_WING_MIN_HEIGHT),
    };
  }
  return {
    width: EXPANDED_CARD_WIDTH,
    height:
      node.docType === "INVOICE"
        ? Math.max(baseHeight, NODE_INVOICE_WING_MIN_HEIGHT)
        : baseHeight,
  };
}
