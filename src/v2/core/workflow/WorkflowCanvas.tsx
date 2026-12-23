import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  Background,
  ReactFlow,
  ReactFlowProvider,
  type CoordinateExtent,
  type NodeMouseHandler,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { cn } from "@/v2/shared/utils/cn";

import { canvasBounds } from "./canvasBounds";
import { buildToolbarFlows, buildToolbarLabels } from "./canvasToolbarProps";
import { useFitWidth } from "./WorkflowCanvasFit";
import { WorkflowViewportAids } from "./WorkflowViewportAids";
import { useRevealFocusedCard } from "./useRevealFocusedCard";
import { useWorkflowGraph } from "./useWorkflowGraph";
import type { WorkflowBounds } from "./useWorkflowExport";
import { WorkflowEdge } from "./WorkflowEdge";
import {
  WorkflowCanvasVariant,
  type WorkflowCanvasProps,
} from "./WorkflowCanvas.type";
import { WorkflowCanvasToolbar } from "./WorkflowCanvasToolbar";
import { WorkflowCardNode } from "./WorkflowNodeCard";
import {
  WorkflowColumnNode,
  WorkflowCornerNode,
  WorkflowHeadingNode,
  WorkflowLaneNode,
} from "./WorkflowChromeNodes";
import { useCanvasFullscreen } from "./useCanvasFullscreen";
import { useWorkflowTheme, WorkflowThemeContext } from "./useWorkflowTheme";
import { WorkflowVersionBanner } from "./WorkflowVersionBanner";

const NODE_TYPES = {
  "workflow-card": WorkflowCardNode,
  "workflow-lane": WorkflowLaneNode,
  "workflow-column": WorkflowColumnNode,
  "workflow-corner": WorkflowCornerNode,
  "workflow-heading": WorkflowHeadingNode,
};

const EDGE_TYPES = {
  "workflow-edge": WorkflowEdge,
};

/** Không cho kéo sơ đồ ra khỏi vùng có nội dung. */
const toExtent = ({
  x,
  y,
  width,
  height,
}: WorkflowBounds): CoordinateExtent => [
  [x, y],
  [x + width, y + height],
];

const noop = () => undefined;

export function WorkflowCanvas(props: WorkflowCanvasProps) {
  return (
    <ReactFlowProvider>
      <CanvasFrame {...props} />
    </ReactFlowProvider>
  );
}

function CanvasFrame({
  canvas,
  canvasOptions,
  onSelectCanvas,
  showRead = false,
  onToggleRead = noop,
  cardActions,
  headerActions,
  onCardContextMenu,
  toolbarActions,
  fit = "frame",
  captureRef,
  exportMode = false,
  t,
  versionOptions,
  activeVersionId,
  onSelectVersion,
  versionBanner,
  activeFlowId,
  onActiveFlowChange,
  variant = WorkflowCanvasVariant.FRAMED,
}: WorkflowCanvasProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const { isFullscreen, toggle } = useCanvasFullscreen(frameRef);
  const isSeamless =
    variant === WorkflowCanvasVariant.SEAMLESS && !isFullscreen && !exportMode;
  const theme = useWorkflowTheme(exportMode, isSeamless);
  const { focus, updateFocus, nodes, edges, handleNodeClick, handlePaneClick } =
    useWorkflowGraph({
      canvas,
      t,
      showRead,
      exportMode,
      theme,
      cardActions,
      headerActions,
      activeFlowId,
      onActiveFlowChange,
    });
  const revealFocusedCard = useRevealFocusedCard();
  const isWidthFit = fit === "width";
  const bounds = useMemo(
    () => canvasBounds(canvas, { showRead, flush: isSeamless }),
    [canvas, showRead, isSeamless],
  );

  const fitWidth = useFitWidth(bounds, canvas.fitMinZoom, isSeamless);

  const [frameElement, setFrameElement] = useState<HTMLDivElement | null>(null);
  const setFrame = useCallback(
    (element: HTMLDivElement | null) => {
      frameRef.current = element;
      setFrameElement(element);
      captureRef?.(element);
    },
    [captureRef],
  );

  const handleContextMenu: NodeMouseHandler = (event, node) => {
    if (!onCardContextMenu || node.type !== "workflow-card") return;
    event.preventDefault();
    updateFocus({ kind: "node", id: node.id });
    onCardContextMenu({
      cardId: node.id,
      x: event.clientX,
      y: event.clientY,
      container: isFullscreen ? frameElement : null,
    });
  };

  const hasReadLayer = canvas.edges.some((edge) => edge.kind === "read");

  const toolbarLabels = buildToolbarLabels(t);
  const toolbarFlows = buildToolbarFlows(canvas, t);

  return (
    <div
      ref={setFrame}
      className={
        isFullscreen
          ? "flex h-screen w-screen flex-col overflow-hidden bg-card text-foreground"
          : cn(
              "flex w-full flex-col overflow-hidden text-foreground",
              isSeamless
                ? "bg-transparent"
                : "rounded-md border border-border bg-card",
              isWidthFit ? "h-full min-h-0" : "h-[72vh] min-h-[520px]",
            )
      }
    >
      <WorkflowCanvasToolbar
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggle}
        showReadEdges={showRead}
        onToggleReadEdges={onToggleRead}
        hasReadEdges={hasReadLayer}
        labels={toolbarLabels}
        canvasOptions={canvasOptions}
        activeCanvasId={canvas.id}
        onSelectCanvas={onSelectCanvas}
        showLegend={!cardActions}
        versionOptions={versionOptions}
        activeVersionId={activeVersionId}
        onSelectVersion={onSelectVersion}
        flows={toolbarFlows}
        activeFlow={focus?.kind === "flow" ? focus.id : null}
        onSelectFlow={(flowId) =>
          updateFocus(flowId ? { kind: "flow", id: flowId } : null)
        }
        hasSelectedNode={focus?.kind === "node"}
        onClearSelection={() => updateFocus(null)}
        portalContainer={isFullscreen ? frameElement : null}
        actions={toolbarActions?.(focus?.kind === "node" ? focus.id : null)}
        onFit={isWidthFit ? fitWidth : undefined}
        variant={variant}
      />
      {versionBanner && !exportMode && (
        <WorkflowVersionBanner {...versionBanner} />
      )}
      <div
        className="min-h-0 flex-1"
        onFocus={cardActions ? revealFocusedCard : undefined}
      >
        <WorkflowThemeContext.Provider value={theme}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={NODE_TYPES}
            edgeTypes={EDGE_TYPES}
            fitView={!isWidthFit}
            fitViewOptions={{ padding: 0.05 }}
            panOnScroll={isWidthFit}
            translateExtent={isWidthFit ? toExtent(bounds) : undefined}
            nodesFocusable={!cardActions}
            edgesFocusable={!cardActions}
            minZoom={0.1}
            maxZoom={1.5}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
            elevateEdgesOnSelect={false}
            onNodeClick={handleNodeClick}
            onPaneClick={handlePaneClick}
            onNodeContextMenu={handleContextMenu}
            colorMode={theme.mode}
            style={{
              backgroundColor: isSeamless
                ? "transparent"
                : theme.canvas.background,
            }}
            proOptions={{ hideAttribution: true }}
          >
            {!isSeamless && (
              <Background gap={24} size={1} color={theme.canvas.dots} />
            )}
            <WorkflowViewportAids
              canvas={canvas}
              t={t}
              showRead={showRead}
              headerActions={headerActions}
              bounds={bounds}
              widthFit={isWidthFit}
              alignStart={isSeamless}
              frozen={!exportMode}
            />
          </ReactFlow>
        </WorkflowThemeContext.Provider>
      </div>
    </div>
  );
}
