import {
  WORKFLOW_NODE_WIDTH,
  type WorkflowCanvasDefinition,
  type WorkflowCanvasEdge,
  type WorkflowCanvasText,
} from "@/v2/core/workflow";
import type {
  HomeMenuItem,
  HomeMenuSection,
  HomeViewer,
} from "../../home.type";
import { HOME_FLOWS } from "../homeFlows.data";
import {
  ACCOUNTING_ID,
  COMPANY_COLUMNS,
  COMPANY_NODE_ID,
  COMPANY_REPORTS_ID,
  companyTone as tone,
  resolveCompanyGroups,
  SETTINGS_ID,
  type CompanyColumnId,
  type CompanyGroup,
} from "./companyGroups";

export {
  COMPANY_NODE_ID,
  COMPANY_REPORTS_ID,
  deriveGroupLinks,
  type CompanyGroup,
} from "./companyGroups";

export interface CompanyFlowView {
  canvas: WorkflowCanvasDefinition;
  /** Theo thứ tự đọc từ trái sang phải, trên xuống dưới. */
  groups: CompanyGroup[];
  /** Trang báo cáo, nếu menu có và người xem mở được. */
  reportPage?: HomeMenuItem;
}

const COLUMN_WIDTH = 260;
const HEADER_HEIGHT = 48;
const CARD_HEIGHT = 64;
const ROW_HEIGHT = CARD_HEIGHT + 44;
const PAD_X = (COLUMN_WIDTH - WORKFLOW_NODE_WIDTH) / 2;
const PAD_Y = (ROW_HEIGHT - CARD_HEIGHT) / 2;

const text = (key: string, fallback: string): WorkflowCanvasText => ({
  key: `v2.home.company.${key}`,
  fallback,
});

/** Sơ đồ toàn công ty: Doanh nghiệp → các phân hệ vận hành → Kế toán → Báo cáo. */
export function buildCompanyFlow(
  sections: HomeMenuSection[],
  viewer: HomeViewer,
): CompanyFlowView {
  const {
    groups,
    links: edges,
    reportTarget,
  } = resolveCompanyGroups(sections, viewer);
  const downstream = groups.filter((g) => g.column === "downstream");

  const operate = groups.filter((g) => g.column === "operate");
  const rows = Math.max(operate.length, 2);
  const middle = Math.floor((rows - 1) / 2);
  const rowOf = new Map<string, number>(operate.map((g, i) => [g.id, i]));
  const taken = new Set<number>();
  for (const group of downstream) {
    const sources = edges
      .filter((e) => e.target === group.id && rowOf.has(e.source))
      .map((e) => rowOf.get(e.source) as number);
    let row = sources.length
      ? Math.round(sources.reduce((a, b) => a + b, 0) / sources.length)
      : 0;
    while (taken.has(row)) row += 1;
    taken.add(row);
    rowOf.set(group.id, row);
  }
  rowOf.set(COMPANY_NODE_ID, middle);
  rowOf.set(SETTINGS_ID, middle + 1);
  rowOf.set(ACCOUNTING_ID, middle);
  rowOf.set(COMPANY_REPORTS_ID, middle);

  const columnIds = COMPANY_COLUMNS.filter(
    (id) =>
      (id !== "downstream" || downstream.length > 0) &&
      (id !== "reports" || reportTarget),
  );
  const totalRows = Math.max(...rowOf.values()) + 1;
  const height = HEADER_HEIGHT + totalRows * ROW_HEIGHT;
  const position = (column: CompanyColumnId, id: string) => ({
    x: columnIds.indexOf(column) * COLUMN_WIDTH + PAD_X,
    y: HEADER_HEIGHT + (rowOf.get(id) ?? 0) * ROW_HEIGHT + PAD_Y,
  });
  const nodes: WorkflowCanvasDefinition["nodes"] = [
    {
      id: COMPANY_NODE_ID,
      kind: "state",
      tone: "slate",
      title: text("node", "Doanh nghiệp"),
      ...position("start", COMPANY_NODE_ID),
    },
    ...groups.map((group) => ({
      id: group.id,
      kind: "module" as const,
      tone: tone(group.id),
      title: {
        key: group.section.labelKey ?? group.id,
        fallback: group.section.fallback ?? group.id,
      },
      ...position(group.column, group.id),
    })),
  ];
  const flowEdges: WorkflowCanvasEdge[] = [
    // Mũi tên dẫn nhập (nét đứt): doanh nghiệp bước vào từng phân hệ vận hành.
    ...groups
      .filter((g) => g.column === "operate" || g.id === SETTINGS_ID)
      .map((g) => ({
        id: `${COMPANY_NODE_ID}__${g.id}`,
        source: COMPANY_NODE_ID,
        target: g.id,
        dashed: true,
        flows: [
          ...new Set(
            edges
              .filter((e) => e.source === g.id)
              .flatMap((e) => e.flows ?? []),
          ),
        ],
      })),
    ...edges,
  ];
  if (reportTarget) {
    nodes.push({
      id: COMPANY_REPORTS_ID,
      kind: "report",
      tone: tone(ACCOUNTING_ID),
      title: {
        key: reportTarget.target.labelKey,
        fallback: reportTarget.target.fallback,
      },
      ...position("reports", COMPANY_REPORTS_ID),
    });
    // Cùng phân hệ Kế toán: bước Hạch toán ra bước Báo cáo (xem `ACCOUNTING_PROCESS`).
    flowEdges.push({
      id: `${ACCOUNTING_ID}__${COMPANY_REPORTS_ID}`,
      source: ACCOUNTING_ID,
      target: COMPANY_REPORTS_ID,
      flows: ["finance"],
    });
  }

  return {
    groups,
    reportPage:
      reportTarget && !reportTarget.lock ? reportTarget.target : undefined,
    canvas: {
      id: "erp-company-flow",
      title: text("title", "Sơ đồ toàn công ty"),
      description: text(
        "desc",
        "Doanh nghiệp đi qua các phân hệ vận hành, chứng từ dồn về Kế toán rồi ra báo cáo.",
      ),
      cardMinHeight: CARD_HEIGHT,
      flows: HOME_FLOWS,
      lanes: [],
      columns: columnIds.map((id, index) => ({
        id,
        title: text(`columns.${id}`, id),
        x: index * COLUMN_WIDTH,
        y: 0,
        width: COLUMN_WIDTH,
        height,
      })),
      nodes,
      edges: flowEdges,
    },
  };
}
