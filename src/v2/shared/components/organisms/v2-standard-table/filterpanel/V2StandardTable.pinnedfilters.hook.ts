import { useCallback, useMemo } from "react";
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
}

const NONE: string[] = [];

/** Bộ lọc ghim ra hàng công cụ: chưa chọn thì theo `defaultPinnedKeys`, đã bỏ ghim hết thì giữ rỗng. */
export function useV2PinnedFilters({
  config,
  columns,
  views,
}: UseV2PinnedFiltersParams) {
  const enabled = Boolean(config?.pinnable);
  const { pinnedFilters, setPinnedFilters } = views;
  const keys = enabled
    ? (pinnedFilters ?? config?.defaultPinnedKeys ?? NONE)
    : NONE;

  const pinnedColumns = useMemo(
    () =>
      keys.flatMap((key) => {
        const column = columns.find((c) => c.key === key);
        return column?.filter ? [column] : [];
      }),
    [keys, columns],
  );
  const isPinned = useCallback((key: string) => keys.includes(key), [keys]);
  const toggle = useCallback(
    (key: string) =>
      setPinnedFilters(
        keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key],
      ),
    [keys, setPinnedFilters],
  );

  return {
    /** Cột đang ghim, theo thứ tự ghim; bỏ qua khóa không còn trong bảng */
    columns: pinnedColumns,
    /** Undefined khi bảng không bật ghim: thẻ lọc không có nút ghim */
    pins: enabled ? { isPinned, toggle } : undefined,
  };
}

export type V2FilterPins = NonNullable<
  ReturnType<typeof useV2PinnedFilters>["pins"]
>;
