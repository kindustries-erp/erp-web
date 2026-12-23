import type { WorkflowCanvasDefinition } from "@/v2/core/workflow";
import type { HomeMenuSection, HomeViewer } from "../../home.type";
import { HOME_FLOWS } from "../homeFlows.data";
import {
  buildMenuIndex,
  flattenMenu,
  resolveCardTarget,
} from "../resolveHomeCards";
import {
  buildCompanyLanes,
  COMPANY_ACCOUNTING_ID,
  companyText as text,
  menuTitle,
  type CompanyFlowCard,
  type CompanyFlowLane,
} from "./companyFlow.lanes";
import {
  COMPANY_CARD_HEIGHT,
  COMPANY_HEADER_HEIGHT,
  COMPANY_HEADER_WIDTH,
  layoutCompanyFlow,
} from "./companyFlow.layout";
import { ORG_ACCOUNTING_SECTION } from "./orgStructure.data";
import { findSectionProcess } from "./sectionProcesses.data";

export {
  COMPANY_ACCOUNTING_ID,
  companyCardId,
  unitBookId,
  unitLedgerId,
  type CompanyFlowCard,
  type CompanyFlowLane,
} from "./companyFlow.lanes";

export const COMPANY_REPORTS_ID = "reports";
/** Trang đại diện cho cột Hợp nhất và báo cáo. */
const REPORT_PAGE_ID = "financial-statements-finance";
/** Kế toán và Báo cáo dùng chung tông với phân hệ Kế toán trên Trang chủ. */
const ACCOUNTING_TONE = "violet";

export interface CompanyFlowView {
  canvas: WorkflowCanvasDefinition;
  /** Theo thứ tự đọc: phòng ban công ty, đơn vị con, rồi kế toán và báo cáo. */
  lanes: CompanyFlowLane[];
  /** Người xem mở được ít nhất một trang trên sơ đồ. */
  hasAccess: boolean;
}

/**
 * Sơ đồ toàn công ty dạng ma trận: cột là phòng ban, hàng trên là công ty tổng, bên dưới là
 * khung các đơn vị con (gắn chi nhánh) nằm thẳng cột với phân hệ tổng cùng phòng ban. Kế toán
 * là cột cuối bao cả công ty lẫn các đơn vị: ô giao với mỗi hàng là sổ của hàng đó, sổ đơn vị
 * cộng vào kế toán công ty rồi ra báo cáo hợp nhất. Phòng ban hoặc đơn vị không mở được trang nào thì không vẽ; kế toán luôn có mặt.
 */
export function buildCompanyFlow(
  sections: HomeMenuSection[],
  viewer: HomeViewer,
): CompanyFlowView {
  const menu = buildMenuIndex(sections);
  const { columns, company, units, lanes, edges, ledgers, books } =
    buildCompanyLanes(menu, viewer);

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
  const report = resolveCardTarget(menu, { id: REPORT_PAGE_ID }, viewer);
  const reports: CompanyFlowCard | undefined = report && {
    nodeId: COMPANY_REPORTS_ID,
    title: menuTitle(report.target),
    ...report,
  };
  // Sổ của từng đơn vị con cộng vào kế toán công ty, rồi mới ra báo cáo hợp nhất.
  const consolidate = (source: string, target: string) =>
    edges.push({
      id: `${source}__${target}`,
      source,
      target,
      flows: ["finance"],
    });
  ledgers.forEach((ledger) => consolidate(ledger.nodeId, accounting.nodeId));
  if (reports) consolidate(accounting.nodeId, COMPANY_REPORTS_ID);
  lanes.push({
    id: "accounting",
    region: "accounting",
    title: text("org.regions.accounting", "Kế toán và báo cáo"),
    cards: [accounting, ...ledgers, ...books, ...(reports ? [reports] : [])],
  });

  const layout = layoutCompanyFlow({
    columns,
    company: {
      ...company,
      ledger: {
        id: accounting.nodeId,
        kind: "module",
        tone: ACCOUNTING_TONE,
        title: accounting.title,
        group: text("org.ownBooks", "Hạch toán riêng"),
      },
      books: reports && [
        {
          id: reports.nodeId,
          kind: "report",
          tone: ACCOUNTING_TONE,
          title: reports.title,
        },
      ],
    },
    units,
    unitsTitle: text("org.regions.unitsFrame", "Đơn vị con"),
    hubTitle: text("org.regions.hub", "Kế toán"),
  });

  return {
    lanes,
    hasAccess: lanes.some((lane) =>
      lane.cards.some((card) => card.target && !card.lock),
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
