import type {
  TraceabilityEdge,
  TraceabilityGraphData,
  TraceabilityNode,
} from "../types/traceability.type";
import type { NodeHandleRole } from "../types/traceability.flow.type";

export interface TraceabilityBranchGroup {
  id: string;
  anchorId: string;
  anchorDocNo: string;
  anchorTitle: string;
  anchorDepth: number;
  /** Các node con riêng trực thuộc nhóm này (không gồm node neo anchorId) */
  childIds: string[];
  /** Toàn bộ node nằm trong khung nhóm (gồm anchorId và childIds) */
  memberIds: string[];
}

export interface CollapsedAnchorSummary {
  groupId: string;
  count: number;
}

export interface FilteredBranchGraphResult {
  graph: TraceabilityGraphData;
  visibleGroups: TraceabilityBranchGroup[];
  collapsedByAnchor: Map<string, CollapsedAnchorSummary>;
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

function buildAdjacency(nodes: TraceabilityNode[], edges: TraceabilityEdge[]) {
  const nodeIds = new Set(nodes.map((n) => n.id));
  const children = new Map<string, string[]>();
  const parents = new Map<string, string[]>();
  for (const id of nodeIds) {
    children.set(id, []);
    parents.set(id, []);
  }
  for (const edge of edges) {
    if (
      edge.source === edge.target ||
      !nodeIds.has(edge.source) ||
      !nodeIds.has(edge.target)
    ) {
      continue;
    }
    children.get(edge.source)!.push(edge.target);
    parents.get(edge.target)!.push(edge.source);
  }
  return { children, parents };
}

/**
 * Thu thập các hậu duệ thuộc nhánh riêng của `anchorId`:
 * mọi đường đi từ các node khác ngoài nhánh đều không trỏ vào tập con này (trừ `anchorId`).
 */
function collectPrivateDescendants(
  anchorId: string,
  rootId: string,
  children: Map<string, string[]>,
  parents: Map<string, string[]>,
): string[] {
  const owned = new Set<string>([anchorId]);
  const result: string[] = [];
  let changed = true;

  while (changed) {
    changed = false;
    for (const parentId of [...owned]) {
      for (const childId of children.get(parentId) ?? []) {
        if (owned.has(childId) || childId === rootId) continue;
        const childParents = parents.get(childId) ?? [];
        const allParentsOwned =
          childParents.length > 0 && childParents.every((p) => owned.has(p));
        if (allParentsOwned) {
          owned.add(childId);
          result.push(childId);
          changed = true;
        }
      }
    }
  }
  return result;
}

/**
 * Tạo danh sách group nhánh (`border-dashed`) bọc node cha + các node liên kết riêng.
 * - Node trung gian (`id !== rootId`): tạo nhóm khi có >= 1 node con riêng.
 * - Node gốc (`id === rootId`): tạo nhóm khi có >= 2 nhánh con riêng để tránh bọc thừa ở sơ đồ 1-1.
 */
export function buildBranchGroups(
  graph: TraceabilityGraphData,
): TraceabilityBranchGroup[] {
  if (graph.nodes.length <= 1 || graph.edges.length === 0) return [];
  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const { children, parents } = buildAdjacency(graph.nodes, graph.edges);
  const groups: TraceabilityBranchGroup[] = [];

  for (const node of graph.nodes) {
    const childIds = collectPrivateDescendants(
      node.id,
      graph.rootId,
      children,
      parents,
    );
    const minChildren = node.id === graph.rootId ? 2 : 1;
    if (childIds.length < minChildren) continue;

    // Không bọc trùng nếu node gốc chỉ bọc toàn bộ phần đã nằm gọn trong đúng 1 nhóm con duy nhất
    if (node.id === graph.rootId && (children.get(node.id)?.length ?? 0) < 2) {
      continue;
    }

    const anchor = nodeMap.get(node.id);
    if (!anchor) continue;
    groups.push({
      id: branchGroupNodeId(node.id),
      anchorId: node.id,
      anchorDocNo: anchor.docNo,
      anchorTitle: anchor.title,
      anchorDepth: anchor.depth,
      childIds,
      memberIds: [node.id, ...childIds],
    });
  }

  // Sắp xếp từ nhóm sâu (con) trước rồi tới nhóm nông (cha) để tính bounding box lồng nhau chuẩn xác
  return groups.sort((a, b) => b.anchorDepth - a.anchorDepth);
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

  for (const group of groups) {
    if (!collapsedGroupIds.has(group.id)) continue;
    group.childIds.forEach((id) => hiddenIds.add(id));
  }

  for (const group of groups) {
    if (!collapsedGroupIds.has(group.id)) continue;
    // Nếu chính anchor của nhóm này lại bị ẩn bởi nhóm cha bên ngoài thì bỏ qua badge ở ngoài
    if (hiddenIds.has(group.anchorId)) continue;
    collapsedByAnchor.set(group.anchorId, {
      groupId: group.id,
      count: group.childIds.length,
    });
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
  };
}
