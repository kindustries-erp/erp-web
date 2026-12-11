import { describe, expect, it } from "vitest";
import {
  buildBranchGroups,
  filterGraphByCollapsedGroups,
  getDefaultCollapsedGroupIds,
  resolveNodeHandleRoles,
} from "./traceability.groups";
import type {
  TraceabilityGraphData,
  TraceabilityNode,
} from "../types/traceability.type";

const node = (
  id: string,
  docType: TraceabilityNode["docType"],
  depth: number,
): TraceabilityNode => ({
  id,
  docType,
  docNo: id.toUpperCase(),
  title: `Title ${id}`,
  isCurrent: depth === 0,
  depth,
  hasPermission: true,
  restricted: false,
  requiredResource: "",
});

const makeGraph = (
  nodes: TraceabilityNode[],
  edges: TraceabilityGraphData["edges"],
): TraceabilityGraphData => ({
  rootId: "root",
  rootType: "GARAGE_CASE",
  nodes,
  edges,
  summary: {
    totalAmount: 0,
    totalNetOffAmount: 0,
    matchRatio: 0,
    directCount: 0,
    transitiveCount: 0,
  },
});

describe("resolveNodeHandleRoles", () => {
  it("assigns start, middle and end roles dynamically from graph degrees", () => {
    const graph = makeGraph(
      [
        node("root", "GARAGE_CASE", 0),
        node("inv", "INVOICE", 1),
        node("bank", "BANK_TXN", 2),
        node("solo", "JOURNAL_ENTRY", 1),
      ],
      [
        {
          id: "e1",
          source: "root",
          target: "inv",
          relationType: "CASE_ATTACHED",
          isTransitive: false,
        },
        {
          id: "e2",
          source: "inv",
          target: "bank",
          relationType: "NET_OFF",
          isTransitive: true,
        },
      ],
    );

    const roles = resolveNodeHandleRoles(graph.nodes, graph.edges);
    expect(roles.get("root")).toBe("start");
    expect(roles.get("inv")).toBe("middle");
    expect(roles.get("bank")).toBe("end");
    expect(roles.get("solo")).toBe("middle");
  });
});

describe("buildBranchGroups & filterGraphByCollapsedGroups", () => {
  const branchedGraph = makeGraph(
    [
      node("root", "GARAGE_CASE", 0),
      node("inv", "INVOICE", 1),
      node("gl", "JOURNAL_ENTRY", 2),
      node("unc", "BANK_TXN", 2),
      node("manual", "BANK_TXN", 1),
    ],
    [
      {
        id: "e-root-inv",
        source: "root",
        target: "inv",
        relationType: "CASE_ATTACHED",
        isTransitive: false,
      },
      {
        id: "e-root-manual",
        source: "root",
        target: "manual",
        relationType: "NET_OFF",
        isTransitive: false,
      },
      {
        id: "e-inv-gl",
        source: "inv",
        target: "gl",
        relationType: "JOURNAL_POSTED",
        isTransitive: true,
      },
      {
        id: "e-inv-unc",
        source: "inv",
        target: "unc",
        relationType: "NET_OFF",
        isTransitive: true,
      },
    ],
  );

  it("creates nested branch groups and defaults sub-branches (depth >= 1) to collapsed", () => {
    const groups = buildBranchGroups(branchedGraph);
    expect(groups.map((g) => g.anchorId)).toEqual(["inv", "root"]);

    const invGroup = groups.find((g) => g.anchorId === "inv")!;
    expect(invGroup.childIds.sort()).toEqual(["gl", "unc"]);

    const defaults = getDefaultCollapsedGroupIds(groups);
    expect(defaults.has(invGroup.id)).toBe(true);
    expect(defaults.has("branch-group-root")).toBe(false);
  });

  it("hides child nodes of collapsed sub-groups and records summary count on anchor", () => {
    const groups = buildBranchGroups(branchedGraph);
    const collapsed = getDefaultCollapsedGroupIds(groups);
    const filtered = filterGraphByCollapsedGroups(
      branchedGraph,
      groups,
      collapsed,
    );

    expect(filtered.graph.nodes.map((n) => n.id)).toEqual([
      "root",
      "inv",
      "manual",
    ]);
    expect(filtered.graph.edges.map((e) => e.id)).toEqual([
      "e-root-inv",
      "e-root-manual",
    ]);
    expect(filtered.collapsedByAnchor.get("inv")?.count).toBe(2);
    expect(filtered.branchByAnchor.get("root")).toEqual({
      groupId: "branch-group-root",
      count: 4,
      collapsed: false,
    });
    expect(filtered.branchByAnchor.get("inv")).toEqual({
      groupId: "branch-group-inv",
      count: 2,
      collapsed: true,
    });
    expect(filtered.visibleGroups.map((g) => g.anchorId)).toEqual(["root"]);
  });

  it("includes upstream (incoming) links and 3-level nested groups with nestLevel", () => {
    const multiLevelGraph = makeGraph(
      [
        node("root", "GARAGE_CASE", 0),
        node("inv", "INVOICE", 1),
        node("manual", "BANK_TXN", 1),
        node("po", "PURCHASE_ORDER", 2), // upstream PO -> inv
        node("gl", "JOURNAL_ENTRY", 2),
        node("sub-doc", "GOODS_RECEIPT", 3),
      ],
      [
        {
          id: "e-root-inv",
          source: "root",
          target: "inv",
          relationType: "CASE_ATTACHED",
          isTransitive: false,
        },
        {
          id: "e-root-manual",
          source: "root",
          target: "manual",
          relationType: "NET_OFF",
          isTransitive: false,
        },
        {
          id: "e-po-inv",
          source: "po",
          target: "inv",
          relationType: "INVOICED_FROM",
          isTransitive: true,
        },
        {
          id: "e-inv-gl",
          source: "inv",
          target: "gl",
          relationType: "JOURNAL_POSTED",
          isTransitive: true,
        },
        {
          id: "e-po-gr",
          source: "po",
          target: "sub-doc",
          relationType: "RECEIPT_OF",
          isTransitive: true,
        },
      ],
    );

    const groups = buildBranchGroups(multiLevelGraph);
    const rootGroup = groups.find((g) => g.anchorId === "root")!;
    const invGroup = groups.find((g) => g.anchorId === "inv")!;
    const poGroup = groups.find((g) => g.anchorId === "po")!;

    expect(rootGroup.nestLevel).toBe(0);
    expect(invGroup.nestLevel).toBe(1);
    expect(invGroup.parentGroupId).toBe("branch-group-root");
    expect(invGroup.childIds.sort()).toEqual(["gl", "po", "sub-doc"]);
    expect(poGroup.nestLevel).toBe(2);
    expect(poGroup.parentGroupId).toBe("branch-group-inv");
    expect(poGroup.childIds).toEqual(["sub-doc"]);
  });

  it("keeps shared direct links in outer group rather than hiding under sub-group", () => {
    const sharedGraph = makeGraph(
      [
        node("root", "GARAGE_CASE", 0),
        node("inv", "INVOICE", 1),
        node("sharedBank", "BANK_TXN", 1),
        node("gl", "JOURNAL_ENTRY", 2),
      ],
      [
        {
          id: "e-root-inv",
          source: "root",
          target: "inv",
          relationType: "CASE_ATTACHED",
          isTransitive: false,
        },
        {
          id: "e-root-bank",
          source: "root",
          target: "sharedBank",
          relationType: "NET_OFF",
          isTransitive: false,
        },
        {
          id: "e-inv-bank",
          source: "inv",
          target: "sharedBank",
          relationType: "NET_OFF",
          isTransitive: false,
        },
        {
          id: "e-inv-gl",
          source: "inv",
          target: "gl",
          relationType: "JOURNAL_POSTED",
          isTransitive: true,
        },
      ],
    );

    const groups = buildBranchGroups(sharedGraph);
    const invGroup = groups.find((g) => g.anchorId === "inv")!;
    expect(invGroup.childIds).toEqual(["gl"]);
  });

  it("does not create a root group for a simple 1-to-1 chain", () => {
    const chain = makeGraph(
      [node("root", "GARAGE_CASE", 0), node("inv", "INVOICE", 1)],
      [
        {
          id: "e1",
          source: "root",
          target: "inv",
          relationType: "CASE_ATTACHED",
          isTransitive: false,
        },
      ],
    );
    expect(buildBranchGroups(chain)).toEqual([]);
  });
});
