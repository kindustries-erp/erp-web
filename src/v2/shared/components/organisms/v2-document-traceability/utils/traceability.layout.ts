import { MarkerType, Position } from "@xyflow/react";
import { TRACEABILITY_STAGES } from "../constants/traceability.constants";
import {
  TraceabilityLayoutDirection,
  type TraceabilityGraphData,
  type TraceabilityNode,
  type TraceabilityStageKey,
} from "../types/traceability.type";
import type {
  HandleSide,
  NodeRect,
  TraceabilityCanvasActions,
  TraceDocFlowNode,
  TraceFlowEdge,
  TraceFlowNode,
} from "../types/traceability.flow.type";
import { getStageForDocType } from "./traceability.helper";
import { collectConnectedSelection } from "./traceability.layout.selection";
import { buildTraceEdge, pickEdgeHandles } from "./traceability.layout.edges";
import { computeEdgeGeometry } from "./traceability.edge-path";
import {
  CARD_WIDTH,
  HORIZONTAL,
  MINIMAL_HORIZONTAL_GAP,
  MINIMAL_VERTICAL_GAP,
  placeStage,
  VERTICAL,
} from "./traceability.layout.placement";
import {
  barycenterSortStages,
  type StageNodeGroup,
} from "./traceability.layout.barycenter";
import { computeAlignedStagePositions } from "./traceability.layout.alignment";
import {
  buildBranchGroups,
  filterGraphByCollapsedGroups,
  resolveNodeHandleRoles,
} from "./traceability.groups";
import {
  buildBranchGroupFlowNodes,
  clusterStagesByNestedGroups,
} from "./traceability.layout.groups";
import {
  detachExpandedChildGroupMembers,
  layoutSideBySideChildGroups,
} from "./traceability.layout.side-groups";
import { estimateTraceNodeDimensions } from "./traceability.node-size";

export interface TraceabilityLayoutInput {
  graph: TraceabilityGraphData;
  direction: TraceabilityLayoutDirection;
  allowEdit: boolean;
  selectedNodeId?: string | null;
  expandedNodeIds?: Set<string>;
  collapsedGroupIds?: Set<string>;
  onToggleExpand?: (nodeId: string) => void;
  onToggleGroup?: (groupId: string) => void;
  actions: TraceabilityCanvasActions;
  minimalist?: boolean;
}

export interface TraceabilityLayout {
  nodes: TraceFlowNode[];
  edges: TraceFlowEdge[];
}

/**
 * Tính toán hình học cơ sở (Base Geometry): tọa độ node chứng từ, khung group nhánh và đường nối né vật cản.
 */
export function computeBaseTraceabilityLayout({
  graph,
  direction,
  allowEdit,
  expandedNodeIds,
  collapsedGroupIds,
  onToggleExpand,
  onToggleGroup,
  actions,
  minimalist = false,
}: Omit<TraceabilityLayoutInput, "selectedNodeId">): TraceabilityLayout {
  const allGroups = buildBranchGroups(graph);
  const {
    graph: visibleGraph,
    visibleGroups,
    collapsedByAnchor,
    branchByAnchor,
  } = filterGraphByCollapsedGroups(
    graph,
    allGroups,
    collapsedGroupIds ?? new Set(),
  );

  const { groups: detachedGroups, sideChildNodeIds } =
    detachExpandedChildGroupMembers(visibleGroups);
  const primaryNodes = visibleGraph.nodes.filter(
    (n) => !sideChildNodeIds.has(n.id),
  );
  const primaryNodeSet = new Set(primaryNodes.map((n) => n.id));
  const primaryEdges = visibleGraph.edges.filter(
    (e) => primaryNodeSet.has(e.source) && primaryNodeSet.has(e.target),
  );

  const docsByStage = groupByStage(primaryNodes);
  const activeStages = TRACEABILITY_STAGES.filter(
    (s) => (docsByStage.get(s.key)?.length ?? 0) > 0,
  );
  const maxDocs = Math.max(
    1,
    ...activeStages.map((s) => docsByStage.get(s.key)?.length ?? 0),
  );

  const nodeDims = new Map<string, { width: number; height: number }>();
  const nodeHeights = new Map<string, number>();
  const nodeWidths = new Map<string, number>();
  visibleGraph.nodes.forEach((doc) => {
    const dims = estimateTraceNodeDimensions(
      doc,
      Boolean(expandedNodeIds?.has(doc.id)),
      direction,
      minimalist,
    );
    nodeDims.set(doc.id, dims);
    nodeHeights.set(doc.id, dims.height);
    nodeWidths.set(doc.id, dims.width);
  });

  const stageGroups: StageNodeGroup[] = activeStages.map((stage) => ({
    stageKey: stage.key,
    nodes: docsByStage.get(stage.key) ?? [],
  }));

  const sortedStages = clusterStagesByNestedGroups(
    barycenterSortStages(stageGroups, primaryEdges),
    detachedGroups,
  );
  const { nodePositions, stageDimensions } = computeAlignedStagePositions(
    sortedStages,
    primaryEdges,
    direction,
    nodeHeights,
    nodeWidths,
    detachedGroups,
    minimalist,
  );

  const handleRoles = resolveNodeHandleRoles(
    visibleGraph.nodes,
    visibleGraph.edges,
  );

  const docNodes: TraceDocFlowNode[] = [];
  let horizontalX = 0;
  let verticalY = VERTICAL.stageStartY;
  activeStages.forEach((stage, stageIndex) => {
    const sortedGroup = sortedStages.find((s) => s.stageKey === stage.key);
    const docs = sortedGroup?.nodes ?? [];
    const dims = stageDimensions.get(stage.key);
    const frame = placeStage(direction, stageIndex, docs.length, maxDocs, dims);
    const stageX =
      direction === TraceabilityLayoutDirection.HORIZONTAL
        ? horizontalX
        : frame.x;
    const stageY =
      direction === TraceabilityLayoutDirection.VERTICAL ? verticalY : frame.y;
    if (direction === TraceabilityLayoutDirection.HORIZONTAL) {
      horizontalX +=
        frame.width +
        (minimalist ? MINIMAL_HORIZONTAL_GAP : HORIZONTAL.columnGap);
    } else {
      verticalY +=
        frame.height + (minimalist ? MINIMAL_VERTICAL_GAP : VERTICAL.rowGap);
    }

    docs.forEach((doc) => {
      const pos = nodePositions.get(doc.id) ?? { x: 0, y: 0 };
      const collapsedInfo = collapsedByAnchor.get(doc.id);
      const branchInfo = branchByAnchor.get(doc.id);
      docNodes.push({
        id: doc.id,
        type: "traceabilityNode",
        position: {
          x: stageX + pos.x,
          y: stageY + pos.y,
        },
        selected: false,
        draggable: false,
        zIndex: 10,
        data: {
          node: doc,
          allowEdit,
          actions,
          isExpanded: Boolean(expandedNodeIds?.has(doc.id)),
          handleRole: handleRoles.get(doc.id) ?? "middle",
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
    });
  });

  const resolvedDocNodes = layoutSideBySideChildGroups({
    primaryDocNodes: docNodes,
    allVisibleNodes: visibleGraph.nodes,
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
    minimalist,
  });

  const groupNodes = buildBranchGroupFlowNodes(
    detachedGroups,
    resolvedDocNodes,
    nodeDims,
    onToggleGroup,
  );

  const nodeRects: NodeRect[] = resolvedDocNodes.map((n) => {
    const dims = nodeDims.get(n.id) ?? { width: CARD_WIDTH, height: 178 };
    return {
      id: n.id,
      x: n.position.x,
      y: n.position.y,
      width: dims.width,
      height: dims.height,
    };
  });
  const rectMap = new Map(nodeRects.map((r) => [r.id, r]));
  const groupRectMap = new Map<string, NodeRect>();
  for (const gNode of groupNodes) {
    const rawId = gNode.id.replace(/^branch-group-/, "");
    const style = gNode.style as
      | { width?: number; height?: number }
      | undefined;
    if (style?.width && style?.height) {
      const rect: NodeRect = {
        id: gNode.id,
        x: gNode.position.x,
        y: gNode.position.y,
        width: style.width,
        height: style.height,
      };
      groupRectMap.set(gNode.id, rect);
      groupRectMap.set(rawId, rect);
    }
  }

  // Đếm cặp cạnh song song để tách nhãn không bị đè
  const pairGroups = new Map<string, string[]>();
  visibleGraph.edges.forEach((edge) => {
    const key = [edge.source, edge.target].sort().join("::");
    const list = pairGroups.get(key) ?? [];
    list.push(edge.id);
    pairGroups.set(key, list);
  });

  const rawEdges = visibleGraph.edges.map((edge) => {
    const source = resolvedDocNodes.find((n) => n.id === edge.source);
    const target = resolvedDocNodes.find((n) => n.id === edge.target);
    const baseObstacles = nodeRects.filter(
      (r) => r.id !== edge.source && r.id !== edge.target,
    );
    const sRect = rectMap.get(edge.source);
    const tRect = rectMap.get(edge.target);

    // Khi cạnh từ ngoài đi vào node sâu bên trong group con (nestLevel >= 1),
    // bọc đường nối ra ngoài khung group con và chỉ rẽ vào tại gần vị trí node đích.
    const subgroupObstacles: NodeRect[] = [];
    const preferredTargetSides: HandleSide[] = [];
    if (sRect && tRect) {
      for (const grp of detachedGroups) {
        if ((grp.nestLevel ?? 0) < 1) continue;
        const srcIn = grp.memberIds.includes(edge.source);
        const tgtIn = grp.memberIds.includes(edge.target);
        if (srcIn || !tgtIn) continue;
        const gRect = groupRectMap.get(grp.id);
        if (!gRect) continue;
        const memberRects = grp.memberIds
          .filter((id) => id !== edge.target)
          .map((id) => rectMap.get(id))
          .filter((r): r is NodeRect => Boolean(r));
        const hasMemberOnLeft = memberRects.some(
          (r) => r.x + r.width < tRect.x - 10,
        );
        const hasMemberOnRight = memberRects.some(
          (r) => r.x > tRect.x + tRect.width + 10,
        );
        const hasMemberAbove = memberRects.some(
          (r) => r.y + r.height <= tRect.y,
        );

        if (
          direction === TraceabilityLayoutDirection.HORIZONTAL &&
          hasMemberOnLeft
        ) {
          const aboveInCol = memberRects.some(
            (r) =>
              r.y + r.height <= tRect.y &&
              r.x < tRect.x + tRect.width &&
              r.x + r.width > tRect.x,
          );
          const belowInCol = memberRects.some(
            (r) =>
              r.y >= tRect.y + tRect.height &&
              r.x < tRect.x + tRect.width &&
              r.x + r.width > tRect.x,
          );
          if (!aboveInCol) preferredTargetSides.push("top");
          if (!belowInCol) preferredTargetSides.push("bottom");
          const entryRightLimit =
            !aboveInCol || !belowInCol
              ? tRect.x + tRect.width / 2 - 24
              : tRect.x - 28;
          if (entryRightLimit > gRect.x + 20) {
            subgroupObstacles.push({
              id: `${gRect.id}-guard`,
              x: gRect.x,
              y: gRect.y,
              width: entryRightLimit - gRect.x,
              height: gRect.height,
            });
          }
        } else if (
          direction === TraceabilityLayoutDirection.VERTICAL &&
          hasMemberAbove
        ) {
          if (!hasMemberOnLeft) preferredTargetSides.push("left");
          if (!hasMemberOnRight) preferredTargetSides.push("right");
          const entryBottomLimit =
            !hasMemberOnLeft || !hasMemberOnRight
              ? tRect.y + tRect.height / 2 - 24
              : tRect.y - 28;
          if (entryBottomLimit > gRect.y + 20) {
            subgroupObstacles.push({
              id: `${gRect.id}-guard`,
              x: gRect.x,
              y: gRect.y,
              width: gRect.width,
              height: entryBottomLimit - gRect.y,
            });
          }
        }
      }
    }

    const obstacles = [...baseObstacles, ...subgroupObstacles];
    const pairKey = [edge.source, edge.target].sort().join("::");
    const siblings = pairGroups.get(pairKey) ?? [edge.id];
    const edgeTypeKey = `${edge.relationType}:${edge.isTransitive ? "t" : "d"}`;
    const built = buildTraceEdge(
      edge,
      pickEdgeHandles(
        direction,
        source,
        target,
        sRect,
        tRect,
        obstacles,
        handleRoles.get(edge.source),
        preferredTargetSides.length > 0 ? preferredTargetSides : undefined,
      ),
      false,
    );
    const endpointRects = [
      rectMap.get(edge.source),
      rectMap.get(edge.target),
    ].filter((r): r is NodeRect => Boolean(r));
    return {
      built,
      edgeTypeKey,
      obstacles,
      endpointRects,
      parallelIndex: siblings.indexOf(edge.id),
      parallelTotal: siblings.length,
    };
  });

  // Gom nhóm cạnh theo cổng đích để phân biệt cùng loại (đè thẳng hàng: laneOffset = 0) vs khác loại (tách làn)
  const targetPortTypes = new Map<string, string[]>();
  for (const item of rawEdges) {
    const portKey = `${item.built.target}::${item.built.targetHandle ?? "left"}`;
    const list = targetPortTypes.get(portKey) ?? [];
    if (!list.includes(item.edgeTypeKey)) list.push(item.edgeTypeKey);
    targetPortTypes.set(portKey, list);
  }
  for (const list of targetPortTypes.values()) list.sort();

  const handlePoint = (rect: NodeRect, side?: string | null) => {
    switch (side) {
      case "left":
        return { x: rect.x, y: rect.y + rect.height / 2, pos: Position.Left };
      case "right":
        return {
          x: rect.x + rect.width,
          y: rect.y + rect.height / 2,
          pos: Position.Right,
        };
      case "top":
        return { x: rect.x + rect.width / 2, y: rect.y, pos: Position.Top };
      case "bottom":
      default:
        return {
          x: rect.x + rect.width / 2,
          y: rect.y + rect.height,
          pos: Position.Bottom,
        };
    }
  };

  // Xếp thứ tự cạnh ngắn/nội bộ trước để nhãn cạnh dài tự né nhãn đã đặt
  const sortedIndices = rawEdges
    .map((item, idx) => {
      const s = rectMap.get(item.built.source);
      const t = rectMap.get(item.built.target);
      const dist =
        s && t ? Math.abs(s.x - t.x) + Math.abs(s.y - t.y) : Infinity;
      return { idx, dist };
    })
    .sort((a, b) => a.dist - b.dist)
    .map((entry) => entry.idx);

  const placedLabelRects: NodeRect[] = [];
  const edgeAvoidMap = new Map<number, NodeRect[]>();
  const edgeLaneMap = new Map<number, number>();

  for (const idx of sortedIndices) {
    const item = rawEdges[idx];
    const portKey = `${item.built.target}::${item.built.targetHandle ?? "left"}`;
    const distinctTypes = targetPortTypes.get(portKey) ?? [item.edgeTypeKey];
    const laneOffset =
      distinctTypes.length > 1
        ? (distinctTypes.indexOf(item.edgeTypeKey) -
            (distinctTypes.length - 1) / 2) *
          14
        : 0;
    edgeLaneMap.set(idx, laneOffset);

    const avoidCopy = [...placedLabelRects];
    edgeAvoidMap.set(idx, avoidCopy);

    const sRect = rectMap.get(item.built.source);
    const tRect = rectMap.get(item.built.target);
    if (sRect && tRect && item.built.label) {
      const sp = handlePoint(sRect, item.built.sourceHandle);
      const tp = handlePoint(tRect, item.built.targetHandle);
      const geo = computeEdgeGeometry({
        sourceX: sp.x,
        sourceY: sp.y,
        targetX: tp.x,
        targetY: tp.y,
        sourcePosition: sp.pos,
        targetPosition: tp.pos,
        obstacles: item.obstacles,
        endpointRects: item.endpointRects,
        parallelIndex: item.parallelIndex,
        parallelTotal: item.parallelTotal,
        laneOffset,
        avoidLabelRects: avoidCopy,
      });
      placedLabelRects.push({
        id: item.built.id,
        x: geo.labelX - 74,
        y: geo.labelY - 22,
        width: 148,
        height: 44,
      });
    }
  }

  const edges: TraceFlowEdge[] = rawEdges.map((item, idx) => ({
    ...item.built,
    data: {
      obstacles: item.obstacles,
      endpointRects: item.endpointRects,
      parallelIndex: item.parallelIndex,
      parallelTotal: item.parallelTotal,
      edgeTypeKey: item.edgeTypeKey,
      laneOffset: edgeLaneMap.get(idx) ?? 0,
      avoidLabelRects: edgeAvoidMap.get(idx) ?? [],
      minimalist,
    },
  }));

  return { nodes: [...groupNodes, ...resolvedDocNodes], edges };
}

/** Cập nhật trạng thái chọn (Selection State) siêu tốc O(N) đạt chuẩn 60 FPS */
export function applySelectionToLayout(
  baseLayout: TraceabilityLayout,
  graph: TraceabilityGraphData,
  selectedNodeId?: string | null,
): TraceabilityLayout {
  if (!selectedNodeId && !baseLayout.nodes.some((n) => n.selected)) {
    return baseLayout;
  }
  const selection = collectConnectedSelection(graph, selectedNodeId);

  const nodes = baseLayout.nodes.map((node) => {
    if (node.type !== "traceabilityNode") return node;
    const isSelected = selectedNodeId === node.id;
    if (
      node.selected === isSelected &&
      node.zIndex === (isSelected ? 30 : 10)
    ) {
      return node;
    }
    return { ...node, selected: isSelected, zIndex: isSelected ? 30 : 10 };
  });

  const edges = baseLayout.edges.map((edge) => {
    const inSelection = selection.edgeIds.has(edge.id);
    if (
      edge.animated === inSelection &&
      edge.zIndex === (inSelection ? 40 : 30)
    ) {
      return edge;
    }
    const strokeColor = inSelection ? "var(--primary)" : "var(--muted-fg)";
    return {
      ...edge,
      animated: inSelection,
      zIndex: inSelection ? 40 : 30,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 14,
        height: 14,
        color: strokeColor,
      },
      style: {
        ...edge.style,
        stroke: strokeColor,
        strokeWidth: inSelection ? 2.2 : 1.8,
      },
    };
  });

  return { nodes, edges };
}

/** Tính vị trí node và cạnh cho React Flow (hỗ trợ tương thích ngược) */
export function computeTraceabilityLayout(
  input: TraceabilityLayoutInput,
): TraceabilityLayout {
  const base = computeBaseTraceabilityLayout(input);
  return input.selectedNodeId
    ? applySelectionToLayout(base, input.graph, input.selectedNodeId)
    : base;
}

function groupByStage(
  nodes: TraceabilityNode[],
): Map<TraceabilityStageKey, TraceabilityNode[]> {
  const groups = new Map<TraceabilityStageKey, TraceabilityNode[]>(
    TRACEABILITY_STAGES.map((s) => [s.key, []]),
  );
  nodes.forEach((n) => groups.get(getStageForDocType(n.docType).key)?.push(n));
  return groups;
}
