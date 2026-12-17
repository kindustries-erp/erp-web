import type { TraceabilityStageKey } from "../types/traceability.type";
import type { TraceabilityBranchGroup } from "./traceability.groups";
import type { StageNodeGroup } from "./traceability.layout.barycenter";
import {
  buildNestedGroupOwnerMap,
  GROUP_PAD_X,
  MIN_NESTED_GROUP_WIDTH,
} from "./traceability.layout.groups";
import { CARD_WIDTH } from "./traceability.layout.placement";
import { buildDownstreamMap } from "./traceability.layout.alignment.horizontal";

export const VERTICAL_METRICS = {
  minRowWidth: 780,
  rowHeight: 190,
  cardGap: 48,
  subgroupCorridorGap: 40,
  headerHeight: 20,
  edgePadding: 20,
  bottomPadding: 28,
};

export function alignVertical(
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
    minRowWidth,
    rowHeight,
    cardGap,
    subgroupCorridorGap,
    headerHeight,
    edgePadding,
    bottomPadding,
  } = minimalist
    ? {
        minRowWidth: 400,
        rowHeight: 74,
        cardGap: 24,
        subgroupCorridorGap: 24,
        headerHeight: 12,
        edgePadding: 12,
        bottomPadding: 14,
      }
    : VERTICAL_METRICS;
  const nestedOwners = buildNestedGroupOwnerMap(visibleGroups ?? []);
  const nodeY = headerHeight + 8;
  const widthOf = (nodeId: string) => nodeWidths?.get(nodeId) ?? CARD_WIDTH;

  const nestedBoxWidths = new Map<string, number>();
  for (const group of visibleGroups ?? []) {
    if (group.nestLevel < 1) continue;
    const maxMemberW = group.memberIds.reduce(
      (acc, id) => Math.max(acc, widthOf(id)),
      CARD_WIDTH,
    );
    nestedBoxWidths.set(
      group.id,
      Math.max(MIN_NESTED_GROUP_WIDTH, maxMemberW + GROUP_PAD_X * 2),
    );
  }

  const halfExtentOf = (nodeId: string) => {
    const owner = nestedOwners.get(nodeId);
    const cardHalf = widthOf(nodeId) / 2;
    if (!owner) return cardHalf;
    return Math.max(
      cardHalf,
      (nestedBoxWidths.get(owner) ?? MIN_NESTED_GROUP_WIDTH) / 2,
    );
  };

  const centerStepBetween = (leftId: string, rightId: string) => {
    const ownerA = nestedOwners.get(leftId);
    const ownerB = nestedOwners.get(rightId);
    if (ownerA !== ownerB && (ownerA || ownerB)) {
      return (
        halfExtentOf(leftId) +
        halfExtentOf(rightId) +
        Math.max(cardGap, subgroupCorridorGap)
      );
    }
    return widthOf(leftId) / 2 + widthOf(rightId) / 2 + cardGap;
  };

  const computeDefaultCenterSpan = (docs: StageNodeGroup["nodes"]) => {
    if (docs.length === 0) return 0;
    let span = 0;
    for (let i = 0; i < docs.length - 1; i++) {
      span += centerStepBetween(docs[i].id, docs[i + 1].id);
    }
    return span;
  };

  const maxCenterSpan = Math.max(
    0,
    ...stages.map((s) => computeDefaultCenterSpan(s.nodes)),
  );
  const centerOf = (nodeId: string) => {
    const p = positions.get(nodeId);
    return p ? p.x + widthOf(nodeId) / 2 : 0;
  };

  stages.forEach((stage) => {
    const docs = stage.nodes;
    if (docs.length === 0) {
      dimensions.set(stage.stageKey, { width: minRowWidth, height: rowHeight });
      return;
    }

    const stageSpan = computeDefaultCenterSpan(docs);
    const defaultOffsetX = (maxCenterSpan - stageSpan) / 2;
    const defaultCenters: number[] = [];
    let cursor = edgePadding + halfExtentOf(docs[0].id) + defaultOffsetX;
    for (let i = 0; i < docs.length; i++) {
      defaultCenters.push(cursor);
      if (i < docs.length - 1) {
        cursor += centerStepBetween(docs[i].id, docs[i + 1].id);
      }
    }

    const targetCenters = docs.map((doc, idx) => {
      const parents = upstream.get(doc.id)?.filter((p) => positions.has(p));
      if (parents && parents.length > 0) {
        return (
          parents.reduce((acc, p) => acc + centerOf(p), 0) / parents.length
        );
      }
      return defaultCenters[idx];
    });

    const centers = [...targetCenters];
    for (let i = 0; i < centers.length - 1; i++) {
      const minStep = centerStepBetween(docs[i].id, docs[i + 1].id);
      if (centers[i + 1] < centers[i] + minStep) {
        centers[i + 1] = centers[i] + minStep;
      }
    }

    const currentSpanCenter = (centers[0] + centers[centers.length - 1]) / 2;
    const desiredCenter =
      targetCenters.reduce((a, b) => a + b, 0) / targetCenters.length;
    const shift = desiredCenter - currentSpanCenter;
    const shifted = centers.map((c) => c + shift);

    const minAllowedCenter = edgePadding + halfExtentOf(docs[0].id);
    const finalShift =
      shifted[0] < minAllowedCenter ? minAllowedCenter - shifted[0] : 0;
    const finalCenters = shifted.map((c) => c + finalShift);

    docs.forEach((doc, idx) =>
      positions.set(doc.id, {
        x: finalCenters[idx] - widthOf(doc.id) / 2,
        y: nodeY,
      }),
    );
  });

  // Backward pass: căn tâm node cha/trung gian thẳng hàng với các node con phía dưới
  const downstream = buildDownstreamMap(upstream);
  for (let s = stages.length - 2; s >= 0; s--) {
    const docs = stages[s].nodes;
    if (docs.length === 0) continue;

    if (docs.length === 1) {
      const parentId = docs[0].id;
      const children = downstream
        .get(parentId)
        ?.filter((c) => positions.has(c));
      const nextStageDocs = stages[s + 1]?.nodes;
      const minCenter = edgePadding + halfExtentOf(parentId);

      if (
        nextStageDocs &&
        nextStageDocs.length === 1 &&
        children &&
        children.includes(nextStageDocs[0].id)
      ) {
        const nextId = nextStageDocs[0].id;
        const midCenter = Math.max(
          minCenter,
          edgePadding + halfExtentOf(nextId),
          (centerOf(parentId) + centerOf(nextId)) / 2,
        );
        positions.set(parentId, {
          x: midCenter - widthOf(parentId) / 2,
          y: nodeY,
        });
        positions.set(nextId, {
          x: midCenter - widthOf(nextId) / 2,
          y: nodeY,
        });
      } else if (
        children &&
        (children.length > 1 ||
          (children.length === 1 &&
            (upstream.get(parentId)?.length ?? 0) === 0))
      ) {
        const avgCenter =
          children.reduce((acc, c) => acc + centerOf(c), 0) / children.length;
        const clampedCenter = Math.max(minCenter, avgCenter);
        positions.set(parentId, {
          x: clampedCenter - widthOf(parentId) / 2,
          y: nodeY,
        });
      }
      continue;
    }

    // Multi-node stage: kéo các node có nhánh con độc lập về tâm các con mà không chồng lấn
    const desired = docs.map((doc) => {
      const cur = centerOf(doc.id);
      const children = downstream.get(doc.id)?.filter((c) => positions.has(c));
      if (!children || children.length === 0) return cur;
      const hasUpstream = (upstream.get(doc.id)?.length ?? 0) > 0;
      if (hasUpstream && children.length === 1) return cur;
      return (
        children.reduce((acc, c) => acc + centerOf(c), 0) / children.length
      );
    });
    const minFirst = edgePadding + halfExtentOf(docs[0].id);
    if (desired[0] < minFirst) desired[0] = minFirst;
    for (let i = 0; i < desired.length - 1; i++) {
      const minStep = centerStepBetween(docs[i].id, docs[i + 1].id);
      if (desired[i + 1] < desired[i] + minStep) {
        desired[i + 1] = desired[i] + minStep;
      }
    }
    docs.forEach((doc, idx) =>
      positions.set(doc.id, {
        x: desired[idx] - widthOf(doc.id) / 2,
        y: nodeY,
      }),
    );
  }

  let maxWidth = minRowWidth;
  stages.forEach((stage) => {
    let stageRight = 0;
    stage.nodes.forEach((doc) => {
      const p = positions.get(doc.id);
      if (p) {
        const right = p.x + widthOf(doc.id) / 2 + halfExtentOf(doc.id);
        if (right > stageRight) stageRight = right;
      }
    });
    const w = Math.max(minRowWidth, stageRight + edgePadding);
    if (w > maxWidth) maxWidth = w;
  });
  stages.forEach((stage) => {
    let stageMaxH = 0;
    stage.nodes.forEach((doc) => {
      const h = nodeHeights?.get(doc.id) ?? 0;
      if (h > stageMaxH) stageMaxH = h;
    });
    const height = Math.max(rowHeight, nodeY + stageMaxH + bottomPadding);
    dimensions.set(stage.stageKey, { width: maxWidth, height });
  });
}
