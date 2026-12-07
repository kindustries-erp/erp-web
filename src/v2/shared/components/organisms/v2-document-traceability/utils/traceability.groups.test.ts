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
    expect(filtered.visibleGroups.map((g) => g.anchorId)).toEqual(["root"]);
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
