import { TraceabilityLayoutDirection } from "../types/traceability.type";
import type {
  TraceBranchGroupFlowNode,
  TraceDocFlowNode,
} from "../types/traceability.flow.type";
import type { TraceabilityBranchGroup } from "./traceability.groups";
import { CARD_WIDTH } from "./traceability.layout.placement";
import type { StageNodeGroup } from "./traceability.layout.barycenter";

export const GROUP_PAD_X = 36;
export const GROUP_PAD_TOP = 56;
export const GROUP_PAD_BOTTOM = 36;
export const MIN_NESTED_GROUP_WIDTH = 440;
const SIBLING_CLEARANCE = 24;
const NEST_SIDE_CLEARANCE = 16;
const NEST_TOP_CLEARANCE = 14;
const NEST_BOTTOM_CLEARANCE = 14;
const NOOP = () => undefined;

/**
 * Dựng các node khung nhóm (`branchGroupNode`) từ danh sách nhóm đang mở.
 * Duyệt từ nhóm sâu nhất ra ngoài để khung cha bọc trọn khung con với khoảng đệm rõ ràng,
 * đồng thời gán `zIndex` tăng dần theo `nestLevel` (luôn nhỏ hơn `zIndex: 10` của thẻ chứng từ).
 */
export function buildBranchGroupFlowNodes(
  visibleGroups: TraceabilityBranchGroup[],
  docNodes: TraceDocFlowNode[],
  nodeDims: Map<string, { width: number; height: number }>,
  onToggleGroup?: (groupId: string) => void,
): TraceBranchGroupFlowNode[] {
  const docMap = new Map(docNodes.map((n) => [n.id, n]));
  const builtBoxes = new Map<
    string,
    { x: number; y: number; width: number; height: number }
  >();
  const groupNodes: TraceBranchGroupFlowNode[] = [];

  for (const group of visibleGroups) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    for (const memberId of group.memberIds) {
      const doc = docMap.get(memberId);
      if (doc) {
        const dims = nodeDims.get(memberId) ?? {
          width: CARD_WIDTH,
          height: 178,
        };
        minX = Math.min(minX, doc.position.x);
        minY = Math.min(minY, doc.position.y);
        maxX = Math.max(maxX, doc.position.x + dims.width);
        maxY = Math.max(maxY, doc.position.y + dims.height);
      }
      if (memberId !== group.anchorId) {
        const childBox = builtBoxes.get(memberId);
        if (childBox) {
          minX = Math.min(minX, childBox.x - NEST_SIDE_CLEARANCE);
          minY = Math.min(minY, childBox.y - NEST_TOP_CLEARANCE);
          maxX = Math.max(
            maxX,
            childBox.x + childBox.width + NEST_SIDE_CLEARANCE,
          );
          maxY = Math.max(
            maxY,
            childBox.y + childBox.height + NEST_BOTTOM_CLEARANCE,
          );
        }
      }
    }

    if (!Number.isFinite(minX)) continue;
    let x = minX - GROUP_PAD_X;
    const y = minY - GROUP_PAD_TOP;
    let width = maxX - minX + GROUP_PAD_X * 2;
    const height = maxY - minY + GROUP_PAD_TOP + GROUP_PAD_BOTTOM;
    if (group.nestLevel >= 1 && width < MIN_NESTED_GROUP_WIDTH) {
      const extra = (MIN_NESTED_GROUP_WIDTH - width) / 2;
      x -= extra;
      width = MIN_NESTED_GROUP_WIDTH;
    }
    builtBoxes.set(group.anchorId, { x, y, width, height });

    groupNodes.push({
      id: group.id,
      type: "branchGroupNode",
      position: { x, y },
      style: { width, height },
      selected: false,
      draggable: false,
      selectable: false,
      zIndex: Math.min(5, 1 + group.nestLevel),
      data: {
        groupId: group.id,
        anchorId: group.anchorId,
        anchorDocNo: group.anchorDocNo,
        anchorTitle: group.anchorTitle,
        anchorDocType: group.anchorDocType,
        nestLevel: group.nestLevel,
        childCount: group.childIds.length,
        collapsed: false,
        onToggleCollapse: onToggleGroup ?? NOOP,
      },
    });
  }

  return groupNodes;
}

/** Ánh xạ mỗi node tới nhóm con sâu nhất (nestLevel >= 1) chứa nó */
export function buildNestedGroupOwnerMap(
  visibleGroups: TraceabilityBranchGroup[],
): Map<string, string> {
  const ownerMap = new Map<string, string>();
  // `visibleGroups` đã sắp từ sâu nhất (nestLevel cao) tới nông nhất
  for (const group of visibleGroups) {
    if (group.nestLevel < 1) continue;
    for (const memberId of group.memberIds) {
      if (!ownerMap.has(memberId)) {
        ownerMap.set(memberId, group.id);
      }
    }
  }
  return ownerMap;
}

/** Gom các node cùng nhóm con đang mở đứng liền kề nhau trong mỗi stage để tránh cắt khung */
export function clusterStagesByNestedGroups(
  stages: StageNodeGroup[],
  visibleGroups: TraceabilityBranchGroup[],
): StageNodeGroup[] {
  const ownerMap = buildNestedGroupOwnerMap(visibleGroups);
  if (ownerMap.size === 0) return stages;

  return stages.map((stage) => {
    if (stage.nodes.length <= 2) return stage;
    const buckets = new Map<string, typeof stage.nodes>();
    const order: string[] = [];
    for (const node of stage.nodes) {
      const key = ownerMap.get(node.id) ?? `__free__${node.id}`;
      if (!buckets.has(key)) {
        buckets.set(key, []);
        order.push(key);
      }
      buckets.get(key)!.push(node);
    }
    return {
      ...stage,
      nodes: order.flatMap((key) => buckets.get(key)!),
    };
  });
}

/**
 * Đẩy các node ngoài subgroup ra khỏi vùng bounding box của các subgroup đang mở (`nestLevel >= 1`),
 * bảo đảm khung nhóm con không bao giờ đè lên node anh em ở cùng cột hoặc cột trung gian.
 */
export function resolveNestedGroupOverlaps(
  docNodes: TraceDocFlowNode[],
  visibleGroups: TraceabilityBranchGroup[],
  nodeDims: Map<string, { width: number; height: number }>,
  direction: TraceabilityLayoutDirection,
): TraceDocFlowNode[] {
  const nested = visibleGroups.filter((g) => g.nestLevel >= 1);
  if (nested.length === 0 || docNodes.length <= 1) return docNodes;

  const nodes = docNodes.map((n) => ({ ...n, position: { ...n.position } }));
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const dimOf = (id: string) =>
    nodeDims.get(id) ?? { width: CARD_WIDTH, height: 178 };

  for (const group of nested) {
    const members = new Set(group.memberIds);
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const id of group.memberIds) {
      const n = nodeMap.get(id);
      if (!n) continue;
      const d = dimOf(id);
      minX = Math.min(minX, n.position.x);
      minY = Math.min(minY, n.position.y);
      maxX = Math.max(maxX, n.position.x + d.width);
      maxY = Math.max(maxY, n.position.y + d.height);
    }
    if (!Number.isFinite(minX)) continue;

    if (direction === TraceabilityLayoutDirection.HORIZONTAL) {
      const gX1 = minX - GROUP_PAD_X;
      const gX2 = maxX + GROUP_PAD_X;
      let gY1 = minY - GROUP_PAD_TOP;
      let gY2 = maxY + GROUP_PAD_BOTTOM;

      // Nếu có node ngoài nằm phía trên đè vào phần trên subgroup, đẩy subgroup xuống
      for (const n of nodes) {
        if (members.has(n.id)) continue;
        const d = dimOf(n.id);
        const overlapsX = n.position.x + d.width > gX1 && n.position.x < gX2;
        if (!overlapsX) continue;
        const nCenterY = n.position.y + d.height / 2;
        const gCenterY = (gY1 + gY2) / 2;
        const nBottom = n.position.y + d.height + SIBLING_CLEARANCE;
        if (nCenterY < gCenterY && nBottom > gY1) {
          const shift = nBottom - gY1;
          for (const m of nodes) {
            if (members.has(m.id)) m.position.y += shift;
          }
          gY1 += shift;
          gY2 += shift;
        }
      }

      // Đẩy mọi node ngoài nằm phía dưới đè vào subgroup xuống dưới hẳn đáy subgroup
      for (const n of nodes) {
        if (members.has(n.id)) continue;
        const d = dimOf(n.id);
        const overlapsX = n.position.x + d.width > gX1 && n.position.x < gX2;
        if (!overlapsX) continue;
        const requiredTop = gY2 + SIBLING_CLEARANCE;
        if (n.position.y < requiredTop && n.position.y + d.height > gY1) {
          const shift = requiredTop - n.position.y;
          const colX = n.position.x;
          for (const other of nodes) {
            if (
              !members.has(other.id) &&
              Math.abs(other.position.x - colX) < 10 &&
              other.position.y >= n.position.y
            ) {
              other.position.y += shift;
            }
          }
        }
      }
    } else {
      const gY1 = minY - GROUP_PAD_TOP;
      const gY2 = maxY + GROUP_PAD_BOTTOM;
      const padX = Math.max(
        GROUP_PAD_X,
        (MIN_NESTED_GROUP_WIDTH - (maxX - minX)) / 2,
      );
      let gX1 = minX - padX;
      let gX2 = maxX + padX;

      for (const n of nodes) {
        if (members.has(n.id)) continue;
        const d = dimOf(n.id);
        const overlapsY = n.position.y + d.height > gY1 && n.position.y < gY2;
        if (!overlapsY) continue;
        const nCenterX = n.position.x + d.width / 2;
        const gCenterX = (gX1 + gX2) / 2;
        const nRight = n.position.x + d.width + SIBLING_CLEARANCE;
        if (nCenterX < gCenterX && nRight > gX1) {
          const shift = nRight - gX1;
          for (const m of nodes) {
            if (members.has(m.id)) m.position.x += shift;
          }
          gX1 += shift;
          gX2 += shift;
        }
      }

      for (const n of nodes) {
        if (members.has(n.id)) continue;
        const d = dimOf(n.id);
        const overlapsY = n.position.y + d.height > gY1 && n.position.y < gY2;
        if (!overlapsY) continue;
        const requiredLeft = gX2 + SIBLING_CLEARANCE;
        if (n.position.x < requiredLeft && n.position.x + d.width > gX1) {
          const shift = requiredLeft - n.position.x;
          const rowY = n.position.y;
          for (const other of nodes) {
            if (
              !members.has(other.id) &&
              Math.abs(other.position.y - rowY) < 10 &&
              other.position.x >= n.position.x
            ) {
              other.position.x += shift;
            }
          }
        }
      }
    }
  }

  return nodes;
}
