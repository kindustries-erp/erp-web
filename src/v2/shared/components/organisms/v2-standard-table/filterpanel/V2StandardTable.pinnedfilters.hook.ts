import { useCallback, useMemo } from "react";
import { ColumnValueType, type V2TableQuery } from "@/v2/shared/types/v2-table";
import type { V2TableFilterPanelConfig } from "../toolbar/V2StandardTable.toolbar.type";
import type { V2FilterColumn } from "./V2StandardTable.filtercards";

interface UseV2PinnedFiltersParams {
  config?: V2TableFilterPanelConfig;
  /** Cột lọc được của bảng */
  columns: V2FilterColumn[];
  /** Trạng thái đã lưu theo người dùng; `pinnedFilters` undefined = chưa chọn lần nào */
  views: {
    pinnedFilters?: string[];
    setPinnedFilters: (keys: string[]) => void;
  };
  /** Khoảng ngày đang lọc của bảng */
  dateRanges: V2TableQuery["dateRanges"];
}

const NONE: string[] = [];
const isDate = (column: V2FilterColumn) =>
  column.filter?.valueType === ColumnValueType.DATE;

/** Thêm cột ngày đang lọc mà chưa ghim, đứng ngay sau bộ lọc ngày đã ghim (không có thì đầu hàng). */
const withActiveDates = (
  pinned: V2FilterColumn[],
  columns: V2FilterColumn[],
  dateRanges: V2TableQuery["dateRanges"],
): V2FilterColumn[] => {
  const extra = columns.filter((column) => {
    const range = dateRanges[column.key];
    return (
      isDate(column) &&
      Boolean(range?.from || range?.to) &&
      !pinned.some(({ key }) => key === column.key)
    );
  });
  if (!extra.length) return pinned;
  const at = pinned.map(isDate).lastIndexOf(true) + 1;
  return [...pinned.slice(0, at), ...extra, ...pinned.slice(at)];
};

/**
 * Bộ lọc ghim ra hàng công cụ: chưa chọn thì theo `defaultPinnedKeys`, đã bỏ ghim hết thì giữ rỗng.
 * Bộ lọc ngày đang áp dụng luôn hiện dù chưa ghim, để người dùng biết vì sao bảng thiếu chứng từ;
 * gỡ lọc thì nút tự mất, danh sách ghim đã lưu không đổi.
 */
export function useV2PinnedFilters({
  config,
  columns,
  views,
  dateRanges,
}: UseV2PinnedFiltersParams) {
  const enabled = Boolean(config?.pinnable);
  const { pinnedFilters, setPinnedFilters } = views;
  const keys = enabled
    ? (pinnedFilters ?? config?.defaultPinnedKeys ?? NONE)
    : NONE;

  const pinnedColumns = useMemo(() => {
    if (!enabled) return [];
    const pinned = keys.flatMap((key) => {
      const column = columns.find((c) => c.key === key);
      return column?.filter ? [column] : [];
    });
    return withActiveDates(pinned, columns, dateRanges);
  }, [enabled, keys, columns, dateRanges]);
  const isPinned = useCallback((key: string) => keys.includes(key), [keys]);
  const toggle = useCallback(
    (key: string) =>
      setPinnedFilters(
        keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key],
      ),
    [keys, setPinnedFilters],
  );

  return {
    /** Cột đang ghim, theo thứ tự ghim, kèm bộ lọc ngày đang áp dụng; bỏ qua khóa không còn trong bảng */
    columns: pinnedColumns,
    /** Undefined khi bảng không bật ghim: thẻ lọc không có nút ghim */
    pins: enabled ? { isPinned, toggle } : undefined,
  };
}

export type V2FilterPins = NonNullable<
  ReturnType<typeof useV2PinnedFilters>["pins"]
>;
