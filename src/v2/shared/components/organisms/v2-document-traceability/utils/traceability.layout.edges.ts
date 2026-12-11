import { MarkerType } from "@xyflow/react";
import {
  TraceabilityLayoutDirection,
  type TraceabilityEdge,
} from "../types/traceability.type";
import type {
  HandleSide,
  NodeHandleRole,
  NodeRect,
  TraceDocFlowNode,
  TraceFlowEdge,
} from "../types/traceability.flow.type";

const EDGE_STROKE = "var(--muted-fg)";
const EDGE_SELECTED = "var(--primary)";
const ALL_SIDES: HandleSide[] = ["top", "right", "bottom", "left"];
const LR_START_SIDES: HandleSide[] = ["top", "right", "bottom"];
const TB_START_SIDES: HandleSide[] = ["left", "right", "bottom"];
const STUB_LEN = 24;
const OBSTACLE_PAD = 12;

/** Trả về danh sách cạnh được phép xuất phát theo vai trò node và chiều sơ đồ */
export function allowedSourceSides(
  role: NodeHandleRole = "middle",
  direction: TraceabilityLayoutDirection = TraceabilityLayoutDirection.HORIZONTAL,
): HandleSide[] {
  if (role !== "start") return ALL_SIDES;
  return direction === TraceabilityLayoutDirection.VERTICAL
    ? TB_START_SIDES
    : LR_START_SIDES;
}

export interface EdgeHandles {
  sourceHandle: HandleSide;
  targetHandle: HandleSide;
}

function anchorPoint(
  rect: NodeRect,
  side: HandleSide,
): { x: number; y: number } {
  switch (side) {
    case "top":
      return { x: rect.x + rect.width / 2, y: rect.y };
    case "right":
      return { x: rect.x + rect.width, y: rect.y + rect.height / 2 };
    case "bottom":
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height };
    case "left":
      return { x: rect.x, y: rect.y + rect.height / 2 };
  }
}

function stepOutPoint(
  pt: { x: number; y: number },
  side: HandleSide,
  dist: number,
): { x: number; y: number } {
  switch (side) {
    case "top":
      return { x: pt.x, y: pt.y - dist };
    case "right":
      return { x: pt.x + dist, y: pt.y };
    case "bottom":
      return { x: pt.x, y: pt.y + dist };
    case "left":
      return { x: pt.x - dist, y: pt.y };
  }
}

function segmentHitsRect(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  r: NodeRect,
  pad: number,
): boolean {
  const minX = Math.min(ax, bx);
  const maxX = Math.max(ax, bx);
  const minY = Math.min(ay, by);
  const maxY = Math.max(ay, by);
  const rx1 = r.x - pad;
  const rx2 = r.x + r.width + pad;
  const ry1 = r.y - pad;
  const ry2 = r.y + r.height + pad;
  return maxX > rx1 && minX < rx2 && maxY > ry1 && minY < ry2;
}

function countBlockedWaypoints(
  pts: Array<{ x: number; y: number }>,
  obstacles: NodeRect[],
  endpointRects: NodeRect[] = [],
): number {
  let hits = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    for (const obs of obstacles) {
      if (segmentHitsRect(a.x, a.y, b.x, b.y, obs, OBSTACLE_PAD)) {
        hits++;
      }
    }
    for (const ep of endpointRects) {
      if (segmentHitsRect(a.x, a.y, b.x, b.y, ep, 2)) {
        hits++;
      }
    }
  }
  return hits;
}

function pickFallbackHandles(
  direction: TraceabilityLayoutDirection,
  source: TraceDocFlowNode | undefined,
  target: TraceDocFlowNode | undefined,
  sourceRole?: NodeHandleRole,
): EdgeHandles {
  const sourcePos = source?.position ?? { x: 0, y: 0 };
  const targetPos = target?.position ?? { x: 0, y: 0 };

  if (direction === TraceabilityLayoutDirection.HORIZONTAL) {
    if (targetPos.x > sourcePos.x + 50) {
      return { sourceHandle: "right", targetHandle: "left" };
    }
    if (targetPos.x < sourcePos.x - 50 && sourceRole !== "start") {
      return { sourceHandle: "left", targetHandle: "right" };
    }
    return sourcePos.y <= targetPos.y
      ? { sourceHandle: "bottom", targetHandle: "top" }
      : { sourceHandle: "top", targetHandle: "bottom" };
  }

  if (targetPos.y > sourcePos.y + 50) {
    return { sourceHandle: "bottom", targetHandle: "top" };
  }
  if (targetPos.y < sourcePos.y - 50 && sourceRole !== "start") {
    return { sourceHandle: "top", targetHandle: "bottom" };
  }
  return sourcePos.x <= targetPos.x
    ? { sourceHandle: "right", targetHandle: "left" }
    : { sourceHandle: "left", targetHandle: "right" };
}

/**
 * Chọn cặp handle ngắn nhất giữa `source` và `target`, ưu tiên cặp không bị node trung gian
 * chắn đường trực tiếp; node `start` bị khóa đi ngược chiều sơ đồ.
 */
export function pickEdgeHandles(
  direction: TraceabilityLayoutDirection,
  source: TraceDocFlowNode | undefined,
  target: TraceDocFlowNode | undefined,
  sourceRect?: NodeRect,
  targetRect?: NodeRect,
  obstacles: NodeRect[] = [],
  sourceRole?: NodeHandleRole,
  preferredTargetSides?: HandleSide[],
): EdgeHandles {
  if (!sourceRect || !targetRect) {
    return pickFallbackHandles(direction, source, target, sourceRole);
  }

  const preferred = pickFallbackHandles(direction, source, target, sourceRole);
  const sourceSides = allowedSourceSides(sourceRole, direction);
  let best = preferred;
  let bestScore = Infinity;

  for (const sSide of sourceSides) {
    const sPt = anchorPoint(sourceRect, sSide);
    const sOut = stepOutPoint(sPt, sSide, STUB_LEN);

    for (const tSide of ALL_SIDES) {
      const tPt = anchorPoint(targetRect, tSide);
      const tIn = stepOutPoint(tPt, tSide, STUB_LEN);

      const midX = (sOut.x + tIn.x) / 2;
      const midY = (sOut.y + tIn.y) / 2;
      const busX = sourceRect.x + sourceRect.width + 60;
      const busY = sourceRect.y + sourceRect.height + 40;

      const routeH = [sOut, { x: midX, y: sOut.y }, { x: midX, y: tIn.y }, tIn];
      const routeV = [sOut, { x: sOut.x, y: midY }, { x: tIn.x, y: midY }, tIn];
      const routeBusH = [
        sOut,
        { x: busX, y: sOut.y },
        { x: busX, y: tIn.y },
        tIn,
      ];
      const routeBusV = [
        sOut,
        { x: sOut.x, y: busY },
        { x: tIn.x, y: busY },
        tIn,
      ];

      const hitsH = countBlockedWaypoints(routeH, obstacles, [
        sourceRect,
        targetRect,
      ]);
      const hitsV = countBlockedWaypoints(routeV, obstacles, [
        sourceRect,
        targetRect,
      ]);
      const hitsBus =
        sSide === "right" &&
        tSide === "left" &&
        direction === TraceabilityLayoutDirection.HORIZONTAL
          ? countBlockedWaypoints(routeBusH, obstacles, [
              sourceRect,
              targetRect,
            ])
          : sSide === "bottom" &&
              tSide === "top" &&
              direction === TraceabilityLayoutDirection.VERTICAL
            ? countBlockedWaypoints(routeBusV, obstacles, [
                sourceRect,
                targetRect,
              ])
            : Infinity;
      let hitsSubgroupWrap = Infinity;
      if (
        direction === TraceabilityLayoutDirection.VERTICAL &&
        sSide === "bottom" &&
        (tSide === "left" || tSide === "right") &&
        preferredTargetSides?.includes(tSide)
      ) {
        const guardObs = obstacles.find((o) => o.id.endsWith("-guard"));
        const sideX = guardObs
          ? tSide === "left"
            ? guardObs.x - 20
            : guardObs.x + guardObs.width + 20
          : tIn.x;
        hitsSubgroupWrap = countBlockedWaypoints(
          [
            sOut,
            { x: sOut.x, y: busY },
            { x: sideX, y: busY },
            { x: sideX, y: tIn.y },
            tIn,
          ],
          obstacles,
          [sourceRect, targetRect],
        );
      }
      const minHits = Math.min(hitsH, hitsV, hitsBus, hitsSubgroupWrap);

      const manhattan =
        Math.abs(sOut.x - tIn.x) + Math.abs(sOut.y - tIn.y) + STUB_LEN * 2;
      const isForwardPreferred =
        sSide === preferred.sourceHandle && tSide === preferred.targetHandle;
      const forwardAligned =
        isForwardPreferred &&
        ((direction === TraceabilityLayoutDirection.HORIZONTAL &&
          targetRect.x > sourceRect.x + sourceRect.width + 20) ||
          (direction === TraceabilityLayoutDirection.VERTICAL &&
            targetRect.y > sourceRect.y + sourceRect.height + 20));
      const crossRowForward =
        forwardAligned &&
        ((direction === TraceabilityLayoutDirection.HORIZONTAL &&
          Math.abs(
            sourceRect.y +
              sourceRect.height / 2 -
              (targetRect.y + targetRect.height / 2),
          ) > 40) ||
          (direction === TraceabilityLayoutDirection.VERTICAL &&
            Math.abs(
              sourceRect.x +
                sourceRect.width / 2 -
                (targetRect.x + targetRect.width / 2),
            ) > 40));
      const flowBias =
        minHits === 0
          ? forwardAligned
            ? -280
            : isForwardPreferred
              ? -14
              : 0
          : crossRowForward
            ? -140
            : 0;
      const subgroupEntryBias =
        preferredTargetSides?.includes(tSide) &&
        sSide === preferred.sourceHandle
          ? -360
          : 0;
      const score = manhattan + minHits * 800 + flowBias + subgroupEntryBias;

      if (score < bestScore) {
        bestScore = score;
        best = { sourceHandle: sSide, targetHandle: tSide };
      }
    }
  }

  return best;
}

/** Một cạnh của đồ thị thành edge của React Flow; cạnh thuộc vùng chọn thì chạy animation */
export function buildTraceEdge(
  edge: TraceabilityEdge,
  handles: EdgeHandles,
  inSelection: boolean,
): TraceFlowEdge {
  const strokeColor = inSelection ? EDGE_SELECTED : EDGE_STROKE;
  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    sourceHandle: handles.sourceHandle,
    targetHandle: handles.targetHandle,
    type: "labeledSmoothStep",
    label: edge.label || undefined,
    animated: inSelection,
    interactionWidth: 30,
    reconnectable: true,
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 14,
      height: 14,
      color: strokeColor,
    },
    style: {
      stroke: strokeColor,
      strokeWidth: inSelection ? 2.2 : 1.8,
      strokeDasharray: edge.isTransitive && !inSelection ? "4 4" : undefined,
    },
    zIndex: inSelection ? 40 : 30,
  };
}
