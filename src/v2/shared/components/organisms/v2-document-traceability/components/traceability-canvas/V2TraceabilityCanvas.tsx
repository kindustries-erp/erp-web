import React from "react";
import "@xyflow/react/dist/style.css";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  ReactFlow,
  ReactFlowProvider,
} from "@xyflow/react";
import {
  TraceabilityCanvasVariant,
  type TraceabilityGraphData,
  type TraceabilityLayoutDirection,
} from "../../types/traceability.type";
import type { TraceabilityCanvasActions } from "../../types/traceability.flow.type";
import { V2TraceNode } from "../trace-node";
import { V2TraceStageGroup } from "../trace-stage-group";
import { V2TraceBranchGroup } from "../trace-branch-group";
import { V2TraceEdge } from "../trace-edge";
import { V2TraceCanvasControls } from "./V2TraceCanvasControls";
import { V2TraceCanvasLegend } from "./V2TraceCanvasLegend";
import { useTraceabilityCanvas } from "./V2TraceabilityCanvas.hook";

const NODE_TYPES = {
  traceabilityNode: V2TraceNode,
  stageGroupNode: V2TraceStageGroup,
  branchGroupNode: V2TraceBranchGroup,
};

const EDGE_TYPES = {
  labeledSmoothStep: V2TraceEdge,
};

const FIT_VIEW_OPTIONS = { padding: 0.15 };
export const CANVAS_MIN_ZOOM = 0.1;
export const CANVAS_MAX_ZOOM = 1.5;

export interface V2TraceabilityCanvasProps extends TraceabilityCanvasActions {
  graph: TraceabilityGraphData;
  direction: TraceabilityLayoutDirection;
  allowEdit?: boolean;
  isFullscreen?: boolean;
  variant?: TraceabilityCanvasVariant;
  onToggleDirection?: () => void;
}

/** Sơ đồ luồng chứng từ trên React Flow; mọi thao tác đi qua callback của cha */
export function V2TraceabilityCanvas(props: V2TraceabilityCanvasProps) {
  return (
    <ReactFlowProvider>
      <CanvasInner {...props} />
    </ReactFlowProvider>
  );
}

function CanvasInner({
  graph,
  direction,
  allowEdit = false,
  isFullscreen = false,
  variant = TraceabilityCanvasVariant.DEFAULT,
  onToggleDirection,
  onAddLink,
  onUnlinkNode,
  onOpenDocument,
  onEditManualSettlement,
}: V2TraceabilityCanvasProps) {
  const isMinimalist = variant === TraceabilityCanvasVariant.MINIMALIST;
  const canvas = useTraceabilityCanvas({
    graph,
    direction,
    allowEdit,
    isFullscreen,
    minimalist: isMinimalist,
    actions: {
      onAddLink,
      onUnlinkNode,
      onOpenDocument,
      onEditManualSettlement,
    },
  });

  return (
    <div ref={canvas.containerRef} className="relative h-full w-full">
      <ReactFlow
        nodes={canvas.nodes}
        edges={canvas.edges}
        onNodesChange={canvas.onNodesChange}
        onEdgesChange={canvas.onEdgesChange}
        onNodeClick={canvas.onNodeClick}
        onPaneClick={canvas.onPaneClick}
        onReconnect={canvas.onReconnect}
        nodeTypes={NODE_TYPES}
        edgeTypes={EDGE_TYPES}
        connectionMode={ConnectionMode.Loose}
        edgesReconnectable={!isMinimalist}
        reconnectRadius={30}
        edgesFocusable
        elevateEdgesOnSelect
        fitView
        fitViewOptions={FIT_VIEW_OPTIONS}
        minZoom={CANVAS_MIN_ZOOM}
        maxZoom={CANVAS_MAX_ZOOM}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable
        onlyRenderVisibleElements={!isMinimalist}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          color="color-mix(in srgb, var(--foreground) 14%, transparent)"
          gap={22}
          size={1.2}
        />
        <V2TraceCanvasControls
          direction={direction}
          minZoom={CANVAS_MIN_ZOOM}
          maxZoom={CANVAS_MAX_ZOOM}
          compact={isMinimalist}
          onToggleDirection={onToggleDirection}
        />
      </ReactFlow>
      {!isMinimalist && <V2TraceCanvasLegend />}
    </div>
  );
}
