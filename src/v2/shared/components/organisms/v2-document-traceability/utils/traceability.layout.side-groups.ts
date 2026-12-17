import { TRACEABILITY_STAGES } from "../constants/traceability.constants";
import {
  TraceabilityLayoutDirection,
  type TraceabilityNode,
} from "../types/traceability.type";
import type {
  NodeHandleRole,
  TraceabilityCanvasActions,
  TraceDocFlowNode,
} from "../types/traceability.flow.type";
import type {
  BranchAnchorSummary,
  CollapsedAnchorSummary,
  TraceabilityBranchGroup,
} from "./traceability.groups";
import { getStageForDocType } from "./traceability.helper";
import { CARD_WIDTH } from "./traceability.layout.placement";
import {
  GROUP_PAD_BOTTOM,
  GROUP_PAD_TOP,
  GROUP_PAD_X,
  MIN_NESTED_GROUP_WIDTH,
} from "./traceability.layout.groups";

export const SIDE_GROUP_GAP = 56;
export const SIDE_GROUP_SIBLING_GAP = 32;
const INNER_CARD_GAP = 28;
const INNER_STAGE_GAP_Y = 72;
const INNER_STAGE_GAP_X = 96;

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DetachedGroupsResult {
  /** Danh sách group với `memberIds` đã tách riêng: group cha không chứa node của group con, group con chỉ chứa `childIds` của nó */
  groups: TraceabilityBranchGroup[];
  /** Tập id các node thuộc group con (`nestLevel >= 1`) sẽ được đặt bên cạnh group cha */
  sideChildNodeIds: Set<string>;
}

/**
 * Tách `memberIds` của các group con đang mở (`nestLevel >= 1`) ra khỏi group cha
 * để các khung group không lồng vào nhau mà đứng cạnh nhau.
 */
export function detachExpandedChildGroupMembers(
  visibleGroups: TraceabilityBranchGroup[],
): DetachedGroupsResult {
  const childGroups = visibleGroups.filter((g) => g.nestLevel >= 1);
  if (childGroups.length === 0) {
    return { groups: visibleGroups, sideChildNodeIds: new Set() };
  }

  const sideChildNodeIds = new Set<string>();
  const childIdsByGroup = new Map<string, Set<string>>();
  for (const group of childGroups) {
    const set = new Set(group.childIds);
    childIdsByGroup.set(group.id, set);
    for (const id of group.childIds) {
      sideChildNodeIds.add(id);
    }
  }

  const groups = visibleGroups.map((group) => {
    // Các node đã bị group sâu hơn chiếm giữ sẽ không nằm trong khung của group nông hơn
    const deeperClaimed = new Set<string>();
    for (const other of childGroups) {
      if (other.id === group.id || other.nestLevel <= group.nestLevel) continue;
      for (const id of other.childIds) {
        deeperClaimed.add(id);
      }
    }

    if (group.nestLevel === 0) {
      return {
        ...group,
        memberIds: group.memberIds.filter((id) => !sideChildNodeIds.has(id)),
      };
    }

    // Group con chỉ bọc các node con riêng của nó; node neo (anchorId) giữ ở group cha
    return {
      ...group,
      memberIds: group.childIds.filter((id) => !deeperClaimed.has(id)),
    };
  });

  return { groups, sideChildNodeIds };
}

function computeGroupBoxFromNodes(
  memberIds: string[],
  nodeMap: Map<string, TraceDocFlowNode>,
  nodeDims: Map<string, { width: number; height: number }>,
  isChildGroup: boolean,
): Box | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const id of memberIds) {
    const doc = nodeMap.get(id);
    if (!doc) continue;
    const dims = nodeDims.get(id) ?? { width: CARD_WIDTH, height: 178 };
    minX = Math.min(minX, doc.position.x);
    minY = Math.min(minY, doc.position.y);
    maxX = Math.max(maxX, doc.position.x + dims.width);
    maxY = Math.max(maxY, doc.position.y + dims.height);
  }

  if (!Number.isFinite(minX)) return null;
  let x = minX - GROUP_PAD_X;
  const y = minY - GROUP_PAD_TOP;
  let width = maxX - minX + GROUP_PAD_X * 2;
  const height = maxY - minY + GROUP_PAD_TOP + GROUP_PAD_BOTTOM;
  if (isChildGroup && width < MIN_NESTED_GROUP_WIDTH) {
    const extra = (MIN_NESTED_GROUP_WIDTH - width) / 2;
    x -= extra;
    width = MIN_NESTED_GROUP_WIDTH;
  }
  return { x, y, width, height };
}

function groupChildNodesByStage(
  nodes: TraceabilityNode[],
): TraceabilityNode[][] {
  const stageOrder = new Map(
    TRACEABILITY_STAGES.map((stage, index) => [stage.key, index]),
  );
  const byStage = new Map<number, TraceabilityNode[]>();
  for (const node of nodes) {
    const stageConfig = getStageForDocType(node.docType);
    const order = stageOrder.get(stageConfig.key) ?? TRACEABILITY_STAGES.length;
    const list = byStage.get(order) ?? [];
    list.push(node);
    byStage.set(order, list);
  }
  return Array.from(byStage.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([, list]) => list);
}

function layoutChildGroupInternals(
  stageRows: TraceabilityNode[][],
  nodeDims: Map<string, { width: number; height: number }>,
  direction: TraceabilityLayoutDirection,
): {
  offsets: Map<string, { x: number; y: number }>;
  contentWidth: number;
  contentHeight: number;
} {
  const offsets = new Map<string, { x: number; y: number }>();
  const dimOf = (id: string) =>
    nodeDims.get(id) ?? { width: CARD_WIDTH, height: 178 };

  if (direction === TraceabilityLayoutDirection.VERTICAL) {
    const rowWidths = stageRows.map((row) =>
      row.reduce(
        (sum, n, idx) =>
          sum + dimOf(n.id).width + (idx > 0 ? INNER_CARD_GAP : 0),
        0,
      ),
    );
    const maxContentWidth = Math.max(
      MIN_NESTED_GROUP_WIDTH - GROUP_PAD_X * 2,
      ...rowWidths,
    );
    let cursorY = 0;
    stageRows.forEach((row, rowIdx) => {
      const rowWidth = rowWidths[rowIdx];
      let cursorX = (maxContentWidth - rowWidth) / 2;
      let maxRowHeight = 0;
      row.forEach((node) => {
        const dims = dimOf(node.id);
        offsets.set(node.id, { x: cursorX, y: cursorY });
        cursorX += dims.width + INNER_CARD_GAP;
        maxRowHeight = Math.max(maxRowHeight, dims.height);
      });
      cursorY +=
        maxRowHeight + (rowIdx < stageRows.length - 1 ? INNER_STAGE_GAP_Y : 0);
    });
    return { offsets, contentWidth: maxContentWidth, contentHeight: cursorY };
  }

  // HORIZONTAL: các stage xếp từ trái sang phải, node cùng stage xếp dọc
  const colHeights = stageRows.map((col) =>
    col.reduce(
      (sum, n, idx) =>
        sum + dimOf(n.id).height + (idx > 0 ? INNER_CARD_GAP : 0),
      0,
    ),
  );
  const maxContentHeight = Math.max(0, ...colHeights);
  let cursorX = 0;
  stageRows.forEach((col, colIdx) => {
    const colHeight = colHeights[colIdx];
    let cursorY = (maxContentHeight - colHeight) / 2;
    let maxColWidth = 0;
    col.forEach((node) => {
      const dims = dimOf(node.id);
      offsets.set(node.id, { x: cursorX, y: cursorY });
      cursorY += dims.height + INNER_CARD_GAP;
      maxColWidth = Math.max(maxColWidth, dims.width);
    });
    cursorX +=
      maxColWidth + (colIdx < stageRows.length - 1 ? INNER_STAGE_GAP_X : 0);
  });
  const contentWidth = Math.max(
    MIN_NESTED_GROUP_WIDTH - GROUP_PAD_X * 2,
    cursorX,
  );
  const centerShiftX = (contentWidth - cursorX) / 2;
  if (centerShiftX > 0) {
    for (const [id, pos] of offsets.entries()) {
      offsets.set(id, { x: pos.x + centerShiftX, y: pos.y });
    }
  }
  return {
    offsets,
    contentWidth,
    contentHeight: maxContentHeight,
  };
}

export interface LayoutSideBySideInput {
  primaryDocNodes: TraceDocFlowNode[];
  allVisibleNodes: TraceabilityNode[];
  detachedGroups: TraceabilityBranchGroup[];
  nodeDims: Map<string, { width: number; height: number }>;
  direction: TraceabilityLayoutDirection;
  allowEdit: boolean;
  expandedNodeIds?: Set<string>;
  handleRoles: Map<string, NodeHandleRole>;
  collapsedByAnchor: Map<string, CollapsedAnchorSummary>;
  branchByAnchor: Map<string, BranchAnchorSummary>;
  onToggleExpand?: (nodeId: string) => void;
  onToggleGroup?: (groupId: string) => void;
  actions: TraceabilityCanvasActions;
  minimalist?: boolean;
}

/**
 * Đặt các node thuộc group con đang mở (`nestLevel >= 1`) vào khung riêng nằm bên cạnh group cha
 * (bên phải ở bố cục ngang, bên dưới ở bố cục dọc) và tránh chồng lấn giữa các group con.
 */
export function layoutSideBySideChildGroups({
  primaryDocNodes,
  allVisibleNodes,
  detachedGroups,
  nodeDims,
  direction,
  allowEdit,
  expandedNodeIds,
  handleRoles,
  collapsedByAnchor,
  branchByAnchor,
  onToggleExpand,
  onToggleGroup,
  actions,
  minimalist = false,
}: LayoutSideBySideInput): TraceDocFlowNode[] {
  const childGroups = detachedGroups
    .filter((g) => g.nestLevel >= 1 && g.memberIds.length > 0)
    .sort((a, b) => a.nestLevel - b.nestLevel);

  if (childGroups.length === 0) return primaryDocNodes;

  const nodeById = new Map(allVisibleNodes.map((n) => [n.id, n]));
  const docNodeMap = new Map<string, TraceDocFlowNode>(
    primaryDocNodes.map((n) => [n.id, n]),
  );
  const groupBoxes = new Map<string, Box>();

  for (const group of detachedGroups) {
    if (group.nestLevel !== 0) continue;
    const box = computeGroupBoxFromNodes(
      group.memberIds,
      docNodeMap,
      nodeDims,
      false,
    );
    if (box) groupBoxes.set(group.id, box);
  }

  // Fallback bounding box tổng nếu không có group cấp 0 (ví dụ chuỗi đơn 1-1)
  const fallbackBox = computeGroupBoxFromNodes(
    primaryDocNodes.map((n) => n.id),
    docNodeMap,
    nodeDims,
    false,
  ) ?? { x: 0, y: 0, width: CARD_WIDTH + GROUP_PAD_X * 2, height: 240 };

  const nextCursorByParent = new Map<string, number>();

  // Sắp xếp các group cùng cấp theo vị trí anchorId để đặt cạnh nhau tự nhiên theo thứ tự trực quan
  const orderedChildGroups = [...childGroups].sort((a, b) => {
    if (a.nestLevel !== b.nestLevel) return a.nestLevel - b.nestLevel;
    const posA = docNodeMap.get(a.anchorId)?.position;
    const posB = docNodeMap.get(b.anchorId)?.position;
    if (!posA || !posB) return 0;
    return direction === TraceabilityLayoutDirection.VERTICAL
      ? posA.x - posB.x
      : posA.y - posB.y;
  });

  for (const group of orderedChildGroups) {
    const members = group.memberIds
      .map((id) => nodeById.get(id))
      .filter((n): n is TraceabilityNode => Boolean(n));
    if (members.length === 0) continue;

    const parentKey = group.parentGroupId ?? "__root__";
    const parentBox =
      (group.parentGroupId ? groupBoxes.get(group.parentGroupId) : undefined) ??
      fallbackBox;

    const stageRows = groupChildNodesByStage(members);
    const { offsets, contentWidth, contentHeight } = layoutChildGroupInternals(
      stageRows,
      nodeDims,
      direction,
    );

    const boxWidth = Math.max(
      MIN_NESTED_GROUP_WIDTH,
      contentWidth + GROUP_PAD_X * 2,
    );
    const boxHeight = contentHeight + GROUP_PAD_TOP + GROUP_PAD_BOTTOM;
    const anchorPos = docNodeMap.get(group.anchorId)?.position;

    let boxX: number;
    let boxY: number;
    if (direction === TraceabilityLayoutDirection.HORIZONTAL) {
      boxX = parentBox.x + parentBox.width + SIDE_GROUP_GAP;
      const desiredY = anchorPos ? anchorPos.y - GROUP_PAD_TOP : parentBox.y;
      const minY = nextCursorByParent.get(parentKey) ?? parentBox.y;
      boxY = Math.max(desiredY, minY);
      nextCursorByParent.set(
        parentKey,
        boxY + boxHeight + SIDE_GROUP_SIBLING_GAP,
      );
    } else {
      boxY = parentBox.y + parentBox.height + SIDE_GROUP_GAP;
      const desiredX = anchorPos ? anchorPos.x - GROUP_PAD_X : parentBox.x;
      const minX = nextCursorByParent.get(parentKey) ?? parentBox.x;
      boxX = Math.max(desiredX, minX);
      nextCursorByParent.set(
        parentKey,
        boxX + boxWidth + SIDE_GROUP_SIBLING_GAP,
      );
    }

    const contentStartX = boxX + (boxWidth - contentWidth) / 2;
    const contentStartY = boxY + GROUP_PAD_TOP;
    groupBoxes.set(group.id, {
      x: boxX,
      y: boxY,
      width: boxWidth,
      height: boxHeight,
    });

    for (const member of members) {
      const rel = offsets.get(member.id) ?? { x: 0, y: 0 };
      const collapsedInfo = collapsedByAnchor.get(member.id);
      const branchInfo = branchByAnchor.get(member.id);
      docNodeMap.set(member.id, {
        id: member.id,
        type: "traceabilityNode",
        position: {
          x: contentStartX + rel.x,
          y: contentStartY + rel.y,
        },
        selected: false,
        draggable: false,
        zIndex: 10,
        data: {
          node: member,
          allowEdit,
          actions,
          isExpanded: Boolean(expandedNodeIds?.has(member.id)),
          handleRole: handleRoles.get(member.id) ?? "middle",
          direction,
          collapsedChildrenCount: collapsedInfo?.count,
          collapsedGroupId: collapsedInfo?.groupId,
          branchGroupId: branchInfo?.groupId,
          branchLinksCount: branchInfo?.count,
          isBranchCollapsed: branchInfo?.collapsed,
          minimalist,
          onToggleExpand,
          onExpandGroup: onToggleGroup,
        },
      });
    }
  }

  return Array.from(docNodeMap.values());
}
