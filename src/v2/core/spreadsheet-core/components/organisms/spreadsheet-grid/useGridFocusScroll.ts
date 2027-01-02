import * as React from "react";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import {
  canTakeGridFocus,
  useGridKeyFallback,
} from "../../../hooks/useGridKeyFallback";
import { formatCellAddress, type CellCoord } from "../../../model";

export interface UseGridFocusScrollParams {
  editingAddr: string | null;
  activeCell: CellCoord;
  sheetId: string;
  gridRef: React.RefObject<HTMLDivElement | null>;
  /** Phím của lưới, gọi cả khi con trỏ đang ở ngoài lưới. */
  onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void;
  /** Ô chưa được vẽ (bảng dài): cuộn tới dòng để ô xuất hiện. */
  scrollToRow: (row: number) => void;
}

/** Focus đang "rơi tự do" (body) hoặc vẫn nằm trong lưới/thanh fx thì lưới được lấy lại focus. */
function canReclaimFocus(grid: HTMLElement): boolean {
  const el = document.activeElement;
  if (!el || el === document.body) return true;
  return grid.contains(el) || Boolean(el.closest("[data-formula-bar]"));
}

/**
 * - Mở trang hoặc đổi sheet: lưới nhận con trỏ để dùng mũi tên ngay (trừ điện thoại).
 * - Sau khi commit/hủy sửa (ô hoặc thanh fx), trả focus về lưới để mũi tên
 *   di chuyển ô thay vì cuộn trang.
 * - Khi ô đang chọn đổi, cuộn tối thiểu để ô đó nằm trong vùng nhìn thấy.
 */
export function useGridFocusScroll({
  editingAddr,
  activeCell,
  sheetId,
  gridRef,
  scrollToRow,
  onKeyDown,
}: UseGridFocusScrollParams) {
  useGridKeyFallback({ gridRef, onKeyDown, disabled: editingAddr !== null });
  const prevEditingRef = React.useRef(editingAddr);
  const mountedRef = React.useRef(false);

  React.useEffect(() => {
    const wasEditing = prevEditingRef.current !== null;
    prevEditingRef.current = editingAddr;
    const grid = gridRef.current;
    if (!wasEditing || editingAddr !== null || !grid) return;
    if (canReclaimFocus(grid)) grid.focus({ preventScroll: true });
  }, [editingAddr, gridRef]);

  const { isMobile } = useViewport();
  React.useEffect(() => {
    const grid = gridRef.current;
    if (isMobile || prevEditingRef.current !== null || !grid) return;
    if (canTakeGridFocus(grid)) grid.focus({ preventScroll: true });
  }, [sheetId, isMobile, gridRef]);

  const { row } = activeCell;
  const addr = formatCellAddress(activeCell.row, activeCell.col);
  React.useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    const reveal = () => {
      const cell = gridRef.current?.querySelector<HTMLElement>(
        `[data-cell="${addr}"]`,
      );
      cell?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
      return Boolean(cell);
    };
    if (reveal()) return;
    scrollToRow(row);
    const frame = requestAnimationFrame(reveal);
    return () => cancelAnimationFrame(frame);
  }, [addr, row, sheetId, gridRef, scrollToRow]);
}
