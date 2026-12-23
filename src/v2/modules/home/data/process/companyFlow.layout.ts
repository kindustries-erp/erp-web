import {
  WORKFLOW_NODE_WIDTH,
  type WorkflowCanvasDefinition,
  type WorkflowCanvasText,
  type WorkflowCanvasTone,
} from "@/v2/core/workflow";

export const COMPANY_HEADER_WIDTH = 132;
export const COMPANY_CARD_HEIGHT = 64;
const HEADER_HEIGHT = 48;
const COLUMN_WIDTH = WORKFLOW_NODE_WIDTH + 16;
const ROW_HEIGHT = COMPANY_CARD_HEIGHT + 44;
const LANE_GAP = 12;
/** Khoảng trống giữa vùng phòng ban công ty và vùng đơn vị con. */
const REGION_GAP = 36;
const PAD_X = (COLUMN_WIDTH - WORKFLOW_NODE_WIDTH) / 2;
const PAD_Y = (ROW_HEIGHT - COMPANY_CARD_HEIGHT) / 2;
/** Số cột thẻ tối thiểu để sơ đồ không co quá hẹp khi người xem chỉ thấy một phòng ban. */
const MIN_CARD_COLUMNS = 3;

type Node = WorkflowCanvasDefinition["nodes"][number];
export type CompanyNodeDraft = Omit<Node, "x" | "y">;
export type CompanyRegion = "company" | "units";

/** Một hàng của sơ đồ: phòng ban công ty hoặc đơn vị con. */
export interface CompanyLaneDraft {
  id: string;
  region: CompanyRegion;
  title: WorkflowCanvasText;
  tone: WorkflowCanvasTone;
  cards: CompanyNodeDraft[];
  /** Thẻ của hàng này ở cột Kế toán (đơn vị con có sổ riêng). */
  ledger?: CompanyNodeDraft;
}

export interface CompanyLayoutInput {
  lanes: CompanyLaneDraft[];
  /** Thẻ kế toán công ty: đặt giữa vùng phòng ban. */
  accounting: CompanyNodeDraft;
  /** Thẻ báo cáo hợp nhất: đặt giữa toàn sơ đồ; không có khi menu thiếu trang báo cáo. */
  reports?: CompanyNodeDraft;
  columnTitle: (id: "org" | "accounting" | "reports") => WorkflowCanvasText;
}

/** Đặt tọa độ: hàng xếp dọc theo vùng, cột Kế toán và Báo cáo nằm bên phải. */
export function layoutCompanyFlow({
  lanes: drafts,
  accounting,
  reports,
  columnTitle,
}: CompanyLayoutInput): Pick<
  WorkflowCanvasDefinition,
  "lanes" | "columns" | "nodes"
> {
  const cardColumns = Math.max(
    MIN_CARD_COLUMNS,
    ...drafts.map((lane) => lane.cards.length),
  );
  const orgWidth = cardColumns * COLUMN_WIDTH;
  const accountingX = COMPANY_HEADER_WIDTH + orgWidth;
  const reportsX = accountingX + COLUMN_WIDTH;
  const lanes: WorkflowCanvasDefinition["lanes"] = [];
  const nodes: Node[] = [];
  const top = HEADER_HEIGHT + LANE_GAP;
  let y = top;
  let companyBottom = top;
  let previous: CompanyRegion | undefined;

  for (const lane of drafts) {
    if (previous && previous !== lane.region) y += REGION_GAP - LANE_GAP;
    previous = lane.region;
    lanes.push({
      id: lane.id,
      title: lane.title,
      tone: lane.tone,
      headerSide: "left",
      headerWidth: COMPANY_HEADER_WIDTH,
      x: 0,
      y,
      width: COMPANY_HEADER_WIDTH + orgWidth,
      height: ROW_HEIGHT,
    });
    lane.cards.forEach((card, index) =>
      nodes.push({
        ...card,
        x: COMPANY_HEADER_WIDTH + index * COLUMN_WIDTH + PAD_X,
        y: y + PAD_Y,
      }),
    );
    if (lane.ledger)
      nodes.push({ ...lane.ledger, x: accountingX + PAD_X, y: y + PAD_Y });
    y += ROW_HEIGHT + LANE_GAP;
    if (lane.region === "company") companyBottom = y - LANE_GAP;
  }

  const bottom = Math.max(y - LANE_GAP, top + ROW_HEIGHT);
  companyBottom = Math.max(companyBottom, top + ROW_HEIGHT);
  const centered = (from: number, to: number) =>
    from + (to - from - COMPANY_CARD_HEIGHT) / 2;
  nodes.push({
    ...accounting,
    x: accountingX + PAD_X,
    y: centered(top, companyBottom),
  });
  if (reports)
    nodes.push({ ...reports, x: reportsX + PAD_X, y: centered(top, bottom) });

  const column = (
    id: "org" | "accounting" | "reports",
    x: number,
    width: number,
  ) => ({ id, title: columnTitle(id), x, y: 0, width, height: bottom });
  return {
    lanes,
    nodes,
    columns: [
      column("org", COMPANY_HEADER_WIDTH, orgWidth),
      column("accounting", accountingX, COLUMN_WIDTH),
      ...(reports ? [column("reports", reportsX, COLUMN_WIDTH)] : []),
    ],
  };
}
