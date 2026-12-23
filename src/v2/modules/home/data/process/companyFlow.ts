import type {
  WorkflowCanvasDefinition,
  WorkflowCanvasEdge,
} from "@/v2/core/workflow";
import type { HomeMenuSection, HomeViewer } from "../../home.type";
import { HOME_FLOWS } from "../homeFlows.data";
import {
  buildMenuIndex,
  flattenMenu,
  resolveCardTarget,
} from "../resolveHomeCards";
import {
  approvalKey,
  COMPANY_ACCOUNTING_ID,
  companyText as text,
  type CompanyFlowCard,
  type CompanyFlowLane,
} from "./companyFlow.cards";
import { deriveScopeEdges } from "./companyFlow.edges";
import { buildCompanyRow } from "./companyFlow.lanes";
import {
  COMPANY_CARD_HEIGHT,
  COMPANY_HEADER_HEIGHT,
  COMPANY_HEADER_WIDTH,
  layoutCompanyFlow,
} from "./companyFlow.layout";
import { buildCompanyUnits } from "./companyFlow.units";
import {
  ORG_ACCOUNTING_SECTION,
  ORG_APPROVAL_SOURCES,
  ORG_APPROVALS_CARD,
  ORG_DEPARTMENTS,
} from "./orgStructure.data";
import { findSectionProcess } from "./sectionProcesses.data";

export {
  COMPANY_ACCOUNTING_ID,
  companyCardId,
  companyTabCardId,
  unitLedgerId,
  type CompanyFlowCard,
  type CompanyFlowLane,
} from "./companyFlow.cards";

/** Trang báo cáo nhận số liệu hợp nhất từ kế toán công ty. */
const REPORT_PAGE_ID = "financial-statements-finance";

export interface CompanyFlowView {
  canvas: WorkflowCanvasDefinition;
  /** Theo thứ tự đọc: phòng ban công ty (gồm Kế toán, Ban giám đốc), rồi các đơn vị con. */
  lanes: CompanyFlowLane[];
  /** Người xem mở được ít nhất một trang trên sơ đồ. */
  hasAccess: boolean;
}

/**
 * Sơ đồ toàn công ty dạng ma trận: cột là phòng ban, hàng trên là công ty tổng, bên dưới là
 * khung các đơn vị con (gắn chi nhánh) nằm thẳng cột với phân hệ tổng cùng phòng ban. Kế toán
 * là một cột phòng ban như các cột khác: ô của mỗi hàng mở đầu bằng thẻ sổ của hàng đó, sổ đơn
 * vị cộng vào kế toán công ty rồi ra báo cáo. Ban giám đốc là cột cuối, nhận các bước trình
 * duyệt. Phòng ban hoặc đơn vị không mở được trang nào thì không vẽ; kế toán luôn có mặt.
 */
export function buildCompanyFlow(
  sections: HomeMenuSection[],
  viewer: HomeViewer,
): CompanyFlowView {
  const menu = buildMenuIndex(sections);
  const accountingSection = sections.find(
    (sec) => sec.id === ORG_ACCOUNTING_SECTION,
  );
  const accountingPage = flattenMenu(accountingSection?.items ?? []).find(
    (item) => !resolveCardTarget(menu, { id: item.id }, viewer)?.lock,
  );
  const accounting: CompanyFlowCard = {
    nodeId: COMPANY_ACCOUNTING_ID,
    title: text("org.companyAccounting", "Kế toán công ty"),
    target: accountingPage,
    lock: accountingPage ? undefined : "permission",
    processGroup: findSectionProcess("accounting")?.group,
  };

  const company = buildCompanyRow(menu, viewer, accounting);
  const units = buildCompanyUnits(menu, viewer, company.nodesOfCard);
  const edges: WorkflowCanvasEdge[] = [
    ...company.edges,
    ...units.flatMap((unit) => unit.edges),
    ...deriveScopeEdges({
      nodesOfCard: company.nodesOfCard,
      ledgerId: COMPANY_ACCOUNTING_ID,
      lastCards: [],
      alwaysPosts: false,
    }),
  ];
  // Sổ của từng đơn vị con cộng vào kế toán công ty, rồi mới ra báo cáo.
  const consolidate = (source: string, target: string) =>
    edges.push({
      id: `${source}__${target}`,
      source,
      target,
      flows: ["finance"],
    });
  units.forEach((unit) => consolidate(unit.ledger.nodeId, accounting.nodeId));
  const report = company.nodesOfCard.get(REPORT_PAGE_ID)?.[0];
  if (report) consolidate(accounting.nodeId, report.nodeId);

  // Bước có duyệt trình lên hộp Chờ duyệt: của đơn vị nếu đơn vị có, không thì của công ty.
  const companyInbox = company.approvalNodes.get(ORG_APPROVALS_CARD);
  for (const source of ORG_APPROVAL_SOURCES) {
    const scope =
      source.scope === "company"
        ? company
        : units.find((unit) => unit.unitId === source.scope);
    const from = scope?.approvalNodes.get(approvalKey(source.card, source.tab));
    const inbox = scope?.approvalNodes.get(ORG_APPROVALS_CARD) ?? companyInbox;
    if (from && inbox && from !== inbox)
      edges.push({
        id: `approve/${from}`,
        source: from,
        target: inbox,
        dotted: true,
      });
  }

  const lanes = [...company.lanes, ...units.map((unit) => unit.lane)];
  const rows = units.map((unit) => unit.row);
  const used = new Set(
    [company.cells, ...rows.map((row) => row.cells)].flatMap((cells) =>
      Object.keys(cells),
    ),
  );
  const layout = layoutCompanyFlow({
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
      cells: company.cells,
    },
    units: rows,
    unitsTitle: text("org.regions.unitsFrame", "Đơn vị con"),
  });

  return {
    lanes,
    hasAccess: lanes.some((lane) =>
      lane.cards.some((card) => card.target && !card.lock && !card.planned),
    ),
    canvas: {
      id: "erp-company-flow",
      title: text("title", "Sơ đồ toàn công ty"),
      description: text("desc", ""),
      cardMinHeight: COMPANY_CARD_HEIGHT,
      fitMinZoom: 0.6,
      corner: {
        x: 0,
        y: 0,
        width: COMPANY_HEADER_WIDTH,
        height: COMPANY_HEADER_HEIGHT,
        title: text("org.corner", "Đơn vị / Phòng ban"),
      },
      flows: HOME_FLOWS,
      ...layout,
      edges,
    },
  };
}
