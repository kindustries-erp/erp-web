import type {
  WorkflowCanvasEdge,
  WorkflowCanvasText,
} from "@/v2/core/workflow";
import type { HomeLockReason, HomeMenuItem, HomeViewer } from "../../home.type";
import { resolveCardTarget } from "../resolveHomeCards";
import { deriveScopeEdges } from "./companyFlow.edges";
import type { CompanyLaneDraft, CompanyRegion } from "./companyFlow.layout";
import {
  ORG_ACCOUNTING_SECTION,
  ORG_DEPARTMENTS,
  ORG_UNITS,
  type OrgCardDef,
} from "./orgStructure.data";
import { findSectionProcess } from "./sectionProcesses.data";

export const COMPANY_ACCOUNTING_ID = ORG_ACCOUNTING_SECTION;
export const unitLedgerId = (unitId: string) => `unit/${unitId}`;
export const companyCardId = (laneId: string, key: string) =>
  `${laneId}/${key}`;

/** Một thẻ của sơ đồ công ty, đã chọn trang đích theo quyền của người xem. */
export interface CompanyFlowCard {
  nodeId: string;
  /** Id mục menu gốc của thẻ trang (khóa dùng trong `HOME_EDGES`). */
  defId?: string;
  title: WorkflowCanvasText;
  /** Trang mở khi bấm; không có hoặc bị khóa thì thẻ khóa. */
  target?: HomeMenuItem;
  lock?: HomeLockReason;
  /** Có thì bấm thẻ mở trang quy trình chi tiết (tầng 2) thay vì trang đích. */
  processGroup?: string;
}

export interface CompanyFlowLane {
  id: string;
  region: CompanyRegion | "accounting";
  title: WorkflowCanvasText;
  cards: CompanyFlowCard[];
}

export const companyText = (
  key: string,
  fallback: string,
): WorkflowCanvasText => ({ key: `v2.home.company.${key}`, fallback });
export const menuTitle = (item: HomeMenuItem): WorkflowCanvasText => ({
  key: item.labelKey,
  fallback: item.fallback,
});
const text = companyText;

export interface CompanyLanesResult {
  drafts: CompanyLaneDraft[];
  lanes: CompanyFlowLane[];
  edges: WorkflowCanvasEdge[];
  /** Thẻ sổ của từng đơn vị con đang có mặt. */
  ledgers: CompanyFlowCard[];
}

/**
 * Các hàng phòng ban công ty và đơn vị con mà người xem thấy, kèm mũi tên bên trong từng
 * phạm vi hạch toán. Hàng không mở được trang nào thì bỏ.
 */
export function buildCompanyLanes(
  menu: Map<string, HomeMenuItem>,
  viewer: HomeViewer,
): CompanyLanesResult {
  const resolve = (laneId: string, key: string, def: OrgCardDef) => {
    const resolved = resolveCardTarget(menu, def, viewer);
    return resolved
      ? { nodeId: companyCardId(laneId, key), defId: def.id, ...resolved }
      : undefined;
  };
  const drafts: CompanyLaneDraft[] = [];
  const lanes: CompanyFlowLane[] = [];
  const edges: WorkflowCanvasEdge[] = [];
  const companyCards = new Map<string, string>();
  const companyLast: string[] = [];

  for (const dept of ORG_DEPARTMENTS) {
    const cards = dept.cards.flatMap(
      (def) => resolve(`dept/${dept.id}`, def.id, def) ?? [],
    );
    if (!cards.some((card) => !card.lock)) continue;
    const title = text(`org.departments.${dept.id}`, dept.id);
    cards.forEach((card) => companyCards.set(card.defId, card.nodeId));
    companyLast.push(cards[cards.length - 1].nodeId);
    lanes.push({
      id: `dept/${dept.id}`,
      region: "company",
      title,
      cards: cards.map((c) => ({ ...c, title: menuTitle(c.target) })),
    });
    drafts.push({
      id: `dept/${dept.id}`,
      region: "company",
      title,
      tone: dept.tone,
      cards: cards.map((c) => ({
        id: c.nodeId,
        kind: "module",
        tone: dept.tone,
        title: menuTitle(c.target),
      })),
    });
  }

  const ledgers: CompanyFlowCard[] = [];
  for (const unit of ORG_UNITS) {
    const laneId = `unit-lane/${unit.id}`;
    const cards = unit.departments.flatMap((dept) => {
      const card = resolve(laneId, dept.id, dept.card);
      return card ? [{ ...card, dept }] : [];
    });
    const open = cards.find((card) => !card.lock);
    if (!open) continue;
    const title = text(`org.units.${unit.id}.lane`, unit.id);
    const ledger: CompanyFlowCard = {
      nodeId: unitLedgerId(unit.id),
      title: text(`org.units.${unit.id}.books`, unit.id),
      target: open.target,
      processGroup: findSectionProcess(unit.processGroup)?.group,
    };
    ledgers.push(ledger);
    lanes.push({
      id: laneId,
      region: "units",
      title,
      cards: cards.map((c) => ({ ...c, title: menuTitle(c.target) })),
    });
    drafts.push({
      id: laneId,
      region: "units",
      title,
      tone: unit.tone,
      cards: cards.map((c) => ({
        id: c.nodeId,
        kind: "module",
        tone: unit.tone,
        title: menuTitle(c.target),
        group: text(`org.departments.${c.dept.id}`, c.dept.id),
        badges: c.dept.note
          ? [text(`org.notes.${c.dept.note}`, c.dept.note)]
          : undefined,
      })),
      ledger: {
        id: ledger.nodeId,
        kind: "state",
        tone: unit.tone,
        title: ledger.title,
        group: text(`org.units.${unit.id}.branch`, unit.branchNo),
      },
    });
    edges.push(
      ...deriveScopeEdges({
        nodeOfCard: new Map(cards.map((c) => [c.defId, c.nodeId])),
        ledgerId: ledger.nodeId,
        lastCards: cards.map((c) => c.nodeId),
        alwaysPosts: true,
        noInvoiceCards: new Set(
          cards.filter((c) => c.dept.note === "noInvoice").map((c) => c.defId),
        ),
      }),
    );
  }

  edges.push(
    ...deriveScopeEdges({
      nodeOfCard: companyCards,
      ledgerId: COMPANY_ACCOUNTING_ID,
      lastCards: companyLast,
      alwaysPosts: false,
    }),
  );

  return { drafts, lanes, edges, ledgers };
}
