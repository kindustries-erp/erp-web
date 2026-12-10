import type { TraceabilityStageKey } from "../types/traceability.type";
import type { TraceabilityBranchGroup } from "./traceability.groups";
import type { StageNodeGroup } from "./traceability.layout.barycenter";
import {
  buildNestedGroupOwnerMap,
  GROUP_PAD_BOTTOM,
  GROUP_PAD_TOP,
} from "./traceability.layout.groups";
import { CARD_WIDTH } from "./traceability.layout.placement";

export const HORIZONTAL_METRICS = {
  columnWidth: 300,
  headerHeight: 0,
  rowGap: 180,
  nodeGapY: 76,
  defaultNodeHeight: 140,
  minColumnHeight: 220,
  bottomPadding: 24,
};

export function buildDownstreamMap(
  upstream: Map<string, string[]>,
): Map<string, string[]> {
  const downstream = new Map<string, string[]>();
  upstream.forEach((parents, child) =>
    parents.forEach((p) => {
      const list = downstream.get(p) ?? [];
      list.push(child);
      downstream.set(p, list);
    }),
  );
  return downstream;
}

export function alignHorizontal(
  stages: StageNodeGroup[],
  upstream: Map<string, string[]>,
  positions: Map<string, { x: number; y: number }>,
  dimensions: Map<TraceabilityStageKey, { width: number; height: number }>,
  nodeHeights?: Map<string, number>,
  nodeWidths?: Map<string, number>,
  visibleGroups?: TraceabilityBranchGroup[],
  minimalist = false,
) {
  const {
    columnWidth,
    headerHeight,
    rowGap,
    nodeGapY,
    defaultNodeHeight,
    minColumnHeight,
    bottomPadding,
  } = minimalist
    ? {
        columnWidth: 190,
        headerHeight: 0,
        rowGap: 78,
        nodeGapY: 18,
        defaultNodeHeight: 62,
        minColumnHeight: 80,
        bottomPadding: 12,
      }
    : HORIZONTAL_METRICS;
  const nestedOwners = buildNestedGroupOwnerMap(visibleGroups ?? []);
  const widthOf = (nodeId: string) => nodeWidths?.get(nodeId) ?? CARD_WIDTH;
  const stepAfter = (nodeId: string, nextNodeId?: string) => {
    const h = nodeHeights?.get(nodeId);
    const base = h !== undefined ? Math.max(rowGap, h + nodeGapY) : rowGap;
    if (!nextNodeId) return base;
    const prevOwner = nestedOwners.get(nodeId);
    const nextOwner = nestedOwners.get(nextNodeId);
    if (prevOwner !== nextOwner && (prevOwner || nextOwner)) {
      return Math.max(
        base,
        (h ?? defaultNodeHeight) + GROUP_PAD_TOP + GROUP_PAD_BOTTOM + 24,
      );
    }
    return base;
  };
  const heightOf = (nodeId: string) =>
    nodeHeights?.get(nodeId) ?? defaultNodeHeight;

  const stageWidths = new Map<TraceabilityStageKey, number>();
  stages.forEach((stage) => {
    const maxW = stage.nodes.reduce(
      (acc, n) => Math.max(acc, widthOf(n.id)),
      columnWidth,
    );
    stageWidths.set(stage.stageKey, maxW);
  });

  const maxDocs = Math.max(1, ...stages.map((s) => s.nodes.length));
  const maxContentHeight = (maxDocs - 1) * rowGap;

  stages.forEach((stage) => {
    const docs = stage.nodes;
    const stageW = stageWidths.get(stage.stageKey) ?? columnWidth;
    if (docs.length === 0) {
      dimensions.set(stage.stageKey, {
        width: stageW,
        height: minColumnHeight,
      });
      return;
    }

    const stageHeight = (docs.length - 1) * rowGap;
    const defaultStageOffsetY = (maxContentHeight - stageHeight) / 2;

    const targetYs = docs.map((doc, idx) => {
      const parents = upstream.get(doc.id)?.filter((p) => positions.has(p));
      if (parents && parents.length > 0) {
        return (
          parents.reduce((acc, p) => acc + positions.get(p)!.y, 0) /
          parents.length
        );
      }
      return headerHeight + defaultStageOffsetY + idx * rowGap;
    });

    const ys = [...targetYs];
    for (let i = 0; i < ys.length - 1; i++) {
      const minStep = stepAfter(docs[i].id, docs[i + 1].id);
      if (ys[i + 1] < ys[i] + minStep) {
        ys[i + 1] = ys[i] + minStep;
      }
    }

    const currentSpanCenter = (ys[0] + ys[ys.length - 1]) / 2;
    const desiredCenter = targetYs.reduce((a, b) => a + b, 0) / targetYs.length;
    const shift = desiredCenter - currentSpanCenter;
    const shiftedYs = ys.map((y) => y + shift);

    const minAllowedY = headerHeight;
    const finalShift =
      shiftedYs[0] < minAllowedY ? minAllowedY - shiftedYs[0] : 0;
    const finalYs = shiftedYs.map((y) => y + finalShift);

    docs.forEach((doc, idx) =>
      positions.set(doc.id, {
        x: (stageW - widthOf(doc.id)) / 2,
        y: finalYs[idx],
      }),
    );
  });

  // Backward pass: đảm bảo các cặp node 1-1 giữa các stage liên tiếp luôn cùng hàng Y
  const downstream = buildDownstreamMap(upstream);
  for (let s = stages.length - 2; s >= 0; s--) {
    const docs = stages[s].nodes;
    if (docs.length === 1) {
      const parentId = docs[0].id;
      const children = downstream
        .get(parentId)
        ?.filter((c) => positions.has(c));
      const nextStageDocs = stages[s + 1]?.nodes;

      if (
        nextStageDocs &&
        nextStageDocs.length === 1 &&
        children &&
        children.includes(nextStageDocs[0].id)
      ) {
        const nextId = nextStageDocs[0].id;
        const curPos = positions.get(parentId)!;
        const nextPos = positions.get(nextId)!;
        const midY = (curPos.y + nextPos.y) / 2;
        positions.set(parentId, { x: curPos.x, y: midY });
        positions.set(nextId, { x: nextPos.x, y: midY });
      } else if (
        children &&
        (children.length > 1 ||
          (children.length === 1 &&
            (upstream.get(parentId)?.length ?? 0) === 0))
      ) {
        const curPos = positions.get(parentId)!;
        const avgY =
          children.reduce((acc, c) => acc + positions.get(c)!.y, 0) /
          children.length;
        positions.set(parentId, {
          x: curPos.x,
          y: Math.max(headerHeight, avgY),
        });
      }
    }
  }

  // Đồng bộ chiều cao các cột swimlane theo chiều cao thực tế của node
  let maxHeight = minColumnHeight;
  stages.forEach((stage) => {
    let maxBottom = 0;
    stage.nodes.forEach((doc) => {
      const p = positions.get(doc.id);
      if (!p) return;
      const bottom = p.y + heightOf(doc.id);
      if (bottom > maxBottom) maxBottom = bottom;
    });
    const h = Math.max(minColumnHeight, maxBottom + bottomPadding);
    if (h > maxHeight) maxHeight = h;
  });
  stages.forEach((stage) =>
    dimensions.set(stage.stageKey, {
      width: stageWidths.get(stage.stageKey) ?? columnWidth,
      height: maxHeight,
    }),
  );
}
