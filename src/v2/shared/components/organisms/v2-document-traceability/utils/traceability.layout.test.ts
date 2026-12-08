import { describe, expect, it } from "vitest";
import {
  applySelectionToLayout,
  computeBaseTraceabilityLayout,
  computeTraceabilityLayout,
} from "./traceability.layout";
import { collectConnectedSelection } from "./traceability.layout.selection";
import { pickEdgeHandles } from "./traceability.layout.edges";
import { branchGroupNodeId } from "./traceability.groups";
import {
  TraceabilityLayoutDirection,
  type TraceabilityGraphData,
  type TraceabilityNode,
} from "../types/traceability.type";

const doc = (
  id: string,
  docType: TraceabilityNode["docType"],
  depth = 0,
): TraceabilityNode => ({
  id,
  docType,
  docNo: id,
  title: id,
  isCurrent: id === "root",
  depth,
  hasPermission: true,
  restricted: false,
  requiredResource: "",
});

const graph: TraceabilityGraphData = {
  rootId: "root",
  rootType: "INVOICE",
  nodes: [
    doc("root", "INVOICE", 0),
    doc("bank", "BANK_TXN", 1),
    doc("po", "PURCHASE_ORDER", 1),
    doc("je", "JOURNAL_ENTRY", 1),
  ],
  edges: [
    {
      id: "e1",
      source: "root",
      target: "bank",
      relationType: "NET_OFF",
      isTransitive: false,
    },
    {
      id: "e2",
      source: "po",
      target: "root",
      relationType: "INVOICED_FROM",
      isTransitive: true,
    },
    {
      id: "e3",
      source: "root",
      target: "je",
      relationType: "JOURNAL_POSTED",
      isTransitive: false,
    },
  ],
  summary: {
    totalAmount: 0,
    totalNetOffAmount: 0,
    matchRatio: 0,
    directCount: 0,
    transitiveCount: 0,
  },
};

const actions = {};

describe("collectConnectedSelection", () => {
  it("returns an empty selection when nothing is selected", () => {
    const s = collectConnectedSelection(graph, null);
    expect(s.nodeIds.size).toBe(0);
    expect(s.edgeIds.size).toBe(0);
  });

  it("walks both directions from the selected node", () => {
    const s = collectConnectedSelection(graph, "root");
    expect([...s.nodeIds].sort()).toEqual(["bank", "je", "po", "root"]);
    expect([...s.edgeIds].sort()).toEqual(["e1", "e2", "e3"]);
  });
});

describe("computeTraceabilityLayout", () => {
  it("emits branchGroupNode for multi-branch roots and never emits stageGroupNode", () => {
    const layout = computeTraceabilityLayout({
      graph,
      direction: TraceabilityLayoutDirection.HORIZONTAL,
      allowEdit: false,
      actions,
    });
    const stageGroups = layout.nodes.filter((n) => n.type === "stageGroupNode");
    const docNodes = layout.nodes.filter((n) => n.type === "traceabilityNode");
    const branchGroups = layout.nodes.filter(
      (n) => n.type === "branchGroupNode",
    );

    expect(stageGroups).toHaveLength(0);
    expect(docNodes).toHaveLength(4);
    expect(branchGroups).toHaveLength(1);
    expect(branchGroups[0].id).toBe(branchGroupNodeId("root"));
  });

  it("assigns dynamic handle roles (start, middle, end) and obstacle data on edges", () => {
    const layout = computeTraceabilityLayout({
      graph,
      direction: TraceabilityLayoutDirection.HORIZONTAL,
      allowEdit: false,
      actions,
    });
    const po = layout.nodes.find((n) => n.id === "po");
    const root = layout.nodes.find((n) => n.id === "root");
    const bank = layout.nodes.find((n) => n.id === "bank");

    expect(po?.type === "traceabilityNode" && po.data.handleRole).toBe("start");
    expect(root?.type === "traceabilityNode" && root.data.handleRole).toBe(
      "middle",
    );
    expect(bank?.type === "traceabilityNode" && bank.data.handleRole).toBe(
      "end",
    );

    const e1 = layout.edges.find((e) => e.id === "e1");
    expect(e1?.data?.obstacles).toHaveLength(2);
  });

  it("recalculates positions when a node expands and hides children when a group collapses", () => {
    const collapsed = computeBaseTraceabilityLayout({
      graph,
      direction: TraceabilityLayoutDirection.HORIZONTAL,
      allowEdit: false,
      actions,
    });
    const expanded = computeBaseTraceabilityLayout({
      graph,
      direction: TraceabilityLayoutDirection.HORIZONTAL,
      allowEdit: false,
      expandedNodeIds: new Set(["bank"]),
      actions,
    });

    const bankCollapsed = collapsed.nodes.find((n) => n.id === "bank")!;
    const bankExpanded = expanded.nodes.find((n) => n.id === "bank")!;
    expect(
      bankExpanded.type === "traceabilityNode" && bankExpanded.data.isExpanded,
    ).toBe(true);
    expect(
      bankCollapsed.type === "traceabilityNode" &&
        bankCollapsed.data.isExpanded,
    ).toBe(false);

    const groupCollapsed = computeBaseTraceabilityLayout({
      graph,
      direction: TraceabilityLayoutDirection.HORIZONTAL,
      allowEdit: false,
      collapsedGroupIds: new Set([branchGroupNodeId("root")]),
      actions,
    });
    const visibleDocs = groupCollapsed.nodes.filter(
      (n) => n.type === "traceabilityNode",
    );
    expect(visibleDocs.map((n) => n.id)).toEqual(["root"]);
    const rootAfter = visibleDocs.find((n) => n.id === "root")!;
    expect(
      rootAfter.type === "traceabilityNode" &&
        rootAfter.data.collapsedChildrenCount,
    ).toBe(3);
  });

  it("ensures all nodes have draggable disabled", () => {
    const layout = computeTraceabilityLayout({
      graph,
      direction: TraceabilityLayoutDirection.HORIZONTAL,
      allowEdit: false,
      actions,
    });
    layout.nodes.forEach((node) => {
      expect(node.draggable).toBe(false);
    });
  });

  it("marks edges in the selection as animated and raised", () => {
    const layout = computeTraceabilityLayout({
      graph,
      direction: TraceabilityLayoutDirection.HORIZONTAL,
      allowEdit: false,
      selectedNodeId: "root",
      actions,
    });
    const e1 = layout.edges.find((e) => e.id === "e1");
    expect(e1?.animated).toBe(true);
    expect(e1?.zIndex).toBe(40);
  });

  it("returns no nodes for an empty graph", () => {
    const empty = { ...graph, nodes: [], edges: [] };
    expect(
      computeTraceabilityLayout({
        graph: empty,
        direction: TraceabilityLayoutDirection.HORIZONTAL,
        allowEdit: false,
        actions,
      }),
    ).toEqual({
      nodes: [],
      edges: [],
    });
  });

  it("applies selection to base layout without altering node coordinates", () => {
    const base = computeBaseTraceabilityLayout({
      graph,
      direction: TraceabilityLayoutDirection.HORIZONTAL,
      allowEdit: false,
      actions,
    });
    const withSelection = applySelectionToLayout(base, graph, "root");
    const rootBase = base.nodes.find((n) => n.id === "root");
    const rootSelected = withSelection.nodes.find((n) => n.id === "root");
    expect(rootSelected?.selected).toBe(true);
    expect(rootSelected?.position).toEqual(rootBase?.position);
    expect(withSelection.edges.find((e) => e.id === "e1")?.animated).toBe(true);
  });
});

describe("pickEdgeHandles", () => {
  const node = (x: number, y: number) =>
    ({ id: "n", position: { x, y } }) as never;

  it("connects different stages left to right in horizontal layout", () => {
    expect(
      pickEdgeHandles(
        TraceabilityLayoutDirection.HORIZONTAL,
        node(0, 0),
        node(400, 0),
      ),
    ).toEqual({
      sourceHandle: "right",
      targetHandle: "left",
    });
  });

  it("connects the same stage top to bottom in horizontal layout", () => {
    expect(
      pickEdgeHandles(
        TraceabilityLayoutDirection.HORIZONTAL,
        node(0, 0),
        node(0, 200),
      ),
    ).toEqual({
      sourceHandle: "bottom",
      targetHandle: "top",
    });
  });

  it("connects the same row right to left in vertical layout", () => {
    expect(
      pickEdgeHandles(
        TraceabilityLayoutDirection.VERTICAL,
        node(300, 0),
        node(0, 0),
      ),
    ).toEqual({
      sourceHandle: "left",
      targetHandle: "right",
    });
  });

  it("avoids blocked right->left handles when an intermediate node sits directly in between", () => {
    const src = { id: "s", x: 0, y: 0, width: 300, height: 180 };
    const mid = { id: "m", x: 460, y: 0, width: 300, height: 180 };
    const tgt = { id: "t", x: 920, y: 0, width: 300, height: 180 };
    const handles = pickEdgeHandles(
      TraceabilityLayoutDirection.HORIZONTAL,
      node(0, 0),
      node(920, 0),
      src,
      tgt,
      [mid],
    );
    expect(handles.sourceHandle).not.toBe("right");
    expect(handles.targetHandle).not.toBe("left");
  });

  it("forbids start node from using backward left handle in horizontal or top handle in vertical", () => {
    const srcH = { id: "s", x: 300, y: 200, width: 300, height: 180 };
    const tgtH = { id: "t", x: 0, y: 0, width: 300, height: 180 };
    const horiz = pickEdgeHandles(
      TraceabilityLayoutDirection.HORIZONTAL,
      node(300, 200),
      node(0, 0),
      srcH,
      tgtH,
      [],
      "start",
    );
    expect(["top", "right", "bottom"]).toContain(horiz.sourceHandle);

    const srcV = { id: "s", x: 200, y: 300, width: 300, height: 180 };
    const tgtV = { id: "t", x: 0, y: 0, width: 300, height: 180 };
    const vert = pickEdgeHandles(
      TraceabilityLayoutDirection.VERTICAL,
      node(200, 300),
      node(0, 0),
      srcV,
      tgtV,
      [],
      "start",
    );
    expect(["left", "right", "bottom"]).toContain(vert.sourceHandle);
  });

  it("widens sideways in horizontal mode and expands downward without widening row cards in vertical mode", () => {
    const richGraph: TraceabilityGraphData = {
      ...graph,
      nodes: [
        {
          ...doc("po", "GARAGE_CASE", 1),
          metadata: {
            doanhThu: 1000,
            chiPhi: 500,
            loiNhuan: 500,
            tienDaThanhToan: 1000,
          },
        },
        doc("root", "INVOICE", 0),
        doc("bank", "BANK_TXN", 1),
      ],
    };
    const collapsedV = computeTraceabilityLayout({
      graph: richGraph,
      direction: TraceabilityLayoutDirection.VERTICAL,
      allowEdit: false,
      actions,
    });
    const expandedV = computeTraceabilityLayout({
      graph: richGraph,
      direction: TraceabilityLayoutDirection.VERTICAL,
      allowEdit: false,
      expandedNodeIds: new Set(["po"]),
      actions,
    });
    const collapsedBankV = collapsedV.nodes.find((n) => n.id === "bank")!;
    const expandedBankV = expandedV.nodes.find((n) => n.id === "bank")!;
    expect(expandedBankV.position.y).toBeGreaterThan(collapsedBankV.position.y);

    const collapsedH = computeTraceabilityLayout({
      graph: richGraph,
      direction: TraceabilityLayoutDirection.HORIZONTAL,
      allowEdit: false,
      actions,
    });
    const expandedH = computeTraceabilityLayout({
      graph: richGraph,
      direction: TraceabilityLayoutDirection.HORIZONTAL,
      allowEdit: false,
      expandedNodeIds: new Set(["po"]),
      actions,
    });
    const collapsedRootH = collapsedH.nodes.find((n) => n.id === "root")!;
    const expandedRootH = expandedH.nodes.find((n) => n.id === "root")!;
    expect(expandedRootH.position.x - collapsedRootH.position.x).toBe(360);
  });

  it("assigns ascending zIndex by nestLevel and keeps sibling nodes outside expanded child group bounds", () => {
    const nestedGraph: TraceabilityGraphData = {
      rootId: "root",
      rootType: "GARAGE_CASE",
      nodes: [
        doc("root", "GARAGE_CASE", 0),
        doc("inv1", "INVOICE", 1),
        doc("inv2", "INVOICE", 1),
        doc("gl1", "JOURNAL_ENTRY", 2),
      ],
      edges: [
        {
          id: "e1",
          source: "root",
          target: "inv1",
          relationType: "CASE_ATTACHED",
          isTransitive: false,
        },
        {
          id: "e2",
          source: "root",
          target: "inv2",
          relationType: "CASE_ATTACHED",
          isTransitive: false,
        },
        {
          id: "e3",
          source: "inv1",
          target: "gl1",
          relationType: "JOURNAL_POSTED",
          isTransitive: true,
        },
      ],
      summary: {
        totalAmount: 0,
        totalNetOffAmount: 0,
        matchRatio: 0,
        directCount: 2,
        transitiveCount: 1,
      },
    };

    const layout = computeBaseTraceabilityLayout({
      graph: nestedGraph,
      direction: TraceabilityLayoutDirection.HORIZONTAL,
      allowEdit: false,
      collapsedGroupIds: new Set(),
      actions,
    });

    const rootGroup = layout.nodes.find((n) => n.id === "branch-group-root")!;
    const invGroup = layout.nodes.find((n) => n.id === "branch-group-inv1")!;
    const inv1Node = layout.nodes.find((n) => n.id === "inv1")!;
    const inv2Node = layout.nodes.find((n) => n.id === "inv2")!;

    expect(rootGroup.zIndex).toBe(1);
    expect(invGroup.zIndex).toBe(2);
    expect(
      inv1Node.type === "traceabilityNode" && inv1Node.data.branchLinksCount,
    ).toBe(1);
    expect(
      inv1Node.type === "traceabilityNode" && inv1Node.data.isBranchCollapsed,
    ).toBe(false);

    // Sibling node outside child group sits below the child group's bottom edge
    const invGroupBottom =
      invGroup.position.y + Number(invGroup.style?.height ?? 0);
    expect(inv2Node.position.y).toBeGreaterThanOrEqual(invGroupBottom);
  });

  it("prevents expanded child subgroup (like GR-PDV2610-0001 with 656 -> 1132jOPA) from overlapping any outside sibling node", () => {
    const caseGraph: TraceabilityGraphData = {
      rootId: "root",
      rootType: "GARAGE_CASE",
      nodes: [
        doc("root", "GARAGE_CASE", 0),
        doc("b1", "BANK_TXN", 1),
        doc("b2", "BANK_TXN", 1),
        doc("b3", "BANK_TXN", 1),
        doc("b4", "BANK_TXN", 1),
        doc("inv656", "INVOICE", 2),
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
          isTransitive: true,
        },
        {
          id: "e4",
          source: "root",
          target: "b4",
          relationType: "NET_OFF",
          isTransitive: false,
        },
        {
          id: "e5",
          source: "inv656",
          target: "b3",
          relationType: "NET_OFF",
          isTransitive: true,
        },
      ],
      summary: {
        totalAmount: 0,
        totalNetOffAmount: 0,
        matchRatio: 0,
        directCount: 4,
        transitiveCount: 1,
      },
    };

    const layout = computeBaseTraceabilityLayout({
      graph: caseGraph,
      direction: TraceabilityLayoutDirection.HORIZONTAL,
      allowEdit: false,
      collapsedGroupIds: new Set(),
      actions,
    });

    const subGroup = layout.nodes.find((n) => n.id === "branch-group-b3")!;
    const gx1 = subGroup.position.x;
    const gy1 = subGroup.position.y;
    const gx2 = gx1 + Number(subGroup.style?.width ?? 0);
    const gy2 = gy1 + Number(subGroup.style?.height ?? 0);

    for (const n of layout.nodes) {
      if (n.type !== "traceabilityNode" || n.id === "b3" || n.id === "inv656")
        continue;
      const nx1 = n.position.x;
      const ny1 = n.position.y;
      const nx2 = nx1 + 300;
      const ny2 = ny1 + 178;
      const overlaps = nx2 > gx1 && nx1 < gx2 && ny2 > gy1 && ny1 < gy2;
      expect(overlaps).toBe(false);
    }

    const e3 = layout.edges.find((e) => e.id === "e3")!;
    expect(["top", "bottom"]).toContain(e3.targetHandle);
    const guard = e3.data?.obstacles?.find(
      (o) => o.id === "branch-group-b3-guard",
    );
    expect(guard).toBeDefined();
    expect(guard!.x).toBe(gx1);
    expect(guard!.y).toBe(gy1);
  });

  it("wraps external edge outside nested subgroup and enters left/right in vertical mode (GR-PDV2610-0001 case)", () => {
    const caseGraph: TraceabilityGraphData = {
      rootId: "root",
      rootType: "GARAGE_CASE",
      nodes: [
        doc("root", "GARAGE_CASE", 0),
        doc("b1", "BANK_TXN", 1),
        doc("b2", "BANK_TXN", 1),
        doc("b3", "BANK_TXN", 1),
        doc("b4", "BANK_TXN", 1),
        doc("inv656", "INVOICE", 2),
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
          isTransitive: true,
        },
        {
          id: "e4",
          source: "root",
          target: "b4",
          relationType: "NET_OFF",
          isTransitive: false,
        },
        {
          id: "e5",
          source: "inv656",
          target: "b3",
          relationType: "NET_OFF",
          isTransitive: true,
        },
      ],
      summary: {
        totalAmount: 0,
        totalNetOffAmount: 0,
        matchRatio: 0,
        directCount: 4,
        transitiveCount: 1,
      },
    };

    const layout = computeBaseTraceabilityLayout({
      graph: caseGraph,
      direction: TraceabilityLayoutDirection.VERTICAL,
      allowEdit: false,
      collapsedGroupIds: new Set(),
      actions,
    });

    const subGroup = layout.nodes.find((n) => n.id === "branch-group-b3")!;
    const gx1 = subGroup.position.x;
    const gy1 = subGroup.position.y;
    const gWidth = Number(subGroup.style?.width ?? 0);
    const gx2 = gx1 + gWidth;
    const gy2 = gy1 + Number(subGroup.style?.height ?? 0);

    // Subgroup width must be >= 440px so header badges never wrap
    expect(gWidth).toBeGreaterThanOrEqual(440);

    for (const n of layout.nodes) {
      if (n.type !== "traceabilityNode" || n.id === "b3" || n.id === "inv656")
        continue;
      const nx1 = n.position.x;
      const ny1 = n.position.y;
      const nx2 = nx1 + 300;
      const ny2 = ny1 + 178;
      const overlaps = nx2 > gx1 && nx1 < gx2 && ny2 > gy1 && ny1 < gy2;
      expect(overlaps).toBe(false);
    }

    const e3 = layout.edges.find((e) => e.id === "e3")!;
    expect(e3.sourceHandle).toBe("bottom");
    expect(["left", "right"]).toContain(e3.targetHandle);
    const guard = e3.data?.obstacles?.find(
      (o) => o.id === "branch-group-b3-guard",
    );
    expect(guard).toBeDefined();
    expect(guard!.x).toBe(gx1);
    expect(guard!.y).toBe(gy1);
  });
});
