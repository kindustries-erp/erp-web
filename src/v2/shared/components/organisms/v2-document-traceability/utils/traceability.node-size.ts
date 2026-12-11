import {
  TraceabilityLayoutDirection,
  type TraceabilityNode,
} from "../types/traceability.type";
import {
  CARD_WIDTH,
  EXPANDED_CARD_WIDTH,
  EXPANDED_GARAGE_WIDTH,
  MINIMAL_CARD_HEIGHT,
  MINIMAL_CARD_WIDTH,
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

const IDENTITY_T = (key: string) => key;

function estimateBottomExpandedHeight(node: TraceabilityNode): number {
  const sections = extractNodeBreakdownSections(node, IDENTITY_T);
  if (sections.length === 0) return 0;
  let height = 28 + 20 + Math.max(0, sections.length - 1) * 8 + 12;
  for (const section of sections) {
    const titleH = sections.length > 1 ? 20 : 0;
    const dividerCount = section.rows.filter((r) => r.dividerBefore).length;
    height += 18 + titleH + section.rows.length * 20 + dividerCount * 8;
  }
  return height;
}

/** Card mở rộng sang vùng chi tiết gắn bên phải (chỉ ở bố cục ngang; bố cục dọc mở rộng dọc xuống dưới) */
export function isWideExpandedNode(
  node: TraceabilityNode,
  isExpanded: boolean,
  direction: TraceabilityLayoutDirection = TraceabilityLayoutDirection.HORIZONTAL,
): boolean {
  return Boolean(
    isExpanded &&
    !node.restricted &&
    direction === TraceabilityLayoutDirection.HORIZONTAL,
  );
}

/** Ước lượng kích thước thực của card: bố cục dọc mở rộng dọc xuống dưới (300px), bố cục ngang mở rộng sang phải (640px/660px) */
export function estimateTraceNodeDimensions(
  node: TraceabilityNode,
  isExpanded: boolean,
  direction: TraceabilityLayoutDirection = TraceabilityLayoutDirection.HORIZONTAL,
  minimalist = false,
): { width: number; height: number } {
  if (minimalist) {
    return { width: MINIMAL_CARD_WIDTH, height: MINIMAL_CARD_HEIGHT };
  }
  const baseHeight = collapsedHeightFor(node);
  if (!isExpanded || node.restricted) {
    return { width: CARD_WIDTH, height: baseHeight };
  }
  if (direction === TraceabilityLayoutDirection.VERTICAL) {
    return {
      width: CARD_WIDTH,
      height: baseHeight + estimateBottomExpandedHeight(node),
    };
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
