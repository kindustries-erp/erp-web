import type { WorkflowCanvasDefinition } from "./workflowTypes";
import { unionBounds, type WorkflowBounds } from "./useWorkflowExport";

/** Chiều cao khối tiêu đề + mô tả đặt phía trên sơ đồ khi xuất PNG/PDF. */
export const WORKFLOW_HEADING_HEIGHT = 96;

interface CanvasBoundsOptions {
  /** Cộng thêm khối tiêu đề phía trên (khi xuất PNG/PDF). */
  withHeading?: boolean;
  /** Tính cả các cột của lớp chỉ đọc (khi đang bật luồng đọc). */
  showRead?: boolean;
  /** Bỏ lề hai bên: mép sơ đồ trùng mép khung chứa (bản hòa vào trang). */
  flush?: boolean;
}

/** Khung bao toàn bộ canvas đang hiển thị. */
export function canvasBounds(
  canvas: WorkflowCanvasDefinition,
  options: CanvasBoundsOptions = {},
): WorkflowBounds {
  const columns = canvas.columns.filter(
    (column) => column.layer !== "read" || options.showRead,
  );
  const lanes = canvas.lanes.filter(
    (lane) => lane.layer !== "read" || options.showRead,
  );
  const padded = unionBounds([...lanes, ...columns]);
  const tight = unionBounds([...lanes, ...columns], 0);
  const base = options.flush
    ? { ...padded, x: tight.x, width: tight.width }
    : padded;
  if (!options.withHeading) return base;
  return {
    x: base.x,
    y: base.y - WORKFLOW_HEADING_HEIGHT,
    width: base.width,
    height: base.height + WORKFLOW_HEADING_HEIGHT,
  };
}
