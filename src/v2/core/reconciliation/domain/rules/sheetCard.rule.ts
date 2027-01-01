export interface SheetBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const MAX_WIDTH = 620;
const MIN_WIDTH = 300;
const GAP = 6;
const EDGE = 8;
/** Chữ cột, tên cột và hàng tổng dính trên đầu lưới. */
const HEAD_HEIGHT = 84;

/**
 * Chỗ đặt thẻ tóm tắt hàng: không che ô đang đứng và danh sách đang mở. Danh sách mở thì thẻ đứng bên rộng hơn của
 * danh sách. Không còn chỗ, hoặc ô đã cuộn khuất thì `null`.
 */
export function placeSheetCard({
  cell,
  panel,
  grid,
  viewport,
  height,
}: {
  cell: SheetBox;
  panel: SheetBox | null;
  grid: SheetBox;
  viewport: { width: number; height: number };
  /** Chiều cao của thẻ. */
  height: number;
}): { left: number; top: number; width: number } | null {
  const headBottom = grid.top + HEAD_HEIGHT;
  if (
    cell.top < headBottom - 2 ||
    cell.bottom > grid.bottom + 2 ||
    cell.right < grid.left ||
    cell.left > grid.right
  ) {
    return null;
  }
  const above = cell.top - height - GAP;
  const below = cell.bottom + GAP;
  const fitsAbove = above >= EDGE;
  const fitsBelow = below + height <= viewport.height - EDGE;
  if (!fitsAbove && !fitsBelow) return null;
  if (panel) {
    const room = viewport.width - panel.right;
    const onLeft = panel.left >= room;
    const width = Math.min(MAX_WIDTH, (onLeft ? panel.left : room) - 3 * EDGE);
    if (width < MIN_WIDTH) return null;
    const up = panel.bottom <= cell.top + GAP;
    return {
      left: onLeft ? panel.left - width - EDGE : panel.right + EDGE,
      top: (up && fitsAbove) || !fitsBelow ? above : below,
      width,
    };
  }
  const width = Math.min(MAX_WIDTH, viewport.width - 2 * EDGE);
  const left = Math.min(cell.left - 120, grid.right - width - EDGE);
  return {
    left: Math.max(EDGE, grid.left + EDGE, left),
    // Nằm trên ô, để hàng dưới sắp điền tiếp không bị che; sát đầu lưới thì nằm dưới.
    top: (fitsAbove && above > headBottom) || !fitsBelow ? above : below,
    width,
  };
}
