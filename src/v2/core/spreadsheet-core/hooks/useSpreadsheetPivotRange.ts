import * as React from "react";
import {
  changePivotSource,
  checkPivotRange,
  detectPivotRange,
  formatPivotRange,
  normalizeSelectionRange,
  parsePivotRange,
  PivotRangeError,
  type EvaluatedCell,
  type PivotRangeResult,
  type PivotResult,
  type SelectionRange,
  type SpreadsheetPivot,
  type SpreadsheetSheet,
} from "../model";

export interface UseSpreadsheetPivotRangeParams {
  sheets: SpreadsheetSheet[];
  activeSheet: SpreadsheetSheet;
  evaluated: Record<string, Record<string, EvaluatedCell>>;
  pivots: Record<string, PivotResult>;
  selection: SelectionRange;
  setSelection: (range: SelectionRange) => void;
  setActiveSheetId: (id: string) => void;
  commitSheets: (
    updater: (prev: SpreadsheetSheet[]) => SpreadsheetSheet[],
  ) => void;
  columnWord: string;
}

export interface PivotRangeIssue {
  code: PivotRangeError;
  sheetName?: string;
}

/** Kết quả lần đổi vùng gần nhất; chỉ còn đúng khi cấu hình pivot vẫn là `pivot`. */
interface Feedback {
  pivot: SpreadsheetPivot | undefined;
  issue?: PivotRangeIssue;
  dropped: string[];
}

const A1: SelectionRange = {
  start: { row: 0, col: 0 },
  end: { row: 0, col: 0 },
};

/** Vùng nguồn của pivot: xem, gõ lại, hoặc sang sheet nguồn quét lại. */
export function useSpreadsheetPivotRange(
  params: UseSpreadsheetPivotRangeParams,
) {
  const { sheets, activeSheet, evaluated, pivots, selection } = params;
  const { commitSheets, setActiveSheetId, setSelection, columnWord } = params;
  const [feedback, setFeedback] = React.useState<Feedback | null>(null);
  const [pick, setPick] = React.useState<{
    id: string;
    issue?: PivotRangeIssue;
  } | null>(null);
  // Hoàn tác lúc đang quét có thể làm sheet pivot biến mất: coi như đã hủy.
  const pickingSheet = sheets.find((s) => s.id === pick?.id && s.pivot);

  const sheetName = (id?: string) => sheets.find((s) => s.id === id)?.name;
  const pivot = activeSheet.pivot;
  const range = pivots[activeSheet.id]?.source?.range ?? pivot?.range;
  const source = sheetName(pivot?.sourceSheetId);
  const text = range && source ? formatPivotRange(source, range) : "";
  const current = feedback && feedback.pivot === pivot ? feedback : null;

  /** Dùng vùng đã kiểm cho pivot; trả lỗi để nơi gọi báo đúng chỗ. */
  const apply = (target: SpreadsheetSheet, checked: PivotRangeResult) => {
    if (checked.error !== undefined)
      return { code: checked.error, sheetName: checked.sheetName };
    if (!target.pivot) return undefined;
    const { pivot: next, dropped } = changePivotSource(
      // Vị trí cột đã tìm lại theo nguồn hiện tại, tránh giữ tên cột cũ.
      {
        ...target.pivot,
        ...(pivots[target.id]?.source ? pivots[target.id].fields : {}),
      },
      checked.sheet,
      evaluated[checked.sheet.id] ?? {},
      checked.range,
      columnWord,
    );
    commitSheets((prev) =>
      prev.map((s) => (s.id === target.id ? { ...s, pivot: next } : s)),
    );
    setFeedback({ pivot: next, dropped });
    return undefined;
  };

  const close = (id: string) => {
    setPick(null);
    setActiveSheetId(id);
    setSelection(A1);
  };

  return {
    /** Vùng đang lấy số, ví dụ "Chi tiết!A1:F120"; rỗng khi sheet nguồn không còn. */
    text,
    issue: current?.issue ?? null,
    /** Cột đang dùng nhưng không có trong vùng mới nên đã bỏ. */
    dropped: current?.dropped ?? [],
    submit: (value: string) => {
      if (!pivot || value.trim() === text) return setFeedback(null);
      const issue = apply(
        activeSheet,
        parsePivotRange(value, sheets, evaluated, pivot.sourceSheetId),
      );
      if (issue) setFeedback({ pivot, issue, dropped: [] });
    },
    startPick: () => {
      const from =
        sheets.find((s) => s.id === pivot?.sourceSheetId) ??
        sheets.find((s) => !s.pivot);
      if (!pivot || !from) return;
      setPick({ id: activeSheet.id });
      setActiveSheetId(from.id);
      setSelection(
        range && from.id === pivot.sourceSheetId
          ? {
              start: { row: range.minRow, col: range.minCol },
              end: { row: range.maxRow, col: range.maxCol },
            }
          : A1,
      );
    },
    /** Đang quét lại vùng cho pivot nào; null là không quét. */
    picking: pickingSheet
      ? {
          name: pickingSheet.name,
          text: activeSheet.pivot
            ? ""
            : formatPivotRange(
                activeSheet.name,
                normalizeSelectionRange(selection),
              ),
          issue: pick?.issue ?? null,
        }
      : null,
    confirmPick: () => {
      if (!pickingSheet) return;
      const evalMap = evaluated[activeSheet.id] ?? {};
      const found = activeSheet.pivot
        ? null
        : detectPivotRange(activeSheet, evalMap, selection);
      const issue = apply(
        pickingSheet,
        found
          ? checkPivotRange(activeSheet, evalMap, found)
          : {
              error: activeSheet.pivot
                ? PivotRangeError.SHEET_IS_PIVOT
                : PivotRangeError.NO_DATA,
            },
      );
      if (issue) setPick({ id: pickingSheet.id, issue });
      else close(pickingSheet.id);
    },
    cancelPick: () => pickingSheet && close(pickingSheet.id),
  };
}

export type SpreadsheetPivotRangeOps = ReturnType<
  typeof useSpreadsheetPivotRange
>;
