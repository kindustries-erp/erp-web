import {
  WORKFLOW_NODE_WIDTH,
  type WorkflowCanvasDefinition,
  type WorkflowCanvasText,
  type WorkflowCanvasTone,
} from "@/v2/core/workflow";

export const COMPANY_HEADER_WIDTH = 132;
export const COMPANY_CARD_HEIGHT = 64;
export const COMPANY_HEADER_HEIGHT = 48;
const PAD_X = 20;
const COLUMN_WIDTH = WORKFLOW_NODE_WIDTH + PAD_X * 2;
/** Khoảng đệm trên và dưới của một ô, và khoảng cách giữa hai thẻ xếp chồng trong ô. */
const CELL_PAD = 26;
const STACK_GAP = 40;
const LANE_GAP = 16;
/** Khoảng trống giữa hàng công ty, khung đơn vị con và dải Kế toán: chỗ cho mũi tên đi ngang. */
const REGION_GAP = 56;
/** Đơn vị con thụt vào trong khung chung để thấy nó nằm trong các phân hệ của công ty. */
const UNIT_INDENT = 16;
const FRAME_HEADER = 40;
/** Dải Kế toán cần ít nhất ba ô: sổ đơn vị, kế toán công ty, báo cáo hợp nhất. */
const MIN_SLOTS = 3;
const HUB_TONE: WorkflowCanvasTone = "violet";

type Node = WorkflowCanvasDefinition["nodes"][number];
export type CompanyNodeDraft = Omit<Node, "x" | "y">;

/** Một hàng của ma trận: công ty tổng hoặc một đơn vị con; `cells` theo id cột phòng ban. */
export interface CompanyRowDraft {
  id: string;
  title: WorkflowCanvasText;
  tone: WorkflowCanvasTone;
  cells: Record<string, CompanyNodeDraft[]>;
  /** Thẻ sổ của đơn vị, đặt ở dải Kế toán. */
  ledger?: CompanyNodeDraft;
}

export interface CompanyLayoutInput {
  /** Cột phòng ban, dùng chung cho công ty và mọi đơn vị con. */
  columns: { id: string; title: WorkflowCanvasText }[];
  company?: CompanyRowDraft;
  units: CompanyRowDraft[];
  unitsTitle: WorkflowCanvasText;
  hubTitle: WorkflowCanvasText;
  accounting: CompanyNodeDraft;
  /** Thẻ báo cáo hợp nhất; không có khi menu thiếu trang báo cáo. */
  reports?: CompanyNodeDraft;
}

export const COMPANY_ROW_ID = "company";
export const COMPANY_UNITS_FRAME_ID = "units";
export const COMPANY_HUB_ID = "hub";

const stackHeight = (count: number) =>
  CELL_PAD * 2 +
  Math.max(1, count) * COMPANY_CARD_HEIGHT +
  (Math.max(1, count) - 1) * STACK_GAP;
const rowHeight = (row: CompanyRowDraft) =>
  stackHeight(Math.max(0, ...Object.values(row.cells).map((c) => c.length)));
const slotX = (index: number) =>
  COMPANY_HEADER_WIDTH + index * COLUMN_WIDTH + PAD_X;
const stackY = (top: number, index: number) =>
  top + CELL_PAD + index * (COMPANY_CARD_HEIGHT + STACK_GAP);

/**
 * Đặt tọa độ dạng ma trận: cột là phòng ban, hàng trên là công ty tổng, bên dưới là khung
 * chứa các đơn vị con (thụt vào), cuối cùng là dải Kế toán chạy hết chiều ngang.
 */
export function layoutCompanyFlow(
  input: CompanyLayoutInput,
): Pick<WorkflowCanvasDefinition, "lanes" | "columns" | "nodes"> {
  const { columns, company, units } = input;
  const slots = Math.max(MIN_SLOTS, columns.length);
  const width = COMPANY_HEADER_WIDTH + slots * COLUMN_WIDTH;
  const lanes: WorkflowCanvasDefinition["lanes"] = [];
  const nodes: Node[] = [];
  const placeRow = (row: CompanyRowDraft, top: number) =>
    columns.forEach((column, index) =>
      (row.cells[column.id] ?? []).forEach((card, order) =>
        nodes.push({ ...card, x: slotX(index), y: stackY(top, order) }),
      ),
    );

  let y = COMPANY_HEADER_HEIGHT + LANE_GAP;
  if (company) {
    const height = rowHeight(company);
    lanes.push({
      id: COMPANY_ROW_ID,
      title: company.title,
      tone: company.tone,
      headerSide: "left",
      headerWidth: COMPANY_HEADER_WIDTH,
      x: 0,
      y,
      width,
      height,
    });
    placeRow(company, y);
    y += height + REGION_GAP;
  }

  if (units.length > 0) {
    const inner = units.reduce((sum, unit) => sum + rowHeight(unit), 0);
    const frameHeight = FRAME_HEADER + LANE_GAP * (units.length + 1) + inner;
    lanes.push({
      id: COMPANY_UNITS_FRAME_ID,
      title: input.unitsTitle,
      tone: "slate",
      headerSide: "top",
      headerPassThrough: true,
      x: 0,
      y,
      width,
      height: frameHeight,
    });
    let top = y + FRAME_HEADER + LANE_GAP;
    for (const unit of units) {
      const height = rowHeight(unit);
      lanes.push({
        id: unit.id,
        title: unit.title,
        tone: unit.tone,
        headerSide: "left",
        headerWidth: COMPANY_HEADER_WIDTH - UNIT_INDENT,
        x: UNIT_INDENT,
        y: top,
        width: width - UNIT_INDENT - PAD_X / 2,
        height,
      });
      placeRow(unit, top);
      top += height + LANE_GAP;
    }
    y += frameHeight + REGION_GAP;
  }
  const orgBottom = Math.max(y - REGION_GAP, COMPANY_HEADER_HEIGHT);

  const ledgers = units.flatMap((unit) => unit.ledger ?? []);
  const perRow = slots - 2;
  const hubRows = Math.max(1, Math.ceil(ledgers.length / perRow));
  const hubHeight = stackHeight(hubRows);
  lanes.push({
    id: COMPANY_HUB_ID,
    title: input.hubTitle,
    tone: HUB_TONE,
    headerSide: "left",
    headerWidth: COMPANY_HEADER_WIDTH,
    x: 0,
    y,
    width,
    height: hubHeight,
  });
  ledgers.forEach((ledger, index) =>
    nodes.push({
      ...ledger,
      x: slotX(index % perRow),
      y: stackY(y, Math.floor(index / perRow)),
    }),
  );
  const centerY = y + (hubHeight - COMPANY_CARD_HEIGHT) / 2;
  nodes.push({ ...input.accounting, x: slotX(slots - 2), y: centerY });
  if (input.reports)
    nodes.push({ ...input.reports, x: slotX(slots - 1), y: centerY });

  return {
    lanes,
    nodes,
    columns: columns.map((column, index) => ({
      id: column.id,
      title: column.title,
      x: COMPANY_HEADER_WIDTH + index * COLUMN_WIDTH,
      y: 0,
      width: COLUMN_WIDTH,
      height: orgBottom,
    })),
  };
}
