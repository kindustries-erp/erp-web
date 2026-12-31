import * as React from "react";
import {
  computeAutofitWidth,
  measureCellText,
} from "@/v2/core/spreadsheet-core";
import { formatSheetCell } from "../../../domain/rules/sheetGrid.rule";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";
import { MAX_COL_WIDTH, MIN_COL_WIDTH } from "./sheetGridMetrics";

type Widths = Record<string, number>;
const FONT_SIZE = 13;
/** Lề ô và nút lọc cạnh tên cột. */
const CELL_PADDING = 20;
const HEADER_EXTRA = 20;

const storageKey = (key: string) => `v2.sheetGrid.widths.${key}`;
function read(key?: string): Widths {
  if (!key) return {};
  try {
    return JSON.parse(localStorage.getItem(storageKey(key)) ?? "{}") as Widths;
  } catch {
    return {};
  }
}
function write(key: string | undefined, widths: Widths) {
  if (!key) return;
  try {
    localStorage.setItem(storageKey(key), JSON.stringify(widths));
  } catch {
    // Trình duyệt chặn bộ nhớ: chỉ không nhớ được độ rộng.
  }
}

/** Kéo mép chữ cột để đổi độ rộng, bấm đúp để vừa nội dung; nhớ trên máy của người dùng. */
export function useSheetGridWidths({
  columns,
  rows,
  widthsKey,
}: Pick<ReconciliationSheetGridProps, "columns" | "rows" | "widthsKey">) {
  const [state, setState] = React.useState(() => ({
    key: widthsKey,
    widths: read(widthsKey),
  }));
  // Đổi sheet thì đọc độ rộng của sheet mới ngay trong lần vẽ này.
  if (state.key !== widthsKey) {
    setState({ key: widthsKey, widths: read(widthsKey) });
  }
  const { widths } = state;
  const sized = React.useMemo(
    () => columns.map((c) => ({ ...c, width: widths[c.key] ?? c.width })),
    [columns, widths],
  );

  const setWidth = (key: string, width: number) => {
    const next = {
      ...widths,
      [key]: Math.round(
        Math.max(MIN_COL_WIDTH, Math.min(MAX_COL_WIDTH, width)),
      ),
    };
    setState({ key: widthsKey, widths: next });
    return next;
  };

  return {
    columns: sized,
    startResize: (key: string, startX: number) => {
      const from = sized.find((c) => c.key === key)?.width ?? MIN_COL_WIDTH;
      let latest = widths;
      const onMove = (event: MouseEvent) => {
        latest = setWidth(key, from + event.clientX - startX);
      };
      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
        write(widthsKey, latest);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    autoFit: (key: string) => {
      const column = sized.find((c) => c.key === key);
      if (!column) return;
      const fit = (texts: string[], bold: boolean, padding: number) =>
        computeAutofitWidth(
          texts.map((text) => ({ text, bold, fontSize: FONT_SIZE })),
          measureCellText,
          { min: MIN_COL_WIDTH, max: MAX_COL_WIDTH, padding },
        );
      const cells = rows.map((r) =>
        formatSheetCell(r.cells[key], column.format),
      );
      write(
        widthsKey,
        setWidth(
          key,
          Math.max(
            fit(cells, false, CELL_PADDING),
            fit([column.header], true, CELL_PADDING + HEADER_EXTRA),
          ),
        ),
      );
    },
  };
}

export type SheetGridWidths = ReturnType<typeof useSheetGridWidths>;
