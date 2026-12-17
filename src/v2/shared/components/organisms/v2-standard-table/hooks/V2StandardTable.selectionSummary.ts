import { useMemo, useRef } from "react";
import type {
  V2Column,
  V2SelectionSummaryOption,
} from "../V2StandardTable.type";
import {
  buildSelectedSummary,
  resolveSelectionSummaryOption,
} from "../summary/V2StandardTable.selectedSummary";

/**
 * Giữ dòng của các key đã chọn, kể cả khi dòng đó không còn ở trang hiện tại.
 * Chỉ giữ các key đang chọn: key bỏ chọn thì bị bỏ khỏi cache.
 * Trả về Map mới; không sửa `cache` đầu vào.
 */
export const collectSelectedRows = <T>(
  cache: ReadonlyMap<string, T>,
  items: readonly T[],
  getRowKey: (row: T) => string,
  selectedKeys: readonly string[],
): Map<string, T> => {
  const itemByKey = new Map<string, T>();
  for (const row of items) itemByKey.set(getRowKey(row), row);

  const next = new Map<string, T>();
  for (const key of selectedKeys) {
    const row = itemByKey.get(key) ?? cache.get(key);
    if (row !== undefined) next.set(key, row);
  }
  return next;
};

/**
 * Dòng đã chọn qua nhiều trang (chế độ `server`: bảng chỉ có dòng của trang hiện tại).
 * Trả về danh sách dòng theo thứ tự chọn; key chưa từng thấy thì bỏ qua.
 */
export const useV2SelectedRows = <T>(
  items: readonly T[],
  getRowKey: (row: T) => string,
  selectedKeys: readonly string[],
): T[] => {
  const cacheRef = useRef<Map<string, T>>(new Map());
  return useMemo(() => {
    const next = collectSelectedRows(
      cacheRef.current,
      items,
      getRowKey,
      selectedKeys,
    );
    cacheRef.current = next;
    return Array.from(next.values());
  }, [items, selectedKeys, getRowKey]);
};

export interface V2SelectionSummaryModelInput<T> {
  columns: V2Column<T>[];
  /** Dòng đang hiển thị (trang hiện tại) */
  items: readonly T[];
  getRowKey: (row: T) => string;
  selectedKeys: readonly string[];
  enableRowSelection: boolean;
  option: boolean | V2SelectionSummaryOption<T> | undefined;
}

/**
 * Model cho chip và popover tổng các dòng đã chọn, dùng chung cho bản desktop và mobile.
 * Hiển thị khi có chọn dòng, bật trong `selectionSummary`, và có cột `summary` (trừ `label`).
 */
export const useV2SelectionSummaryModel = <T>({
  columns,
  items,
  getRowKey,
  selectedKeys,
  enableRowSelection,
  option,
}: V2SelectionSummaryModelInput<T>) => {
  const selectedRows = useV2SelectedRows(items, getRowKey, selectedKeys);
  const { enabled, primaryKey, extraMetrics } =
    resolveSelectionSummaryOption(option);
  const metrics = useMemo(() => {
    const base = buildSelectedSummary(columns, selectedRows);
    const extras = extraMetrics ? extraMetrics(selectedRows) : [];
    return extras.length > 0 ? [...extras, ...base] : base;
  }, [columns, selectedRows, extraMetrics]);
  const visible =
    enableRowSelection &&
    enabled &&
    selectedKeys.length > 0 &&
    metrics.length > 0;
  return { visible, count: selectedKeys.length, metrics, primaryKey };
};
