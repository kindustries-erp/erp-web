import * as React from "react";
import {
  canTakeGridFocus,
  type SelectionRange,
} from "@/v2/core/spreadsheet-core";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { singleCell } from "../../../domain/rules/sheetSelection.rule";
import type { SheetGridSelection } from "./useSheetGridSelection";

interface Params {
  sheetKey?: string;
  hasRows: boolean;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  grid: Pick<
    SheetGridSelection,
    "selection" | "current" | "select" | "reset" | "focusGrid"
  >;
  setEditing: (editing: null) => void;
}

/**
 * Mở trang hoặc đổi sheet: đứng ở ô cũ của sheet, chưa có thì ô đầu, và nhận phím ngay (trừ điện thoại).
 * Trả `true` khi ô đang đứng là do trang tự chọn.
 */
export function useSheetGridOpening({
  sheetKey,
  hasRows,
  scrollRef,
  grid,
  setEditing,
}: Params): boolean {
  const { selection, current, select, reset, focusGrid } = grid;
  const { isMobile } = useViewport();
  const memory = React.useRef(new Map<string | undefined, SelectionRange>());
  const [autoPick, setAutoPick] = React.useState<SelectionRange | null>(null);

  React.useLayoutEffect(() => {
    const saves = memory.current;
    const saved = saves.get(sheetKey);
    reset();
    setEditing(null);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
      scrollRef.current.scrollLeft = 0;
    }
    if (saved) select(saved);
    return () => {
      if (current.current) saves.set(sheetKey, current.current);
    };
  }, [sheetKey, reset, select, current, setEditing, scrollRef]);

  React.useLayoutEffect(() => {
    const el = scrollRef.current;
    if (isMobile || !el) return;
    if (hasRows && !current.current) {
      select(singleCell({ row: 0, col: 0 }), false);
      setAutoPick(current.current);
    }
    // Sheet trống cũng nhận con trỏ, để phím chuyển sheet vẫn chạy.
    if (canTakeGridFocus(el)) focusGrid();
  }, [sheetKey, hasRows, isMobile, select, current, focusGrid, scrollRef]);

  return selection !== null && selection === autoPick;
}
