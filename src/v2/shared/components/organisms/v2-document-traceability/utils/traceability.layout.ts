import { MarkerType } from "@xyflow/react";
import { TRACEABILITY_STAGES } from "../constants/traceability.constants";
import type {
  TraceabilityGraphData,
  TraceabilityLayoutDirection,
  TraceabilityNode,
  TraceabilityStageKey,
} from "../types/traceability.type";
import type {
  NodeRect,
  TraceabilityCanvasActions,
  TraceBranchGroupFlowNode,
  TraceDocFlowNode,
  TraceFlowEdge,
  TraceFlowNode,
} from "../types/traceability.flow.type";
import { getStageForDocType } from "./traceability.helper";
import { collectConnectedSelection } from "./traceability.layout.selection";
import { buildTraceEdge, pickEdgeHandles } from "./traceability.layout.edges";
import {
  CARD_WIDTH,
  HORIZONTAL,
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
  type TraceabilityBranchGroup,
} from "./traceability.groups";
import { estimateTraceNodeDimensions } from "./traceability.node-size";

const GROUP_PAD_X = 36;
const GROUP_PAD_TOP = 56;
const GROUP_PAD_BOTTOM = 36;
const NOOP = () => undefined;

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
}

export interface TraceabilityLayout {
  nodes: TraceFlowNode[];
  edges: TraceFlowEdge[];
}

function buildBranchGroupFlowNodes(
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
      // Nếu thành viên có nhóm con đang mở, nới khung cha bọc trọn khung con
      if (memberId !== group.anchorId) {
        const childBox = builtBoxes.get(memberId);
        if (childBox) {
          minX = Math.min(minX, childBox.x);
          minY = Math.min(minY, childBox.y);
          maxX = Math.max(maxX, childBox.x + childBox.width);
          maxY = Math.max(maxY, childBox.y + childBox.height);
        }
      }
    }

    if (!Number.isFinite(minX)) continue;
    const x = minX - GROUP_PAD_X;
    const y = minY - GROUP_PAD_TOP;
    const width = maxX - minX + GROUP_PAD_X * 2;
    const height = maxY - minY + GROUP_PAD_TOP + GROUP_PAD_BOTTOM;
    builtBoxes.set(group.anchorId, { x, y, width, height });

    groupNodes.push({
      id: group.id,
      type: "branchGroupNode",
      position: { x, y },
      style: { width, height },
      selected: false,
      draggable: false,
      selectable: false,
      zIndex: 1,
      data: {
        groupId: group.id,
        anchorId: group.anchorId,
        anchorDocNo: group.anchorDocNo,
        anchorTitle: group.anchorTitle,
        childCount: group.childIds.length,
        collapsed: false,
        onToggleCollapse: onToggleGroup ?? NOOP,
      },
    });
  }

  return groupNodes;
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
}: Omit<TraceabilityLayoutInput, "selectedNodeId">): TraceabilityLayout {
  const allGroups = buildBranchGroups(graph);
  const {
    graph: visibleGraph,
    visibleGroups,
    collapsedByAnchor,
  } = filterGraphByCollapsedGroups(
    graph,
    allGroups,
    collapsedGroupIds ?? new Set(),
  );

  const docsByStage = groupByStage(visibleGraph.nodes);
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
    );
    nodeDims.set(doc.id, dims);
    nodeHeights.set(doc.id, dims.height);
    nodeWidths.set(doc.id, dims.width);
  });

  const stageGroups: StageNodeGroup[] = activeStages.map((stage) => ({
    stageKey: stage.key,
    nodes: docsByStage.get(stage.key) ?? [],
  }));

  const sortedStages = barycenterSortStages(stageGroups, visibleGraph.edges);
  const { nodePositions, stageDimensions } = computeAlignedStagePositions(
    sortedStages,
    visibleGraph.edges,
    direction,
    nodeHeights,
    nodeWidths,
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
    const stageX = direction === "horizontal" ? horizontalX : frame.x;
    const stageY = direction === "vertical" ? verticalY : frame.y;
    if (direction === "horizontal") {
      horizontalX += frame.width + HORIZONTAL.columnGap;
    } else {
      verticalY += frame.height + VERTICAL.rowGap;
    }

    docs.forEach((doc) => {
      const pos = nodePositions.get(doc.id) ?? { x: 0, y: 0 };
      const collapsedInfo = collapsedByAnchor.get(doc.id);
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
          onToggleExpand,
          onExpandGroup: onToggleGroup,
        },
      });
    });
  });

  const groupNodes = buildBranchGroupFlowNodes(
    visibleGroups,
    docNodes,
    nodeDims,
    onToggleGroup,
  );

  const nodeRects: NodeRect[] = docNodes.map((n) => {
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

  // Đếm cặp cạnh song song để tách nhãn không bị đè
  const pairGroups = new Map<string, string[]>();
  visibleGraph.edges.forEach((edge) => {
    const key = [edge.source, edge.target].sort().join("::");
    const list = pairGroups.get(key) ?? [];
    list.push(edge.id);
    pairGroups.set(key, list);
  });

  const edges = visibleGraph.edges.map((edge) => {
    const source = docNodes.find((n) => n.id === edge.source);
    const target = docNodes.find((n) => n.id === edge.target);
    const obstacles = nodeRects.filter(
      (r) => r.id !== edge.source && r.id !== edge.target,
    );
    const pairKey = [edge.source, edge.target].sort().join("::");
    const siblings = pairGroups.get(pairKey) ?? [edge.id];
    const built = buildTraceEdge(
      edge,
      pickEdgeHandles(
        direction,
        source,
        target,
        rectMap.get(edge.source),
        rectMap.get(edge.target),
        obstacles,
        handleRoles.get(edge.source),
      ),
      false,
    );
    const endpointRects = [
      rectMap.get(edge.source),
      rectMap.get(edge.target),
    ].filter((r): r is NodeRect => Boolean(r));
    return {
      ...built,
      data: {
        obstacles,
        endpointRects,
        parallelIndex: siblings.indexOf(edge.id),
        parallelTotal: siblings.length,
      },
    };
  });

  return { nodes: [...groupNodes, ...docNodes], edges };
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
