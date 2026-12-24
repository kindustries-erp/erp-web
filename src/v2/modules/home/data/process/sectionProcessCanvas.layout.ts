import {
  WORKFLOW_NODE_WIDTH,
  type WorkflowCanvasDefinition,
  type WorkflowCanvasText,
  type WorkflowCanvasTone,
} from "@/v2/core/workflow";
import type { SectionProcessCard } from "./buildSectionProcess";
import { findPageTabByKey, pageTabLabelKey } from "./pageTabs.data";

export const PROCESS_HEADER_WIDTH = 100;
/** Đầu hàng khi hàng là bước: tên bước dài hơn tên phòng ban. */
export const PROCESS_STEP_HEADER_WIDTH = 132;
/** Cột phòng ban rộng hơn cột bước: mũi tên đi dọc cần khe giữa hai cột thẻ. */
export const PROCESS_DEPARTMENT_COLUMN_WIDTH = WORKFLOW_NODE_WIDTH + 64;
const HEADER_HEIGHT = 48;
/** Hẹp hơn Trang chủ (260) để bảy cột hiện trọn trên màn hình laptop. */
const COLUMN_WIDTH = WORKFLOW_NODE_WIDTH + 16;
/** Mức phóng nhỏ nhất khi vừa chiều ngang: 1366px kèm menu bên vẫn thấy đủ bảy cột. */
export const PROCESS_FIT_MIN_ZOOM = 0.6;
export const PROCESS_CARD_HEIGHT = 64;
/** Hàng sát hơn Trang chủ (108). Không hạ dưới 92: bộ dẫn mũi tên cần khe giữa hai hàng thẻ. */
const ROW_HEIGHT = PROCESS_CARD_HEIGHT + 28;
const LANE_GAP = 8;
const PAD_Y = (ROW_HEIGHT - PROCESS_CARD_HEIGHT) / 2;

export const SOURCES_COLUMN = "sources";

export const processText = (
  key: string,
  fallback: string,
): WorkflowCanvasText => ({ key: `v2.home.process.${key}`, fallback });

/** Thẻ của một tab đã khai báo trong `PAGE_TABS` thì mang tên tab, không thì tên trang. */
export const cardTitle = (card: SectionProcessCard): WorkflowCanvasText => {
  const tab = findPageTabByKey(card.target.id, card.tab);
  return tab
    ? { key: pageTabLabelKey(tab), fallback: tab.fallback }
    : { key: card.target.labelKey, fallback: card.target.fallback };
};

type Nodes = WorkflowCanvasDefinition["nodes"];
type Node = Nodes[number];
export type ProcessNodeDraft = Omit<Node, "x" | "y">;

/** Một hàng ngang của sơ đồ; mỗi ô là danh sách thẻ xếp dọc trong một cột. */
export interface ProcessLaneDraft {
  id: string;
  title: WorkflowCanvasText;
  tone: WorkflowCanvasTone;
  /** Theo chỉ số cột; cột không có thẻ thì bỏ trống. */
  cells: ProcessNodeDraft[][];
}

/** Xếp thẻ tràn ngang qua các cột, mỗi cột một thẻ, hết cột thì xuống hàng. */
export function spreadAcross(
  drafts: ProcessNodeDraft[],
  columnCount: number,
): ProcessNodeDraft[][] {
  const cells: ProcessNodeDraft[][] = Array.from(
    { length: columnCount },
    () => [],
  );
  drafts.forEach((draft, index) => cells[index % columnCount].push(draft));
  return cells;
}

/** Đặt tọa độ cho lane, cột và thẻ. */
export function layoutProcessCanvas(
  columnDefs: { id: string; title: WorkflowCanvasText }[],
  laneDrafts: ProcessLaneDraft[],
  headerWidth = PROCESS_HEADER_WIDTH,
  columnWidth = COLUMN_WIDTH,
): Pick<WorkflowCanvasDefinition, "lanes" | "columns" | "nodes"> {
  const width = headerWidth + columnWidth * columnDefs.length;
  const columnX = (index: number) => headerWidth + columnWidth * index;
  const padX = (columnWidth - WORKFLOW_NODE_WIDTH) / 2;
  const lanes: WorkflowCanvasDefinition["lanes"] = [];
  const nodes: Nodes = [];
  let y = HEADER_HEIGHT + LANE_GAP;

  for (const lane of laneDrafts) {
    if (lane.cells.every((cell) => cell.length === 0)) continue;
    const rows = Math.max(...lane.cells.map((cell) => cell.length), 1);
    const height = rows * ROW_HEIGHT;
    lanes.push({
      id: lane.id,
      title: lane.title,
      tone: lane.tone,
      headerSide: "left",
      headerWidth,
      x: 0,
      y,
      width,
      height,
    });
    lane.cells.forEach((cell, column) =>
      cell.forEach((draft, row) =>
        nodes.push({
          ...draft,
          x: columnX(column) + padX,
          y: y + row * ROW_HEIGHT + PAD_Y,
        }),
      ),
    );
    y += height + LANE_GAP;
  }

  return {
    lanes,
    nodes,
    columns: columnDefs.map((column, index) => ({
      ...column,
      x: columnX(index),
      y: 0,
      width: columnWidth,
      height: y - LANE_GAP,
    })),
  };
}
