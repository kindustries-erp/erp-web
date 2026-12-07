import { describe, expect, it } from "vitest";
import {
  applySelectionToLayout,
  computeBaseTraceabilityLayout,
  computeTraceabilityLayout,
} from "./traceability.layout";
import { collectConnectedSelection } from "./traceability.layout.selection";
import { pickEdgeHandles } from "./traceability.layout.edges";
import { branchGroupNodeId } from "./traceability.groups";
import type {
  TraceabilityGraphData,
  TraceabilityNode,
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
      direction: "horizontal",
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
      direction: "horizontal",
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
      direction: "horizontal",
      allowEdit: false,
      actions,
    });
    const expanded = computeBaseTraceabilityLayout({
      graph,
      direction: "horizontal",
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
      direction: "horizontal",
      allowEdit: false,
      collapsedGroupIds: new Set([branchGroupNodeId("root")]),
      actions,
    });
    const visibleDocs = groupCollapsed.nodes.filter(
      (n) => n.type === "traceabilityNode",
    );
    expect(visibleDocs.map((n) => n.id).sort()).toEqual(["po", "root"]);
    const rootAfter = visibleDocs.find((n) => n.id === "root")!;
    expect(
      rootAfter.type === "traceabilityNode" &&
        rootAfter.data.collapsedChildrenCount,
    ).toBe(2);
  });

  it("ensures all nodes have draggable disabled", () => {
    const layout = computeTraceabilityLayout({
      graph,
      direction: "horizontal",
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
      direction: "horizontal",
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
        direction: "horizontal",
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
      direction: "horizontal",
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
    expect(pickEdgeHandles("horizontal", node(0, 0), node(400, 0))).toEqual({
      sourceHandle: "right",
      targetHandle: "left",
    });
  });

  it("connects the same stage top to bottom in horizontal layout", () => {
    expect(pickEdgeHandles("horizontal", node(0, 0), node(0, 200))).toEqual({
      sourceHandle: "bottom",
      targetHandle: "top",
    });
  });

  it("connects the same row right to left in vertical layout", () => {
    expect(pickEdgeHandles("vertical", node(300, 0), node(0, 0))).toEqual({
      sourceHandle: "left",
      targetHandle: "right",
    });
  });

  it("avoids blocked right->left handles when an intermediate node sits directly in between", () => {
    const src = { id: "s", x: 0, y: 0, width: 300, height: 180 };
    const mid = { id: "m", x: 460, y: 0, width: 300, height: 180 };
    const tgt = { id: "t", x: 920, y: 0, width: 300, height: 180 };
    const handles = pickEdgeHandles(
      "horizontal",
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
      "horizontal",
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
      "vertical",
      node(200, 300),
      node(0, 0),
      srcV,
      tgtV,
      [],
      "start",
    );
    expect(["left", "right", "bottom"]).toContain(vert.sourceHandle);
  });

  it("widens horizontal stage column and shifts downstream stages when a node expands", () => {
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
    const collapsed = computeTraceabilityLayout({
      graph: richGraph,
      direction: "horizontal",
      allowEdit: false,
      actions,
    });
    const expanded = computeTraceabilityLayout({
      graph: richGraph,
      direction: "horizontal",
      allowEdit: false,
      expandedNodeIds: new Set(["po"]),
      actions,
    });
    const collapsedRoot = collapsed.nodes.find((n) => n.id === "root")!;
    const expandedRoot = expanded.nodes.find((n) => n.id === "root")!;
    expect(expandedRoot.position.x - collapsedRoot.position.x).toBe(360);
  });
});
