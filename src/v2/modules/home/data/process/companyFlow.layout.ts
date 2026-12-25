import {
  WORKFLOW_NODE_WIDTH,
  type WorkflowCanvasDefinition,
  type WorkflowCanvasText,
  type WorkflowCanvasTone,
} from "@/v2/core/workflow";

export const COMPANY_HEADER_WIDTH = 132;
export const COMPANY_CARD_HEIGHT = 64;
export const COMPANY_HEADER_HEIGHT = 48;
/** Một ô chứa tối đa bấy nhiêu thẻ xếp chồng; nhiều hơn thì chia thêm cột con. */
export const COMPANY_MAX_STACK = 6;
const PAD_X = 20;
const COLUMN_WIDTH = WORKFLOW_NODE_WIDTH + PAD_X * 2;
/** Khoảng đệm trên và dưới của một ô, và khoảng cách giữa hai thẻ xếp chồng trong ô. */
const CELL_PAD = 26;
const STACK_GAP = 40;
const LANE_GAP = 16;
/** Khoảng trống giữa hàng công ty và khung đơn vị con: chỗ cho mũi tên đi ngang. */
const REGION_GAP = 56;
/** Đơn vị con thụt vào trong khung chung để thấy nó nằm trong các phân hệ của công ty. */
const UNIT_INDENT = 16;
const FRAME_HEADER = 40;

type Node = WorkflowCanvasDefinition["nodes"][number];
export type CompanyNodeDraft = Omit<Node, "x" | "y">;

/** Một hàng của ma trận: công ty tổng hoặc một đơn vị con; `cells` theo id cột phòng ban. */
export interface CompanyRowDraft {
  id: string;
  title: WorkflowCanvasText;
  tone: WorkflowCanvasTone;
  cells: Record<string, CompanyNodeDraft[]>;
}

export interface CompanyLayoutInput {
  /** Cột phòng ban, dùng chung cho công ty và mọi đơn vị con; Kế toán cũng là một cột. */
  columns: { id: string; title: WorkflowCanvasText }[];
  company: CompanyRowDraft;
  units: CompanyRowDraft[];
  unitsTitle: WorkflowCanvasText;
}

export const COMPANY_ROW_ID = "company";
export const COMPANY_UNITS_FRAME_ID = "units";

/** Số cột con của một ô và số thẻ mỗi cột con (chia đều để các cột con cao gần bằng nhau). */
const subColumns = (count: number) =>
  Math.max(1, Math.ceil(count / COMPANY_MAX_STACK));
const perSubColumn = (count: number) =>
  Math.max(1, Math.ceil(count / subColumns(count)));
const stackHeight = (count: number) =>
  Math.max(1, count) * COMPANY_CARD_HEIGHT +
  (Math.max(1, count) - 1) * STACK_GAP;
const rowHeight = (row: CompanyRowDraft) =>
  CELL_PAD * 2 +
  stackHeight(
    Math.max(1, ...Object.values(row.cells).map((c) => perSubColumn(c.length))),
  );

/**
 * Đặt tọa độ dạng ma trận: cột là phòng ban (Kế toán và Ban giám đốc cũng là cột như mọi phòng
 * ban khác), hàng trên là công ty tổng, bên dưới là khung chứa các đơn vị con (thụt vào). Ô có
 * nhiều thẻ thì chia cột con; cột rộng theo ô nhiều cột con nhất của nó.
 */
export function layoutCompanyFlow(
  input: CompanyLayoutInput,
): Pick<WorkflowCanvasDefinition, "lanes" | "columns" | "nodes"> {
  const { columns, company, units } = input;
  const rowsAll = [company, ...units];
  const spans = columns.map((column) =>
    Math.max(
      1,
      ...rowsAll.map((row) => subColumns(row.cells[column.id]?.length ?? 0)),
    ),
  );
  const columnX = spans.map(
    (_, index) =>
      COMPANY_HEADER_WIDTH +
      spans.slice(0, index).reduce((sum, span) => sum + span, 0) * COLUMN_WIDTH,
  );
  const width =
    COMPANY_HEADER_WIDTH +
    spans.reduce((sum, span) => sum + span, 0) * COLUMN_WIDTH;
  const lanes: WorkflowCanvasDefinition["lanes"] = [];
  const nodes: Node[] = [];
  const placeRow = (row: CompanyRowDraft, top: number) =>
    columns.forEach((column, index) => {
      const cards = row.cells[column.id] ?? [];
      const per = perSubColumn(cards.length);
      cards.forEach((card, order) =>
        nodes.push({
          ...card,
          x: columnX[index] + Math.floor(order / per) * COLUMN_WIDTH + PAD_X,
          y: top + CELL_PAD + (order % per) * (COMPANY_CARD_HEIGHT + STACK_GAP),
        }),
      );
    });

  let y = COMPANY_HEADER_HEIGHT + LANE_GAP;
  const companyHeight = rowHeight(company);
  lanes.push({
    id: COMPANY_ROW_ID,
    title: company.title,
    tone: company.tone,
    headerSide: "left",
    headerWidth: COMPANY_HEADER_WIDTH,
    x: 0,
    y,
    width,
    height: companyHeight,
  });
  placeRow(company, y);
  y += companyHeight;

  if (units.length > 0) {
    y += REGION_GAP;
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
    y += frameHeight;
  }

  return {
    lanes,
    nodes,
    columns: columns.map((column, index) => ({
      id: column.id,
      title: column.title,
      x: columnX[index],
      y: 0,
      width: spans[index] * COLUMN_WIDTH,
      height: y,
    })),
  };
}
