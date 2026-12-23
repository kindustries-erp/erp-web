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
/** Khoảng trống giữa hàng công ty và khung đơn vị con: chỗ cho mũi tên đi ngang. */
const REGION_GAP = 56;
/** Đơn vị con thụt vào trong khung chung để thấy nó nằm trong các phân hệ của công ty. */
const UNIT_INDENT = 16;
const FRAME_HEADER = 40;
/** Khe giữa các cột phòng ban và cột Kế toán: chỗ cho mũi tên rẽ vào ô sổ. */
const HUB_GAP = 24;
const HUB_TONE: WorkflowCanvasTone = "violet";

type Node = WorkflowCanvasDefinition["nodes"][number];
export type CompanyNodeDraft = Omit<Node, "x" | "y">;

/** Một hàng của ma trận: công ty tổng hoặc một đơn vị con; `cells` theo id cột phòng ban. */
export interface CompanyRowDraft {
  id: string;
  title: WorkflowCanvasText;
  tone: WorkflowCanvasTone;
  cells: Record<string, CompanyNodeDraft[]>;
  /** Thẻ ở ô giao với cột Kế toán: sổ của đơn vị, hoặc kế toán công ty ở hàng công ty. */
  ledger?: CompanyNodeDraft;
  /** Thẻ xếp dưới thẻ sổ trong ô giao: nhóm con của sổ đơn vị, hoặc báo cáo hợp nhất. */
  books?: CompanyNodeDraft[];
}

export interface CompanyLayoutInput {
  /** Cột phòng ban, dùng chung cho công ty và mọi đơn vị con. */
  columns: { id: string; title: WorkflowCanvasText }[];
  /** Hàng công ty tổng luôn có: ít nhất mang thẻ kế toán công ty ở cột Kế toán. */
  company: CompanyRowDraft;
  units: CompanyRowDraft[];
  unitsTitle: WorkflowCanvasText;
  hubTitle: WorkflowCanvasText;
}

export const COMPANY_ROW_ID = "company";
export const COMPANY_UNITS_FRAME_ID = "units";
export const COMPANY_HUB_ID = "hub";

const hubCards = (row: CompanyRowDraft): CompanyNodeDraft[] => [
  ...(row.ledger ? [row.ledger] : []),
  ...(row.books ?? []),
];
const stackHeight = (count: number) =>
  CELL_PAD * 2 +
  Math.max(1, count) * COMPANY_CARD_HEIGHT +
  (Math.max(1, count) - 1) * STACK_GAP;
const rowHeight = (row: CompanyRowDraft) =>
  stackHeight(
    Math.max(
      hubCards(row).length,
      ...Object.values(row.cells).map((c) => c.length),
    ),
  );
const slotX = (index: number) =>
  COMPANY_HEADER_WIDTH + index * COLUMN_WIDTH + PAD_X;
const stackY = (top: number, index: number) =>
  top + CELL_PAD + index * (COMPANY_CARD_HEIGHT + STACK_GAP);

/**
 * Đặt tọa độ dạng ma trận: cột là phòng ban, hàng trên là công ty tổng, bên dưới là khung
 * chứa các đơn vị con (thụt vào). Kế toán là cột cuối, cao bằng cả sơ đồ; ô giao của nó với
 * mỗi hàng chứa sổ của hàng đó.
 */
export function layoutCompanyFlow(
  input: CompanyLayoutInput,
): Pick<WorkflowCanvasDefinition, "lanes" | "columns" | "nodes"> {
  const { columns, company, units } = input;
  const hubX = COMPANY_HEADER_WIDTH + columns.length * COLUMN_WIDTH + HUB_GAP;
  const hubWidth = COLUMN_WIDTH;
  const width = hubX + hubWidth;
  const rows: WorkflowCanvasDefinition["lanes"] = [];
  const nodes: Node[] = [];
  const placeRow = (row: CompanyRowDraft, top: number) => {
    columns.forEach((column, index) =>
      (row.cells[column.id] ?? []).forEach((card, order) =>
        nodes.push({ ...card, x: slotX(index), y: stackY(top, order) }),
      ),
    );
    // Ô giao với cột Kế toán: thẻ sổ ở trên, nhóm con của nó xếp ngay bên dưới.
    hubCards(row).forEach((card, order) =>
      nodes.push({ ...card, x: hubX + PAD_X, y: stackY(top, order) }),
    );
  };

  let y = COMPANY_HEADER_HEIGHT + LANE_GAP;
  const companyHeight = rowHeight(company);
  rows.push({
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
    rows.push({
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
      rows.push({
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
    // Cột Kế toán vẽ trước để nằm dưới các hàng: ô giao mang cả màu hàng lẫn màu cột.
    lanes: [
      {
        id: COMPANY_HUB_ID,
        title: input.hubTitle,
        tone: HUB_TONE,
        headerSide: "top",
        headerPassThrough: true,
        x: hubX,
        y: 0,
        width: hubWidth,
        height: y + LANE_GAP,
      },
      ...rows,
    ],
    nodes,
    columns: columns.map((column, index) => ({
      id: column.id,
      title: column.title,
      x: COMPANY_HEADER_WIDTH + index * COLUMN_WIDTH,
      y: 0,
      width: COLUMN_WIDTH,
      height: y,
    })),
  };
}
