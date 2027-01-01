import React from "react";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { cn } from "@/v2/shared/utils/cn";
import {
  TraceabilityViewMode,
  type TraceabilityGraphData,
  type TraceabilityLayoutDirection,
  type TraceabilityNode,
  type TraceabilityNodeType,
  type TraceabilityStageKey,
} from "../../types/traceability.type";
import { V2TraceabilityCanvas } from "../traceability-canvas";
import { V2TracePipeline } from "../trace-pipeline";
import { V2TraceTable } from "../trace-table";

const CANVAS_HEIGHT = "h-[calc(100vh-275px)] min-h-[500px]";
/** Toàn màn hình: sơ đồ bung kín 100% chiều rộng & chiều cao viewport (trừ thanh công cụ) */
const FULLSCREEN_HEIGHT = "flex-1 min-h-0 h-full";

export interface V2TraceViewContentProps {
  loading: boolean;
  graph: TraceabilityGraphData | null;
  viewMode: TraceabilityViewMode;
  direction: TraceabilityLayoutDirection;
  allowEdit: boolean;
  isFullscreen: boolean;
  /** Class chiều cao của sơ đồ khi không toàn màn hình */
  heightClassName?: string;
  allowedDocTypes?: TraceabilityNodeType[];
  canLink: boolean;
  onToggleDirection: () => void;
  onAddLink?: (
    stageKey?: TraceabilityStageKey,
    docType?: TraceabilityNodeType,
  ) => void;
  onUnlinkNode: (node: TraceabilityNode) => void;
  onOpenDocument?: (node: TraceabilityNode) => void;
  onEditManualSettlement?: (node: TraceabilityNode) => void;
}

/** Khung hiển thị chính theo chế độ xem (Canvas / Quy trình / Bảng kê) */
export function V2TraceViewContent({
  loading,
  graph,
  viewMode,
  direction,
  allowEdit,
  isFullscreen,
  heightClassName = CANVAS_HEIGHT,
  allowedDocTypes,
  canLink,
  onToggleDirection,
  onAddLink,
  onUnlinkNode,
  onOpenDocument,
  onEditManualSettlement,
}: V2TraceViewContentProps) {
  if (loading || !graph) {
    return (
      <V2Skeleton
        className={cn(
          "w-full rounded-xl",
          isFullscreen ? FULLSCREEN_HEIGHT : heightClassName,
        )}
      />
    );
  }
  if (viewMode === TraceabilityViewMode.CANVAS) {
    return (
      <div
        className={cn(
          "w-full overflow-hidden rounded-xl border border-border bg-background",
          isFullscreen ? FULLSCREEN_HEIGHT : heightClassName,
        )}
      >
        <V2TraceabilityCanvas
          graph={graph}
          direction={direction}
          allowEdit={allowEdit}
          isFullscreen={isFullscreen}
          onToggleDirection={onToggleDirection}
          onAddLink={canLink ? onAddLink : undefined}
          onUnlinkNode={onUnlinkNode}
          onOpenDocument={onOpenDocument}
          onEditManualSettlement={onEditManualSettlement}
        />
      </div>
    );
  }
  if (viewMode === TraceabilityViewMode.PIPELINE) {
    return (
      <div className={cn(isFullscreen && "flex-1 min-h-0 overflow-y-auto")}>
        <V2TracePipeline
          graph={graph}
          allowEdit={allowEdit}
          allowedDocTypes={allowedDocTypes}
          onAddLink={canLink ? onAddLink : undefined}
          onUnlinkNode={onUnlinkNode}
          onOpenDocument={onOpenDocument}
          onEditManualSettlement={onEditManualSettlement}
        />
      </div>
    );
  }
  return (
    <div className={cn(isFullscreen && "flex-1 min-h-0 overflow-y-auto")}>
      <V2TraceTable
        graph={graph}
        allowEdit={allowEdit}
        onOpenDocument={onOpenDocument}
        onEditManualSettlement={onEditManualSettlement}
        onUnlinkNode={onUnlinkNode}
      />
    </div>
  );
}
