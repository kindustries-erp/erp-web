import type {
  TraceabilityEdge,
  TraceabilityGraphData,
  TraceabilityNode,
  TraceabilityNodeType,
} from "../types/traceability.type";
import type { NodeHandleRole } from "../types/traceability.flow.type";

export interface TraceabilityBranchGroup {
  id: string;
  anchorId: string;
  anchorDocNo: string;
  anchorTitle: string;
  anchorDocType: TraceabilityNodeType;
  anchorDepth: number;
  /** Cấp lồng của khung nhóm: 0 là khung ngoài cùng, 1 là nhóm con, 2+ là nhóm cháu */
  nestLevel: number;
  /** Id khung nhóm cha trực tiếp (nếu lồng bên trong một nhóm khác) */
  parentGroupId?: string;
  /** Các node con riêng trực thuộc nhóm này (không gồm node neo anchorId) */
  childIds: string[];
  /** Toàn bộ node nằm trong khung nhóm (gồm anchorId và childIds) */
  memberIds: string[];
}

export interface CollapsedAnchorSummary {
  groupId: string;
  count: number;
}

export interface BranchAnchorSummary extends CollapsedAnchorSummary {
  collapsed: boolean;
}

export interface FilteredBranchGraphResult {
  graph: TraceabilityGraphData;
  visibleGroups: TraceabilityBranchGroup[];
  collapsedByAnchor: Map<string, CollapsedAnchorSummary>;
  branchByAnchor: Map<string, BranchAnchorSummary>;
}

export const branchGroupNodeId = (anchorId: string) =>
  `branch-group-${anchorId}`;

/**
 * Xác định vai trò handle của từng node theo bậc đồ thị:
 * - node đầu (không có cạnh đi vào, có cạnh đi ra): chỉ Source ("start")
 * - node cuối (có cạnh đi vào, không có cạnh đi ra): chỉ Target ("end")
 * - node giữa hoặc đơn độc: 4 điểm đều làm cả Source & Target ("middle")
 */
export function resolveNodeHandleRoles(
  nodes: TraceabilityNode[],
  edges: TraceabilityEdge[],
): Map<string, NodeHandleRole> {
  const inDeg = new Map<string, number>();
  const outDeg = new Map<string, number>();
  for (const node of nodes) {
    inDeg.set(node.id, 0);
    outDeg.set(node.id, 0);
  }
  for (const edge of edges) {
    if (edge.source === edge.target) continue;
    if (outDeg.has(edge.source)) {
      outDeg.set(edge.source, (outDeg.get(edge.source) ?? 0) + 1);
    }
    if (inDeg.has(edge.target)) {
      inDeg.set(edge.target, (inDeg.get(edge.target) ?? 0) + 1);
    }
  }
  const roles = new Map<string, NodeHandleRole>();
  for (const node of nodes) {
    const ins = inDeg.get(node.id) ?? 0;
    const outs = outDeg.get(node.id) ?? 0;
    if (ins === 0 && outs > 0) roles.set(node.id, "start");
    else if (outs === 0 && ins > 0) roles.set(node.id, "end");
    else roles.set(node.id, "middle");
  }
  return roles;
}

function buildUndirectedAdjacency(
  nodes: TraceabilityNode[],
  edges: TraceabilityEdge[],
): Map<string, Set<string>> {
  const nodeIds = new Set(nodes.map((n) => n.id));
  const neighbors = new Map<string, Set<string>>();
  for (const id of nodeIds) neighbors.set(id, new Set());
  for (const edge of edges) {
    if (
      edge.source === edge.target ||
      !nodeIds.has(edge.source) ||
      !nodeIds.has(edge.target)
    ) {
      continue;
    }
    neighbors.get(edge.source)!.add(edge.target);
    neighbors.get(edge.target)!.add(edge.source);
  }
  return neighbors;
}

/**
 * Tìm tập các node vẫn nối được tới `rootId` khi tạm bỏ qua `blockedId`.
 */
function collectReachableWithout(
  rootId: string,
  blockedId: string,
  neighbors: Map<string, Set<string>>,
): Set<string> {
  const visited = new Set<string>();
  if (rootId === blockedId || !neighbors.has(rootId)) return visited;
  visited.add(rootId);
  const queue = [rootId];
  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const nextId of neighbors.get(current) ?? []) {
      if (nextId === blockedId || visited.has(nextId)) continue;
      visited.add(nextId);
      queue.push(nextId);
    }
  }
  return visited;
}

/**
 * Thu thập các node liên kết thuộc nhánh riêng của `anchorId` theo cả hai chiều cạnh:
 * - Node gốc (`rootId`): toàn bộ node nối được (trừ gốc).
 * - Node con (`anchorId !== rootId`): các node sâu hơn `anchor.depth` mà mọi đường về `rootId` đều đi qua `anchorId`.
 */
function collectBranchDescendants(
  anchorId: string,
  rootId: string,
  nodeMap: Map<string, TraceabilityNode>,
  neighbors: Map<string, Set<string>>,
): string[] {
  const anchor = nodeMap.get(anchorId);
  if (!anchor) return [];
  const reachableWithout =
    anchorId === rootId
      ? new Set<string>()
      : collectReachableWithout(rootId, anchorId, neighbors);

  const visited = new Set<string>([anchorId]);
  const queue = [anchorId];
  const result: string[] = [];

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const nextId of neighbors.get(current) ?? []) {
      if (visited.has(nextId) || nextId === rootId) continue;
      const nextNode = nodeMap.get(nextId);
      if (!nextNode) continue;
      if (anchorId !== rootId) {
        if (nextNode.depth <= anchor.depth || reachableWithout.has(nextId)) {
          continue;
        }
      }
      visited.add(nextId);
      result.push(nextId);
      queue.push(nextId);
    }
  }
  return result;
}

/**
 * Tạo danh sách group nhánh (`border-dashed` / phân cấp lồng nhau) bọc node cha + các node liên kết riêng.
 * - Node trung gian (`id !== rootId`): tạo nhóm khi có >= 1 node liên kết riêng (kể cả chiều ngược upstream).
 * - Node gốc (`id === rootId`): tạo nhóm khi có >= 2 nhánh nối trực tiếp để tránh bọc thừa chuỗi 1-1.
 */
export function buildBranchGroups(
  graph: TraceabilityGraphData,
): TraceabilityBranchGroup[] {
  if (graph.nodes.length <= 1 || graph.edges.length === 0) return [];
  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const neighbors = buildUndirectedAdjacency(graph.nodes, graph.edges);
  const rawGroups: Omit<
    TraceabilityBranchGroup,
    "nestLevel" | "parentGroupId"
  >[] = [];

  for (const node of graph.nodes) {
    const childIds = collectBranchDescendants(
      node.id,
      graph.rootId,
      nodeMap,
      neighbors,
    );
    const minChildren = node.id === graph.rootId ? 2 : 1;
    if (childIds.length < minChildren) continue;

    if (node.id === graph.rootId && (neighbors.get(node.id)?.size ?? 0) < 2) {
      continue;
    }

    rawGroups.push({
      id: branchGroupNodeId(node.id),
      anchorId: node.id,
      anchorDocNo: node.docNo,
      anchorTitle: node.title,
      anchorDocType: node.docType,
      anchorDepth: node.depth,
      childIds,
      memberIds: [node.id, ...childIds],
    });
  }

  // Sắp xếp từ nhóm sâu (con) trước rồi tới nhóm nông (cha) để tính bounding box lồng nhau chuẩn xác
  rawGroups.sort((a, b) => b.anchorDepth - a.anchorDepth);

  const childSets = new Map(rawGroups.map((g) => [g.id, new Set(g.childIds)]));
  return rawGroups.map((group) => {
    const enclosing = rawGroups.filter(
      (other) =>
        other.id !== group.id && childSets.get(other.id)?.has(group.anchorId),
    );
    const closestParent = enclosing.sort(
      (a, b) => b.anchorDepth - a.anchorDepth,
    )[0];
    return {
      ...group,
      nestLevel: enclosing.length,
      parentGroupId: closestParent?.id,
    };
  });
}

/**
 * Mặc định thu gọn các nhóm nhánh con (anchorDepth >= 1) để sơ đồ khởi tạo gọn,
 * giữ nhóm gắn ở node gốc (depth 0) mở để thấy chứng từ liên kết tầng 1.
 */
export function getDefaultCollapsedGroupIds(
  groups: TraceabilityBranchGroup[],
): Set<string> {
  return new Set(groups.filter((g) => g.anchorDepth >= 1).map((g) => g.id));
}

/** Lọc graph theo tập nhóm đang thu gọn và giữ thông tin tóm tắt cho node neo */
export function filterGraphByCollapsedGroups(
  graph: TraceabilityGraphData,
  groups: TraceabilityBranchGroup[],
  collapsedGroupIds: Set<string>,
): FilteredBranchGraphResult {
  const hiddenIds = new Set<string>();
  const collapsedByAnchor = new Map<string, CollapsedAnchorSummary>();
  const branchByAnchor = new Map<string, BranchAnchorSummary>();

  for (const group of groups) {
    if (!collapsedGroupIds.has(group.id)) continue;
    group.childIds.forEach((id) => hiddenIds.add(id));
  }

  for (const group of groups) {
    // Nếu chính anchor của nhóm này lại bị ẩn bởi nhóm cha bên ngoài thì bỏ qua badge ở ngoài
    if (hiddenIds.has(group.anchorId)) continue;
    const isCollapsed = collapsedGroupIds.has(group.id);
    branchByAnchor.set(group.anchorId, {
      groupId: group.id,
      count: group.childIds.length,
      collapsed: isCollapsed,
    });
    if (isCollapsed) {
      collapsedByAnchor.set(group.anchorId, {
        groupId: group.id,
        count: group.childIds.length,
      });
    }
  }

  const visibleNodes = graph.nodes.filter((n) => !hiddenIds.has(n.id));
  const visibleNodeSet = new Set(visibleNodes.map((n) => n.id));
  const visibleEdges = graph.edges.filter(
    (e) => visibleNodeSet.has(e.source) && visibleNodeSet.has(e.target),
  );

  // Chỉ giữ những nhóm còn mở và có ít nhất 1 node con đang hiển thị
  const visibleGroups = groups
    .filter(
      (g) =>
        !collapsedGroupIds.has(g.id) &&
        visibleNodeSet.has(g.anchorId) &&
        g.childIds.some((id) => visibleNodeSet.has(id)),
    )
    .map((g) => ({
      ...g,
      childIds: g.childIds.filter((id) => visibleNodeSet.has(id)),
      memberIds: g.memberIds.filter((id) => visibleNodeSet.has(id)),
    }));

  return {
    graph: {
      ...graph,
      nodes: visibleNodes,
      edges: visibleEdges,
    },
    visibleGroups,
    collapsedByAnchor,
    branchByAnchor,
  };
}
