import {
  COLUMN_HEADER_HEIGHT,
  LANE_HEADER_LEFT,
  resolveLaneHeaderSide,
} from "./canvasHeaderRects";
import type { WorkflowCanvasDefinition } from "./workflowTypes";

/** Vị trí trên màn hình (px, tính từ góc trên trái khung sơ đồ) của một ô tiêu đề cố định. */
export interface FrozenHeaderRect {
  id: string;
  left: number;
  top: number;
  /** Kích thước gốc của ô, chưa nhân mức phóng (nội dung tự phóng bằng `scale`). */
  width: number;
  height: number;
}

export interface FrozenHeaderLayout {
  zoom: number;
  /** Tiêu đề cột dính mép trên: có khi tiêu đề gốc đã cuộn khuất lên trên. */
  columns: FrozenHeaderRect[];
  /** Thanh tên hàng dính mép trái: có khi thanh gốc đã cuộn khuất sang trái. */
  lanes: FrozenHeaderRect[];
  /** Ô góc che phần giao của hai dải. */
  corner: FrozenHeaderRect | null;
}

/** [tx, ty, zoom] của viewport xyflow. */
export type FrozenTransform = readonly [number, number, number];

/**
 * Tính các ô tiêu đề cần vẽ đè để tên cột và tên hàng đứng yên khi cuộn. Ô nào tiêu đề gốc
 * còn nằm trong khung thì không vẽ (tránh hai lớp chồng nhau).
 */
export function frozenHeaderLayout(
  canvas: WorkflowCanvasDefinition,
  [tx, ty, zoom]: FrozenTransform,
  showRead = false,
): FrozenHeaderLayout {
  const visible = <T extends { layer?: string }>(item: T) =>
    showRead || item.layer !== "read";

  const columns = canvas.columns
    .filter(visible)
    .filter((column) => column.y * zoom + ty < 0)
    .map((column) => ({
      id: column.id,
      left: column.x * zoom + tx,
      top: 0,
      width: column.width,
      height: COLUMN_HEADER_HEIGHT,
    }));

  const lanes = canvas.lanes
    .filter(visible)
    .filter((lane) => resolveLaneHeaderSide(lane) === "left")
    .filter((lane) => lane.x * zoom + tx < 0)
    .map((lane) => ({
      id: lane.id,
      left: 0,
      top: lane.y * zoom + ty,
      width: lane.headerWidth ?? LANE_HEADER_LEFT,
      height: lane.height,
    }));

  const corner =
    canvas.corner && (columns.length > 0 || lanes.length > 0)
      ? {
          id: "corner",
          left: Math.max(0, canvas.corner.x * zoom + tx),
          top: Math.max(0, canvas.corner.y * zoom + ty),
          width: canvas.corner.width,
          height: canvas.corner.height,
        }
      : null;

  return { zoom, columns, lanes, corner };
}
