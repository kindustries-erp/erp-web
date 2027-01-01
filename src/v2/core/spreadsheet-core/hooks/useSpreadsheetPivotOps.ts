import * as React from "react";
import {
  createPivotConfig,
  detachPivot,
  detectPivotRange,
  pivotDrillCells,
  pivotDrillRecords,
  SPREADSHEET_MAX_SHEETS,
  type EvaluatedCell,
  type PivotResult,
  type SelectionRange,
  type SpreadsheetPivot,
  type SpreadsheetSheet,
} from "../model";
import { usePivotLabels } from "./usePivotWorkbook";
import { useSpreadsheetPivotRange } from "./useSpreadsheetPivotRange";

/** Lý do không làm được, để trang báo cho người dùng. */
export enum SpreadsheetPivotNotice {
  NO_DATA = "no_data",
  MAX_SHEETS = "max_sheets",
  /** Ô vừa bấm đúp không phải số liệu. */
  NOT_A_VALUE = "not_a_value",
}

export interface UseSpreadsheetPivotOpsParams {
  sheets: SpreadsheetSheet[];
  activeSheet: SpreadsheetSheet;
  activeEvalMap: Record<string, EvaluatedCell>;
  evaluated: Record<string, Record<string, EvaluatedCell>>;
  pivots: Record<string, PivotResult>;
  selection: SelectionRange;
  setSelection: (range: SelectionRange) => void;
  setActiveSheetId: (id: string) => void;
  commitSheets: (
    updater: (prev: SpreadsheetSheet[]) => SpreadsheetSheet[],
  ) => void;
  /** Chữ đầu của tên sheet mới, ví dụ "Chi tiết". */
  detailName: string;
  onNotice?: (notice: SpreadsheetPivotNotice) => void;
}

const A1: SelectionRange = {
  start: { row: 0, col: 0 },
  end: { row: 0, col: 0 },
};

/** "Pivot 1", "Pivot 2"… tránh tên đã có (không phân biệt hoa thường). */
export function nextSheetName(sheets: SpreadsheetSheet[], prefix: string) {
  const used = new Set(sheets.map((s) => s.name.toLowerCase()));
  let n = 1;
  while (used.has(`${prefix} ${n}`.toLowerCase())) n += 1;
  return `${prefix} ${n}`;
}

const newId = (kind: string) =>
  `sheet-${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

/** Thao tác pivot của trang bảng tính: tạo, đổi cấu hình, thu gọn, xem dòng gốc, bỏ pivot, xóa sheet nguồn. */
export function useSpreadsheetPivotOps(params: UseSpreadsheetPivotOpsParams) {
  const { sheets, activeSheet, activeEvalMap, pivots, selection } = params;
  const { commitSheets, setActiveSheetId, setSelection, onNotice } = params;
  const labels = usePivotLabels();
  const range = useSpreadsheetPivotRange({
    ...params,
    columnWord: labels.column,
  });
  const [panelOpen, setPanelOpen] = React.useState(true);
  const [removingId, setRemovingId] = React.useState<string | null>(null);

  const result = activeSheet.pivot ? (pivots[activeSheet.id] ?? null) : null;
  // Cột nguồn bị dời hoặc đổi tên: bảng cấu hình hiện và lưu theo vị trí mới.
  const config: SpreadsheetPivot | null = activeSheet.pivot
    ? {
        ...activeSheet.pivot,
        ...(result?.source ? result.fields : {}),
      }
    : null;

  const addSheet = (sheet: SpreadsheetSheet) => {
    if (sheets.length >= SPREADSHEET_MAX_SHEETS) {
      onNotice?.(SpreadsheetPivotNotice.MAX_SHEETS);
      return;
    }
    commitSheets((prev) => [...prev, sheet]);
    setActiveSheetId(sheet.id);
    setSelection(A1);
  };

  const update = (patch: Partial<SpreadsheetPivot>) => {
    if (!config) return;
    const pivot = { ...config, ...patch };
    commitSheets((prev) =>
      prev.map((s) => (s.id === activeSheet.id ? { ...s, pivot } : s)),
    );
  };

  const create = () => {
    if (activeSheet.pivot) return;
    const found = detectPivotRange(activeSheet, activeEvalMap, selection);
    if (!found) {
      onNotice?.(SpreadsheetPivotNotice.NO_DATA);
      return;
    }
    setPanelOpen(true);
    addSheet({
      id: newId("pivot"),
      name: nextSheetName(sheets, "Pivot"),
      rowCount: 30,
      colCount: 12,
      cells: {},
      pivot: createPivotConfig(
        activeSheet,
        activeEvalMap,
        found,
        labels.column,
      ),
    });
  };

  const drill = (row: number, col: number) => {
    const records = result && pivotDrillRecords(result, row, col);
    if (!result || !records?.length) {
      onNotice?.(SpreadsheetPivotNotice.NOT_A_VALUE);
      return;
    }
    const source = sheets.find((s) => s.id === config?.sourceSheetId);
    const firstCol = result.source?.range.minCol ?? 0;
    addSheet({
      id: newId("detail"),
      name: nextSheetName(sheets, params.detailName),
      ...pivotDrillCells(result, records),
      colWidths: Object.fromEntries(
        Object.entries(source?.colWidths ?? {})
          .map(([col, width]) => [Number(col) - firstCol, width] as const)
          .filter(([col]) => col >= 0),
      ),
    });
  };

  const toggleGroup = (id: string) => {
    const collapsed = config?.collapsed ?? [];
    update({
      collapsed: collapsed.includes(id)
        ? collapsed.filter((k) => k !== id)
        : [...collapsed, id],
    });
  };

  const dependentsOf = (id: string) =>
    sheets.filter((s) => s.pivot?.sourceSheetId === id);

  /** Bỏ sheet; pivot lấy số từ sheet đó giữ số đang thấy dưới dạng bảng thường. */
  const removeNow = (id: string) => {
    const kept = new Map(dependentsOf(id).map((s) => [s.id, detachPivot(s)]));
    commitSheets((prev) =>
      prev.filter((s) => s.id !== id).map((s) => kept.get(s.id) ?? s),
    );
    if (activeSheet.id === id) {
      const next = sheets.find((s) => s.id !== id);
      if (next) setActiveSheetId(next.id);
    }
    setRemovingId(null);
  };

  return {
    /** Cấu hình của sheet đang mở; null khi không phải sheet pivot. */
    config,
    result,
    range,
    panelOpen: Boolean(config) && panelOpen,
    setPanelOpen,
    create,
    update,
    drill,
    toggleGroup,
    toggleAt: (row: number, col: number) =>
      result?.layout?.rows[row]?.toggles.find((g) => g.col === col) ?? null,
    detach: () =>
      commitSheets((prev) =>
        prev.map((s) =>
          s.id === activeSheet.id ? detachPivot(activeSheet) : s,
        ),
      ),
    removeSheet: (id: string) => {
      if (sheets.length <= 1) return;
      if (dependentsOf(id).length) setRemovingId(id);
      else removeNow(id);
    },
    removing: removingId
      ? {
          name: sheets.find((s) => s.id === removingId)?.name ?? "",
          pivots: dependentsOf(removingId).map((s) => s.name),
        }
      : null,
    confirmRemove: () => removingId && removeNow(removingId),
    cancelRemove: () => setRemovingId(null),
  };
}

export type SpreadsheetPivotOps = ReturnType<typeof useSpreadsheetPivotOps>;
