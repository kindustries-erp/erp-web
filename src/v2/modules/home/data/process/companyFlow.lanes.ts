import type { WorkflowCanvasEdge } from "@/v2/core/workflow";
import type { HomeMenuItem, HomeViewer } from "../../home.type";
import {
  approvalKey,
  companyCardId,
  companyText as text,
  expandPageCards,
  toEdgeNodes,
  toNodeDraft,
  type CompanyFlowCard,
  type CompanyFlowLane,
} from "./companyFlow.cards";
import type { CompanyEdgeNode } from "./companyFlow.edges";
import type { CompanyRowDraft } from "./companyFlow.layout";
import {
  ORG_ACCOUNTING_COLUMN,
  ORG_DEPARTMENTS,
  ORG_MANAGEMENT_COLUMN,
} from "./orgStructure.data";
import { findSectionProcess } from "./sectionProcesses.data";

export interface CompanyRowResult {
  lanes: CompanyFlowLane[];
  cells: CompanyRowDraft["cells"];
  edges: WorkflowCanvasEdge[];
  /** Id mục menu → các thẻ của trang ở hàng công ty. */
  nodesOfCard: Map<string, CompanyEdgeNode[]>;
  /** Khóa `approvalKey` → id thẻ, để nối bước trình duyệt. */
  approvalNodes: Map<string, string>;
}

/**
 * Hàng công ty tổng: mỗi phòng ban một ô, trang nhiều tab tách thành nhiều thẻ. Phòng ban
 * không mở được trang nào thì bỏ; riêng cột Kế toán luôn có thẻ sổ `ledger` ở đầu ô.
 */
export function buildCompanyRow(
  menu: Map<string, HomeMenuItem>,
  viewer: HomeViewer,
  ledger: CompanyFlowCard,
): CompanyRowResult {
  const result: CompanyRowResult = {
    lanes: [],
    cells: {},
    edges: [],
    nodesOfCard: new Map(),
    approvalNodes: new Map(),
  };
  for (const dept of ORG_DEPARTMENTS) {
    const laneId = `dept/${dept.id}`;
    const pages = dept.cards.map((def) => ({
      def,
      cards: expandPageCards(menu, viewer, companyCardId(laneId, def.id), def),
    }));
    const cards = pages.flatMap((page) => page.cards);
    const open = cards.some((card) => !card.lock);
    const isAccounting = dept.id === ORG_ACCOUNTING_COLUMN;
    if (!open && !isAccounting) continue;
    const shown: CompanyFlowCard[] = [
      ...(isAccounting ? [ledger] : []),
      ...(open ? cards : []),
    ];
    if (open)
      for (const page of pages) {
        if (page.cards.length === 0) continue;
        // Trang đã có ở phòng ban trước (ví dụ báo cáo ở Kế toán) thì giữ thẻ đó làm đầu mối.
        if (!result.nodesOfCard.has(page.def.id))
          result.nodesOfCard.set(page.def.id, toEdgeNodes(page.cards));
        for (const card of page.cards) {
          const key = approvalKey(page.def.id, card.tabId);
          if (!result.approvalNodes.has(key))
            result.approvalNodes.set(key, card.nodeId);
        }
        if (!result.approvalNodes.has(page.def.id))
          result.approvalNodes.set(page.def.id, page.cards[0].nodeId);
      }
    result.lanes.push({
      id: laneId,
      region: "company",
      title: text(`org.departments.${dept.id}`, dept.id),
      cards: shown,
      headerId: dept.id,
      processGroup: findSectionProcess(dept.id)?.group,
      // Ban giám đốc không có quy trình chi tiết: tên cột mở thẳng hộp Chờ duyệt.
      page:
        dept.id === ORG_MANAGEMENT_COLUMN
          ? cards.find((card) => !card.lock)?.target
          : undefined,
    });
    result.cells[dept.id] = shown.map((card) =>
      toNodeDraft(
        card,
        dept.tone,
        card === ledger
          ? { group: text("org.ownBooks", "Hạch toán riêng") }
          : {},
      ),
    );
  }
  return result;
}
