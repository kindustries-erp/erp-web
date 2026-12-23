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
  COMPANY_HEADER_WIDTH,
  layoutCompanyFlow,
} from "./companyFlow.layout";
import { ORG_ACCOUNTING_SECTION } from "./orgStructure.data";
import { findSectionProcess } from "./sectionProcesses.data";

export {
  COMPANY_ACCOUNTING_ID,
  companyCardId,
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
 * Sơ đồ toàn công ty: mỗi hàng là một phòng ban công ty hoặc một đơn vị con (gắn chi nhánh);
 * chứng từ của phòng ban dồn về kế toán công ty, mỗi đơn vị con có sổ riêng, tất cả hợp nhất
 * ở cột báo cáo. Hàng không mở được trang nào thì không vẽ; kế toán công ty luôn có mặt.
 */
export function buildCompanyFlow(
  sections: HomeMenuSection[],
  viewer: HomeViewer,
): CompanyFlowView {
  const menu = buildMenuIndex(sections);
  const { drafts, lanes, edges, ledgers } = buildCompanyLanes(menu, viewer);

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
  if (reports)
    for (const ledger of [accounting, ...ledgers])
      edges.push({
        id: `${ledger.nodeId}__${COMPANY_REPORTS_ID}`,
        source: ledger.nodeId,
        target: COMPANY_REPORTS_ID,
        flows: ["finance"],
      });
  lanes.push({
    id: "accounting",
    region: "accounting",
    title: text("org.regions.accounting", "Kế toán và báo cáo"),
    cards: [accounting, ...ledgers, ...(reports ? [reports] : [])],
  });

  const layout = layoutCompanyFlow({
    lanes: drafts,
    accounting: {
      id: accounting.nodeId,
      kind: "module",
      tone: ACCOUNTING_TONE,
      title: accounting.title,
      group: text("org.ownBooks", "Hạch toán riêng"),
    },
    reports: reports && {
      id: reports.nodeId,
      kind: "report",
      tone: ACCOUNTING_TONE,
      title: reports.title,
    },
    columnTitle: (id) => text(`columns.${id}`, id),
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
        height: 48,
        title: text("org.corner", "Phòng ban / Đơn vị"),
      },
      flows: HOME_FLOWS,
      ...layout,
      edges,
    },
  };
}
