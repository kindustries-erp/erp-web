import { describe, expect, it } from "vitest";
import {
  TraceabilityLayoutDirection,
  type TraceabilityGraphData,
  type TraceabilityNode,
  type TraceabilityNodeType,
} from "../types/traceability.type";
import { computeBaseTraceabilityLayout } from "./traceability.layout";
import { buildBranchGroups } from "./traceability.groups";
import {
  detachExpandedChildGroupMembers,
  SIDE_GROUP_GAP,
} from "./traceability.layout.side-groups";

const doc = (
  id: string,
  docType: TraceabilityNodeType,
  depth: number,
): TraceabilityNode => ({
  id,
  docType,
  docNo: `${docType}-${id.toUpperCase()}`,
  title: `${docType} ${id}`,
  status: "APPROVED",
  amount: 1000,
  date: "2026-10-01",
  depth,
  isCurrent: depth === 0,
  hasPermission: true,
  restricted: false,
  requiredResource: "",
});

const actions = {
  onOpenDocument: () => undefined,
  onAddLink: () => undefined,
  onUnlinkNode: () => undefined,
};

function boxOf(node: {
  position: { x: number; y: number };
  style?: { width?: unknown; height?: unknown };
}) {
  return {
    x1: node.position.x,
    y1: node.position.y,
    x2: node.position.x + Number(node.style?.width ?? 0),
    y2: node.position.y + Number(node.style?.height ?? 0),
  };
}

function boxesOverlap(
  a: { x1: number; y1: number; x2: number; y2: number },
  b: { x1: number; y1: number; x2: number; y2: number },
) {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}

describe("traceability.layout.side-groups", () => {
  const multiBranchGraph: TraceabilityGraphData = {
    rootId: "root",
    rootType: "GARAGE_CASE",
    nodes: [
      doc("root", "GARAGE_CASE", 0),
      doc("b1", "BANK_TXN", 1),
      doc("b2", "BANK_TXN", 1),
      doc("b3", "BANK_TXN", 1),
      doc("inv1", "INVOICE", 2),
      doc("gl1", "JOURNAL_ENTRY", 2),
    ],
    edges: [
      {
        id: "e1",
        source: "root",
        target: "b1",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e2",
        source: "root",
        target: "b2",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e3",
        source: "root",
        target: "b3",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e4",
        source: "b1",
        target: "inv1",
        relationType: "NET_OFF",
        isTransitive: true,
      },
      {
        id: "e5",
        source: "b3",
        target: "gl1",
        relationType: "JOURNAL_POSTED",
        isTransitive: true,
      },
    ],
    summary: {
      totalAmount: 0,
      totalNetOffAmount: 0,
      matchRatio: 0,
      directCount: 3,
      transitiveCount: 2,
    },
  };

  it("detaches expanded child group childIds from parent group while keeping anchorId in parent", () => {
    const groups = buildBranchGroups(multiBranchGraph);
    const { groups: detached, sideChildNodeIds } =
      detachExpandedChildGroupMembers(groups);

    expect(sideChildNodeIds).toEqual(new Set(["inv1", "gl1"]));

    const rootGroup = detached.find((g) => g.id === "branch-group-root")!;
    expect(rootGroup.memberIds).toEqual(["root", "b1", "b2", "b3"]);

    const b1Group = detached.find((g) => g.id === "branch-group-b1")!;
    expect(b1Group.memberIds).toEqual(["inv1"]);

    const b3Group = detached.find((g) => g.id === "branch-group-b3")!;
    expect(b3Group.memberIds).toEqual(["gl1"]);
  });

  it("places expanded child groups below parent group without nesting or overlap in VERTICAL mode", () => {
    const layout = computeBaseTraceabilityLayout({
      graph: multiBranchGraph,
      direction: TraceabilityLayoutDirection.VERTICAL,
      allowEdit: false,
      collapsedGroupIds: new Set(),
      actions,
    });

    const rootGroup = layout.nodes.find((n) => n.id === "branch-group-root")!;
    const b1Group = layout.nodes.find((n) => n.id === "branch-group-b1")!;
    const b3Group = layout.nodes.find((n) => n.id === "branch-group-b3")!;

    const rootBox = boxOf(rootGroup);
    const b1Box = boxOf(b1Group);
    const b3Box = boxOf(b3Group);

    // Hai group con nằm bên dưới group cha, cách >= SIDE_GROUP_GAP
    expect(b1Box.y1).toBeGreaterThanOrEqual(rootBox.y2 + SIDE_GROUP_GAP - 1);
    expect(b3Box.y1).toBeGreaterThanOrEqual(rootBox.y2 + SIDE_GROUP_GAP - 1);

    // Không có khung nào lồng hay đè lên nhau
    expect(boxesOverlap(rootBox, b1Box)).toBe(false);
    expect(boxesOverlap(rootBox, b3Box)).toBe(false);
    expect(boxesOverlap(b1Box, b3Box)).toBe(false);

    // Node neo (b1, b3) vẫn nằm trong phạm vi group cha
    const b1Node = layout.nodes.find((n) => n.id === "b1")!;
    expect(b1Node.position.x).toBeGreaterThanOrEqual(rootBox.x1);
    expect(b1Node.position.x).toBeLessThan(rootBox.x2);

    // Node con (inv1) nằm bên trong phạm vi group con b1
    const inv1Node = layout.nodes.find((n) => n.id === "inv1")!;
    expect(inv1Node.position.x).toBeGreaterThanOrEqual(b1Box.x1);
    expect(inv1Node.position.x).toBeLessThan(b1Box.x2);
  });

  it("places expanded child groups to the right of parent group without nesting or overlap in HORIZONTAL mode", () => {
    const layout = computeBaseTraceabilityLayout({
      graph: multiBranchGraph,
      direction: TraceabilityLayoutDirection.HORIZONTAL,
      allowEdit: false,
      collapsedGroupIds: new Set(),
      actions,
    });

    const rootGroup = layout.nodes.find((n) => n.id === "branch-group-root")!;
    const b1Group = layout.nodes.find((n) => n.id === "branch-group-b1")!;
    const b3Group = layout.nodes.find((n) => n.id === "branch-group-b3")!;

    const rootBox = boxOf(rootGroup);
    const b1Box = boxOf(b1Group);
    const b3Box = boxOf(b3Group);

    expect(b1Box.x1).toBeGreaterThanOrEqual(rootBox.x2 + SIDE_GROUP_GAP - 1);
    expect(b3Box.x1).toBeGreaterThanOrEqual(rootBox.x2 + SIDE_GROUP_GAP - 1);
    expect(boxesOverlap(rootBox, b1Box)).toBe(false);
    expect(boxesOverlap(rootBox, b3Box)).toBe(false);
    expect(boxesOverlap(b1Box, b3Box)).toBe(false);
  });
});
