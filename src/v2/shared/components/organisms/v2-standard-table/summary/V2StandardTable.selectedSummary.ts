import type { V2SelectionSummaryMetric } from "@/v2/shared/components/molecules/v2-selection-summary";
import type { V2Column } from "../V2StandardTable.type";
import { readSummaryNumber, sumRows } from "./V2StandardTable.summary";

export interface V2ResolvedSelectionSummary {
  enabled: boolean;
  primaryKey?: string;
}

/** Chuẩn hóa prop `selectionSummary`: mặc định bật, `false` tắt, object thì lấy `primaryKey`. */
export const resolveSelectionSummaryOption = (
  option: boolean | { primaryKey?: string } | undefined,
): V2ResolvedSelectionSummary => {
  if (option === undefined || option === true) return { enabled: true };
  if (option === false) return { enabled: false };
  return { enabled: true, primaryKey: option.primaryKey };
};

/**
 * Tổng các chỉ số của tập dòng đã chọn, theo đúng cột có `summary` (trừ `label`).
 * Cùng nguồn số với hàng tổng cuối bảng, nên hai bên khớp nhau.
 * Cột không có `summary` (ví dụ tuổi nợ tối đa) không xuất hiện.
 */
export const buildSelectedSummary = <T>(
  columns: V2Column<T>[],
  rows: T[],
): V2SelectionSummaryMetric[] =>
  columns.flatMap((column) => {
    const summary = column.summary;
    if (!summary || summary.variant === "label") return [];
    return [
      {
        key: column.key,
        label: summary.metricTitle ?? column.label,
        unit: summary.unit,
        variant: summary.variant,
        value: sumRows(rows, (row) => readSummaryNumber(column, row)),
      },
    ];
  });
