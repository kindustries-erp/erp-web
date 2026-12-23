import type {
  WorkflowCanvasEdge,
  WorkflowCanvasText,
} from "@/v2/core/workflow";
import type { HomeLockReason, HomeMenuItem, HomeViewer } from "../../home.type";
import { resolveCardTarget } from "../resolveHomeCards";
import { deriveScopeEdges } from "./companyFlow.edges";
import type { CompanyRowDraft } from "./companyFlow.layout";
import {
  ORG_ACCOUNTING_SECTION,
  ORG_DEPARTMENTS,
  ORG_UNITS,
  type OrgCardDef,
} from "./orgStructure.data";
import { findSectionProcess } from "./sectionProcesses.data";

export const COMPANY_ACCOUNTING_ID = ORG_ACCOUNTING_SECTION;
export const unitLedgerId = (unitId: string) => `unit/${unitId}`;
export const unitBookId = (unitId: string, bookId: string) =>
  `unit/${unitId}/${bookId}`;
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
  /** Tab mở sẵn của trang đích. */
  tab?: string;
}

export interface CompanyFlowLane {
  id: string;
  region: "company" | "units" | "accounting";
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
  /** Cột phòng ban có ít nhất một thẻ của công ty hoặc của một đơn vị con. */
  columns: { id: string; title: WorkflowCanvasText }[];
  /** Hàng công ty tổng; ô phòng ban trống khi người xem không vào được phòng ban nào. */
  company: CompanyRowDraft;
  units: CompanyRowDraft[];
  lanes: CompanyFlowLane[];
  edges: WorkflowCanvasEdge[];
  /** Thẻ sổ của từng đơn vị con đang có mặt. */
  ledgers: CompanyFlowCard[];
  /** Nhóm con của các sổ đơn vị (thu chi, công nợ…), theo thứ tự đơn vị. */
  books: CompanyFlowCard[];
}

/**
 * Ma trận phòng ban × đơn vị mà người xem thấy, kèm mũi tên bên trong từng phạm vi hạch toán
 * và quan hệ "cùng phân hệ" giữa trang của đơn vị với phân hệ tổng. Phòng ban hoặc đơn vị
 * không mở được trang nào thì bỏ.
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
  const lanes: CompanyFlowLane[] = [];
  const edges: WorkflowCanvasEdge[] = [];
  const companyCards = new Map<string, string>();
  const companyLast: string[] = [];
  const companyCells: CompanyRowDraft["cells"] = {};

  for (const dept of ORG_DEPARTMENTS) {
    const cards = dept.cards.flatMap(
      (def) => resolve(`dept/${dept.id}`, def.id, def) ?? [],
    );
    if (!cards.some((card) => !card.lock)) continue;
    cards.forEach((card) => companyCards.set(card.defId, card.nodeId));
    companyLast.push(cards[cards.length - 1].nodeId);
    lanes.push({
      id: `dept/${dept.id}`,
      region: "company",
      title: text(`org.departments.${dept.id}`, dept.id),
      cards: cards.map((c) => ({ ...c, title: menuTitle(c.target) })),
    });
    companyCells[dept.id] = cards.map((c) => ({
      id: c.nodeId,
      kind: "module",
      tone: dept.tone,
      title: menuTitle(c.target),
    }));
  }

  const ledgers: CompanyFlowCard[] = [];
  const allBooks: CompanyFlowCard[] = [];
  const units: CompanyRowDraft[] = [];
  for (const unit of ORG_UNITS) {
    const laneId = `unit-lane/${unit.id}`;
    const cards = unit.departments.flatMap((dept) => {
      const card = resolve(laneId, dept.id, dept.card);
      return card ? [{ ...card, dept }] : [];
    });
    const open = cards.find((card) => !card.lock);
    if (!open) continue;
    const title = text(`org.units.${unit.id}.lane`, unit.id);
    // Trang của bộ phận kế toán đơn vị gộp vào thẻ sổ, không vẽ thành thẻ riêng.
    const books = cards.find((card) => !card.dept.column && !card.lock);
    const ledger: CompanyFlowCard = {
      nodeId: unitLedgerId(unit.id),
      title: text(`org.units.${unit.id}.books`, unit.id),
      target: (books ?? open).target,
      processGroup: findSectionProcess(unit.processGroup)?.group,
    };
    ledgers.push(ledger);
    lanes.push({
      id: laneId,
      region: "units",
      title,
      cards: cards.map((c) => ({ ...c, title: menuTitle(c.target) })),
    });
    const placed = cards.filter((card) => card.dept.column);
    const cells: CompanyRowDraft["cells"] = {};
    for (const card of placed) {
      (cells[card.dept.column!] ??= []).push({
        id: card.nodeId,
        kind: "module",
        tone: unit.tone,
        title: menuTitle(card.target),
        // Bộ phận trùng tên cột thì khỏi ghi lại; chỉ ghi khi đơn vị gọi khác (Dịch vụ, Phụ tùng…).
        group:
          card.dept.id === card.dept.column
            ? undefined
            : text(`org.departments.${card.dept.id}`, card.dept.id),
        badges: card.dept.note
          ? [text(`org.notes.${card.dept.note}`, card.dept.note)]
          : undefined,
      });
      const parent = card.dept.parent && companyCards.get(card.dept.parent);
      if (parent)
        edges.push({
          id: `family/${unit.id}/${card.dept.id}`,
          source: parent,
          target: card.nodeId,
          dotted: true,
        });
    }
    // Nhóm con của sổ: chỉ hiện nhóm người xem mở được, nối nét chấm từ thẻ sổ.
    const unitBooks = (unit.books ?? []).flatMap((book) => {
      const resolved = resolveCardTarget(menu, book.card, viewer);
      if (!resolved || resolved.lock) return [];
      const card: CompanyFlowCard = {
        nodeId: unitBookId(unit.id, book.id),
        title: text(`org.books.${book.id}`, book.id),
        target: resolved.target,
        tab: book.tab,
      };
      edges.push({
        id: `${ledger.nodeId}__${card.nodeId}`,
        source: ledger.nodeId,
        target: card.nodeId,
        dotted: true,
      });
      return [card];
    });
    allBooks.push(...unitBooks);
    units.push({
      id: laneId,
      title,
      tone: unit.tone,
      cells,
      books: unitBooks.map((card) => ({
        id: card.nodeId,
        kind: "state",
        tone: unit.tone,
        title: card.title,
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
        nodeOfCard: new Map(
          cards.map((c) => [c.defId, c.dept.column ? c.nodeId : ledger.nodeId]),
        ),
        ledgerId: ledger.nodeId,
        lastCards: placed.map((c) => c.nodeId),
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

  const used = new Set([
    ...Object.keys(companyCells),
    ...units.flatMap((unit) => Object.keys(unit.cells)),
  ]);
  return {
    columns: ORG_DEPARTMENTS.filter((dept) => used.has(dept.id)).map(
      (dept) => ({
        id: dept.id,
        title: text(`org.departments.${dept.id}`, dept.id),
      }),
    ),
    company: {
      id: "company",
      title: text("org.regions.companyRow", "Công ty (tổng)"),
      tone: "slate",
      cells: companyCells,
    },
    units,
    lanes,
    edges,
    ledgers,
    books: allBooks,
  };
}
