import React from "react";
import { BaseEdge, EdgeLabelRenderer, type EdgeProps } from "@xyflow/react";
import { cn } from "@/v2/shared/utils/cn";
import { computeEdgeGeometry } from "../../utils/traceability.edge-path";
import {
  parseEdgeLabel,
  type EdgeLabelTone,
} from "../../utils/traceability.edge-label";
import type { TraceFlowEdge } from "../../types/traceability.flow.type";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";

const TONE_CLASS: Record<EdgeLabelTone, string> = {
  in: "text-success font-bold",
  out: "text-warning font-bold",
  neutral: "text-foreground font-bold",
};

/** Cạnh nối hai chứng từ, tìm đường ngắn nhất né mọi node trung gian và tách nhãn chống đè */
export const V2TraceEdge = React.memo(
  function V2TraceEdge({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style = {},
    markerEnd,
    label,
    animated,
    data,
  }: EdgeProps<TraceFlowEdge>) {
    const geometry = computeEdgeGeometry({
      sourceX,
      sourceY,
      targetX,
      targetY,
      sourcePosition,
      targetPosition,
      obstacles: data?.obstacles,
      endpointRects: data?.endpointRects,
      parallelIndex: data?.parallelIndex,
      parallelTotal: data?.parallelTotal,
      laneOffset: data?.laneOffset,
      avoidLabelRects: data?.avoidLabelRects,
    });
    const parts = parseEdgeLabel(label);

    const edgeStyle: React.CSSProperties = {
      ...style,
      transition: "stroke 0.2s ease, stroke-width 0.2s ease",
      ...(animated
        ? {
            strokeDasharray: "6 4",
            animation: "dashdraw 0.6s linear infinite",
          }
        : {}),
    };

    return (
      <>
        <BaseEdge
          path={geometry.path}
          style={edgeStyle}
          markerEnd={markerEnd}
        />
        {parts && (
          <EdgeLabelRenderer>
            <div
              data-testid="v2-trace-edge-label"
              style={{
                position: "absolute",
                transform: `translate(-50%, -100%) translate3d(${geometry.labelX}px,${geometry.labelY - 6}px,0)`,
                pointerEvents: "all",
                willChange: "transform",
                zIndex: animated ? 1100 : 1000,
              }}
              className={cn(
                "nodrag nopan select-none rounded-md border border-border bg-surface text-foreground shadow-2xs transition-all duration-200 hover:scale-105 hover:border-[color-mix(in_srgb,var(--primary)_55%,var(--border))]",
                data?.minimalist ? "rounded-full px-1.5 py-0" : "px-2.5 py-0.5",
                animated &&
                  "border-[color-mix(in_srgb,var(--primary)_50%,var(--border))] ring-1 ring-[color-mix(in_srgb,var(--primary)_30%,transparent)] shadow-sm",
              )}
            >
              {data?.minimalist ? (
                <V2Text
                  as="span"
                  className={cn(
                    "whitespace-nowrap font-mono text-[9px] font-bold leading-tight",
                    parts.kind === "amount"
                      ? TONE_CLASS[parts.tone]
                      : "text-muted-fg",
                  )}
                >
                  {parts.kind === "amount"
                    ? parts.value || parts.title
                    : parts.kind === "note"
                      ? parts.title
                      : parts.text}
                </V2Text>
              ) : (
                <>
                  {parts.kind === "amount" && (
                    <div className="flex max-w-[160px] flex-col items-center justify-center px-1.5 py-0.5 text-center leading-tight">
                      <V2Text
                        as="span"
                        className="whitespace-nowrap text-[11px] font-medium tracking-tight text-muted-fg"
                      >
                        {parts.title}
                      </V2Text>
                      {parts.value && (
                        <V2Text
                          as="span"
                          className={cn(
                            "whitespace-nowrap font-mono text-xs",
                            TONE_CLASS[parts.tone],
                          )}
                        >
                          {parts.value}
                        </V2Text>
                      )}
                    </div>
                  )}
                  {parts.kind === "note" && (
                    <div className="flex max-w-[140px] flex-col items-center justify-center px-1 py-0.5 text-center leading-tight">
                      <V2Text
                        as="span"
                        className="whitespace-nowrap text-[9px] font-medium tracking-tight text-muted-fg"
                      >
                        {parts.title}
                      </V2Text>
                      <V2Text
                        as="span"
                        className="whitespace-nowrap text-[9px] italic text-muted-fg"
                      >
                        {parts.note}
                      </V2Text>
                    </div>
                  )}
                  {parts.kind === "plain" && (
                    <V2Text
                      as="div"
                      className="max-w-[140px] break-words px-1.5 py-0.5 text-center text-[10px] font-medium leading-tight"
                    >
                      {parts.text}
                    </V2Text>
                  )}
                </>
              )}
            </div>
          </EdgeLabelRenderer>
        )}
      </>
    );
  },
  (prev, next) =>
    prev.sourceX === next.sourceX &&
    prev.sourceY === next.sourceY &&
    prev.targetX === next.targetX &&
    prev.targetY === next.targetY &&
    prev.sourcePosition === next.sourcePosition &&
    prev.targetPosition === next.targetPosition &&
    prev.animated === next.animated &&
    prev.label === next.label &&
    prev.markerEnd === next.markerEnd &&
    prev.data?.obstacles === next.data?.obstacles &&
    prev.data?.parallelIndex === next.data?.parallelIndex &&
    prev.data?.parallelTotal === next.data?.parallelTotal &&
    prev.data?.laneOffset === next.data?.laneOffset &&
    prev.data?.avoidLabelRects === next.data?.avoidLabelRects,
);
