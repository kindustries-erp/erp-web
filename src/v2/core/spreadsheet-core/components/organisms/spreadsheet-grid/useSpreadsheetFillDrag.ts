import * as React from "react";
import type { SelectionRange } from "../../../model";

interface NormRange {
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
}

/** Vùng đích khi kéo fill handle tới ô (row, col): nới vùng nguồn theo chiều kéo xa hơn. */
export function computeFillTarget(
  src: NormRange,
  row: number,
  col: number,
): SelectionRange {
  const dRow =
    row > src.maxRow
      ? row - src.maxRow
      : row < src.minRow
        ? row - src.minRow
        : 0;
  const dCol =
    col > src.maxCol
      ? col - src.maxCol
      : col < src.minCol
        ? col - src.minCol
        : 0;
  if (dRow !== 0 && Math.abs(dRow) >= Math.abs(dCol)) {
    return {
      start: { row: Math.min(src.minRow, row), col: src.minCol },
      end: { row: Math.max(src.maxRow, row), col: src.maxCol },
    };
  }
  return {
    start: { row: src.minRow, col: Math.min(src.minCol, col) },
    end: { row: src.maxRow, col: Math.max(src.maxCol, col) },
  };
}

/** Trạng thái kéo fill handle: bắt đầu ở góc vùng chọn, thả chuột thì gọi `onFill(target)`. */
export function useSpreadsheetFillDrag(
  source: NormRange,
  onFill?: (target: SelectionRange) => void,
) {
  const [target, setTarget] = React.useState<SelectionRange | null>(null);
  const targetRef = React.useRef(target);
  targetRef.current = target;
  const onFillRef = React.useRef(onFill);
  onFillRef.current = onFill;

  const start = React.useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const initial = computeFillTarget(source, source.maxRow, source.maxCol);
      setTarget(initial);
      const onUp = () => {
        window.removeEventListener("mouseup", onUp);
        const t = targetRef.current;
        setTarget(null);
        const grew =
          t &&
          (t.start.row !== initial.start.row ||
            t.start.col !== initial.start.col ||
            t.end.row !== initial.end.row ||
            t.end.col !== initial.end.col);
        if (grew) onFillRef.current?.(t);
      };
      window.addEventListener("mouseup", onUp);
    },
    [source],
  );

  const enter = React.useCallback(
    (row: number, col: number) =>
      setTarget(computeFillTarget(source, row, col)),
    [source],
  );

  return { active: target !== null, target, start, enter };
}

export type SpreadsheetFillDrag = ReturnType<typeof useSpreadsheetFillDrag>;
