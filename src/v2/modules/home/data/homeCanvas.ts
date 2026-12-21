import {
  WORKFLOW_NODE_WIDTH,
  type WorkflowCanvasDefinition,
  type WorkflowCanvasText,
} from "@/v2/core/workflow";
import { homeLocale } from "../home.locale";
import type { HomeMenuSection, HomeResolvedCard } from "../home.type";
import { HOME_EDGES, HOME_FLOWS } from "./homeFlows.data";
import { HOME_COLUMNS, HOME_LANES } from "./homeLayout.data";

const HEADER_WIDTH = 116;
const HEADER_HEIGHT = 48;
const COLUMN_WIDTH = 260;
export const HOME_CARD_HEIGHT = 64;
/** Khe giữa hai hàng thẻ: đủ chỗ cho vài mũi tên chạy song song. */
const ROW_HEIGHT = HOME_CARD_HEIGHT + 44;
const LANE_GAP = 12;
const CARD_PAD_X = (COLUMN_WIDTH - WORKFLOW_NODE_WIDTH) / 2;
const CARD_PAD_Y = (ROW_HEIGHT - HOME_CARD_HEIGHT) / 2;
const WIDTH = HEADER_WIDTH + COLUMN_WIDTH * HOME_COLUMNS.length;

const columnX = (index: number) => HEADER_WIDTH + COLUMN_WIDTH * index;

const text = (key: string, fallback: string): WorkflowCanvasText => ({
  key: `v2.home.${key}`,
  fallback,
});

/** Dựng sơ đồ từ bố cục và các thẻ đã chọn trang đích; tên phân hệ và tên thẻ lấy từ menu. */
export function buildHomeCanvas(
  sections: HomeMenuSection[],
  cards: HomeResolvedCard[],
): WorkflowCanvasDefinition {
  const cardById = new Map(cards.map((card) => [card.id, card]));
  const sectionById = new Map(sections.map((sec) => [sec.id, sec]));
  const lanes: WorkflowCanvasDefinition["lanes"] = [];
  const nodes: WorkflowCanvasDefinition["nodes"] = [];
  let y = HEADER_HEIGHT + LANE_GAP;

  for (const lane of HOME_LANES) {
    const section = sectionById.get(lane.id);
    const rows = Math.max(...lane.cards.map((card) => (card.row ?? 0) + 1));
    const height = rows * ROW_HEIGHT;
    lanes.push({
      id: lane.id,
      title: {
        key: section?.labelKey ?? lane.id,
        fallback: section?.fallback ?? lane.id,
      },
      tone: lane.tone,
      headerSide: "left",
      headerWidth: HEADER_WIDTH,
      x: 0,
      y,
      width: WIDTH,
      height,
    });
    for (const def of lane.cards) {
      const card = cardById.get(def.id);
      if (!card) continue;
      nodes.push({
        id: def.id,
        kind: "module",
        tone: lane.tone,
        title: { key: card.target.labelKey, fallback: card.target.fallback },
        x: columnX(HOME_COLUMNS.indexOf(def.column)) + CARD_PAD_X,
        y: y + (def.row ?? 0) * ROW_HEIGHT + CARD_PAD_Y,
      });
    }
    y += height + LANE_GAP;
  }

  return {
    id: "erp-home",
    // Chỉ hiện ở đầu file PDF, nên dùng tên tài liệu thay cho câu hướng dẫn bấm trên màn hình.
    title: text("guide.documentTitle", homeLocale.vi.guide.documentTitle),
    description: text(
      "guide.documentSubtitle",
      homeLocale.vi.guide.documentSubtitle,
    ),
    cardMinHeight: HOME_CARD_HEIGHT,
    corner: {
      x: 0,
      y: 0,
      width: HEADER_WIDTH,
      height: HEADER_HEIGHT,
      title: text("corner", homeLocale.vi.corner),
    },
    flows: HOME_FLOWS,
    lanes,
    columns: HOME_COLUMNS.map((id, index) => ({
      id,
      title: text(`columns.${id}`, homeLocale.vi.columns[id]),
      x: columnX(index),
      y: 0,
      width: COLUMN_WIDTH,
      height: y - LANE_GAP,
    })),
    nodes,
    edges: HOME_EDGES,
  };
}
