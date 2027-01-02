import type { WorkflowCanvasEdge } from "@/v2/core/workflow";
import type { HomeMenuItem, HomeViewer } from "../../home.type";
import {
  approvalKey,
  companyCardId,
  companyText as text,
  expandPageCards,
  toEdgeNodes,
  toNodeDraft,
  unitLedgerId,
  type CompanyFlowCard,
  type CompanyFlowLane,
  type PageCard,
} from "./companyFlow.cards";
import { deriveScopeEdges, type CompanyEdgeNode } from "./companyFlow.edges";
import type { CompanyRowDraft } from "./companyFlow.layout";
import {
  ORG_ACCOUNTING_COLUMN,
  ORG_UNITS,
  type OrgUnitDef,
  type OrgUnitDepartmentDef,
} from "./orgStructure.data";
import { findSectionProcess } from "./sectionProcesses.data";

export interface CompanyUnitResult {
  unitId: string;
  lane: CompanyFlowLane;
  row: CompanyRowDraft;
  edges: WorkflowCanvasEdge[];
  ledger: CompanyFlowCard;
  /** Khóa `approvalKey` → id thẻ của đơn vị. */
  approvalNodes: Map<string, string>;
}

type UnitCard = PageCard & { dept: OrgUnitDepartmentDef };

const scopeOf = (
  unit: OrgUnitDef,
  dept: OrgUnitDepartmentDef,
): Pick<CompanyFlowCard, "query" | "planned"> =>
  dept.scope === "branch"
    ? { query: { branch: unit.branchUnit } }
    : dept.scope === "planned"
      ? { planned: true }
      : {};

/**
 * Hàng của một đơn vị con: thẻ ở mọi cột phòng ban, cột Kế toán có thẻ sổ của đơn vị ở đầu ô.
 * `parents` là thẻ phân hệ tổng ở hàng công ty, để nối nét chấm "cùng phân hệ". Trả về
 * `undefined` khi người xem không mở được trang nào của đơn vị.
 */
function buildUnit(
  unit: OrgUnitDef,
  menu: Map<string, HomeMenuItem>,
  viewer: HomeViewer,
  parents: Map<string, CompanyEdgeNode[]>,
): CompanyUnitResult | undefined {
  const laneId = `unit-lane/${unit.id}`;
  const pages = unit.departments.map((dept) => {
    // Thẻ chưa tách theo đơn vị không tách tab: chỉ để thấy còn thiếu gì.
    const def = dept.scope === "planned" ? { id: dept.card.id } : dept.card;
    const cards: UnitCard[] = expandPageCards(
      menu,
      viewer,
      companyCardId(laneId, dept.id),
      def,
    ).map((card) => ({ ...card, ...scopeOf(unit, dept), dept }));
    return { dept, cards };
  });
  const all = pages.flatMap((page) => page.cards);
  const live = all.filter((card) => !card.planned);
  const open = live.find((card) => !card.lock);
  if (!open) return undefined;

  const title = text(`org.units.${unit.id}.lane`, unit.id);
  const finance = live.find(
    (card) => card.dept.column === ORG_ACCOUNTING_COLUMN && !card.lock,
  );
  const ledger: CompanyFlowCard = {
    nodeId: unitLedgerId(unit.id),
    title: text(`org.units.${unit.id}.books`, unit.id),
    target: (finance ?? open).target,
    processGroup: findSectionProcess(unit.processGroup)?.group,
  };
  const edges: WorkflowCanvasEdge[] = [];
  const approvalNodes = new Map<string, string>();
  const cells: CompanyRowDraft["cells"] = {
    [ORG_ACCOUNTING_COLUMN]: [
      toNodeDraft(ledger, unit.tone, {
        kind: "state",
        group: text(`org.units.${unit.id}.branch`, unit.branchUnit),
      }),
    ],
  };

  for (const { dept, cards } of pages) {
    const inLedger = dept.column === ORG_ACCOUNTING_COLUMN;
    for (const card of cards) {
      const note =
        dept.note ??
        (card.planned ? "planned" : card.query ? "byBranch" : undefined);
      (cells[dept.column] ??= []).push(
        toNodeDraft(card, unit.tone, {
          kind: inLedger ? "state" : "module",
          // Bộ phận trùng tên cột thì khỏi ghi lại; chỉ ghi khi đơn vị gọi khác (Dịch vụ, Phụ tùng…).
          group:
            card.group ??
            (dept.id === dept.column
              ? undefined
              : text(`org.departments.${dept.id}`, dept.id)),
          badges: note ? [text(`org.notes.${note}`, note)] : undefined,
        }),
      );
      if (card.planned || card.lock) continue;
      approvalNodes.set(approvalKey(card.defId, card.tabId), card.nodeId);
      // Trang của bộ phận kế toán đơn vị là nhóm con của sổ: nối nét chấm từ thẻ sổ.
      if (inLedger)
        edges.push({
          id: `${ledger.nodeId}__${card.nodeId}`,
          source: ledger.nodeId,
          target: card.nodeId,
          dotted: true,
        });
    }
    const first = cards.find((card) => !card.planned);
    const parent = dept.parent && parents.get(dept.parent)?.[0];
    if (first && parent)
      edges.push({
        id: `family/${unit.id}/${dept.id}`,
        source: parent.nodeId,
        target: first.nodeId,
        dotted: true,
      });
  }

  const placed = pages.filter(
    (page) =>
      page.dept.column !== ORG_ACCOUNTING_COLUMN &&
      page.cards.some((card) => !card.planned),
  );
  edges.push(
    ...deriveScopeEdges({
      // Trang của bộ phận kế toán hạch toán qua thẻ sổ của đơn vị.
      nodesOfCard: new Map(
        pages
          .filter((page) => page.cards.some((card) => !card.planned))
          .map((page) => [
            page.dept.card.id,
            page.dept.column === ORG_ACCOUNTING_COLUMN
              ? [{ nodeId: ledger.nodeId }]
              : toEdgeNodes(page.cards),
          ]),
      ),
      ledgerId: ledger.nodeId,
      lastCards: placed.map((page) => page.cards[page.cards.length - 1].nodeId),
      alwaysPosts: true,
      noInvoiceCards: new Set(
        pages
          .filter((page) => page.dept.note === "noInvoice")
          .map((page) => page.dept.card.id),
      ),
    }),
  );

  return {
    unitId: unit.id,
    lane: {
      id: laneId,
      region: "units",
      title,
      cards: [ledger, ...all],
      headerId: laneId,
      processGroup: ledger.processGroup,
    },
    row: { id: laneId, title, tone: unit.tone, cells },
    edges,
    ledger,
    approvalNodes,
  };
}

export const buildCompanyUnits = (
  menu: Map<string, HomeMenuItem>,
  viewer: HomeViewer,
  parents: Map<string, CompanyEdgeNode[]>,
): CompanyUnitResult[] =>
  ORG_UNITS.flatMap((unit) => buildUnit(unit, menu, viewer, parents) ?? []);
