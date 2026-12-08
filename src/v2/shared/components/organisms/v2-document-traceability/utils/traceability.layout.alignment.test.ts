import { describe, expect, it } from "vitest";
import {
  computeAlignedStagePositions,
  HORIZONTAL_METRICS,
} from "./traceability.layout.alignment";
import type { StageNodeGroup } from "./traceability.layout.barycenter";
import {
  TraceabilityLayoutDirection,
  type TraceabilityEdge,
  type TraceabilityNode,
} from "../types/traceability.type";

const makeNode = (id: string): TraceabilityNode => ({
  id,
  docType: "INVOICE",
  docNo: id,
  title: id,
  isCurrent: false,
  depth: 0,
  hasPermission: true,
  restricted: false,
  requiredResource: "",
});

describe("computeAlignedStagePositions", () => {
  it("aligns 1-1 connected nodes on the exact same Y in horizontal mode", () => {
    // Stage 0: [A (0), B (1)] => A is at headerHeight (48), B is at 48 + 185 = 233
    // Stage 1: [C] connects to B
    const stages: StageNodeGroup[] = [
      { stageKey: "ORDER_STOCK", nodes: [makeNode("A"), makeNode("B")] },
      { stageKey: "INVOICE", nodes: [makeNode("C")] },
    ];
    const edges: TraceabilityEdge[] = [
      {
        id: "e1",
        source: "B",
        target: "C",
        relationType: "NET_OFF",
        isTransitive: false,
      },
    ];

    const result = computeAlignedStagePositions(
      stages,
      edges,
      TraceabilityLayoutDirection.HORIZONTAL,
    );
    const posB = result.nodePositions.get("B")!;
    const posC = result.nodePositions.get("C")!;

    expect(posB.y).toBe(
      HORIZONTAL_METRICS.headerHeight + HORIZONTAL_METRICS.rowGap,
    );
    // C should align exactly to B's Y coordinate!
    expect(posC.y).toBe(posB.y);
  });

  it("places multi-parent node at the average Y of parents", () => {
    // Stage 0: A (48), B (233)
    // Stage 1: X connects to both A and B => targetY = (48 + 233) / 2 = 140.5
    const stages: StageNodeGroup[] = [
      { stageKey: "ORDER_STOCK", nodes: [makeNode("A"), makeNode("B")] },
      { stageKey: "INVOICE", nodes: [makeNode("X")] },
    ];
    const edges: TraceabilityEdge[] = [
      {
        id: "e1",
        source: "A",
        target: "X",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e2",
        source: "B",
        target: "X",
        relationType: "NET_OFF",
        isTransitive: false,
      },
    ];

    const result = computeAlignedStagePositions(
      stages,
      edges,
      TraceabilityLayoutDirection.HORIZONTAL,
    );
    const posA = result.nodePositions.get("A")!;
    const posB = result.nodePositions.get("B")!;
    const posX = result.nodePositions.get("X")!;

    expect(posX.y).toBe((posA.y + posB.y) / 2);
  });

  it("prevents collisions by pushing subsequent nodes down", () => {
    // Stage 0: [A] at 48
    // Stage 1: [X, Y]. Both connect to A. Target Y for both is 48.
    // X will take 48, Y must be pushed down to at least 48 + rowGap (233)
    const stages: StageNodeGroup[] = [
      { stageKey: "ORDER_STOCK", nodes: [makeNode("A")] },
      { stageKey: "INVOICE", nodes: [makeNode("X"), makeNode("Y")] },
    ];
    const edges: TraceabilityEdge[] = [
      {
        id: "e1",
        source: "A",
        target: "X",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e2",
        source: "A",
        target: "Y",
        relationType: "NET_OFF",
        isTransitive: false,
      },
    ];

    const result = computeAlignedStagePositions(
      stages,
      edges,
      TraceabilityLayoutDirection.HORIZONTAL,
    );
    const posX = result.nodePositions.get("X")!;
    const posY = result.nodePositions.get("Y")!;

    expect(posX.y).toBe(HORIZONTAL_METRICS.headerHeight);
    expect(posY.y).toBeGreaterThanOrEqual(posX.y + HORIZONTAL_METRICS.rowGap);
  });

  it("dynamically sizes stage height to accommodate nodes positioned lower down", () => {
    const stages: StageNodeGroup[] = [
      { stageKey: "ORDER_STOCK", nodes: [makeNode("A"), makeNode("B")] },
      { stageKey: "INVOICE", nodes: [makeNode("C")] },
    ];
    const edges: TraceabilityEdge[] = [
      {
        id: "e1",
        source: "B",
        target: "C",
        relationType: "NET_OFF",
        isTransitive: false,
      },
    ];

    const result = computeAlignedStagePositions(
      stages,
      edges,
      TraceabilityLayoutDirection.HORIZONTAL,
    );
    const dimStage1 = result.stageDimensions.get("INVOICE")!;
    const posC = result.nodePositions.get("C")!;

    // Stage frame must comfortably contain node C
    expect(dimStage1.height).toBeGreaterThan(posC.y);
  });

  it("aligns middle single invoice and order nodes with multi-payment downstream (GR-PDV2610-0043 case)", () => {
    // Stage 0: [RO] (1 node)
    // Stage 1: [INV] (1 node, connected to RO)
    // Stage 2: [P1, P2, P3, P4] (4 nodes, connected to RO / INV)
    const stages: StageNodeGroup[] = [
      { stageKey: "ORDER_STOCK", nodes: [makeNode("RO")] },
      { stageKey: "INVOICE", nodes: [makeNode("INV")] },
      {
        stageKey: "PAYMENT",
        nodes: [makeNode("P1"), makeNode("P2"), makeNode("P3"), makeNode("P4")],
      },
    ];
    const edges: TraceabilityEdge[] = [
      {
        id: "e1",
        source: "RO",
        target: "INV",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e2",
        source: "INV",
        target: "P1",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e3",
        source: "RO",
        target: "P2",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e4",
        source: "RO",
        target: "P3",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e5",
        source: "RO",
        target: "P4",
        relationType: "NET_OFF",
        isTransitive: false,
      },
    ];

    const result = computeAlignedStagePositions(
      stages,
      edges,
      TraceabilityLayoutDirection.HORIZONTAL,
    );
    const posRO = result.nodePositions.get("RO")!;
    const posINV = result.nodePositions.get("INV")!;
    const posP1 = result.nodePositions.get("P1")!;
    const posP2 = result.nodePositions.get("P2")!;
    const posP3 = result.nodePositions.get("P3")!;
    const posP4 = result.nodePositions.get("P4")!;

    // RO and INV must align exactly on the same Y coordinate (straight horizontal line)
    expect(posRO.y).toBe(posINV.y);
    // Both must be centered relative to the 4 payments (span from 0 to 540 -> center at 270)
    expect(posRO.y).toBe(270);
    expect(posP1.y).toBe(0);
    expect(posP2.y).toBe(180);
    expect(posP3.y).toBe(360);
    expect(posP4.y).toBe(540);
  });

  it("pushes lower nodes down when an expanded node exceeds default row gap", () => {
    const stages: StageNodeGroup[] = [
      { stageKey: "ORDER_STOCK", nodes: [makeNode("A")] },
      { stageKey: "INVOICE", nodes: [makeNode("X"), makeNode("Y")] },
    ];
    const edges: TraceabilityEdge[] = [
      {
        id: "e1",
        source: "A",
        target: "X",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e2",
        source: "A",
        target: "Y",
        relationType: "NET_OFF",
        isTransitive: false,
      },
    ];
    const nodeHeights = new Map([
      ["A", 178],
      ["X", 320],
      ["Y", 178],
    ]);

    const result = computeAlignedStagePositions(
      stages,
      edges,
      TraceabilityLayoutDirection.HORIZONTAL,
      nodeHeights,
    );
    const posX = result.nodePositions.get("X")!;
    const posY = result.nodePositions.get("Y")!;

    expect(posY.y - posX.y).toBeGreaterThanOrEqual(
      320 + HORIZONTAL_METRICS.nodeGapY,
    );
  });

  it("aligns a single intermediate node without upstream (like 656) to its downstream child in a multi-node stage", () => {
    const stages: StageNodeGroup[] = [
      { stageKey: "ORDER_STOCK", nodes: [makeNode("RO")] },
      { stageKey: "INVOICE", nodes: [makeNode("INV")] },
      {
        stageKey: "PAYMENT",
        nodes: [makeNode("P1"), makeNode("P2"), makeNode("P3")],
      },
    ];
    const edges: TraceabilityEdge[] = [
      {
        id: "e1",
        source: "RO",
        target: "P1",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e2",
        source: "RO",
        target: "P2",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e3",
        source: "RO",
        target: "P3",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e4",
        source: "INV",
        target: "P2",
        relationType: "NET_OFF",
        isTransitive: true,
      },
    ];

    const result = computeAlignedStagePositions(
      stages,
      edges,
      TraceabilityLayoutDirection.HORIZONTAL,
    );
    expect(result.nodePositions.get("INV")!.y).toBe(
      result.nodePositions.get("P2")!.y,
    );
  });

  it("center-aligns vertical nodes even when parent is wider (expanded) than child", () => {
    const stages: StageNodeGroup[] = [
      { stageKey: "ORDER_STOCK", nodes: [makeNode("RO")] },
      { stageKey: "PAYMENT", nodes: [makeNode("P1")] },
    ];
    const edges: TraceabilityEdge[] = [
      {
        id: "e1",
        source: "RO",
        target: "P1",
        relationType: "NET_OFF",
        isTransitive: false,
      },
    ];
    const nodeWidths = new Map([
      ["RO", 660],
      ["P1", 300],
    ]);

    const result = computeAlignedStagePositions(
      stages,
      edges,
      TraceabilityLayoutDirection.VERTICAL,
      undefined,
      nodeWidths,
    );
    const posRO = result.nodePositions.get("RO")!;
    const posP1 = result.nodePositions.get("P1")!;

    expect(posRO.x + 660 / 2).toBe(posP1.x + 300 / 2);
  });

  it("aligns multi-node intermediate stage nodes over their respective downstream children in vertical mode", () => {
    const stages: StageNodeGroup[] = [
      { stageKey: "ORDER_STOCK", nodes: [makeNode("RO")] },
      { stageKey: "INVOICE", nodes: [makeNode("INV1"), makeNode("INV2")] },
      {
        stageKey: "PAYMENT",
        nodes: [makeNode("P1"), makeNode("P2"), makeNode("P3"), makeNode("P4")],
      },
    ];
    const edges: TraceabilityEdge[] = [
      {
        id: "e1",
        source: "RO",
        target: "P1",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e2",
        source: "RO",
        target: "P2",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e3",
        source: "RO",
        target: "P3",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e4",
        source: "RO",
        target: "P4",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e5",
        source: "INV2",
        target: "P4",
        relationType: "NET_OFF",
        isTransitive: true,
      },
    ];

    const result = computeAlignedStagePositions(
      stages,
      edges,
      TraceabilityLayoutDirection.VERTICAL,
    );
    const posINV2 = result.nodePositions.get("INV2")!;
    const posP4 = result.nodePositions.get("P4")!;

    expect(posINV2.x).toBe(posP4.x);
  });
});
