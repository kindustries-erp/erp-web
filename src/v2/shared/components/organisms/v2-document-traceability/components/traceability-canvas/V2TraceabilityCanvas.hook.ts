import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  reconnectEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type Node,
} from "@xyflow/react";
import type {
  TraceabilityGraphData,
  TraceabilityLayoutDirection,
} from "../../types/traceability.type";
import type {
  TraceabilityCanvasActions,
  TraceFlowEdge,
} from "../../types/traceability.flow.type";
import {
  applySelectionToLayout,
  computeBaseTraceabilityLayout,
} from "../../utils/traceability.layout";
import {
  buildBranchGroups,
  getDefaultCollapsedGroupIds,
} from "../../utils/traceability.groups";
import {
  useCanvasAutoFit,
  useStableCanvasActions,
} from "./V2TraceabilityCanvas.actions.hook";

export { useStableCanvasActions };

export interface UseTraceabilityCanvasOptions {
  graph: TraceabilityGraphData;
  direction: TraceabilityLayoutDirection;
  allowEdit: boolean;
  isFullscreen: boolean;
  minimalist?: boolean;
  actions: TraceabilityCanvasActions;
}

const toggleSetItem = (prev: Set<string>, id: string): Set<string> => {
  const next = new Set(prev);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
};

/** Trạng thái canvas: expand/collapse chi tiết & nhóm nhánh, tự tính lại layout và căn khung nhìn */
export function useTraceabilityCanvas({
  graph,
  direction,
  allowEdit,
  isFullscreen,
  minimalist = false,
  actions,
}: UseTraceabilityCanvasOptions) {
  const stableActions = useStableCanvasActions(actions);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [expandedNodeIds, setExpandedNodeIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [collapsedGroupIds, setCollapsedGroupIds] = useState<Set<string>>(() =>
    minimalist
      ? new Set()
      : getDefaultCollapsedGroupIds(buildBranchGroups(graph)),
  );
  const prevRootRef = useRef<string>(graph.rootId);
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset expand/collapse khi đổi sang chứng từ gốc khác
  useEffect(() => {
    if (prevRootRef.current === graph.rootId) return;
    prevRootRef.current = graph.rootId;
    setSelectedNodeId(null);
    setExpandedNodeIds(new Set());
    setCollapsedGroupIds(
      minimalist
        ? new Set()
        : getDefaultCollapsedGroupIds(buildBranchGroups(graph)),
    );
  }, [graph, minimalist]);

  const toggleNodeExpand = useCallback(
    (nodeId: string) =>
      setExpandedNodeIds((prev) => toggleSetItem(prev, nodeId)),
    [],
  );

  const toggleGroupCollapse = useCallback(
    (groupId: string) =>
      setCollapsedGroupIds((prev) => toggleSetItem(prev, groupId)),
    [],
  );

  const baseLayout = useMemo(
    () =>
      computeBaseTraceabilityLayout({
        graph,
        direction,
        allowEdit,
        expandedNodeIds,
        collapsedGroupIds,
        onToggleExpand: toggleNodeExpand,
        onToggleGroup: toggleGroupCollapse,
        actions: stableActions,
        minimalist,
      }),
    [
      graph,
      direction,
      allowEdit,
      expandedNodeIds,
      collapsedGroupIds,
      toggleNodeExpand,
      toggleGroupCollapse,
      stableActions,
      minimalist,
    ],
  );

  const layout = useMemo(
    () => applySelectionToLayout(baseLayout, graph, selectedNodeId),
    [baseLayout, graph, selectedNodeId],
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(layout.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layout.edges);

  useEffect(() => {
    setNodes(layout.nodes);
    setEdges(layout.edges);
  }, [layout, setNodes, setEdges]);

  useCanvasAutoFit(
    containerRef,
    graph.rootId,
    direction,
    isFullscreen,
    expandedNodeIds,
    collapsedGroupIds,
  );

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node) => {
    if (node.type === "stageGroupNode" || node.type === "branchGroupNode") {
      return;
    }
    setSelectedNodeId((prev) => (prev === node.id ? null : node.id));
  }, []);

  const onPaneClick = useCallback(() => setSelectedNodeId(null), []);

  const onReconnect = useCallback(
    (oldEdge: TraceFlowEdge, connection: Connection) => {
      setEdges((current) =>
        reconnectEdge<TraceFlowEdge>(oldEdge, connection, current),
      );
    },
    [setEdges],
  );

  return {
    nodes,
    edges,
    containerRef,
    onNodesChange,
    onEdgesChange,
    onNodeClick,
    onPaneClick,
    onReconnect,
  };
}
