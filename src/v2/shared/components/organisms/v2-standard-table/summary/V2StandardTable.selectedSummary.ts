import type { V2SelectionSummaryMetric } from "@/v2/shared/components/molecules/v2-selection-summary";
import type {
  V2Column,
  V2SelectionSummaryOption,
} from "../V2StandardTable.type";
import { readSummaryNumber, sumRows } from "./V2StandardTable.summary";

export interface V2ResolvedSelectionSummary<T = unknown> {
  enabled: boolean;
  primaryKey?: string;
  extraMetrics?: (rows: T[]) => V2SelectionSummaryMetric[];
}

/** Chuẩn hóa prop `selectionSummary`: mặc định bật, `false` tắt, object thì lấy `primaryKey` và `extraMetrics`. */
export const resolveSelectionSummaryOption = <T>(
  option: boolean | V2SelectionSummaryOption<T> | undefined,
): V2ResolvedSelectionSummary<T> => {
  if (option === undefined || option === true) return { enabled: true };
  if (option === false) return { enabled: false };
  return {
    enabled: true,
    primaryKey: option.primaryKey,
    extraMetrics: option.extraMetrics,
  };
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
