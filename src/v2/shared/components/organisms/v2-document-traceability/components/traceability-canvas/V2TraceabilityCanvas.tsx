import React from "react";
import "@xyflow/react/dist/style.css";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  ControlButton,
  Controls,
  ReactFlow,
  ReactFlowProvider,
} from "@xyflow/react";
import { Columns3, Rows3 } from "lucide-react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  TraceabilityGraphData,
  TraceabilityLayoutDirection,
} from "../../types/traceability.type";
import type { TraceabilityCanvasActions } from "../../types/traceability.flow.type";
import { V2TraceNode } from "../trace-node";
import { V2TraceStageGroup } from "../trace-stage-group";
import { V2TraceBranchGroup } from "../trace-branch-group";
import { V2TraceEdge } from "../trace-edge";
import { V2TraceCanvasLegend } from "./V2TraceCanvasLegend";
import { useTraceabilityCanvas } from "./V2TraceabilityCanvas.hook";

const NODE_TYPES = {
  traceabilityNode: V2TraceNode,
  stageGroupNode: V2TraceStageGroup,
  branchGroupNode: V2TraceBranchGroup,
};

/** Nút điều khiển của React Flow theo token V2 (thay màu trắng mặc định của thư viện) */
const CONTROLS_THEME = {
  "--xy-controls-button-background-color-default": "var(--surface)",
  "--xy-controls-button-background-color-hover-default": "var(--surface-hover)",
  "--xy-controls-button-color-default": "var(--foreground)",
  "--xy-controls-button-color-hover-default": "var(--foreground)",
  "--xy-controls-button-border-color-default": "var(--border)",
  "--xy-controls-box-shadow-default": "none",
} as React.CSSProperties;

const EDGE_TYPES = {
  labeledSmoothStep: V2TraceEdge,
};

const FIT_VIEW_OPTIONS = { padding: 0.15 };

export interface V2TraceabilityCanvasProps extends TraceabilityCanvasActions {
  graph: TraceabilityGraphData;
  direction: TraceabilityLayoutDirection;
  allowEdit?: boolean;
  isFullscreen?: boolean;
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
  onToggleDirection,
  onAddLink,
  onUnlinkNode,
  onOpenDocument,
  onEditManualSettlement,
}: V2TraceabilityCanvasProps) {
  const { t } = useV2Translation();
  const canvas = useTraceabilityCanvas({
    graph,
    direction,
    allowEdit,
    isFullscreen,
    actions: {
      onAddLink,
      onUnlinkNode,
      onOpenDocument,
      onEditManualSettlement,
    },
  });

  const toggleLabel =
    direction === "horizontal"
      ? t("v2.traceability.canvas.toVertical")
      : t("v2.traceability.canvas.toHorizontal");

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
        style={CONTROLS_THEME}
        nodeTypes={NODE_TYPES}
        edgeTypes={EDGE_TYPES}
        connectionMode={ConnectionMode.Loose}
        edgesReconnectable
        reconnectRadius={30}
        edgesFocusable
        elevateEdgesOnSelect
        fitView
        fitViewOptions={FIT_VIEW_OPTIONS}
        minZoom={0.6}
        maxZoom={1.2}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable
        onlyRenderVisibleElements
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          color="color-mix(in srgb, var(--foreground) 14%, transparent)"
          gap={22}
          size={1.2}
        />
        <Controls
          showInteractive={false}
          className="!m-3.5 !overflow-hidden !rounded-full !border-border !bg-surface !shadow-md !p-0.5 [&_button]:!rounded-full"
        >
          {onToggleDirection && (
            <ControlButton
              onClick={onToggleDirection}
              title={toggleLabel}
              aria-label={toggleLabel}
              className="!flex !items-center !justify-center hover:!bg-surface-hover [&_rect]:!fill-none [&_svg]:!max-h-[14px] [&_svg]:!max-w-[14px] [&_svg]:!fill-none [&_svg]:!stroke-current"
            >
              {direction === "horizontal" ? (
                <Rows3 className="h-3.5 w-3.5 text-muted-fg" />
              ) : (
                <Columns3 className="h-3.5 w-3.5 text-muted-fg" />
              )}
            </ControlButton>
          )}
        </Controls>
      </ReactFlow>
      <V2TraceCanvasLegend />
    </div>
  );
}
