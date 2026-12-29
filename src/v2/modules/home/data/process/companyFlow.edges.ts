import type { WorkflowCanvasEdge } from "@/v2/core/workflow";
import { HOME_EDGES } from "../homeFlows.data";
import { HOME_LANES } from "../homeLayout.data";
import { ORG_ACCOUNTING_SECTION } from "./orgStructure.data";

/** Một thẻ của trang trong phạm vi; trang tách theo tab thì có nhiều thẻ. */
export interface CompanyEdgeNode {
  nodeId: string;
  /** Luồng nghiệp vụ đi qua thẻ (tab) này. */
  flows?: string[];
}

/** Một phạm vi hạch toán: các thẻ trang của công ty hoặc của một đơn vị con, và thẻ sổ của nó. */
export interface CompanyEdgeScope {
  /** Id mục menu (bản gốc, không phải v2) → các thẻ của trang trên sơ đồ, theo thứ tự làm việc. */
  nodesOfCard: Map<string, CompanyEdgeNode[]>;
  /** Thẻ nhận chứng từ hạch toán của phạm vi này. */
  ledgerId: string;
  /** Thẻ cuối của mỗi hàng: nối nét đứt sang sổ khi không có liên kết thật. */
  lastCards: string[];
  /** Đơn vị con luôn chuyển số liệu về sổ của mình. */
  alwaysPosts: boolean;
  /** Trang của bộ phận không xuất hóa đơn: bỏ liên kết sang Kế toán vốn đi qua hóa đơn. */
  noInvoiceCards?: Set<string>;
}

/**
 * Chọn thẻ của một trang cho một mũi tên: ưu tiên tab thuộc đúng luồng; không có thì đầu ra
 * lấy tab cuối (bước sau cùng của trang), đầu vào lấy tab đầu.
 */
const pick = (
  nodes: CompanyEdgeNode[] | undefined,
  flows: string[] | undefined,
  end: "source" | "target",
): string | undefined => {
  if (!nodes?.length) return undefined;
  const byFlow = nodes.find((n) => n.flows?.some((f) => flows?.includes(f)));
  return (byFlow ?? (end === "source" ? nodes[nodes.length - 1] : nodes[0]))
    .nodeId;
};

const ACCOUNTING_CARDS = new Set(
  HOME_LANES.find((lane) => lane.id === ORG_ACCOUNTING_SECTION)?.cards.map(
    (card) => card.id,
  ),
);

/**
 * Mũi tên trong một phạm vi, suy ra từ `HOME_EDGES`: hai trang cùng có mặt thì nối thẻ với
 * thẻ; trang đích thuộc Kế toán thì nối vào thẻ sổ của phạm vi. Không tự thêm liên kết nào,
 * trừ mũi tên nét đứt "đơn vị chuyển số liệu về sổ" khi đơn vị chưa có liên kết thật.
 */
export function deriveScopeEdges(
  scope: CompanyEdgeScope,
): WorkflowCanvasEdge[] {
  const edges = new Map<string, WorkflowCanvasEdge>();
  for (const edge of HOME_EDGES) {
    const source = pick(
      scope.nodesOfCard.get(edge.source),
      edge.flows,
      "source",
    );
    const target =
      pick(scope.nodesOfCard.get(edge.target), edge.flows, "target") ??
      (ACCOUNTING_CARDS.has(edge.target) ? scope.ledgerId : undefined);
    if (!source || !target || source === target) continue;
    if (target === scope.ledgerId && scope.noInvoiceCards?.has(edge.source))
      continue;
    const id = `${source}__${target}`;
    const flows = new Set([
      ...(edges.get(id)?.flows ?? []),
      ...(edge.flows ?? []),
    ]);
    edges.set(id, { id, source, target, flows: [...flows] });
  }
  const posts = [...edges.values()].some((e) => e.target === scope.ledgerId);
  if (scope.alwaysPosts && !posts) {
    const last = scope.lastCards[scope.lastCards.length - 1];
    if (last)
      edges.set(`${last}__${scope.ledgerId}`, {
        id: `${last}__${scope.ledgerId}`,
        source: last,
        target: scope.ledgerId,
        dashed: true,
      });
  }
  return [...edges.values()];
}
